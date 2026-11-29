import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, KeyRound } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/auth/useAuth';
import { validateConfirmPassword, validatePasswordStrength } from '@/auth/authService';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, recoveryMode, updatePassword, isConfigured, authError, clearAuthError } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canReset = Boolean(user || recoveryMode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    clearAuthError();

    const pwdErr = validatePasswordStrength(password);
    if (pwdErr) {
      setFieldError(pwdErr);
      return;
    }
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) {
      setFieldError(confirmErr);
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
      navigate('/auth/sign-in', { replace: true, state: { resetSuccess: true } });
    } catch {
      // Surfaced via AuthProvider state
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = fieldError ?? authError;

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Complete password recovery for your SemiconAI workspace"
    >
      {!canReset ? (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-100"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            <span>Recovery Session Inactive or Expired</span>
          </div>
          <p className="leading-relaxed">
            Open the password recovery link sent to your email, or request a fresh reset link.
          </p>
          <Link
            to="/auth/forgot-password"
            className="inline-block font-semibold text-accent-cyan hover:underline"
          >
            Request New Recovery Link →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {displayError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/45 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
            >
              {displayError}
            </div>
          )}

          <div>
            <label htmlFor="reset-password" className="block text-xs font-medium text-txt-primary">
              New Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldError(null);
                  clearAuthError();
                }}
                placeholder="Min 8 chars, upper, lower & number"
                className="semicon-input h-10 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-txt-secondary hover:text-txt-primary"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm" className="block text-xs font-medium text-txt-primary">
              Confirm New Password
            </label>
            <input
              id="reset-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setFieldError(null);
                clearAuthError();
              }}
              placeholder="Re-enter new password"
              className="semicon-input mt-1.5 h-10 text-sm"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={submitting}
            disabled={!isConfigured || submitting}
            icon={<KeyRound className="h-4 w-4" />}
          >
            Update Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
};
