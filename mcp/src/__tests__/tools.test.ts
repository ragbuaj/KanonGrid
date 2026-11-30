import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parseProgressFile } from '../../../src/lib/progressTransfer';
import { loadCatalog } from '../content';
import {
  DEFAULT_PROGRESS_FILE,
  getModule,
  getPractice,
  listModules,
  listOpenItems,
  readProgress,
  resolveProgressPath,
  searchPractices,
  setProgress,
  ToolError,
} from '../tools';

const cat = loadCatalog();
const firstModule = cat.metas[0];
const [p1, p2, p3] = firstModule.practices;
const NOW = new Date('2026-11-30T10:00:00.000Z');

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'kg-mcp-'));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function writeProgress(file: string, body: unknown) {
  writeFileSync(file, typeof body === 'string' ? body : JSON.stringify(body));
}

describe('content', () => {
  it('memuat semua modul dan detailnya', () => {
    expect(cat.metas.length).toBeGreaterThan(30);
    for (const m of cat.metas) expect(cat.modules.get(m.id)?.practices.length).toBe(m.practices.length);
  });
});

describe('listModules', () => {
  it('memberi id, nama, jumlah practice, dan jumlah must', () => {
    const list = listModules(cat, 'en');
    expect(list).toHaveLength(cat.metas.length);
    const first = list[0];
    expect(first).toEqual({
      id: firstModule.id,
      name: firstModule.name.en,
      group: expect.any(String),
      practices: firstModule.practices.length,
      must: firstModule.practices.filter((p) => p.priority === 'must').length,
    });
    expect(listModules(cat, 'id')[0].name).toBe(firstModule.name.id);
  });
});

describe('getModule', () => {
  it('memberi practice dengan prioritas dan ringkasan', () => {
    const mod = getModule(cat, firstModule.id, 'id');
    expect(mod.practices[0]).toEqual({ id: p1.id, priority: p1.priority, title: p1.title.id, summary: p1.summary.id });
  });

  it('menolak modul yang tidak ada', () => {
    expect(() => getModule(cat, 'nope', 'en')).toThrow(ToolError);
  });
});

describe('getPractice', () => {
  it('memberi detail lengkap dalam satu bahasa', () => {
    const full = cat.modules.get(firstModule.id)!.practices[0];
    const d = getPractice(cat, p1.id, 'en');
    expect(d.module).toEqual({ id: firstModule.id, name: firstModule.name.en });
    expect(d.title).toBe(full.title.en);
    expect(d.why).toBe(full.why.en);
    expect(d.how).toEqual(full.how.en);
    expect(d.priority).toBe(full.priority);
  });

  it('menolak practice yang tidak ada', () => {
    expect(() => getPractice(cat, 'nope', 'en')).toThrow(/nope/);
  });
});

describe('searchPractices', () => {
  it('mencari lintas bahasa', () => {
    const en = searchPractices(cat, p1.title.en, 'id');
    expect(en.map((h) => h.id)).toContain(p1.id);
    const id = searchPractices(cat, p1.title.id, 'en');
    expect(id.map((h) => h.id)).toContain(p1.id);
  });

  it('kueri terlalu pendek memberi hasil kosong', () => {
    expect(searchPractices(cat, 'a', 'en')).toEqual([]);
  });

  it('membatasi jumlah hasil', () => {
    expect(searchPractices(cat, 'data', 'en', 3).length).toBeLessThanOrEqual(3);
  });
});

