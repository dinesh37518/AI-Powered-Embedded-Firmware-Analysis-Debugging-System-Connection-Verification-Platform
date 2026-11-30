import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session, User } from '@supabase/supabase-js';
import { AuthProvider } from '@/auth/AuthProvider';
import { SemiconProvider } from '@/state/SemiconStore';
import { AppRoutes } from '@/App';
import { AppServiceError, mapDatabaseError, mapStorageError } from '@/auth/authErrors';
import * as supabaseMod from '@/lib/supabaseClient';
import { authService } from '@/auth/authService';
import { projectService } from '@/services/projectService';
import {
  buildStoragePath,
  engineeringFileService,
} from '@/services/engineeringFileService';
import {
  computeFileSha256,
  getPreviewCapability,
  resolveCategoryForFile,
  resolveDuplicateFilename,
  sanitizeFilename,
  validateEngineeringFile,
} from '@/services/fileValidation';
import type { EngineeringFileRecord, Project } from '@/types/semiconai';

const OWNER_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PROJECT_ID = '12121212-1212-4121-8121-121212121212';
const OTHER_PROJECT_ID = '99999999-9999-4999-8999-999999999999';

const USER_A = {
  id: OWNER_ID,
  email: 'alice@semiconai.dev',
  user_metadata: { full_name: 'Alice Chen' },
} as unknown as User;

const SESSION_A = {
  access_token: 'token-alice',
  user: USER_A,
} as unknown as Session;

const PROJECT_A: Project = {
  id: PROJECT_ID,
  ownerId: OWNER_ID,
  name: 'STM32 Telemetry Carrier',
  description: 'Telemetry controller project for secure engineering file tests.',
  mcuId: 'stm32f401re',
  boardName: 'Nucleo Carrier v2',
  nominalRailV: '3.3V',
  framework: 'STM32 HAL / Cube',
  projectDomain: 'Telemetry',
  status: 'DRAFT_SETUP',
  createdAt: '2026-11-29T08:00:00Z',
  updatedAt: '2026-11-29T09:00:00Z',
  lastModified: 'Nov 29, 2026',
  archivedAt: null,
  author: 'alice@semiconai.dev',
  workflowStep: 2,
  artifactCounts: { firmware: 0, schematics: 0, photos: 0, datasheets: 0, configs: 0 },
  isDemo: false,
};

const FILE_FIRMWARE: EngineeringFileRecord = {
  id: 'f1111111-1111-4111-8111-111111111111',
  projectId: PROJECT_ID,
  ownerId: OWNER_ID,
  originalFilename: 'main.c',
  storagePath: `${OWNER_ID}/${PROJECT_ID}/f1111111-1111-4111-8111-111111111111/main.c`,
  fileExtension: '.c',
  mimeType: 'text/x-c',
  fileSizeBytes: 540,
  category: 'firmware_source',
  checksumSha256: 'a'.repeat(64),
  uploadStatus: 'UPLOADED',
  createdAt: '2026-11-29T10:00:00Z',
  updatedAt: '2026-11-29T10:00:00Z',
};

const FILE_BINARY: EngineeringFileRecord = {
  id: 'f2222222-2222-4222-8222-222222222222',
  projectId: PROJECT_ID,
  ownerId: OWNER_ID,
  originalFilename: 'firmware.elf',
  storagePath: `${OWNER_ID}/${PROJECT_ID}/f2222222-2222-4222-8222-222222222222/firmware.elf`,
  fileExtension: '.elf',
  mimeType: 'application/x-elf',
  fileSizeBytes: 18432,
  category: 'firmware_build',
  checksumSha256: 'b'.repeat(64),
  uploadStatus: 'UPLOADED',
  createdAt: '2026-11-29T09:30:00Z',
  updatedAt: '2026-11-29T09:30:00Z',
};

