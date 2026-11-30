import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_ACTIVITIES,
  DEMO_CLARIFICATIONS,
  DEMO_CONNECTIONS,
  DEMO_CORRECTIONS,
  DEMO_EVIDENCE_EDGES,
  DEMO_EVIDENCE_NODES,
  DEMO_FINDINGS,
  DEMO_FIRMWARE_ARTIFACTS,
  DEMO_HARDWARE_IMAGES,
  DEMO_SCHEMATICS,
  DEMO_VERIFICATION_HISTORY,
} from '@/data/demoData';
import { APPROVED_MCU_PROFILES } from '@/data/mcuProfiles';
import { useAuth } from '@/auth/useAuth';
import { AppServiceError, mapDatabaseError } from '@/auth/authErrors';
import { projectService, type CreateProjectInput } from '@/services/projectService';
import { engineeringFileService } from '@/services/engineeringFileService';
import type {
  ActivityEvent,
  ArtifactCategory,
  AssistantMessage,
  ClarificationQuestion,
  ConnectionMapping,
  CorrectionProposal,
  EngineeringFinding,
  EvidenceNode,
  EvidenceRelationship,
  FirmwareArtifact,
  HardwareImage,
  MCUProfile,
  Project,
  SchematicArtifact,
  StagedUploadFile,
  VerificationResult,
} from '@/types/semiconai';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

export type ThemePreference = 'navy' | 'obsidian';

