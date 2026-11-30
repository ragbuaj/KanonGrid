import { createScopedStore } from './scopedStore';

/**
 * Catatan/bukti per item (mis. `src/auth/hash.go:42` atau link PR), disimpan terpisah dari
 * progres supaya data progres lama tidak tersentuh sama sekali.
 */
export type NotesMap = Record<string, string>;

export const NOTE_MAX = 500;

/** Karakter kontrol selain tab dan baris baru. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

export function sanitizeNote(input: unknown): string {
  if (typeof input !== 'string') return '';
  // Buang separuh pasangan surrogate (mis. emoji) yang terpotong di batas panjang.
  return input.replace(/\r\n?/g, '\n').replace(CONTROL, '').trim().slice(0, NOTE_MAX).replace(/[\uD800-\uDBFF]$/, '');
}

export function sanitizeNotes(input: unknown): NotesMap {
  const out: NotesMap = {};
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (k === '__proto__') continue;
      const note = sanitizeNote(v);
      if (note) out[k] = note;
    }
  }
  return out;
}

/** Salinan tanpa catatan untuk ID yang diberikan. */
export function withoutNotes(notes: NotesMap, ids: Iterable<string>): NotesMap {
  const next = { ...notes };
  for (const id of ids) delete next[id];
  return next;
}

/** Catatan dalam satu baris, untuk ekspor Markdown dan prompt AI. */
export function noteInline(note: string): string {
  return note.replace(/\s+/g, ' ').trim();
}

/** Catatan proyek aktif (lihat projects.ts). write() → false kalau gagal disimpan permanen. */
const store = createScopedStore<NotesMap>('notes', sanitizeNotes, {});

/**
 * Teks kosong menghapus catatan. `projectId`: proyek tempat catatan diketik, supaya simpanan
 * yang tertunda tidak masuk ke proyek lain kalau user ganti proyek sebelum jeda simpan selesai.
 */
export function setNote(practiceId: string, text: string, projectId?: string): boolean {
  const note = sanitizeNote(text);
  const current = store.read(projectId);
  if ((current[practiceId] ?? '') === note) return true;
  const next = { ...current };
  if (note) next[practiceId] = note;
  else delete next[practiceId];
  return store.write(next, projectId);
}

export function getNotes(): NotesMap {
  return { ...store.read() };
}

export function replaceNotes(next: NotesMap): boolean {
  return store.write(sanitizeNotes(next));
}

export function clearNotes(ids: Iterable<string>) {
  store.write(withoutNotes(store.read(), ids));
}

export function useNotes(): NotesMap {
  return store.use();
}
