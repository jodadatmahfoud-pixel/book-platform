# 📚 دليل النشر والاستخدام الكامل
## كتاب الاجتماعيات - الأستاذ حماني المحفوظ

---

## 📋 فهرس الدليل

1. إعداد Supabase
2. إعداد Gmail لإرسال الأكواد
3. رفع المشروع على Vercel
4. كيفية رفع صفحات الكتاب (192 صفحة)
5. كيفية إضافة مشترٍ جديد بعد الدفع
6. اختبار التجربة الكاملة
7. تحديث الإعدادات والأسعار
8. الصور المطلوبة للموقع

---

## 1️⃣ إعداد Supabase

### الخطوات:
1. اذهب إلى https://supabase.com وأنشئ حساباً مجانياً
2. أنشئ مشروعاً جديداً (اختر أي اسم، مثلاً: `book-hamani`)
3. اذهب إلى **SQL Editor** وانسخ كامل ملف `supabase-schema.sql` واشغّله
4. اذهب إلى **Settings > API** واحفظ:
   - `Project URL` → هذا هو `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → هذا هو `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` (**سري جداً!**) → هذا هو `SUPABASE_SERVICE_ROLE_KEY`

### إعداد التخزين:
1. اذهب إلى **Storage** في Supabase
2. انقر **New bucket**
3. اسم الـ bucket: `book-pages`
4. ضع **Private** (مهم!)
5. انقر **Create bucket**

---

## 2️⃣ إعداد Gmail لإرسال الأكواد

### إنشاء App Password:
1. اذهب إلى حساب Google الخاص بك
2. **Security > 2-Step Verification** (فعّله إذا لم يكن مفعلاً)
3. **Security > App passwords**
4. اختر **Mail** و **Other device** (اكتب مثلاً: "book platform")
5. انسخ كلمة المرور المكونة من 16 حرفاً
6. هذا هو `EMAIL_APP_PASSWORD`

---

## 3️⃣ رفع المشروع على Vercel

### الخطوات:
1. ارفع المشروع على GitHub:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/book-platform.git
   git push -u origin main
   ```

2. اذهب إلى https://vercel.com وسجّل الدخول بـ GitHub
3. انقر **New Project** واختر الـ repository
4. في **Environment Variables** أضف:

   | Variable | Value |
   |----------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | من Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | من Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | من Supabase (**سري**) |
   | `EMAIL_FROM` | بريدك على Gmail |
   | `EMAIL_APP_PASSWORD` | كلمة مرور التطبيق |
   | `ADMIN_SECRET_KEY` | اختر كلمة مرور قوية (32+ حرف) |
   | `NEXT_PUBLIC_APP_URL` | رابط الموقع من Vercel |

5. انقر **Deploy**

---

## 4️⃣ رفع صفحات الكتاب (192 صفحة)

### تحويل PDF إلى صور:
استخدم أي أداة مثل Adobe Acrobat أو:
```bash
# بـ Python
pip install pdf2image
python3 -c "
from pdf2image import convert_from_path
pages = convert_from_path('book.pdf', dpi=150, fmt='webp')
for i, page in enumerate(pages, 1):
    page.save(f'page-{i:03d}.webp', 'WEBP', quality=85)
print('Done!')
"
```

### رفع الصفحات على Supabase Storage:
**الطريقة الأولى (يدوي للعدد القليل):**
1. اذهب إلى Supabase > Storage > book-pages
2. ارفع الملفات مباشرة

**الطريقة الثانية (سكريبت للـ 192 صفحة):**
```javascript
// upload-pages.js - شغّله محلياً مرة واحدة فقط
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  'YOUR_SUPABASE_URL',
  'YOUR_SERVICE_ROLE_KEY' // مهم: استخدم service role
);

async function uploadPages() {
  for (let i = 1; i <= 192; i++) {
    const filename = `page-${String(i).padStart(3, '0')}.webp`;
    const filepath = path.join('./pages', filename);
    
    if (!fs.existsSync(filepath)) {
      console.log(`⚠️ غير موجود: ${filename}`);
      continue;
    }
    
    const file = fs.readFileSync(filepath);
    const { error } = await supabase.storage
      .from('book-pages')
      .upload(filename, file, {
        contentType: 'image/webp',
        upsert: true,
      });
    
    if (error) {
      console.error(`❌ خطأ في ${filename}:`, error.message);
    } else {
      console.log(`✅ تم رفع ${filename} (${i}/192)`);
    }
    
    // انتظار قليلاً لتجنب الضغط على الـ API
    await new Promise(r => setTimeout(r, 200));
  }
  console.log('🎉 اكتمل الرفع!');
}

uploadPages();
```

