export type AppErrorCode =
  | 'UNCONFIGURED'
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_EXISTS'
  | 'EMAIL_NOT_CONFIRMED'
  | 'SESSION_EXPIRED'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'INVALID_ID'
  | 'VALIDATION_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export class AppServiceError extends Error {
  readonly code: AppErrorCode;
  readonly userMessage: string;

  constructor(code: AppErrorCode, userMessage: string, technicalDetail?: string) {
    super(technicalDetail ?? userMessage);
    this.name = 'AppServiceError';
    this.code = code;
    this.userMessage = userMessage;
  }
}

export function devLogError(context: string, err: unknown): void {
  if (import.meta.env.DEV) {
    console.warn(`[SemiconAI:${context}]`, err instanceof Error ? err.message : String(err));
  }
}

export function mapAuthError(err: unknown): AppServiceError {
  if (err instanceof AppServiceError) return err;

  const rawMsg =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : String(err);
  const msg = rawMsg.toLowerCase();

  devLogError('Auth', err);

  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return new AppServiceError(
      'INVALID_CREDENTIALS',
      'Incorrect email or password. Please verify your credentials and try again.',
      rawMsg
    );
  }
  if (msg.includes('already registered') || msg.includes('already exists') || msg.includes('user_already_exists')) {
    return new AppServiceError(
      'ACCOUNT_EXISTS',
      'An account with this email address already exists. Sign in or reset your password instead.',
      rawMsg
    );
  }
  if (msg.includes('email not confirmed')) {
    return new AppServiceError(
      'EMAIL_NOT_CONFIRMED',
      'Your email address has not been confirmed yet. Check your inbox for the verification link.',
      rawMsg
    );
  }
  if (msg.includes('jwt expired') || msg.includes('refresh_token') || msg.includes('session')) {
    return new AppServiceError(
      'SESSION_EXPIRED',
      'Your authentication session has expired. Please sign in again to continue.',
      rawMsg
    );
  }
  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('fetch')) {
    return new AppServiceError(
      'NETWORK_ERROR',
      'Unable to reach the authentication service. Check your connection and Supabase availability.',
      rawMsg
    );
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return new AppServiceError(
      'VALIDATION_ERROR',
      'Too many authentication attempts. Please wait a moment before trying again.',
      rawMsg
    );
  }

  return new AppServiceError(
    'UNKNOWN',
    'Authentication could not be completed. Please verify your details and try again.',
    rawMsg
  );
}

export function mapDatabaseError(err: unknown, fallbackAction = 'complete the project operation'): AppServiceError {
  if (err instanceof AppServiceError) return err;

  const obj = typeof err === 'object' && err !== null ? (err as { code?: string; message?: string }) : {};
  const code = obj.code ?? '';
  const rawMsg = obj.message ?? String(err);
  const lower = rawMsg.toLowerCase();

  devLogError('ProjectDB', err);

  if (code === '42501' || lower.includes('row-level security') || lower.includes('permission denied')) {
    return new AppServiceError(
      'PERMISSION_DENIED',
      'You do not have permission to access or modify this project.',
      rawMsg
    );
  }
  if (code === 'PGRST116' || lower.includes('not found')) {
    return new AppServiceError(
      'NOT_FOUND',
      'Project not found or you do not have access to it.',
      rawMsg
    );
  }
  if (code === '22P02' || lower.includes('invalid input syntax for type uuid')) {
    return new AppServiceError(
      'INVALID_ID',
      'The requested project identifier is invalid.',
      rawMsg
    );
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return new AppServiceError(
      'NETWORK_ERROR',
      'Unable to reach the project database. Please verify connectivity and try again.',
      rawMsg
    );
  }

  return new AppServiceError(
    'UNKNOWN',
    `Unable to ${fallbackAction}. Please try again shortly.`,
    rawMsg
  );
}
