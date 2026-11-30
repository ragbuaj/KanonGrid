import { useEffect, useId, useMemo, useState } from 'react';
import { getLoadedModule, loadModule } from '../data';
import type { ModuleMeta, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { copyText, downloadText } from '../lib/clipboard';
import { agentFilename, toAgentPrompt } from '../lib/exportAgent';
import { toMarkdown } from '../lib/exportMarkdown';
import { useNotes } from '../lib/notes';
import { Dialog } from './Dialog';
import { Icon } from './Icon';
import { ProgressBackup } from './ProgressBackup';
import { useActiveProjectName } from './ProjectSwitcher';

interface Props {
  open: boolean;
  onClose: () => void;
  modules: ModuleMeta[];
  currentModule?: ModuleMeta;
  progress: ProgressMap;
}

type Format = 'checklist' | 'agent';

export function ExportDialog({ open, onClose, modules, currentModule, progress }: Props) {
  const { lang, t } = useLang();
  const notes = useNotes();
  const projectName = useActiveProjectName();
  const [scope, setScope] = useState<'module' | 'all'>(currentModule ? 'module' : 'all');
  const [format, setFormat] = useState<Format>('checklist');
  const [copied, setCopied] = useState(false);
  /** Naik setiap kali ada modul selesai dimuat, supaya prompt AI dibuat ulang dengan langkah "how". */
  const [loadedTick, setLoadedTick] = useState(0);
  /** ID modul yang gagal dimuat pada percobaan terakhir; dicoba lagi saat dialog dibuka ulang. */
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(new Set());
  const titleId = useId();

  useEffect(() => {
    if (open) {
      setScope(currentModule ? 'module' : 'all');
      setCopied(false);
    }
  }, [open, currentModule]);

  const selected = useMemo(
    () => (scope === 'module' && currentModule ? [currentModule] : modules),
    [scope, currentModule, modules],
  );

  // Prompt AI lebih berguna dengan langkah "how", yang hanya ada di detail modul (lazy).
  useEffect(() => {
    if (!open || format !== 'agent') return;
    const missing = selected.filter((m) => !getLoadedModule(m.id));
    if (missing.length === 0) return;
    let active = true;
    setFailedIds(new Set()); // percobaan baru: lupakan kegagalan lama
    Promise.allSettled(missing.map(loadModule)).then((results) => {
      if (!active) return;
      setLoadedTick((n) => n + 1);
      setFailedIds(new Set(missing.filter((_, i) => results[i].status === 'rejected').map((m) => m.id)));
    });
    return () => {
      active = false;
    };
  }, [open, format, selected]);

  // Dihitung dari pilihan sekarang, jadi kegagalan di cakupan lain tidak ikut tampil.
  const pending = format === 'agent' ? selected.filter((m) => !getLoadedModule(m.id)) : [];
  const loadFailed = pending.some((m) => failedIds.has(m.id));
  const loading = pending.length > 0 && !loadFailed;

  const text = useMemo(() => {
    if (format === 'checklist') return toMarkdown(selected, progress, lang, notes);
    // Pakai detail modul kalau sudah ada, kalau belum cukup ringkasannya.
    return toAgentPrompt(selected.map((m) => getLoadedModule(m.id) ?? m), progress, lang, new Date(), notes, projectName);
    // loadedTick sengaja jadi dependensi: berubah saat modul selesai dimuat.
  }, [format, selected, progress, notes, lang, loadedTick, projectName]);

  const scopeName = scope === 'module' && currentModule ? currentModule.id : 'all';
  const filename = format === 'agent' ? agentFilename(scopeName, lang) : `kanongrid-${scopeName}-${lang}.md`;

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} variant="sheet" className="export-dialog">
      <div className="dialog-header">
        <h2 id={titleId} className="dialog-title">{t('export.title')}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t('export.close')} data-autofocus>
          <Icon name="x" />
        </button>
      </div>

      <div className="segmented" role="radiogroup" aria-label={t('export.format')}>
        <button type="button" role="radio" aria-checked={format === 'checklist'} className={format === 'checklist' ? 'is-active' : ''} onClick={() => setFormat('checklist')}>
          {t('export.formatChecklist')}
        </button>
        <button type="button" role="radio" aria-checked={format === 'agent'} className={format === 'agent' ? 'is-active' : ''} onClick={() => setFormat('agent')}>
          {t('export.formatAgent')}
        </button>
      </div>

      <p className="muted small">{t(format === 'agent' ? 'export.leadAgent' : 'export.lead')}</p>

      {currentModule && (
        <div className="segmented" role="radiogroup" aria-label={t('export.scope')}>
          <button type="button" role="radio" aria-checked={scope === 'module'} className={scope === 'module' ? 'is-active' : ''} onClick={() => setScope('module')}>
            {t('export.scopeModule')}
          </button>
          <button type="button" role="radio" aria-checked={scope === 'all'} className={scope === 'all' ? 'is-active' : ''} onClick={() => setScope('all')}>
            {t('export.scopeAll')}
          </button>
        </div>
      )}

      <textarea className="export-preview mono" readOnly value={text} aria-label={t(format === 'agent' ? 'export.formatAgent' : 'export.formatChecklist')} aria-busy={loading} rows={10} />
      <div aria-live="polite" className="muted small">
        {loading && t('export.loadingDetail')}
        {loadFailed && t('export.loadFailed')}
      </div>

      <div className="dialog-actions">
        <button
          type="button"
          className="btn"
          disabled={loading}
          onClick={async () => {
            if (await copyText(text)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }
          }}
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          <span aria-live="polite">{copied ? t('export.copied') : t('export.copy')}</span>
        </button>
        <button type="button" className="btn btn-primary" disabled={loading} onClick={() => downloadText(filename, text)}>
          <Icon name="download" size={16} /> {t('export.download')}
        </button>
      </div>

      <ProgressBackup modules={modules} progress={progress} notes={notes} />
    </Dialog>
  );
}
