import { describe, expect, it } from 'vitest';
import {
  addProject,
  DEFAULT_PROJECT_ID,
  LEGACY_KEYS,
  migrateStorage,
  PROJECTS_KEY,
  projectSlug,
  removeProject,
  renameProject,
  sanitizeProjectName,
  sanitizeProjects,
  scopedKey,
  selectProject,
  withTabActive,
  type KeyValueStorage,
  type ProjectsState,
} from '../lib/projects';

/** localStorage palsu berbasis Map. Bisa dipakai bersama oleh dua "tab". */
function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { map: Map<string, string> } {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
  };
}

const LEGACY = {
  [LEGACY_KEYS.progress]: JSON.stringify({ 'auth-hash': 'done', 'auth-mfa': 'na' }),
  [LEGACY_KEYS.notes]: JSON.stringify({ 'auth-hash': 'src/auth/hash.go:42' }),
  [LEGACY_KEYS.profile]: JSON.stringify({ answers: { payments: false }, applied: ['pay-1'] }),
};

const two: ProjectsState = {
  projects: [
    { id: DEFAULT_PROJECT_ID, name: '' },
    { id: 'p2', name: 'API toko' },
  ],
  activeId: 'p2',
};

describe('migrateStorage', () => {
  it('memindahkan progres, catatan, dan profil lama ke proyek pertama tanpa kehilangan data', () => {
    const s = memoryStorage(LEGACY);
    const state = migrateStorage(s);
    expect(state).toEqual({ projects: [{ id: DEFAULT_PROJECT_ID, name: '' }], activeId: DEFAULT_PROJECT_ID });
    expect(s.getItem(scopedKey(DEFAULT_PROJECT_ID, 'progress'))).toBe(LEGACY[LEGACY_KEYS.progress]);
    expect(s.getItem(scopedKey(DEFAULT_PROJECT_ID, 'notes'))).toBe(LEGACY[LEGACY_KEYS.notes]);
    expect(s.getItem(scopedKey(DEFAULT_PROJECT_ID, 'profile'))).toBe(LEGACY[LEGACY_KEYS.profile]);
    expect(JSON.parse(s.getItem(PROJECTS_KEY)!)).toEqual(state);
    // Data lama tidak dihapus: tetap ada sebagai cadangan.
    for (const k of Object.values(LEGACY_KEYS)) expect(s.getItem(k)).toBe(LEGACY[k]);
  });

  it('user baru tanpa data lama tetap mendapat satu proyek, tanpa kunci kosong', () => {
    const s = memoryStorage();
    const state = migrateStorage(s);
    expect(state.projects).toHaveLength(1);
    expect(state.activeId).toBe(DEFAULT_PROJECT_ID);
    expect([...s.map.keys()]).toEqual([PROJECTS_KEY]);
  });

  it('idempoten: dijalankan berulang hasilnya sama dan tidak menimpa progres yang sudah berubah', () => {
    const s = memoryStorage(LEGACY);
    const first = migrateStorage(s);
    s.setItem(scopedKey(DEFAULT_PROJECT_ID, 'progress'), JSON.stringify({ 'auth-hash': 'done' }));
    const second = migrateStorage(s);
    expect(second).toEqual(first);
    expect(s.getItem(scopedKey(DEFAULT_PROJECT_ID, 'progress'))).toBe(JSON.stringify({ 'auth-hash': 'done' }));
  });

  it('aman kalau dua tab migrasi bersamaan: keduanya menghasilkan state dan data yang sama', () => {
    const s = memoryStorage(LEGACY);
    const tabA = migrateStorage(s);
    const tabB = migrateStorage(s);
    expect(tabB).toEqual(tabA);
    expect(s.getItem(scopedKey(DEFAULT_PROJECT_ID, 'notes'))).toBe(LEGACY[LEGACY_KEYS.notes]);
  });

  it('tidak menimpa daftar proyek yang ditulis tab lain di tengah migrasi', () => {
    const s = memoryStorage(LEGACY);
    // Tab lain sudah migrasi dan membuat proyek kedua sebelum tab ini menulis daftar proyek.
    const realGet = s.getItem;
    let calls = 0;
    s.getItem = (k) => {
      if (k === PROJECTS_KEY && calls++ === 1) s.map.set(PROJECTS_KEY, JSON.stringify(two));
      return realGet(k);
    };
    const state = migrateStorage(s);
    expect(state).toEqual(two);
    expect(JSON.parse(s.map.get(PROJECTS_KEY)!)).toEqual(two);
  });

  it('membaca daftar proyek yang sudah ada tanpa mengubahnya', () => {
    const s = memoryStorage({ [PROJECTS_KEY]: JSON.stringify(two), ...LEGACY });
    expect(migrateStorage(s)).toEqual(two);
    expect(s.getItem(scopedKey(DEFAULT_PROJECT_ID, 'progress'))).toBeNull();
  });

  it('daftar proyek yang rusak dicadangkan dulu sebelum diganti, bukan dibuang', () => {
    const s = memoryStorage({ [PROJECTS_KEY]: '{rusak', ...LEGACY });
    const state = migrateStorage(s);
    expect(state.activeId).toBe(DEFAULT_PROJECT_ID);
    expect(s.getItem(`${PROJECTS_KEY}.bak`)).toBe('{rusak');
  });

  it('tetap jalan kalau penyimpanan menolak menulis (mode privat/penuh)', () => {
    const s = memoryStorage(LEGACY);
    s.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(migrateStorage(s).activeId).toBe(DEFAULT_PROJECT_ID);
  });
});

