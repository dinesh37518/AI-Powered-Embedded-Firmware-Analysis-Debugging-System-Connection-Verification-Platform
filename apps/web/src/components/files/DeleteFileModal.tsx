import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatBytes } from '@/lib/utils';
import { FileCategoryBadge } from '@/components/files/FileCategoryBadge';
import type { EngineeringFileRecord } from '@/types/semiconai';

interface DeleteFileModalProps {
  file: EngineeringFileRecord | null;
  onClose: () => void;
  onConfirmDelete: (file: EngineeringFileRecord) => Promise<void>;
}

export const DeleteFileModal: React.FC<DeleteFileModalProps> = ({
  file,
  onClose,
  onConfirmDelete,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!file) return;
    setSubmitting(true);
    setError(null);
    try {
      await onConfirmDelete(file);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete file.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(file)}
      onClose={() => !submitting && onClose()}
      title="Delete Engineering File"
      subtitle="Permanently removes file contents from private Supabase Storage and deletes PostgreSQL metadata"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => void handleDelete()}
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </>
      }
    >
      {file && (
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-red-200 leading-relaxed">
            This action permanently deletes the stored object in{' '}
            <span className="font-mono text-red-100">semiconai-engineering-files</span> and cannot be
            undone.
          </div>

          <div className="space-y-2 rounded-xl border border-border-subtle bg-canvas/70 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-txt-muted">File Name</span>
              <span className="font-mono font-semibold text-txt-primary break-all">
                {file.originalFilename}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-txt-muted">Category</span>
              <FileCategoryBadge category={file.category} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-txt-muted">File Size</span>
              <span className="font-mono text-txt-primary">{formatBytes(file.fileSizeBytes)}</span>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-300">
              {error}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
};
