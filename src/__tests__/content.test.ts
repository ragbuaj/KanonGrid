import { describe, expect, it } from 'vitest';
import { modules } from '../data';
import type { DiagramSpec, L, LList } from '../data/types';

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
