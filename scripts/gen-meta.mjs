// Membuat src/data/meta.generated.ts: ringkasan semua modul untuk bundle awal.
// Detail lengkap tiap modul tetap di src/data/modules/*.ts dan dimuat lazy saat modul dibuka.
//
// Dijalankan otomatis sebelum dev, build, test, dan typecheck (lihat package.json).
// Butuh Node.js yang bisa menjalankan file .ts langsung (Node 22.18+ / 23.6+).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (!process.features?.typescript) {
  throw new Error(
    `gen-meta butuh Node.js 22.18+ (atau 23.6+) yang bisa menjalankan file .ts langsung. Versi sekarang: ${process.version}.`,
  );
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modulesDir = resolve(root, 'src/data/modules');
const groups = JSON.parse(readFileSync(resolve(root, 'src/data/order.json'), 'utf8'));
if (!Array.isArray(groups)) throw new Error('order.json harus berupa daftar kelompok: [{ id, name: { id, en }, modules: [...] }]');
const groupIds = new Set();
for (const g of groups) {
  if (!g || typeof g.id !== 'string' || !/^[a-z0-9-]+$/.test(g.id)) throw new Error(`order.json: ID kelompok harus huruf kecil, angka, atau tanda hubung: ${JSON.stringify(g?.id)}`);
  if (groupIds.has(g.id)) throw new Error(`order.json: ID kelompok dobel: ${g.id}`);
  groupIds.add(g.id);
  if (!g.name?.id?.trim() || !g.name?.en?.trim()) throw new Error(`order.json: kelompok "${g.id}" butuh name.id dan name.en`);
  if (!Array.isArray(g.modules) || g.modules.length === 0) throw new Error(`order.json: kelompok "${g.id}" tidak punya modul`);
}
const order = groups.flatMap((g) => g.modules);
const dupInOrder = order.filter((id, i) => order.indexOf(id) !== i);
if (dupInOrder.length) throw new Error(`order.json: modul muncul lebih dari sekali: ${[...new Set(dupInOrder)].join(', ')}`);
const outFile = resolve(root, 'src/data/meta.generated.ts');

const files = readdirSync(modulesDir).filter((f) => f.endsWith('.ts'));
const byId = new Map();

for (const f of files) {
  let exported;
  try {
    exported = await import(pathToFileURL(resolve(modulesDir, f)).href);
  } catch (err) {
    throw new Error(
      `${f}: gagal dimuat (${err.message}). File modul hanya boleh berisi data dan "import type", tanpa import runtime lain.`,
    );
  }
  const mod = Object.values(exported).find((v) => v && typeof v === 'object' && Array.isArray(v.practices));
  if (!mod) throw new Error(`${f}: tidak ada export Module`);
  if (byId.has(mod.id)) throw new Error(`ID modul dobel: ${mod.id}`);
  byId.set(mod.id, { mod, file: basename(f, '.ts') });
}

const missingInOrder = [...byId.keys()].filter((id) => !order.includes(id));
const missingFile = order.filter((id) => !byId.has(id));
if (missingInOrder.length || missingFile.length) {
  throw new Error(
    `order.json tidak sinkron dengan src/data/modules.\n` +
      (missingInOrder.length ? `  Belum ada di order.json: ${missingInOrder.join(', ')}\n` : '') +
      (missingFile.length ? `  Tidak ada file modulnya: ${missingFile.join(', ')}\n` : ''),
  );
}

const metas = order.map((id) => {
  const { mod, file } = byId.get(id);
  return {
    id: mod.id,
    code: mod.code,
    name: mod.name,
    description: mod.description,
    file,
    practices: mod.practices.map((p) => ({ id: p.id, priority: p.priority, title: p.title, summary: p.summary, tags: p.tags })),
  };
});

const content =
  `// FILE INI DIBUAT OTOMATIS oleh scripts/gen-meta.mjs. Jangan diedit manual.\n` +
  `// Ubah konten di src/data/modules/*.ts atau urutan di src/data/order.json, lalu jalankan: npm run gen:meta\n` +
  `import type { ModuleGroup, ModuleMeta } from './types';\n\n` +
  `export const moduleGroups: ModuleGroup[] = ${JSON.stringify(
    groups.map((g) => ({ id: g.id, name: { id: g.name.id, en: g.name.en }, moduleIds: g.modules })),
    null,
    2,
  )};\n\n` +
  `export const moduleMetas: ModuleMeta[] = ${JSON.stringify(metas, null, 2)};\n`;

let previous = '';
try {
  previous = readFileSync(outFile, 'utf8');
} catch {
  /* belum ada */
}
if (previous !== content) {
  writeFileSync(outFile, content);
  console.log(`meta.generated.ts diperbarui (${groups.length} kelompok, ${metas.length} modul, ${metas.reduce((n, m) => n + m.practices.length, 0)} practice)`);
} else {
  console.log('meta.generated.ts sudah up to date');
}
