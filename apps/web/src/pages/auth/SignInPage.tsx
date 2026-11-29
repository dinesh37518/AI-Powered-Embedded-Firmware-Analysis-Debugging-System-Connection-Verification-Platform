import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/auth/useAuth';
import { validateEmail, validatePasswordForSignIn } from '@/auth/authService';

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, isConfigured, sessionExpired, clearSessionExpired, authError, clearAuthError } =
    useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const state = location.state as { from?: string; resetSuccess?: boolean } | null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    clearAuthError();
    clearSessionExpired();

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldError(emailErr);
      return;
    }
    const pwdErr = validatePasswordForSignIn(password);
    if (pwdErr) {
      setFieldError(pwdErr);
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      const destination = state?.from && !state.from.startsWith('/auth/') ? state.from : '/';
      navigate(destination, { replace: true });
    } catch {
      // Error surfaced via AuthProvider state
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = fieldError ?? authError;

  return (
    <AuthLayout
      title="Sign in to SemiconAI"
      subtitle="Access your private firmware–hardware verification projects"
    >
      {sessionExpired && (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
        >
          Your session expired or was signed out remotely. Please sign in again to continue.
        </div>
      )}

      {state?.resetSuccess && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200"
        >
          Password updated successfully. Sign in with your new credentials.
        </div>
      )}

      {displayError && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/45 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
        >
          {displayError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="signin-email" className="block text-xs font-medium text-txt-primary">
            Work or Engineering Email
          </label>
          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldError(null);
              clearAuthError();
            }}
            placeholder="engineer@company.com"
            className="semicon-input mt-1.5 h-10 text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="signin-password" className="block text-xs font-medium text-txt-primary">
              Password
            </label>
            <Link
              to="/auth/forgot-password"
              className="text-xs font-medium text-accent-cyan hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldError(null);
                clearAuthError();
              }}
              placeholder="Enter your password"
              className="semicon-input h-10 pr-10 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-txt-secondary hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          loading={submitting}
          disabled={!isConfigured || submitting}
          icon={<LogIn className="h-4 w-4" />}
        >
          Sign In to Workspace
        </Button>
      </form>

      <p className="text-center text-xs text-txt-secondary">
        New to SemiconAI?{' '}
        <Link to="/auth/sign-up" className="font-semibold text-accent-cyan hover:underline">
          Create an engineering account
        </Link>
      </p>
    </AuthLayout>
  );
};
