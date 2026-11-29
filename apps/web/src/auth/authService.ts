import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabaseClient';
import { AppServiceError, mapAuthError } from '@/auth/authErrors';

export interface AuthSignUpOutcome {
  user: User | null;
  session: Session | null;
  requiresEmailConfirmation: boolean;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Enter a valid engineering email address.';
  }
  return null;
}

export function validatePasswordForSignIn(password: string): string | null {
  if (!password) return 'Password is required.';
  return null;
}

export function validatePasswordStrength(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include uppercase, lowercase, and numeric characters.';
  }
  return null;
}

export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) return 'Please confirm your password.';
  if (password !== confirm) return 'Passwords do not match.';
  return null;
}

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new AppServiceError(
      'UNCONFIGURED',
      'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) in .env.local.'
    );
  }
  return client;
}

export const authService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getSession(): Promise<Session | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw mapAuthError(error);
      return data.session;
    } catch (err) {
      throw mapAuthError(err);
    }
  },

  onAuthStateChange(
    handler: (event: AuthChangeEvent, session: Session | null) => void
  ): () => void {
    const client = getSupabaseClient();
    if (!client) return () => {};
    const { data } = client.auth.onAuthStateChange(handler);
    return () => {
      data.subscription.unsubscribe();
    };
  },

  async signIn(email: string, password: string): Promise<{ user: User; session: Session }> {
    const emailErr = validateEmail(email);
    if (emailErr) throw new AppServiceError('VALIDATION_ERROR', emailErr);
    const pwdErr = validatePasswordForSignIn(password);
    if (pwdErr) throw new AppServiceError('VALIDATION_ERROR', pwdErr);

    const client = requireClient();
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw mapAuthError(error);
      if (!data.session || !data.user) {
        throw new AppServiceError('INVALID_CREDENTIALS', 'Unable to start an authenticated session.');
      }
      return { user: data.user, session: data.session };
    } catch (err) {
      throw mapAuthError(err);
    }
  },

  async signUp(
    email: string,
    password: string,
    fullName?: string
  ): Promise<AuthSignUpOutcome> {
    const emailErr = validateEmail(email);
    if (emailErr) throw new AppServiceError('VALIDATION_ERROR', emailErr);
    const pwdErr = validatePasswordStrength(password);
    if (pwdErr) throw new AppServiceError('VALIDATION_ERROR', pwdErr);

    const client = requireClient();
    try {
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: fullName?.trim() ? { full_name: fullName.trim() } : undefined,
          emailRedirectTo:
            typeof window !== 'undefined' ? `${window.location.origin}/auth/sign-in` : undefined,
        },
      });
      if (error) throw mapAuthError(error);

      // Supabase returns empty identities array when email already exists and confirmation is enabled
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new AppServiceError(
          'ACCOUNT_EXISTS',
          'An account with this email address already exists. Sign in or use password recovery.'
        );
      }

      return {
        user: data.user,
        session: data.session,
        requiresEmailConfirmation: Boolean(data.user && !data.session),
      };
    } catch (err) {
      throw mapAuthError(err);
    }
  },

  async signOut(): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    try {
      const { error } = await client.auth.signOut();
      if (error) throw mapAuthError(error);
    } catch (err) {
      throw mapAuthError(err);
    }
  },

  async requestPasswordReset(email: string): Promise<void> {
    const emailErr = validateEmail(email);
    if (emailErr) throw new AppServiceError('VALIDATION_ERROR', emailErr);

    const client = requireClient();
    try {
      const redirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}/auth/reset-password` : undefined;
      const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) throw mapAuthError(error);
    } catch (err) {
      throw mapAuthError(err);
    }
  },

  async updatePassword(newPassword: string): Promise<void> {
    const pwdErr = validatePasswordStrength(newPassword);
    if (pwdErr) throw new AppServiceError('VALIDATION_ERROR', pwdErr);

    const client = requireClient();
    try {
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) throw mapAuthError(error);
    } catch (err) {
      throw mapAuthError(err);
    }
  },
};
