import { getSupabaseClient, resolveSupabaseConfig } from '@/lib/supabaseClient';
import { AppServiceError, mapAuthError, mapDatabaseError, mapStorageError } from '@/auth/authErrors';
import { isValidUuid } from '@/services/projectService';
import {
  computeFileSha256,
  ENGINEERING_FILES_BUCKET,
  getPreviewCapability,
  resolveDuplicateFilename,
  validateEngineeringFile,
  type DuplicatePolicy,
} from '@/services/fileValidation';
import type {
  EngineeringFileCategory,
  EngineeringFileRecord,
  EngineeringFileUploadStatus,
  FilePreviewKind,
  UploadTransferStage,
} from '@/types/semiconai';

export interface SupabaseEngineeringFileRow {
  id: string;
  project_id: string;
  owner_id: string;
  original_filename: string;
  storage_path: string;
  file_extension: string;
  mime_type: string;
  file_size_bytes: number;
  category: EngineeringFileCategory;
  checksum_sha256: string;
  upload_status: EngineeringFileUploadStatus;
  created_at: string;
  updated_at: string;
}

export interface UploadProgressEvent {
  stage: UploadTransferStage;
  loadedBytes: number;
  progressPct: number | null;
}

export interface UploadEngineeringFileParams {
  projectId: string;
  ownerId: string;
  file: File;
  preferredCategory?: EngineeringFileCategory | 'auto';
  duplicatePolicy?: DuplicatePolicy;
  existingFiles?: EngineeringFileRecord[];
  onProgress?: (progress: UploadProgressEvent) => void;
}

export interface LoadedFilePreview {
  kind: FilePreviewKind;
  textContent?: string;
  monacoLanguage?: string;
  objectUrl?: string;
  reason?: string;
}

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function encodeStoragePathSegments(path: string): string {
  return path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function buildStoragePath(
  ownerId: string,
  projectId: string,
  fileId: string,
  sanitizedFilename: string
): string {
  if (!isValidUuid(ownerId) || !isValidUuid(projectId) || !isValidUuid(fileId)) {
    throw new AppServiceError(
      'INVALID_ID',
      'Storage path generation failed due to invalid user, project, or file UUID.'
    );
  }
  if (!sanitizedFilename || sanitizedFilename.includes('/') || sanitizedFilename.includes('\\') || sanitizedFilename.includes('..')) {
    throw new AppServiceError(
      'VALIDATION_ERROR',
      'Storage path generation rejected an unsafe filename.'
    );
  }
  return `${ownerId}/${projectId}/${fileId}/${sanitizedFilename}`;
}

export function mapRowToEngineeringFile(row: SupabaseEngineeringFileRow): EngineeringFileRecord {
  return {
    id: row.id,
    projectId: row.project_id,
    ownerId: row.owner_id,
    originalFilename: row.original_filename,
    storagePath: row.storage_path,
    fileExtension: row.file_extension,
    mimeType: row.mime_type,
    fileSizeBytes: Number(row.file_size_bytes),
    category: row.category,
    checksumSha256: row.checksum_sha256,
    uploadStatus: row.upload_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new AppServiceError(
      'UNCONFIGURED',
      'Supabase Storage and Database are not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.'
    );
  }
  return client;
}

async function uploadObjectWithGenuineProgress(
  storagePath: string,
  file: File,
  mimeType: string,
  expectedOwnerId: string,
  onProgress?: (progress: UploadProgressEvent) => void
): Promise<void> {
  const client = requireClient();
  const { url, publicKey } = resolveSupabaseConfig();
  const { data: sessionData, error: sessionErr } = await client.auth.getSession();
  if (sessionErr) {
    throw mapAuthError(sessionErr);
  }
  const session = sessionData.session;
  if (session?.user?.id && session.user.id !== expectedOwnerId) {
    throw new AppServiceError(
      'SESSION_EXPIRED',
      'Your active sign-in session changed and no longer matches this project owner. Refresh and sign in again.',
      'Authenticated auth.uid() did not match upload ownerId.',
      { category: 'authentication', diagnosticCode: 'AUTH_UID_MISMATCH' }
    );
  }
  const accessToken = session?.access_token;

  // Use authenticated XHR in browser runtimes so progressPct tracks real HTTP upload bytes
  if (
    typeof XMLHttpRequest !== 'undefined' &&
    accessToken &&
    url &&
    publicKey
  ) {
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const endpoint = `${url.replace(/\/$/, '')}/storage/v1/object/${ENGINEERING_FILES_BUCKET}/${encodeStoragePathSegments(storagePath)}`;
      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('apikey', publicKey);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.setRequestHeader('Content-Type', mimeType || 'application/octet-stream');

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
          onProgress?.({ stage: 'uploading', loadedBytes: evt.loaded, progressPct: pct });
        } else {
          onProgress?.({ stage: 'uploading', loadedBytes: evt.loaded, progressPct: null });
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
          return;
        }
        let msg = `Storage upload failed with HTTP ${xhr.status}`;
        let errCode: string | undefined;
        try {
          const parsed = JSON.parse(xhr.responseText) as {
            message?: string;
            error?: string;
            statusCode?: string | number;
          };
          if (parsed.message || parsed.error) {
            msg = parsed.message ?? parsed.error ?? msg;
          }
          if (parsed.statusCode) {
            errCode = String(parsed.statusCode);
          }
        } catch {
          // Ignore non-JSON error body
        }
        reject(
          mapStorageError(
            { statusCode: xhr.status, code: errCode, message: msg },
            'upload file to storage'
          )
        );
      };

      xhr.onerror = () => {
        reject(
          mapStorageError(
            { message: 'Network error during file upload to Supabase Storage' },
            'upload file to storage'
          )
        );
      };

      xhr.onabort = () => {
        reject(
          new AppServiceError('UNKNOWN', 'File upload was cancelled before completion.', undefined, {
            category: 'unknown',
            diagnosticCode: 'UPLOAD_ABORTED',
          })
        );
      };

      xhr.send(file);
    });
    return;
  }

  if (typeof window !== 'undefined' && !import.meta.env?.VITEST && url && publicKey && !accessToken) {
    throw new AppServiceError(
      'SESSION_EXPIRED',
      'Authentication session expired or missing before storage upload. Please sign in again.',
      'No active Supabase access token found when preparing private Storage upload.',
      { category: 'authentication', diagnosticCode: 'MISSING_ACCESS_TOKEN' }
    );
  }

  // Fallback for Node / test runtimes lacking XHR upload streams
  onProgress?.({ stage: 'uploading', loadedBytes: 0, progressPct: null });
  const { error } = await client.storage
    .from(ENGINEERING_FILES_BUCKET)
    .upload(storagePath, file, {
      upsert: false,
      contentType: mimeType || 'application/octet-stream',
    });

  if (error) {
    throw mapStorageError(error, 'upload file to storage');
  }
}

