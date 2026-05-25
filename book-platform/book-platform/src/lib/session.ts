import { createServerSupabase } from './supabase';
import crypto from 'crypto';

export function generateSessionToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

export async function createSession(
  email: string,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  const supabase = createServerSupabase();
  const token = generateSessionToken();

  // Terminate all existing active sessions for this email (single session policy)
  await supabase
    .from('sessions')
    .update({ is_active: false })
    .eq('email', email)
    .eq('is_active', true);

  // Create new session
  const { error } = await supabase.from('sessions').insert({
    email,
    token: hashToken(token),
    ip_address: ipAddress,
    user_agent: userAgent,
    is_active: true,
    last_active: new Date().toISOString(),
  });

  if (error) throw new Error('Failed to create session');

  // Log login
  await supabase.from('login_logs').insert({
    email,
    action: 'login_success',
    ip_address: ipAddress,
    user_agent: userAgent,
  });

  return token;
}

export async function validateSession(
  token: string,
  ipAddress: string,
  userAgent: string
): Promise<string | null> {
  if (!token) return null;

  const supabase = createServerSupabase();
  const hashedToken = hashToken(token);

  const { data: session, error } = await supabase
    .from('sessions')
    .select('email, is_active, last_active')
    .eq('token', hashedToken)
    .eq('is_active', true)
    .single();

  if (error || !session) return null;

  // Check session not expired (24 hours)
  const lastActive = new Date(session.last_active);
  const now = new Date();
  const hoursDiff = (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60);
  
  if (hoursDiff > 24) {
    await supabase
      .from('sessions')
      .update({ is_active: false })
      .eq('token', hashedToken);
    return null;
  }

  // Update last active
  await supabase
    .from('sessions')
    .update({ last_active: now.toISOString(), ip_address: ipAddress })
    .eq('token', hashedToken);

  return session.email;
}

export async function destroySession(token: string): Promise<void> {
  const supabase = createServerSupabase();
  const hashedToken = hashToken(token);

  const { data } = await supabase
    .from('sessions')
    .select('email')
    .eq('token', hashedToken)
    .single();

  await supabase
    .from('sessions')
    .update({ is_active: false })
    .eq('token', hashedToken);

  if (data?.email) {
    await supabase.from('login_logs').insert({
      email: data.email,
      action: 'logout',
    });
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
