# Sport Start — ابدأ رياضتك 🏅

منصة رياضية ثنائية اللغة (عربي RTL + إنجليزي LTR) تجمع دليل الرياضات، اختيار الرياضة المناسبة، التغذية وحساب السعرات، خطط التمرين، دليل النوادي، وكوتش ذكي مدعوم بـ Gemini.

الموقع **Static بالكامل** (HTML + CSS + JavaScript) وبيشتغل بمجرد فتح `index.html` في أي متصفح حديث. ميزات الحساب والكوتش الذكي بتستخدم Supabase (Auth + Edge Function) بدون أي build tool أو framework.

---

## ✨ المميزات

| الصفحة | المحتوى |
| --- | --- |
| `index.html` | الهيرو، إحصائيات، أدوات سريعة، رياضات مميزة، شرح المميزات، خطوات البداية، بانر الكوتش |
| `sports.html` | دليل **30 رياضة**: بحث، فلاتر (جماعية/فردية، داخلي/خارجي، هدف، مستوى، مفضلة)، نافذة تفاصيل كاملة (فوائد، عيوب، عضلات، معدات، سعرات حسب الوزن، نصائح) |
| `chooser.html` | اختبار **7 أسئلة** (هدف، نوع، مكان، ميزانية، شدة، خبرة، أيام) يرتّب الرياضات ويطلع أفضل 3 بنسبة توافق وأسباب الترشيح |
| `nutrition.html` | حاسبة **BMR / TDEE / BMI**، توزيع الماكروز، الماء والوزن الصحي، مولّد نظام غذائي 3/4/5 وجبات (متوازن/بروتين عالي/نباتي)، مكتبة **38 صنف غذائي**، طباعة الخطة |
| `workouts.html` | مولّد خطة أسبوعية حسب الهدف والمستوى وعدد الأيام (جيم أو بيت)، ومكتبة **53 تمرين** بفلترة العضلة والمعدات |
| `gyms.html` | دليل نوادي بفلترة المدينة/الرياضة/السعر، إضافة نادي (يتحفظ محليًا)، حذف النوادي المضافة، اتّصال مباشر |
| الشات بوت | زرار عائم في كل الصفحات، يرد من Gemini بعد تسجيل الدخول (عبر Edge Function آمنة)، ولو المستخدم مش مسجل أو الاتصال فشل بيرد من محرك الموقع المحلي كـ fallback. بيفهم العربي والإنجليزي، ويحفظ المحادثة أثناء التنقل |

مميزات عامة:

- 🌍 تبديل لغة كامل من زرار `EN / AR` في الهيدر: واجهة + بيانات الرياضات والأطعمة والتمارين والنوادي + ردود الكوتش، مع تحويل الاتجاه بين RTL و LTR.
- 🌗 وضع داكن افتراضي + وضع نهاري، محفوظين في `localStorage`.
- ❤️ مفضلة الرياضات محفوظة محليًا.
- 📱 تصميم Responsive كامل + قائمة موبايل + دعم RTL/LTR.
- 🖨️ طباعة نظيفة لخطة التغذية وخطة التمرين.
- 🎨 لوجو SVG متدرّج (`assets/logo.svg`) مستخدم كأيقونة للموقع.

---

## 🚀 التشغيل

1. لو مفيش `config.js` في الجذر، انسخ `config.example.js` إلى `config.js` واملأ `SUPABASE_URL` و`SUPABASE_KEY` (مفتاح publishable/anon فقط، وليس `service_role`).
2. شغّل المشروع من سيرفر محلي:
   ```bash
   npx serve .
   ```
   أو افتح `index.html` مباشرة. ميزات الحساب (تسجيل الدخول والخطط المحفوظة) والكوتش الذكي تحتاج إنترنت وإعداد Supabase.
3. في Supabase Dashboard أضف ضمن Redirect URLs:
   - `https://ayaahmedadel3040-droid.github.io/sport-start/login.html`
   - `https://ayaahmedadel3040-droid.github.io/sport-start/workouts.html`
4. لتفعيل ردود Gemini، اتبع خطوات **إعداد Gemini** في قسم الكوتش تحت.

> لا يحتاج المشروع أي build tool أو framework؛ HTML/CSS/JS عادي وينشر مباشرة على GitHub Pages. `config.js` بيحتوي على مفتاح Supabase publishable/anon العام فقط، وممنوع وضع `GEMINI_API_KEY` فيه أو في أي ملف فرونت.

---

## 📁 هيكل المشروع

