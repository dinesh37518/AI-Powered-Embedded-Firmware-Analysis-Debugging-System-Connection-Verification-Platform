import React, { useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileCode2,
  FileWarning,
  Maximize2,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CodeEditorPanel } from '@/components/ui/CodeEditorPanel';
import { Modal } from '@/components/ui/Modal';
import { ErrorState, LoadingState } from '@/components/ui/States';
import {
  engineeringFileService,
  type LoadedFilePreview,
} from '@/services/engineeringFileService';
import { getPreviewCapability } from '@/services/fileValidation';
import type { EngineeringFileRecord } from '@/types/semiconai';

interface FilePreviewPaneProps {
  file: EngineeringFileRecord | null;
  editorFontSize: number;
  onDownload: (file: EngineeringFileRecord) => void;
}

export const FilePreviewPane: React.FC<FilePreviewPaneProps> = ({
  file,
  editorFontSize,
  onDownload,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<LoadedFilePreview | null>(null);
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let activeObjectUrl: string | undefined;

    setError(null);
    setPreview(null);
    setExpandedOpen(false);

    if (!file) {
      setLoading(false);
      return;
    }

    const cap = getPreviewCapability(file.fileExtension, file.mimeType, file.fileSizeBytes);
    if (cap.kind === 'unsupported') {
      setPreview({ kind: 'unsupported', reason: cap.reason });
      setLoading(false);
      return;
    }

    setLoading(true);
    void engineeringFileService
      .loadFilePreview(file)
      .then((res) => {
        if (cancelled) {
          if (res.objectUrl) URL.revokeObjectURL(res.objectUrl);
          return;
        }
        activeObjectUrl = res.objectUrl;
        setPreview(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load file preview.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [file?.id, file?.storagePath, reloadNonce]);

  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-canvas/55 px-6 py-10 text-center text-xs text-txt-secondary">
        <FileCode2 className="mb-2 h-6 w-6 text-accent-cyan/70" />
        <p className="font-medium text-txt-primary">Select an engineering file to inspect or preview</p>
        <p className="mt-1 text-[11px] text-txt-muted">
          C/C++, headers, JSON/YAML configs, Markdown, images, and PDFs render directly inside this panel.
        </p>
      </div>
    );
  }

  const renderPreviewBody = (height = '340px') => {
    if (loading) {
      return <LoadingState label={`Fetching private preview for ${file.originalFilename}...`} lines={4} />;
    }

    if (error) {
      return (
        <ErrorState
          title="Preview Unavailable"
          message={error}
          onRetry={() => setReloadNonce((n) => n + 1)}
        />
      );
    }

    if (!preview) return null;

    if (preview.kind === 'monaco') {
      let jsonSyntaxValid: boolean | null = null;
      if (file.fileExtension === '.json' && preview.textContent !== undefined) {
        try {
          JSON.parse(preview.textContent);
          jsonSyntaxValid = true;
        } catch {
          jsonSyntaxValid = false;
        }
      }

      return (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono text-txt-secondary">
              Read-only original artifact ({preview.monacoLanguage})
            </span>
            {jsonSyntaxValid !== null && (
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                  jsonSyntaxValid
                    ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
                    : 'border-amber-500/35 bg-amber-500/12 text-amber-300'
                }`}
              >
                {jsonSyntaxValid ? 'Valid JSON Syntax' : 'Malformed JSON Syntax'}
              </span>
            )}
          </div>
          <CodeEditorPanel
            value={preview.textContent ?? ''}
            language={preview.monacoLanguage}
            fontSize={editorFontSize}
            height={height}
          />
        </div>
      );
    }

    if (preview.kind === 'image' && preview.objectUrl) {
      return (
        <div className="flex flex-col items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-canvas p-3">
          <img
            src={preview.objectUrl}
            alt={file.originalFilename}
            className="max-h-[360px] w-auto rounded-lg object-contain"
          />
          <p className="mt-2 text-[11px] text-txt-muted">
            Original stored image preview — visual inspection overlays connect in Phase 08.
          </p>
        </div>
      );
    }

    if (preview.kind === 'pdf' && preview.objectUrl) {
      return (
        <div className="space-y-2">
          <iframe
            title={`PDF preview for ${file.originalFilename}`}
            src={preview.objectUrl}
            className="h-[360px] w-full rounded-xl border border-border-subtle bg-canvas"
          />
          <div className="flex items-center justify-between gap-2 text-[11px] text-txt-muted">
            <span>Authenticated blob preview (download if your browser blocks inline PDF rendering).</span>
            <a
              href={preview.objectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-accent-cyan hover:underline"
            >
              Open Tab <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-border-strong bg-canvas/75 p-5 text-xs space-y-3">
        <div className="flex items-start gap-2.5">
          <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div className="space-y-1">
            <p className="font-semibold text-txt-primary">Inline Preview Not Supported for {file.fileExtension}</p>
            <p className="leading-relaxed text-txt-secondary">
              {preview.reason ??
                'This format cannot be rendered inside the browser. Phase 03 preserves the original uploaded file without pretending to parse or inspect its contents.'}
            </p>
          </div>
        </div>
        <Button
          variant="cyan"
          size="sm"
          icon={<Download className="h-3.5 w-3.5" />}
          onClick={() => onDownload(file)}
        >
          Download Original File
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-txt-primary">File Preview</span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={() => setReloadNonce((n) => n + 1)}
            disabled={loading}
          >
            Reload
          </Button>
          {preview && preview.kind !== 'unsupported' && (
            <Button
              variant="secondary"
              size="sm"
              icon={<Maximize2 className="h-3.5 w-3.5" />}
              onClick={() => setExpandedOpen(true)}
            >
              Expand
            </Button>
          )}
        </div>
      </div>

      {renderPreviewBody('320px')}

      <Modal
        open={expandedOpen}
        onClose={() => setExpandedOpen(false)}
        title={file.originalFilename}
        subtitle={`Private Storage Preview • ${file.mimeType}`}
        maxWidthClass="max-w-5xl"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={() => onDownload(file)}
            >
              Download Original
            </Button>
            <Button variant="primary" size="sm" onClick={() => setExpandedOpen(false)}>
              Close
            </Button>
          </>
        }
      >
        {renderPreviewBody('62vh')}
      </Modal>
    </div>
  );
};
