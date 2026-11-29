import { getSupabaseClient } from '@/lib/supabaseClient';
import { AppServiceError, mapDatabaseError } from '@/auth/authErrors';
import type { FirmwareFramework, Project, ProjectStatus } from '@/types/semiconai';

export const SUPPORTED_MCU_IDS = [
  'stm32f401re',
  'stm32f103c8',
  'stm32f407vg',
  'esp32-wroom-32',
  'rp2040',
  'atmega328p',
] as const;

export type SupportedMcuId = (typeof SUPPORTED_MCU_IDS)[number];

export interface SupabaseProjectRow {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  mcu_id: string;
  board_name: string;
  nominal_rail_v: '3.3V' | '5V' | 'Mixed (3.3V/5V)';
  framework: string;
  project_domain: string;
  status: ProjectStatus;
  workflow_step: number;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

export interface CreateProjectInput {
  name: string;
  description: string;
  mcuId: string;
  boardName: string;
  nominalRailV: '3.3V' | '5V' | 'Mixed (3.3V/5V)';
  framework: FirmwareFramework;
  projectDomain?: string;
  author?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id.trim());
}

export function formatProjectTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function mapRowToProject(row: SupabaseProjectRow, ownerEmail?: string): Project {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    description: row.description,
    mcuId: row.mcu_id,
    boardName: row.board_name,
    nominalRailV: row.nominal_rail_v,
    framework: row.framework as FirmwareFramework,
    projectDomain: row.project_domain || 'Embedded Firmware ↔ Hardware',
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastModified: formatProjectTimestamp(row.updated_at),
    archivedAt: row.archived_at,
    author: ownerEmail ?? 'Authenticated Engineer',
    workflowStep: row.workflow_step ?? 1,
    artifactCounts: { firmware: 0, schematics: 0, photos: 0, datasheets: 0, configs: 0 },
    isDemo: false,
  };
}

function requireDatabaseClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new AppServiceError(
      'UNCONFIGURED',
      'Project database is unavailable because Supabase configuration is missing.'
    );
  }
  return client;
}

export function validateCreateProjectInput(input: CreateProjectInput): void {
  if (!input.name || input.name.trim().length < 3) {
    throw new AppServiceError('VALIDATION_ERROR', 'Project name must be at least 3 characters.');
  }
  if (input.name.trim().length > 120) {
    throw new AppServiceError('VALIDATION_ERROR', 'Project name cannot exceed 120 characters.');
  }
  if (!input.description || input.description.trim().length < 10) {
    throw new AppServiceError(
      'VALIDATION_ERROR',
      'Engineering description must be at least 10 characters.'
    );
  }
  if (!SUPPORTED_MCU_IDS.includes(input.mcuId as SupportedMcuId)) {
    throw new AppServiceError(
      'VALIDATION_ERROR',
      'Selected MCU is not in the Phase 00–02 supported silicon catalog.'
    );
  }
}

