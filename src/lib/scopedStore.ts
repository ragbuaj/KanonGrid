import { useSyncExternalStore } from 'react';
import { getActiveProjectId, getProjectsState, scopedKey, subscribeProjects, type Scope } from './projects';

export interface ScopedStore<T> {
  /** Nilai proyek aktif, atau proyek tertentu kalau `projectId` diberikan. */
  read(projectId?: string): T;
  /** @returns false kalau gagal disimpan permanen (nilai tetap ada di memori sampai tab ditutup). */
  write(next: T, projectId?: string): boolean;
  use(): T;
}

/**
 * Store localStorage per proyek dengan pola useSyncExternalStore + event `storage` lintas tab.
 * Ganti proyek = snapshot baru, jadi semua komponen yang memakai `use()` ikut berganti.
 */
export function createScopedStore<T>(scope: Scope, parse: (raw: unknown) => T, empty: T): ScopedStore<T> {
  const listeners = new Set<() => void>();
  /** Hanya proyek aktif yang di-cache; proyek lain dibaca langsung (jarang, mis. simpan catatan tertunda). */
  let cache: { projectId: string; value: T } | null = null;

  function load(projectId: string): T {
    try {
      const raw = localStorage.getItem(scopedKey(projectId, scope));
      return raw ? parse(JSON.parse(raw)) : empty;
    } catch {
      return empty;
    }
  }

  function read(projectId: string = getActiveProjectId()): T {
    if (cache && cache.projectId === projectId) return cache.value;
    const value = load(projectId);
    if (projectId === getActiveProjectId()) cache = { projectId, value };
    return value;
  }

  function write(next: T, projectId: string = getActiveProjectId()): boolean {
    // Proyek sudah dihapus (mis. di tab lain) saat simpanan tertunda: jangan hidupkan lagi kuncinya.
    if (!getProjectsState().projects.some((p) => p.id === projectId)) return false;
    if (projectId === getActiveProjectId()) cache = { projectId, value: next };
    else if (cache?.projectId === projectId) cache = null;
    let persisted = true;
    try {
      localStorage.setItem(scopedKey(projectId, scope), JSON.stringify(next));
    } catch {
      persisted = false; // penyimpanan penuh atau diblokir (mis. mode privat)
    }
    listeners.forEach((l) => l());
    return persisted;
  }

  function subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      // key null: localStorage.clear() di tab lain.
      if (e.key === null || e.key === scopedKey(getActiveProjectId(), scope)) {
        cache = null;
        cb();
      }
    };
    window.addEventListener('storage', onStorage);
    const unsubscribeProjects = subscribeProjects(cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener('storage', onStorage);
      unsubscribeProjects();
    };
  }

  const snapshot = () => read();
  return {
    read,
    write,
    use: () => useSyncExternalStore(subscribe, snapshot, () => empty),
  };
}
