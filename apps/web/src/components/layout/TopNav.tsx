import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  Cpu,
  FolderGit2,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { Dropdown } from '@/components/ui/Dropdown';
import { Modal } from '@/components/ui/Modal';
import { EpistemicBadge } from '@/components/ui/Badges';
import { useSemiconStore } from '@/state/SemiconStore';

export const TopNav: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const {
    projects,
    activeProject,
    setActiveProjectId,
    activeMcu,
    setMobileNavOpen,
    assistantOpen,
    setAssistantOpen,
    setCommandOpen,
    theme,
    setTheme,
    findings,
    clarifications,
    addToast,
  } = useSemiconStore();

  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const activeProjects = projects.filter((p) => !p.archivedAt && p.status !== 'ARCHIVED');
  const openAlerts = activeProject
    ? findings.filter((f) => f.projectId === activeProject.id && f.severity !== 'INFO').length +
      clarifications.filter((c) => c.projectId === activeProject.id && c.status === 'PENDING').length
    : 0;

  const userEmail = user?.email ?? 'engineer@semiconai.local';
  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    userEmail.split('@')[0] ||
    'Architect';

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setProfileOpen(false);
      navigate('/auth/sign-in', { replace: true });
    } catch {
      addToast({
        title: 'Sign Out Notice',
        description: 'Could not cleanly notify remote auth; local session cleared.',
        variant: 'warning',
      });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="surface-glass flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border-subtle px-3 sm:px-5 no-print">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex rounded-lg border border-border-subtle bg-surface-elevated p-2 text-txt-primary transition-colors hover:border-border-strong hover:bg-surface-hover lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex h-9 w-full min-w-0 max-w-[260px] xl:max-w-[340px] items-center justify-between gap-2 rounded-lg border border-border-subtle bg-canvas/90 px-3 text-xs text-txt-secondary transition-colors hover:border-border-strong hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0 text-accent-cyan" />
            <span className="truncate">Search pins, findings, MCUs, screens...</span>
          </span>
          <kbd className="hidden sm:inline-block rounded border border-border-subtle bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-txt-muted">
            Ctrl+K
          </kbd>
        </button>

        <div className="hidden md:flex items-center gap-2">
          <Dropdown
            triggerLabel={activeProject ? activeProject.name : 'No Active Project'}
            selectedId={activeProject?.id}
            onSelect={(id) => {
              if (id === '__create_new__') {
                navigate('/projects/new');
                return;
              }
              setActiveProjectId(id);
              navigate(`/projects/${id}`);
            }}
            items={
              activeProjects.length > 0
                ? activeProjects.map((p) => ({
                    id: p.id,
                    label: p.name,
                    sublabel: `${p.mcuId.toUpperCase()} • ${p.framework}`,
                    icon: <Cpu className="h-3.5 w-3.5 text-accent-cyan" />,
                  }))
                : [
                    {
                      id: '__create_new__',
                      label: 'Create First Project',
                      sublabel: 'No active projects yet',
                      icon: <FolderGit2 className="h-3.5 w-3.5 text-accent-cyan" />,
                    },
                  ]
            }
          />
          {activeProject && (
            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-elevated/90 px-2.5 py-1.5 font-mono text-[11px] text-accent-cyan">
              <Cpu className="h-3 w-3" />
              {activeMcu.partNumber}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setTheme(theme === 'navy' ? 'obsidian' : 'navy')}
          title={`Switch surface theme (Current: ${theme === 'navy' ? 'Midnight Navy' : 'High-Contrast Obsidian'})`}
          aria-label="Toggle dark surface theme preference"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-elevated px-2.5 text-xs text-txt-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-txt-primary"
        >
          <Moon className="h-3.5 w-3.5 text-accent-cyan" />
          <span className="hidden xl:inline">{theme === 'navy' ? 'Navy' : 'Obsidian'}</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotifOpen((v) => !v);
            }}
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-txt-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-txt-primary"
          >
            <Bell className="h-4 w-4" />
            {openAlerts > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-blue px-1 font-mono text-[10px] font-bold text-white shadow">
                {openAlerts}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="surface-glass absolute right-0 z-40 mt-2 w-80 rounded-xl border border-border-strong p-3 shadow-elevated">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                <span className="text-xs font-semibold text-txt-primary">Workspace Alerts</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] text-accent-cyan hover:underline"
                >
                  Close
                </button>
              </div>
              <div className="mt-2.5 space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/workspace/firmware');
                  }}
                  className="w-full rounded-lg border border-border-subtle bg-surface p-2.5 text-left transition-colors hover:border-cyan-400/40"
                >
                  <p className="font-medium text-txt-primary">Illustrative Demo Findings Preview</p>
                  <p className="mt-0.5 text-[11px] text-txt-secondary">
                    Explore Phase 01 demo Evidence Graph &amp; Firmware IDE workflows.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/projects');
                  }}
                  className="w-full rounded-lg border border-border-subtle bg-surface p-2.5 text-left transition-colors hover:border-cyan-400/40"
                >
                  <p className="font-medium text-txt-primary">Authenticated Projects Active</p>
                  <p className="mt-0.5 text-[11px] text-txt-secondary">
                    {activeProjects.length} active project(s) scoped to {userEmail}.
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="Help and epistemic legend"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-txt-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-txt-primary"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        {/* Account / Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((v) => !v);
            }}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-2.5 text-xs text-txt-primary transition-colors hover:border-border-strong hover:bg-surface-hover"
          >
            <User className="h-3.5 w-3.5 text-accent-cyan" />
            <span className="hidden sm:inline max-w-[140px] truncate font-medium">
              {displayName}
            </span>
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="surface-glass absolute right-0 z-40 mt-2 w-64 rounded-xl border border-border-strong p-3 shadow-elevated text-xs"
            >
              <div className="border-b border-border-subtle pb-2.5">
                <p className="truncate font-semibold text-txt-primary">{displayName}</p>
                <p className="truncate font-mono text-[11px] text-accent-cyan">{userEmail}</p>
              </div>

              <div className="mt-2 flex flex-col gap-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    setAccountModalOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-txt-secondary hover:bg-surface-hover hover:text-txt-primary"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Account &amp; Session Profile</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/projects');
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-txt-secondary hover:bg-surface-hover hover:text-txt-primary"
                >
                  <FolderGit2 className="h-3.5 w-3.5 text-accent-cyan" />
                  <span>My Projects ({activeProjects.length})</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-txt-secondary hover:bg-surface-hover hover:text-txt-primary"
                >
                  <Settings className="h-3.5 w-3.5 text-txt-secondary" />
                  <span>Workspace Settings</span>
                </button>

                <div className="my-1 border-t border-border-subtle" />

                <button
                  type="button"
                  role="menuitem"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-medium text-red-300 hover:bg-red-500/15 disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5 text-red-400" />
                  <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAssistantOpen(!assistantOpen)}
          aria-label="Toggle AI Engineering Assistant"
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-all duration-150 ${
            assistantOpen
              ? 'border-cyan-400/50 bg-cyan-500/15 text-accent-cyan shadow-accent'
              : 'border-border-subtle bg-surface-elevated text-txt-secondary hover:border-border-strong hover:text-txt-primary'
          }`}
        >
          <Bot className="h-4 w-4" />
          <span className="hidden sm:inline">AI Assistant</span>
        </button>
      </div>

      {/* Account Session Profile Modal */}
      <Modal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title="Authenticated Engineer Profile"
        subtitle="Managed securely via Supabase Auth (RLS enforced)"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-border-subtle bg-surface-elevated p-3.5 space-y-2">
            <div className="flex justify-between gap-2">
              <span className="text-txt-muted">Email</span>
              <span className="font-mono font-medium text-accent-cyan">{userEmail}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-txt-muted">Name</span>
              <span className="font-medium text-txt-primary">{displayName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-txt-muted">User ID</span>
              <span className="font-mono text-[11px] text-txt-secondary">
                {user?.id ? `${user.id.slice(0, 8)}...${user.id.slice(-4)}` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-txt-muted">Owned Projects</span>
              <span className="font-mono text-txt-primary">{projects.length} total</span>
            </div>
          </div>
          <p className="text-[11px] text-txt-muted leading-relaxed">
            Database row-level security guarantees only projects with your authenticated{' '}
            <span className="font-mono">owner_id</span> are accessible.
          </p>
        </div>
      </Modal>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="SemiconAI Epistemic States & Software-Only Scope"
        subtitle="Engineering Verification Reference"
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4 text-xs leading-relaxed text-txt-secondary">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/8 p-3.5">
            <p className="font-semibold text-accent-cyan">Core Product Statement</p>
            <p className="mt-1 text-txt-primary">
              &ldquo;We don&apos;t just debug the firmware — we verify whether the firmware and hardware agree.&rdquo;
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-txt-primary">Mandatory Epistemic States</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-border-subtle bg-surface-elevated p-3">
                <EpistemicBadge state="VERIFIED" />
                <p className="mt-1.5">Proven deterministically from consistent digital artifacts.</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface-elevated p-3">
                <EpistemicBadge state="SUSPECTED" />
                <p className="mt-1.5">Heuristic inference (e.g., board photo or OCR) awaiting confirmation.</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface-elevated p-3">
                <EpistemicBadge state="USER_CONFIRMED" />
                <p className="mt-1.5">Explicitly confirmed by the engineer via clarification or manual wiring.</p>
              </div>
              <div className="rounded-xl border border-border-subtle bg-surface-elevated p-3">
                <EpistemicBadge state="UNKNOWN" />
                <p className="mt-1.5">Missing artifact, occluded connection, or physical measurement required.</p>
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Software-Only Honesty: SemiconAI never claims to have measured physical voltage, current,
              continuity, solder joints, or PCB signal integrity.
            </p>
          </div>
        </div>
      </Modal>
    </header>
  );
};
