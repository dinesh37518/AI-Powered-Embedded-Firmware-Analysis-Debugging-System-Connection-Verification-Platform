import type {
  EngineeringFileCategory,
  EngineeringFileRecord,
  FilePreviewKind,
} from '@/types/semiconai';

export const ENGINEERING_FILES_BUCKET = 'semiconai-engineering-files';

/**
 * Default per-file limit: 20 MiB (stays comfortably beneath Supabase Free Plan 50 MB upload cap
 * and the 25 MiB SQL bucket ceiling defined in 0002_phase_03_engineering_files.sql).
 */
export const DEFAULT_MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
export const HARD_BUCKET_LIMIT_BYTES = 25 * 1024 * 1024;
export const MAX_TEXT_PREVIEW_BYTES = 2 * 1024 * 1024;

export function getConfiguredMaxFileSizeBytes(): number {
  const rawMb = import.meta.env.VITE_MAX_FILE_SIZE_MB?.trim();
  if (!rawMb) return DEFAULT_MAX_FILE_SIZE_BYTES;
  const parsedMb = Number(rawMb);
  if (!Number.isFinite(parsedMb) || parsedMb <= 0) return DEFAULT_MAX_FILE_SIZE_BYTES;
  return Math.min(Math.round(parsedMb * 1024 * 1024), HARD_BUCKET_LIMIT_BYTES);
}

export interface FileCategoryDefinition {
  id: EngineeringFileCategory;
  label: string;
  shortLabel: string;
  extensions: readonly string[];
  description: string;
  parseStatusNote: string;
}

export const ENGINEERING_FILE_CATEGORIES: readonly FileCategoryDefinition[] = [
  {
    id: 'firmware_source',
    label: 'Firmware Source',
    shortLabel: 'Firmware Src',
    extensions: ['.c', '.h', '.cpp', '.hpp', '.ino'],
    description: 'Embedded C/C++ firmware sources, HAL headers, and Arduino sketches.',
    parseStatusNote: 'Previewable in Monaco Editor; static analysis runs in Phase 04+.',
  },
  {
    id: 'firmware_build',
    label: 'Firmware Build Artifacts',
    shortLabel: 'Build Artifact',
    extensions: ['.elf', '.hex', '.bin', '.map'],
    description: 'Compiled MCU images, linker memory maps, and flash binaries.',
    parseStatusNote: '.map text preview supported; binary artifacts preserve original download only.',
  },
  {
    id: 'schematic',
    label: 'Schematic Files',
    shortLabel: 'Schematic',
    extensions: ['.sch', '.kicad_sch', '.pdf'],
    description: 'KiCad / EDA schematics and schematic PDF exports.',
    parseStatusNote: 'Text/PDF preview supported where applicable; schematic parsing connects in Phase 07.',
  },
  {
    id: 'pcb_design',
    label: 'PCB Design Files',
    shortLabel: 'PCB Design',
    extensions: ['.kicad_pcb', '.brd'],
    description: 'Board layout design files for trace and pin mapping reference.',
    parseStatusNote: 'Stored cleanly for project provenance and download; PCB parsing connects later.',
  },
  {
    id: 'hardware_image',
    label: 'Hardware Reference Images',
    shortLabel: 'HW Image',
    extensions: ['.png', '.jpg', '.jpeg', '.webp'],
    description: 'Board photographs, jumper closeups, and wiring bench reference images.',
    parseStatusNote: 'Inline image preview supported; visual board inspection connects in Phase 08.',
  },
  {
    id: 'datasheet_doc',
    label: 'Datasheets & Documentation',
    shortLabel: 'Datasheet/Doc',
    extensions: ['.pdf', '.txt', '.md', '.docx'],
    description: 'Silicon datasheets, sensor application notes, pinout guides, and READMEs.',
    parseStatusNote: 'PDF/TXT/Markdown preview supported; .docx stored safely for download.',
  },
  {
    id: 'config',
    label: 'Configuration Files',
    shortLabel: 'Config',
    extensions: ['.json', '.yaml', '.yml', '.ini'],
    description: 'Pin mux configs, PlatformIO/SDK manifests, and peripheral parameters.',
    parseStatusNote: 'Structured text preview supported in Monaco Editor.',
  },
] as const;

