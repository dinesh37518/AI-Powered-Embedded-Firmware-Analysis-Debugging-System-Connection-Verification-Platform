import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/auth/useAuth';
import { validateEmail } from '@/auth/authService';

export const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset, isConfigured, authError, clearAuthError } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    clearAuthError();

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldError(emailErr);
      return;
    }

    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch {
      // Surfaced via AuthProvider state
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = fieldError ?? authError;

  return (
    <AuthLayout
      title="Reset Account Password"
      subtitle="Request a secure password recovery link via Supabase Auth"
    >
      {sent ? (
        <div className="space-y-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-xs text-emerald-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            <span>Recovery Instructions Sent</span>
          </div>
          <p className="leading-relaxed">
            If an account exists for <strong className="font-mono">{email}</strong>, a password
            recovery email has been dispatched. Open that link to set a new password.
          </p>
          <Link
            to="/auth/sign-in"
            className="inline-flex items-center gap-1.5 font-semibold text-accent-cyan hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Sign In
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
            <label htmlFor="forgot-email" className="block text-xs font-medium text-txt-primary">
              Account Email Address
            </label>
            <input
              id="forgot-email"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={submitting}
            disabled={!isConfigured || submitting}
            icon={<Mail className="h-4 w-4" />}
          >
            Send Recovery Link
          </Button>
        </form>
      )}

      <p className="text-center text-xs text-txt-secondary">
        <Link
          to="/auth/sign-in"
          className="inline-flex items-center gap-1 font-medium text-accent-cyan hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
      </p>
    </AuthLayout>
  );
};
