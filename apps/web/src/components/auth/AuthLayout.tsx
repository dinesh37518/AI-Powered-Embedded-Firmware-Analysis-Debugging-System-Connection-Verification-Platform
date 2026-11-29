import React from 'react';
import { AlertTriangle, Cpu, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children }) => {
  const { isConfigured } = useAuth();

  return (
    <div className="bg-eda-grid flex min-h-screen flex-col justify-center bg-canvas px-4 py-8 text-txt-primary sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-elevated lg:grid-cols-12">
        {/* Semiconductor Engineering Identity Panel */}
        <div className="relative flex flex-col justify-between border-b border-border-subtle bg-gradient-to-br from-[#0F1F3A] via-[#0B1528] to-[#080E1B] p-7 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-8">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-accent-blue/25 shadow-accent">
                <Cpu className="h-5 w-5 text-accent-cyan" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold tracking-tight text-txt-primary">SemiconAI</span>
                  <span className="rounded border border-cyan-400/35 bg-cyan-500/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-accent-cyan">
                    EDA Workbench
                  </span>
                </div>
                <p className="text-[11px] text-txt-secondary">
                  Evidence-Driven Firmware ↔ Hardware Verification
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-xl font-bold leading-snug tracking-tight text-txt-primary">
                &ldquo;We don&apos;t just debug the firmware — we verify whether the firmware and hardware agree.&rdquo;
              </h1>
              <p className="text-xs leading-relaxed text-txt-secondary">
                Sign in to access your isolated SemiconAI project workspace, manage target silicon
                configurations, and continue into the verification workflow.
              </p>
            </div>

            {/* Subtle Chip Geometry Diagram */}
            <div className="hidden rounded-xl border border-border-subtle bg-[#070D19]/90 p-4 sm:block">
              <svg
                viewBox="0 0 300 120"
                className="w-full"
                role="img"
                aria-label="SemiconAI silicon verification architecture preview"
              >
                <path d="M 16 40 H 98 M 16 80 H 98 M 202 40 H 284 M 202 80 H 284" stroke="#1E3354" strokeWidth="1.6" />
                <path d="M 35 40 H 98 M 202 80 H 265" stroke="#00D5FF" strokeWidth="1.6" />
                <rect x="98" y="18" width="104" height="84" rx="8" fill="#101D32" stroke="#2E4B78" strokeWidth="1.5" />
                <rect x="114" y="32" width="72" height="56" rx="5" fill="#080E1B" stroke="#00D5FF" strokeWidth="1.1" />
                <text x="150" y="57" textAnchor="middle" fill="#F2F7FF" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
                  RLS ISOLATED
                </text>
                <text x="150" y="72" textAnchor="middle" fill="#00D5FF" fontSize="8.5" fontFamily="monospace">
                  WORKSPACE
                </text>
              </svg>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-border-subtle/80 pt-4 text-[11px] text-txt-secondary">
            <div className="flex items-center gap-2 text-txt-primary font-medium">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Supabase Auth + Row Level Security Enforced</span>
            </div>
            <p className="text-txt-muted">
              Supported initial targets: STM32F401RE, STM32F103C8, STM32F407VG, ESP32-WROOM-32, RP2040, ATmega328P.
            </p>
          </div>
        </div>

        {/* Auth Form Column */}
        <div className="flex flex-col justify-center p-7 lg:col-span-7 lg:p-10">
          <div className="mx-auto w-full max-w-md space-y-5">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-txt-primary">{title}</h2>
              <p className="mt-1 text-xs text-txt-secondary">{subtitle}</p>
            </div>

            {!isConfigured && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div className="space-y-1">
                  <p className="font-semibold text-amber-300">Supabase Environment Not Configured</p>
                  <p className="leading-relaxed text-amber-100/90">
                    Set <span className="font-mono">VITE_SUPABASE_URL</span> and{' '}
                    <span className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</span> (or{' '}
                    <span className="font-mono">VITE_SUPABASE_ANON_KEY</span> /{' '}
                    <span className="font-mono">NEXT_PUBLIC_SUPABASE_*</span>) in{' '}
                    <span className="font-mono">.env.local</span> at the repository root and run{' '}
                    <span className="font-mono">infra/supabase/migrations/0001_phase_02_projects.sql</span>{' '}
                    to enable live authentication and cloud project storage.
                  </p>
                </div>
              </div>
            )}

            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