describe('resolveProgressPath', () => {
  it('default ke kanongrid-progress.json di root', () => {
    expect(resolveProgressPath(root)).toBe(resolve(root, DEFAULT_PROGRESS_FILE));
  });

  it('path relatif tetap di dalam root', () => {
    mkdirSync(join(root, 'docs'));
    expect(resolveProgressPath(root, 'docs/kg.json')).toBe(resolve(root, 'docs/kg.json'));
    expect(resolveProgressPath(root, 'docs/../kg.json')).toBe(resolve(root, 'kg.json'));
  });

  it('menolak path relatif yang keluar dari root', () => {
    expect(() => resolveProgressPath(root, '../escape.json')).toThrow(ToolError);
    expect(() => resolveProgressPath(root, 'a/../../escape.json')).toThrow(ToolError);
  });

  it('menerima path absolut yang diberikan secara eksplisit', () => {
    const other = mkdtempSync(join(tmpdir(), 'kg-mcp-abs-'));
    try {
      expect(resolveProgressPath(root, join(other, 'p.json'))).toBe(resolve(other, 'p.json'));
    } finally {
      rmSync(other, { recursive: true, force: true });
    }
  });

  it('menolak null byte dan ekstensi selain .json', () => {
    expect(() => resolveProgressPath(root, 'a\0.json')).toThrow(ToolError);
    expect(() => resolveProgressPath(root, '.bashrc')).toThrow(/\.json/);
  });

  it('menolak path jaringan/perangkat (UNC) dan alternate data stream', () => {
    expect(() => resolveProgressPath(root, '\\\\attacker.host\\s\\x.json')).toThrow(/Network/);
    expect(() => resolveProgressPath(root, '//attacker.host/s/x.json')).toThrow(/Network/);
    expect(() => resolveProgressPath(root, '\\\\?\\C:\\x.json')).toThrow(ToolError);
    expect(() => resolveProgressPath(root, 'package.json:x.json')).toThrow(/":"/);
    expect(() => resolveProgressPath(root, 'C:x.json')).toThrow(ToolError);
  });

  it('menolak path yang terlalu panjang', () => {
    expect(() => resolveProgressPath(root, 'a'.repeat(2000) + '.json')).toThrow(ToolError);
  });

  it('menolak folder symlink yang mengarah ke luar root', () => {
    const outside = mkdtempSync(join(tmpdir(), 'kg-mcp-out-'));
    try {
      try {
        symlinkSync(outside, join(root, 'link'), 'junction');
      } catch {
        return; // OS tidak mengizinkan symlink: lewati
      }
      expect(() => resolveProgressPath(root, 'link/p.json')).toThrow(ToolError);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });
});

describe('readProgress', () => {
  it('file belum ada berarti progres kosong', () => {
    const r = readProgress(cat, root);
    expect(r).toMatchObject({ exists: false, progress: {}, notes: {}, done: 0, na: 0 });
  });

  it('membaca format cadangan dan membuang ID yang tidak dikenal', () => {
    writeProgress(join(root, DEFAULT_PROGRESS_FILE), {
      app: 'kanongrid',
      version: 2,
      exportedAt: '2026-01-01T00:00:00.000Z',
      progress: { [p1.id]: 'done', [p2.id]: 'na', ghost: 'done' },
      notes: { [p1.id]: 'src/a.ts:1' },
    });
    const r = readProgress(cat, root);
    expect(r).toMatchObject({
      exists: true,
      progress: { [p1.id]: 'done', [p2.id]: 'na' },
      notes: { [p1.id]: 'src/a.ts:1' },
      done: 1,
      na: 1,
      ignored: 1,
    });
  });

  it('menolak file yang bukan format KanonGrid', () => {
    writeProgress(join(root, DEFAULT_PROGRESS_FILE), { hello: 'world' });
    expect(() => readProgress(cat, root)).toThrow(/wrong-format/);
    writeProgress(join(root, DEFAULT_PROGRESS_FILE), 'not json');
    expect(() => readProgress(cat, root)).toThrow(ToolError);
  });
});

describe('listOpenItems', () => {
  it('memberi item yang belum done/na, bisa difilter', () => {
    writeProgress(join(root, DEFAULT_PROGRESS_FILE), {
      app: 'kanongrid',
      version: 2,
      progress: { [p1.id]: 'done', [p2.id]: 'na' },
    });
    const all = listOpenItems(cat, root, {});
    const total = cat.metas.reduce((n, m) => n + m.practices.length, 0);
    expect(all.items).toHaveLength(total - 2);
    expect(all.items.map((i) => i.id)).not.toContain(p1.id);

    const mod = listOpenItems(cat, root, { module: firstModule.id, lang: 'id' });
    expect(mod.items[0]).toEqual({ id: p3.id, module: firstModule.id, priority: p3.priority, title: p3.title.id });

    const must = listOpenItems(cat, root, { priority: 'must' });
    expect(must.items.every((i) => i.priority === 'must')).toBe(true);
  });

  it('menolak modul yang tidak ada', () => {
    expect(() => listOpenItems(cat, root, { module: 'nope' })).toThrow(ToolError);
  });
});

describe('setProgress', () => {
  const file = () => join(root, DEFAULT_PROGRESS_FILE);
  const known = () => new Set(cat.metas.flatMap((m) => m.practices.map((p) => p.id)));

  it('membuat file baru yang bisa diimpor aplikasi', () => {
    const r = setProgress(cat, root, [{ id: p1.id, status: 'done', note: 'src/auth.ts:10' }], undefined, NOW);
    expect(r).toMatchObject({ updated: 1, done: 1, na: 0 });
    const text = readFileSync(file(), 'utf8');
    expect(JSON.parse(text)).toEqual({
      app: 'kanongrid',
      version: 2,
      exportedAt: NOW.toISOString(),
      progress: { [p1.id]: 'done' },
      notes: { [p1.id]: 'src/auth.ts:10' },
    });
    const parsed = parseProgressFile(text, known());
    expect(parsed.ok).toBe(true);
  });

  it('menggabungkan dengan isi lama, null menghapus status', () => {
    setProgress(cat, root, [{ id: p1.id, status: 'done', note: 'a' }, { id: p2.id, status: 'na' }]);
    setProgress(cat, root, [{ id: p2.id, status: null }, { id: p3.id, status: 'done' }]);
    const saved = JSON.parse(readFileSync(file(), 'utf8'));
    expect(saved.progress).toEqual({ [p1.id]: 'done', [p3.id]: 'done' });
    expect(saved.notes).toEqual({ [p1.id]: 'a' });
  });

  it('mempertahankan nama proyek dari file ekspor aplikasi', () => {
    writeProgress(file(), { app: 'kanongrid', version: 2, exportedAt: NOW.toISOString(), project: 'API toko', progress: { [p1.id]: 'done' } });
    setProgress(cat, root, [{ id: p2.id, status: 'na' }], undefined, NOW);
    expect(JSON.parse(readFileSync(file(), 'utf8')).project).toBe('API toko');
  });

  it('note kosong menghapus catatan, note tidak diisi membiarkannya', () => {
    setProgress(cat, root, [{ id: p1.id, status: 'done', note: 'bukti' }]);
    setProgress(cat, root, [{ id: p1.id, status: 'done' }]);
    expect(JSON.parse(readFileSync(file(), 'utf8')).notes).toEqual({ [p1.id]: 'bukti' });
    setProgress(cat, root, [{ id: p1.id, status: 'done', note: '' }]);
    expect(JSON.parse(readFileSync(file(), 'utf8')).notes).toEqual({});
  });

  it('menolak seluruh panggilan kalau ada ID yang tidak dikenal', () => {
    expect(() => setProgress(cat, root, [{ id: p1.id, status: 'done' }, { id: 'ghost', status: 'done' }])).toThrow(/ghost/);
    expect(readdirSync(root)).toEqual([]);
  });

  it('menolak daftar kosong', () => {
    expect(() => setProgress(cat, root, [])).toThrow(ToolError);
  });

  it('tidak menimpa file yang bukan format KanonGrid', () => {
    writeProgress(file(), { hello: 'world' });
    expect(() => setProgress(cat, root, [{ id: p1.id, status: 'done' }])).toThrow(ToolError);
    expect(JSON.parse(readFileSync(file(), 'utf8'))).toEqual({ hello: 'world' });
  });

  it('tidak menimpa file JSONC yang menyelipkan objek KanonGrid di komentar', () => {
    const tsconfig = join(root, 'tsconfig.json');
    const body = `// {"app":"kanongrid","version":2,"progress":{"${p1.id}":"done"}}\n{ "compilerOptions": {} }\n`;
    writeFileSync(tsconfig, body);
    expect(() => setProgress(cat, root, [{ id: p2.id, status: 'done' }], 'tsconfig.json')).toThrow(/invalid-json/);
    expect(readFileSync(tsconfig, 'utf8')).toBe(body);
  });

  it('tidak menulis ke luar root lewat path relatif', () => {
    expect(() => setProgress(cat, root, [{ id: p1.id, status: 'done' }], '../escape.json')).toThrow(ToolError);
  });

  it('tidak meninggalkan file sementara', () => {
    setProgress(cat, root, [{ id: p1.id, status: 'done' }]);
    expect(readdirSync(root)).toEqual([DEFAULT_PROGRESS_FILE]);
  });

  it('memotong catatan yang terlalu panjang', () => {
    setProgress(cat, root, [{ id: p1.id, status: 'done', note: 'x'.repeat(2000) }]);
    expect(JSON.parse(readFileSync(file(), 'utf8')).notes[p1.id]).toHaveLength(500);
  });
});
