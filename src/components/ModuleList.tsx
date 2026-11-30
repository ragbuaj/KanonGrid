import { useId } from 'react';
import { prefetchModule, type ModuleSection } from '../data';
import type { ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { moduleStats } from '../lib/progress';
import { toHash } from '../lib/router';

interface Props {
  sections: ModuleSection[];
  progress: ProgressMap;
  activeId?: string;
  onNavigate?: () => void;
}

/** Daftar modul per kelompok, dipakai di sidebar desktop dan di bottom sheet mobile. */
export function ModuleList({ sections, progress, activeId, onNavigate }: Props) {
  const { lang, t, tx } = useLang();
  const baseId = useId();
  return (
    <nav aria-label={t('nav.modules')}>
      <ul className="module-list">
        <li>
          <a
            href={toHash({ lang, view: 'home' })}
            className={`module-link ${!activeId ? 'is-active' : ''}`}
            aria-current={!activeId ? 'page' : undefined}
            onClick={onNavigate}
          >
            <span className="mcode">OV</span>
            <span className="module-link-name">{t('nav.overview')}</span>
          </a>
        </li>
      </ul>
      {sections.map(({ group, modules }) => {
        const headingId = `${baseId}-${group.id}`;
        return (
          <div key={group.id} className="module-group">
            <h3 id={headingId} className="module-group-title">
              {tx(group.name)}
            </h3>
            <ul className="module-list" aria-labelledby={headingId}>
              {modules.map((m) => {
                const s = moduleStats(m, progress);
                const active = m.id === activeId;
                return (
                  <li key={m.id}>
                    <a
                      href={toHash({ lang, view: 'module', moduleId: m.id })}
                      className={`module-link ${active ? 'is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={onNavigate}
                      onPointerEnter={() => prefetchModule(m)}
                      onFocus={() => prefetchModule(m)}
                    >
                      <span className="mcode">{m.code}</span>
                      <span className="module-link-name">{tx(m.name)}</span>
                      <span className="module-link-count" aria-hidden="true">
                        {s.done}/{s.applicable}
                      </span>
                      <span className="sr-only">{t('module.progress', { done: s.done, total: s.applicable })}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
