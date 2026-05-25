import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const BUYER_PASSWORD = 'GETUP2026';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email = String(
      body.email ||
      body.buyerEmail ||
      body.userEmail ||
      ''
    )
      .trim()
      .toLowerCase();

    const code = String(
      body.code ||
      body.password ||
      body.loginCode ||
      body.accessCode ||
      body.otp ||
      ''
    )
      .trim()
      .toUpperCase();

    if (!email || !code) {
      return NextResponse.json(
        {
          success: false,
          message: 'المرجو إدخال البريد والكود',
        },
        { status: 400 }
      );
    }

    if (code !== BUYER_PASSWORD) {
      return NextResponse.json(
        {
          success: false,
          message: 'الكود غير صحيح',
        },
        { status: 401 }
      );
    }

    const { data: buyer, error } = await supabase
      .from('buyers')
      .select('*')
      .ilike('email', email)
      .maybeSingle();

    if (error || !buyer) {
      return NextResponse.json(
        {
          success: false,
          message: 'هذا البريد غير مسجل عند الإدارة',
        },
        { status: 403 }
      );
    }

    const now = new Date();

    const sessionToken = crypto.randomBytes(32).toString('hex');

    const expiresAt = new Date(
      Date.now() + 12 * 60 * 60 * 1000
    ).toISOString();

    await supabase
      .from('buyers')
      .update({
        active_session_token: sessionToken,
        session_expires_at: expiresAt,
        last_login_at: now.toISOString(),
      })
      .eq('id', buyer.id);

    return NextResponse.json({
      success: true,
      email: buyer.email,
      token: sessionToken,
    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: 'وقع خطأ في السيرفر',
      },
      { status: 500 }
    );
  }
}