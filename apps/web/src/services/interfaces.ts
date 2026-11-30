import type {
  AssistantMessage,
  ClarificationQuestion,
  CorrectionProposal,
  EngineeringFinding,
  EvidenceNode,
  EvidenceRelationship,
  MCUProfile,
  Project,
  VerificationResult,
} from '@/types/semiconai';

export interface BackendIntegrationStatus {
  service:
    | 'Supabase Auth & RLS Projects'
    | 'FastAPI Orchestrator'
    | 'Google Gemini Adapter'
    | 'Clang Sandbox Worker';
  configured: boolean;
  phaseTarget: string;
  notes: string;
}

export interface ProjectRepositoryPort {
  listProjects(ownerId: string): Promise<Project[]>;
  getProjectById(projectId: string, ownerId: string): Promise<Project>;
  createProject(
    ownerId: string,
    input: {
      name: string;
      description: string;
      mcuId: string;
      boardName: string;
      nominalRailV: '3.3V' | '5V' | 'Mixed (3.3V/5V)';
      framework: Project['framework'];
      projectDomain?: string;
    }
  ): Promise<Project>;
}

export interface McuCatalogPort {
  listMcuProfiles(): Promise<MCUProfile[]>;
  getMcuProfile(id: string): Promise<MCUProfile | null>;
}

export interface EvidenceVerificationPort {
  getFindings(projectId: string): Promise<EngineeringFinding[]>;
  getEvidenceGraph(projectId: string): Promise<{
    nodes: EvidenceNode[];
    relationships: EvidenceRelationship[];
  }>;
  getClarifications(projectId: string): Promise<ClarificationQuestion[]>;
  getCorrections(projectId: string): Promise<CorrectionProposal[]>;
  getVerificationHistory(projectId: string): Promise<VerificationResult[]>;
}

export interface AiAssistantServicePort {
  readonly isLiveConnected: boolean;
  askContextualQuestion(params: {
    projectId: string;
    activeScreen: string;
    prompt: string;
    referencedEvidenceIds: string[];
  }): Promise<AssistantMessage>;
}

export function getIntegrationStatuses(supabaseConfigured: boolean): BackendIntegrationStatus[] {
  return [
    {
      service: 'Supabase Auth & RLS Projects',
      configured: supabaseConfigured,
      phaseTarget: 'Phase 02 (Active Architecture)',
      notes: supabaseConfigured
        ? 'Connected via public URL + publishable/anon key; private project & file ownership enforced via PostgreSQL + Storage RLS.'
        : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the root .env file to connect live Supabase Auth, Projects, and File Storage.',
    },
    {
      service: 'FastAPI Orchestrator',
      configured: true,
      phaseTarget: 'Phase 04 (Active MCU Intelligence API + Supabase Catalog)',
      notes: 'Exposes /api/v1/mcu/* device profiles, package pinouts, 12-rule validation, multi-MCU comparison, and PDF/text candidate extraction (paired with Supabase RLS catalog).',
    },
    {
      service: 'Google Gemini Adapter',
      configured: false,
      phaseTarget: 'Phase 04 Optional Server Fallback / Phase 07–11',
      notes: 'Keys remain strictly backend-only in .env (never in Vite bundle); optional candidate extractor always preserves UNVERIFIED status.',
    },
    {
      service: 'Clang Sandbox Worker',
      configured: false,
      phaseTarget: 'Phase 04',
      notes: 'Isolated static firmware analysis worker is not connected yet.',
    },
  ];
}
