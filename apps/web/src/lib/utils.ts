import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ArtifactCategory } from '@/types/semiconai';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export const ALLOWED_EXTENSIONS: Record<ArtifactCategory, string[]> = {
  firmware: ['.c', '.cpp', '.cc', '.h', '.hpp', '.ino', '.s', '.ld', '.zip'],
  schematic: ['.kicad_sch', '.net', '.cir', '.svg', '.pdf', '.png', '.jpg', '.jpeg'],
  photo: ['.png', '.jpg', '.jpeg', '.webp'],
  datasheet: ['.pdf', '.txt', '.md'],
  config: ['.ioc', '.json', '.yaml', '.yml', '.cmake', '.txt', 'makefile', 'cmakelists.txt'],
};

export function validateArtifactFile(
  fileName: string,
  sizeBytes: number,
  category: ArtifactCategory
): { valid: boolean; extension: string; error?: string } {
  const lower = fileName.toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  const extension = dotIdx >= 0 ? lower.slice(dotIdx) : lower;

  const maxBytes = category === 'photo' || category === 'datasheet' ? 25 * 1024 * 1024 : 15 * 1024 * 1024;
  if (sizeBytes === 0) {
    return { valid: false, extension, error: 'File is empty (0 bytes).' };
  }
  if (sizeBytes > maxBytes) {
    return {
      valid: false,
      extension,
      error: `Exceeds client staging cap (${formatBytes(maxBytes)}).`,
    };
  }

  const allowed = ALLOWED_EXTENSIONS[category];
  const matches = allowed.some((ext) => lower.endsWith(ext));
  if (!matches) {
    return {
      valid: false,
      extension,
      error: `Unsupported ${category} file format. Allowed: ${allowed.join(', ')}`,
    };
  }

  return { valid: true, extension };
}

export function downloadCsvFile(filename: string, rows: string[][]): void {
  const escapeCell = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
  const csvContent = rows.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
