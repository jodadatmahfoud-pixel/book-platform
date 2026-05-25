import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { verifyAdminAuth } from '@/lib/adminAuth';

export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerSupabase();
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  if (action === 'buyers') {
    const { data, error } = await supabase
      .from('buyers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ buyers: data });
  }

  if (action === 'logs') {
    const email = searchParams.get('email');
    let query = supabase
      .from('login_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (email) query = query.eq('email', email);

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ logs: data });
  }

  if (action === 'settings') {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ settings: data });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}

export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { action } = body;
  const supabase = createServerSupabase();

  if (action === 'add_buyer') {
    const { email, notes } = body;
    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 });

    const normalizedEmail = email.toLowerCase().trim();

    const { error } = await supabase.from('buyers').upsert({
      email: normalizedEmail,
      is_approved: true,
      is_blocked: false,
      notes: notes || '',
      login_count: 0,
    }, { onConflict: 'email' });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, message: `تمت إضافة ${normalizedEmail} بنجاح` });
  }

  if (action === 'approve_buyer') {
    const { email } = body;
    const { error } = await supabase
      .from('buyers')
      .update({ is_approved: true, is_blocked: false })
      .eq('email', email);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (action === 'block_buyer') {
    const { email } = body;
    
    // Block and terminate all active sessions
    await supabase
      .from('sessions')
      .update({ is_active: false })
      .eq('email', email);

    const { error } = await supabase
      .from('buyers')
      .update({ is_blocked: true })
      .eq('email', email);

    await supabase.from('login_logs').insert({
      email,
      action: 'blocked',
      details: 'Blocked by admin',
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (action === 'unblock_buyer') {
    const { email } = body;
    const { error } = await supabase
      .from('buyers')
      .update({ is_blocked: false })
      .eq('email', email);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (action === 'update_settings') {
    const { settings } = body;
    const { error } = await supabase
      .from('site_settings')
      .update({ ...settings, updated_at: new Date().toISOString() })
      .eq('id', 1);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
