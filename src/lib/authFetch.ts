import { supabase } from '@/lib/supabaseClient';

/**
 * fetch() wrapper for admin-only API routes: adds the signed-in user's
 * Supabase access token as `Authorization: Bearer <token>`.
 */
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('You must be logged in as admin.');

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${session.access_token}`);
  if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
