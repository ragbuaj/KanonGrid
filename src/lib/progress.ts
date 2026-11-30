import type { Priority, PracticeStatus, ProgressMap } from '../data/types';
import { clearNotes } from './notes';
import { createScopedStore } from './scopedStore';

/** Cukup id dan prioritas, jadi bisa dipakai untuk ringkasan modul maupun modul lengkap. */
export interface StatsSource {
  practices: { id: string; priority: Priority }[];
}

export function sanitize(input: unknown): ProgressMap {
  const out: ProgressMap = {};
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (v === 'done' || v === 'na') out[k] = v;
    }
  }
  return out;
}

/** Progres proyek aktif (lihat projects.ts). */
const store = createScopedStore<ProgressMap>('progress', sanitize, {});
const read = () => store.read();
/** @returns false kalau gagal disimpan permanen (progres tetap jalan di memori sampai tab ditutup). */
const write = (next: ProgressMap) => store.write(next);

export function setStatus(practiceId: string, status: PracticeStatus | null) {
  const next = { ...read() };
  if (status) next[practiceId] = status;
  else delete next[practiceId];
  write(next);
}

/** Progres saat ini (salinan), mis. untuk diekspor atau digabung dengan hasil impor. */
export function getProgress(): ProgressMap {
  return { ...read() };
}

/** Progres proyek tertentu (hanya dibaca), mis. untuk ringkasan di daftar proyek. */
export function getProgressFor(projectId: string): ProgressMap {
  return store.read(projectId);
}

/**
 * Mengganti seluruh progres sekaligus (dipakai oleh fitur impor).
 * @returns false kalau browser menolak menyimpan, jadi progres akan hilang saat halaman ditutup.
 */
export function replaceProgress(next: ProgressMap): boolean {
  return write(sanitize(next));
}

export function resetModule(mod: StatsSource) {
  const next = { ...read() };
  mod.practices.forEach((p) => delete next[p.id]);
  write(next);
  // Catatan biasanya bukti untuk centang yang baru dihapus, jadi ikut dibersihkan.
  clearNotes(mod.practices.map((p) => p.id));
}

export function useProgress(): ProgressMap {
  return store.use();
}

export interface ModuleStats {
  total: number;
  done: number;
  na: number;
  /** Item yang dihitung (total dikurangi N/A). */
  applicable: number;
  percent: number;
  mustLeft: number;
}

export function moduleStats(mod: StatsSource, progress: ProgressMap): ModuleStats {
  let done = 0;
  let na = 0;
  let mustLeft = 0;
  for (const p of mod.practices) {
    const s = progress[p.id];
    if (s === 'done') done++;
    else if (s === 'na') na++;
    else if (p.priority === 'must') mustLeft++;
  }
  const total = mod.practices.length;
  const applicable = total - na;
  return { total, done, na, applicable, percent: applicable ? Math.round((done / applicable) * 100) : 100, mustLeft };
}

export function overallStats(mods: StatsSource[], progress: ProgressMap): ModuleStats {
  const acc = mods.map((m) => moduleStats(m, progress)).reduce(
    (a, s) => ({ total: a.total + s.total, done: a.done + s.done, na: a.na + s.na, mustLeft: a.mustLeft + s.mustLeft }),
    { total: 0, done: 0, na: 0, mustLeft: 0 },
  );
  const applicable = acc.total - acc.na;
  return { ...acc, applicable, percent: applicable ? Math.round((acc.done / applicable) * 100) : 100 };
}
