import { useEffect, useId, useRef, useState } from 'react';
import { useLang } from '../i18n/LangContext';
import { NOTE_MAX, setNote } from '../lib/notes';
import { getActiveProjectId } from '../lib/projects';
import { Icon } from './Icon';

interface Props {
  practiceId: string;
  note: string;
}

const SAVE_DELAY_MS = 600;

/** Catatan/bukti per item. Tersimpan otomatis: setelah berhenti mengetik sebentar, atau saat keluar dari kolom. */
export function PracticeNote({ practiceId, note }: Props) {
  const { t } = useLang();
  const id = useId();
  const [open, setOpen] = useState(note !== '');
  const [draft, setDraft] = useState(note);
  const [editing, setEditing] = useState(false);
  const [prevNote, setPrevNote] = useState(note);
  const [saveFailed, setSaveFailed] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<number | undefined>(undefined);
  /** Teks yang belum disimpan; null kalau tidak ada. */
  const pending = useRef<string | null>(null);
  /**
   * Proyek saat kartu dipasang. Ganti proyek memasang ulang kartu (key di App), jadi simpanan
   * tertunda saat unmount tetap masuk ke proyek tempat catatan diketik, bukan proyek yang baru.
   */
  const [projectId] = useState(getActiveProjectId);

  // Catatan berubah dari luar (impor, tab lain, reset modul): ikuti, kecuali user sedang mengetik.
  if (note !== prevNote) {
    setPrevNote(note);
    if (!editing) setDraft(note);
  }

  const flush = () => {
    window.clearTimeout(timer.current);
    if (pending.current === null) return;
    const text = pending.current;
    pending.current = null;
    setSaveFailed(!setNote(practiceId, text, projectId));
  };

  // Kartu ditutup, pindah halaman, atau tab ditutup sebelum jeda selesai: simpan yang tertunda.
  useEffect(() => {
    const save = () => {
      window.clearTimeout(timer.current);
      if (pending.current !== null) setNote(practiceId, pending.current, projectId);
      pending.current = null;
    };
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [practiceId]);

  const onToggle = () => {
    if (open) {
      flush();
      setOpen(false);
    } else {
      setOpen(true);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  return (
    <section className="practice-note">
      <button
        type="button"
        className="btn-ghost btn-sm note-toggle"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={onToggle}
      >
        <Icon name="note" size={15} />
        <span>{note ? t('note.label') : t('note.add')}</span>
      </button>

      <div id={`${id}-panel`} className="note-panel" hidden={!open}>
        <label htmlFor={`${id}-input`} className="label">
          {t('note.field')}
        </label>
        <textarea
          ref={inputRef}
          id={`${id}-input`}
          className="note-input"
          rows={3}
          maxLength={NOTE_MAX}
          value={draft}
          aria-describedby={`${id}-hint`}
          onFocus={() => setEditing(true)}
          onBlur={() => {
            setEditing(false);
            // Tidak ada ketikan baru, tapi catatan mungkin berubah dari luar selama fokus: ikuti yang terbaru.
            if (pending.current === null) setDraft(note);
            else flush();
          }}
          onChange={(e) => {
            setDraft(e.target.value);
            pending.current = e.target.value;
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(flush, SAVE_DELAY_MS);
          }}
        />
        <div className="note-meta">
          <span id={`${id}-hint`}>{t('note.hint')}</span>
          <span className="note-count" aria-hidden="true">
            {draft.length}/{NOTE_MAX}
          </span>
        </div>
        {saveFailed && (
          <p className="note-error" role="alert">
            {t('note.error.save')}
          </p>
        )}
      </div>
    </section>
  );
}
