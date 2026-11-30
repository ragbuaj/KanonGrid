import type { Lang, Module, ProgressMap } from '../data/types';
import { UI } from '../i18n/ui';

export function toMarkdown(modules: Module[], progress: ProgressMap, lang: Lang): string {
  const ui = UI[lang];
  const lines: string[] = [];
  lines.push(`# ${modules.length === 1 ? modules[0].name[lang] : 'KanonGrid'} — Checklist`);
  lines.push('');
  for (const m of modules) {
    if (modules.length > 1) {
      lines.push(`## ${m.name[lang]}`);
      lines.push('');
    }
    for (const p of m.practices) {
      const s = progress[p.id];
      const box = s === 'done' ? '[x]' : '[ ]';
      const prio = ui[`priority.${p.priority}`];
      const title = s === 'na' ? `~~${p.title[lang]}~~ (${ui['practice.naBadge']})` : p.title[lang];
      lines.push(`- ${box} ${title} — _${prio}_`);
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}
