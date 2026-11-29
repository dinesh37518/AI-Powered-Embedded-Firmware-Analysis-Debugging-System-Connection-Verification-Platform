import React, { useEffect, useRef, useState } from 'react';
import Editor, { DiffEditor, loader, type OnMount } from '@monaco-editor/react';
import type * as MonacoNS from 'monaco-editor';

const IS_TEST_ENV =
  typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('jsdom');

let monacoLoadPromise: Promise<void> | null = null;

function ensureLocalMonacoLoaded(): Promise<void> {
  if (IS_TEST_ENV) return Promise.resolve();
  if (!monacoLoadPromise) {
    monacoLoadPromise = (async () => {
      const [{ default: editorWorker }, monacoApi] = await Promise.all([
        import('monaco-editor/esm/vs/editor/editor.worker?worker'),
        import('monaco-editor/esm/vs/editor/editor.main.js'),
      ]);
      const g = globalThis as typeof globalThis & {
        MonacoEnvironment?: { getWorker: () => Worker };
      };
      if (!g.MonacoEnvironment) {
        g.MonacoEnvironment = {
          getWorker: () => new editorWorker(),
        };
      }
      loader.config({ monaco: monacoApi as unknown as typeof MonacoNS });
    })();
  }
  return monacoLoadPromise;
}

interface CodeEditorPanelProps {
  value: string;
  language?: string;
  fontSize?: number;
  highlightLine?: number;
  height?: string;
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  value,
  language = 'c',
  fontSize = 13,
  highlightLine,
  height = '440px',
}) => {
  const editorRef = useRef<MonacoNS.editor.IStandaloneCodeEditor | null>(null);
  const [monacoReady, setMonacoReady] = useState(false);

  useEffect(() => {
    if (IS_TEST_ENV) return;
    let mounted = true;
    void ensureLocalMonacoLoaded().then(() => {
      if (mounted) setMonacoReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
    if (highlightLine && highlightLine > 0) {
      editor.revealLineInCenter(highlightLine);
      editor.setPosition({ lineNumber: highlightLine, column: 1 });
    }
  };

  useEffect(() => {
    if (editorRef.current && highlightLine && highlightLine > 0) {
      editorRef.current.revealLineInCenter(highlightLine);
      editorRef.current.setPosition({ lineNumber: highlightLine, column: 1 });
    }
  }, [highlightLine]);

  if (IS_TEST_ENV || !monacoReady) {
    return (
      <pre
        data-testid="monaco-fallback-preview"
        className="overflow-auto rounded-lg border border-border-subtle bg-canvas p-4 font-mono text-xs text-txt-primary"
        style={{ height }}
      >
        {value}
      </pre>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-[#0d1117]">
      <Editor
        height={height}
        language={language}
        theme="vs-dark"
        value={value}
        onMount={handleMount}
        options={{
          readOnly: true,
          minimap: { enabled: false },
          fontSize,
          fontFamily: "'JetBrains Mono', monospace",
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
        }}
      />
    </div>
  );
};

interface CodeDiffPanelProps {
  original: string;
  modified: string;
  language?: string;
  fontSize?: number;
  height?: string;
}

export const CodeDiffPanel: React.FC<CodeDiffPanelProps> = ({
  original,
  modified,
  language = 'c',
  fontSize = 13,
  height = '380px',
}) => {
  const [monacoReady, setMonacoReady] = useState(false);

  useEffect(() => {
    if (IS_TEST_ENV) return;
    let mounted = true;
    void ensureLocalMonacoLoaded().then(() => {
      if (mounted) setMonacoReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (IS_TEST_ENV || !monacoReady) {
    return (
      <div className="grid gap-3 md:grid-cols-2" data-testid="monaco-diff-fallback">
        <pre className="overflow-auto rounded-lg border border-red-500/30 bg-canvas p-3 font-mono text-xs text-red-200">
          {original}
        </pre>
        <pre className="overflow-auto rounded-lg border border-emerald-500/30 bg-canvas p-3 font-mono text-xs text-emerald-200">
          {modified}
        </pre>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-[#0d1117]">
      <DiffEditor
        height={height}
        language={language}
        theme="vs-dark"
        original={original}
        modified={modified}
        options={{
          readOnly: true,
          renderSideBySide: true,
          fontSize,
          fontFamily: "'JetBrains Mono', monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
    </div>
  );
};
