export type EpistemicState =
  | 'VERIFIED'
  | 'SUSPECTED'
  | 'USER_CONFIRMED'
  | 'UNKNOWN';

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type ProjectStatus =
  | 'READY_FOR_REVIEW'
  | 'NEEDS_CLARIFICATION'
  | 'ISSUES_DETECTED'
  | 'DRAFT_SETUP'
  | 'ARCHIVED';

export type ArtifactCategory =
  | 'firmware'
  | 'schematic'
  | 'photo'
  | 'datasheet'
  | 'config';

export type FirmwareFramework =
  | 'STM32 HAL / Cube'
  | 'Bare-Metal CMSIS'
  | 'ESP-IDF'
  | 'Pico SDK'
  | 'Arduino C++';

export interface MCUPinSpec {
  pinName: string;
  packagePin: string;
  defaultState: string;
  alternateFunctions: string[];
  fiveVoltTolerant: boolean;
  adcChannel?: string;
  maxCurrentMa?: number;
  notes?: string;
}

export interface MCUPeripheralSummary {
  name: string;
  count: string;
  notes: string;
}

export interface MCUProfile {
  id: string;
  partNumber: string;
  family: string;
  manufacturer: string;
  architecture: string;
  packageType: string;
  pinCount: number;
  coreClockMhz: number;
  nominalVoltageV: string;
  flashKb: number;
  ramKb: number;
  completenessStatus: 'CORE_SUBSET' | 'COMPLETE_PROFILE';
  completenessNote: string;
  peripherals: MCUPeripheralSummary[];
  verifiedPins: MCUPinSpec[];
  datasheetRef: string;
  strappingPins: string[];
}

export interface FirmwareArtifact {
  id: string;
  projectId: string;
  fileName: string;
  path: string;
  language: 'c' | 'cpp' | 'header' | 'config';
  sizeBytes: number;
  sha256Preview: string;
  uploadedAt: string;
  status: 'STAGED_DEMO' | 'PARSED_DEMO';
  content: string;
  isDemo: boolean;
}

