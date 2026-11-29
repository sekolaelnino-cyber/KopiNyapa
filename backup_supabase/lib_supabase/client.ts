import { createBrowserClient } from '@supabase/ssr';

// Client-side Supabase client. Safe to use in 'use client' components.
// Uses the public URL + anon key, protected by Row Level Security policies
// defined in supabase/schema.sql.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        fetch: (url, options) => {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 2500);
          return fetch(url, {
            ...options,
            signal: options?.signal || controller.signal,
          }).finally(() => clearTimeout(timer));
        },
      },
    }
  );
}
