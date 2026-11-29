import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseEnvConfig {
  url: string;
  publicKey: string;
}

const PLACEHOLDER_URLS = new Set([
  '',
  'https://your-project-ref.supabase.co',
  'https://example.supabase.co',
  'your_actual_project_url',
]);

const PLACEHOLDER_KEYS = new Set([
  '',
  'your-public-anon-key-placeholder',
  'your-publishable-key-placeholder',
  'your-public-publishable-or-anon-key-placeholder',
  'your-anon-key',
  'your_actual_publishable_key',
]);

export function resolveSupabaseConfig(
  env: Record<string, string | undefined> = import.meta.env
): SupabaseEnvConfig {
  const url = (env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const publicKey = (
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return { url, publicKey };
}

export function isSupabaseConfigured(
  env: Record<string, string | undefined> = import.meta.env
): boolean {
  const { url, publicKey } = resolveSupabaseConfig(env);
  if (PLACEHOLDER_URLS.has(url) || PLACEHOLDER_KEYS.has(publicKey)) {
    return false;
  }
  return (
    url.startsWith('https://') ||
    url.startsWith('http://localhost') ||
    url.startsWith('http://127.0.0.1')
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    const { url, publicKey } = resolveSupabaseConfig();
    cachedClient = createClient(url, publicKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'semiconai.supabase.auth.token',
      },
    });
  }
  return cachedClient;
}
