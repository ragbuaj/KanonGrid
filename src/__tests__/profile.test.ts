import { describe, expect, it } from 'vitest';
import { moduleMetas } from '../data';
import { PROFILE_QUESTIONS } from '../data/profile';
import { applyProfile, clearProfile, excludedModules, sanitizeProfile } from '../lib/profile';

const questions = [
  { id: 'pay', modules: ['payment'] },
  { id: 'ai', modules: ['ai-llm'] },
  { id: 'shared', modules: ['ai-llm', 'search'] },
];

const modules = [
  { id: 'payment', practices: [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }] },
  { id: 'ai-llm', practices: [{ id: 'a1' }] },
  { id: 'search', practices: [{ id: 's1' }] },
  { id: 'caching', practices: [{ id: 'c1' }] },
];

describe('PROFILE_QUESTIONS', () => {
  it('hanya memakai ID modul yang ada', () => {
    const ids = new Set(moduleMetas.map((m) => m.id));
    for (const q of PROFILE_QUESTIONS) for (const m of q.modules) expect(ids.has(m), m).toBe(true);
  });

  it('ID pertanyaan unik dan jumlahnya 5–8', () => {
    const ids = PROFILE_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(5);
    expect(ids.length).toBeLessThanOrEqual(8);
  });
});

describe('excludedModules', () => {
  it('kosong kalau belum ada jawaban', () => {
    expect(excludedModules({}, questions).size).toBe(0);
  });

  it('mengecualikan modul dari jawaban "tidak"', () => {
    expect([...excludedModules({ pay: false }, questions)]).toEqual(['payment']);
  });

  it('jawaban "ya" tidak mengecualikan apa pun', () => {
    expect(excludedModules({ pay: true }, questions).size).toBe(0);
  });

  it('modul tetap relevan kalau ada pertanyaan lain yang menjawab "ya" atau belum dijawab', () => {
    expect(excludedModules({ ai: false }, questions).has('ai-llm')).toBe(false);
    expect(excludedModules({ ai: false, shared: true }, questions).has('ai-llm')).toBe(false);
    const both = excludedModules({ ai: false, shared: false }, questions);
    expect(both.has('ai-llm')).toBe(true);
    expect(both.has('search')).toBe(true);
  });
});

describe('applyProfile', () => {
  it('menandai N/A item yang belum dicentang di modul yang tidak relevan', () => {
    const r = applyProfile({}, modules, { pay: false }, [], questions);
    expect(r.progress).toEqual({ p1: 'na', p2: 'na', p3: 'na' });
    expect([...r.applied].sort()).toEqual(['p1', 'p2', 'p3']);
  });

  it('tidak pernah menimpa item yang sudah selesai', () => {
    const r = applyProfile({ p1: 'done' }, modules, { pay: false }, [], questions);
    expect(r.progress.p1).toBe('done');
    expect(r.applied).not.toContain('p1');
  });

  it('N/A buatan user tidak dicatat sebagai milik profil', () => {
    const r = applyProfile({ p2: 'na' }, modules, { pay: false }, [], questions);
    expect(r.progress.p2).toBe('na');
    expect(r.applied).not.toContain('p2');
  });

  it('tidak mengubah objek progres asli', () => {
    const before = { c1: 'done' as const };
    applyProfile(before, modules, { pay: false }, [], questions);
    expect(before).toEqual({ c1: 'done' });
  });

  it('jawaban diubah ke "ya": N/A dari profil sebelumnya dibatalkan', () => {
    const first = applyProfile({}, modules, { pay: false }, [], questions);
    const second = applyProfile(first.progress, modules, { pay: true }, first.applied, questions);
    expect(second.progress).toEqual({});
    expect(second.applied).toEqual([]);
  });

  it('item profil yang sudah diubah user jadi selesai tetap selesai saat profil diterapkan ulang', () => {
    const first = applyProfile({}, modules, { pay: false }, [], questions);
    const edited = { ...first.progress, p1: 'done' as const };
    const second = applyProfile(edited, modules, { pay: true }, first.applied, questions);
    expect(second.progress).toEqual({ p1: 'done' });
  });

  it('menerapkan ulang jawaban yang sama tidak mengubah hasil', () => {
    const first = applyProfile({}, modules, { pay: false }, [], questions);
    const again = applyProfile(first.progress, modules, { pay: false }, first.applied, questions);
    expect(again.progress).toEqual(first.progress);
    expect([...again.applied].sort()).toEqual([...first.applied].sort());
  });

  it('modul relevan dan item lain tidak tersentuh', () => {
    const r = applyProfile({ c1: 'done', s1: 'na' }, modules, { pay: false }, [], questions);
    expect(r.progress.c1).toBe('done');
    expect(r.progress.s1).toBe('na');
  });
});

describe('clearProfile', () => {
  it('menghapus hanya N/A yang dibuat profil', () => {
    const first = applyProfile({ p2: 'na', c1: 'done' }, modules, { pay: false }, [], questions);
    expect(clearProfile(first.progress, first.applied)).toEqual({ p2: 'na', c1: 'done' });
  });

  it('tidak menghapus item profil yang sudah ditandai selesai', () => {
    expect(clearProfile({ p1: 'done', p2: 'na' }, ['p1', 'p2'])).toEqual({ p1: 'done' });
  });
});

describe('sanitizeProfile', () => {
  it('mengembalikan profil kosong untuk input rusak', () => {
    expect(sanitizeProfile(null)).toEqual({ answers: {}, applied: [] });
    expect(sanitizeProfile('x')).toEqual({ answers: {}, applied: [] });
    expect(sanitizeProfile([])).toEqual({ answers: {}, applied: [] });
  });

  it('hanya menyimpan jawaban boolean dan daftar ID string', () => {
    const input = { answers: { payments: false, ai: 'yes', realtime: true }, applied: ['a', 2, 'b'] };
    expect(sanitizeProfile(input)).toEqual({ answers: { payments: false, realtime: true }, applied: ['a', 'b'] });
  });

  it('membuang jawaban untuk pertanyaan yang tidak dikenal', () => {
    expect(sanitizeProfile({ answers: { bogus: true, payments: true } }).answers).toEqual({ payments: true });
  });
});
