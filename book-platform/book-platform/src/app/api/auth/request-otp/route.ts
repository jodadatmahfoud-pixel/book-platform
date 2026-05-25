import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { createOTP } from '@/lib/otp';
import { sendOTPEmail } from '@/lib/email';
import { checkRateLimit } from '@/lib/rateLimiter';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'البريد الإلكتروني مطلوب' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const rateLimitKey = `otp_request:${normalizedEmail}`;
    const { allowed } = checkRateLimit(rateLimitKey, 3, 15 * 60 * 1000);

    if (!allowed) {
      return NextResponse.json(
        { error: 'لقد طلبت كوداً مؤخراً. انتظر 15 دقيقة قبل المحاولة مجدداً.' },
        { status: 429 }
      );
    }

    const ipRateKey = `otp_ip:${ip}`;
    const ipCheck = checkRateLimit(ipRateKey, 10, 60 * 60 * 1000);

    if (!ipCheck.allowed) {
      return NextResponse.json(
        { error: 'طلبات كثيرة جداً من هذا الجهاز.' },
        { status: 429 }
      );
    }

    const supabase = createServerSupabase();

    const { data: buyer, error } = await supabase
      .from('buyers')
      .select('is_approved, is_blocked')
      .eq('email', normalizedEmail)
      .single();

    if (error || !buyer || buyer.is_blocked || !buyer.is_approved) {
      return NextResponse.json({
        success: true,
        message: 'إذا كان بريدك مسجلاً، ستصل رسالة قريباً.',
      });
    }

    const { data: settings } = await supabase
      .from('site_settings')
      .select('book_title')
      .eq('id', 1)
      .single();

    const bookTitle = settings?.book_title || 'الاجتماعيات كما لم ترها من قبل';

    const otp = await createOTP(normalizedEmail, ip);
    await sendOTPEmail(normalizedEmail, otp, bookTitle);

    return NextResponse.json({
      success: true,
      message: 'تم إرسال الكود إلى بريدك الإلكتروني. صالح لمدة 15 دقيقة.',
    });
  } catch (err) {
    console.error('OTP request error:', err);

    return NextResponse.json(
      { error: 'حدث خطأ. حاول مجدداً.' },
      { status: 500 }
    );
  }
}