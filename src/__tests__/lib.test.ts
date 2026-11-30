import { describe, expect, it } from 'vitest';
import type { DiagramSpec, Module } from '../data/types';
import { layoutDiagram, wrap } from '../lib/diagramLayout';
import { toMarkdown } from '../lib/exportMarkdown';
import { moduleStats, overallStats, sanitize } from '../lib/progress';
import { parseHash, toHash } from '../lib/router';
import { buildIndex, normalize, search } from '../lib/search';
import { UI } from '../i18n/ui';

const l = (id: string, en = id) => ({ id, en });

const mod: Module & { file: string } = {
  id: 'auth',
  code: 'AN',
  file: 'auth',
  name: l('Autentikasi', 'Authentication'),
  description: l('desk', 'desc'),
  practices: [
    {
      id: 'p-hash',
      priority: 'must',
      title: l('Hash password', 'Hash passwords'),
      summary: l('pakai argon2', 'use argon2'),
      why: l('aman', 'safe'),
      how: { id: ['a'], en: ['a'] },
      tags: ['password', 'argon2'],
    },
    {
      id: 'p-limit',
      priority: 'must',
      title: l('Batasi percobaan login', 'Rate limit login attempts'),
      summary: l('per akun', 'per account'),
      why: l('brute force', 'brute force'),
      how: { id: ['b'], en: ['b'] },
      tags: ['rate limit'],
    },
    {
      id: 'p-mfa',
      priority: 'should',
      title: l('Dukung MFA', 'Support MFA'),
      summary: l('passkey', 'passkey'),
      why: l('phishing', 'phishing'),
      how: { id: ['c'], en: ['c'] },
      tags: ['mfa'],
    },
  ],
};

describe('router', () => {
  it('membaca hash beranda dan modul', () => {
    expect(parseHash('#/en', 'id')).toEqual({ lang: 'en', view: 'home' });
    expect(parseHash('#/id/m/auth', 'en')).toEqual({ lang: 'id', view: 'module', moduleId: 'auth', practiceId: undefined });
    expect(parseHash('#/en/m/auth/p-hash', 'id')).toEqual({ lang: 'en', view: 'module', moduleId: 'auth', practiceId: 'p-hash' });
  });

  it('memakai bahasa fallback kalau hash tidak punya bahasa', () => {
    expect(parseHash('', 'en')).toEqual({ lang: 'en', view: 'home' });
    expect(parseHash('#/m/auth', 'id')).toMatchObject({ lang: 'id', moduleId: 'auth' });
    expect(parseHash('#/fr/m/auth', 'id')).toMatchObject({ lang: 'id', view: 'home' });
  });

  it('toHash dan parseHash saling bolak-balik', () => {
    const r = { lang: 'en' as const, view: 'module' as const, moduleId: 'auth', practiceId: 'p-hash' };
    expect(parseHash(toHash(r), 'id')).toEqual(r);
  });

  it('tidak crash pada encoding rusak', () => {
    expect(() => parseHash('#/id/m/%E0%A4%A', 'id')).not.toThrow();
  });
});

describe('progress', () => {
  it('sanitize membuang nilai yang tidak dikenal', () => {
    expect(sanitize({ a: 'done', b: 'na', c: 'yes', d: 1 })).toEqual({ a: 'done', b: 'na' });
    expect(sanitize(null)).toEqual({});
    expect(sanitize(['done'])).toEqual({});
  });

  it('N/A tidak dihitung sebagai item yang perlu dikerjakan', () => {
    const s = moduleStats(mod, { 'p-hash': 'done', 'p-mfa': 'na' });
    expect(s).toMatchObject({ total: 3, done: 1, na: 1, applicable: 2, percent: 50, mustLeft: 1 });
  });

  it('modul yang semuanya N/A dianggap 100%', () => {
    const s = moduleStats(mod, { 'p-hash': 'na', 'p-limit': 'na', 'p-mfa': 'na' });
    expect(s.percent).toBe(100);
  });

  it('overallStats menjumlahkan semua modul', () => {
    const s = overallStats([mod, mod], { 'p-hash': 'done' });
    expect(s).toMatchObject({ total: 6, done: 2, applicable: 6, percent: 33 });
  });
});