export const projectService = {
  async listProjects(ownerId: string, ownerEmail?: string): Promise<Project[]> {
    const client = requireDatabaseClient();
    try {
      const { data, error } = await client
        .from('projects')
        .select('*')
        .eq('owner_id', ownerId)
        .order('updated_at', { ascending: false });

      if (error) throw mapDatabaseError(error, 'load your engineering projects');
      const rows = (data ?? []) as SupabaseProjectRow[];
      return rows.map((row) => mapRowToProject(row, ownerEmail));
    } catch (err) {
      throw mapDatabaseError(err, 'load your engineering projects');
    }
  },

  async getProjectById(projectId: string, ownerId: string, ownerEmail?: string): Promise<Project> {
    if (!isValidUuid(projectId)) {
      throw new AppServiceError('INVALID_ID', 'The requested project identifier is invalid.');
    }
    const client = requireDatabaseClient();
    try {
      const { data, error } = await client
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .eq('owner_id', ownerId)
        .maybeSingle();

      if (error) throw mapDatabaseError(error, 'load project details');
      if (!data) {
        throw new AppServiceError(
          'NOT_FOUND',
          'Project not found or you do not have permission to access it.'
        );
      }
      return mapRowToProject(data as SupabaseProjectRow, ownerEmail);
    } catch (err) {
      throw mapDatabaseError(err, 'load project details');
    }
  },

  async createProject(
    ownerId: string,
    input: CreateProjectInput,
    ownerEmail?: string
  ): Promise<Project> {
    validateCreateProjectInput(input);
    const client = requireDatabaseClient();
    try {
      const { data, error } = await client
        .from('projects')
        .insert({
          owner_id: ownerId,
          name: input.name.trim(),
          description: input.description.trim(),
          mcu_id: input.mcuId,
          board_name: input.boardName.trim() || 'Custom Prototype Carrier v1.0',
          nominal_rail_v: input.nominalRailV,
          framework: input.framework,
          project_domain: input.projectDomain?.trim() || 'Embedded Firmware ↔ Hardware',
          status: 'DRAFT_SETUP',
          workflow_step: 1,
        })
        .select('*')
        .single();

      if (error) throw mapDatabaseError(error, 'create the project');
      if (!data) {
        throw new AppServiceError('UNKNOWN', 'Project insert completed without returning a record.');
      }
      return mapRowToProject(data as SupabaseProjectRow, ownerEmail);
    } catch (err) {
      throw mapDatabaseError(err, 'create the project');
    }
  },

  async renameProject(
    projectId: string,
    ownerId: string,
    newName: string,
    newDescription?: string,
    ownerEmail?: string
  ): Promise<Project> {
    if (!isValidUuid(projectId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid project identifier.');
    }
    if (!newName || newName.trim().length < 3) {
      throw new AppServiceError('VALIDATION_ERROR', 'Project name must be at least 3 characters.');
    }
    const client = requireDatabaseClient();
    const updates: Record<string, string> = { name: newName.trim() };
    if (typeof newDescription === 'string' && newDescription.trim().length >= 10) {
      updates.description = newDescription.trim();
    }

    try {
      const { data, error } = await client
        .from('projects')
        .update(updates)
        .eq('id', projectId)
        .eq('owner_id', ownerId)
        .select('*')
        .single();

      if (error) throw mapDatabaseError(error, 'rename the project');
      return mapRowToProject(data as SupabaseProjectRow, ownerEmail);
    } catch (err) {
      throw mapDatabaseError(err, 'rename the project');
    }
  },

  async archiveProject(
    projectId: string,
    ownerId: string,
    ownerEmail?: string
  ): Promise<Project> {
    if (!isValidUuid(projectId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid project identifier.');
    }
    const client = requireDatabaseClient();
    try {
      const { data, error } = await client
        .from('projects')
        .update({
          status: 'ARCHIVED',
          archived_at: new Date().toISOString(),
        })
        .eq('id', projectId)
        .eq('owner_id', ownerId)
        .select('*')
        .single();

      if (error) throw mapDatabaseError(error, 'archive the project');
      return mapRowToProject(data as SupabaseProjectRow, ownerEmail);
    } catch (err) {
      throw mapDatabaseError(err, 'archive the project');
    }
  },

  async restoreProject(
    projectId: string,
    ownerId: string,
    ownerEmail?: string
  ): Promise<Project> {
    if (!isValidUuid(projectId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid project identifier.');
    }
    const client = requireDatabaseClient();
    try {
      const { data, error } = await client
        .from('projects')
        .update({
          status: 'DRAFT_SETUP',
          archived_at: null,
        })
        .eq('id', projectId)
        .eq('owner_id', ownerId)
        .select('*')
        .single();

      if (error) throw mapDatabaseError(error, 'restore the archived project');
      return mapRowToProject(data as SupabaseProjectRow, ownerEmail);
    } catch (err) {
      throw mapDatabaseError(err, 'restore the archived project');
    }
  },

  async deleteProject(projectId: string, ownerId: string): Promise<void> {
    if (!isValidUuid(projectId)) {
      throw new AppServiceError('INVALID_ID', 'Invalid project identifier.');
    }
    const client = requireDatabaseClient();
    try {
      // Remove associated private storage objects before project delete triggers cascade
      const { data: filesData } = await client
        .from('engineering_files')
        .select('storage_path')
        .eq('project_id', projectId)
        .eq('owner_id', ownerId);

      const storagePaths = ((filesData ?? []) as { storage_path: string }[])
        .map((r) => r.storage_path)
        .filter(Boolean);

      if (storagePaths.length > 0) {
        await client.storage.from('semiconai-engineering-files').remove(storagePaths);
      }

      const { data, error } = await client
        .from('projects')
        .delete()
        .eq('id', projectId)
        .eq('owner_id', ownerId)
        .select('id')
        .maybeSingle();

      if (error) throw mapDatabaseError(error, 'delete the project');
      if (!data) {
        throw new AppServiceError(
          'NOT_FOUND',
          'Project not found or you do not have permission to delete it.'
        );
      }
    } catch (err) {
      throw mapDatabaseError(err, 'delete the project');
    }
  },
};