export const CATEGORY_MAP: Record<EngineeringFileCategory, FileCategoryDefinition> =
  Object.fromEntries(ENGINEERING_FILE_CATEGORIES.map((c) => [c.id, c])) as Record<
    EngineeringFileCategory,
    FileCategoryDefinition
  >;

const TEXT_EXTENSIONS = new Set([
  '.c',
  '.h',
  '.cpp',
  '.hpp',
  '.ino',
  '.map',
  '.sch',
  '.kicad_sch',
  '.txt',
  '.md',
  '.json',
  '.yaml',
  '.yml',
  '.ini',
]);

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const BLOCKED_DANGEROUS_MIMES = new Set([
  'application/x-msdownload',
  'application/x-dosexec',
  'application/x-executable',
  'application/x-sh',
  'application/x-csh',
  'application/javascript',
  'text/javascript',
  'text/html',
]);

const EXPECTED_EXTENSION_MIMES: Record<string, string[]> = {
  '.c': ['text/plain', 'text/x-c', 'text/x-csrc', 'application/octet-stream'],
  '.h': ['text/plain', 'text/x-c', 'text/x-chdr', 'application/octet-stream'],
  '.cpp': ['text/plain', 'text/x-c++src', 'text/x-c++', 'application/octet-stream'],
  '.hpp': ['text/plain', 'text/x-c++hdr', 'text/x-c++', 'application/octet-stream'],
  '.ino': ['text/plain', 'text/x-c++src', 'application/octet-stream'],
  '.elf': ['application/x-elf', 'application/x-executable', 'application/octet-stream'],
  '.hex': ['text/plain', 'application/octet-stream', 'application/mac-binhex40'],
  '.bin': ['application/octet-stream', 'application/macbinary'],
  '.map': ['text/plain', 'application/octet-stream'],
  '.sch': ['text/plain', 'application/octet-stream', 'application/x-kicad-schematic'],
  '.kicad_sch': ['text/plain', 'application/octet-stream', 'application/x-kicad-schematic'],
  '.kicad_pcb': ['text/plain', 'application/octet-stream', 'application/x-kicad-pcb'],
  '.brd': ['application/xml', 'text/xml', 'text/plain', 'application/octet-stream'],
  '.png': ['image/png', 'application/octet-stream'],
  '.jpg': ['image/jpeg', 'application/octet-stream'],
  '.jpeg': ['image/jpeg', 'application/octet-stream'],
  '.webp': ['image/webp', 'application/octet-stream'],
  '.pdf': ['application/pdf', 'application/octet-stream'],
  '.txt': ['text/plain', 'application/octet-stream'],
  '.md': ['text/markdown', 'text/x-markdown', 'text/plain', 'application/octet-stream'],
  '.docx': [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/octet-stream',
  ],
  '.json': ['application/json', 'text/json', 'text/plain', 'application/octet-stream'],
  '.yaml': ['application/yaml', 'application/x-yaml', 'text/yaml', 'text/plain', 'application/octet-stream'],
  '.yml': ['application/yaml', 'application/x-yaml', 'text/yaml', 'text/plain', 'application/octet-stream'],
  '.ini': ['text/plain', 'application/octet-stream'],
};

const ALL_SUPPORTED_EXTENSIONS = Array.from(
  new Set(ENGINEERING_FILE_CATEGORIES.flatMap((c) => c.extensions))
);

export function getAllSupportedExtensions(): string[] {
  return ALL_SUPPORTED_EXTENSIONS;
}

export function extractFileExtension(filename: string): string {
  const base = filename.trim().split(/[/\\]/).pop() ?? '';
  const dotIdx = base.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === base.length - 1) return '';
  return base.slice(dotIdx).toLowerCase();
}

export function hasUnsafePathChars(rawFilename: string): boolean {
  if (!rawFilename || rawFilename.includes('\0')) return true;
  if (rawFilename.includes('..') || rawFilename.includes('/') || rawFilename.includes('\\')) {
    return true;
  }
  const trimmed = rawFilename.trim();
  return trimmed === '.' || trimmed === '..' || trimmed.length === 0;
}

