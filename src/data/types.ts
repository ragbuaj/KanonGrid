export type Lang = 'id' | 'en';
export const LANGS: Lang[] = ['id', 'en'];

/** Teks dua bahasa. */
export interface L {
  id: string;
  en: string;
}

/** Daftar teks dua bahasa (urutan dan jumlah item boleh berbeda per bahasa, tapi sebaiknya sama). */
export interface LList {
  id: string[];
  en: string[];
}

export type Priority = 'must' | 'should' | 'nice';

export interface CodeExample {
  lang: string;
  code: string;
  caption?: L;
}

export type DiagramTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger';

export interface DiagramNode {
  id: string;
  label: L;
  sub?: L;
  tone?: DiagramTone;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: L;
  dashed?: boolean;
}

/**
 * Diagram alur vertikal. Setiap baris berisi 1–3 node yang disusun berdampingan,
 * baris disusun dari atas ke bawah supaya tetap terbaca di layar HP.
 */
export interface DiagramSpec {
  title: L;
  rows: DiagramNode[][];
  edges: DiagramEdge[];
  caption?: L;
}

export interface Reference {
  label: string;
  url: string;
}

export interface Practice {
  /** ID unik dan stabil. Dipakai sebagai kunci progres, jangan diganti setelah rilis. */
  id: string;
  title: L;
  summary: L;
  why: L;
  how: LList;
  avoid?: LList;
  example?: CodeExample;
  diagram?: DiagramSpec;
  priority: Priority;
  tags: string[];
  references?: Reference[];
}

export interface Module {
  id: string;
  /** Singkatan 2 huruf untuk ikon modul. */
  code: string;
  name: L;
  description: L;
  diagram?: DiagramSpec;
  practices: Practice[];
}

export type PracticeStatus = 'done' | 'na';
export type ProgressMap = Record<string, PracticeStatus>;
