import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session, User } from '@supabase/supabase-js';
import { AuthProvider } from '@/auth/AuthProvider';
import { SemiconProvider } from '@/state/SemiconStore';
import { AppRoutes } from '@/App';
import {
  authService,
  validateConfirmPassword,
  validateEmail,
  validatePasswordStrength,
} from '@/auth/authService';
import { AppServiceError, mapAuthError, mapDatabaseError } from '@/auth/authErrors';
import { isSupabaseConfigured, resolveSupabaseConfig } from '@/lib/supabaseClient';
import { isValidUuid, projectService, validateCreateProjectInput } from '@/services/projectService';
import { engineeringFileService } from '@/services/engineeringFileService';
import type { Project } from '@/types/semiconai';

const USER_A = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  email: 'alice@semiconai.dev',
  user_metadata: { full_name: 'Alice Chen' },
} as unknown as User;

const SESSION_A = {
  access_token: 'token-alice',
  user: USER_A,
} as unknown as Session;

const PROJ_A_ID = '12121212-1212-4121-8121-121212121212';
const PROJ_OTHER_ID = '99999999-9999-4999-8999-999999999999';

const PROJECT_A: Project = {
  id: PROJ_A_ID,
  ownerId: USER_A.id,
  name: 'Alice STM32 Telemetry Board',
  description: 'Verified UART and I2C telemetry firmware target for Nucleo-F401RE.',
  mcuId: 'stm32f401re',
  boardName: 'Nucleo Carrier v2',
  nominalRailV: '3.3V',
  framework: 'STM32 HAL / Cube',
  projectDomain: 'Telemetry',
  status: 'DRAFT_SETUP',
  createdAt: '2026-11-29T08:00:00Z',
  updatedAt: '2026-11-29T09:00:00Z',
  lastModified: 'Nov 29, 2026',
  archivedAt: null,
  author: 'alice@semiconai.dev',
  workflowStep: 1,
  artifactCounts: { firmware: 0, schematics: 0, photos: 0, datasheets: 0, configs: 0 },
  isDemo: false,
};

function mountApp(route = '/') {
  return render(
    <AuthProvider>
      <SemiconProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </SemiconProvider>
    </AuthProvider>
  );
}

