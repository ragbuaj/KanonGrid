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
    expect(parsed).toEqual({ app: 'kanongrid', version: 2, exportedAt: '2026-11-30T10:00:00.000Z', progress: { a: 'done', b: 'na' }, notes: {} });
  });

  it('membuang status yang tidak valid sebelum disimpan', () => {
    const parsed = JSON.parse(serializeProgress({ a: 'done', b: 'oops' as never }, NOW));
    expect(parsed.progress).toEqual({ a: 'done' });
  });

  it('menulis catatan yang sudah dirapikan', () => {
    const parsed = JSON.parse(serializeProgress({ a: 'done' }, NOW, { a: '  src/a.ts:1 ', b: '   ' }));
    expect(parsed.notes).toEqual({ a: 'src/a.ts:1' });
  });

  it('nama file memakai tanggal', () => {
    expect(progressFilename(NOW)).toBe('kanongrid-progress-2026-11-30.json');
  });
});

describe('parseProgressFile', () => {
  it('ekspor lalu impor menghasilkan progres yang sama', () => {
    const r = parseProgressFile(serializeProgress({ a: 'done', b: 'na' }, NOW), known);
    expect(r).toEqual({ ok: true, progress: { a: 'done', b: 'na' }, notes: {}, done: 1, na: 1, ignored: 0, exportedAt: '2026-11-30T10:00:00.000Z' });
  });

  it('mengabaikan ID yang tidak dikenal dan melaporkan jumlahnya', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 1, progress: { a: 'done', zzz: 'done', yyy: 'na' } });
    const r = parseProgressFile(text, known);
    expect(r).toMatchObject({ ok: true, progress: { a: 'done' }, done: 1, na: 0, ignored: 2 });
  });

  it('ekspor lalu impor membawa catatan', () => {
    const r = parseProgressFile(serializeProgress({ a: 'done' }, NOW, { a: 'src/a.ts:1', c: 'PR #12' }), known);
    expect(r).toMatchObject({ ok: true, progress: { a: 'done' }, notes: { a: 'src/a.ts:1', c: 'PR #12' } });
  });

  it('file v1 (tanpa catatan) tetap bisa diimpor', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 1, exportedAt: '2026-01-01T00:00:00.000Z', progress: { a: 'done' } });
    const r = parseProgressFile(text, known);
    expect(r).toMatchObject({ ok: true, progress: { a: 'done' }, done: 1 });
    // Tanpa field `notes`, catatan lokal tidak boleh ikut terhapus saat "Ganti semua".
    expect(r.ok && r.notes).toBeUndefined();
  });

  it('catatan untuk ID tidak dikenal diabaikan dan ikut dihitung', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 2, progress: { a: 'done', old: 'done' }, notes: { a: 'ok', old: 'x', gone: 'y' } });
    expect(parseProgressFile(text, known)).toMatchObject({ ok: true, notes: { a: 'ok' }, ignored: 2 });
  });

  it('catatan dirapikan saat dibaca (panjang, spasi, bukan string)', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 2, progress: { a: 'done' }, notes: { a: '  ' + 'z'.repeat(900), b: 7, c: '   ' } });
    const r = parseProgressFile(text, known);
    expect(r.ok && r.notes?.a).toHaveLength(500);
    expect(r.ok && Object.keys(r.notes ?? {})).toEqual(['a']);
  });

  it('file yang hanya berisi catatan tetap diterima', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 2, progress: {}, notes: { b: 'belum, lihat issue #3' } });
    expect(parseProgressFile(text, known)).toMatchObject({ ok: true, progress: {}, notes: { b: 'belum, lihat issue #3' }, done: 0, na: 0 });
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

  it('berlaku sama untuk catatan', () => {
    const notes = { a: 'lama', b: 'tetap' };
    expect(applyImport(notes, { a: 'baru', c: 'tambah' }, 'merge')).toEqual({ a: 'baru', b: 'tetap', c: 'tambah' });
    expect(applyImport(notes, { c: 'tambah' }, 'replace')).toEqual({ c: 'tambah' });
  });

  it('tidak mengubah objek aslinya', () => {
    const before = { ...current };
    applyImport(current, { a: 'na' }, 'merge');
    expect(current).toEqual(before);
  });
});

describe('proyek di file cadangan', () => {
  it('nama file memakai slug proyek kalau ada', () => {
    expect(progressFilename(NOW, 'API Toko')).toBe('kanongrid-progress-api-toko-2026-11-30.json');
  });

  it('nama proyek ikut disimpan sebagai metadata dan terbaca lagi saat impor', () => {
    const text = serializeProgress({ a: 'done' }, NOW, {}, '  API\ntoko ');
    expect(JSON.parse(text).project).toBe('API toko');
    expect(parseProgressFile(text, known)).toMatchObject({ ok: true, project: 'API toko' });
  });

  it('format tetap v2 dan tanpa nama proyek field-nya tidak ditulis (file lama tetap kompatibel)', () => {
    const parsed = JSON.parse(serializeProgress({ a: 'done' }, NOW));
    expect(parsed.version).toBe(2);
    expect('project' in parsed).toBe(false);
  });

  it('metadata proyek yang bukan teks diabaikan', () => {
    const text = JSON.stringify({ app: 'kanongrid', version: 2, project: { evil: true }, progress: { a: 'done' } });
    const r = parseProgressFile(text, known);
    expect(r.ok && r.project).toBeUndefined();
  });
});
