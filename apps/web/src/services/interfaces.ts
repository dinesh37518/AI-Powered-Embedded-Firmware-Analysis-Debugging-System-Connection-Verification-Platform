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
  service: 'FastAPI Orchestrator' | 'Supabase Persistence' | 'Google Gemini Adapter' | 'Clang Sandbox Worker';
  configured: boolean;
  phaseTarget: string;
  notes: string;
}

export interface ProjectRepositoryPort {
  listProjects(): Promise<Project[]>;
  getProjectById(id: string): Promise<Project | null>;
  createProject(project: Omit<Project, 'id' | 'lastModified'>): Promise<Project>;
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

/**
 * Contract for future FastAPI -> Google Gemini grounded assistant endpoint.
 * API keys MUST remain server-side only; frontend communicates via backend route.
 */
export interface AiAssistantServicePort {
  readonly isLiveConnected: boolean;
  askContextualQuestion(params: {
    projectId: string;
    activeScreen: string;
    prompt: string;
    referencedEvidenceIds: string[];
  }): Promise<AssistantMessage>;
}

export const PHASE_01_INTEGRATION_STATUS: BackendIntegrationStatus[] = [
  {
    service: 'FastAPI Orchestrator',
    configured: false,
    phaseTarget: 'Phase 02–04',
    notes: 'Interface contracts defined; Phase 01 runs local demonstration repositories only.',
  },
  {
    service: 'Supabase Persistence',
    configured: false,
    phaseTarget: 'Phase 02–03',
    notes: 'Public env placeholders prepared in .env.example; service_role keys stay server-side.',
  },
  {
    service: 'Google Gemini Adapter',
    configured: false,
    phaseTarget: 'Phase 07–11',
    notes: 'Grounded adapter interface ready; Phase 01 Assistant uses local demo responses.',
  },
  {
    service: 'Clang Sandbox Worker',
    configured: false,
    phaseTarget: 'Phase 04',
    notes: 'No static analysis or compilation claims are made on uploaded files in Phase 01.',
  },
];