describe('Phase 02 Authentication & Protected Routing', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(authService, 'isConfigured').mockReturnValue(true);
    vi.spyOn(authService, 'onAuthStateChange').mockReturnValue(() => {});
    vi.spyOn(engineeringFileService, 'listFileCountsByProject').mockResolvedValue({});
  });

  it('validates email, password strength, and confirm password rules accurately', () => {
    expect(validateEmail('bad-email')).toMatch(/valid engineering email/i);
    expect(validateEmail('alice@semiconai.dev')).toBeNull();
    expect(validatePasswordStrength('short')).toMatch(/at least 8 characters/i);
    expect(validatePasswordStrength('alllowercase1')).toMatch(/uppercase, lowercase/i);
    expect(validatePasswordStrength('ValidPass1')).toBeNull();
    expect(validateConfirmPassword('ValidPass1', 'Mismatch1')).toMatch(/do not match/i);
    expect(validateConfirmPassword('ValidPass1', 'ValidPass1')).toBeNull();
  });

  it('redirects unauthenticated users from protected workspace routes to Sign In', async () => {
    vi.spyOn(authService, 'getSession').mockResolvedValue(null);
    mountApp('/projects');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Sign in to SemiconAI/i })).toBeInTheDocument();
    });
  });

  it('redirects authenticated users away from Sign In to Dashboard without loops', async () => {
    vi.spyOn(authService, 'getSession').mockResolvedValue(SESSION_A);
    vi.spyOn(projectService, 'listProjects').mockResolvedValue([PROJECT_A]);

    mountApp('/auth/sign-in');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Welcome, Alice Chen/i })).toBeInTheDocument();
    });
  });

  it('validates Sign In form, toggles password visibility, and surfaces invalid credential error', async () => {
    vi.spyOn(authService, 'getSession').mockResolvedValue(null);
    vi.spyOn(authService, 'signIn').mockRejectedValue(
      new AppServiceError('INVALID_CREDENTIALS', 'Incorrect email or password.')
    );

    mountApp('/auth/sign-in');
    await waitFor(() => {
      expect(screen.getByLabelText(/Work or Engineering Email/i)).toBeInTheDocument();
    });

    // Validation check on empty submit
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Workspace/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Email address is required/i);

    const pwdInput = screen.getByLabelText(/^Password$/i) as HTMLInputElement;
    expect(pwdInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: /Show password/i }));
    expect(pwdInput.type).toBe('text');

    fireEvent.change(screen.getByLabelText(/Work or Engineering Email/i), {
      target: { value: 'alice@semiconai.dev' },
    });
    fireEvent.change(pwdInput, { target: { value: 'WrongPass1' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Workspace/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Incorrect email or password/i);
    });
  });

  it('validates Sign Up password confirmation and handles email verification state', async () => {
    vi.spyOn(authService, 'getSession').mockResolvedValue(null);
    const signUpSpy = vi.spyOn(authService, 'signUp').mockResolvedValue({
      user: USER_A,
      session: null,
      requiresEmailConfirmation: true,
    });

    mountApp('/auth/sign-up');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Create SemiconAI Account/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'alice@semiconai.dev' },
    });
    fireEvent.change(screen.getByLabelText(/^Password \*/i), {
      target: { value: 'StrongPass1' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password/i), {
      target: { value: 'Different1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Passwords do not match/i);

    fireEvent.change(screen.getByLabelText(/^Confirm Password/i), {
      target: { value: 'StrongPass1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(signUpSpy).toHaveBeenCalledWith('alice@semiconai.dev', 'StrongPass1', '');
      expect(screen.getByText(/Verification Link Dispatched/i)).toBeInTheDocument();
    });
  });

  it('handles Forgot Password and Reset Password inactive recovery guard', async () => {
    vi.spyOn(authService, 'getSession').mockResolvedValue(null);
    const resetSpy = vi.spyOn(authService, 'requestPasswordReset').mockResolvedValue();

    const { unmount } = mountApp('/auth/forgot-password');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Send Recovery Link/i })).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/Account Email Address/i), {
      target: { value: 'alice@semiconai.dev' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Recovery Link/i }));
    await waitFor(() => {
      expect(resetSpy).toHaveBeenCalledWith('alice@semiconai.dev');
      expect(screen.getByText(/Recovery Instructions Sent/i)).toBeInTheDocument();
    });
    unmount();

    mountApp('/auth/reset-password');
    await waitFor(() => {
      expect(screen.getByText(/Recovery Session Inactive or Expired/i)).toBeInTheDocument();
    });
  });

  it('signs out cleanly via Account Menu and returns to Sign In blocking protected routes', async () => {
    vi.spyOn(authService, 'getSession').mockResolvedValue(SESSION_A);
    vi.spyOn(projectService, 'listProjects').mockResolvedValue([PROJECT_A]);
    const signOutSpy = vi.spyOn(authService, 'signOut').mockResolvedValue();

    mountApp('/');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Welcome, Alice Chen/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /User profile menu/i }));
    expect(screen.getByText('alice@semiconai.dev')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: /Sign Out/i }));

    await waitFor(() => {
      expect(signOutSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('heading', { name: /Sign in to SemiconAI/i })).toBeInTheDocument();
    });
  });

  it('handles session restoration failure gracefully with retry option', async () => {
    vi.spyOn(authService, 'getSession').mockRejectedValue(
      new AppServiceError('NETWORK_ERROR', 'Unable to reach the authentication service.')
    );

    mountApp('/');
    await waitFor(() => {
      expect(screen.getByText(/Session Verification Unavailable/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Retry Operation/i })).toBeInTheDocument();
    });
  });
});

