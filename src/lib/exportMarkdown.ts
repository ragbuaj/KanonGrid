import type { L, Lang, Priority, ProgressMap } from '../data/types';
import { UI } from '../i18n/ui';
import { noteInline, type NotesMap } from './notes';

/** Cukup nama dan daftar practice, jadi bisa memakai ringkasan modul tanpa memuat detailnya. */
interface ExportSource {
  name: L;
  practices: { id: string; priority: Priority; title: L }[];
}

export function toMarkdown(modules: ExportSource[], progress: ProgressMap, lang: Lang, notes: NotesMap = {}): string {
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
      if (notes[p.id]) lines.push(`  - ${ui['note.label']}: ${noteInline(notes[p.id])}`);
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}
