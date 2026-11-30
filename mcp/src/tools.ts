import { randomBytes } from 'node:crypto';
import { closeSync, existsSync, fstatSync, openSync, readSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { Lang, PracticeStatus, Priority, ProgressMap } from '../../src/data/types';
import { sanitizeNote, type NotesMap } from '../../src/lib/notes';
import { FORMAT_APP, MAX_FILE_BYTES, parseProgressFile, serializeProgress } from '../../src/lib/progressTransfer';
import { buildIndex, search } from '../../src/lib/search';
import type { Catalog } from './content';

/** Nama file yang sama dengan yang disebut prompt "Untuk AI" di aplikasi web. */
export const DEFAULT_PROGRESS_FILE = 'kanongrid-progress.json';
/** Jumlah konten sekarang sekitar 300 practice; batasi supaya satu panggilan tidak membengkak. */
export const MAX_ITEMS_PER_CALL = 1000;
export const MAX_PATH_LENGTH = 1024;

/** Error yang pesannya aman ditampilkan ke agen (input salah, file tidak valid, dll.). */
export class ToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ToolError';
  }
}

// ---------------------------------------------------------------------------
// Konten checklist
// ---------------------------------------------------------------------------

export function listModules(cat: Catalog, lang: Lang) {
  const groupOf = new Map(cat.groups.flatMap((g) => g.moduleIds.map((id) => [id, g.name[lang]] as const)));
  return cat.metas.map((m) => ({
    id: m.id,
    name: m.name[lang],
    group: groupOf.get(m.id) ?? '',
    practices: m.practices.length,
    must: m.practices.filter((p) => p.priority === 'must').length,
  }));
}

function findModule(cat: Catalog, id: string) {
  const meta = cat.metas.find((m) => m.id === id);
  if (!meta) throw new ToolError(`Unknown module id "${id}". Call list_modules to see valid ids.`);
  return meta;
}

export function getModule(cat: Catalog, id: string, lang: Lang) {
  const meta = findModule(cat, id);
  return {
    id: meta.id,
    name: meta.name[lang],
    description: meta.description[lang],
    practices: meta.practices.map((p) => ({ id: p.id, priority: p.priority, title: p.title[lang], summary: p.summary[lang] })),
  };
}

export function getPractice(cat: Catalog, id: string, lang: Lang) {
  const entry = cat.practices.get(id);
  const full = entry && cat.modules.get(entry.module.id)?.practices.find((p) => p.id === id);
  if (!entry || !full) throw new ToolError(`Unknown practice id "${id}". Use search_practices or get_module to find ids.`);
  return {
    id: full.id,
    module: { id: entry.module.id, name: entry.module.name[lang] },
    priority: full.priority,
    tags: full.tags,
    title: full.title[lang],
    summary: full.summary[lang],
    why: full.why[lang],
    scenario: full.scenario?.[lang],
    how: full.how[lang],
    avoid: full.avoid?.[lang],
    example: full.example && {
      lang: full.example.lang,
      code: full.example.code,
      caption: full.example.caption?.[lang],
    },
    references: full.references,
  };
}

const indexes = new WeakMap<Catalog, Partial<Record<Lang, ReturnType<typeof buildIndex>>>>();

export function searchPractices(cat: Catalog, query: string, lang: Lang, limit = 20) {
  let byLang = indexes.get(cat);
  if (!byLang) indexes.set(cat, (byLang = {}));
  const index = (byLang[lang] ??= buildIndex(cat.metas, lang));
  return search(index, query, limit).map((h) => ({
    id: h.practice.id,
    module: h.module.id,
    priority: h.practice.priority,
    title: h.practice.title[lang],
    summary: h.practice.summary[lang],
  }));
}

// ---------------------------------------------------------------------------
// File progres
// ---------------------------------------------------------------------------

