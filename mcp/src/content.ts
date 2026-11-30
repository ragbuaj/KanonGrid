import { moduleGroups, moduleMetas } from '../../src/data/meta.generated';
import type { Module, ModuleGroup, ModuleMeta, PracticeMeta } from '../../src/data/types';

/** Seluruh konten checklist, dibaca langsung dari src/data (tidak ada salinan data). */
export interface Catalog {
  groups: ModuleGroup[];
  /** Ringkasan modul, urut sesuai src/data/order.json. */
  metas: ModuleMeta[];
  /** Detail lengkap per ID modul. */
  modules: Map<string, Module>;
  /** ID practice → modul dan ringkasannya. */
  practices: Map<string, { module: ModuleMeta; practice: PracticeMeta }>;
}

/**
 * Di server, file modul ikut di-bundle oleh `vite build --ssr` (eager glob), jadi tidak ada
 * lazy load seperti di aplikasi web. Di Vitest, glob yang sama dibaca langsung dari sumbernya.
 */
const files = import.meta.glob<Record<string, unknown>>('../../src/data/modules/*.ts', { eager: true });

function pickModule(exported: Record<string, unknown>): Module | undefined {
  return Object.values(exported).find(
    (v): v is Module => !!v && typeof v === 'object' && Array.isArray((v as Module).practices),
  );
}

export function loadCatalog(): Catalog {
  const byId = new Map<string, Module>();
  for (const exported of Object.values(files)) {
    const mod = pickModule(exported);
    if (mod) byId.set(mod.id, mod);
  }
  const practices: Catalog['practices'] = new Map();
  for (const meta of moduleMetas) {
    if (!byId.has(meta.id)) throw new Error(`Detail modul "${meta.id}" tidak ditemukan`);
    for (const practice of meta.practices) practices.set(practice.id, { module: meta, practice });
  }
  return { groups: moduleGroups, metas: moduleMetas, modules: byId, practices };
}
