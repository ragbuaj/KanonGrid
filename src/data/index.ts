import { moduleGroups, moduleMetas } from './meta.generated';
import type { Module, ModuleGroup, ModuleMeta } from './types';

/**
 * Ringkasan semua modul (dibuat oleh scripts/gen-meta.mjs), dimuat di bundle awal.
 * Urutan mengikuti src/data/order.json.
 */
export { moduleGroups, moduleMetas };

export interface ModuleSection {
  group: ModuleGroup;
  modules: ModuleMeta[];
}

/** Modul yang sudah dikelompokkan, siap ditampilkan berurutan. */
export const moduleSections: ModuleSection[] = moduleGroups.map((group) => ({
  group,
  modules: group.moduleIds.map((id) => {
    const meta = moduleMetas.find((m) => m.id === id);
    if (!meta) throw new Error(`Modul "${id}" di kelompok "${group.id}" tidak ditemukan`);
    return meta;
  }),
}));

// Setiap file modul menjadi chunk terpisah yang baru diunduh saat modulnya dibuka.
const loaders = import.meta.glob<Record<string, unknown>>('./modules/*.ts');
const cache = new Map<string, Promise<Module>>();
/** Modul yang sudah selesai dimuat, bisa dibaca sinkron supaya tidak ada skeleton yang berkedip. */
const resolved = new Map<string, Module>();

export function getLoadedModule(id: string): Module | undefined {
  return resolved.get(id);
}

function pickModule(exported: Record<string, unknown>): Module {
  const mod = Object.values(exported).find(
    (v): v is Module => !!v && typeof v === 'object' && Array.isArray((v as Module).practices),
  );
  if (!mod) throw new Error('File modul tidak meng-export Module');
  return mod;
}

export function findMeta(id: string): ModuleMeta | undefined {
  return moduleMetas.find((m) => m.id === id);
}

/** Mulai mengunduh modul lebih awal (mis. saat link di-hover), tanpa menunggu hasilnya. */
export function prefetchModule(meta: ModuleMeta): void {
  loadModule(meta).catch(() => {
    /* diabaikan: akan dicoba lagi saat modul benar-benar dibuka */
  });
}

/** Memuat detail lengkap satu modul. Hasilnya di-cache, jadi aman dipanggil berulang. */
export function loadModule(meta: ModuleMeta): Promise<Module> {
  const cached = cache.get(meta.id);
  if (cached) return cached;

  const loader = loaders[`./modules/${meta.file}.ts`];
  if (!loader) return Promise.reject(new Error(`Modul "${meta.id}" tidak ditemukan`));

  const p = loader().then((exported) => {
    const mod = pickModule(exported);
    resolved.set(meta.id, mod);
    return mod;
  });
  // Jangan simpan kegagalan (mis. jaringan putus) supaya bisa dicoba lagi.
  p.catch(() => cache.delete(meta.id));
  cache.set(meta.id, p);
  return p;
}
