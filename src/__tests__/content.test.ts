import { describe, expect, it } from 'vitest';
import { loadModule, moduleGroups, moduleMetas, moduleSections } from '../data';
import groups from '../data/order.json';
import type { DiagramSpec, L, LList, Module } from '../data/types';

const order = groups.flatMap((g) => g.modules);

/** Modul yang setiap itemnya wajib punya contoh kasus dan referensi. Modul lain menyusul. */
const FULL_STANDARD = new Set(['multi-tenancy', 'audit-log', 'concurrency', 'infrastructure', 'workflow', 'media-processing']);

// Muat semua file modul langsung (eager) untuk divalidasi.
const files = import.meta.glob<Record<string, unknown>>('../data/modules/*.ts', { eager: true });
const modules: Module[] = Object.values(files)
  .flatMap((exp) => Object.values(exp))
  .filter((v): v is Module => !!v && typeof v === 'object' && Array.isArray((v as Module).practices))
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

describe('ringkasan modul (meta.generated.ts)', () => {
  it('order.json memuat semua modul, tanpa sisa', () => {
    expect([...order].sort()).toEqual(modules.map((m) => m.id).sort());
  });

  it('setiap modul masuk tepat satu kelompok', () => {
    expect(new Set(order).size).toBe(order.length);
  });

  it('kelompok punya ID unik, nama dua bahasa, dan minimal satu modul', () => {
    expect(new Set(groups.map((g) => g.id)).size).toBe(groups.length);
    for (const g of groups) {
      expect(g.name.id.trim() && g.name.en.trim(), g.id).toBeTruthy();
      expect(g.modules.length, g.id).toBeGreaterThan(0);
    }
  });

  it('kelompok di meta.generated.ts sinkron dengan order.json', () => {
    expect(moduleGroups).toEqual(groups.map((g) => ({ id: g.id, name: g.name, moduleIds: g.modules })));
    expect(moduleSections.flatMap((s) => s.modules.map((m) => m.id))).toEqual(moduleMetas.map((m) => m.id));
  });

  it('sinkron dengan file modul — kalau gagal, jalankan: npm run gen:meta', () => {
    const expected = modules.map((m) => ({
      id: m.id,
      code: m.code,
      name: m.name,
      description: m.description,
      practices: m.practices.map((p) => ({ id: p.id, priority: p.priority, title: p.title, summary: p.summary, tags: p.tags })),
    }));
    expect(moduleMetas.map(({ file: _file, ...rest }) => rest)).toEqual(expected);
  });

  it('setiap meta bisa dimuat lazy ke modul yang benar', async () => {
    for (const meta of moduleMetas) {
      const mod = await loadModule(meta);
      expect(mod.id).toBe(meta.id);
    }
  });
});

const filled = (l: L) => l.id.trim().length > 0 && l.en.trim().length > 0;
const filledList = (l: LList) => l.id.length > 0 && l.en.length > 0 && [...l.id, ...l.en].every((s) => s.trim().length > 0);

function checkDiagram(d: DiagramSpec, where: string) {
  expect(filled(d.title), `${where}: diagram title`).toBe(true);
  const ids = new Set<string>();
  for (const row of d.rows) {
    expect(row.length, `${where}: 1–3 node per baris`).toBeGreaterThanOrEqual(1);
    expect(row.length, `${where}: 1–3 node per baris`).toBeLessThanOrEqual(3);
    for (const n of row) {
      expect(ids.has(n.id), `${where}: node id dobel "${n.id}"`).toBe(false);
      ids.add(n.id);
      expect(filled(n.label), `${where}: label node "${n.id}"`).toBe(true);
      if (n.sub) expect(filled(n.sub), `${where}: sub node "${n.id}"`).toBe(true);
    }
  }
  for (const e of d.edges) {
    expect(ids.has(e.from), `${where}: edge from "${e.from}" tidak ada`).toBe(true);
    expect(ids.has(e.to), `${where}: edge to "${e.to}" tidak ada`).toBe(true);
    if (e.label) expect(filled(e.label), `${where}: label edge ${e.from}->${e.to}`).toBe(true);
  }
  if (d.caption) expect(filled(d.caption), `${where}: caption`).toBe(true);
}

describe('konten modul', () => {
  it('ID modul unik dan kode 2 huruf', () => {
    const ids = modules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of modules) expect(m.code).toMatch(/^[A-Z]{2}$/);
  });

  it('ID practice unik di seluruh modul', () => {
    const ids = modules.flatMap((m) => m.practices.map((p) => p.id));
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
  });

  for (const m of modules) {
    describe(`modul ${m.id}`, () => {
      it('nama, deskripsi, dan diagram terisi dua bahasa', () => {
        expect(filled(m.name)).toBe(true);
        expect(filled(m.description)).toBe(true);
        expect(m.practices.length).toBeGreaterThan(0);
        if (m.diagram) checkDiagram(m.diagram, `${m.id} (konsep)`);
      });

      for (const p of m.practices) {
        it(`practice ${p.id} lengkap`, () => {
          expect(p.id).toMatch(/^[a-z0-9-]+$/);
          expect(['must', 'should', 'nice']).toContain(p.priority);
          expect(filled(p.title), 'title').toBe(true);
          expect(filled(p.summary), 'summary').toBe(true);
          expect(filled(p.why), 'why').toBe(true);
          expect(filledList(p.how), 'how').toBe(true);
          expect(p.how.id.length, 'jumlah langkah how ID dan EN sama').toBe(p.how.en.length);
          if (p.scenario) expect(filled(p.scenario), 'scenario').toBe(true);
          if (FULL_STANDARD.has(m.id)) {
            expect(p.scenario, 'modul ini wajib punya contoh kasus di setiap item').toBeDefined();
            expect(p.references?.length ?? 0, 'modul ini wajib punya referensi di setiap item').toBeGreaterThan(0);
          }
          if (p.avoid) {
            expect(filledList(p.avoid), 'avoid').toBe(true);
            expect(p.avoid.id.length, 'jumlah avoid ID dan EN sama').toBe(p.avoid.en.length);
          }
          if (p.example) {
            expect(p.example.code.trim().length).toBeGreaterThan(0);
            if (p.example.caption) expect(filled(p.example.caption)).toBe(true);
          }
          if (p.diagram) checkDiagram(p.diagram, p.id);
          expect(p.tags.length).toBeGreaterThan(0);
          for (const r of p.references ?? []) expect(r.url).toMatch(/^https:\/\//);
        });
      }
    });
  }
});
