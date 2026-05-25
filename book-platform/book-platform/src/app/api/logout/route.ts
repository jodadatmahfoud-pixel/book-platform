import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {

  try {

    const body = await request.json();

    const email = String(body.email || '')
      .trim()
      .toLowerCase();

    const token = String(body.token || '').trim();

    if (!email || !token) {

      return NextResponse.json(
        { success: false },
        { status: 400 }
      );

    }

    await supabase
      .from('buyers')
      .update({
        active_session_token: null,
        session_expires_at: null,
      })
      .eq('email', email)
      .eq('active_session_token', token);

    return NextResponse.json({
      success: true,
    });

  } catch {

    return NextResponse.json(
      { success: false },
      { status: 500 }
    );

  }

}