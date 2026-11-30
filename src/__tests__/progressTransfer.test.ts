import { describe, expect, it } from 'vitest';
import {
  applyImport,
  MAX_FILE_BYTES,
  parseProgressFile,
  progressFilename,
  serializeProgress,
} from '../lib/progressTransfer';

const known = new Set(['a', 'b', 'c']);
const NOW = new Date('2026-11-30T10:00:00.000Z');

describe('serializeProgress', () => {
  it('menulis format yang bisa dibaca ulang', () => {
    const text = serializeProgress({ a: 'done', b: 'na' }, NOW);
    const parsed = JSON.parse(text);
    expect(parsed).toEqual({ app: 'kanongrid', version: 1, exportedAt: '2026-11-30T10:00:00.000Z', progress: { a: 'done', b: 'na' } });
  });

  it('membuang status yang tidak valid sebelum disimpan', () => {
    const parsed = JSON.parse(serializeProgress({ a: 'done', b: 'oops' as never }, NOW));
    expect(parsed.progress).toEqual({ a: 'done' });
  });

  it('nama file memakai tanggal', () => {
    expect(progressFilename(NOW)).toBe('kanongrid-progress-2026-11-30.json');
  });
});

describe('parseProgressFile', () => {
  it('ekspor lalu impor menghasilkan progres yang sama', () => {
    const r = parseProgressFile(serializeProgress({ a: 'done', b: 'na' }, NOW), known);
    expect(r).toEqual({ ok: true, progress: { a: 'done', b: 'na' }, done: 1, na: 1, ignored: 0, exportedAt: '2026-11-30T10:00:00.000Z' });
  });

  it('mengabaikan ID yang tidak dikenal dan melaporkan jumlahnya', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 1, progress: { a: 'done', zzz: 'done', yyy: 'na' } });
    const r = parseProgressFile(text, known);
    expect(r).toMatchObject({ ok: true, progress: { a: 'done' }, done: 1, na: 0, ignored: 2 });
  });

  it('menolak JSON rusak', () => {
    expect(parseProgressFile('{ not json', known)).toEqual({ ok: false, error: 'invalid-json' });
  });

  it('menolak file yang bukan milik KanonGrid', () => {
    expect(parseProgressFile(JSON.stringify({ hello: 'world' }), known)).toEqual({ ok: false, error: 'wrong-format' });
    expect(parseProgressFile(JSON.stringify([1, 2]), known)).toEqual({ ok: false, error: 'wrong-format' });
    expect(parseProgressFile('null', known)).toEqual({ ok: false, error: 'wrong-format' });
  });

  it('menolak versi format yang lebih baru', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 99, progress: { a: 'done' } });
    expect(parseProgressFile(text, known)).toEqual({ ok: false, error: 'newer-version' });
  });

  it('menolak file tanpa progres', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 1, progress: {} });
    expect(parseProgressFile(text, known)).toEqual({ ok: false, error: 'empty' });
  });

  it('menolak file yang semua itemnya tidak dikenal (supaya "Ganti semua" tidak menghapus progres)', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 1, progress: { old1: 'done', old2: 'na' } });
    expect(parseProgressFile(text, known)).toEqual({ ok: false, error: 'empty' });
  });

  it('menolak file yang terlalu besar', () => {
    expect(parseProgressFile('x'.repeat(MAX_FILE_BYTES + 1), known)).toEqual({ ok: false, error: 'too-large' });
  });

  it('tidak terpengaruh key berbahaya seperti __proto__', () => {
    const text = '{"app":"kanongrid","version":1,"progress":{"__proto__":"done","a":"done"}}';
    const r = parseProgressFile(text, known);
    expect(r).toMatchObject({ ok: true, progress: { a: 'done' } });
    expect(({} as Record<string, unknown>).done).toBeUndefined();
  });
});

describe('applyImport', () => {
  const current = { a: 'done', b: 'na' } as const;

  it('merge: progres lama tetap, isi file menimpa item yang sama', () => {
    expect(applyImport(current, { b: 'done', c: 'na' }, 'merge')).toEqual({ a: 'done', b: 'done', c: 'na' });
  });

  it('replace: progres lama diganti seluruhnya', () => {
    expect(applyImport(current, { c: 'done' }, 'replace')).toEqual({ c: 'done' });
  });

  it('tidak mengubah objek aslinya', () => {
    const before = { ...current };
    applyImport(current, { a: 'na' }, 'merge');
    expect(current).toEqual(before);
  });
});
