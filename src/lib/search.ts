import type { Lang, Module, Practice } from '../data/types';

export interface SearchHit {
  module: Module;
  practice: Practice;
  score: number;
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

interface Field {
  text: string;
  weight: number;
}

interface Entry {
  module: Module;
  practice: Practice;
  fields: Field[];
}

/**
 * Index dibuat untuk satu bahasa, tapi judul bahasa lain dan tag tetap ikut dicari.
 * Contoh: user dengan UI Indonesia mengetik "rate limit" tetap menemukan "Batasi percobaan login".
 */
export function buildIndex(modules: Module[], lang: Lang): Entry[] {
  const other: Lang = lang === 'id' ? 'en' : 'id';
  return modules.flatMap((module) =>
    module.practices.map((practice) => ({
      module,
      practice,
      fields: [
        { text: normalize(practice.title[lang]), weight: 6 },
        { text: normalize(practice.title[other]), weight: 4 },
        { text: normalize(practice.tags.join(' ')), weight: 4 },
        { text: normalize(module.name[lang] + ' ' + module.name[other]), weight: 2 },
        { text: normalize(practice.summary[lang]), weight: 2 },
        { text: normalize(practice.why[lang] + ' ' + practice.how[lang].join(' ')), weight: 1 },
      ],
    })),
  );
}

export function search(index: Entry[], query: string, limit = 30): SearchHit[] {
  const tokens = normalize(query).split(' ').filter((t) => t.length > 0);
  if (!tokens.length || normalize(query).length < 2) return [];

  const hits: SearchHit[] = [];
  for (const e of index) {
    let score = 0;
    let allMatched = true;
    for (const tok of tokens) {
      let best = 0;
      for (const f of e.fields) {
        const at = f.text.indexOf(tok);
        if (at === -1) continue;
        const wordStart = at === 0 || f.text[at - 1] === ' ';
        best = Math.max(best, f.weight * (wordStart ? 1.5 : 1));
      }
      if (best === 0) {
        allMatched = false;
        break;
      }
      score += best;
    }
    if (allMatched) {
      if (e.practice.priority === 'must') score += 0.5;
      hits.push({ module: e.module, practice: e.practice, score });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
