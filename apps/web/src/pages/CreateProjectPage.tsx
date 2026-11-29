import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { AppServiceError } from '@/auth/authErrors';
import { useSemiconStore } from '@/state/SemiconStore';
import type { FirmwareFramework } from '@/types/semiconai';

const WIZARD_STEPS = [
  '1. Project Info',
  '2. MCU Selection',
  '3. Board & System',
  '4. Initial Config',
  '5. Review & Confirm',
];

export const CreateProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { mcuProfiles, createProject } = useSemiconStore();

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [projectDomain, setProjectDomain] = useState('Embedded Firmware ↔ Hardware');
  const [framework, setFramework] = useState<FirmwareFramework>('STM32 HAL / Cube');
  const [mcuId, setMcuId] = useState(mcuProfiles[0].id);
  const [boardName, setBoardName] = useState('Custom Prototype Carrier v1.0');
  const [nominalRailV, setNominalRailV] = useState<'3.3V' | '5V' | 'Mixed (3.3V/5V)'>('3.3V');
  const [includeFirmware, setIncludeFirmware] = useState(true);
  const [includeSchematic, setIncludeSchematic] = useState(true);
  const [includePhotos, setIncludePhotos] = useState(false);
  const [softwareOnlyAccepted, setSoftwareOnlyAccepted] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedMcu = mcuProfiles.find((m) => m.id === mcuId) ?? mcuProfiles[0];

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (name.trim().length < 3) {
        setErrorMsg('Project name must be at least 3 characters.');
        return;
      }
      if (description.trim().length < 10) {
        setErrorMsg('Please enter a short engineering description (at least 10 characters).');
        return;
      }
    }
    if (step === 3 && boardName.trim().length < 2) {
      setErrorMsg('Board or target system identifier is required.');
      return;
    }
    if (step === 4 && !softwareOnlyAccepted) {
      setErrorMsg('Please confirm understanding of the Software-Only verification scope.');
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleCreate = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const created = await createProject({
        name: name.trim(),
        description: description.trim(),
        projectDomain: projectDomain.trim() || 'Embedded Firmware ↔ Hardware',
        framework,
        mcuId,
        boardName: boardName.trim(),
        nominalRailV,
      });
      navigate(`/projects/${created.id}`);
    } catch (err) {
      setErrorMsg(
        err instanceof AppServiceError
          ? err.userMessage
          : 'Unable to save project to Supabase. Please retry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: 'My Projects', to: '/projects' },
          { label: 'Create Project' },
        ]}
      />

      <div>
        <h1 className="text-xl font-bold tracking-tight text-txt-primary">
          Create Verification Project
        </h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Persist a new private workspace in Supabase targeting one of the 6 supported initial silicon profiles
        </p>
      </div>

      {/* Guided Stepper Bar */}
      <div className="grid gap-2 sm:grid-cols-5">
        {WIZARD_STEPS.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (num < step) {
                  setErrorMsg('');
                  setStep(num);
                }
              }}
              className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all duration-150 ${
                active
                  ? 'border-cyan-400/60 bg-accent-blue/20 text-accent-cyan shadow-accent'
                  : done
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-border-subtle bg-surface text-txt-muted'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{WIZARD_STEPS[step - 1]}</CardTitle>
          <span className="rounded-md border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-xs text-accent-cyan">
            Step {step} / 5
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/45 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
            >
              {errorMsg}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="proj-name" className="block text-xs font-medium text-txt-primary">
                  Project Name *
                </label>
                <input
                  id="proj-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., STM32F407 Motor Telemetry Controller"
                  className="semicon-input mt-1.5 h-10 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="proj-desc" className="block text-xs font-medium text-txt-primary">
                  Engineering Description *
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe peripherals, external sensors, communication buses, and verification goals..."
                  className="semicon-textarea mt-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="proj-domain" className="block text-xs font-medium text-txt-primary">
                  System Domain
                </label>
                <input
                  id="proj-domain"
                  value={projectDomain}
                  onChange={(e) => setProjectDomain(e.target.value)}
                  className="semicon-input mt-1.5 h-10 text-sm"
                />
              </div>
              <div>
                <label htmlFor="proj-fw" className="block text-xs font-medium text-txt-primary">
                  Firmware Framework
                </label>
                <select
                  id="proj-fw"
                  value={framework}
                  onChange={(e) => setFramework(e.target.value as FirmwareFramework)}
                  className="semicon-select mt-1.5 h-10 w-full text-sm"
                >
                  <option value="STM32 HAL / Cube">STM32 HAL / Cube</option>
                  <option value="Bare-Metal CMSIS">Bare-Metal CMSIS</option>
                  <option value="ESP-IDF">ESP-IDF</option>
                  <option value="Pico SDK">Pico SDK</option>
                  <option value="Arduino C++">Arduino C++</option>
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-xs text-txt-secondary">
                Select one of the 6 currently supported initial target devices (extensible in later phases):
              </p>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {mcuProfiles.map((m) => {
                  const selected = m.id === mcuId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMcuId(m.id)}
                      className={`rounded-xl border p-4 text-left transition-all duration-150 ${
                        selected
                          ? 'border-cyan-400 bg-accent-blue/16 shadow-accent'
                          : 'border-border-subtle bg-canvas/55 hover:border-border-strong hover:bg-surface-elevated/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-bold text-txt-primary">
                          {m.partNumber}
                        </span>
                        <Cpu className={`h-4 w-4 ${selected ? 'text-accent-cyan' : 'text-txt-muted'}`} />
                      </div>
                      <p className="mt-1 text-xs text-txt-secondary">{m.manufacturer}</p>
                      <p className="mt-2 font-mono text-[11px] text-txt-muted">
                        {m.architecture} • {m.packageType} • {m.coreClockMhz} MHz
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-accent-cyan">
                        {m.nominalVoltageV}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="board-name" className="block text-xs font-medium text-txt-primary">
                  Board / Carrier Name *
                </label>
                <input
                  id="board-name"
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  className="semicon-input mt-1.5 h-10 text-sm"
                />
              </div>
              <div>
                <label htmlFor="rail-v" className="block text-xs font-medium text-txt-primary">
                  Nominal Logic Voltage Rail
                </label>
                <select
                  id="rail-v"
                  value={nominalRailV}
                  onChange={(e) =>
                    setNominalRailV(e.target.value as '3.3V' | '5V' | 'Mixed (3.3V/5V)')
                  }
                  className="semicon-select mt-1.5 h-10 w-full text-sm"
                >
                  <option value="3.3V">3.3V Single Domain</option>
                  <option value="5V">5V Single Domain</option>
                  <option value="Mixed (3.3V/5V)">Mixed (3.3V MCU + 5V Peripherals)</option>
                </select>
              </div>
              <div className="sm:col-span-2 rounded-xl border border-border-subtle bg-surface-elevated p-4 text-xs text-txt-secondary">
                Selected MCU <strong className="font-mono text-txt-primary">{selectedMcu.partNumber}</strong> operates
                at <span className="font-mono text-accent-cyan">{selectedMcu.nominalVoltageV}</span>.
                {nominalRailV === 'Mixed (3.3V/5V)' &&
                  ' SemiconAI will highlight level-shifting and 5V-tolerance checks once connection verification runs.'}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <p className="text-xs text-txt-secondary">
                Select planned digital artifact inputs for this verification workspace:
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    label: 'Embedded C/C++ Firmware',
                    checked: includeFirmware,
                    toggle: () => setIncludeFirmware((v) => !v),
                  },
                  {
                    label: 'KiCad / PDF / Image Schematic',
                    checked: includeSchematic,
                    toggle: () => setIncludeSchematic((v) => !v),
                  },
                  {
                    label: 'Hardware Board Photographs',
                    checked: includePhotos,
                    toggle: () => setIncludePhotos((v) => !v),
                  },
                ].map((opt) => (
                  <label
                    key={opt.label}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-subtle bg-surface-elevated/70 p-3.5 text-xs text-txt-primary transition-colors hover:border-border-strong"
                  >
                    <input
                      type="checkbox"
                      checked={opt.checked}
                      onChange={opt.toggle}
                      className="h-4 w-4 accent-cyan-400"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/8 p-4 text-xs text-txt-secondary">
                <input
                  type="checkbox"
                  checked={softwareOnlyAccepted}
                  onChange={() => setSoftwareOnlyAccepted((v) => !v)}
                  className="mt-0.5 h-4 w-4 accent-cyan-400"
                />
                <span>
                  I acknowledge that SemiconAI runs in <strong className="text-txt-primary">software-only mode</strong> and
                  reports physical electrical measurements (voltage ripple, continuity, solder quality) as{' '}
                  <span className="font-mono text-txt-primary">UNKNOWN</span> rather than verified facts.
                </span>
              </label>
            </div>
          )}

          {step === 5 && (
            <div className="rounded-xl border border-border-subtle bg-surface-elevated/70 p-4 text-xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-accent-cyan">
                <ShieldCheck className="h-4 w-4" />
                Project Configuration Summary
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 pt-1">
                <div>
                  <span className="text-txt-muted">Project Name:</span>{' '}
                  <span className="font-medium text-txt-primary">{name}</span>
                </div>
                <div>
                  <span className="text-txt-muted">Target MCU:</span>{' '}
                  <span className="font-mono font-medium text-accent-cyan">
                    {selectedMcu.partNumber} ({selectedMcu.packageType})
                  </span>
                </div>
                <div>
                  <span className="text-txt-muted">Board / Rail:</span>{' '}
                  <span className="font-medium text-txt-primary">
                    {boardName} ({nominalRailV})
                  </span>
                </div>
                <div>
                  <span className="text-txt-muted">Domain / Framework:</span>{' '}
                  <span className="font-medium text-txt-primary">
                    {projectDomain} • {framework}
                  </span>
                </div>
              </div>
              <p className="border-t border-border-subtle pt-2.5 text-txt-secondary">{description}</p>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border-subtle pt-4">
            <Button
              variant="secondary"
              disabled={step === 1 || submitting}
              onClick={() => {
                setErrorMsg('');
                setStep((s) => Math.max(1, s - 1));
              }}
              icon={<ArrowLeft className="h-4 w-4" />}
            >
              Previous
            </Button>

            {step < 5 ? (
              <Button variant="primary" onClick={handleNext} icon={<ArrowRight className="h-4 w-4" />}>
                Continue
              </Button>
            ) : (
              <Button
                variant="cyan"
                loading={submitting}
                disabled={submitting}
                onClick={() => void handleCreate()}
                icon={<CheckCircle2 className="h-4 w-4" />}
              >
                Confirm &amp; Create Project
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