export function sanitizeFilename(rawFilename: string): string {
  const stripped = rawFilename
    .replace(/\0/g, '')
    .split(/[/\\]/)
    .pop()
    ?.trim() ?? '';

  const ext = extractFileExtension(stripped);
  const baseWithoutExt = ext ? stripped.slice(0, stripped.length - ext.length) : stripped;

  const cleanBase = baseWithoutExt
    .replace(/\.\.+/g, '_')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^[._-]+/, '')
    .replace(/[._-]+$/, '')
    .slice(0, 140);

  const finalBase = cleanBase || 'engineering_file';
  return `${finalBase}${ext}`.slice(0, 180);
}

export function getCategoriesForExtension(extension: string): EngineeringFileCategory[] {
  const normalized = extension.toLowerCase();
  return ENGINEERING_FILE_CATEGORIES.filter((cat) =>
    cat.extensions.includes(normalized)
  ).map((cat) => cat.id);
}

export function resolveCategoryForFile(
  extension: string,
  preferredCategory: EngineeringFileCategory | 'auto' = 'auto'
): { category: EngineeringFileCategory | null; error?: string } {
  const matching = getCategoriesForExtension(extension);
  if (matching.length === 0) {
    return {
      category: null,
      error: `Unsupported format (${extension || 'no extension'}). Allowed formats: ${ALL_SUPPORTED_EXTENSIONS.join(', ')}. Note: Phase 03 accepts listed formats for storage/preview without claiming full parsing.`,
    };
  }

  if (preferredCategory === 'auto') {
    // Prefer Datasheet/Doc for .pdf in auto mode, while allowing explicit Schematic selection
    if (extension === '.pdf' && matching.includes('datasheet_doc')) {
      return { category: 'datasheet_doc' };
    }
    return { category: matching[0] };
  }

  if (!matching.includes(preferredCategory)) {
    const targetLabel = CATEGORY_MAP[preferredCategory].label;
    const allowedForTarget = CATEGORY_MAP[preferredCategory].extensions.join(', ');
    const suggested = matching.map((c) => CATEGORY_MAP[c].label).join(' or ');
    return {
      category: null,
      error: `Extension ${extension} does not belong to ${targetLabel} (expected: ${allowedForTarget}). Switch category to Auto-detect or ${suggested}.`,
    };
  }

  return { category: preferredCategory };
}

async function readBlobArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === 'function') {
    return blob.arrayBuffer();
  }
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result instanceof ArrayBuffer ? reader.result : new ArrayBuffer(0));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Unable to inspect file bytes.'));
    reader.readAsArrayBuffer(blob);
  });
}

async function readHeaderBytes(file: File, maxBytes = 64): Promise<Uint8Array> {
  const slice = file.slice(0, maxBytes);
  const buf = await readBlobArrayBuffer(slice);
  return new Uint8Array(buf);
}

function startsWithBytes(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  return prefix.every((val, i) => bytes[i] === val);
}

