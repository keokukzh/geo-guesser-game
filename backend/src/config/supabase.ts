import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from './index';

let supabase: SupabaseClient | null = null;

/**
 * Initialize Supabase client
 * Uses service role key for backend operations (bypasses RLS)
 */
export function getSupabase(): SupabaseClient {
  if (!supabase) {
    if (!config.supabase.url || !config.supabase.serviceRoleKey) {
      console.warn('⚠️  Supabase not fully configured, using anon key');
    }

    supabase = createClient(
      config.supabase.url,
      config.supabase.serviceRoleKey || config.supabase.anonKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }

  return supabase;
}

/**
 * Get Supabase client with anon key (for client-like operations)
 */
export function getSupabaseAnon(): SupabaseClient {
  return createClient(
    config.supabase.url,
    config.supabase.anonKey,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
      },
    }
  );
}

export default getSupabase;