---

## 5️⃣ إضافة مشترٍ جديد بعد الدفع

### الخطوات اليومية:
1. المشتري يتواصل معك على واتساب
2. تتحقق من إثبات الأداء
3. تفتح لوحة الأدمين: `https://موقعك.vercel.app/admin`
4. تدخل كلمة مرور الأدمين (`ADMIN_SECRET_KEY`)
5. في **إضافة مشترٍ جديد** تكتب البريد الإلكتروني للمشتري
6. تضغط **إضافة ✓**
7. **انتهى!** - المشتري الآن يمكنه طلب كود الدخول من موقعك

### ماذا يحصل بعدها؟
- المشتري يذهب إلى `https://موقعك.vercel.app/login`
- يدخل بريده الإلكتروني
- يصله كود سري على إيميله خلال ثوانٍ
- يدخل الكود ويبدأ قراءة الكتاب

---

## 6️⃣ اختبار التجربة الكاملة

### خطوات الاختبار:
```
✅ 1. افتح الصفحة الرئيسية - تأكد أنها تظهر بشكل صحيح
✅ 2. أضف إيميلك الشخصي من لوحة الأدمين
✅ 3. اذهب إلى /login وأدخل إيميلك
✅ 4. تحقق من إيميلك - يجب أن يصلك الكود
✅ 5. أدخل الكود في الموقع
✅ 6. تأكد أن القارئ يفتح ويظهر الصفحة الأولى
✅ 7. جرب التنقل بين الصفحات
✅ 8. تحقق من ظهور الـ watermark باسمك
✅ 9. تأكد أن الكليك الأيمن معطل
✅ 10. جرب الفتح من متصفح آخر - يجب أن يغلق الأول
```

---

## 7️⃣ تحديث الإعدادات

### من لوحة الأدمين:
1. اذهب إلى `/admin`
2. اختر تبويب **الإعدادات**
3. يمكنك تغيير:
   - عنوان الكتاب
   - السعر
   - رقم واتساب
   - رقم الإيداع القانوني
   - أسماء وروابط الألعاب

---

## 8️⃣ الصور المطلوبة للموقع

ضع هذه الصور في مجلد `public/images/`:

| الملف | الوصف |
|-------|-------|
| `cover-front.jpg` | صورة الغلاف الأمامي |
| `cover-back.jpg` | صورة الغلاف الخلفي |
| `author.jpg` | صورة الأستاذ |
| `preview/1.jpg` | صورة الصفحة 1 (الفهرس) |
| `preview/24.jpg` | صورة الصفحة 24 |
| `preview/31.jpg` | ... وهكذا |
| ... | (جميع الصور التي يراها الزوار) |

**ملاحظة:** صور المعاينة (preview) تذهب في `public/images/preview/`
وهي مرئية للجميع. صفحات الكتاب الكاملة تُرفع على Supabase Storage فقط.

---

## 🔒 تنبيهات الأمان

### ما يمكن حمايته:
- ✅ منع التحميل المباشر للصفحات
- ✅ منع الكوبي/اللصق
- ✅ منع الكليك الأيمن
- ✅ منع الطباعة
- ✅ إضافة watermark بإيميل المشتري
- ✅ جلسة واحدة فقط لكل مشترٍ
- ✅ حظر المشتري فوراً عند الاشتباه

### ما لا يمكن منعه 100%:
- ❌ **Screenshots** - أي شخص يقدر ياخد صورة لأي صفحة. الحل الوحيد هو الـ watermark الواضح بالإيميل على كل صفحة، بحيث إذا انتشرت الصور يمكن معرفة من سرّبها ومحاسبته.

---

## 📞 الدعم الفني

لأي استفسار تقني، احتفظ بهذه المعلومات:
- رابط المشروع على GitHub
- Project ID من Supabase
- رابط الموقع على Vercel
