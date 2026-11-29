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
        ? 'Connected via public URL + publishable/anon key; private project ownership enforced via PostgreSQL RLS.'
        : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_*) in .env.local to connect live Supabase Auth and project storage.',
    },
    {
      service: 'FastAPI Orchestrator',
      configured: false,
      phaseTarget: 'Phase 04–09',
      notes: 'Backend orchestration API endpoints connect in later phases.',
    },
    {
      service: 'Google Gemini Adapter',
      configured: false,
      phaseTarget: 'Phase 07–11',
      notes: 'Grounded adapter interface ready; Assistant uses Phase 01 local demo responses (keys stay server-side).',
    },
    {
      service: 'Clang Sandbox Worker',
      configured: false,
      phaseTarget: 'Phase 04',
      notes: 'Isolated static firmware analysis worker is not connected yet.',
    },
  ];
}
