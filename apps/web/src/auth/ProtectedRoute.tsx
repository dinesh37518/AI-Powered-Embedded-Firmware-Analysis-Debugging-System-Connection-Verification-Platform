import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Cpu, Loader2 } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { ErrorState } from '@/components/ui/States';

const SessionLoadingScreen: React.FC = () => (
  <div
    className="bg-eda-grid flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-txt-primary"
    role="status"
    aria-label="Restoring SemiconAI session"
  >
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-8 shadow-elevated">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/35 bg-accent-blue/15 text-accent-cyan shadow-accent">
        <Cpu className="h-6 w-6" />
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-txt-primary">
        <Loader2 className="h-4 w-4 animate-spin text-accent-cyan" />
        <span>Restoring authenticated engineering session...</span>
      </div>
      <p className="text-xs text-txt-secondary">Verifying Supabase session state</p>
    </div>
  </div>
);

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, sessionRestoreError, retrySessionRestore } = useAuth();
  const location = useLocation();

  if (loading) {
    return <SessionLoadingScreen />;
  }

  if (!user && sessionRestoreError) {
    return (
      <div className="bg-eda-grid flex min-h-screen items-center justify-center bg-canvas p-4">
        <div className="w-full max-w-md space-y-4">
          <ErrorState
            title="Session Verification Unavailable"
            message={sessionRestoreError}
            onRetry={() => void retrySessionRestore()}
          />
          <div className="text-center">
            <a href="/auth/sign-in" className="text-xs font-medium text-accent-cyan hover:underline">
              Return to Sign In →
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/auth/sign-in"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
};

export const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, recoveryMode } = useAuth();
  const location = useLocation();

  if (loading) {
    return <SessionLoadingScreen />;
  }

  if (user && !recoveryMode) {
    const state = location.state as { from?: string } | null;
    const target = state?.from && !state.from.startsWith('/auth/') ? state.from : '/';
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
};
