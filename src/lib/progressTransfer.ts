import type { ProgressMap } from '../data/types';
import { sanitize } from './progress';

/** Format file cadangan progres. Naikkan FORMAT_VERSION kalau strukturnya berubah. */
export const FORMAT_APP = 'kanongrid';
export const FORMAT_VERSION = 1;
/** File progres normal hanya beberapa KB; batasi supaya file asing yang besar tidak dibaca. */
export const MAX_FILE_BYTES = 1024 * 1024;

export interface ProgressFile {
  app: typeof FORMAT_APP;
  version: number;
  exportedAt: string;
  progress: ProgressMap;
}

export function serializeProgress(progress: ProgressMap, now: Date = new Date()): string {
  const file: ProgressFile = {
    app: FORMAT_APP,
    version: FORMAT_VERSION,
    exportedAt: now.toISOString(),
    progress: sanitize(progress),
  };
  return JSON.stringify(file, null, 2) + '\n';
}

export function progressFilename(now: Date = new Date()): string {
  return `kanongrid-progress-${now.toISOString().slice(0, 10)}.json`;
}

export type ParseError = 'too-large' | 'invalid-json' | 'wrong-format' | 'newer-version' | 'empty';

export type ParseResult =
  | { ok: true; progress: ProgressMap; done: number; na: number; ignored: number; exportedAt?: string }
  | { ok: false; error: ParseError };

/**
 * Membaca isi file cadangan. ID yang tidak ada di daftar konten sekarang diabaikan
 * (misalnya item yang sudah dihapus), dan jumlahnya dilaporkan lewat `ignored`.
 */
export function parseProgressFile(text: string, knownIds: ReadonlySet<string>): ParseResult {
  if (text.length > MAX_FILE_BYTES) return { ok: false, error: 'too-large' };

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'invalid-json' };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'wrong-format' };

  const obj = raw as Record<string, unknown>;
  if (obj.app !== FORMAT_APP || typeof obj.version !== 'number') return { ok: false, error: 'wrong-format' };
  if (obj.version > FORMAT_VERSION) return { ok: false, error: 'newer-version' };

  const all = sanitize(obj.progress);
  const progress: ProgressMap = {};
  let ignored = 0;
  for (const [id, status] of Object.entries(all)) {
    if (knownIds.has(id)) progress[id] = status;
    else ignored++;
  }

  const values = Object.values(progress);
  // Tidak ada satu pun item yang cocok dengan konten sekarang: tolak, supaya "Ganti semua"
  // tidak bisa menghapus progres user dengan isi kosong.
  if (values.length === 0) return { ok: false, error: 'empty' };

  return {
    ok: true,
    progress,
    done: values.filter((s) => s === 'done').length,
    na: values.filter((s) => s === 'na').length,
    ignored,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : undefined,
  };
}

export type ImportMode = 'merge' | 'replace';

/**
 * merge: progres sekarang tetap ada, dan status dari file menimpa item yang sama.
 * replace: progres sekarang dibuang dan diganti isi file.
 */
export function applyImport(current: ProgressMap, incoming: ProgressMap, mode: ImportMode): ProgressMap {
  return mode === 'replace' ? { ...incoming } : { ...current, ...incoming };
}
