import { prefetchModule } from '../data';
import type { ModuleMeta, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { moduleStats } from '../lib/progress';
import { toHash } from '../lib/router';

interface Props {
  modules: ModuleMeta[];
  progress: ProgressMap;
  activeId?: string;
  onNavigate?: () => void;
}

/** Daftar modul yang dipakai di sidebar desktop dan di bottom sheet mobile. */
export function ModuleList({ modules, progress, activeId, onNavigate }: Props) {
  const { lang, t, tx } = useLang();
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
                <span className="module-link-count" aria-label={t('module.progress', { done: s.done, total: s.applicable })}>
                  {s.done}/{s.applicable}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