interface SemiconStoreContextValue {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  editorFontSize: number;
  setEditorFontSize: (size: number) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (v: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (v: boolean) => void;
  assistantWidth: number;
  setAssistantWidth: (w: number) => void;
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;

  projects: Project[];
  projectsLoading: boolean;
  projectsError: string | null;
  refreshProjects: () => Promise<void>;
  fileCountsByProject: Record<string, number>;
  refreshFileCounts: () => Promise<void>;
  setProjectFileCount: (projectId: string, count: number) => void;
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  activeProject: Project | null;
  mcuProfiles: MCUProfile[];
  activeMcu: MCUProfile;

  createProject: (input: CreateProjectInput) => Promise<Project>;
  renameProject: (projectId: string, newName: string, newDescription?: string) => Promise<Project>;
  archiveProject: (projectId: string) => Promise<Project>;
  restoreProject: (projectId: string) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;

  firmwareArtifacts: FirmwareArtifact[];
  schematics: SchematicArtifact[];
  hardwareImages: HardwareImage[];
  connections: ConnectionMapping[];
  findings: EngineeringFinding[];
  evidenceNodes: EvidenceNode[];
  evidenceEdges: EvidenceRelationship[];
  clarifications: ClarificationQuestion[];
  corrections: CorrectionProposal[];
  verificationHistory: VerificationResult[];
  activities: ActivityEvent[];
  stagedUploads: Record<string, StagedUploadFile[]>;

  addStagedFile: (projectId: string, file: StagedUploadFile) => void;
  removeStagedFile: (projectId: string, fileId: string) => void;
  addConnection: (conn: Omit<ConnectionMapping, 'id'>) => void;
  deleteConnection: (id: string) => void;
  answerClarification: (id: string, selectedAnswer: string, userNotes: string, markUnknown: boolean) => void;
  reviewCorrection: (id: string, status: 'APPROVED_DEMO' | 'REJECTED') => void;
  addCustomHardwareImage: (projectId: string, fileName: string, dataUrl: string, resolution: string) => void;

  assistantMessages: AssistantMessage[];
  sendAssistantPrompt: (prompt: string, activeScreen: string) => void;

  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoState: () => void;
}

const SemiconStoreContext: React.Context<SemiconStoreContextValue | null> =
  (import.meta.hot?.data?.semiconStoreContext as
    | React.Context<SemiconStoreContextValue | null>
    | undefined) ?? createContext<SemiconStoreContextValue | null>(null);

if (import.meta.hot?.data) {
  import.meta.hot.data.semiconStoreContext = SemiconStoreContext;
}

export const SemiconProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isConfigured } = useAuth();

  const [theme, setThemeState] = useState<ThemePreference>('navy');
  const [editorFontSize, setEditorFontSize] = useState<number>(13);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [assistantOpen, setAssistantOpen] = useState<boolean>(() => {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITEST) return true;
    if (typeof window !== 'undefined') return window.innerWidth >= 1360;
    return true;
  });
  const [assistantWidth, setAssistantWidthState] = useState<number>(320);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  const setAssistantWidth = useCallback((w: number) => {
    const clamped = Math.max(280, Math.min(460, Math.round(w)));
    setAssistantWidthState(clamped);
  }, []);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState<boolean>(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [fileCountsByProject, setFileCountsByProject] = useState<Record<string, number>>({});
  const [activeProjectId, setActiveProjectId] = useState<string>('');

  const [connections, setConnections] = useState<ConnectionMapping[]>(DEMO_CONNECTIONS);
  const [clarifications, setClarifications] = useState<ClarificationQuestion[]>(DEMO_CLARIFICATIONS);
  const [corrections, setCorrections] = useState<CorrectionProposal[]>(DEMO_CORRECTIONS);
  const [hardwareImages, setHardwareImages] = useState<HardwareImage[]>(DEMO_HARDWARE_IMAGES);
  const [activities, setActivities] = useState<ActivityEvent[]>(DEMO_ACTIVITIES);
  const [stagedUploads, setStagedUploads] = useState<Record<string, StagedUploadFile[]>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      id: 'msg-init-1',
      role: 'assistant',
      timestamp: 'Demo Mode',
      isDemoResponse: true,
      content:
        'SemiconAI Assistant (Demo Mode) ready. Gemini backend integration connects in later phases. Real project identity comes from your authenticated Supabase workspace while engineering diagnostics below illustrate the Phase 01 Evidence Graph model.',
      evidenceRefs: [
        { id: 'ev-fw-uart', label: 'usart_telemetry.c:24', targetRoute: '/workspace/firmware' },
        { id: 'ev-net-uart', label: 'Net: USB_UART_TX', targetRoute: '/workspace/schematics' },
        { id: 'ev-fnd-1', label: 'Evidence Graph FND-001', targetRoute: '/workspace/evidence-graph' },
      ],
    },
  ]);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const refreshFileCounts = useCallback(async () => {
    if (!user || !isConfigured) {
      setFileCountsByProject({});
      return;
    }
    const counts = await engineeringFileService.listFileCountsByProject(user.id);
    setFileCountsByProject(counts);
  }, [user, isConfigured]);

  const setProjectFileCount = useCallback((projectId: string, count: number) => {
    setFileCountsByProject((prev) => ({ ...prev, [projectId]: Math.max(0, count) }));
  }, []);

  const refreshProjects = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setFileCountsByProject({});
      setActiveProjectId('');
      setProjectsError(null);
      setProjectsLoading(false);
      return;
    }

    if (!isConfigured) {
      setProjects([]);
      setFileCountsByProject({});
      setProjectsError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.');
      setProjectsLoading(false);
      return;
    }

    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const list = await projectService.listProjects(user.id, user.email ?? undefined);
      setProjects(list);
      setActiveProjectId((curr) => {
        if (curr && list.some((p) => p.id === curr)) return curr;
        return (list.find((p) => !p.archivedAt) ?? list[0])?.id ?? '';
      });
      void engineeringFileService.listFileCountsByProject(user.id).then((counts) => {
        setFileCountsByProject(counts);
      });
    } catch (err) {
      const mapped = err instanceof AppServiceError ? err : mapDatabaseError(err, 'load projects');
      setProjectsError(mapped.userMessage);
    } finally {
      setProjectsLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      setActiveProjectId('');
      setProjectsError(null);
      setProjectsLoading(false);
      return;
    }
    void refreshProjects();
  }, [user, refreshProjects]);

  const activeProject = useMemo(
    () =>
      projects.find((p) => p.id === activeProjectId) ??
      projects.find((p) => !p.archivedAt) ??
      projects[0] ??
      null,
    [projects, activeProjectId]
  );

  const activeMcu = useMemo(() => {
    const mcuId = activeProject?.mcuId ?? 'stm32f401re';
    return APPROVED_MCU_PROFILES.find((m) => m.id === mcuId) ?? APPROVED_MCU_PROFILES[0];
  }, [activeProject?.mcuId]);

  const createProject = useCallback(
    async (input: CreateProjectInput): Promise<Project> => {
      if (!user) {
        throw new AppServiceError('PERMISSION_DENIED', 'Sign in to create an engineering project.');
      }
      const created = await projectService.createProject(user.id, input, user.email ?? undefined);
      setProjects((prev) => [created, ...prev]);
      setActiveProjectId(created.id);
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          projectId: created.id,
          projectName: created.name,
          timestamp: 'Just now',
          actor: user.email ?? 'Engineer',
          summary: `Created Supabase project targeting ${created.mcuId.toUpperCase()}.`,
          category: 'SYSTEM',
        },
        ...prev,
      ]);
      addToast({
        title: 'Engineering Project Created',
        description: `${created.name} saved to your Supabase workspace.`,
        variant: 'success',
      });
      return created;
    },
    [user, addToast]
  );

  const renameProject = useCallback(
    async (projectId: string, newName: string, newDescription?: string): Promise<Project> => {
      if (!user) {
        throw new AppServiceError('PERMISSION_DENIED', 'Sign in to update this project.');
      }
      const updated = await projectService.renameProject(
        projectId,
        user.id,
        newName,
        newDescription,
        user.email ?? undefined
      );
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      addToast({
        title: 'Project Updated',
        description: `Renamed project to "${updated.name}".`,
        variant: 'success',
      });
      return updated;
    },
    [user, addToast]
  );

  const archiveProject = useCallback(
    async (projectId: string): Promise<Project> => {
      if (!user) {
        throw new AppServiceError('PERMISSION_DENIED', 'Sign in to archive this project.');
      }
      const archived = await projectService.archiveProject(projectId, user.id, user.email ?? undefined);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? archived : p)));
      addToast({
        title: 'Project Archived',
        description: `${archived.name} moved to archived projects.`,
        variant: 'info',
      });
      return archived;
    },
    [user, addToast]
  );

  const restoreProject = useCallback(
    async (projectId: string): Promise<Project> => {
      if (!user) {
        throw new AppServiceError('PERMISSION_DENIED', 'Sign in to restore this project.');
      }
      const restored = await projectService.restoreProject(projectId, user.id, user.email ?? undefined);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? restored : p)));
      addToast({
        title: 'Project Restored',
        description: `${restored.name} is active again.`,
        variant: 'success',
      });
      return restored;
    },
    [user, addToast]
  );

  const deleteProject = useCallback(
    async (projectId: string): Promise<void> => {
      if (!user) {
        throw new AppServiceError('PERMISSION_DENIED', 'Sign in to delete this project.');
      }
      await projectService.deleteProject(projectId, user.id);
      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== projectId);
        if (activeProjectId === projectId) {
          setActiveProjectId((next.find((p) => !p.archivedAt) ?? next[0])?.id ?? '');
        }
        return next;
      });
      addToast({
        title: 'Project Permanently Deleted',
        description: 'Project record removed from Supabase.',
        variant: 'warning',
      });
    },
    [user, activeProjectId, addToast]
  );

  const addStagedFile = useCallback((projectId: string, file: StagedUploadFile) => {
    setStagedUploads((prev) => {
      const existing = prev[projectId] ?? [];
      return { ...prev, [projectId]: [...existing, file] };
    });
    if (file.status === 'VALIDATED_LOCAL') {
      const catKeyMap: Record<ArtifactCategory, keyof Project['artifactCounts']> = {
        firmware: 'firmware',
        schematic: 'schematics',
        photo: 'photos',
        datasheet: 'datasheets',
        config: 'configs',
      };
      const key = catKeyMap[file.category];
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                lastModified: 'Just now',
                artifactCounts: { ...p.artifactCounts, [key]: p.artifactCounts[key] + 1 },
              }
            : p
        )
      );
    }
  }, []);

  const removeStagedFile = useCallback((projectId: string, fileId: string) => {
    setStagedUploads((prev) => ({
      ...prev,
      [projectId]: (prev[projectId] ?? []).filter((f) => f.id !== fileId),
    }));
  }, []);

  const addConnection = useCallback(
    (conn: Omit<ConnectionMapping, 'id'>) => {
      const created: ConnectionMapping = { ...conn, id: `conn-${Date.now()}` };
      setConnections((prev) => [created, ...prev]);
      addToast({
        title: 'Manual Connection Added (Demo)',
        description: `${conn.mcuPin} -> ${conn.externalComponent}.${conn.externalPin} (${conn.netName})`,
        variant: 'info',
      });
    },
    [addToast]
  );

  const deleteConnection = useCallback((id: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const answerClarification = useCallback(
    (id: string, selectedAnswer: string, userNotes: string, markUnknown: boolean) => {
      setClarifications((prev) =>
        prev.map((q) =>
          q.id === id
            ? {
                ...q,
                status: markUnknown ? 'MARKED_UNKNOWN' : 'USER_CONFIRMED',
                selectedAnswer,
                userNotes,
                answeredAt: 'Just now (Demo)',
              }
            : q
        )
      );
      addToast({
        title: markUnknown ? 'Marked Unknown (Needs Bench Check)' : 'Clarification Confirmed (Demo)',
        description: `Recorded local response for ${id}. Live revalidation connects in Phase 12.`,
        variant: markUnknown ? 'warning' : 'success',
      });
    },
    [addToast]
  );

  const reviewCorrection = useCallback(
    (id: string, status: 'APPROVED_DEMO' | 'REJECTED') => {
      setCorrections((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                approvalStatus: status,
                reviewedAt: 'Just now (Demo)',
              }
            : c
        )
      );
      addToast({
        title: status === 'APPROVED_DEMO' ? 'Demo Patch Marked Approved' : 'Demo Patch Rejected',
        description: 'Demonstration only — original firmware files remain untouched.',
        variant: status === 'APPROVED_DEMO' ? 'success' : 'info',
      });
    },
    [addToast]
  );

  const addCustomHardwareImage = useCallback(
    (projectId: string, fileName: string, dataUrl: string, resolution: string) => {
      const newImg: HardwareImage = {
        id: `img-${Date.now()}`,
        projectId,
        fileName,
        uploadedAt: 'Just now (Local Preview)',
        resolution,
        previewDataUrl: dataUrl,
        isDemo: true,
        disclaimer:
          'Photographs cannot establish hidden PCB traces, internal breaks, or measure physical voltage, current, or continuity. Automated visual analysis runs in Phase 08.',
        annotations: [
          {
            id: `vis-local-${Date.now()}`,
            label: 'Local Photo Uploaded (Pending Phase 08 CV/VLM)',
            componentName: 'Uninspected Board Image',
            xPct: 20,
            yPct: 20,
            wPct: 60,
            hPct: 55,
            state: 'UNKNOWN',
            observationText: 'Client preview only. No automated wire or pin detection has executed.',
          },
        ],
      };
      setHardwareImages((prev) => [newImg, ...prev]);
      addToast({
        title: 'Board Image Staged for Inspection',
        description: `${fileName} loaded locally. Automated VLM inspection connects in Phase 08.`,
        variant: 'info',
      });
    },
    [addToast]
  );

  const sendAssistantPrompt = useCallback(
    (prompt: string, activeScreen: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      const userMsg: AssistantMessage = {
        id: `msg-u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: 'Just now',
        isDemoResponse: true,
      };

      const lower = trimmed.toLowerCase();
      const projLabel = activeProject?.name ?? 'No Active Project Selected';
      let replyText =
        `[Demo Assistant — Context: ${projLabel} | Screen: ${activeScreen}] ` +
        'Live Google Gemini reasoning connects via FastAPI in later phases. Illustrative demo fixtures highlight FND-001 (VERIFIED) and FND-002 (VERIFIED), while physical continuity and voltage ripple stay UNKNOWN.';

      if (lower.includes('uart') || lower.includes('pa9') || lower.includes('tx')) {
        replyText =
          '[Demo Response] FND-001 links Core/Src/usart_telemetry.c:24 (USART1 on PA9/PA10) against sensor_hub_revB.kicad_sch net USB_UART_TX, which connects CP2102 TXD to PA9 and PA2.';
      } else if (lower.includes('i2c') || lower.includes('pull') || lower.includes('bme280')) {
        replyText =
          '[Demo Response] FND-002 flags missing __HAL_RCC_I2C1_CLK_ENABLE() in HAL_I2C_MspInit and missing external 2.2kΩ–4.7kΩ pull-ups for 400 kHz Fast Mode.';
      } else if (lower.includes('voltage') || lower.includes('continuity') || lower.includes('multimeter')) {
        replyText =
          '[Demo Response — Software-Only Boundary] SemiconAI never claims to measure physical voltage, current, continuity, or solder joint integrity.';
      }

      const botMsg: AssistantMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: 'assistant',
        content: replyText,
        timestamp: 'Just now',
        isDemoResponse: true,
        evidenceRefs: [
          { id: 'ev-fnd-1', label: 'FND-001 Evidence', targetRoute: '/workspace/evidence-graph' },
          { id: 'ev-fw-i2c', label: 'bme280_i2c.c:18', targetRoute: '/workspace/firmware' },
        ],
      };

      setAssistantMessages((prev) => [...prev, userMsg, botMsg]);
    },
    [activeProject?.name]
  );

  const resetDemoState = useCallback(() => {
    setConnections(DEMO_CONNECTIONS);
    setClarifications(DEMO_CLARIFICATIONS);
    setCorrections(DEMO_CORRECTIONS);
    setHardwareImages(DEMO_HARDWARE_IMAGES);
    setActivities(DEMO_ACTIVITIES);
    setStagedUploads({});
    addToast({
      title: 'Demonstration Fixtures Reset',
      description: 'Restored local Phase 01 illustrative engineering fixtures (Supabase projects untouched).',
      variant: 'info',
    });
  }, [addToast]);

  const value: SemiconStoreContextValue = {
    theme,
    setTheme,
    editorFontSize,
    setEditorFontSize,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    assistantOpen,
    setAssistantOpen,
    assistantWidth,
    setAssistantWidth,
    commandOpen,
    setCommandOpen,
    projects,
    projectsLoading,
    projectsError,
    refreshProjects,
    fileCountsByProject,
    refreshFileCounts,
    setProjectFileCount,
    activeProjectId,
    setActiveProjectId,
    activeProject,
    mcuProfiles: APPROVED_MCU_PROFILES,
    activeMcu,
    createProject,
    renameProject,
    archiveProject,
    restoreProject,
    deleteProject,
    firmwareArtifacts: DEMO_FIRMWARE_ARTIFACTS,
    schematics: DEMO_SCHEMATICS,
    hardwareImages,
    connections,
    findings: DEMO_FINDINGS,
    evidenceNodes: DEMO_EVIDENCE_NODES,
    evidenceEdges: DEMO_EVIDENCE_EDGES,
    clarifications,
    corrections,
    verificationHistory: DEMO_VERIFICATION_HISTORY,
    activities,
    stagedUploads,
    addStagedFile,
    removeStagedFile,
    addConnection,
    deleteConnection,
    answerClarification,
    reviewCorrection,
    addCustomHardwareImage,
    assistantMessages,
    sendAssistantPrompt,
    toasts,
    addToast,
    dismissToast,
    resetDemoState,
  };

  return <SemiconStoreContext.Provider value={value}>{children}</SemiconStoreContext.Provider>;
};

export function useSemiconStore(): SemiconStoreContextValue {
  const ctx = useContext(SemiconStoreContext);
  if (!ctx) throw new Error('useSemiconStore must be used inside SemiconProvider');
  return ctx;
}