describe('search', () => {
  const idIndex = buildIndex([mod], 'id');

  it('normalize menghapus aksen dan tanda baca', () => {
    expect(normalize('Café, JWT!')).toBe('cafe jwt');
  });

  it('menemukan item dari judul bahasa aktif', () => {
    expect(search(idIndex, 'batasi')[0].practice.id).toBe('p-limit');
  });

  it('menemukan item dari judul bahasa lain dan tag', () => {
    expect(search(idIndex, 'rate limit')[0].practice.id).toBe('p-limit');
    expect(search(idIndex, 'argon2')[0].practice.id).toBe('p-hash');
  });

  it('semua kata harus cocok', () => {
    expect(search(idIndex, 'password mfa')).toEqual([]);
  });

  it('query kurang dari 2 huruf tidak mencari', () => {
    expect(search(idIndex, 'a')).toEqual([]);
    expect(search(idIndex, '   ')).toEqual([]);
  });
});

describe('export markdown', () => {
  it('menandai selesai, belum, dan N/A', () => {
    const md = toMarkdown([mod], { 'p-hash': 'done', 'p-mfa': 'na' }, 'en');
    expect(md).toContain('# Authentication — Checklist');
    expect(md).toContain('- [x] Hash passwords — _Must_');
    expect(md).toContain('- [ ] Rate limit login attempts — _Must_');
    expect(md).toContain('- [ ] ~~Support MFA~~ (N/A) — _Should_');
  });

  it('menulis catatan di bawah item', () => {
    const md = toMarkdown([mod], { 'p-hash': 'done' }, 'en', { 'p-hash': 'src/auth/hash.go:42\nargon2id' });
    expect(md).toContain('- [x] Hash passwords — _Must_\n  - Note: src/auth/hash.go:42 argon2id');
    const id = toMarkdown([mod], {}, 'id', { 'p-hash': 'cek nanti' });
    expect(id).toContain('  - Catatan: cek nanti');
  });

  it('memakai heading per modul saat ekspor semua', () => {
    const md = toMarkdown([mod, { ...mod, id: 'x', name: l('Lain', 'Other') }], {}, 'id');
    expect(md).toContain('# KanonGrid — Checklist');
    expect(md).toContain('## Autentikasi');
    expect(md).toContain('## Lain');
  });
});

describe('diagram layout', () => {
  it('wrap memecah teks sesuai lebar', () => {
    expect(wrap('satu dua tiga empat', 9)).toEqual(['satu dua', 'tiga', 'empat']);
    expect(wrap('', 10)).toEqual(['']);
  });

  const spec: DiagramSpec = {
    title: l('t'),
    rows: [[{ id: 'a', label: l('A') }], [{ id: 'b', label: l('B') }, { id: 'c', label: l('C') }]],
    edges: [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
      { from: 'c', to: 'a' },
      { from: 'a', to: 'missing' },
    ],
  };

  it('node tidak keluar dari lebar dan baris tersusun ke bawah', () => {
    const lay = layoutDiagram(spec, 'id');
    for (const n of lay.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x + n.w).toBeLessThanOrEqual(lay.width);
    }
    const a = lay.nodes.find((n) => n.node.id === 'a')!;
    const b = lay.nodes.find((n) => n.node.id === 'b')!;
    expect(b.y).toBeGreaterThan(a.y + a.h);
    expect(lay.height).toBeGreaterThan(b.y + b.h);
  });

  it('edge ke node yang tidak ada diabaikan, edge balik diberi label vertikal', () => {
    const lay = layoutDiagram(spec, 'id');
    expect(lay.edges).toHaveLength(3);
    expect(lay.edges[2].labelAlign).toBe('vertical');
  });

  it('panah balik punya jalur kanan sendiri yang tidak menabrak node', () => {
    const lay = layoutDiagram(spec, 'id');
    const maxRight = Math.max(...lay.nodes.map((n) => n.x + n.w));
    expect(lay.edges[2].labelX).toBeGreaterThan(maxRight + 6);
    expect(lay.edges[2].labelX).toBeLessThan(lay.width);
  });
});

describe('i18n UI', () => {
  it('semua kunci UI punya teks di kedua bahasa', () => {
    const idKeys = Object.keys(UI.id).sort();
    expect(Object.keys(UI.en).sort()).toEqual(idKeys);
    for (const k of idKeys) {
      expect(UI.id[k as keyof typeof UI.id].trim(), k).not.toBe('');
      expect(UI.en[k as keyof typeof UI.en].trim(), k).not.toBe('');
    }
  });
});
