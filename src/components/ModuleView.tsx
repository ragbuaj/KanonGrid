import { useEffect, useMemo, useState } from 'react';
import { getLoadedModule, loadModule } from '../data';
import type { Module, ModuleMeta, Priority, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import type { UIKey } from '../i18n/ui';
import { useNotes } from '../lib/notes';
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

type LoadState = { status: 'loading' } | { status: 'ready'; module: Module } | { status: 'error' };

/** Memuat detail modul secara lazy. Ringkasannya (meta) sudah ada sejak awal. */
function useModuleDetail(meta: ModuleMeta | undefined) {
  // Modul yang sudah pernah dimuat (atau di-prefetch) langsung tampil tanpa skeleton.
  const [state, setState] = useState<LoadState>(() => {
    const cached = meta && getLoadedModule(meta.id);
    return cached ? { status: 'ready', module: cached } : { status: 'loading' };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!meta) return;
    const cached = getLoadedModule(meta.id);
    if (cached) {
      setState({ status: 'ready', module: cached });
      return;
    }
    let alive = true;
    setState({ status: 'loading' });
    loadModule(meta).then(
      (module) => alive && setState({ status: 'ready', module }),
      () => alive && setState({ status: 'error' }),
    );
    return () => {
      alive = false;
    };
  }, [meta, attempt]);

  // Percobaan pertama: muat ulang modulnya saja. Kalau masih gagal, kemungkinan besar file
  // chunk lama sudah hilang karena ada deploy baru, jadi muat ulang seluruh halaman.
  const retry = () => (attempt >= 1 ? window.location.reload() : setAttempt((a) => a + 1));
  return { state, retry };
}

interface Props {
  meta?: ModuleMeta;
  progress: ProgressMap;
  focusPracticeId?: string;
}

export function ModuleView({ meta, progress, focusPracticeId }: Props) {
  const { lang, t, tx } = useLang();
  const [filter, setFilter] = useState<Filter>('all');
  const notes = useNotes();
  const { state, retry } = useModuleDetail(meta);
  const module = state.status === 'ready' ? state.module : undefined;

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

  if (!meta) {
    return (
      <div className="empty">
        <p>{t('module.notFound')}</p>
        <a className="btn" href={toHash({ lang, view: 'home' })}>
          <Icon name="arrowLeft" size={16} /> {t('module.backHome')}
        </a>
      </div>
    );
  }

  const s = moduleStats(meta, progress);
  const hasNotes = meta.practices.some((p) => notes[p.id]);
  const hasProgress = s.done > 0 || s.na > 0 || hasNotes;

  return (
    <div className="module">
      <header className="module-header">
        <p className="eyebrow mono">
          {t('nav.modules')} / {meta.code}
        </p>
        <h1>{tx(meta.name)}</h1>
        <p className="lead">{tx(meta.description)}</p>
      </header>

      <div className="module-sticky">
        <div className="module-progress">
          <ProgressBar percent={s.percent} label={tx(meta.name)} />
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

      {/* Live region yang selalu ada, supaya screen reader membacakan perubahan status. */}
      <div className="sr-only" aria-live="polite">
        {state.status === 'loading' ? t('module.loading') : ''}
      </div>

      {state.status === 'loading' && (
        <div className="practice-list" aria-hidden="true">
          {Array.from({ length: Math.min(4, meta.practices.length) }, (_, i) => (
            <div key={i} className="card skeleton" aria-hidden="true">
              <span className="skeleton-line w-60" />
              <span className="skeleton-line w-30" />
              <span className="skeleton-line w-90" />
            </div>
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div className="empty" role="alert">
          <p>{t('module.loadError')}</p>
          <button type="button" className="btn" onClick={retry}>
            <Icon name="reset" size={16} /> {t('module.retry')}
          </button>
        </div>
      )}

      {module && (
        <>
          {module.diagram && filter === 'all' && <Diagram spec={module.diagram} />}

          {visible.length === 0 ? (
            <p className="empty-inline">{t('module.noMatch')}</p>
          ) : (
            <div className="practice-list">
              {visible.map((p) => (
                <PracticeCard
                  key={p.id}
                  module={module}
                  practice={p}
                  status={progress[p.id]}
                  note={notes[p.id]}
                  focused={p.id === focusPracticeId}
                />
              ))}
            </div>
          )}
        </>
      )}

      {hasProgress && (
        <div className="module-foot">
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm(t(hasNotes ? 'module.resetConfirmNotes' : 'module.resetConfirm'))) resetModule(meta);
            }}
          >
            <Icon name="reset" size={15} /> {t('module.reset')}
          </button>
        </div>
      )}
    </div>
  );
}
