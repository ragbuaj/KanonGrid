import { useId, useMemo, useState } from 'react';
import type { DiagramSpec } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { layoutDiagram } from '../lib/diagramLayout';
import { Dialog } from './Dialog';
import { Icon } from './Icon';

function DiagramSvg({ spec, titleId }: { spec: DiagramSpec; titleId: string }) {
  const { lang, tx } = useLang();
  const markerId = useId().replace(/:/g, '');
  const layout = useMemo(() => layoutDiagram(spec, lang), [spec, lang]);

  return (
    <svg
      className="diagram-svg"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>{tx(spec.title)}</title>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" className="diagram-arrow" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      {layout.edges.map((e, i) => (
        <path
          key={`e${i}`}
          d={e.path}
          className="diagram-edge"
          strokeDasharray={e.edge.dashed ? '4 4' : undefined}
          markerEnd={`url(#${markerId})`}
        />
      ))}

      {layout.nodes.map((n) => {
        const cx = n.x + n.w / 2;
        const blockH = n.lines.length * 16 + n.subLines.length * 14;
        const top = n.y + (n.h - blockH) / 2;
        return (
          <g key={n.node.id} className={`diagram-node tone-${n.node.tone ?? 'neutral'}`}>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={8} />
            {n.lines.map((line, i) => (
              <text key={`l${i}`} x={cx} y={top + 12 + i * 16} className="diagram-label" textAnchor="middle">
                {line}
              </text>
            ))}
            {n.subLines.map((line, i) => (
              <text key={`s${i}`} x={cx} y={top + n.lines.length * 16 + 11 + i * 14} className="diagram-sub" textAnchor="middle">
                {line}
              </text>
            ))}
          </g>
        );
      })}

      {layout.edges
        .filter((e) => e.label)
        .map((e, i) => {
          const w = (e.label!.length * 6.2) + 10;
          const x = e.labelX - w / 2;
          return (
            <g
              key={`lb${i}`}
              className="diagram-edge-label"
              transform={e.labelAlign === 'vertical' ? `rotate(-90 ${e.labelX} ${e.labelY})` : undefined}
            >
              <rect x={x} y={e.labelY - 9} width={w} height={18} rx={9} />
              <text x={x + w / 2} y={e.labelY + 4} textAnchor="middle">
                {e.label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

export function Diagram({ spec, compact = false }: { spec: DiagramSpec; compact?: boolean }) {
  const { t, tx } = useLang();
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const baseId = useId();

  return (
    <figure className={`diagram ${compact ? 'diagram-compact' : ''}`}>
      <figcaption className="diagram-head">
        <span>{tx(spec.title)}</span>
        <button type="button" className="btn-ghost btn-sm" onClick={() => { setZoom(1); setOpen(true); }} aria-label={t('diagram.zoom')}>
          <Icon name="maximize" size={16} />
          <span className="hide-sm">{t('diagram.zoom')}</span>
        </button>
      </figcaption>
      <button type="button" className="diagram-canvas" onClick={() => { setZoom(1); setOpen(true); }} aria-label={t('diagram.zoom')}>
        <DiagramSvg spec={spec} titleId={`${baseId}-t`} />
      </button>
      {spec.caption && <p className="diagram-caption">{tx(spec.caption)}</p>}

      <Dialog open={open} onClose={() => setOpen(false)} labelledBy={`${baseId}-z`} variant="full" className="diagram-dialog">
        <div className="dialog-header">
          <h2 id={`${baseId}-z`} className="dialog-title">{tx(spec.title)}</h2>
          <div className="row-gap">
            <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} aria-label={t('diagram.zoomOut')}>
              <Icon name="minus" />
            </button>
            <span className="zoom-level" aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))} aria-label={t('diagram.zoomIn')}>
              <Icon name="plus" />
            </button>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={t('diagram.close')} data-autofocus>
              <Icon name="x" />
            </button>
          </div>
        </div>
        <div className="diagram-zoom-area">
          <div style={{ width: `${zoom * 100}%` }} className="diagram-zoom-inner">
            <DiagramSvg spec={spec} titleId={`${baseId}-zt`} />
          </div>
        </div>
        {spec.caption && <p className="diagram-caption">{tx(spec.caption)}</p>}
      </Dialog>
    </figure>
  );
}
