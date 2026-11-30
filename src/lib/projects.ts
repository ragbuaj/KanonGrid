import { useSyncExternalStore } from 'react';

/**
 * Beberapa proyek (workspace) per browser, mis. "API toko" dan "service notifikasi".
 * Progres, catatan, dan profil disimpan terpisah per proyek di `kanongrid.p.<id>.<scope>`.
 */
export interface Project {
  id: string;
  /** Kosong = nama bawaan ("Proyek saya" / "My project"), mengikuti bahasa yang aktif. */
  name: string;
}

export interface ProjectsState {
  projects: Project[];
  activeId: string;
}

export type Scope = 'progress' | 'notes' | 'profile';

/** Cukup getItem/setItem/removeItem, supaya migrasi bisa dites tanpa browser. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const PROJECTS_KEY = 'kanongrid.projects.v1';
/** ID tetap untuk proyek hasil migrasi: dua tab yang bermigrasi bersamaan menghasilkan data yang sama. */
export const DEFAULT_PROJECT_ID = 'default';
/** Kunci sebelum ada fitur proyek. Tidak dihapus setelah migrasi, jadi tetap ada sebagai cadangan. */
export const LEGACY_KEYS: Record<Scope, string> = {
  progress: 'kanongrid.progress.v1',
  notes: 'kanongrid.notes.v1',
  profile: 'kanongrid.profile.v1',
};
export const PROJECT_NAME_MAX = 60;
const SCOPES: Scope[] = ['progress', 'notes', 'profile'];

export function scopedKey(projectId: string, scope: Scope): string {
  return `kanongrid.p.${projectId}.${scope}`;
}

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/g;

export function sanitizeProjectName(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.replace(/\s+/g, ' ').replace(CONTROL, '').trim().slice(0, PROJECT_NAME_MAX).replace(/[\uD800-\uDBFF]$/, '').trim();
}

/** Nama proyek sebagai potongan nama file: huruf kecil ASCII, angka, dan tanda hubung. */
export function projectSlug(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');
  return slug || 'project';
}

const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

/** @returns null kalau bentuknya tidak bisa dipakai (tidak ada satu pun proyek yang valid). */
export function sanitizeProjects(input: unknown): ProjectsState | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const raw = input as { projects?: unknown; activeId?: unknown };
  if (!Array.isArray(raw.projects)) return null;
  const seen = new Set<string>();
  const projects: Project[] = [];
  for (const p of raw.projects) {
    if (!p || typeof p !== 'object') continue;
    const { id, name } = p as { id?: unknown; name?: unknown };
    if (typeof id !== 'string' || !ID_RE.test(id) || id === '__proto__' || seen.has(id)) continue;
    seen.add(id);
    projects.push({ id, name: sanitizeProjectName(name) });
  }
  if (projects.length === 0) return null;
  const activeId = typeof raw.activeId === 'string' && seen.has(raw.activeId) ? raw.activeId : projects[0].id;
  return { projects, activeId };
}

