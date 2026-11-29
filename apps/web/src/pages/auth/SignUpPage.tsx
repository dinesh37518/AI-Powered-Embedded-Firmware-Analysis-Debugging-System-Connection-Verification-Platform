import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/auth/useAuth';
import {
  validateConfirmPassword,
  validateEmail,
  validatePasswordStrength,
} from '@/auth/authService';

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { signUp, isConfigured, authError, clearAuthError } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [awaitingEmailConfirm, setAwaitingEmailConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    clearAuthError();

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldError(emailErr);
      return;
    }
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
      const outcome = await signUp(email, password, fullName);
      if (outcome.requiresEmailConfirmation) {
        setAwaitingEmailConfirm(true);
      } else {
        navigate('/', { replace: true });
      }
    } catch {
      // Surfaced via AuthProvider state
    } finally {
      setSubmitting(false);
    }
  };

  if (awaitingEmailConfirm) {
    return (
      <AuthLayout
        title="Verify your email address"
        subtitle="Account created — confirmation required before first sign-in"
      >
        <div className="space-y-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-xs text-emerald-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            <span>Verification Link Dispatched</span>
          </div>
          <p className="leading-relaxed">
            We sent a Supabase confirmation link to <strong className="font-mono">{email}</strong>.
            Open the link in your inbox, then return to sign in to your private workspace.
          </p>
          <Button variant="cyan" size="sm" onClick={() => navigate('/auth/sign-in')}>
            Proceed to Sign In
          </Button>
        </div>
      </AuthLayout>
    );
  }

  const displayError = fieldError ?? authError;

  return (
    <AuthLayout
      title="Create SemiconAI Account"
      subtitle="Provision an isolated workspace backed by Supabase Row Level Security"
    >
      {displayError && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/45 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
        >
          {displayError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-txt-primary">
            Engineer Name (Optional)
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Dineshkumar M"
            className="semicon-input mt-1 h-10 text-sm"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-txt-primary">
            Email Address *
          </label>
          <input
            id="signup-email"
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
            className="semicon-input mt-1 h-10 text-sm"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-xs font-medium text-txt-primary">
            Password *
          </label>
          <div className="relative mt-1">
            <input
              id="signup-password"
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-txt-secondary hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="signup-confirm" className="block text-xs font-medium text-txt-primary">
            Confirm Password *
          </label>
          <div className="relative mt-1">
            <input
              id="signup-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setFieldError(null);
                clearAuthError();
              }}
              placeholder="Re-enter password"
              className="semicon-input h-10 pr-10 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-txt-secondary hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
          icon={<UserPlus className="h-4 w-4" />}
        >
          Create Account
        </Button>
      </form>

      <p className="text-center text-xs text-txt-secondary">
        Already have an account?{' '}
        <Link to="/auth/sign-in" className="font-semibold text-accent-cyan hover:underline">
          Sign in instead
        </Link>
      </p>
    </AuthLayout>
  );
};
