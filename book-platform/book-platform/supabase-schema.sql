-- =============================================
-- SUPABASE DATABASE SCHEMA
-- كتاب الاجتماعيات - الأستاذ حماني المحفوظ
-- =============================================
-- تشغيل هذا الملف في SQL Editor في Supabase Dashboard

-- ========== TABLES ==========

-- 1. جدول المشترين
CREATE TABLE IF NOT EXISTS buyers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  is_approved BOOLEAN DEFAULT false,
  is_blocked BOOLEAN DEFAULT false,
  login_count INTEGER DEFAULT 0,
  notes TEXT DEFAULT '',
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. جدول أكواد OTP
CREATE TABLE IF NOT EXISTS otp_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL, -- مشفر bcrypt
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT false,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. جدول الجلسات
CREATE TABLE IF NOT EXISTS sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE, -- مشفر sha256
  ip_address TEXT,
  user_agent TEXT,
  is_active BOOLEAN DEFAULT true,
  last_active TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. جدول سجلات الدخول
CREATE TABLE IF NOT EXISTS login_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN (
    'otp_requested', 'login_success', 'login_failed', 
    'logout', 'blocked', 'session_terminated'
  )),
  ip_address TEXT,
  user_agent TEXT,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. جدول إعدادات الموقع
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  book_title TEXT DEFAULT 'الاجتماعيات كما لم ترها من قبل',
  author_name TEXT DEFAULT 'الأستاذ حماني المحفوظ',
  price NUMERIC DEFAULT 10,
  whatsapp_number TEXT DEFAULT '0639865166',
  legal_deposit TEXT DEFAULT 'سيُضاف لاحقاً',
  game1_name TEXT DEFAULT 'اللعبة الأولى',
  game1_link TEXT DEFAULT '#',
  game2_name TEXT DEFAULT 'اللعبة الثانية',
  game2_link TEXT DEFAULT '#',
  total_pages INTEGER DEFAULT 192,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT one_row CHECK (id = 1)
);

-- إدراج صف الإعدادات الافتراضي
INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ========== INDEXES ==========
CREATE INDEX IF NOT EXISTS idx_buyers_email ON buyers(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_email ON otp_codes(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires ON otp_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_sessions_email ON sessions(email);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_login_logs_email ON login_logs(email);
CREATE INDEX IF NOT EXISTS idx_login_logs_created ON login_logs(created_at DESC);

-- ========== FUNCTIONS ==========

-- دالة زيادة عداد الدخول
CREATE OR REPLACE FUNCTION increment_login_count(buyer_email TEXT)
RETURNS INTEGER AS $$
DECLARE
  new_count INTEGER;
BEGIN
  UPDATE buyers 
  SET login_count = login_count + 1,
      last_login = NOW()
  WHERE email = buyer_email
  RETURNING login_count INTO new_count;
  RETURN new_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- دالة تنظيف OTP المنتهية الصلاحية (يمكن استدعاؤها من cron)
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS void AS $$
BEGIN
  UPDATE otp_codes SET used = true 
  WHERE expires_at < NOW() AND used = false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========== ROW LEVEL SECURITY ==========
-- تفعيل RLS على جميع الجداول

ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- سياسات: السماح فقط للـ service_role (لن يصل الـ anon أبداً)
-- الـ service role key يُستخدم فقط في السيرفر (Server Actions/API Routes)

-- buyers: الـ service role يملك كل الصلاحيات، الـ anon لا شيء
CREATE POLICY "service_role_all_buyers" ON buyers
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_all_otp" ON otp_codes
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_all_sessions" ON sessions
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_all_logs" ON login_logs
  FOR ALL USING (auth.role() = 'service_role');

-- site_settings: السماح للقراءة العامة (للصفحة الرئيسية)
CREATE POLICY "public_read_settings" ON site_settings
  FOR SELECT USING (true);

CREATE POLICY "service_role_write_settings" ON site_settings
  FOR ALL USING (auth.role() = 'service_role');

-- ========== STORAGE SETUP ==========
-- في Supabase Dashboard > Storage:
-- 1. أنشئ bucket اسمه: book-pages
-- 2. ضع له: Private (ليس public)
-- 3. الـ RLS Policy:
--    SELECT: auth.role() = 'service_role' فقط

-- سياسة Storage (شغّلها في SQL Editor)
INSERT INTO storage.buckets (id, name, public)
VALUES ('book-pages', 'book-pages', false)
ON CONFLICT (id) DO NOTHING;

-- منع أي وصول عام للتخزين
CREATE POLICY "service_only_storage" ON storage.objects
  FOR ALL
  USING (
    bucket_id = 'book-pages' 
    AND auth.role() = 'service_role'
  );

-- ========== تنظيف تلقائي ==========
-- يمكن إضافة Cron Job في Supabase لتنظيف البيانات القديمة

-- مثال: حذف سجلات OTP المستخدمة بعد 24 ساعة
-- SELECT cron.schedule('cleanup-otps', '0 2 * * *', $$ SELECT cleanup_expired_otps(); $$);

-- ========== بيانات تجريبية (اختياري) ==========
-- INSERT INTO buyers (email, is_approved) VALUES ('test@gmail.com', true);
