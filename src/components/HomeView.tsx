import { prefetchModule, type ModuleSection } from '../data';
import type { ModuleMeta, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { moduleStats, overallStats } from '../lib/progress';
import { toHash } from '../lib/router';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';

interface Props {
  modules: ModuleMeta[];
  sections: ModuleSection[];
  progress: ProgressMap;
}

export function HomeView({ modules, sections, progress }: Props) {
  const { lang, t, tx } = useLang();
  const all = overallStats(modules, progress);

  return (
    <div className="home">
      <header className="home-hero">
        <h1>{t('home.title')}</h1>
        <p className="lead">{t('home.lead')}</p>
      </header>

      <section className="stats" aria-label={t('home.total')}>
        <div className="stat">
          <span className="stat-label">{t('home.total')}</span>
          <span className="stat-value">{all.percent}%</span>
          <ProgressBar percent={all.percent} label={t('home.total')} />
        </div>
        <div className="stat">
          <span className="stat-label">{t('home.modules')}</span>
          <span className="stat-value">{modules.length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t('home.practices')}</span>
          <span className="stat-value">{all.total}</span>
        </div>
        <div className="stat">
          <span className="stat-label">{t('home.mustLeft')}</span>
          <span className="stat-value">{all.mustLeft}</span>
        </div>
      </section>

      {sections.map(({ group, modules: groupModules }) => (
        <section key={group.id} className="module-section" aria-labelledby={`group-${group.id}`}>
          <h2 id={`group-${group.id}`} className="module-section-title">
            {tx(group.name)}
          </h2>
          <ul className="module-grid">
            {groupModules.map((m) => {
              const s = moduleStats(m, progress);
              return (
                <li key={m.id}>
                  <a
                    className="card module-card"
                    href={toHash({ lang, view: 'module', moduleId: m.id })}
                    onPointerEnter={() => prefetchModule(m)}
                    onFocus={() => prefetchModule(m)}
                  >
                    <span className="module-card-top">
                      <span className="mcode mcode-lg">{m.code}</span>
                      <span className="module-card-name">{tx(m.name)}</span>
                      <Icon name="chevronRight" size={18} className="muted" />
                    </span>
                    <span className="module-card-desc">{tx(m.description)}</span>
                    <span className="module-card-foot">
                      <ProgressBar percent={s.percent} label={tx(m.name)} />
                      <span className="module-card-meta">
                        <span>{t('module.progress', { done: s.done, total: s.applicable })}</span>
                        <span className={s.mustLeft ? 'text-danger' : 'text-success'}>
                          {s.mustLeft ? t('home.mustLeftCard', { n: s.mustLeft }) : t('home.allMustDone')}
                        </span>
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
