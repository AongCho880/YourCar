import { createClient, type User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

/**
 * Server-only Supabase client using the service-role key.
 * It bypasses Row Level Security, so every route that writes data
 * or returns private data must call `requireAdmin` first.
 */
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

type AdminCheck = { user: User; response?: never } | { user?: never; response: NextResponse };

/**
 * Verifies the `Authorization: Bearer <supabase access token>` header.
 * Usage:
 *   const auth = await requireAdmin(request);
 *   if (auth.response) return auth.response;
 */
export async function requireAdmin(request: Request): Promise<AdminCheck> {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) {
    return { response: NextResponse.json({ error: 'Unauthorized: missing token.' }, { status: 401 }) };
  }
  const token = header.slice('Bearer '.length);
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    return { response: NextResponse.json({ error: 'Unauthorized: invalid token.' }, { status: 401 }) };
  }
  return { user: data.user };
}