```
sport-start/
├── index.html
├── sports.html
├── chooser.html
├── nutrition.html
├── workouts.html
├── gyms.html
├── saved.html
├── login.html
├── login.css
├── login.js
├── logo.html
├── config.js              # إعدادات Supabase العامة (publishable/anon فقط)
├── config.example.js      # نسخة فاضية للتوثيق
├── supabase-security.sql  # RLS لجدول workout_plans
├── README.md
├── assets/
│   ├── logo.svg
│   ├── css/
│   │   ├── style.css        # التصميم الأساسي والمكوّنات المشتركة
│   │   └── extras.css       # مكوّنات الصفحات الداخلية + قواعد الطباعة
│   └── js/
│       ├── data.js          # SPORTS (30) + FOODS (38) + EXERCISES (53) + GYMS_SEED (12)
│       ├── data-en.js       # النسخة الإنجليزية لنفس البيانات (بنفس المفاتيح)
│       ├── i18n.js          # محرك الترجمة، قاموس الواجهة، تبديل اللغة والاتجاه
│       ├── app.js           # SS: أدوات، تخزين، Toast، Modal، حسابات، ثيم، مفضلة
│       ├── db.js            # عميل Supabase موحّد (Auth + Functions)
│       ├── chatbot.js       # واجهة الكوتش + استدعاء Edge Function + fallback محلي
│       ├── home.js
│       ├── sports.js
│       ├── chooser.js
│       ├── nutrition.js
│       ├── workouts.js
│       └── gyms.js
├── supabase/
│   ├── config.toml          # إعداد Supabase CLI (verify_jwt = true للدالة)
│   └── functions/
│       └── chat/
│           └── index.ts     # Edge Function: JWT + CORS + Gemini
└── tools/
    └── check-links.js       # فحص روابط الصفحات والملفات (اختياري للتطوير)
```

### ترتيب تحميل السكربتات

في كل صفحة فيها الشات:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="./config.js"></script>
<script src="assets/js/db.js"></script>
<script src="assets/js/data.js"></script>
<script src="assets/js/data-en.js"></script>
<script src="assets/js/i18n.js"></script>
<script src="assets/js/app.js"></script>
<script src="assets/js/chatbot.js"></script>
<script src="assets/js/PAGE.js"></script>
```

لسه بترتيب كلاسيكي (مش `type="module"`) عشان يشتغل من `file://` مباشرة. كائن `SS` العالمي هو نقطة الوصول لكل الدوال المشتركة، و`SSI18N` مسؤول عن اللغة والترجمة.

---

## 🌍 اللغة (عربي / إنجليزي)

- اللغة الافتراضية عربي (`dir="rtl"`)، والتبديل من زرار `EN / AR` في الهيدر بيمشي على كل الصفحات.
- الاختيار بيتحفظ في `localStorage` تحت `ss_lang`، وبيتنقل معاك بين الصفحات.
- في وضع الإنجليزي بيتم تحويل `<html>` لـ `lang="en"` و`dir="ltr"`، والخط بيتغير لـ Outfit.
- ترجمة **الواجهة الثابتة** من قاموس `DICT` جوّه `i18n.js` (مع `PATTERNS` للجمل المتغيرة).
- ترجمة **البيانات** (رياضات/أطعمة/تمارين/نوادي) بتتدمج من `data-en.js` جوّه `window.SPORT_DATA` قبل تشغيل سكربتات الصفحات.
- أي نص جديد في HTML: ضيفه في `DICT` (عربي → إنجليزي). وللنصوص الديناميكية استخدم `SS.t('نص عربي')` أو `SSI18N.t()`.
- تقدر تفتح أي صفحة مباشرة بالإنجليزي بإضافة `?lang=en` للرابط (مفيد للتجربة أو مشاركة لينك إنجليزي).

---

## 🧠 إزاي بيشتغل الكوتش؟