function validateMagicBytesAndMime(
  bytes: Uint8Array,
  extension: string,
  declaredMime: string,
  category: EngineeringFileCategory
): string | null {
  const mime = declaredMime.trim().toLowerCase();

  // Reject blatantly dangerous executable or web-script MIME types unless genuinely .elf build artifact
  if (BLOCKED_DANGEROUS_MIMES.has(mime)) {
    return `Blocked potentially unsafe executable or script MIME type (${mime}). Uploaded files are never executed.`;
  }

  // Reject Windows PE/DLL ("MZ") and Mach-O headers universally
  if (startsWithBytes(bytes, [0x4d, 0x5a])) {
    return 'Blocked Windows PE executable payload ("MZ" signature detected). Executable files cannot be uploaded.';
  }
  if (
    startsWithBytes(bytes, [0xfe, 0xed, 0xfa, 0xce]) ||
    startsWithBytes(bytes, [0xfe, 0xed, 0xfa, 0xcf]) ||
    startsWithBytes(bytes, [0xcf, 0xfa, 0xed, 0xfe])
  ) {
    return 'Blocked native executable Mach-O binary header.';
  }

  // Reject ELF binaries outside firmware_build (.elf)
  if (startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46]) && extension !== '.elf') {
    return `Binary ELF header does not match declared ${extension} file format.`;
  }

  // Check declared MIME type compatibility when browser provided one
  if (mime) {
    const allowedMimes = EXPECTED_EXTENSION_MIMES[extension] ?? ['application/octet-stream'];
    const isGenericText = mime.startsWith('text/') && TEXT_EXTENSIONS.has(extension);
    if (!allowedMimes.includes(mime) && !isGenericText) {
      return `Declared MIME type "${mime}" does not match extension ${extension}.`;
    }
  }

  // Verify image magic signatures against spoofed extensions
  if (IMAGE_EXTENSIONS.has(extension) && bytes.length >= 4) {
    if (extension === '.png' && !startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47])) {
      return 'File content does not match PNG image header signature.';
    }
    if (
      (extension === '.jpg' || extension === '.jpeg') &&
      !startsWithBytes(bytes, [0xff, 0xd8, 0xff])
    ) {
      return 'File content does not match JPEG image header signature.';
    }
    if (extension === '.webp') {
      const isRiff = startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]);
      const isWebpTag =
        bytes.length >= 12 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50;
      if (!isRiff || (bytes.length >= 12 && !isWebpTag)) {
        return 'File content does not match WebP RIFF signature.';
      }
    }
  }

  // Verify PDF magic header when bytes are present
  if (extension === '.pdf' && bytes.length >= 5) {
    if (!startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return 'File content does not start with a valid %PDF- header.';
    }
  }

  // Reject binary NUL bytes inside text-only source / schematic / config / markdown files
  if (TEXT_EXTENSIONS.has(extension) && category !== 'firmware_build') {
    if (bytes.some((b) => b === 0x00)) {
      return `Binary NUL bytes detected inside ${extension} text file; verify the file is plain text/UTF-8.`;
    }
  }

  return null;
}

export interface ValidatedUploadFile {
  valid: boolean;
  sanitizedFilename: string;
  extension: string;
  mimeType: string;
  category: EngineeringFileCategory | null;
  error?: string;
}

export async function validateEngineeringFile(
  file: File,
  preferredCategory: EngineeringFileCategory | 'auto' = 'auto',
  maxSizeBytes = getConfiguredMaxFileSizeBytes()
): Promise<ValidatedUploadFile> {
  if (hasUnsafePathChars(file.name)) {
    return {
      valid: false,
      sanitizedFilename: sanitizeFilename(file.name),
      extension: extractFileExtension(file.name),
      mimeType: file.type || 'application/octet-stream',
      category: null,
      error: 'Unsafe filename rejected: path traversal sequences (".."), slashes, or null bytes are not allowed.',
    };
  }

  const sanitizedFilename = sanitizeFilename(file.name);
  const extension = extractFileExtension(sanitizedFilename);

  if (file.size === 0) {
    return {
      valid: false,
      sanitizedFilename,
      extension,
      mimeType: file.type || 'application/octet-stream',
      category: null,
      error: 'Empty file (0 bytes) rejected. Upload a non-empty engineering artifact.',
    };
  }

  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      sanitizedFilename,
      extension,
      mimeType: file.type || 'application/octet-stream',
      category: null,
      error: `File exceeds configurable upload limit (${Math.round(maxSizeBytes / (1024 * 1024))} MB max).`,
    };
  }

  const categoryRes = resolveCategoryForFile(extension, preferredCategory);
  if (!categoryRes.category) {
    return {
      valid: false,
      sanitizedFilename,
      extension,
      mimeType: file.type || 'application/octet-stream',
      category: null,
      error: categoryRes.error,
    };
  }

  const headerBytes = await readHeaderBytes(file, 64);
  const resolvedMime =
    file.type?.trim() || (EXPECTED_EXTENSION_MIMES[extension]?.[0] ?? 'application/octet-stream');

  const sigError = validateMagicBytesAndMime(
    headerBytes,
    extension,
    file.type || '',
    categoryRes.category
  );

  if (sigError) {
    return {
      valid: false,
      sanitizedFilename,
      extension,
      mimeType: resolvedMime,
      category: null,
      error: sigError,
    };
  }

  return {
    valid: true,
    sanitizedFilename,
    extension,
    mimeType: resolvedMime,
    category: categoryRes.category,
  };
}

