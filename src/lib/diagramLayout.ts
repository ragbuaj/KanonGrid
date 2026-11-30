import type { DiagramEdge, DiagramNode, DiagramSpec, Lang } from '../data/types';

export const DIAGRAM_WIDTH = 360;
const PAD_X = 12;
const PAD_TOP = 12;
const COL_GAP = 14;
const ROW_GAP = 40;
const LINE_H = 16;
const SUB_LINE_H = 14;
const NODE_PAD_Y = 10;
const BACK_GUTTER = 22;
const CHAR_W = 6.9; // perkiraan lebar huruf 13px
const SUB_CHAR_W = 5.9; // perkiraan lebar huruf 11px

export interface LaidNode {
  node: DiagramNode;
  row: number;
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  subLines: string[];
}

export interface LaidEdge {
  edge: DiagramEdge;
  path: string;
  labelX: number;
  labelY: number;
  /** 'vertical' = label diputar mengikuti garis panah balik di sisi kanan. */
  labelAlign: 'center' | 'vertical';
  label?: string;
}

export interface DiagramLayout {
  width: number;
  height: number;
  nodes: LaidNode[];
  edges: LaidEdge[];
}

export function wrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

export function layoutDiagram(spec: DiagramSpec, lang: Lang, width = DIAGRAM_WIDTH): DiagramLayout {
  const nodes: LaidNode[] = [];
  const byId = new Map<string, LaidNode>();
  let y = PAD_TOP;

  // Panah balik (ke baris atas) dilewatkan di jalur kanan; sisakan ruang supaya label tidak menutupi node.
  const rowOf = new Map<string, number>();
  spec.rows.forEach((row, i) => row.forEach((n) => rowOf.set(n.id, i)));
  const hasBackEdge = spec.edges.some((e) => (rowOf.get(e.to) ?? 0) < (rowOf.get(e.from) ?? 0));
  const padRight = hasBackEdge ? PAD_X + BACK_GUTTER : PAD_X;

  spec.rows.forEach((row, rowIdx) => {
    const n = row.length;
    const w = (width - PAD_X - padRight - COL_GAP * (n - 1)) / n;
    const maxChars = Math.max(8, Math.floor((w - 16) / CHAR_W));
    const maxSubChars = Math.max(8, Math.floor((w - 16) / SUB_CHAR_W));
    const prepared = row.map((node) => {
      const lines = wrap(node.label[lang] || node.label.id, maxChars);
      const subLines = node.sub ? wrap(node.sub[lang] || node.sub.id, maxSubChars) : [];
      return { node, lines, subLines };
    });
    const h = Math.max(
      ...prepared.map((p) => NODE_PAD_Y * 2 + p.lines.length * LINE_H + p.subLines.length * SUB_LINE_H),
    );
    prepared.forEach((p, i) => {
      const laid: LaidNode = { ...p, row: rowIdx, x: PAD_X + i * (w + COL_GAP), y, w, h };
      nodes.push(laid);
      byId.set(p.node.id, laid);
    });
    y += h + ROW_GAP;
  });

  const height = y - ROW_GAP + PAD_TOP;

  const edges: LaidEdge[] = [];
  for (const edge of spec.edges) {
    const a = byId.get(edge.from);
    const b = byId.get(edge.to);
    if (!a || !b) continue;
    const label = edge.label ? edge.label[lang] || edge.label.id : undefined;
    const acx = a.x + a.w / 2;
    const bcx = b.x + b.w / 2;

    if (b.row > a.row) {
      const sy = a.y + a.h;
      const ey = b.y - 2;
      const my = (sy + ey) / 2;
      const path = Math.abs(acx - bcx) < 1 ? `M${acx} ${sy} V${ey}` : `M${acx} ${sy} C${acx} ${my} ${bcx} ${my} ${bcx} ${ey}`;
      edges.push({ edge, path, label, labelX: (acx + bcx) / 2, labelY: my, labelAlign: 'center' });
    } else if (b.row === a.row) {
      const leftToRight = a.x < b.x;
      const sx = leftToRight ? a.x + a.w : a.x;
      const ex = leftToRight ? b.x - 2 : b.x + b.w + 2;
      const cy = a.y + a.h / 2;
      edges.push({ edge, path: `M${sx} ${cy} H${ex}`, label, labelX: (sx + ex) / 2, labelY: cy - 8, labelAlign: 'center' });
    } else {
      // Panah balik ke atas: lewat sisi kanan supaya tidak menabrak node.
      const rx = width - PAD_X - BACK_GUTTER / 2 + 4;
      const sy = a.y + a.h / 2;
      const ey = b.y + b.h / 2;
      const path = `M${a.x + a.w} ${sy} H${rx} V${ey} H${b.x + b.w + 2}`;
      edges.push({ edge, path, label, labelX: rx, labelY: (sy + ey) / 2, labelAlign: 'vertical' });
    }
  }

  return { width, height, nodes, edges };
}