export const engineeringFileService = {
  async listProjectFiles(projectId: string, ownerId: string): Promise<EngineeringFileRecord[]> {
    if (!isValidUuid(projectId) || !isValidUuid(ownerId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid project or user identifier.');
    }

    const client = requireClient();
    try {
      const { data, error } = await client
        .from('engineering_files')
        .select('*')
        .eq('project_id', projectId)
        .eq('owner_id', ownerId)
        .order('created_at', { ascending: false });

      if (error) throw mapDatabaseError(error, 'load engineering files');
      return ((data ?? []) as SupabaseEngineeringFileRow[]).map(mapRowToEngineeringFile);
    } catch (err) {
      throw mapDatabaseError(err, 'load engineering files');
    }
  },

  async listFileCountsByProject(ownerId: string): Promise<Record<string, number>> {
    if (!isValidUuid(ownerId)) return {};
    const client = getSupabaseClient();
    if (!client) return {};

    try {
      const { data, error } = await client
        .from('engineering_files')
        .select('project_id')
        .eq('owner_id', ownerId);

      if (error) return {};
      const counts: Record<string, number> = {};
      for (const row of (data ?? []) as { project_id: string }[]) {
        counts[row.project_id] = (counts[row.project_id] ?? 0) + 1;
      }
      return counts;
    } catch {
      return {};
    }
  },

  async uploadEngineeringFile({
    projectId,
    ownerId,
    file,
    preferredCategory = 'auto',
    duplicatePolicy = 'version',
    existingFiles = [],
    onProgress,
  }: UploadEngineeringFileParams): Promise<EngineeringFileRecord> {
    if (!isValidUuid(projectId) || !isValidUuid(ownerId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid project or owner identifier.');
    }

    const client = requireClient();

    onProgress?.({ stage: 'validating', loadedBytes: 0, progressPct: null });

    const validation = await validateEngineeringFile(file, preferredCategory);
    if (!validation.valid || !validation.category) {
      throw new AppServiceError(
        'VALIDATION_ERROR',
        validation.error ?? 'Selected file failed validation.'
      );
    }

    // Verify authenticated user owns target project before uploading bytes
    const { data: ownedProject, error: projectErr } = await client
      .from('projects')
      .select('id, owner_id')
      .eq('id', projectId)
      .eq('owner_id', ownerId)
      .maybeSingle();

    if (projectErr) {
      throw mapDatabaseError(projectErr, 'verify project ownership');
    }
    if (!ownedProject || (ownedProject.owner_id && ownedProject.owner_id !== ownerId)) {
      throw new AppServiceError(
        'PERMISSION_DENIED',
        'Project ownership check failed: this project does not exist or belongs to another account.',
        'public.projects query returned no matching owned row for the target projectId.',
        { category: 'ownership', diagnosticCode: 'PROJECT_OWNERSHIP_DENIED' }
      );
    }

    const checksumSha256 = await computeFileSha256(file);
    const dupResult = resolveDuplicateFilename(
      validation.sanitizedFilename,
      checksumSha256,
      existingFiles,
      duplicatePolicy
    );

    if (dupResult.action === 'skip') {
      throw new AppServiceError(
        'VALIDATION_ERROR',
        dupResult.message ?? 'Duplicate file skipped.',
        'Duplicate policy set to skip existing file.',
        { category: 'validation', diagnosticCode: 'DUPLICATE_SKIPPED' }
      );
    }

    const fileId = generateUuidV4();
    const storagePath = buildStoragePath(ownerId, projectId, fileId, dupResult.finalFilename);

    // Upload binary content to private bucket first
    await uploadObjectWithGenuineProgress(
      storagePath,
      file,
      validation.mimeType,
      ownerId,
      onProgress
    );

    onProgress?.({ stage: 'recording', loadedBytes: file.size, progressPct: 100 });

    // Record metadata row; compensate by removing storage object on DB failure
    try {
      const { data, error } = await client
        .from('engineering_files')
        .insert({
          id: fileId,
          project_id: projectId,
          owner_id: ownerId,
          original_filename: dupResult.finalFilename,
          storage_path: storagePath,
          file_extension: validation.extension,
          mime_type: validation.mimeType,
          file_size_bytes: file.size,
          category: validation.category,
          checksum_sha256: checksumSha256,
          upload_status: 'UPLOADED',
        })
        .select('*')
        .single();

      if (error || !data) {
        throw mapDatabaseError(error, 'save uploaded file metadata');
      }

      onProgress?.({ stage: 'completed', loadedBytes: file.size, progressPct: 100 });
      return mapRowToEngineeringFile(data as SupabaseEngineeringFileRow);
    } catch (err) {
      // Compensate against partial state if metadata insertion threw
      try {
        await client.storage.from(ENGINEERING_FILES_BUCKET).remove([storagePath]);
      } catch {
        // Best-effort storage rollback
      }
      throw err instanceof AppServiceError
        ? err
        : mapDatabaseError(err, 'save uploaded file metadata');
    }
  },

  async downloadFileBlob(storagePath: string): Promise<Blob> {
    if (!storagePath || storagePath.includes('..')) {
      throw new AppServiceError('INVALID_ID', 'Invalid storage object reference.');
    }
    const client = requireClient();
    const { data, error } = await client.storage
      .from(ENGINEERING_FILES_BUCKET)
      .download(storagePath);

    if (error || !data) {
      throw mapStorageError(error ?? { message: 'Missing download payload' }, 'download file');
    }
    return data;
  },

  async triggerBrowserDownload(file: EngineeringFileRecord): Promise<void> {
    const blob = await this.downloadFileBlob(file.storagePath);
    const url = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = file.originalFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      URL.revokeObjectURL(url);
    }
  },

  async loadFilePreview(file: EngineeringFileRecord): Promise<LoadedFilePreview> {
    const cap = getPreviewCapability(file.fileExtension, file.mimeType, file.fileSizeBytes);
    if (cap.kind === 'unsupported') {
      return { kind: 'unsupported', reason: cap.reason };
    }

    const blob = await this.downloadFileBlob(file.storagePath);

    if (cap.kind === 'monaco') {
      const textContent = await blob.text();
      return {
        kind: 'monaco',
        textContent,
        monacoLanguage: cap.monacoLanguage ?? 'plaintext',
      };
    }

    if (cap.kind === 'image') {
      const typedBlob = blob.type ? blob : new Blob([blob], { type: file.mimeType || 'image/png' });
      return {
        kind: 'image',
        objectUrl: URL.createObjectURL(typedBlob),
      };
    }

    const pdfBlob = new Blob([blob], { type: 'application/pdf' });
    return {
      kind: 'pdf',
      objectUrl: URL.createObjectURL(pdfBlob),
    };
  },

  async deleteEngineeringFile(file: EngineeringFileRecord, ownerId: string): Promise<void> {
    if (!isValidUuid(file.id) || !isValidUuid(file.projectId) || !isValidUuid(ownerId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid file deletion parameters.');
    }
    if (file.ownerId !== ownerId) {
      throw new AppServiceError(
        'PERMISSION_DENIED',
        'You do not have permission to delete this engineering file.'
      );
    }

    const client = requireClient();

    // Remove private storage object first so failed cleanup preserves DB pointer for retry
    const { error: storageErr } = await client.storage
      .from(ENGINEERING_FILES_BUCKET)
      .remove([file.storagePath]);

    if (storageErr) {
      const mapped = mapStorageError(storageErr, 'delete file from storage');
      if (mapped.code !== 'NOT_FOUND') {
        throw mapped;
      }
    }

    const { data, error: dbErr } = await client
      .from('engineering_files')
      .delete()
      .eq('id', file.id)
      .eq('project_id', file.projectId)
      .eq('owner_id', ownerId)
      .select('id')
      .maybeSingle();

    if (dbErr) {
      throw mapDatabaseError(dbErr, 'delete file metadata');
    }
    if (!data) {
      throw new AppServiceError(
        'NOT_FOUND',
        'Engineering file metadata could not be found or you do not have permission to delete it.'
      );
    }
  },
};
