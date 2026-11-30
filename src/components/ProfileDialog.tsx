import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { PROFILE_QUESTIONS } from '../data/profile';
import type { ModuleMeta } from '../data/types';
import { useLang } from '../i18n/LangContext';
import type { UIKey } from '../i18n/ui';
import { excludedModules, resetProfile, saveProfile, useProfile, type ProfileAnswers } from '../lib/profile';
import { Dialog } from './Dialog';
import { Icon } from './Icon';

interface Props {
  open: boolean;
  onClose: () => void;
  modules: ModuleMeta[];
}

type Status =
  | { kind: 'idle' }
  | { kind: 'applied'; n: number }
  | { kind: 'cleared' }
  // Simpan kunci teks, bukan teksnya, supaya pesan ikut berganti saat bahasa diganti.
  | { kind: 'error'; key: UIKey };

/** Kuesioner singkat: modul yang tidak relevan dengan sistem user ditandai N/A sekaligus. */
export function ProfileDialog({ open, onClose, modules }: Props) {
  const { t, tx } = useLang();
  const profile = useProfile();
  const [answers, setAnswers] = useState<ProfileAnswers>(profile.answers);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const titleId = useId();
  const qId = useId();
  const applyRef = useRef<HTMLButtonElement>(null);

  // Setiap kali dibuka, mulai dari jawaban yang tersimpan. `profile.answers` sengaja bukan dependensi:
  // kalau ikut, pesan "profil diterapkan" langsung terhapus begitu jawaban disimpan.
  useEffect(() => {
    if (open) {
      setAnswers(profile.answers);
      setStatus({ kind: 'idle' });
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const skipped = useMemo(() => {
    const ids = excludedModules(answers);
    return modules.filter((m) => ids.has(m.id));
  }, [answers, modules]);

  const hasSaved = Object.keys(profile.answers).length > 0;

  const answer = (id: string, value: boolean) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setStatus({ kind: 'idle' });
  };

  const onApply = () => {
    const r = saveProfile(answers, modules);
    setStatus(r.persisted ? { kind: 'applied', n: r.marked } : { kind: 'error', key: 'profile.error.save' });
  };

  const onReset = () => {
    const ok = resetProfile();
    setAnswers({});
    setStatus(ok ? { kind: 'cleared' } : { kind: 'error', key: 'profile.error.save' });
    // Tombol Hapus jadi disabled, jadi pindahkan fokus supaya tidak jatuh ke body.
    requestAnimationFrame(() => applyRef.current?.focus());
  };

  /** Pola radio WAI-ARIA: satu tab stop per pertanyaan, panah untuk berpindah pilihan. */
  const onRadioKey = (e: KeyboardEvent<HTMLDivElement>, id: string) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = !(answers[id] ?? false);
    answer(id, next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]')[next ? 0 : 1]?.focus();
  };

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} variant="sheet" className="profile-dialog">
      <div className="dialog-header">
        <h2 id={titleId} className="dialog-title">{t('profile.title')}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t('profile.close')} data-autofocus>
          <Icon name="x" />
        </button>
      </div>

      <p className="muted small">{t('profile.lead')}</p>

      <ul className="profile-list">
        {PROFILE_QUESTIONS.map((q) => {
          const value = answers[q.id];
          const labelId = `${qId}-${q.id}`;
          return (
            <li key={q.id} className="profile-q">
              <span id={labelId} className="profile-q-text">{t(`profile.q.${q.id}`)}</span>
              <div className="segmented" role="radiogroup" aria-labelledby={labelId} onKeyDown={(e) => onRadioKey(e, q.id)}>
                <button type="button" role="radio" aria-checked={value === true} tabIndex={value === false ? -1 : 0} className={value === true ? 'is-active' : ''} onClick={() => answer(q.id, true)}>
                  {t('profile.yes')}
                </button>
                <button type="button" role="radio" aria-checked={value === false} tabIndex={value === false ? 0 : -1} className={value === false ? 'is-active' : ''} onClick={() => answer(q.id, false)}>
                  {t('profile.no')}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="muted small">
        {skipped.length
          ? t('profile.preview', { n: skipped.length, names: skipped.map((m) => tx(m.name)).join(', ') })
          : t('profile.previewNone')}
      </p>

      <div aria-live="polite">
        {status.kind === 'applied' && (
          <p className="backup-msg is-success">
            <Icon name="check" size={16} /> {t('profile.done', { n: status.n })}
          </p>
        )}
        {status.kind === 'cleared' && (
          <p className="backup-msg is-success">
            <Icon name="check" size={16} /> {t('profile.cleared')}
          </p>
        )}
        {status.kind === 'error' && <p className="backup-msg is-error" role="alert">{t(status.key)}</p>}
      </div>

      <div className="dialog-actions profile-actions">
        <button type="button" className="btn btn-ghost" disabled={!hasSaved} onClick={onReset}>
          <Icon name="reset" size={16} /> {t('profile.reset')}
        </button>
        <button ref={applyRef} type="button" className="btn btn-primary" onClick={onApply}>
          <Icon name="check" size={16} /> {t('profile.apply')}
        </button>
      </div>
    </Dialog>
  );
}