describe('sanitizeProjects', () => {
  it('menolak bentuk yang salah', () => {
    expect(sanitizeProjects(null)).toBeNull();
    expect(sanitizeProjects({ projects: [], activeId: 'x' })).toBeNull();
    expect(sanitizeProjects('x')).toBeNull();
  });

  it('membuang entri rusak dan ID ganda, dan memperbaiki activeId yang hilang', () => {
    const out = sanitizeProjects({
      projects: [{ id: 'a', name: 'A' }, { id: 'a', name: 'dup' }, { id: 5 }, { id: 'b', name: 7 }, { id: '__proto__', name: 'x' }],
      activeId: 'zzz',
    });
    expect(out).toEqual({ projects: [{ id: 'a', name: 'A' }, { id: 'b', name: '' }], activeId: 'a' });
  });
});

describe('operasi proyek', () => {
  it('addProject menambah di akhir dan langsung aktif', () => {
    const next = addProject(two, { id: 'p3', name: '  service   notifikasi ' });
    expect(next.projects.at(-1)).toEqual({ id: 'p3', name: 'service notifikasi' });
    expect(next.activeId).toBe('p3');
  });

  it('renameProject mengganti nama saja', () => {
    expect(renameProject(two, 'p2', 'API toko v2').projects[1]).toEqual({ id: 'p2', name: 'API toko v2' });
  });

  it('removeProject tidak pernah menghapus proyek terakhir', () => {
    const one: ProjectsState = { projects: [{ id: 'a', name: 'A' }], activeId: 'a' };
    expect(removeProject(one, 'a')).toBe(one);
  });

  it('removeProject pada proyek aktif memindahkan ke proyek lain', () => {
    const next = removeProject(two, 'p2');
    expect(next.projects.map((p) => p.id)).toEqual([DEFAULT_PROJECT_ID]);
    expect(next.activeId).toBe(DEFAULT_PROJECT_ID);
  });

  it('removeProject pada proyek lain mempertahankan yang aktif', () => {
    expect(removeProject(two, DEFAULT_PROJECT_ID).activeId).toBe('p2');
  });

  it('selectProject mengabaikan ID yang tidak dikenal', () => {
    expect(selectProject(two, 'nope')).toBe(two);
    expect(selectProject(two, DEFAULT_PROJECT_ID).activeId).toBe(DEFAULT_PROJECT_ID);
  });
});

describe('withTabActive (proyek aktif per tab)', () => {
  it('memakai proyek pilihan tab ini kalau masih ada', () => {
    expect(withTabActive(two, DEFAULT_PROJECT_ID).activeId).toBe(DEFAULT_PROJECT_ID);
  });

  it('kembali ke proyek bersama kalau pilihan tab sudah dihapus atau kosong', () => {
    expect(withTabActive(two, 'hilang')).toBe(two);
    expect(withTabActive(two, null)).toBe(two);
  });
});

describe('nama dan slug', () => {
  it('sanitizeProjectName merapikan spasi, membuang karakter kontrol, dan membatasi panjang', () => {
    expect(sanitizeProjectName('  API\n\ttoko\u0007 ')).toBe('API toko');
    expect(sanitizeProjectName('x'.repeat(200))).toHaveLength(60);
    expect(sanitizeProjectName(42)).toBe('');
  });

  it('projectSlug aman untuk nama file', () => {
    expect(projectSlug('API Toko')).toBe('api-toko');
    expect(projectSlug('Service Notifikasi (v2)!')).toBe('service-notifikasi-v2');
    expect(projectSlug('Café résumé')).toBe('cafe-resume');
    expect(projectSlug('   ')).toBe('project');
    expect(projectSlug('../../etc/passwd')).toBe('etc-passwd');
  });
});