function isInside(base: string, target: string): boolean {
  const rel = relative(base, target);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

/** Folder terdekat yang sudah ada (untuk mengecek symlink sebelum file dibuat). */
function nearestExisting(p: string): string {
  let dir = p;
  while (!existsSync(dir)) {
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return dir;
}

/**
 * Menentukan path file progres.
 * - Tanpa path: `kanongrid-progress.json` di root (folder kerja agen).
 * - Path relatif: harus tetap di dalam root, termasuk setelah symlink/junction diikuti.
 * - Path absolut: dipakai apa adanya, karena agen menyebutnya secara eksplisit.
 * Hanya file `.json` yang diizinkan, supaya file lain (mis. `.bashrc`) tidak bisa jadi target.
 */
export function resolveProgressPath(root: string, path?: string): string {
  const raw = path?.trim() || DEFAULT_PROGRESS_FILE;
  if (raw.includes('\0') || raw.length > MAX_PATH_LENGTH) throw new ToolError('Invalid path.');
  // UNC/device path (\\host\share, //host, \\?\, \\.\) bisa memicu koneksi SMB yang membocorkan hash NTLM.
  if (/^[\\/]{2}/.test(raw)) throw new ToolError('Network and device paths are not allowed.');
  // ":" selain huruf drive berarti alternate data stream di Windows (mis. "package.json:x.json").
  if (raw.indexOf(':', /^[a-zA-Z]:[\\/]/.test(raw) ? 2 : 0) !== -1) throw new ToolError('Invalid path: ":" is not allowed.');
  if (!raw.toLowerCase().endsWith('.json')) throw new ToolError('The progress file must have a .json extension.');
  if (isAbsolute(raw)) return resolve(raw);

  const target = resolve(root, raw);
  const outside = new ToolError(
    `Relative path "${raw}" resolves outside the working directory. Pass an absolute path if that is really intended.`,
  );
  if (!isInside(resolve(root), target)) throw outside;
  // Folder di tengah jalan bisa berupa symlink ke luar root: cek path aslinya juga.
  const realRoot = realpathSync(root);
  const existing = existsSync(target) ? target : nearestExisting(dirname(target));
  const realExisting = realpathSync(existing);
  if (realExisting !== realRoot && !isInside(realRoot, realExisting)) throw outside;
  return target;
}

export interface ProgressState {
  path: string;
  exists: boolean;
  progress: ProgressMap;
  notes: NotesMap;
  done: number;
  na: number;
  /** ID di file yang tidak ada di konten sekarang (diabaikan). */
  ignored: number;
  exportedAt?: string;
  /** Nama proyek dari aplikasi web; dipertahankan saat file ditulis ulang. */
  project?: string;
}

function knownIds(cat: Catalog): ReadonlySet<string> {
  return new Set(cat.practices.keys());
}

function readAt(cat: Catalog, file: string): ProgressState {
  const empty: ProgressState = { path: file, exists: false, progress: {}, notes: {}, done: 0, na: 0, ignored: 0 };
  if (!existsSync(file)) return empty;
  const notKanonGrid = (reason: string) =>
    new ToolError(`${file} is not a KanonGrid progress file (${reason}). It was left untouched.`);

  // Satu file descriptor untuk cek dan baca, supaya file tidak bisa membesar di antara keduanya.
  const fd = openSync(file, 'r');
  let text: string;
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile()) throw new ToolError(`${file} is not a file.`);
    if (stat.size > MAX_FILE_BYTES) throw notKanonGrid('too-large');
    const buf = Buffer.alloc(MAX_FILE_BYTES + 1);
    const n = readSync(fd, buf, 0, buf.length, 0);
    if (n > MAX_FILE_BYTES) throw notKanonGrid('too-large');
    text = buf.toString('utf8', 0, n);
  } finally {
    closeSync(fd);
  }

  // Parser aplikasi web sengaja longgar (balasan AI berisi teks + blok kode). Untuk file di disk,
  // seluruh isinya harus JSON KanonGrid: tsconfig.json dengan objek KanonGrid di komentar ditolak.
  let strict: unknown;
  try {
    strict = JSON.parse(text);
  } catch {
    throw notKanonGrid('invalid-json');
  }
  if (!strict || typeof strict !== 'object' || (strict as Record<string, unknown>).app !== FORMAT_APP) {
    throw notKanonGrid('wrong-format');
  }

  const parsed = parseProgressFile(text, knownIds(cat));
  if (!parsed.ok) {
    // File KanonGrid yang sah tapi tidak berisi item yang dikenal: anggap kosong.
    if (parsed.error === 'empty') return { ...empty, exists: true };
    throw notKanonGrid(parsed.error);
  }
  return {
    path: file,
    exists: true,
    progress: parsed.progress,
    notes: parsed.notes ?? {},
    done: parsed.done,
    na: parsed.na,
    ignored: parsed.ignored,
    exportedAt: parsed.exportedAt,
    project: parsed.project,
  };
}