- **Gemini هو المسار الأساسي** للمستخدم المسجل: الشات بيبعت سجل المحادثة إلى Supabase Edge Function اسمها `chat`، والدالة بتتحقق من JWT المستخدم وترسل الطلب لـ Gemini بمفتاح محفوظ في Secret على السيرفر.
- مفتاح `GEMINI_API_KEY` **غير موجود في أي ملف فرونت** ولا في `config.js` ولا في المستودع. مكانه الوحيد هو Supabase Secrets.
- لو المستخدم مش مسجل دخول، أو الاتصال بالدالة فشل، أو وصل لحد الرسائل: بيظهر تنبيه واضح، والكوتش بيرد من **محرك الموقع المحلي (Rule-based)** كـ fallback عشان تفضل الصفحة مفيدة.
- محرك الـ fallback بيفهم العربي والإنجليزي: بيطبّع النص (تشكيل، همزات، تاء مربوطة) ويدوّر على أسماء الرياضات ومرادفاتها بأي لغة.
- عنده ردود جاهزة: رياضة معينة، مميزات، عيوب، سعرات، مقارنة بين رياضتين، خسارة/زيادة وزن، بروتين، سعرات، مياه، إصابات، راحة، إحماء، رمضان، أطفال، نساء، نوادي، أسعار، خطط تمرين، وأسئلة عن الموقع.
- أزرار الاقتراحات (Chips) وأي عنصر فيه `data-ask="..."` بيفتح الشات ويسأل السؤال تلقائيًا.
- المحادثة بتتحفظ في `sessionStorage` فبتفضل موجودة وانت بتتنقل بين الصفحات، وبتتصفّر تلقائيًا لو غيّرت اللغة عشان الردود تفضل بنفس اللغة.

### 🔐 إعداد Gemini (مرة واحدة)

1. ثبّت Supabase CLI وسجّل الدخول:
   ```bash
   supabase login
   ```
2. اربط المشروع (ملف `supabase/config.toml` جاهز في المستودع، فمش محتاج `supabase init`):
   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   ```
3. اضبط المفتاح كـ Secret (استبدل `YOUR_GEMINI_API_KEY` بمفتاحك الحقيقي — لا تكتبه في أي ملف):
   ```bash
   supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
   ```
   اختياري:
   ```bash
   supabase secrets set GEMINI_MODEL=gemini-2.5-flash
   supabase secrets set ALLOWED_ORIGINS=https://ayaahmedadel3040-droid.github.io
   ```
4. انشر الدالة:
   ```bash
   supabase functions deploy chat
   ```
5. تأكد من الأسرار المنشورة:
   ```bash
   supabase secrets list
   ```

> **CORS:** الدالة بتسمح افتراضيًا بـ `https://ayaahmedadel3040-droid.github.io` فقط (أصل الموقع بدون `/sport-start`). للتطوير المحلي ضيف الأصل المحلي لقيمة `ALLOWED_ORIGINS`، مثال: `https://ayaahmedadel3040-droid.github.io,http://localhost:3000`. لو غيّرت الدومين، حدّث القيمة بنفس الصيغة بدون مسار.
>
> **JWT:** الدالة بتتحقق من `Authorization: Bearer <access_token>` بنفسها وبترجع `401` لو المستخدم مش مسجل. إعداد `verify_jwt` الافتراضي في Supabase مفعّل كطبقة حماية إضافية.
>
> **ملاحظة:** لو واجهت مشكلة CORS في طلب الـ preflight فقط، انشر بـ `supabase functions deploy chat --no-verify-jwt` لأن الدالة نفسها بتتحقق من الـ JWT. لكن الأفضل تسيب الإعداد الافتراضي شغال.

---

## 🗃️ البيانات

- كل الرياضات والأطعمة والتمارين في `assets/js/data.js` (عربي) و`assets/js/data-en.js` (إنجليزي) المصدر عبر `window.SPORT_DATA` بعد الدمج.
- لإضافة رياضة جديدة: ضيف عنصر في `SPORTS` بنفس الحقول الموجودة (خصوصًا `goals`, `met`, `aliases`)، وضيف الترجمة الإنجليزية بنفس `id` في `data-en.js`.
- لإضافة تمرين: ضيفه في `EXERCISES` بحقول `name, group, equip, level, sets, tip`، والترجمة بنفس الاسم العربي في `data-en.js`.
- لإضافة طعام: ضيفه في `FOODS` بحقول `name, serving, cal, p, c, f, meals, tags`، والترجمة بنفس الاسم العربي في `data-en.js`.

حقوق الحقول بالتفصيل موجودة في أول الملف.

> ⚠️ **بيانات النوادي في `GYMS_SEED` تجريبية للعرض فقط** (`demo: true`) وليست أسماء حقيقية. النوادي اللي بيضيفها المستخدم بتتحفظ في `localStorage` على جهازه فقط.

---

## ⚠️ تنبيه

المحتوى توعوي وتعليمي عام، والحسابات (سعرات/ماكروز/BMI) تقديرية. مش بديل عن استشارة طبيب أو أخصائي تغذية أو مدرب معتمد، خصوصًا مع أي حالة صحية أو إصابة أو حمل.

---

© 2026 Sport Start — كل الحقوق محفوظة.
