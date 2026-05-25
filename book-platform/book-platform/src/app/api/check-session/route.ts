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
        { valid: false },
        { status: 401 }
      );
    }

    const { data: buyer } = await supabase
      .from('buyers')
      .select('id,email,active_session_token,session_expires_at')
      .eq('email', email)
      .eq('active_session_token', token)
      .maybeSingle();

    if (!buyer) {
      return NextResponse.json(
        { valid: false },
        { status: 401 }
      );
    }

    if (
      !buyer.session_expires_at ||
      new Date(buyer.session_expires_at) < new Date()
    ) {
      return NextResponse.json(
        { valid: false },
        { status: 401 }
      );
    }

    return NextResponse.json({
      valid: true,
    });

  } catch {

    return NextResponse.json(
      { valid: false },
      { status: 500 }
    );

  }

}