export function readProgress(cat: Catalog, root: string, path?: string): ProgressState {
  return readAt(cat, resolveProgressPath(root, path));
}

export interface OpenItemsQuery {
  module?: string;
  priority?: Priority;
  path?: string;
  lang?: Lang;
}

export function listOpenItems(cat: Catalog, root: string, q: OpenItemsQuery) {
  const lang = q.lang ?? 'en';
  const metas = q.module ? [findModule(cat, q.module)] : cat.metas;
  const state = readProgress(cat, root, q.path);
  const items = metas.flatMap((m) =>
    m.practices
      .filter((p) => !state.progress[p.id] && (!q.priority || p.priority === q.priority))
      .map((p) => ({ id: p.id, module: m.id, priority: p.priority, title: p.title[lang] })),
  );
  return { path: state.path, exists: state.exists, open: items.length, items };
}

export interface ProgressUpdate {
  id: string;
  status: PracticeStatus | null;
  /** undefined: catatan lama dibiarkan. String kosong: catatan dihapus. */
  note?: string;
}

/** Tulis ke file sementara di folder yang sama lalu rename, supaya file tidak pernah setengah jadi. */
function writeAtomic(file: string, text: string, recheck: () => void) {
  const tmp = join(dirname(file), `.${basename(file)}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`);
  try {
    writeFileSync(tmp, text, { encoding: 'utf8', flag: 'wx' });
    // Persempit celah TOCTOU: folder bisa saja diganti symlink setelah pengecekan pertama.
    recheck();
    renameSync(tmp, file);
  } catch (err) {
    rmSync(tmp, { force: true });
    if (err instanceof ToolError) throw err;
    const code = (err as NodeJS.ErrnoException).code;
    throw new ToolError(`Could not write ${file}${code ? ` (${code})` : ''}.`);
  }
}

/**
 * Menggabungkan status (dan catatan) ke file progres. Semua ID dicek dulu: kalau ada satu saja
 * yang tidak dikenal, tidak ada yang ditulis. File yang bukan format KanonGrid tidak ditimpa.
 * Semua operasi file sinkron, jadi dua panggilan di proses yang sama tidak bisa saling selip.
 */
export function setProgress(cat: Catalog, root: string, items: ProgressUpdate[], path?: string, now: Date = new Date()) {
  if (!Array.isArray(items) || items.length === 0) throw new ToolError('items must contain at least one entry.');
  if (items.length > MAX_ITEMS_PER_CALL) throw new ToolError(`At most ${MAX_ITEMS_PER_CALL} items per call.`);

  const unknown = items.filter((i) => !cat.practices.has(i?.id)).map((i) => String(i?.id));
  if (unknown.length) {
    throw new ToolError(`Unknown practice ids: ${[...new Set(unknown)].join(', ')}. Nothing was written.`);
  }
  const badStatus = items.filter((i) => i.status !== 'done' && i.status !== 'na' && i.status !== null);
  if (badStatus.length) {
    throw new ToolError(`status must be "done", "na", or null (ids: ${badStatus.map((i) => i.id).join(', ')}). Nothing was written.`);
  }

  const file = resolveProgressPath(root, path);
  const current = readAt(cat, file);
  const progress: ProgressMap = { ...current.progress };
  const notes: NotesMap = { ...current.notes };
  for (const item of items) {
    if (item.status) progress[item.id] = item.status;
    else delete progress[item.id];
    if (item.note !== undefined) {
      const note = sanitizeNote(item.note);
      if (note) notes[item.id] = note;
      else delete notes[item.id];
    }
  }

  writeAtomic(file, serializeProgress(progress, now, notes, current.project), () => {
    if (resolveProgressPath(root, path) !== file) throw new ToolError('The target path changed while writing. Nothing was written.');
  });
  const values = Object.values(progress);
  const done = values.filter((s) => s === 'done').length;
  const na = values.filter((s) => s === 'na').length;
  return {
    path: file,
    updated: new Set(items.map((i) => i.id)).size,
    done,
    na,
    open: cat.practices.size - done - na,
    notes: Object.keys(notes).length,
    droppedUnknownIds: current.ignored,
    importHint: 'Import this file in KanonGrid: Export & import → Progress backup → Import file.',
  };
}