function readState(storage: KeyValueStorage): ProjectsState | null {
  try {
    const raw = storage.getItem(PROJECTS_KEY);
    return raw ? sanitizeProjects(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/**
 * Pastikan daftar proyek ada. Pertama kali dijalankan, data lama (progres, catatan, profil)
 * disalin ke proyek pertama. Idempoten: kunci proyek yang sudah ada tidak pernah ditimpa,
 * dan daftar proyek yang sudah ditulis tab lain dipakai apa adanya.
 */
export function migrateStorage(storage: KeyValueStorage): ProjectsState {
  let raw: string | null = null;
  try {
    raw = storage.getItem(PROJECTS_KEY);
    const existing = raw ? sanitizeProjects(JSON.parse(raw)) : null;
    if (existing) return existing;
  } catch {
    // JSON rusak: ditangani di bawah.
  }

  const fresh: ProjectsState = { projects: [{ id: DEFAULT_PROJECT_ID, name: '' }], activeId: DEFAULT_PROJECT_ID };
  try {
    // Daftar yang ada tapi rusak: cadangkan dulu supaya nama/ID proyek lain masih bisa dipulihkan.
    if (raw !== null) storage.setItem(`${PROJECTS_KEY}.bak`, raw);
    for (const scope of SCOPES) {
      const legacy = storage.getItem(LEGACY_KEYS[scope]);
      const target = scopedKey(DEFAULT_PROJECT_ID, scope);
      if (legacy !== null && storage.getItem(target) === null) storage.setItem(target, legacy);
    }
    // Cek lagi tepat sebelum menulis: tab lain mungkin sudah selesai migrasi dan menambah proyek.
    const raced = readState(storage);
    if (raced) return raced;
    storage.setItem(PROJECTS_KEY, JSON.stringify(fresh));
  } catch {
    // Penyimpanan diblokir/penuh: tetap jalan di memori.
  }
  return fresh;
}

/* ---------- Operasi murni pada state ---------- */

export function addProject(state: ProjectsState, project: Project): ProjectsState {
  return { projects: [...state.projects, { id: project.id, name: sanitizeProjectName(project.name) }], activeId: project.id };
}

export function renameProject(state: ProjectsState, id: string, name: string): ProjectsState {
  return { ...state, projects: state.projects.map((p) => (p.id === id ? { ...p, name: sanitizeProjectName(name) } : p)) };
}

/** Proyek terakhir tidak pernah dihapus. Kalau yang dihapus sedang aktif, pindah ke proyek pertama yang tersisa. */
export function removeProject(state: ProjectsState, id: string): ProjectsState {
  if (state.projects.length <= 1 || !state.projects.some((p) => p.id === id)) return state;
  const projects = state.projects.filter((p) => p.id !== id);
  return { projects, activeId: state.activeId === id ? projects[0].id : state.activeId };
}

export function selectProject(state: ProjectsState, id: string): ProjectsState {
  if (state.activeId === id || !state.projects.some((p) => p.id === id)) return state;
  return { ...state, activeId: id };
}

/**
 * Proyek aktif per tab: pilihan tab ini (sessionStorage) menang selama proyeknya masih ada.
 * Jadi ganti proyek di tab B tidak mengalihkan centang yang sedang dibuat di tab A.
 */
export function withTabActive(state: ProjectsState, tabActiveId: string | null): ProjectsState {
  if (!tabActiveId || tabActiveId === state.activeId || !state.projects.some((p) => p.id === tabActiveId)) return state;
  return { ...state, activeId: tabActiveId };
}

function newProjectId(): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${rand}`;
}

/* ---------- Penyimpanan (localStorage) ---------- */

const FALLBACK: ProjectsState = { projects: [{ id: DEFAULT_PROJECT_ID, name: '' }], activeId: DEFAULT_PROJECT_ID };
const listeners = new Set<() => void>();
let cache: ProjectsState | null = null;

function browserStorage(): KeyValueStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null; // akses localStorage bisa melempar error kalau diblokir
  }
}

/** Kunci sessionStorage untuk proyek aktif tab ini. activeId di localStorage = proyek terakhir dipakai (bawaan tab baru). */
const TAB_ACTIVE_KEY = 'kanongrid.activeProject';

function tabActiveId(): string | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(TAB_ACTIVE_KEY);
  } catch {
    return null;
  }
}

function read(): ProjectsState {
  if (cache) return cache;
  const storage = browserStorage();
  cache = storage ? withTabActive(migrateStorage(storage), tabActiveId()) : FALLBACK;
  // Tab baru: kunci proyek awalnya di tab ini, supaya tidak ikut pindah saat tab lain ganti proyek.
  try {
    if (tabActiveId() !== cache.activeId) sessionStorage.setItem(TAB_ACTIVE_KEY, cache.activeId);
  } catch {
    // sessionStorage diblokir: tab mengikuti proyek bersama.
  }
  return cache;
}

function write(next: ProjectsState): boolean {
  if (next === cache) return true;
  cache = next;
  let persisted = true;
  try {
    browserStorage()?.setItem(PROJECTS_KEY, JSON.stringify(next));
    sessionStorage.setItem(TAB_ACTIVE_KEY, next.activeId);
  } catch {
    persisted = false;
  }
  listeners.forEach((l) => l());
  return persisted;
}

export function getProjectsState(): ProjectsState {
  return read();
}

export function getActiveProjectId(): string {
  return read().activeId;
}

/** Buat proyek baru (kosong) dan langsung aktifkan. @returns ID proyek baru. */
export function createProject(name: string): string {
  const id = newProjectId();
  write(addProject(read(), { id, name }));
  return id;
}

export function setProjectName(id: string, name: string): boolean {
  return write(renameProject(read(), id, name));
}

export function switchProject(id: string): boolean {
  return write(selectProject(read(), id));
}

/** Hapus proyek beserta progres, catatan, dan profilnya. @returns false kalau tidak dihapus (mis. proyek terakhir). */
export function deleteProject(id: string): boolean {
  const current = read();
  const next = removeProject(current, id);
  if (next === current) return false;
  write(next);
  try {
    const storage = browserStorage();
    for (const scope of SCOPES) storage?.removeItem(scopedKey(id, scope));
  } catch {
    // Biarkan: kunci yatim tidak mengganggu, dan proyeknya sudah hilang dari daftar.
  }
  return true;
}

/** Berlangganan perubahan proyek (termasuk dari tab lain). Dipakai juga oleh store per proyek. */
export function subscribeProjects(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    // key null: localStorage.clear() di tab lain.
    if (e.key === PROJECTS_KEY || e.key === null) {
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

export function useProjects(): ProjectsState {
  return useSyncExternalStore(subscribeProjects, read, () => FALLBACK);
}
