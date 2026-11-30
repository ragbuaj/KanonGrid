import { prefetchModule, type ModuleSection } from '../data';
import type { ModuleMeta, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { useMemo } from 'react';
import { PROFILE_QUESTIONS } from '../data/profile';
import { excludedModules, useProfile } from '../lib/profile';
import { moduleStats, overallStats } from '../lib/progress';
import { toHash } from '../lib/router';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';

interface Props {
  modules: ModuleMeta[];
  sections: ModuleSection[];
  progress: ProgressMap;
  onOpenProfile: () => void;
}

export function HomeView({ modules, sections, progress, onOpenProfile }: Props) {
  const { lang, t, tx } = useLang();
  const all = overallStats(modules, progress);
  const profile = useProfile();
  const skipped = useMemo(() => excludedModules(profile.answers), [profile.answers]);
  const hasProfile = Object.keys(profile.answers).length > 0;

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

      <section className="profile-cta" aria-labelledby="profile-cta-title">
        <div className="profile-cta-text">
          <h2 id="profile-cta-title" className="profile-cta-title">{t('profile.title')}</h2>
          <p className="muted small">
            {skipped.size > 0 ? t('profile.cta.active', { n: skipped.size }) : t('profile.cta.empty', { n: PROFILE_QUESTIONS.length })}
          </p>
        </div>
        <button type="button" className="btn" onClick={onOpenProfile} aria-haspopup="dialog">
          <Icon name="filter" size={16} /> {t(hasProfile ? 'profile.cta.edit' : 'profile.cta.setup')}
        </button>
      </section>

      {sections.map(({ group, modules: groupModules }) => (
        <section key={group.id} className="module-section" aria-labelledby={`group-${group.id}`}>
          <h2 id={`group-${group.id}`} className="module-section-title">
            {tx(group.name)}
          </h2>
          <ul className="module-grid">
            {groupModules.map((m) => {
              const s = moduleStats(m, progress);
              const isSkipped = skipped.has(m.id);
              return (
                <li key={m.id}>
                  <a
                    className={`card module-card${isSkipped ? ' is-skipped' : ''}`}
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
                        {/* Kalau user mengaktifkan lagi item wajib di modul yang dilewati, tetap tampilkan sisanya. */}
                        {isSkipped && s.mustLeft === 0 ? (
                          <span>{t('profile.skipped')}</span>
                        ) : (
                          <span className={s.mustLeft ? 'text-danger' : 'text-success'}>
                            {s.mustLeft ? t('home.mustLeftCard', { n: s.mustLeft }) : t('home.allMustDone')}
                          </span>
                        )}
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
