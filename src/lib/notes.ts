import { useSyncExternalStore } from 'react';

/**
 * Catatan/bukti per item (mis. `src/auth/hash.go:42` atau link PR), disimpan terpisah dari
 * progres supaya data progres lama tidak tersentuh sama sekali.
 */
export type NotesMap = Record<string, string>;

export const NOTE_MAX = 500;
const KEY = 'kanongrid.notes.v1';
const listeners = new Set<() => void>();
let cache: NotesMap | null = null;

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

function read(): NotesMap {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = sanitizeNotes(raw ? JSON.parse(raw) : {});
  } catch {
    cache = {};
  }
  return cache;
}

/** @returns false kalau gagal disimpan permanen (catatan tetap ada di memori sampai tab ditutup). */
function write(next: NotesMap): boolean {
  cache = next;
  let persisted = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    persisted = false;
  }
  listeners.forEach((l) => l());
  return persisted;
}

/** Teks kosong menghapus catatan. */
export function setNote(practiceId: string, text: string): boolean {
  const note = sanitizeNote(text);
  const current = read();
  if ((current[practiceId] ?? '') === note) return true;
  const next = { ...current };
  if (note) next[practiceId] = note;
  else delete next[practiceId];
  return write(next);
}

export function getNotes(): NotesMap {
  return { ...read() };
}

export function replaceNotes(next: NotesMap): boolean {
  return write(sanitizeNotes(next));
}

export function clearNotes(ids: Iterable<string>) {
  write(withoutNotes(read(), ids));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    // key null: localStorage.clear() di tab lain.
    if (e.key === KEY || e.key === null) {
      cache = null;
      cb();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

const EMPTY: NotesMap = {};

export function useNotes(): NotesMap {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
