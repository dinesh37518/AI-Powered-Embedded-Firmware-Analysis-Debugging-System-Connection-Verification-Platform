import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { authService, type AuthSignUpOutcome } from '@/auth/authService';
import { AppServiceError, mapAuthError } from '@/auth/authErrors';

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;
  recoveryMode: boolean;
  sessionExpired: boolean;
  sessionRestoreError: string | null;
  authError: string | null;
  clearAuthError: () => void;
  clearSessionExpired: () => void;
  retrySessionRestore: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<AuthSignUpOutcome>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [recoveryMode, setRecoveryMode] = useState<boolean>(false);
  const [sessionExpired, setSessionExpired] = useState<boolean>(false);
  const [sessionRestoreError, setSessionRestoreError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const manualSignOutRef = useRef(false);
  const hadSessionRef = useRef(false);
  const isConfigured = authService.isConfigured();

  const restoreSession = useCallback(async () => {
    setLoading(true);
    setSessionRestoreError(null);
    if (!authService.isConfigured()) {
      setSession(null);
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const activeSession = await authService.getSession();
      setSession(activeSession);
      setUser(activeSession?.user ?? null);
      hadSessionRef.current = Boolean(activeSession);
    } catch (err) {
      const mapped = mapAuthError(err);
      setSessionRestoreError(mapped.userMessage);
      setSession(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void restoreSession();

    const unsubscribe = authService.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
      }

      if (event === 'SIGNED_OUT') {
        setRecoveryMode(false);
        setSession(null);
        setUser(null);
        if (hadSessionRef.current && !manualSignOutRef.current) {
          setSessionExpired(true);
        }
        manualSignOutRef.current = false;
        hadSessionRef.current = false;
        return;
      }

      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession) {
        hadSessionRef.current = true;
        setSessionExpired(false);
      }
    });

    return unsubscribe;
  }, [restoreSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    setSessionExpired(false);
    try {
      const res = await authService.signIn(email, password);
      setSession(res.session);
      setUser(res.user);
      setRecoveryMode(false);
      hadSessionRef.current = true;
    } catch (err) {
      const mapped = err instanceof AppServiceError ? err : mapAuthError(err);
      setAuthError(mapped.userMessage);
      throw mapped;
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName?: string) => {
    setAuthError(null);
    try {
      const outcome = await authService.signUp(email, password, fullName);
      if (outcome.session) {
        setSession(outcome.session);
        setUser(outcome.user);
        hadSessionRef.current = true;
      }
      return outcome;
    } catch (err) {
      const mapped = err instanceof AppServiceError ? err : mapAuthError(err);
      setAuthError(mapped.userMessage);
      throw mapped;
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    manualSignOutRef.current = true;
    try {
      await authService.signOut();
      setSession(null);
      setUser(null);
      setRecoveryMode(false);
      setSessionExpired(false);
      hadSessionRef.current = false;
    } catch (err) {
      manualSignOutRef.current = false;
      const mapped = err instanceof AppServiceError ? err : mapAuthError(err);
      setAuthError(mapped.userMessage);
      throw mapped;
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    try {
      await authService.requestPasswordReset(email);
    } catch (err) {
      const mapped = err instanceof AppServiceError ? err : mapAuthError(err);
      setAuthError(mapped.userMessage);
      throw mapped;
    }
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    setAuthError(null);
    try {
      await authService.updatePassword(newPassword);
      setRecoveryMode(false);
    } catch (err) {
      const mapped = err instanceof AppServiceError ? err : mapAuthError(err);
      setAuthError(mapped.userMessage);
      throw mapped;
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isConfigured,
        recoveryMode,
        sessionExpired,
        sessionRestoreError,
        authError,
        clearAuthError,
        clearSessionExpired,
        retrySessionRestore: restoreSession,
        signIn,
        signUp,
        signOut,
        requestPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
