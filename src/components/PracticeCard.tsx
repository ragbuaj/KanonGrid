import { useEffect, useId, useRef, useState } from 'react';
import type { Module, Practice, PracticeStatus } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { copyText } from '../lib/clipboard';
import { setStatus } from '../lib/progress';
import { toHash } from '../lib/router';
import { CodeBlock } from './CodeBlock';
import { Diagram } from './Diagram';
import { Icon } from './Icon';
import { PracticeNote } from './PracticeNote';

interface Props {
  module: Module;
  practice: Practice;
  status?: PracticeStatus;
  /** Catatan/bukti user untuk item ini. */
  note?: string;
  focused?: boolean;
}

export function PracticeCard({ module, practice, status, note = '', focused }: Props) {
  const { lang, t, tx, tl } = useLang();
  const [open, setOpen] = useState(!!focused);
  const [linkCopied, setLinkCopied] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const bodyId = useId();
  const titleId = useId();

  useEffect(() => {
    if (focused) {
      setOpen(true);
      requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }, [focused]);

  const done = status === 'done';
  const na = status === 'na';
  const avoid = practice.avoid ? tl(practice.avoid) : [];

  const onCopyLink = async () => {
    const url = `${location.origin}${location.pathname}${toHash({ lang, view: 'module', moduleId: module.id, practiceId: practice.id })}`;
    if (await copyText(url)) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    }
  };

  return (
    <article
      ref={ref}
      id={`p-${practice.id}`}
      className={`card practice ${done ? 'is-done' : ''} ${na ? 'is-na' : ''} ${focused ? 'is-focused' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="practice-head">
        <button
          type="button"
          className="practice-toggle"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="practice-title-row">
            <span id={titleId} className="practice-title">{tx(practice.title)}</span>
          </span>
          <span className="practice-meta">
            <span className={`badge prio-${practice.priority}`}>{t(`priority.${practice.priority}`)}</span>
            {na && <span className="badge badge-na">{t('practice.naBadge')}</span>}
            {practice.diagram && <span className="meta-hint">{t('practice.hasDiagram')}</span>}
            {note && (
              <span className="meta-hint meta-note">
                <Icon name="note" size={13} /> {t('note.has')}
              </span>
            )}
          </span>
          <span className="practice-summary">{tx(practice.summary)}</span>
          <span className="sr-only">{open ? t('practice.collapse') : t('practice.expand')}</span>
        </button>
        <div className="practice-side">
          <label className={`check ${na ? 'is-disabled' : ''}`}>
            <input
              type="checkbox"
              checked={done}
              disabled={na}
              onChange={(e) => setStatus(practice.id, e.target.checked ? 'done' : null)}
              aria-label={`${t('practice.markDone')}: ${tx(practice.title)}`}
            />
            <span className="check-box" aria-hidden="true">
              <Icon name="check" size={16} />
            </span>
          </label>
          <button
            type="button"
            className={`chevron ${open ? 'is-open' : ''}`}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? t('practice.collapse') : t('practice.expand')}
            aria-expanded={open}
            aria-controls={bodyId}
            tabIndex={-1}
          >
            <Icon name="chevronDown" size={18} />
          </button>
        </div>
      </div>

      <div id={bodyId} className="practice-body" hidden={!open}>
        {open && (
          <>
            <section>
              <h4 className="label">{t('practice.why')}</h4>
              <p>{tx(practice.why)}</p>
            </section>

            {practice.scenario && (
              <section className="scenario">
                <h4 className="label">{t('practice.scenario')}</h4>
                <p>{tx(practice.scenario)}</p>
              </section>
            )}

            {practice.diagram && <Diagram spec={practice.diagram} compact />}

            <section>
              <h4 className="label">{t('practice.how')}</h4>
              <ol className="list-num">
                {tl(practice.how).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </section>

            {avoid.length > 0 && (
              <section>
                <h4 className="label label-danger">{t('practice.avoid')}</h4>
                <ul className="list-avoid">
                  {avoid.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </section>
            )}

            {practice.example && (
              <section>
                <h4 className="label">{t('practice.example')}</h4>
                <CodeBlock example={practice.example} />
              </section>
            )}

            {practice.references && practice.references.length > 0 && (
              <section>
                <h4 className="label">{t('practice.references')}</h4>
                <ul className="list-refs">
                  {practice.references.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer">
                        {r.label} <Icon name="external" size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <PracticeNote practiceId={practice.id} note={note} />

            <div className="practice-foot">
              <div className="tags">
                {practice.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
              <div className="row-gap">
                <button type="button" className="btn-ghost btn-sm" onClick={onCopyLink}>
                  <Icon name={linkCopied ? 'check' : 'link'} size={15} />
                  <span aria-live="polite">{linkCopied ? t('practice.linkCopied') : t('practice.copyLink')}</span>
                </button>
                <button type="button" className="btn-ghost btn-sm" onClick={() => setStatus(practice.id, na ? null : 'na')} aria-pressed={na}>
                  {na ? t('practice.unmarkNa') : t('practice.markNa')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
