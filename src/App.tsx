import { useEffect, useId, useState } from 'react';
import { findMeta, moduleMetas as modules, moduleSections } from './data';
import type { Lang } from './data/types';
import { LangProvider, useLang } from './i18n/LangContext';
import { useProgress } from './lib/progress';
import { useProjects } from './lib/projects';
import { navigate, parseHash, preferredLang, rememberLang, toHash, useHash, type Route } from './lib/router';
import { Dialog } from './components/Dialog';
import { ExportDialog } from './components/ExportDialog';
import { HomeView } from './components/HomeView';
import { Icon } from './components/Icon';
import { ModuleList } from './components/ModuleList';
import { ModuleView } from './components/ModuleView';
import { ProfileDialog } from './components/ProfileDialog';
import { ProjectSwitcher } from './components/ProjectSwitcher';
import { SearchDialog } from './components/SearchDialog';

export default function App() {
  const hash = useHash();
  const route = parseHash(hash, preferredLang());
  const canonical = toHash(route);

  // Normalisasi URL supaya bahasa selalu tercantum (link yang dibagikan langsung terbuka di bahasa yang benar).
  useEffect(() => {
    if (hash !== canonical) navigate(route, { replace: true });
    rememberLang(route.lang);
  }, [hash, canonical]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <LangProvider lang={route.lang}>
      <Shell route={route} />
    </LangProvider>
  );
}

function Shell({ route }: { route: Route }) {
  const { lang, t } = useLang();
  const progress = useProgress();
  const { activeId: activeProjectId } = useProjects();
  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const sheetTitleId = useId();

  const moduleId = route.view === 'module' ? route.moduleId : undefined;
  const practiceId = route.view === 'module' ? route.practiceId : undefined;
  const currentModule = moduleId ? findMeta(moduleId) : undefined;

  // Shortcut keyboard: "/" atau Ctrl/Cmd+K membuka pencarian.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest('input, textarea, [contenteditable="true"]');
      if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Pindah halaman: scroll ke atas, kecuali menuju item tertentu (kartunya yang mengatur scroll).
  useEffect(() => {
    if (!practiceId) window.scrollTo({ top: 0 });
  }, [moduleId, practiceId]);

  // Tutup semua dialog saat rute berubah (mis. tombol back di HP), supaya tidak ada overlay yang tertinggal.
  useEffect(() => {
    setSearchOpen(false);
    setSheetOpen(false);
    setExportOpen(false);
    setProfileOpen(false);
  }, [route.view, moduleId, practiceId]);

  const switchLang = (next: Lang) => {
    if (next !== lang) navigate({ ...route, lang: next });
  };

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        {t('skip.content')}
      </a>

      <header className="topbar">
        <a className="brand" href={toHash({ lang, view: 'home' })} aria-label="KanonGrid">
          <span className="mcode mcode-brand" aria-hidden="true">KG</span>
          <span className="brand-name">KanonGrid</span>
        </a>

        <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)} aria-label={t('nav.search')}>
          <Icon name="search" size={17} />
          <span className="search-trigger-text">{t('search.placeholder')}</span>
          <kbd className="hide-sm">/</kbd>
        </button>

        <div className="topbar-actions">
          <ProjectSwitcher />
          <div className="lang-switch" role="group" aria-label={t('lang.label')}>
            {(['id', 'en'] as Lang[]).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? 'is-active' : ''} onClick={() => switchLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-sm hide-md" onClick={() => setExportOpen(true)}>
            <Icon name="download" size={16} /> {t('nav.export')}
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <ModuleList sections={moduleSections} progress={progress} activeId={moduleId} />
        </aside>

        <main id="main" className="main" tabIndex={-1}>
          {/* key berisi ID proyek: ganti proyek = state lokal (draf catatan, kartu terbuka) mulai dari awal. */}
          {route.view === 'home' ? (
            <HomeView key={activeProjectId} modules={modules} sections={moduleSections} progress={progress} onOpenProfile={() => setProfileOpen(true)} />
          ) : (
            <ModuleView key={`${activeProjectId}:${moduleId}`} meta={currentModule} progress={progress} focusPracticeId={practiceId} />
          )}
          <footer className="footer">
            <p>{t('footer.note')}</p>
          </footer>
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Menu">
        <a href={toHash({ lang, view: 'home' })} className={route.view === 'home' ? 'is-active' : ''} aria-current={route.view === 'home' ? 'page' : undefined}>
          <Icon name="home" size={20} />
          <span>{t('nav.home')}</span>
        </a>
        <button type="button" onClick={() => setSheetOpen(true)} className={route.view === 'module' ? 'is-active' : ''} aria-haspopup="dialog">
          <Icon name="grid" size={20} />
          <span>{t('nav.modules')}</span>
        </button>
        <button type="button" onClick={() => setSearchOpen(true)} aria-haspopup="dialog">
          <Icon name="search" size={20} />
          <span>{t('nav.search')}</span>
        </button>
        <button type="button" onClick={() => setExportOpen(true)} aria-haspopup="dialog">
          <Icon name="download" size={20} />
          <span>{t('nav.export')}</span>
        </button>
      </nav>

      <Dialog open={sheetOpen} onClose={() => setSheetOpen(false)} labelledBy={sheetTitleId} variant="sheet" className="module-sheet">
        <div className="sheet-grip" aria-hidden="true" />
        <div className="dialog-header">
          <h2 id={sheetTitleId} className="dialog-title">{t('nav.modules')}</h2>
          <button type="button" className="icon-btn" onClick={() => setSheetOpen(false)} aria-label={t('sheet.close')} data-autofocus>
            <Icon name="x" />
          </button>
        </div>
        <ModuleList sections={moduleSections} progress={progress} activeId={moduleId} onNavigate={() => setSheetOpen(false)} />
      </Dialog>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} modules={modules} />
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} modules={modules} />
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} modules={modules} currentModule={currentModule} progress={progress} />
    </div>
  );
}
