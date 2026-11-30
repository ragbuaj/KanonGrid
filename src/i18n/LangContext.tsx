import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { L, Lang, LList } from '../data/types';
import { format, UI, type UIKey } from './ui';

interface LangValue {
  lang: Lang;
  t: (key: UIKey, vars?: Record<string, string | number>) => string;
  tx: (text: L) => string;
  tl: (list: LList) => string[];
}

const LangCtx = createContext<LangValue | null>(null);

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((key: UIKey, vars?: Record<string, string | number>) => format(UI[lang][key], vars), [lang]);
  const tx = useCallback((text: L) => text[lang] || text.id, [lang]);
  const tl = useCallback((list: LList) => (list[lang]?.length ? list[lang] : list.id), [lang]);

  const value = useMemo(() => ({ lang, t, tx, tl }), [lang, t, tx, tl]);
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang(): LangValue {
  const v = useContext(LangCtx);
  if (!v) throw new Error('useLang must be used inside LangProvider');
  return v;
}