const FILE_PCB: EngineeringFileRecord = {
  id: 'f3333333-3333-4333-8333-333333333333',
  projectId: PROJECT_ID,
  ownerId: OWNER_ID,
  originalFilename: 'carrier_board.kicad_pcb',
  storagePath: `${OWNER_ID}/${PROJECT_ID}/f3333333-3333-4333-8333-333333333333/carrier_board.kicad_pcb`,
  fileExtension: '.kicad_pcb',
  mimeType: 'application/octet-stream',
  fileSizeBytes: 42100,
  category: 'pcb_design',
  checksumSha256: 'c'.repeat(64),
  uploadStatus: 'UPLOADED',
  createdAt: '2026-11-29T09:00:00Z',
  updatedAt: '2026-11-29T09:00:00Z',
};

function mountRoute(route: string) {
  return render(
    <AuthProvider>
      <SemiconProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </SemiconProvider>
    </AuthProvider>
  );
}

describe('Phase 03 File Categorization, Validation, Sanitization & Preview Mapping', () => {
  it('categorizes all 7 supported format families and rejects unsupported formats clearly', () => {
    expect(resolveCategoryForFile('.c').category).toBe('firmware_source');
    expect(resolveCategoryForFile('.hpp').category).toBe('firmware_source');
    expect(resolveCategoryForFile('.elf').category).toBe('firmware_build');
    expect(resolveCategoryForFile('.kicad_sch').category).toBe('schematic');
    expect(resolveCategoryForFile('.pdf', 'schematic').category).toBe('schematic');
    expect(resolveCategoryForFile('.pdf', 'auto').category).toBe('datasheet_doc');
    expect(resolveCategoryForFile('.kicad_pcb').category).toBe('pcb_design');
    expect(resolveCategoryForFile('.webp').category).toBe('hardware_image');
    expect(resolveCategoryForFile('.docx').category).toBe('datasheet_doc');
    expect(resolveCategoryForFile('.yaml').category).toBe('config');

    const bad = resolveCategoryForFile('.exe');
    expect(bad.category).toBeNull();
    expect(bad.error).toMatch(/Unsupported format/i);

    const mismatch = resolveCategoryForFile('.c', 'hardware_image');
    expect(mismatch.category).toBeNull();
    expect(mismatch.error).toMatch(/does not belong to Hardware Reference Images/i);
  });

  it('sanitizes filenames safely and blocks path traversal, empty files, oversized files, and spoofed binaries', async () => {
    expect(sanitizeFilename('My Board (Rev 2)!.c')).toBe('My_Board_Rev_2.c');

    const traversalFile = new File(['int main(void) {}'], '../../etc/passwd.c', { type: 'text/plain' });
    const travRes = await validateEngineeringFile(traversalFile);
    expect(travRes.valid).toBe(false);
    expect(travRes.error).toMatch(/path traversal/i);

    const emptyFile = new File([], 'empty.c', { type: 'text/plain' });
    const emptyRes = await validateEngineeringFile(emptyFile);
    expect(emptyRes.valid).toBe(false);
    expect(emptyRes.error).toMatch(/Empty file/i);

    const validSmall = new File(['int main(void) { return 0; }'], 'app.c', { type: 'text/plain' });
    const overCapRes = await validateEngineeringFile(validSmall, 'auto', 10);
    expect(overCapRes.valid).toBe(false);
    expect(overCapRes.error).toMatch(/exceeds configurable upload limit/i);

    // Reject disguised Windows PE ("MZ") claiming to be firmware source
    const peSpoof = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'driver.c', {
      type: 'text/plain',
    });
    const peRes = await validateEngineeringFile(peSpoof);
    expect(peRes.valid).toBe(false);
    expect(peRes.error).toMatch(/Windows PE executable payload/i);

    // Reject spoofed text payload masquerading as .png
    const fakePng = new File(['not-really-a-png-header'], 'board.png', { type: 'image/png' });
    const pngRes = await validateEngineeringFile(fakePng);
    expect(pngRes.valid).toBe(false);
    expect(pngRes.error).toMatch(/does not match PNG image header/i);

    // Accept genuine PNG header bytes
    const realPng = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
      'board.png',
      { type: 'image/png' }
    );
    const okPng = await validateEngineeringFile(realPng);
    expect(okPng.valid).toBe(true);
    expect(okPng.category).toBe('hardware_image');
  });

  it('computes SHA-256 checksums, enforces storage path layout, resolves duplicates, and maps previews', async () => {
    const file = new File(['#define STM32F401RE 1\n'], 'config.h', { type: 'text/plain' });
    const sha = await computeFileSha256(file);
    expect(sha).toMatch(/^[0-9a-f]{64}$/);

    expect(buildStoragePath(OWNER_ID, PROJECT_ID, FILE_FIRMWARE.id, 'main.c')).toBe(
      `${OWNER_ID}/${PROJECT_ID}/${FILE_FIRMWARE.id}/main.c`
    );
    expect(() => buildStoragePath('bad-id', PROJECT_ID, FILE_FIRMWARE.id, 'main.c')).toThrow();
    expect(() => buildStoragePath(OWNER_ID, PROJECT_ID, FILE_FIRMWARE.id, '../evil.c')).toThrow();

    const versioned = resolveDuplicateFilename('main.c', FILE_FIRMWARE.checksumSha256, [FILE_FIRMWARE], 'version');
    expect(versioned.action).toBe('upload');
    expect(versioned.finalFilename).toBe('main_v2.c');

    const skipped = resolveDuplicateFilename('main.c', FILE_FIRMWARE.checksumSha256, [FILE_FIRMWARE], 'skip');
    expect(skipped.action).toBe('skip');
    expect(skipped.message).toMatch(/Skipped duplicate upload/i);

    expect(getPreviewCapability('.c', 'text/x-c', 500)).toEqual({
      kind: 'monaco',
      monacoLanguage: 'c',
    });
    expect(getPreviewCapability('.png', 'image/png', 1024).kind).toBe('image');
    expect(getPreviewCapability('.pdf', 'application/pdf', 1024).kind).toBe('pdf');
    expect(getPreviewCapability('.elf', 'application/x-elf', 4096).kind).toBe('unsupported');
    expect(getPreviewCapability('.brd', 'application/octet-stream', 4096).kind).toBe('unsupported');
  });
});

