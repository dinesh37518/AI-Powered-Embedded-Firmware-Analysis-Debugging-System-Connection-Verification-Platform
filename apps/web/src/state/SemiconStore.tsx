import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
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
  DEMO_PROJECTS,
  DEMO_SCHEMATICS,
  DEMO_VERIFICATION_HISTORY,
} from '@/data/demoData';
import { APPROVED_MCU_PROFILES } from '@/data/mcuProfiles';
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
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;

  projects: Project[];
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;
  activeProject: Project;
  mcuProfiles: MCUProfile[];
  activeMcu: MCUProfile;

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

  createProject: (
    input: Omit<Project, 'id' | 'lastModified' | 'status' | 'workflowStep' | 'artifactCounts' | 'isDemo'>
  ) => Project;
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

const SemiconStoreContext = createContext<SemiconStoreContextValue | null>(null);

export const SemiconProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemePreference>('navy');
  const [editorFontSize, setEditorFontSize] = useState<number>(13);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [assistantOpen, setAssistantOpen] = useState<boolean>(true);
  const [commandOpen, setCommandOpen] = useState<boolean>(false);

  const [projects, setProjects] = useState<Project[]>(DEMO_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(DEMO_PROJECTS[0].id);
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
      timestamp: 'Demo Session',
      isDemoResponse: true,
      content:
        'SemiconAI Assistant (Phase 01 Demo Mode) ready. Gemini backend integration connects in later phases. In the active demo project, FND-001 shows a verified mismatch between USART1 (PA9/PA10) in firmware and CP2102 schematic wiring on PA2/PA3.',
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

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const activeMcu = useMemo(
    () => APPROVED_MCU_PROFILES.find((m) => m.id === activeProject.mcuId) ?? APPROVED_MCU_PROFILES[0],
    [activeProject.mcuId]
  );

  const createProject = useCallback(
    (
      input: Omit<Project, 'id' | 'lastModified' | 'status' | 'workflowStep' | 'artifactCounts' | 'isDemo'>
    ): Project => {
      const newProj: Project = {
        ...input,
        id: `proj-${Date.now().toString(36)}`,
        status: 'DRAFT_SETUP',
        workflowStep: 2,
        lastModified: 'Just now (Local Session)',
        artifactCounts: { firmware: 0, schematics: 0, photos: 0, datasheets: 0, configs: 0 },
        isDemo: true,
      };
      setProjects((prev) => [newProj, ...prev]);
      setActiveProjectId(newProj.id);
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          projectId: newProj.id,
          projectName: newProj.name,
          timestamp: 'Just now',
          actor: input.author || 'Engineer',
          summary: `Created Phase 01 local project targeting ${newProj.mcuId.toUpperCase()}.`,
          category: 'SYSTEM',
        },
        ...prev,
      ]);
      addToast({
        title: 'Project Created (Local Session)',
        description: `${newProj.name} initialized. Upload engineering files in Stage 2.`,
        variant: 'success',
      });
      return newProj;
    },
    [addToast]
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
        description: 'Phase 01 demonstration only — original firmware files remain untouched.',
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
      let replyText =
        `[Phase 01 Demo Assistant — Context: ${activeProject.name} | Screen: ${activeScreen}] ` +
        'Live Google Gemini reasoning connects via FastAPI in later phases. Based on demonstration evidence for this project, FND-001 (VERIFIED) and FND-002 (VERIFIED) are firmware-hardware mismatches, while FND-004 remains UNKNOWN because physical continuity and voltage ripple cannot be measured in software.';

      if (lower.includes('uart') || lower.includes('pa9') || lower.includes('tx')) {
        replyText =
          '[Demo Response] FND-001 links Core/Src/usart_telemetry.c:24 (USART1 on PA9/PA10) against sensor_hub_revB.kicad_sch net USB_UART_TX, which connects CP2102 TXD to PA9 and PA2. Either align firmware to USART2 (PA2/PA3) and fix TX↔RX crossover, or update the schematic netlist.';
      } else if (lower.includes('i2c') || lower.includes('pull') || lower.includes('bme280')) {
        replyText =
          '[Demo Response] FND-002 flags two issues on I2C1 (PB6/PB7): __HAL_RCC_I2C1_CLK_ENABLE() is missing in HAL_I2C_MspInit, and the schematic omits external 2.2kΩ–4.7kΩ pull-ups required for 400 kHz Fast Mode (see Clarification CLR-002).';
      } else if (lower.includes('voltage') || lower.includes('continuity') || lower.includes('multimeter')) {
        replyText =
          '[Demo Response — Software-Only Boundary] SemiconAI never claims to measure physical voltage, current, continuity, or solder joint integrity. Those checks remain UNKNOWN until verified on a physical bench.';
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
    [activeProject.name]
  );

  const resetDemoState = useCallback(() => {
    setProjects(DEMO_PROJECTS);
    setActiveProjectId(DEMO_PROJECTS[0].id);
    setConnections(DEMO_CONNECTIONS);
    setClarifications(DEMO_CLARIFICATIONS);
    setCorrections(DEMO_CORRECTIONS);
    setHardwareImages(DEMO_HARDWARE_IMAGES);
    setActivities(DEMO_ACTIVITIES);
    setStagedUploads({});
    addToast({
      title: 'Demonstration State Reset',
      description: 'Restored initial Phase 01 SemiconAI demo dataset.',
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
    commandOpen,
    setCommandOpen,
    projects,
    activeProjectId,
    setActiveProjectId,
    activeProject,
    mcuProfiles: APPROVED_MCU_PROFILES,
    activeMcu,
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
    createProject,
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
