import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_FROM,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export async function sendOTPEmail(email: string, otp: string, bookTitle: string): Promise<void> {
  const html = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f0f4ff;font-family:'Segoe UI',Tahoma,Arial,sans-serif;direction:rtl;">
  <div style="max-width:600px;margin:40px auto;background:linear-gradient(135deg,#0a1f55 0%,#142d6a 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.3);">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#f59e0b,#d97706);padding:32px 40px;text-align:center;">
      <h1 style="margin:0;color:#0a1f55;font-size:24px;font-weight:800;">📚 ${bookTitle}</h1>
      <p style="margin:8px 0 0;color:#0a1f55;font-size:14px;opacity:0.8;">كتابك الرقمي في مادة الاجتماعيات</p>
    </div>

    <!-- Body -->
    <div style="padding:40px;">
      <p style="color:#e2e8f0;font-size:18px;margin:0 0 24px;">السلام عليكم ورحمة الله،</p>
      
      <p style="color:#94a3b8;font-size:15px;line-height:1.8;margin:0 0 32px;">
        شكراً على شرائك. هذا هو الكود السري للدخول إلى الكتاب الرقمي. 
        <strong style="color:#fbbf24;">الكود صالح لمدة 15 دقيقة فقط</strong> ويُستخدم مرة واحدة.
      </p>

      <!-- OTP Box -->
      <div style="background:rgba(245,158,11,0.1);border:2px solid #f59e0b;border-radius:12px;padding:32px;text-align:center;margin:0 0 32px;">
        <p style="color:#94a3b8;font-size:13px;margin:0 0 12px;">الكود السري الخاص بك</p>
        <div style="letter-spacing:12px;font-size:42px;font-weight:900;color:#fbbf24;font-family:monospace;margin:0 0 12px;">${otp}</div>
        <p style="color:#64748b;font-size:12px;margin:0;">⏰ ينتهي بعد 15 دقيقة</p>
      </div>

      <!-- Warning -->
      <div style="background:rgba(239,68,68,0.1);border-right:4px solid #ef4444;padding:16px;border-radius:8px;margin:0 0 32px;">
        <p style="color:#fca5a5;font-size:13px;margin:0;line-height:1.6;">
          ⚠️ <strong>تنبيه:</strong> لا تشارك هذا الكود مع أي شخص. الكتاب محمي بحقوق الملكية الفكرية. 
          أي محاولة لنشر أو توزيع محتوى الكتاب يعرضك للمساءلة القانونية.
        </p>
      </div>

      <p style="color:#64748b;font-size:13px;text-align:center;margin:0;">
        إذا لم تطلب هذا الكود، تجاهل هذه الرسالة.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:rgba(0,0,0,0.3);padding:20px 40px;text-align:center;">
      <p style="color:#475569;font-size:12px;margin:0;">
        الأستاذ حماني المحفوظ | مادة الاجتماعيات | جميع الحقوق محفوظة
      </p>
    </div>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: `"الأستاذ حماني المحفوظ" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: `🔐 كودك السري للدخول إلى ${bookTitle}`,
    html,
  });
}
