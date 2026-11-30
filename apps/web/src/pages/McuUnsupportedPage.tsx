import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  FileText,
  FileUp,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { McuStatusBadge } from '@/components/mcu/McuStatusBadge';
import {
  analyzeUnsupportedMcu,
  deleteUserCandidate,
  listUserCandidates,
  saveUserCandidate,
  validateCandidateMcu,
} from '@/services/mcuIntelligenceService';
import { useSemiconStore } from '@/state/SemiconStore';
import type {
  ExtractedCandidateField,
  McuDataSourceMode,
  UnsupportedMCUAnalysisResponse,
  UserCandidateMcuRecord,
  ValidationReport,
} from '@/types/mcu';

export const McuUnsupportedPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { activeProject } = useSemiconStore();

  const [partNumber, setPartNumber] = useState(searchParams.get('part') || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [allowAiFallback, setAllowAiFallback] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<UnsupportedMCUAnalysisResponse | null>(null);
  const [sourceMode, setSourceMode] = useState<McuDataSourceMode>('LOCAL_SNAPSHOT');
  const [candidates, setCandidates] = useState<ExtractedCandidateField[]>([]);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Editable & user-confirmable form fields
  const [manufacturer, setManufacturer] = useState('');
  const [architecture, setArchitecture] = useState('');
  const [coreType, setCoreType] = useState('');
  const [cpuMhz, setCpuMhz] = useState('');
  const [flashKb, setFlashKb] = useState('');
  const [sramKb, setSramKb] = useState('');
  const [packageName, setPackageName] = useState('');
  const [pinCount, setPinCount] = useState('');
  const [vMin, setVMin] = useState('');
  const [vMax, setVMax] = useState('');
  const [vAbsMax, setVAbsMax] = useState('');
  const [datasheetUrl, setDatasheetUrl] = useState('');
  const [userNotes, setUserNotes] = useState('');

  const [validating, setValidating] = useState(false);
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

  // Per-user persisted candidate profiles in Supabase
  const [savedRecords, setSavedRecords] = useState<UserCandidateMcuRecord[]>([]);
  const [savingDb, setSavingDb] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const refreshSaved = useCallback(async () => {
    if (!user?.id) return;
    try {
      const rows = await listUserCandidates(user.id);
      setSavedRecords(rows);
    } catch {
      // Non-fatal in offline preview
    }
  }, [user?.id]);

  useEffect(() => {
    void refreshSaved();
  }, [refreshSaved]);

  const prefillFromExtracted = (rows: ExtractedCandidateField[]) => {
    for (const r of rows) {
      if (r.field_name === 'manufacturer' && !manufacturer) setManufacturer(r.extracted_value);
      if (r.field_name === 'core_type' && !coreType) {
        setCoreType(r.extracted_value);
        setArchitecture(r.extracted_value);
      }
      if (r.field_name === 'cpu_frequency_mhz' && !cpuMhz) {
        const m = r.extracted_value.match(/(\d+)/);
        if (m) setCpuMhz(m[1]);
      }
      if (r.field_name === 'flash_kb' && !flashKb) {
        const m = r.extracted_value.match(/(\d+)/);
        if (m) setFlashKb(m[1]);
      }
      if (r.field_name === 'sram_kb' && !sramKb) {
        const m = r.extracted_value.match(/(\d+)/);
        if (m) setSramKb(m[1]);
      }
      if (r.field_name === 'package_name' && !packageName) {
        setPackageName(r.extracted_value);
        const pm = r.extracted_value.match(/(\d+)/);
        if (pm && !pinCount) setPinCount(pm[1]);
      }
      if (r.field_name === 'operating_voltage_range' && !vMin && !vMax) {
        const vm = r.extracted_value.match(/(\d\.\d+)\D+(\d\.\d+)/);
        if (vm) {
          setVMin(vm[1]);
          setVMax(vm[2]);
        }
      }
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzeError(null);
    setValidationReport(null);
    setSaveMessage(null);
    setAnalyzing(true);
    try {
      const res = await analyzeUnsupportedMcu({
        requestedPartNumber: partNumber,
        file: selectedFile,
        allowAiFallback,
      });
      setSourceMode(res.mode);
      setAnalysis(res.analysis);
      setCandidates(res.analysis.extracted_candidates);
      prefillFromExtracted(res.analysis.extracted_candidates);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Unable to analyze part number.');
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleConfirmField = (fieldName: string) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.field_name === fieldName
          ? { ...c, user_confirmed: !c.user_confirmed, status: !c.user_confirmed ? 'USER_CONFIRMED' : 'UNVERIFIED' }
          : c
      )
    );
  };

  const runValidation = async () => {
    if (partNumber.trim().length < 2) {
      setAnalyzeError('Enter a target part number before running validation.');
      return;
    }
    setValidating(true);
    setSaveError(null);
    try {
      const confirmedFields = candidates.filter((c) => c.user_confirmed).map((c) => c.field_name);
      if (datasheetUrl.trim()) confirmedFields.push('official_datasheet_url');
      const res = await validateCandidateMcu({
        requested_part_number: partNumber.trim(),
        manufacturer: manufacturer.trim() || undefined,
        architecture: architecture.trim() || undefined,
        core_type: coreType.trim() || undefined,
        cpu_frequency_mhz: cpuMhz ? Number(cpuMhz) : undefined,
        flash_kb: flashKb ? Number(flashKb) : undefined,
        sram_kb: sramKb ? Number(sramKb) : undefined,
        package_name: packageName.trim() || undefined,
        pin_count: pinCount ? Number(pinCount) : undefined,
        operating_voltage_min_v: vMin ? Number(vMin) : undefined,
        operating_voltage_max_v: vMax ? Number(vMax) : undefined,
        abs_max_voltage_v: vAbsMax ? Number(vAbsMax) : undefined,
        official_datasheet_url: datasheetUrl.trim() || undefined,
        user_confirmed_fields: Array.from(new Set(confirmedFields)),
      });
      setSourceMode(res.mode);
      setValidationReport(res.report);
    } finally {
      setValidating(false);
    }
  };

  const handleSaveToWorkspace = async () => {
    if (!user?.id) {
      setSaveError('Sign in to save candidate MCU profiles into your private Supabase workspace.');
      return;
    }
    setSavingDb(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const hasAnyConfirmed = candidates.some((c) => c.user_confirmed) || Boolean(datasheetUrl.trim());
      const status: UserCandidateMcuRecord['candidate_status'] =
        validationReport?.overall_status === 'SUSPECTED'
          ? 'NEEDS_REVIEW'
          : hasAnyConfirmed
            ? 'USER_CONFIRMED'
            : 'UNVERIFIED';

      await saveUserCandidate({
        ownerId: user.id,
        projectId: activeProject?.id || null,
        requestedPartNumber: partNumber.trim(),
        manufacturer: manufacturer.trim() || null,
        candidateStatus: status,
        sourceFilename: selectedFile?.name || null,
        extractedSpecs: candidates,
        validationReport,
        userNotes,
      });
      setSaveMessage(
        `Saved isolated candidate profile '${partNumber.trim()}' (${status}) to your workspace. Global trusted MCU catalog remains untouched.`
      );
      await refreshSaved();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save candidate MCU profile.');
    } finally {
      setSavingDb(false);
    }
  };

  const handleDeleteCandidate = async (id: string) => {
    try {
      await deleteUserCandidate(id);
      await refreshSaved();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Breadcrumbs
            items={[
              { label: 'Dashboard', to: '/' },
              { label: 'MCU Intelligence', to: '/mcu-library' },
              { label: 'Unsupported MCU Workflow' },
            ]}
          />
          <h1 className="mt-1.5 text-xl font-bold tracking-tight text-txt-primary flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-accent-cyan" />
            Unsupported MCU Identification & Datasheet Onboarding
          </h1>
          <p className="mt-1 max-w-3xl text-xs sm:text-sm text-txt-secondary">
            Check exact part numbers, inspect official datasheets cleanly, review page-cited{' '}
            <strong className="text-amber-300">UNVERIFIED</strong> candidate fields, confirm specs manually, and store
            workspace candidates safely without polluting SemiconAI's verified global catalog.
          </p>
        </div>

        <Link to="/mcu-library">
          <Button variant="secondary" size="sm" icon={<ArrowLeft className="h-3.5 w-3.5" />}>
            Back to Catalog
          </Button>
        </Link>
      </div>

      {/* Step 1: Check part & upload datasheet */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <Search className="h-4 w-4 text-accent-cyan" />
            Step 1 — Check Target MCU & Parse Official Datasheet
          </CardTitle>
          <span className="text-[11px] font-mono text-txt-muted">Engine: {sourceMode}</span>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="unsupported-part-input" className="mb-1 block text-xs font-medium text-txt-secondary">
                  Target MCU Part Number (Exact)
                </label>
                <input
                  id="unsupported-part-input"
                  type="text"
                  required
                  value={partNumber}
                  onChange={(e) => setPartNumber(e.target.value)}
                  placeholder="e.g. STM32H743VIT6, nRF52840-QIAA, STM32F411RE..."
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs font-mono text-txt-primary placeholder:text-txt-muted focus:border-accent-cyan focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="datasheet-file-input" className="mb-1 block text-xs font-medium text-txt-secondary">
                  Official Vendor Datasheet (PDF or TXT/MD Excerpt — Optional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="datasheet-file-input"
                    type="file"
                    accept=".pdf,.txt,.md,.csv,.log"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-txt-secondary file:mr-3 file:rounded-lg file:border file:border-border-strong file:bg-surface-elevated file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-txt-primary hover:file:border-accent-cyan"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-txt-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowAiFallback}
                  onChange={(e) => setAllowAiFallback(e.target.checked)}
                  className="accent-accent-cyan"
                />
                Allow server-side AI extraction helper when regex yields few fields (results stay UNVERIFIED)
              </label>

              <Button type="submit" loading={analyzing} icon={<FileUp className="h-4 w-4" />}>
                Check Support & Extract Candidates
              </Button>
            </div>
          </form>

          {analyzeError && (
            <div role="alert" className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              {analyzeError}
            </div>
          )}

          {analysis && (
            <div className="mt-5 space-y-3 rounded-xl border border-border-subtle bg-canvas/70 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-txt-primary">{analysis.requested_part_number}</span>
                  <McuStatusBadge
                    status={
                      analysis.classification === 'SUPPORTED'
                        ? 'PARTIALLY_VERIFIED'
                        : analysis.classification === 'USER_CANDIDATE'
                          ? 'UNVERIFIED'
                          : 'UNSUPPORTED'
                    }
                  />
                </div>
                {analysis.total_pages_scanned > 0 && (
                  <span className="font-mono text-txt-muted">
                    Pages Scanned: {analysis.total_pages_scanned} ({analysis.source_filename})
                  </span>
                )}
              </div>
              <p className="text-txt-secondary">{analysis.explanation}</p>
              {analysis.matched_verified_id && (
                <Link to={`/mcu-library/${analysis.matched_verified_id}`}>
                  <Button variant="cyan" size="sm">
                    Open Existing Catalog Profile ({analysis.matched_verified_id})
                  </Button>
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Extracted UNVERIFIED Candidate Fields */}
      {candidates.length > 0 && (
        <Card className="border-amber-500/35">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-amber-200">
              <FileText className="h-4 w-4 text-amber-400" />
              Step 2 — Extracted Candidate Fields (Confirm Against Cited Page Excerpt)
            </CardTitle>
            <McuStatusBadge status="UNVERIFIED" />
          </CardHeader>
          <CardContent className="divide-y divide-border-subtle/70 p-0">
            {candidates.map((field) => (
              <div key={field.field_name} className="flex flex-wrap items-start justify-between gap-4 px-5 py-3.5 text-xs">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-accent-cyan">{field.field_name}</span>
                    <span className="font-mono font-bold text-txt-primary">{field.extracted_value}</span>
                    {field.page_number && (
                      <span className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-txt-muted border border-border-subtle">
                        Page {field.page_number}
                      </span>
                    )}
                    <McuStatusBadge status={field.user_confirmed ? 'USER_CONFIRMED' : 'UNVERIFIED'} />
                  </div>
                  <p className="text-[11px] text-txt-muted italic">"{field.excerpt}"</p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs text-txt-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.user_confirmed}
                    onChange={() => toggleConfirmField(field.field_name)}
                    className="accent-accent-cyan"
                  />
                  Confirm Fact
                </label>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Manual Review, Deterministic Validation & Save Isolated */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShieldCheck className="h-4 w-4 text-accent-cyan" />
            Step 3 — Candidate Parameter Review, Validation & Private Workspace Save
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Manufacturer</label>
              <input
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="e.g. STMicroelectronics"
                className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">CPU Core / Architecture</label>
              <input
                value={coreType}
                onChange={(e) => {
                  setCoreType(e.target.value);
                  setArchitecture(e.target.value);
                }}
                placeholder="e.g. ARM Cortex-M7"
                className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Max Clock (MHz)</label>
              <input
                type="number"
                value={cpuMhz}
                onChange={(e) => setCpuMhz(e.target.value)}
                placeholder="e.g. 480"
                className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Flash (KB) / SRAM (KB)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={flashKb}
                  onChange={(e) => setFlashKb(e.target.value)}
                  placeholder="Flash KB"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary"
                />
                <input
                  type="number"
                  value={sramKb}
                  onChange={(e) => setSramKb(e.target.value)}
                  placeholder="SRAM KB"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Package & Pin Count</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  placeholder="LQFP100"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary"
                />
                <input
                  type="number"
                  value={pinCount}
                  onChange={(e) => setPinCount(e.target.value)}
                  placeholder="100"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Operating VDD Min / Max (V)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={vMin}
                  onChange={(e) => setVMin(e.target.value)}
                  placeholder="1.62"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary"
                />
                <input
                  type="number"
                  step="0.01"
                  value={vMax}
                  onChange={(e) => setVMax(e.target.value)}
                  placeholder="3.6"
                  className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Abs Max Voltage (V)</label>
              <input
                type="number"
                step="0.01"
                value={vAbsMax}
                onChange={(e) => setVAbsMax(e.target.value)}
                placeholder="4.0"
                className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Official Datasheet URL</label>
              <input
                type="url"
                value={datasheetUrl}
                onChange={(e) => setDatasheetUrl(e.target.value)}
                placeholder="https://www.st.com/..."
                className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-txt-secondary">Engineering Review Notes</label>
            <input
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              placeholder="Document manual verification notes or board design constraints..."
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="cyan" loading={validating} onClick={runValidation} icon={<ShieldCheck className="h-4 w-4" />}>
              Run Deterministic Candidate Validation
            </Button>
            <Button
              variant="primary"
              loading={savingDb}
              onClick={handleSaveToWorkspace}
              icon={<Database className="h-4 w-4" />}
            >
              Save to Private Workspace Candidates
            </Button>
          </div>

          {saveMessage && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {saveMessage}
            </div>
          )}
          {saveError && (
            <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-500/35 bg-red-500/10 p-3 text-red-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {saveError}
            </div>
          )}

          {validationReport && (
            <div className="space-y-2 rounded-xl border border-border-subtle bg-canvas/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-txt-primary">Candidate Validation Result</span>
                <McuStatusBadge status={validationReport.overall_status} />
              </div>
              <div className="text-[11px] text-txt-secondary">
                Passed {validationReport.checks_passed}/{validationReport.checks_total} • Warnings:{' '}
                {validationReport.warnings_count} • Errors: {validationReport.errors_count}
              </div>
              <div className="divide-y divide-border-subtle/50 pt-2">
                {validationReport.checks.map((c) => (
                  <div key={c.rule_id} className="flex items-start justify-between gap-2 py-2 text-[11px]">
                    <div>
                      <span className="font-mono text-accent-cyan mr-2">{c.rule_id}</span>
                      <span className="font-medium text-txt-primary">{c.rule_name}:</span>{' '}
                      <span className="text-txt-secondary">{c.message}</span>
                    </div>
                    <McuStatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 4: User-Isolated Saved Candidate Profiles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <ShieldAlert className="h-4 w-4 text-accent-cyan" />
            My Saved Private Candidate Profiles (RLS-Isolated)
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs">
          {savedRecords.length === 0 ? (
            <p className="text-txt-muted">
              No private candidate MCU profiles saved yet in your account. Saved candidates never modify the verified
              global catalog.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle/70">
              {savedRecords.map((rec) => (
                <div key={rec.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-txt-primary">{rec.requested_part_number}</span>
                      <McuStatusBadge status={rec.candidate_status} />
                    </div>
                    <p className="mt-0.5 text-[11px] text-txt-muted">
                      {rec.manufacturer || 'Unknown vendor'} • {rec.source_filename || 'Manual entry'} • Updated{' '}
                      {new Date(rec.updated_at).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={() => handleDeleteCandidate(rec.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