export interface SchematicComponent {
  designator: string;
  partName: string;
  value?: string;
  nominalRailV: string;
  pins: { pinNumber: string; pinName: string; netName: string }[];
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SchematicNet {
  id: string;
  name: string;
  endpoints: string[];
  nominalVoltageV: string;
  hasPullUp: boolean;
  pullUpValue?: string;
  extractionTier: 'TIER_1_KICAD' | 'TIER_2_VECTOR' | 'TIER_3_RASTER';
  state: EpistemicState;
}

export interface SchematicArtifact {
  id: string;
  projectId: string;
  fileName: string;
  format: 'kicad_sch' | 'netlist' | 'svg' | 'pdf' | 'raster_png';
  sizeBytes: number;
  uploadedAt: string;
  extractionTier: 'TIER_1_KICAD' | 'TIER_2_VECTOR' | 'TIER_3_RASTER';
  components: SchematicComponent[];
  nets: SchematicNet[];
  isDemo: boolean;
}

export interface VisualAnnotationBox {
  id: string;
  label: string;
  componentName: string;
  suspectedMcuPin?: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  state: Extract<EpistemicState, 'SUSPECTED' | 'UNKNOWN' | 'USER_CONFIRMED'>;
  occlusionNote?: string;
  observationText: string;
}

export interface HardwareImage {
  id: string;
  projectId: string;
  fileName: string;
  uploadedAt: string;
  resolution: string;
  previewDataUrl?: string;
  annotations: VisualAnnotationBox[];
  disclaimer: string;
  isDemo: boolean;
}

export interface EngineeringFinding {
  id: string;
  projectId: string;
  ruleId: string;
  title: string;
  category:
    | 'FIRMWARE_STATIC'
    | 'PIN_MUX'
    | 'CONNECTION'
    | 'CROSS_DOMAIN'
    | 'VISUAL_AMBIGUITY'
    | 'PHYSICAL_BOUNDARY';
  severity: SeverityLevel;
  epistemicState: EpistemicState;
  filePath?: string;
  lineNumber?: number;
  mcuPin?: string;
  netName?: string;
  explanation: string;
  softwareVerifiable: boolean;
  requiresPhysicalBenchCheck: boolean;
  evidenceNodeIds: string[];
  recommendedAction: string;
  isDemo: boolean;
}

export type EvidenceNodeCategory =
  | 'firmware_config'
  | 'mcu_pin'
  | 'peripheral'
  | 'schematic_net'
  | 'hardware_observation'
  | 'datasheet_evidence'
  | 'user_confirmation'
  | 'engineering_finding';

export interface EvidenceNode {
  id: string;
  projectId: string;
  category: EvidenceNodeCategory;
  label: string;
  subtitle: string;
  state: EpistemicState;
  sourceArtifact: string;
  sourceLocation: string;
  details: Record<string, string>;
  position: { x: number; y: number };
  isDemo: boolean;
}

export interface EvidenceRelationship {
  id: string;
  projectId: string;
  sourceId: string;
  targetId: string;
  relationship:
    | 'SUPPORTS'
    | 'CONTRADICTS'
    | 'MAPS_TO'
    | 'CONNECTED_ON'
    | 'CLARIFIES'
    | 'DERIVES';
  label: string;
}

export interface ConnectionMapping {
  id: string;
  projectId: string;
  mcuPin: string;
  peripheralBus: 'UART' | 'SPI' | 'I2C' | 'GPIO' | 'ADC' | 'POWER';
  firmwareSignal: string;
  externalComponent: string;
  externalPin: string;
  netName: string;
  nominalVoltageV: string;
  pullConfig: 'NONE' | 'EXT_4K7_UP' | 'EXT_10K_UP' | 'INT_UP' | 'EXT_DOWN';
  source: 'SCHEMATIC' | 'MANUAL' | 'VISUAL_SUSPECTED';
  state: EpistemicState;
  conflictSummary?: string;
}

export interface ClarificationQuestion {
  id: string;
  projectId: string;
  findingId: string;
  title: string;
  question: string;
  missingInformation: string;
  evidenceContext: string[];
  options: string[];
  status: 'PENDING' | 'USER_CONFIRMED' | 'MARKED_UNKNOWN';
  selectedAnswer?: string;
  userNotes?: string;
  answeredAt?: string;
  isDemo: boolean;
}

export interface CorrectionProposal {
  id: string;
  projectId: string;
  findingId: string;
  title: string;
  targetFilePath: string;
  originalCode: string;
  proposedCode: string;
  explanation: string;
  supportingEvidenceIds: string[];
  expectedImpact: string;
  dryRunStatus: 'DEMO_SYNTAX_OK' | 'NEEDS_HARDWARE_CHANGE';
  approvalStatus: 'PENDING_REVIEW' | 'APPROVED_DEMO' | 'REJECTED';
  reviewedAt?: string;
  isDemo: boolean;
}

export interface VerificationCheckItem {
  id: string;
  category:
    | 'Firmware Static'
    | 'MCU Pin Mux'
    | 'System Connection'
    | 'Firmware ↔ Hardware'
    | 'Physical Bench Required';
  name: string;
  result: 'PASSED' | 'FAILED' | 'SUSPECTED' | 'UNKNOWN';
  epistemicState: EpistemicState;
  evidenceRefs: string[];
  summary: string;
}

export interface VerificationResult {
  id: string;
  projectId: string;
  revisionLabel: string;
  executedAt: string;
  isDemo: boolean;
  passedCount: number;
  failedCount: number;
  suspectedCount: number;
  unknownCount: number;
  checks: VerificationCheckItem[];
}

export interface ActivityEvent {
  id: string;
  projectId: string;
  projectName: string;
  timestamp: string;
  actor: string;
  summary: string;
  category: 'UPLOAD' | 'ANALYSIS' | 'CLARIFICATION' | 'CORRECTION' | 'SYSTEM';
}

export interface StagedUploadFile {
  id: string;
  category: ArtifactCategory;
  fileName: string;
  sizeBytes: number;
  extension: string;
  status: 'VALIDATED_LOCAL' | 'UNSUPPORTED_ERROR';
  errorMessage?: string;
  stagedAt: string;
}

export interface Project {
  id: string;
  ownerId?: string;
  name: string;
  description: string;
  mcuId: string;
  boardName: string;
  nominalRailV: '3.3V' | '5V' | 'Mixed (3.3V/5V)';
  framework: FirmwareFramework;
  projectDomain: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  lastModified: string;
  archivedAt: string | null;
  author: string;
  workflowStep: number; // 1..6
  artifactCounts: {
    firmware: number;
    schematics: number;
    photos: number;
    datasheets: number;
    configs: number;
  };
  isDemo: boolean;
}

export interface AssistantMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  evidenceRefs?: { id: string; label: string; targetRoute: string }[];
  isDemoResponse: boolean;
}

export type EngineeringFileCategory =
  | 'firmware_source'
  | 'firmware_build'
  | 'schematic'
  | 'pcb_design'
  | 'hardware_image'
  | 'datasheet_doc'
  | 'config';

export type EngineeringFileUploadStatus = 'UPLOADING' | 'UPLOADED' | 'FAILED';

export interface EngineeringFileRecord {
  id: string;
  projectId: string;
  ownerId: string;
  originalFilename: string;
  storagePath: string;
  fileExtension: string;
  mimeType: string;
  fileSizeBytes: number;
  category: EngineeringFileCategory;
  checksumSha256: string;
  uploadStatus: EngineeringFileUploadStatus;
  createdAt: string;
  updatedAt: string;
}

export type UploadTransferStage =
  | 'validating'
  | 'uploading'
  | 'recording'
  | 'completed'
  | 'failed';

export interface UploadTransferItem {
  localId: string;
  fileName: string;
  fileSizeBytes: number;
  category: EngineeringFileCategory | null;
  stage: UploadTransferStage;
  progressPct: number | null;
  loadedBytes: number;
  errorMessage?: string;
  record?: EngineeringFileRecord;
}

export type FilePreviewKind = 'monaco' | 'image' | 'pdf' | 'unsupported';

