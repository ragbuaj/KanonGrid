import { useEffect, useId, useMemo, useState } from 'react';
import type { ModuleMeta, ProgressMap } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { copyText, downloadText } from '../lib/clipboard';
import { toMarkdown } from '../lib/exportMarkdown';
import { Dialog } from './Dialog';
import { Icon } from './Icon';
import { ProgressBackup } from './ProgressBackup';

interface Props {
  open: boolean;
  onClose: () => void;
  modules: ModuleMeta[];
  currentModule?: ModuleMeta;
  progress: ProgressMap;
}

export function ExportDialog({ open, onClose, modules, currentModule, progress }: Props) {
  const { lang, t } = useLang();
  const [scope, setScope] = useState<'module' | 'all'>(currentModule ? 'module' : 'all');
  const [copied, setCopied] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (open) {
      setScope(currentModule ? 'module' : 'all');
      setCopied(false);
    }
  }, [open, currentModule]);

  const selected = scope === 'module' && currentModule ? [currentModule] : modules;
  const md = useMemo(() => toMarkdown(selected, progress, lang), [selected, progress, lang]);
  const filename = `kanongrid-${scope === 'module' && currentModule ? currentModule.id : 'all'}-${lang}.md`;

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} variant="sheet" className="export-dialog">
      <div className="dialog-header">
        <h2 id={titleId} className="dialog-title">{t('export.title')}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t('export.close')} data-autofocus>
          <Icon name="x" />
        </button>
      </div>
      <p className="muted small">{t('export.lead')}</p>

      {currentModule && (
        <div className="segmented" role="radiogroup" aria-label={t('export.title')}>
          <button type="button" role="radio" aria-checked={scope === 'module'} className={scope === 'module' ? 'is-active' : ''} onClick={() => setScope('module')}>
            {t('export.scopeModule')}
          </button>
          <button type="button" role="radio" aria-checked={scope === 'all'} className={scope === 'all' ? 'is-active' : ''} onClick={() => setScope('all')}>
            {t('export.scopeAll')}
          </button>
        </div>
      )}

      <textarea className="export-preview mono" readOnly value={md} aria-label="Markdown" rows={10} />

      <div className="dialog-actions">
        <button
          type="button"
          className="btn"
          onClick={async () => {
            if (await copyText(md)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }
          }}
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          <span aria-live="polite">{copied ? t('export.copied') : t('export.copy')}</span>
        </button>
        <button type="button" className="btn btn-primary" onClick={() => downloadText(filename, md)}>
          <Icon name="download" size={16} /> {t('export.download')}
        </button>
      </div>

      <ProgressBackup modules={modules} progress={progress} />
    </Dialog>
  );
}
