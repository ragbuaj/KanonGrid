import { useState } from 'react';
import type { CodeExample } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { copyText } from '../lib/clipboard';
import { Icon } from './Icon';

export function CodeBlock({ example }: { example: CodeExample }) {
  const { t, tx } = useLang();
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    if (await copyText(example.code)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="code">
      <div className="code-head">
        <span className="mono">{example.lang}</span>
        {example.caption && <span className="code-caption">{tx(example.caption)}</span>}
        <button type="button" className="btn-ghost btn-sm" onClick={onCopy} aria-label={t('code.copy')}>
          <Icon name={copied ? 'check' : 'copy'} size={15} />
          <span aria-live="polite">{copied ? t('code.copied') : t('code.copy')}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{example.code}</code>
      </pre>
    </div>
  );
}
