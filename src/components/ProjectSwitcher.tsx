import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../i18n/LangContext';
import { getProgressFor, useProgress } from '../lib/progress';
import {
  createProject,
  deleteProject,
  PROJECT_NAME_MAX,
  setProjectName,
  switchProject,
  useProjects,
  type Project,
} from '../lib/projects';
import { Dialog } from './Dialog';
import { Icon } from './Icon';

/** Nama yang ditampilkan: nama kosong (proyek hasil migrasi) memakai nama bawaan sesuai bahasa. */
export function useProjectLabel(): (p: Project) => string {
  const { t } = useLang();
  return (p) => p.name || t('project.defaultName');
}

/** Nama proyek aktif, untuk nama file ekspor dan prompt AI. */
export function useActiveProjectName(): string {
  const { projects, activeId } = useProjects();
  const label = useProjectLabel();
  const active = projects.find((p) => p.id === activeId) ?? projects[0];
  return label(active);
}

/** Tombol proyek di topbar + dialog untuk ganti, buat, ganti nama, dan hapus proyek. */
export function ProjectSwitcher() {
  const { t } = useLang();
  const { projects, activeId } = useProjects();
  const activeProgress = useProgress();
  const label = useProjectLabel();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [newName, setNewName] = useState('');
  const [message, setMessage] = useState('');
  const titleId = useId();
  const newId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const newInputRef = useRef<HTMLInputElement>(null);

  const active = projects.find((p) => p.id === activeId) ?? projects[0];
  const canDelete = projects.length > 1;
  const lastHintId = useId();

  /** Ringkasan per proyek. Dihitung saat dialog dibuka/daftar berubah, bukan tiap ketikan di kolom nama. */
  const stats = useMemo(() => {
    const out = new Map<string, { done: number; na: number; total: number }>();
    if (!open) return out;
    for (const p of projects) {
      const values = Object.values(p.id === activeId ? activeProgress : getProgressFor(p.id));
      const done = values.filter((s) => s === 'done').length;
      out.set(p.id, { done, na: values.length - done, total: values.length });
    }
    return out;
  }, [open, projects, activeId, activeProgress]);

  const onOpen = () => {
    setEditingId(null);
    setNewName('');
    setMessage('');
    setOpen(true);
  };
  const onClose = () => setOpen(false);

  const focusRow = (id: string) =>
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-rename="${id}"]`)?.focus());

  const onPick = (id: string) => {
    switchProject(id);
    onClose();
  };

  const startRename = (p: Project) => {
    setEditingId(p.id);
    setEditName(p.name);
    setMessage('');
  };

  const cancelRename = () => {
    const id = editingId;
    setEditingId(null);
    if (id) focusRow(id);
  };

  const onRenameSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setProjectName(editingId, editName);
    cancelRename();
  };

  const onRenameKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Escape') return;
    // Esc hanya membatalkan ganti nama, bukan menutup dialog.
    e.stopPropagation();
    cancelRename();
  };

  const onDelete = (p: Project) => {
    if (!canDelete) return;
    const n = stats.get(p.id)?.total ?? 0;
    if (!window.confirm(t('project.deleteConfirm', { name: label(p), n }))) return;
    if (!deleteProject(p.id)) return;
    setMessage(t('project.deleted', { name: label(p) }));
    // Baris yang difokus sudah hilang: pindahkan fokus ke kolom proyek baru.
    requestAnimationFrame(() => newInputRef.current?.focus());
  };

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createProject(newName);
    setNewName('');
    onClose();
  };

  return (
    <>
      <button type="button" className="project-trigger" onClick={onOpen} aria-haspopup="dialog" aria-label={t('project.trigger', { name: label(active) })}>
        <Icon name="folder" size={18} />
        <span className="project-trigger-name">{label(active)}</span>
        <Icon name="chevronDown" size={14} className="hide-sm" />
      </button>

      {/* Portal: .topbar memakai backdrop-filter, yang membuat dialog position:fixed terkurung di dalam topbar. */}
      {open && createPortal(
      <Dialog open={open} onClose={onClose} labelledBy={titleId} variant="sheet" className="project-dialog">
        <div className="sheet-grip" aria-hidden="true" />
        <div className="dialog-header">
          <h2 id={titleId} className="dialog-title">{t('project.title')}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('project.close')} data-autofocus>
            <Icon name="x" />
          </button>
        </div>
        <p className="muted small">{t('project.lead')}</p>

        <ul ref={listRef} className="project-list">
          {projects.map((p) => {
            const isActive = p.id === activeId;
            const { done, na } = stats.get(p.id) ?? { done: 0, na: 0 };
            const name = label(p);

            if (editingId === p.id) {
              return (
                <li key={p.id} className={`project-row is-editing${isActive ? ' is-active' : ''}`}>
                  <form className="project-rename" onSubmit={onRenameSubmit}>
                    <input
                      className="project-input"
                      value={editName}
                      maxLength={PROJECT_NAME_MAX}
                      placeholder={t('project.defaultName')}
                      aria-label={t('project.nameLabel')}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={onRenameKey}
                      autoFocus
                    />
                    <div className="project-rename-actions">
                      <button type="button" className="btn btn-sm" onClick={cancelRename}>
                        {t('project.cancel')}
                      </button>
                      <button type="submit" className="btn btn-sm btn-primary">
                        {t('project.save')}
                      </button>
                    </div>
                  </form>
                </li>
              );
            }

            return (
              <li key={p.id} className={`project-row${isActive ? ' is-active' : ''}`}>
                <button type="button" className="project-pick" aria-current={isActive ? 'true' : undefined} onClick={() => onPick(p.id)}>
                  <Icon name={isActive ? 'check' : 'folder'} size={18} className="project-pick-icon" />
                  <span className="project-pick-text">
                    <span className="project-name">{name}</span>
                    <span className="project-stats">
                      {t('project.stats', { done, na })}
                      {isActive && <> · {t('project.active')}</>}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={t('project.rename', { name })}
                  title={t('project.rename', { name })}
                  data-rename={p.id}
                  onClick={() => startRename(p)}
                >
                  <Icon name="pencil" size={17} />
                </button>
                <button
                  type="button"
                  className="icon-btn project-delete"
                  aria-label={t('project.delete', { name })}
                  title={canDelete ? t('project.delete', { name }) : t('project.lastHint')}
                  // aria-disabled (bukan disabled): tombol tetap bisa difokus, jadi alasannya ikut dibacakan.
                  aria-disabled={canDelete ? undefined : 'true'}
                  aria-describedby={canDelete ? undefined : lastHintId}
                  onClick={() => onDelete(p)}
                >
                  <Icon name="trash" size={17} />
                </button>
              </li>
            );
          })}
        </ul>
        {!canDelete && <p id={lastHintId} className="muted small project-hint">{t('project.lastHint')}</p>}

        <form className="project-new" onSubmit={onCreate}>
          <label htmlFor={newId} className="label">{t('project.new')}</label>
          <div className="project-new-row">
            <input
              ref={newInputRef}
              id={newId}
              className="project-input"
              value={newName}
              maxLength={PROJECT_NAME_MAX}
              placeholder={t('project.newPlaceholder')}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>
              <Icon name="plus" size={16} /> {t('project.create')}
            </button>
          </div>
        </form>

        <p className="project-msg small" aria-live="polite">{message}</p>
      </Dialog>,
      document.body,
      )}
    </>
  );
}
