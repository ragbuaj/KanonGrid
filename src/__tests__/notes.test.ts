import { describe, expect, it } from 'vitest';
import { NOTE_MAX, noteInline, sanitizeNote, sanitizeNotes, withoutNotes } from '../lib/notes';

describe('sanitizeNote', () => {
  it('merapikan spasi di awal dan akhir', () => {
    expect(sanitizeNote('  src/auth/hash.go:42  ')).toBe('src/auth/hash.go:42');
  });

  it('memotong catatan yang terlalu panjang', () => {
    expect(sanitizeNote('x'.repeat(NOTE_MAX + 50))).toHaveLength(NOTE_MAX);
  });

  it('tidak memotong emoji di tengah pasangan surrogate', () => {
    const out = sanitizeNote('x'.repeat(NOTE_MAX - 1) + '😀');
    expect(out).toBe('x'.repeat(NOTE_MAX - 1));
  });

  it('membuang karakter kontrol tapi mempertahankan baris baru', () => {
    expect(sanitizeNote('a\u0000b\nc\td')).toBe('ab\nc\td');
  });

  it('menyeragamkan baris baru Windows', () => {
    expect(sanitizeNote('a\r\nb')).toBe('a\nb');
  });

  it('mengembalikan string kosong untuk nilai bukan string', () => {
    expect(sanitizeNote(42)).toBe('');
    expect(sanitizeNote(null)).toBe('');
  });
});

describe('sanitizeNotes', () => {
  it('hanya menyimpan catatan berisi teks', () => {
    expect(sanitizeNotes({ a: 'bukti', b: '   ', c: 5, d: null })).toEqual({ a: 'bukti' });
  });

  it('menolak input yang bukan objek', () => {
    expect(sanitizeNotes(null)).toEqual({});
    expect(sanitizeNotes(['a'])).toEqual({});
    expect(sanitizeNotes('teks')).toEqual({});
  });

  it('tidak terpengaruh key berbahaya seperti __proto__', () => {
    const out = sanitizeNotes(JSON.parse('{"__proto__":"x","a":"ok"}'));
    expect(out).toEqual({ a: 'ok' });
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
  });

  it('memotong setiap catatan ke batas panjang', () => {
    expect(sanitizeNotes({ a: 'y'.repeat(NOTE_MAX + 1) }).a).toHaveLength(NOTE_MAX);
  });
});

describe('withoutNotes', () => {
  it('menghapus catatan untuk ID yang diberikan tanpa mengubah aslinya', () => {
    const notes = { a: '1', b: '2', c: '3' };
    expect(withoutNotes(notes, ['a', 'c', 'zzz'])).toEqual({ b: '2' });
    expect(notes).toEqual({ a: '1', b: '2', c: '3' });
  });
});

describe('noteInline', () => {
  it('menjadikan catatan multi-baris satu baris', () => {
    expect(noteInline('  baris satu\n\n  baris dua ')).toBe('baris satu baris dua');
  });
});