export async function computeFileSha256(file: File): Promise<string> {
  const buffer = await readBlobArrayBuffer(file);

  if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Fallback non-empty 64-hex digest for legacy contexts lacking WebCrypto SubtleCrypto
  const view = new Uint8Array(buffer);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < view.length; i++) {
    h1 ^= view[i];
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= view[i] + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part = `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
  return part.repeat(4).slice(0, 64);
}

export type DuplicatePolicy = 'version' | 'skip';

export interface DuplicateResolutionResult {
  action: 'upload' | 'skip';
  finalFilename: string;
  isExactDuplicate: boolean;
  isNameCollision: boolean;
  message?: string;
}

export function resolveDuplicateFilename(
  sanitizedFilename: string,
  checksumSha256: string,
  existingFiles: Pick<EngineeringFileRecord, 'originalFilename' | 'checksumSha256'>[],
  policy: DuplicatePolicy = 'version'
): DuplicateResolutionResult {
  const exactMatch = existingFiles.find(
    (f) =>
      f.originalFilename.toLowerCase() === sanitizedFilename.toLowerCase() &&
      f.checksumSha256.toLowerCase() === checksumSha256.toLowerCase()
  );

  const nameMatch = existingFiles.some(
    (f) => f.originalFilename.toLowerCase() === sanitizedFilename.toLowerCase()
  );

  if (!nameMatch && !exactMatch) {
    return {
      action: 'upload',
      finalFilename: sanitizedFilename,
      isExactDuplicate: false,
      isNameCollision: false,
    };
  }

  if (policy === 'skip') {
    return {
      action: 'skip',
      finalFilename: sanitizedFilename,
      isExactDuplicate: Boolean(exactMatch),
      isNameCollision: true,
      message: exactMatch
        ? `Skipped duplicate upload: "${sanitizedFilename}" with matching SHA-256 already exists in this project.`
        : `Skipped upload: "${sanitizedFilename}" already exists in this project (switch Duplicate Policy to Versioned Copy to keep both).`,
    };
  }

  // Build unique non-overwriting display filename while storage_path still uses unique file UUID
  const ext = extractFileExtension(sanitizedFilename);
  const base = ext
    ? sanitizedFilename.slice(0, sanitizedFilename.length - ext.length)
    : sanitizedFilename;

  let counter = 2;
  let candidate = `${base}_v${counter}${ext}`;
  const lowerNames = new Set(existingFiles.map((f) => f.originalFilename.toLowerCase()));
  while (lowerNames.has(candidate.toLowerCase())) {
    counter += 1;
    candidate = `${base}_v${counter}${ext}`;
  }

  return {
    action: 'upload',
    finalFilename: candidate,
    isExactDuplicate: Boolean(exactMatch),
    isNameCollision: true,
    message: `Preserved existing file and saved new upload as "${candidate}".`,
  };
}

export interface PreviewCapability {
  kind: FilePreviewKind;
  monacoLanguage?: string;
  reason?: string;
}

export function getPreviewCapability(
  extension: string,
  mimeType: string,
  sizeBytes: number
): PreviewCapability {
  const ext = extension.toLowerCase();

  if (IMAGE_EXTENSIONS.has(ext) || mimeType.startsWith('image/')) {
    return { kind: 'image' };
  }
  if (ext === '.pdf' || mimeType === 'application/pdf') {
    return { kind: 'pdf' };
  }

  if (TEXT_EXTENSIONS.has(ext)) {
    if (sizeBytes > MAX_TEXT_PREVIEW_BYTES) {
      return {
        kind: 'unsupported',
        reason: `File exceeds the 2 MB inline editor preview threshold (${(
          sizeBytes /
          (1024 * 1024)
        ).toFixed(2)} MB). Download the original file to inspect locally.`,
      };
    }

    const langMap: Record<string, string> = {
      '.c': 'c',
      '.h': 'c',
      '.ino': 'c',
      '.cpp': 'cpp',
      '.hpp': 'cpp',
      '.json': 'json',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.md': 'markdown',
      '.ini': 'ini',
      '.txt': 'plaintext',
      '.map': 'plaintext',
      '.sch': 'plaintext',
      '.kicad_sch': 'plaintext',
    };
    return { kind: 'monaco', monacoLanguage: langMap[ext] ?? 'plaintext' };
  }

  return {
    kind: 'unsupported',
    reason: `Inline preview is not supported for ${ext || 'this binary/EDA'} format. Original file bytes are preserved intact for authenticated download.`,
  };
}
