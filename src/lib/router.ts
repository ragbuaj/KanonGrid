import { useSyncExternalStore } from 'react';
import { LANGS, type Lang } from '../data/types';

export type Route =
  | { lang: Lang; view: 'home' }
  | { lang: Lang; view: 'module'; moduleId: string; practiceId?: string };

const LANG_KEY = 'kanongrid.lang';

export function preferredLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'id' || saved === 'en') return saved;
  } catch {
    /* localStorage bisa diblokir (mode privat); pakai bahasa browser saja */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'id';
  return nav.startsWith('id') || nav.startsWith('ms') ? 'id' : 'en';
}

export function rememberLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* abaikan: bahasa tetap tersimpan di URL */
  }
}

const isLang = (s: string | undefined): s is Lang => !!s && (LANGS as string[]).includes(s);

/** Format hash: #/{lang}  |  #/{lang}/m/{moduleId}  |  #/{lang}/m/{moduleId}/{practiceId} */
export function parseHash(hash: string, fallbackLang: Lang): Route {
  const parts = hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    });
  const lang = isLang(parts[0]) ? parts[0] : fallbackLang;
  const rest = isLang(parts[0]) ? parts.slice(1) : parts;
  if (rest[0] === 'm' && rest[1]) {
    return { lang, view: 'module', moduleId: rest[1], practiceId: rest[2] };
  }
  return { lang, view: 'home' };
}

export function toHash(route: Route): string {
  if (route.view === 'module') {
    const tail = route.practiceId ? `/${encodeURIComponent(route.practiceId)}` : '';
    return `#/${route.lang}/m/${encodeURIComponent(route.moduleId)}${tail}`;
  }
  return `#/${route.lang}`;
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash, () => '');
}

export function navigate(route: Route, opts: { replace?: boolean } = {}) {
  const hash = toHash(route);
  if (opts.replace) {
    history.replaceState(null, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = hash;
  }
}
