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
  /** Contoh kasus nyata atau skenario konkret yang menunjukkan masalahnya terjadi. */
  scenario?: L;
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

/**
 * Ringkasan practice yang dimuat di awal (beranda, sidebar, pencarian, ekspor).
 * Detail lengkap (why, how, contoh, diagram) baru dimuat saat modulnya dibuka.
 */
export type PracticeMeta = Pick<Practice, 'id' | 'priority' | 'title' | 'summary' | 'tags'>;

/** Kelompok modul untuk navigasi (sidebar, sheet mobile, halaman Home). Sumber: src/data/order.json. */
export interface ModuleGroup {
  id: string;
  name: L;
  moduleIds: string[];
}

export interface ModuleMeta {
  id: string;
  code: string;
  name: L;
  description: L;
  /** Nama file di src/data/modules tanpa ekstensi, dipakai untuk lazy load. */
  file: string;
  practices: PracticeMeta[];
}

export type PracticeStatus = 'done' | 'na';
export type ProgressMap = Record<string, PracticeStatus>;
