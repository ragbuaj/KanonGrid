import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react';
import type { ModuleMeta } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { buildIndex, search, type SearchHit } from '../lib/search';
import { navigate } from '../lib/router';
import { Dialog } from './Dialog';
import { Icon } from './Icon';

interface Props {
  open: boolean;
  onClose: () => void;
  modules: ModuleMeta[];
}

export function SearchDialog({ open, onClose, modules }: Props) {
  const { lang, t, tx } = useLang();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const titleId = useId();
  const listId = useId();

  const index = useMemo(() => buildIndex(modules, lang), [modules, lang]);
  const hits = useMemo(() => search(index, query), [index, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);
  useEffect(() => setActive(0), [query]);

  const go = (hit: SearchHit) => {
    onClose();
    navigate({ lang, view: 'module', moduleId: hit.module.id, practiceId: hit.practice.id });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(hits.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    }
  };

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  const grouped = useMemo(() => {
    const out: { module: ModuleMeta; items: { hit: SearchHit; idx: number }[] }[] = [];
    hits.forEach((hit, idx) => {
      let g = out.find((x) => x.module.id === hit.module.id);
      if (!g) out.push((g = { module: hit.module, items: [] }));
      g.items.push({ hit, idx });
    });
    return out;
  }, [hits]);

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} variant="full" className="search-dialog">
      <h2 id={titleId} className="sr-only">{t('nav.search')}</h2>
      <div className="search-bar">
        <Icon name="search" size={18} className="muted" />
        <input
          data-autofocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t('search.placeholder')}
          aria-label={t('nav.search')}
          role="combobox"
          aria-expanded={hits.length > 0}
          aria-controls={listId}
          aria-activedescendant={hits[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t('search.close')}>
          <Icon name="x" />
        </button>
      </div>

      <div className="search-results">
        {query.trim().length < 2 ? (
          <p className="search-note">{t('search.hint')}</p>
        ) : hits.length === 0 ? (
          <p className="search-note">{t('search.empty')}</p>
        ) : (
          <>
            <p className="search-note" aria-live="polite">{t('search.results', { n: hits.length })}</p>
            <ul id={listId} role="listbox" aria-label={t('nav.search')}>
              {grouped.map((g) => (
                <li key={g.module.id} role="presentation">
                  <div className="search-group" role="presentation">
                    <span className="mcode">{g.module.code}</span> {tx(g.module.name)}
                  </div>
                  <ul role="presentation">
                    {g.items.map(({ hit, idx }) => (
                      <li
                        key={hit.practice.id}
                        id={`${listId}-${idx}`}
                        role="option"
                        aria-selected={idx === active}
                        className={`search-item ${idx === active ? 'is-active' : ''}`}
                        onMouseMove={() => setActive(idx)}
                        onClick={() => go(hit)}
                      >
                        <span className="search-item-title">
                          <Highlight text={tx(hit.practice.title)} query={query} />
                        </span>
                        <span className="search-item-sum">{tx(hit.practice.summary)}</span>
                        <span className={`badge prio-${hit.practice.priority}`}>{t(`priority.${hit.practice.priority}`)}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Dialog>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((x) => x.length >= 2)
    .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!tokens.length) return <>{text}</>;
  const re = new RegExp(`(${tokens.join('|')})`, 'gi');
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>))}
    </>
  );
}
