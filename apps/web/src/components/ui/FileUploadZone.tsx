import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileUp, RotateCcw, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn, formatBytes, validateArtifactFile } from '@/lib/utils';
import type { ArtifactCategory, StagedUploadFile } from '@/types/semiconai';

interface FileUploadZoneProps {
  category: ArtifactCategory;
  title: string;
  acceptedHint: string;
  files: StagedUploadFile[];
  onFilesStaged: (staged: StagedUploadFile[]) => void;
  onRemoveFile: (fileId: string) => void;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  category,
  title,
  acceptedHint,
  files,
  onFilesStaged,
  onRemoveFile,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileList = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const staged: StagedUploadFile[] = Array.from(list).map((file) => {
      const check = validateArtifactFile(file.name, file.size, category);
      return {
        id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        fileName: file.name,
        sizeBytes: file.size,
        extension: check.extension,
        status: check.valid ? 'VALIDATED_LOCAL' : 'UNSUPPORTED_ERROR',
        errorMessage: check.error,
        stagedAt: 'Staged locally (Not yet analyzed)',
      };
    });
    onFilesStaged(staged);
  };

  const triggerRetryCheck = (failed: StagedUploadFile) => {
    onRemoveFile(failed.id);
    inputRef.current?.click();
  };

  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4 shadow-panel transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileUp className="h-4 w-4 text-accent-cyan" />
            <h4 className="text-sm font-semibold text-txt-primary">{title}</h4>
          </div>
          <p className="mt-1 text-xs text-txt-secondary">{acceptedHint}</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
          icon={<UploadCloud className="h-3.5 w-3.5" />}
        >
          Browse
        </Button>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        aria-label={`Upload ${title}`}
        className="hidden"
        onChange={(e) => {
          handleFileList(e.target.files);
          e.target.value = '';
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFileList(e.dataTransfer.files);
        }}
        className={cn(
          'mt-3 flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-all duration-150',
          dragging
            ? 'border-accent-cyan bg-cyan-500/10 shadow-accent'
            : 'border-border-strong bg-canvas/60 hover:border-blue-400/50'
        )}
      >
        <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2 text-accent-cyan">
          <UploadCloud className="h-4 w-4" />
        </div>
        <p className="mt-2 text-xs text-txt-primary">
          Drop {title.toLowerCase()} here, or click{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-medium text-accent-cyan hover:underline"
          >
            Browse
          </button>
        </p>
        <p className="mt-0.5 text-[11px] text-txt-muted">
          Local format validation only — static analysis &amp; parsing run in later phases
        </p>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file) => (
            <li
              key={file.id}
              className={cn(
                'flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs',
                file.status === 'VALIDATED_LOCAL'
                  ? 'border-border-subtle bg-surface-elevated/80'
                  : 'border-red-500/40 bg-red-500/10'
              )}
            >
              <div className="flex min-w-0 items-start gap-2.5">
                {file.status === 'VALIDATED_LOCAL' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                )}
                <div className="min-w-0">
                  <p className="truncate font-mono font-medium text-txt-primary">{file.fileName}</p>
                  {file.status === 'VALIDATED_LOCAL' ? (
                    <p className="text-[11px] text-txt-secondary">
                      {formatBytes(file.sizeBytes)} • Staged locally (pending backend analysis)
                    </p>
                  ) : (
                    <p className="text-[11px] text-red-300">{file.errorMessage}</p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {file.status === 'UNSUPPORTED_ERROR' && (
                  <button
                    type="button"
                    onClick={() => triggerRetryCheck(file)}
                    aria-label={`Retry ${file.fileName}`}
                    className="rounded p-1 text-amber-300 hover:bg-surface-hover"
                    title="Replace with valid file"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveFile(file.id)}
                  aria-label={`Remove ${file.fileName}`}
                  className="rounded p-1 text-txt-secondary hover:bg-surface-hover hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
