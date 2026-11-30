import { useSyncExternalStore } from 'react';
import { PROFILE_QUESTIONS, type ProfileQuestion } from '../data/profile';
import type { ProgressMap } from '../data/types';
import { getProgress, replaceProgress } from './progress';

/** Jawaban per pertanyaan. Tidak ada kunci = belum dijawab (modul dianggap relevan). */
export type ProfileAnswers = Partial<Record<string, boolean>>;

export interface Profile {
  answers: ProfileAnswers;
  /** ID item yang ditandai N/A oleh profil, supaya bisa dibatalkan tanpa menyentuh N/A buatan user. */
  applied: string[];
}

interface ModuleLike {
  id: string;
  practices: readonly { id: string }[];
}

const KEY = 'kanongrid.profile.v1';
const EMPTY: Profile = { answers: {}, applied: [] };

/**
 * Modul yang tidak relevan: setiap pertanyaan yang memetakannya dijawab "tidak".
 * Kalau satu saja pertanyaan menjawab "ya" atau belum dijawab, modul tetap relevan.
 */
export function excludedModules(answers: ProfileAnswers, questions: readonly ProfileQuestion[] = PROFILE_QUESTIONS): Set<string> {
  const relevant = new Set<string>();
  const candidates = new Set<string>();
  for (const q of questions) {
    for (const m of q.modules) (answers[q.id] === false ? candidates : relevant).add(m);
  }
  return new Set([...candidates].filter((m) => !relevant.has(m)));
}

/** Menghapus N/A yang dibuat profil. Item yang sudah diubah user (mis. jadi selesai) dibiarkan. */
export function clearProfile(progress: ProgressMap, applied: readonly string[]): ProgressMap {
  const next = { ...progress };
  for (const id of applied) if (next[id] === 'na') delete next[id];
  return next;
}

/**
 * Menerapkan jawaban profil: batalkan N/A profil sebelumnya, lalu tandai N/A item yang
 * belum punya status di modul yang tidak relevan. Item selesai dan N/A buatan user tidak disentuh.
 */
export function applyProfile(
  progress: ProgressMap,
  modules: readonly ModuleLike[],
  answers: ProfileAnswers,
  prevApplied: readonly string[],
  questions: readonly ProfileQuestion[] = PROFILE_QUESTIONS,
): { progress: ProgressMap; applied: string[] } {
  const next = clearProfile(progress, prevApplied);
  const excluded = excludedModules(answers, questions);
  const applied: string[] = [];
  for (const m of modules) {
    if (!excluded.has(m.id)) continue;
    for (const p of m.practices) {
      if (next[p.id]) continue;
      next[p.id] = 'na';
      applied.push(p.id);
    }
  }
  return { progress: next, applied };
}

export function sanitizeProfile(input: unknown, questions: readonly ProfileQuestion[] = PROFILE_QUESTIONS): Profile {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { answers: {}, applied: [] };
  const raw = input as { answers?: unknown; applied?: unknown };
  const known = new Set(questions.map((q) => q.id));
  const answers: ProfileAnswers = {};
  if (raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers)) {
    for (const [k, v] of Object.entries(raw.answers as Record<string, unknown>)) {
      if (known.has(k) && typeof v === 'boolean') answers[k] = v;
    }
  }
  const applied = Array.isArray(raw.applied) ? raw.applied.filter((v): v is string => typeof v === 'string') : [];
  return { answers, applied };
}

/* ---------- Penyimpanan (localStorage, di samping kanongrid.progress.v1) ---------- */

const listeners = new Set<() => void>();
let cache: Profile | null = null;

function read(): Profile {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? sanitizeProfile(JSON.parse(raw)) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Profile): boolean {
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

/**
 * Simpan jawaban dan terapkan ke progres. Progres dibaca langsung dari penyimpanan supaya tidak usang.
 * @returns jumlah item yang ditandai N/A, dan `persisted: false` kalau browser menolak menyimpan.
 */
export function saveProfile(answers: ProfileAnswers, modules: readonly ModuleLike[]): { marked: number; persisted: boolean } {
  const result = applyProfile(getProgress(), modules, answers, read().applied);
  const okProgress = replaceProgress(result.progress);
  const okProfile = write({ answers: { ...answers }, applied: result.applied });
  return { marked: result.applied.length, persisted: okProgress && okProfile };
}

/** Hapus profil dan semua N/A yang dibuatnya. */
export function resetProfile(): boolean {
  const okProgress = replaceProgress(clearProfile(getProgress(), read().applied));
  const okProfile = write(EMPTY);
  return okProgress && okProfile;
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

export function useProfile(): Profile {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
