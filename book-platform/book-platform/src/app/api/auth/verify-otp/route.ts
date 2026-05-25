import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { verifyOTP } from '@/lib/otp';
import { createSession } from '@/lib/session';
import { checkRateLimit } from '@/lib/rateLimiter';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني والكود مطلوبان' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const userAgent = request.headers.get('user-agent') || 'unknown';

    const rateLimitKey = `otp_verify:${normalizedEmail}`;
    const { allowed } = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);

    if (!allowed) {
      const supabase = createServerSupabase();

      await supabase.from('login_logs').insert({
        email: normalizedEmail,
        action: 'login_failed',
        ip_address: ip,
        user_agent: userAgent,
        details: 'Rate limit exceeded',
      });

      return NextResponse.json(
        { error: 'محاولات كثيرة جداً. انتظر 15 دقيقة.' },
        { status: 429 }
      );
    }

    const supabase = createServerSupabase();

    const { data: buyer, error } = await supabase
      .from('buyers')
      .select('is_approved, is_blocked')
      .eq('email', normalizedEmail)
      .single();

    if (error || !buyer || !buyer.is_approved || buyer.is_blocked) {
      await supabase.from('login_logs').insert({
        email: normalizedEmail,
        action: 'login_failed',
        ip_address: ip,
        user_agent: userAgent,
        details: 'Not approved or blocked',
      });

      return NextResponse.json(
        { error: 'الكود أو البريد الإلكتروني غير صحيح' },
        { status: 401 }
      );
    }

    const isValid = await verifyOTP(normalizedEmail, otp);

    if (!isValid) {
      await supabase.from('login_logs').insert({
        email: normalizedEmail,
        action: 'login_failed',
        ip_address: ip,
        user_agent: userAgent,
        details: 'Invalid OTP',
      });

      return NextResponse.json(
        { error: 'الكود غير صحيح أو انتهت صلاحيته' },
        { status: 401 }
      );
    }

    const sessionToken = await createSession(normalizedEmail, ip, userAgent);

    await supabase
      .from('buyers')
      .update({
        last_login: new Date().toISOString(),
      })
      .eq('email', normalizedEmail);

    const response = NextResponse.json({
      success: true,
      redirect: '/reader',
    });

    response.cookies.set('session_token', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('Verify OTP error:', err);

    return NextResponse.json(
      { error: 'حدث خطأ. حاول مجدداً.' },
      { status: 500 }
    );
  }
}