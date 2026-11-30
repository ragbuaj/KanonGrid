import { useSyncExternalStore } from 'react';
import type { Priority, PracticeStatus, ProgressMap } from '../data/types';
import { clearNotes } from './notes';

/** Cukup id dan prioritas, jadi bisa dipakai untuk ringkasan modul maupun modul lengkap. */
export interface StatsSource {
  practices: { id: string; priority: Priority }[];
}

const KEY = 'kanongrid.progress.v1';
const listeners = new Set<() => void>();
let cache: ProgressMap | null = null;

function read(): ProgressMap {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    cache = sanitize(parsed);
  } catch {
    cache = {};
  }
  return cache;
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

/** @returns false kalau gagal disimpan permanen (progres tetap jalan di memori sampai tab ditutup). */
function write(next: ProgressMap): boolean {
  cache = next;
  let persisted = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    persisted = false; // penyimpanan penuh atau diblokir (mis. mode privat)
  }
  listeners.forEach((l) => l());
  return persisted;
}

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

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

const EMPTY: ProgressMap = {};

export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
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
