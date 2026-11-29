import React, { useEffect, useRef, useState } from 'react';
import { Archive, ArchiveRestore, Edit3, FolderOpen, MoreVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { AppServiceError } from '@/auth/authErrors';
import { useSemiconStore } from '@/state/SemiconStore';
import type { Project } from '@/types/semiconai';

export const ProjectActionsMenu: React.FC<{
  project: Project;
  onOpen: () => void;
  onRename: () => void;
  onArchiveOrRestore: () => void;
  onDelete: () => void;
}> = ({ project, onOpen, onRename, onArchiveOrRestore, onDelete }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const isArchived = Boolean(project.archivedAt || project.status === 'ARCHIVED');

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-label={`Project actions for ${project.name}`}
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-txt-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="surface-glass absolute right-0 z-40 mt-1.5 w-48 rounded-xl border border-border-strong p-1.5 shadow-elevated text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpen();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-txt-primary hover:bg-surface-hover"
          >
            <FolderOpen className="h-3.5 w-3.5 text-accent-cyan" />
            <span>Open Project</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onRename();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-txt-primary hover:bg-surface-hover"
          >
            <Edit3 className="h-3.5 w-3.5 text-blue-400" />
            <span>Rename Project</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onArchiveOrRestore();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-amber-200 hover:bg-surface-hover"
          >
            {isArchived ? (
              <>
                <ArchiveRestore className="h-3.5 w-3.5 text-emerald-400" />
                <span>Restore Project</span>
              </>
            ) : (
              <>
                <Archive className="h-3.5 w-3.5 text-amber-400" />
                <span>Archive Project</span>
              </>
            )}
          </button>

          <div className="my-1 border-t border-border-subtle" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-red-300 hover:bg-red-500/15"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-400" />
            <span>Delete Permanently</span>
          </button>
        </div>
      )}
    </div>
  );
};

export const RenameProjectModal: React.FC<{
  project: Project | null;
  onClose: () => void;
}> = ({ project, onClose }) => {
  const { renameProject } = useSemiconStore();
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(project?.name ?? '');
    setDescription(project?.description ?? '');
    setError(null);
  }, [project]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    if (name.trim().length < 3) {
      setError('Project name must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await renameProject(project.id, name, description);
      onClose();
    } catch (err) {
      setError(err instanceof AppServiceError ? err.userMessage : 'Unable to rename project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title="Rename Engineering Project"
      subtitle="Updates project title and engineering summary in Supabase"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" loading={saving} onClick={handleSubmit}>
            Save Changes
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        {error && (
          <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-red-200">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="rename-proj-name" className="block font-medium text-txt-primary">
            Project Name *
          </label>
          <input
            id="rename-proj-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="semicon-input mt-1.5 h-10 text-sm"
          />
        </div>
        <div>
          <label htmlFor="rename-proj-desc" className="block font-medium text-txt-primary">
            Engineering Description *
          </label>
          <textarea
            id="rename-proj-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="semicon-textarea mt-1.5 text-sm"
          />
        </div>
      </form>
    </Modal>
  );
};

export const ArchiveProjectModal: React.FC<{
  project: Project | null;
  onClose: () => void;
}> = ({ project, onClose }) => {
  const { archiveProject, restoreProject } = useSemiconStore();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isArchived = Boolean(project?.archivedAt || project?.status === 'ARCHIVED');

  const handleConfirm = async () => {
    if (!project) return;
    setSaving(true);
    setError(null);
    try {
      if (isArchived) {
        await restoreProject(project.id);
      } else {
        await archiveProject(project.id);
      }
      onClose();
    } catch (err) {
      setError(err instanceof AppServiceError ? err.userMessage : 'Unable to update project archive state.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title={isArchived ? 'Restore Archived Project?' : 'Archive Engineering Project?'}
      subtitle={project?.name}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant={isArchived ? 'cyan' : 'primary'}
            size="sm"
            loading={saving}
            onClick={handleConfirm}
          >
            {isArchived ? 'Restore Project' : 'Archive Project'}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed text-txt-secondary">
        {error && (
          <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-red-200">
            {error}
          </div>
        )}
        <p>
          {isArchived
            ? 'Restoring this project returns it to your active engineering workspace list.'
            : 'Archiving is the recommended lifecycle action. It hides the project from your active workspace list while preserving all metadata safely so you can restore it anytime.'}
        </p>
      </div>
    </Modal>
  );
};

export const DeleteProjectModal: React.FC<{
  project: Project | null;
  onClose: () => void;
  onDeleted?: () => void;
}> = ({ project, onClose, onDeleted }) => {
  const { deleteProject } = useSemiconStore();
  const [confirmText, setConfirmText] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setConfirmText('');
    setAcknowledged(false);
    setError(null);
  }, [project]);

  const canDelete = Boolean(
    project && acknowledged && confirmText.trim() === project.name.trim()
  );

  const handleDelete = async () => {
    if (!project || !canDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteProject(project.id);
      onClose();
      onDeleted?.();
    } catch (err) {
      setError(err instanceof AppServiceError ? err.userMessage : 'Unable to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title="Permanently Delete Project"
      subtitle="Destructive operation — cannot be undone"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={deleting}
            disabled={!canDelete || deleting}
            onClick={handleDelete}
          >
            Delete Permanently
          </Button>
        </>
      }
    >
      <div className="space-y-3.5 text-xs text-txt-secondary">
        {error && (
          <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-2.5 text-red-200">
            {error}
          </div>
        )}
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-red-200 leading-relaxed">
          Permanently deleting <strong className="text-white">{project?.name}</strong> removes this
          project record from Supabase. If you only want to clean up your active list,{' '}
          <strong>Archive</strong> instead.
        </div>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-border-subtle bg-canvas/60 p-2.5">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-0.5 accent-red-500"
          />
          <span>I understand permanent deletion cannot be undone.</span>
        </label>

        <div>
          <label htmlFor="delete-confirm-name" className="block font-medium text-txt-primary">
            Type exact project name to confirm:{' '}
            <span className="font-mono text-accent-cyan">{project?.name}</span>
          </label>
          <input
            id="delete-confirm-name"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={project?.name ?? ''}
            className="semicon-input mt-1.5 h-10 text-sm"
          />
        </div>
      </div>
    </Modal>
  );
};