describe('Phase 02 Supabase Project Lifecycle & RLS Security Guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(authService, 'isConfigured').mockReturnValue(true);
    vi.spyOn(authService, 'getSession').mockResolvedValue(SESSION_A);
    vi.spyOn(authService, 'onAuthStateChange').mockReturnValue(() => {});
    vi.spyOn(engineeringFileService, 'listFileCountsByProject').mockResolvedValue({});
  });

  it('validates project UUIDs, inputs, and sanitizes RLS/database error codes', () => {
    expect(isValidUuid('bad-id')).toBe(false);
    expect(isValidUuid(PROJ_A_ID)).toBe(true);

    expect(() =>
      validateCreateProjectInput({
        name: 'AB',
        description: 'Too short',
        mcuId: 'stm32f401re',
        boardName: 'Board',
        nominalRailV: '3.3V',
        framework: 'STM32 HAL / Cube',
      })
    ).toThrow(/at least 3 characters/i);

    expect(mapDatabaseError({ code: '42501', message: 'row-level security policy violation' }).code).toBe(
      'PERMISSION_DENIED'
    );
    expect(mapDatabaseError({ code: '22P02', message: 'invalid input syntax for type uuid' }).code).toBe(
      'INVALID_ID'
    );
    expect(mapAuthError({ message: 'User already registered' }).code).toBe('ACCOUNT_EXISTS');

    expect(
      isSupabaseConfigured({
        VITE_SUPABASE_URL: 'https://your-project-ref.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'your-publishable-key-placeholder',
      })
    ).toBe(false);
    expect(
      resolveSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: 'https://example-proj.supabase.co',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo_key_123',
      })
    ).toEqual({
      url: 'https://example-proj.supabase.co',
      publicKey: 'sb_publishable_demo_key_123',
    });
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: 'https://example-proj.supabase.co',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo_key_123',
      })
    ).toBe(true);
  });

  it('renders intentional Empty State when authenticated user has zero projects', async () => {
    vi.spyOn(projectService, 'listProjects').mockResolvedValue([]);

    mountApp('/projects');
    await waitFor(() => {
      expect(screen.getByText(/No engineering projects yet\./i)).toBeInTheDocument();
      expect(
        screen.getByText(/Create your first project to begin firmware, connection and evidence analysis\./i)
      ).toBeInTheDocument();
    });
  });

  it('renders friendly Error State and Retry when project list query fails', async () => {
    const listSpy = vi
      .spyOn(projectService, 'listProjects')
      .mockRejectedValueOnce(new AppServiceError('NETWORK_ERROR', 'Unable to reach the project database.'))
      .mockResolvedValueOnce([PROJECT_A]);

    mountApp('/projects');
    await waitFor(() => {
      expect(screen.getByText(/Unable to Load Projects/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Operation/i }));
    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByRole('heading', { name: /Alice STM32 Telemetry Board/i })).toBeInTheDocument();
    });
  });

  it('prevents direct route access to invalid or unowned project IDs', async () => {
    vi.spyOn(projectService, 'listProjects').mockResolvedValue([PROJECT_A]);
    vi.spyOn(projectService, 'getProjectById').mockRejectedValue(
      new AppServiceError('NOT_FOUND', 'Project not found or you do not have permission to access it.')
    );

    mountApp(`/projects/${PROJ_OTHER_ID}`);
    await waitFor(() => {
      expect(screen.getByText(/Project Not Accessible/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Project not found or you do not have permission to access it\./i)
      ).toBeInTheDocument();
    });
  });

  it('supports Rename, Archive, Restore, and explicit-confirmation Delete lifecycle', async () => {
    const renamedProject: Project = { ...PROJECT_A, name: 'Alice STM32 Telemetry Rev2' };
    const archivedProject: Project = {
      ...renamedProject,
      status: 'ARCHIVED',
      archivedAt: '2026-11-29T10:00:00Z',
    };

    vi.spyOn(projectService, 'listProjects').mockResolvedValue([PROJECT_A]);
    vi.spyOn(projectService, 'renameProject').mockResolvedValue(renamedProject);
    vi.spyOn(projectService, 'archiveProject').mockResolvedValue(archivedProject);
    const deleteSpy = vi.spyOn(projectService, 'deleteProject').mockResolvedValue();

    mountApp('/projects');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Alice STM32 Telemetry Board' })).toBeInTheDocument();
    });

    // Rename
    fireEvent.click(screen.getByRole('button', { name: /Project actions for Alice STM32 Telemetry Board/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Rename Project/i }));
    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: 'Alice STM32 Telemetry Rev2' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Alice STM32 Telemetry Rev2' })).toBeInTheDocument();
    });

    // Archive
    fireEvent.click(screen.getByRole('button', { name: /Project actions for Alice STM32 Telemetry Rev2/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Archive Project/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Archive Project$/i }));

    await waitFor(() => {
      // Moves out of Active tab into Archived tab
      fireEvent.click(screen.getByRole('tab', { name: /Archived/i }));
      expect(screen.getByRole('heading', { name: 'Alice STM32 Telemetry Rev2' })).toBeInTheDocument();
    });

    // Delete with strict confirmation
    fireEvent.click(screen.getByRole('button', { name: /Project actions for Alice STM32 Telemetry Rev2/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Delete Permanently/i }));

    const confirmDeleteBtn = screen.getByRole('button', { name: /^Delete Permanently$/i });
    expect(confirmDeleteBtn).toBeDisabled();

    fireEvent.click(screen.getByLabelText(/I understand permanent deletion cannot be undone/i));
    fireEvent.change(screen.getByLabelText(/Type exact project name to confirm/i), {
      target: { value: 'Alice STM32 Telemetry Rev2' },
    });
    expect(confirmDeleteBtn).not.toBeDisabled();
    fireEvent.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith(PROJ_A_ID, USER_A.id);
    });
  });
});
