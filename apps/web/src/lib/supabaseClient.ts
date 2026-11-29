import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

const PLACEHOLDER_URLS = new Set([
  '',
  'https://your-project-ref.supabase.co',
  'https://example.supabase.co',
]);

const PLACEHOLDER_KEYS = new Set([
  '',
  'your-public-anon-key-placeholder',
  'your-anon-key',
]);

export function isSupabaseConfigured(): boolean {
  if (PLACEHOLDER_URLS.has(rawUrl) || PLACEHOLDER_KEYS.has(rawAnonKey)) {
    return false;
  }
  return rawUrl.startsWith('https://') || rawUrl.startsWith('http://localhost') || rawUrl.startsWith('http://127.0.0.1');
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(rawUrl, rawAnonKey, {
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