describe('Phase 03 Engineering Files Workspace UI & Access Isolation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(authService, 'isConfigured').mockReturnValue(true);
    vi.spyOn(authService, 'getSession').mockResolvedValue(SESSION_A);
    vi.spyOn(authService, 'onAuthStateChange').mockReturnValue(() => {});
    vi.spyOn(projectService, 'listProjects').mockResolvedValue([PROJECT_A]);
    vi.spyOn(projectService, 'getProjectById').mockResolvedValue(PROJECT_A);
    vi.spyOn(engineeringFileService, 'listFileCountsByProject').mockResolvedValue({});
  });

  it('renders intentional Empty State and handles listing error with Retry', async () => {
    const listSpy = vi
      .spyOn(engineeringFileService, 'listProjectFiles')
      .mockRejectedValueOnce(new AppServiceError('NETWORK_ERROR', 'Unable to reach file metadata.'))
      .mockResolvedValueOnce([]);

    mountRoute(`/projects/${PROJECT_ID}/files`);
    await waitFor(() => {
      expect(screen.getByText(/Unable to Load Project Files/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Operation/i }));
    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText(/No engineering files uploaded yet\./i)).toBeInTheDocument();
    });
  });

  it('blocks access to unowned or invalid project routes without querying files', async () => {
    vi.spyOn(projectService, 'getProjectById').mockRejectedValue(
      new AppServiceError('NOT_FOUND', 'Project not found or you do not have permission to access it.')
    );
    const listSpy = vi.spyOn(engineeringFileService, 'listProjectFiles');

    mountRoute(`/projects/${OTHER_PROJECT_ID}/files`);
    await waitFor(() => {
      expect(screen.getByText(/Project Not Accessible/i)).toBeInTheDocument();
    });
    expect(listSpy).not.toHaveBeenCalled();
  });

  it('supports uploading multiple files, showing genuine transfer errors, previewing code and binaries, downloading, and deleting with confirmation', async () => {
    vi.spyOn(engineeringFileService, 'listProjectFiles').mockResolvedValue([
      FILE_FIRMWARE,
      FILE_BINARY,
      FILE_PCB,
    ]);
    vi.spyOn(engineeringFileService, 'loadFilePreview').mockImplementation(async (rec) => {
      if (rec.id === FILE_FIRMWARE.id) {
        return { kind: 'monaco', textContent: 'int main(void) { return 0; }', monacoLanguage: 'c' };
      }
      return { kind: 'unsupported', reason: 'Binary preview unsupported' };
    });
    const uploadSpy = vi
      .spyOn(engineeringFileService, 'uploadEngineeringFile')
      .mockResolvedValueOnce({
        ...FILE_FIRMWARE,
        id: 'f4444444-4444-4444-8444-444444444444',
        originalFilename: 'pins.json',
        fileExtension: '.json',
        mimeType: 'application/json',
        category: 'config',
      })
      .mockRejectedValueOnce(new AppServiceError('PERMISSION_DENIED', 'Storage RLS blocked upload.'));
    const downloadSpy = vi
      .spyOn(engineeringFileService, 'triggerBrowserDownload')
      .mockResolvedValue();
    const deleteSpy = vi
      .spyOn(engineeringFileService, 'deleteEngineeringFile')
      .mockResolvedValue();

    mountRoute(`/projects/${PROJECT_ID}/files`);

    await waitFor(() => {
      expect(screen.getAllByText('main.c').length).toBeGreaterThan(0);
      expect(screen.getByTestId('monaco-fallback-preview')).toHaveTextContent(/int main\(void\)/i);
    });

    // Switch preview to unsupported .elf binary
    fireEvent.click(screen.getByRole('button', { name: /Preview firmware\.elf/i }));
    await waitFor(() => {
      expect(screen.getByText(/Inline Preview Not Supported for \.elf/i)).toBeInTheDocument();
    });

    // Trigger authenticated download
    fireEvent.click(screen.getByRole('button', { name: /Download firmware\.elf/i }));
    await waitFor(() => {
      expect(downloadSpy).toHaveBeenCalledWith(FILE_BINARY);
    });

    // Filter by category
    fireEvent.change(screen.getByLabelText(/Filter files by category/i), {
      target: { value: 'pcb_design' },
    });
    expect(screen.getByText('carrier_board.kicad_pcb')).toBeInTheDocument();
    expect(screen.queryByText('main.c')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Filter files by category/i), {
      target: { value: 'ALL' },
    });

    // Multi-file upload (1 success + 1 failure)
    const input = screen.getByLabelText(/Upload engineering files/i);
    const jsonFile = new File(['{"i2c":"I2C1"}'], 'pins.json', { type: 'application/json' });
    const badFile = new File(['bad'], 'blocked.c', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [jsonFile, badFile] } });

    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledTimes(2);
      expect(screen.getAllByText('pins.json').length).toBeGreaterThan(0);
      expect(screen.getAllByText(/Storage RLS blocked upload/i).length).toBeGreaterThan(0);
    });

    // Delete with confirmation modal
    fireEvent.click(screen.getByRole('button', { name: /Delete firmware\.elf/i }));
    expect(screen.getByRole('dialog', { name: /Delete Engineering File/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith(FILE_BINARY, OWNER_ID);
      expect(screen.queryByRole('button', { name: /Delete firmware\.elf/i })).not.toBeInTheDocument();
    });
  });

  it('supports drag-and-drop upload and compensates storage cleanup when metadata DB insert fails', async () => {
    const removeMock = vi.fn().mockResolvedValue({ data: [], error: null });
    const uploadMock = vi.fn().mockResolvedValue({ data: { path: 'ok' }, error: null });

    const fakeClient = {
      auth: { getSession: vi.fn().mockResolvedValue({ data: { session: null } }) },
      storage: {
        from: vi.fn().mockReturnValue({
          upload: uploadMock,
          remove: removeMock,
        }),
      },
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'projects') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: { id: PROJECT_ID }, error: null }),
                }),
              }),
            }),
          };
        }
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({
                data: null,
                error: { code: '42501', message: 'row-level security policy violation' },
              }),
            }),
          }),
        };
      }),
    };

    vi.spyOn(supabaseMod, 'getSupabaseClient').mockReturnValue(fakeClient as never);

    const file = new File(['int x = 1;'], 'driver.c', { type: 'text/plain' });
    await expect(
      engineeringFileService.uploadEngineeringFile({
        projectId: PROJECT_ID,
        ownerId: OWNER_ID,
        file,
      })
    ).rejects.toThrow(/permission to access or modify/i);

    expect(uploadMock).toHaveBeenCalledTimes(1);
    expect(removeMock).toHaveBeenCalledTimes(1);
  });

  it('distinguishes authentication, storage RLS policy, ownership, and session-mismatch errors cleanly', async () => {
    const authErr = mapStorageError({ statusCode: 401, message: 'Invalid JWT' }, 'upload');
    expect(authErr.code).toBe('SESSION_EXPIRED');
    expect(authErr.errorCategory).toBe('authentication');

    const storageRlsErr = mapStorageError(
      { statusCode: 403, message: 'new row violates row-level security policy' },
      'upload'
    );
    expect(storageRlsErr.code).toBe('PERMISSION_DENIED');
    expect(storageRlsErr.errorCategory).toBe('storage_policy');

    const ownershipErr = mapDatabaseError(
      { code: '42501', message: 'permission denied for table projects' },
      'verify ownership'
    );
    expect(ownershipErr.code).toBe('PERMISSION_DENIED');
    expect(ownershipErr.errorCategory).toBe('ownership');

    const uploadStorageSpy = vi.fn();
    const mismatchedClient = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              access_token: 'tok-other',
              user: { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' },
            },
          },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({
        select: () => ({
          eq: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: { id: PROJECT_ID, owner_id: OWNER_ID },
                error: null,
              }),
            }),
          }),
        }),
      }),
      storage: { from: vi.fn().mockReturnValue({ upload: uploadStorageSpy }) },
    };

    vi.spyOn(supabaseMod, 'getSupabaseClient').mockReturnValue(mismatchedClient as never);
    const file = new File(['int main(void) { return 0; }'], 'database-test.c', {
      type: 'text/plain',
    });

    await expect(
      engineeringFileService.uploadEngineeringFile({
        projectId: PROJECT_ID,
        ownerId: OWNER_ID,
        file,
      })
    ).rejects.toMatchObject({
      code: 'SESSION_EXPIRED',
      errorCategory: 'authentication',
    });
    expect(uploadStorageSpy).not.toHaveBeenCalled();
  });

  it('renders categorized upload diagnostic banner in EngineeringFilesPage when storage policy blocks upload', async () => {
    vi.spyOn(engineeringFileService, 'listProjectFiles').mockResolvedValue([]);
    vi.spyOn(engineeringFileService, 'uploadEngineeringFile').mockRejectedValueOnce(
      new AppServiceError(
        'PERMISSION_DENIED',
        'Supabase Storage RLS policy rejected this file operation.',
        'Bucket policy check rejected path in "semiconai-engineering-files".',
        { category: 'storage_policy', diagnosticCode: 'HTTP 403 / STORAGE_RLS' }
      )
    );

    mountRoute(`/projects/${PROJECT_ID}/files`);
    await waitFor(() => {
      expect(screen.getByText(/Secure Artifact Ingestion/i)).toBeInTheDocument();
    });

    const input = screen.getByLabelText(/Upload engineering files/i);
    const testC = new File(['int main(void) { return 0; }'], 'database-test.c', {
      type: 'text/plain',
    });
    fireEvent.change(input, { target: { files: [testC] } });

    await waitFor(() => {
      expect(screen.getByTestId('upload-diagnostic-banner')).toBeInTheDocument();
      expect(screen.getAllByText(/Storage Policy Error/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/HTTP 403 \/ STORAGE_RLS/i)).toBeInTheDocument();
    });
  });
});
