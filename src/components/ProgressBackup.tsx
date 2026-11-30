import { useId, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { ModuleMeta, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import type { UIKey } from '../i18n/ui';
import { downloadText } from '../lib/clipboard';
import { getNotes, replaceNotes, type NotesMap } from '../lib/notes';
import { getProgress, replaceProgress } from '../lib/progress';
import {
  applyImport,
  MAX_FILE_BYTES,
  parseProgressFile,
  progressFilename,
  serializeProgress,
  type ImportMode,
  type ParseResult,
} from '../lib/progressTransfer';
import { Icon } from './Icon';
import { useActiveProjectName } from './ProjectSwitcher';

type Pending = Extract<ParseResult, { ok: true }>;
type Status =
  | { kind: 'idle' }
  // Simpan kunci teks, bukan teksnya, supaya pesan ikut berganti saat bahasa diganti.
  | { kind: 'error'; key: UIKey }
  | { kind: 'pending'; data: Pending }
  | { kind: 'done'; count: number };

/** Ekspor progres ke file .json dan impor kembali (di browser atau perangkat lain). */
export function ProgressBackup({ modules, progress, notes }: { modules: ModuleMeta[]; progress: ProgressMap; notes: NotesMap }) {
  const { lang, t } = useLang();
  const projectName = useActiveProjectName();
  const fileRef = useRef<HTMLInputElement>(null);
  const importBtnRef = useRef<HTMLButtonElement>(null);
  /** Nomor urut pemilihan file; hasil baca file yang lebih lama diabaikan. */
  const requestRef = useRef(0);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const pasteId = useId();

  const knownIds = useMemo(() => new Set(modules.flatMap((m) => m.practices.map((p) => p.id))), [modules]);
  const currentCount = Object.keys(progress).length;
  const currentNotes = Object.keys(notes).length;

  const onExport = () => {
    downloadText(
      progressFilename(new Date(), projectName),
      serializeProgress(progress, new Date(), notes, projectName),
      'application/json;charset=utf-8',
    );
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // supaya file yang sama bisa dipilih lagi
    if (!file) return;
    const request = ++requestRef.current;
    if (file.size > MAX_FILE_BYTES) {
      setStatus({ kind: 'error', key: 'backup.error.too-large' });
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      if (request === requestRef.current) setStatus({ kind: 'error', key: 'backup.error.read' });
      return;
    }
    if (request !== requestRef.current) return; // user sudah memilih file lain
    const result = parseProgressFile(text, knownIds);
    setStatus(result.ok ? { kind: 'pending', data: result } : { kind: 'error', key: `backup.error.${result.error}` });
  };

  /** Balasan AI ditempel sebagai teks; formatnya sama dengan file cadangan. */
  const onPasteRead = () => {
    ++requestRef.current; // batalkan pembacaan file yang mungkin masih berjalan
    const result = parseProgressFile(pasteText, knownIds);
    setStatus(result.ok ? { kind: 'pending', data: result } : { kind: 'error', key: `backup.error.${result.error}` });
  };

  /** Tombol yang sedang difokus akan hilang dari layar, jadi kembalikan fokus ke tombol Impor. */
  const focusImport = () => requestAnimationFrame(() => importBtnRef.current?.focus());

  const onApply = (mode: ImportMode) => {
    if (status.kind !== 'pending') return;
    const incomingNotes = status.data.notes;
    // File tanpa `notes` (v1, atau balasan AI tanpa catatan) tidak mengganti catatan lokal.
    const replacesNotes = mode === 'replace' && incomingNotes !== undefined && currentNotes > 0;
    if (mode === 'replace' && (currentCount > 0 || replacesNotes)) {
      const msg = replacesNotes
        ? t('backup.replaceConfirmNotes', { n: currentCount, m: currentNotes })
        : t('backup.replaceConfirm', { n: currentCount });
      if (!window.confirm(msg)) return;
    }
    // Baca progres terbaru langsung dari penyimpanan, bukan dari props yang mungkin sudah usang.
    // Catatan diperlakukan sama: merge menimpa item yang sama, replace mengganti semuanya.
    const savedProgress = replaceProgress(applyImport(getProgress(), status.data.progress, mode));
    const savedNotes = incomingNotes ? replaceNotes(applyImport(getNotes(), incomingNotes, mode)) : true;
    const persisted = savedProgress && savedNotes;
    const count = new Set([...Object.keys(status.data.progress), ...Object.keys(incomingNotes ?? {})]).size;
    setStatus(persisted ? { kind: 'done', count } : { kind: 'error', key: 'backup.error.save' });
    if (persisted) setPasteText('');
    focusImport();
  };

  const onCancel = () => {
    setStatus({ kind: 'idle' });
    focusImport();
  };

  const formatDate = (iso?: string) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });
  };
  const exportedAt = status.kind === 'pending' ? formatDate(status.data.exportedAt) : null;

  return (
    <section className="backup" aria-labelledby="backup-title">
      <h3 id="backup-title" className="backup-title">{t('backup.title')}</h3>
      <p className="muted small">
        {t('backup.lead')} {t('backup.project', { name: projectName })}
      </p>

      <div className="dialog-actions backup-actions">
        <button type="button" className="btn" onClick={onExport}>
          <Icon name="download" size={16} /> {t('backup.export')}
        </button>
        <button ref={importBtnRef} type="button" className="btn" onClick={() => fileRef.current?.click()}>
          <Icon name="upload" size={16} /> {t('backup.import')}
        </button>
        <button type="button" className="btn backup-paste-toggle" aria-expanded={pasteOpen} aria-controls={pasteId} onClick={() => setPasteOpen((v) => !v)}>
          <Icon name="paste" size={16} /> {t('backup.paste')}
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden tabIndex={-1} onChange={onFile} />
      </div>

      {pasteOpen && (
        <div id={pasteId} className="backup-paste">
          <label htmlFor={`${pasteId}-text`} className="muted small">{t('backup.pasteLabel')}</label>
          <textarea
            id={`${pasteId}-text`}
            className="export-preview mono"
            rows={5}
            value={pasteText}
            onChange={(e) => {
              setPasteText(e.target.value);
              // Teks berubah: hasil "Periksa" sebelumnya sudah tidak berlaku.
              if (status.kind === 'pending' || status.kind === 'error') setStatus({ kind: 'idle' });
            }}
            placeholder={'{ "app": "kanongrid", "version": 2, "progress": { … }, "notes": { … } }'}
          />
          <div className="dialog-actions">
            <button type="button" className="btn" disabled={!pasteText.trim()} onClick={onPasteRead}>
              {t('backup.pasteRead')}
            </button>
          </div>
        </div>
      )}

      {/* Satu live region (polite) untuk semua status, supaya tidak dibacakan dua kali. */}
      <div aria-live="polite">
        {status.kind === 'error' && <p className="backup-msg is-error">{t(status.key)}</p>}

        {status.kind === 'pending' && (
          <div className="backup-review">
            <p>{t('backup.summary', { done: status.data.done, na: status.data.na })}</p>
            {status.data.notes && Object.keys(status.data.notes).length > 0 && (
              <p className="muted small">{t('backup.notes', { n: Object.keys(status.data.notes).length })}</p>
            )}
            {status.data.ignored > 0 && <p className="muted small">{t('backup.ignored', { n: status.data.ignored })}</p>}
            {status.data.project && <p className="muted small">{t('backup.fromProject', { name: status.data.project })}</p>}
            {exportedAt && <p className="muted small">{t('backup.exportedAt', { date: exportedAt })}</p>}
            <p className="muted small">{t('backup.mergeHint')}</p>
            <div className="dialog-actions review-actions">
              <button type="button" className="btn btn-ghost" onClick={onCancel}>
                {t('backup.cancel')}
              </button>
              <button type="button" className="btn" onClick={() => onApply('replace')}>
                {t('backup.replace')}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => onApply('merge')}>
                {t('backup.merge')}
              </button>
            </div>
          </div>
        )}

        {status.kind === 'done' && (
          <p className="backup-msg is-success">
            <Icon name="check" size={16} /> {t('backup.done', { n: status.count })}
          </p>
        )}
      </div>
    </section>
  );
}
