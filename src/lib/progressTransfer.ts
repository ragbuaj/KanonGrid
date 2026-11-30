import type { ProgressMap } from '../data/types';
import { sanitizeNotes, type NotesMap } from './notes';
import { sanitize } from './progress';
import { projectSlug, sanitizeProjectName } from './projects';

/**
 * Format file cadangan progres. Naikkan FORMAT_VERSION kalau strukturnya berubah.
 * v2: tambah `notes` (opsional). File v1 tetap bisa dibaca karena `notes` boleh tidak ada.
 */
export const FORMAT_APP = 'kanongrid';
export const FORMAT_VERSION = 2;
/** File progres normal hanya beberapa KB; batasi supaya file asing yang besar tidak dibaca. */
export const MAX_FILE_BYTES = 1024 * 1024;

export interface ProgressFile {
  app: typeof FORMAT_APP;
  version: number;
  exportedAt: string;
  progress: ProgressMap;
  /** Sejak v2. Catatan/bukti per item. */
  notes?: NotesMap;
  /**
   * Opsional, nama proyek asal file (hanya ditampilkan saat impor). Cuma metadata, jadi versi
   * tidak dinaikkan: aplikasi versi lama mengabaikannya, dan file tanpa field ini tetap terbaca.
   */
  project?: string;
}

export function serializeProgress(progress: ProgressMap, now: Date = new Date(), notes: NotesMap = {}, projectName = ''): string {
  const project = sanitizeProjectName(projectName);
  const file: ProgressFile = {
    app: FORMAT_APP,
    version: FORMAT_VERSION,
    exportedAt: now.toISOString(),
    ...(project ? { project } : {}),
    progress: sanitize(progress),
    notes: sanitizeNotes(notes),
  };
  return JSON.stringify(file, null, 2) + '\n';
}

/** Dengan nama proyek: `kanongrid-progress-api-toko-2026-11-30.json`. */
export function progressFilename(now: Date = new Date(), projectName?: string): string {
  const slug = projectName ? `${projectSlug(projectName)}-` : '';
  return `kanongrid-progress-${slug}${now.toISOString().slice(0, 10)}.json`;
}

export type ParseError = 'too-large' | 'invalid-json' | 'wrong-format' | 'newer-version' | 'empty';

export type ParseResult =
  | {
      ok: true;
      progress: ProgressMap;
      /** undefined kalau file tidak punya `notes` (v1 atau balasan AI tanpa catatan): catatan lokal jangan disentuh. */
      notes?: NotesMap;
      done: number; na: number; ignored: number; exportedAt?: string;
      /** Nama proyek asal file, kalau ada. */
      project?: string }
  | { ok: false; error: ParseError };

/**
 * Membaca isi file cadangan. ID yang tidak ada di daftar konten sekarang diabaikan
 * (misalnya item yang sudah dihapus), dan jumlahnya dilaporkan lewat `ignored`.
 */
export function parseProgressFile(text: string, knownIds: ReadonlySet<string>): ParseResult {
  if (text.length > MAX_FILE_BYTES) return { ok: false, error: 'too-large' };

  const raw = parseLooseJson(text);
  if (raw === undefined) return { ok: false, error: 'invalid-json' };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'wrong-format' };

  const obj = raw as Record<string, unknown>;
  if (obj.app !== FORMAT_APP || typeof obj.version !== 'number') return { ok: false, error: 'wrong-format' };
  if (obj.version > FORMAT_VERSION) return { ok: false, error: 'newer-version' };

  const all = sanitize(obj.progress);
  const progress: ProgressMap = {};
  /** ID tidak dikenal dihitung sekali walau muncul di progres dan catatan. */
  const unknown = new Set<string>();
  for (const [id, status] of Object.entries(all)) {
    if (knownIds.has(id)) progress[id] = status;
    else unknown.add(id);
  }
  const notes: NotesMap = {};
  for (const [id, note] of Object.entries(sanitizeNotes(obj.notes))) {
    if (knownIds.has(id)) notes[id] = note;
    else unknown.add(id);
  }

  const values = Object.values(progress);
  // Tidak ada satu pun item yang cocok dengan konten sekarang: tolak, supaya "Ganti semua"
  // tidak bisa menghapus progres user dengan isi kosong.
  if (values.length === 0 && Object.keys(notes).length === 0) return { ok: false, error: 'empty' };

  return {
    ok: true,
    progress,
    notes: obj.notes === undefined ? undefined : notes,
    ignored: unknown.size,
    done: values.filter((s) => s === 'done').length,
    na: values.filter((s) => s === 'na').length,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : undefined,
    project: sanitizeProjectName(obj.project) || undefined,
  };
}

/**
 * Balasan AI jarang berupa JSON murni: biasanya ada kalimat pengantar, blok kode bahasa lain
 * (mis. contoh perbaikan), atau JSON lain yang dikutip sebagai bukti. Semua kandidat dicoba:
 * teks utuh, setiap blok kode (yang bertanda json lebih dulu), lalu setiap objek `{...}` level atas.
 * Kandidat dengan `"app": "kanongrid"` diutamakan; kalau tidak ada, kandidat pertama yang valid
 * dipakai supaya pesan error-nya tepat (wrong-format, bukan invalid-json).
 * @returns undefined kalau tidak ada yang bisa dibaca sebagai JSON.
 */
function parseLooseJson(text: string): unknown {
  const fenced = [...text.matchAll(/```([^\n`]*)\n([\s\S]*?)```/g)]
    .sort((x, y) => Number(!/json/i.test(x[1])) - Number(!/json/i.test(y[1])))
    .map((m) => m[2]);
  let firstValid: unknown;
  for (const c of [text, ...fenced, ...topLevelObjects(text)]) {
    let value: unknown;
    try {
      value = JSON.parse(c);
    } catch {
      continue;
    }
    if (value && typeof value === 'object' && (value as Record<string, unknown>).app === FORMAT_APP) return value;
    if (firstValid === undefined) firstValid = value;
  }
  return firstValid;
}

/** Potongan `{...}` level atas yang kurung kurawalnya seimbang (memperhitungkan isi string). */
function topLevelObjects(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') i++;
      else if (ch === '"') inString = false;
    } else if (ch === '"' && depth > 0) {
      inString = true;
    } else if (ch === '{') {
      if (depth++ === 0) start = i;
    } else if (ch === '}' && depth > 0) {
      if (--depth === 0) out.push(text.slice(start, i + 1));
    }
  }
  return out;
}

export type ImportMode = 'merge' | 'replace';

/**
 * merge: progres sekarang tetap ada, dan status dari file menimpa item yang sama.
 * replace: progres sekarang dibuang dan diganti isi file.
 */
export function applyImport<T>(current: Record<string, T>, incoming: Record<string, T>, mode: ImportMode): Record<string, T> {
  return mode === 'replace' ? { ...incoming } : { ...current, ...incoming };
}
