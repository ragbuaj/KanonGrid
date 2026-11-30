import { useMemo, useState } from 'react';
import type { Module, Priority, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import type { UIKey } from '../i18n/ui';
import { moduleStats, resetModule } from '../lib/progress';
import { toHash } from '../lib/router';
import { Diagram } from './Diagram';
import { Icon } from './Icon';
import { PracticeCard } from './PracticeCard';
import { ProgressBar } from './ProgressBar';

type Filter = 'all' | Priority | 'todo' | 'done';
const FILTERS: { id: Filter; key: UIKey }[] = [
  { id: 'all', key: 'filter.all' },
  { id: 'must', key: 'priority.must' },
  { id: 'should', key: 'priority.should' },
  { id: 'nice', key: 'priority.nice' },
  { id: 'todo', key: 'filter.todo' },
  { id: 'done', key: 'filter.done' },
];

interface Props {
  module?: Module;
  progress: ProgressMap;
  focusPracticeId?: string;
}

export function ModuleView({ module, progress, focusPracticeId }: Props) {
  const { lang, t, tx } = useLang();
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(() => {
    if (!module) return [];
    return module.practices.filter((p) => {
      const s = progress[p.id];
      switch (filter) {
        case 'all':
          return true;
        case 'todo':
          return !s;
        case 'done':
          return s === 'done';
        default:
          return p.priority === filter;
      }
    });
  }, [module, progress, filter]);

  if (!module) {
    return (
      <div className="empty">
        <p>{t('module.notFound')}</p>
        <a className="btn" href={toHash({ lang, view: 'home' })}>
          <Icon name="arrowLeft" size={16} /> {t('module.backHome')}
        </a>
      </div>
    );
  }

  const s = moduleStats(module, progress);
  const hasProgress = s.done > 0 || s.na > 0;

  return (
    <div className="module">
      <header className="module-header">
        <p className="eyebrow mono">
          {t('nav.modules')} / {module.code}
        </p>
        <h1>{tx(module.name)}</h1>
        <p className="lead">{tx(module.description)}</p>
      </header>

      <div className="module-sticky">
        <div className="module-progress">
          <ProgressBar percent={s.percent} label={tx(module.name)} />
          <span className="module-progress-text">
            {t('module.progress', { done: s.done, total: s.applicable })}
            {s.na > 0 && <> · {t('module.na', { n: s.na })}</>}
          </span>
        </div>
        <div className="chips" role="group" aria-label="Filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip ${filter === f.id ? 'is-active' : ''}`}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {t(f.key)}
            </button>
          ))}
        </div>
      </div>

      {module.diagram && filter === 'all' && <Diagram spec={module.diagram} />}

      {visible.length === 0 ? (
        <p className="empty-inline">{t('module.noMatch')}</p>
      ) : (
        <div className="practice-list">
          {visible.map((p) => (
            <PracticeCard key={p.id} module={module} practice={p} status={progress[p.id]} focused={p.id === focusPracticeId} />
          ))}
        </div>
      )}

      {hasProgress && (
        <div className="module-foot">
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm(t('module.resetConfirm'))) resetModule(module);
            }}
          >
            <Icon name="reset" size={15} /> {t('module.reset')}
          </button>
        </div>
      )}
    </div>
  );
}
