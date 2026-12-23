# Sport Start — ابدأ رياضتك 🏅

منصة رياضية ثنائية اللغة (عربي RTL + إنجليزي LTR) تجمع دليل الرياضات، اختيار الرياضة المناسبة، التغذية وحساب السعرات، خطط التمرين، دليل النوادي، وكوتش ذكي تفاعلي بالأزرار (Quick Replies).

الموقع **Static بالكامل** (HTML + CSS + JavaScript) وبيشتغل بمجرد فتح `index.html` أو نشره على GitHub Pages. الشات بوت **Frontend فقط** (مفيش أي استدعاء API خارجي أو مفاتيح ذكاء اصطناعي)، وميزات الحساب بتستخدم Supabase (Auth + Database) بدون أي build tool أو framework.

---

## ✨ الصفحات والمميزات

| الصفحة | المحتوى |
| --- | --- |
| `index.html` | الهيرو، إحصائيات، أدوات سريعة، رياضات مميزة، شرح المميزات، خطوات البداية، بانر الكوتش |
| `sports.html` | دليل **30 رياضة**: بحث، فلاتر (جماعية/فردية، داخلي/خارجي، هدف، مستوى، مفضلة)، نافذة تفاصيل كاملة (فوائد، عيوب، عضلات، معدات، سعرات حسب الوزن، نصائح) |
| `chooser.html` | اختبار **7 أسئلة** (هدف، نوع، مكان، ميزانية، شدة، خبرة، أيام) يرتّب الرياضات ويطلع أفضل 3 بنسبة توافق وأسباب الترشيح |
| `nutrition.html` | حاسبة **BMR / TDEE / BMI**، توزيع الماكروز، الماء والوزن الصحي، مولّد نظام غذائي 3/4/5 وجبات (متوازن/بروتين عالي/نباتي)، مكتبة **38 صنف غذائي**، طباعة الخطة |
| `workouts.html` | مولّد خطة أسبوعية حسب الهدف والمستوى وعدد الأيام (جيم أو بيت)، مكتبة **53 تمرين** بفلترة العضلة والمعدات، وحفظ الخطة في الحساب |
| `gyms.html` | دليل نوادي بفلترة المدينة/الرياضة/السعر، إضافة نادي (يتحفظ محليًا)، حذف النوادي المضافة، اتّصال مباشر |
| `saved.html` | خطط التمرين المحفوظة في حساب المستخدم مع حذف الخطة (يتطلب تسجيل الدخول) |
| `login.html` | تسجيل الدخول / إنشاء حساب / استعادة كلمة المرور، مع دعم `next` للرجوع للصفحة المطلوبة |
| الهيدر المشترك | هيدر واحد متطابق على كل الصفحات مع حالة الحساب (دخول/خروج) وقائمة الحساب وتبديل اللغة والوضع الليلي/النهاري وقائمة الموبايل |
| الكوتش | زرار عائم في كل الصفحات، محادثة تفاعلية بأزرار سريعة + إدخال أرقام داخل الفقاعة، بدون أي API خارجي |

مميزات عامة:

- 🌍 تبديل لغة كامل من زرار `EN / AR` في الهيدر: واجهة + بيانات الرياضات والأطعمة والتمارين والنوادي + الكوتش + الهيدر، مع تحويل الاتجاه بين RTL و LTR.
- 🌗 وضع داكن افتراضي + وضع نهاري، محفوظين في `localStorage`.
- ❤️ مفضلة الرياضات محفوظة محليًا.
- 📱 تصميم Responsive كامل + قائمة موبايل + دعم RTL/LTR.
- 🖨️ طباعة نظيفة لخطة التغذية وخطة التمرين.
- 🎨 لوجو SVG متدرّج (`assets/logo.svg`) مستخدم كأيقونة للموقع.
- 🔐 صفحات `login.html` و`saved.html` بتشتغل بـ CSP صارم بدون `'unsafe-inline'` (مفيش سكربتات أو ستايلات inline).

---

## 🤖 الكوتش الذكي (Client-side بالكامل)

الكوتش في `assets/js/chatbot.js` شغّال محليًا بالكامل: مفيش أي اتصال بسيرفر ذكاء اصطناعي، ومفيش أي مفاتيح API.

### طريقة التفاعل

- **مفيش إدخال نص حر**: كل رسالة من البوت وراها أزرار ردود سريعة (Quick Replies) قابلة للضغط.
- الضغط على أي زرار بيضيف فقاعة المستخدم ثم رد البوت المناسب.
- زرار **↩ رجوع** و**🏠 القائمة الرئيسية** ظاهرين دايمًا أسفل المحادثة، وبيتعطلوا (disabled) لما يكونوا مش متاحين.
- الأزرار بتتلتف على شاشات الموبايل بدون scroll أفقي.
- التصميم: زرار عائم (FAB)، لوحة بتفتح وتقفل بسلاسة، فقاعات واضحة، تأثيرات hover/press.

### القائمة الرئيسية

- 🔥 **احسب سعراتي** — حاسبة داخل البوت.
- 💪 **تمارين** — الهدف ← العضلة ← المستوى ← تمارين من `SPORT_DATA.EXERCISES` (مع رابط لمكتبة التمارين لو فيه المزيد).
- 📋 **خططي المحفوظة** — تفتح `saved.html` بعد التأكد من تسجيل الدخول.
- 🔖 **المحفوظات** — عرض المفضلة وإضافة/إزالة رياضة منها.
- 👤 **حسابي** — بيانات الحساب وهدف السعرات اليومي المحفوظ.
- 🌐 **تغيير اللغة** — تبديل عربي/إنجليزي.

### حاسبة السعرات داخل البوت

1. الجنس (ذكر/أنثى) ← العمر (10–100) ← الطول (100–250 سم) ← الوزن (30–300 كجم) ← النشاط (خامل/خفيف/متوسط/عالي/شديد) ← الهدف (خسارة/حفاظ/زيادة).
2. الحقول الرقمية بتبان **داخل فقاعة البوت** مع زرار «تأكيد»، وبتتحقق من المدى برسائل خطأ واضحة.
3. الحساب بيعيد استخدام نفس دوال الموقع في `assets/js/app.js`:
   - `SS.bmr`, `SS.tdee`, `SS.activity` (معاملات 1.2 / 1.375 / 1.55 / 1.725 / 1.9), `SS.macros`.
   - السعرات المستهدفة = `Math.round((tdee + adj) / 5) * 5` حيث `adj` = −500 للخسارة، 0 للحفاظ، +300 للزيادة.
   - الحد الأدنى الآمن: 1500 للذكور و1200 للإناث (مع ملحوظة لو الهدف اترفع للحد الآمن).
   - الماكروز: `SS.macros(target, weight, goalAdj > 0 ? 'gain' : 'loss')`.
4. النتيجة بتعرض BMR و TDEE والهدف والماكروز + تنبيه إخلاء مسؤولية، ومعاها أزرار:
   - 💾 **احفظ سعراتي كهدف في حسابي** (يتطلب تسجيل الدخول، وبيحفظ في جدول `profiles`).
   - 🧮 **افتح صفحة حاسبة السعرات** (`nutrition.html#calculator`).
   - 🔄 **احسب تاني**.

### حالة المحادثة والتنقل

- الحالة والسجل وحالة الفتح محفوظين في `sessionStorage` (`ss_bot_state_v1` و`ss_bot_open`)، فالمحادثة بتكمل وانت بتتنقل بين الصفحات.
- لو اللغة الحالية مختلفة عن لغة المحادثة المحفوظة، السجل بيتمسح ويبدأ البوت من جديد بنفس اللغة الجديدة (مع إبقاء اللوحة مفتوحة لو كانت مفتوحة).
- عند تغيير الصفحة/الرجوع/القائمة الرئيسية، أي حقل إدخال قديم بيتقفل ويتشال عشان مايبقاش فيه أكتر من حقل شغّال.
- أي إجراء محتاج تسجيل دخول (حفظ السعرات، خططي المحفوظة، بعض أزرار الحساب) بيرد برسالة + زرار **🔐 تسجيل الدخول** لما المستخدم مش مسجل.

### التوسعة والترجمة

- `assets/js/bot-actions.js` فيه خريطة `action → function` (`window.SSBotActions`) وقائمة أوامر جاهزة: فتح الصفحات (`openPage`, `openHome`, `openSports`, `openChooser`, `openCalculator`, `openMealPlan`, `openWorkoutGenerator`, `openWorkoutLibrary`, `openGyms`, `openSaved`)، فلترة المحتوى (`filterSports`, `filterExercises`)، المفضلة (`addFavorite`, `removeFavorite`, `toggleFavorite`)، حفظ السعرات (`saveCalories`)، جلب الحساب (`getCurrentUser`, `getProfile`, `onAuthChange`)، المساعدة في تسجيل الدخول (`loginUrl`, `login`)، وفتح الحساب (`openAccount`).
- لإضافة أمر جديد: `SSBotActions.register('اسم_الأمر', function (payload) { ... })` واستخدمه في البوت (`action: 'run', name: 'اسم_الأمر', payload: ...`).
- كل نصوص البوت والهيدر والصفحات المحمية في ملف ترجمة واحد: `assets/js/bot-i18n.js` (بيعرّض `window.SSBOT_I18N` و`window.SSBOT_T(key, vars)`)، بنسختين عربي/إنجليزي.
- الأمان: كل نص جاي من المستخدم أو البيانات بيترسم بـ DOM APIs و`textContent` فقط، مفيش `innerHTML`.

---

## 🧭 الهيدر المشترك والحساب

- نفس `<header class="site-header">` بالحرف على كل الصفحات، و`assets/js/navbar.js` هو المسؤول عن جزء الحساب، و`initShell()` في `app.js` بتعلّم رابط الصفحة الحالية (`.active` + `aria-current="page"`).
- **وانت مش مسجل:** بيظهر رابط «تسجيل الدخول» وبيوديك لـ `login.html?next=<الصفحة الحالية>`.
- **وانت مسجل:** بيظهر أفاتار (لو الصورة `data:` فقط، وإلا الحرف الأول في دايرة) + اسم العرض (`user_metadata.full_name` ← `name` ← `display_name` ← `profiles.full_name` ← أول جزء من الإيميل)، وتحتهم قائمة منسدلة فيها: حسابي / الملف الشخصي، خططي المحفوظة (`saved.html`)، المحفوظات (`sports.html?filter=fav`)، تغيير اللغة، تسجيل الخروج.
- القائمة بتتقفل بالضغط برّه أو بـ `Esc`، ومتاحة بالكيبورد (ArrowUp/Down/Home/End/Tab/focus)، ومتجاوبة على الموبايل.
- **حالة المصادقة** بتتحدث في كل الصفحات عبر `onAuthStateChange`، وبيظهر Skeleton تحميل بدل زرار الدخول لحد ما الحالة تتحسم (من غير وميض).
- **نافذة «حسابي»** بتقرأ `profiles` وبتعرض هدف السعرات اليومي أو رسالة إنه لسه مش محدد، مع اختصار لحاسبة السعرات.
- **تسجيل الخروج** بينادي `supabase.auth.signOut()` ثم يوديك `login.html`.
- في `login.html` فيه زرارين لغة: `#langToggle` في الهيدر المشترك و`#authLangToggle` جوّه الكارت، والاتنين بيبدّلوا اللغة عن طريق `SSI18N.setLang`.

### تدفّق تسجيل الدخول و`next`

- `login.js` بيتحقق من `next` بقائمة صفحات مسموحة (`index.html`, `sports.html`, `chooser.html`, `nutrition.html`, `workouts.html`, `gyms.html`, `saved.html`) وبيرفض أي دومين تاني أو مسار غريب (بروتوكول، رابط بروتوكول-نسبي، `\`)، مع الحفاظ على الـ query/hash.
- الافتراضي بعد الدخول/إنشاء الحساب: `workouts.html` (ومعاه `lang=en` لو الواجهة إنجليزي).
- `emailRedirectTo` في إنشاء الحساب بيحترم `next` أو يكون `workouts.html` افتراضيًا.
- المستخدم المسجل بالفعل لو فتح `login.html` بيتحوّل تلقائيًا للصفحة المطلوبة أو `workouts.html`، **إلا** لو كان راجع من رابط استعادة كلمة المرور (`type=recovery` أو `error_description` أو `code` في الـ query/hash) أو حدث `PASSWORD_RECOVERY` فيكمّل في صفحة إعادة التعيين.
- الصفحات المحمية (`saved.html` وحفظ الخطة في `workouts.html`) بتوجّه لـ `login.html?next=...` وترجّعك لنفس الصفحة بعد الدخول.

### سكربتات الصفحات

- `assets/js/saved.js`: عرض/حذف الخطط المحفوظة، DOM فقط، وبدون أي كود inline.
- `assets/js/save-plan.js`: حفظ خطة التمرين من `workouts.html` في جدول `workout_plans` (اتنقل من inline script).
- `assets/js/bot-i18n.js`: ترجمة البوت/الهيدر/الصفحات المحمية.
- `assets/js/bot-actions.js`: أوامر البوت + حالة المصادقة المشتركة + `saveCalories` (upsert في `profiles`).
- `assets/js/navbar.js`: الهيدر الديناميكي ونافذة الحساب.
- `assets/js/theme-init.js`: تحميل مبكر للثيم/اللغة في الصفحات ذات CSP الصارم.

---

## 🚀 التشغيل والإعداد

1. لو مفيش `config.js` في الجذر، انسخ `config.example.js` إلى `config.js` واملأ `SUPABASE_URL` و`SUPABASE_KEY` (مفتاح publishable/anon العام فقط، وليس `service_role`). **ممنوع** وضع أي مفتاح ذكاء اصطناعي أو سري في `config.js` أو أي ملف فرونت.
2. شغّل المشروع من سيرفر محلي:
   ```bash
   npx serve .
   ```
   أو افتح على GitHub Pages. ميزات الحساب (تسجيل الدخول، حفظ الخطة، الخطط المحفوظة، حفظ هدف السعرات) تحتاج إنترنت وإعداد Supabase.
3. في Supabase Dashboard → Authentication → URL Configuration، ضيف ضمن Redirect URLs:
   - `https://ayaahmedadel3040-droid.github.io/sport-start/login.html`
   - `https://ayaahmedadel3040-droid.github.io/sport-start/workouts.html`
4. نفّذ ملفات SQL المطلوبة يدويًا في SQL Editor (مش بتتنفذ تلقائيًا):
   - `supabase/migrations/20261223000000_profiles_target_calories.sql` — بيعمل/يكمّل جدول `profiles` بأعمدة هدف السعرات (`target_calories`, `bmr`, `tdee`, `protein_g`, `carbs_g`, `fat_g`, `goal`, `activity`, `sex`, `age`, `height_cm`, `weight_kg`, `updated_at`) مع تفعيل RLS وسياسات per-user (select/insert/update لصاحب الصف فقط) وtrigger لتحديث `updated_at` وtrigger لإنشاء صف بروفايل للمستخدم الجديد.
   - `supabase-security.sql` — RLS لجدول `workout_plans` (لو لسه مش مطبّق).

> المشروع مش محتاج أي build tool أو framework؛ HTML/CSS/JS عادي وينشر مباشرة على GitHub Pages، وكل المسارات نسبية.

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
├── login.css              # ستايل صفحة الدخول (مع تجاوزات للهيدر المشترك والوضع النهاري)
├── login.js               # منطق الدخول/التسجيل/الاستعادة + next + التحويل التلقائي
├── logo.html              # صفحة معاينة اللوجو (اختيارية)
├── config.js              # إعدادات Supabase العامة (publishable/anon فقط)
├── config.example.js      # نسخة فاضية للتوثيق
├── supabase-security.sql  # RLS لجدول workout_plans
├── README.md
├── assets/
│   ├── logo.svg
│   ├── css/
│   │   ├── style.css        # التصميم الأساسي + الهيدر + البوت + الحساب + الخطط المحفوظة
│   │   └── extras.css       # مكوّنات الصفحات الداخلية + قواعد الطباعة
│   └── js/
│       ├── data.js          # SPORTS (30) + FOODS (38) + EXERCISES (53) + GYMS_SEED (12)
│       ├── data-en.js       # النسخة الإنجليزية لنفس البيانات (بنفس المفاتيح)
│       ├── db.js            # عميل Supabase موحّد (window.ssDb)
│       ├── i18n.js          # محرك الترجمة، قاموس الواجهة، تبديل اللغة والاتجاه (SSI18N)
│       ├── app.js           # SS: أدوات، تخزين، Toast، Modal، حسابات، ثيم، مفضلة، initShell
│       ├── bot-i18n.js      # ترجمة البوت والهيدر والصفحات المحمية (SSBOT_I18N / SSBOT_T)
│       ├── bot-actions.js   # خريطة أوامر البوت + حالة المصادقة + حفظ السعرات (SSBotActions)
│       ├── navbar.js        # حالة الحساب في الهيدر + القائمة + نافذة حسابي (SSNAVBAR)
│       ├── chatbot.js       # الكوتش التفاعلي بالأزرار + الحاسبة + التمارين + المفضلة
│       ├── theme-init.js    # تحميل مبكر للثيم/اللغة (للصفحات ذات CSP الصارم)
│       ├── home.js
│       ├── sports.js        # يدعم ?filter= (منها fav)
│       ├── chooser.js
│       ├── nutrition.js
│       ├── workouts.js      # يدعم ?group= و ?equip= لمكتبة التمارين
│       ├── save-plan.js     # حفظ خطة التمرين في الحساب
│       ├── gyms.js
│       └── saved.js         # عرض/حذف الخطط المحفوظة
├── supabase/
│   └── migrations/
│       └── 20261223000000_profiles_target_calories.sql
└── tools/
    └── check-links.js       # فحص الروابط والملفات وترتيب السكربتات (اختياري للتطوير)
```

### ترتيب تحميل السكربتات

في كل الصفحات بنفس الترتيب (سكربتات كلاسيكية مش `type="module"` عشان تشتغل من `file://`):

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="./config.js"></script>
<script src="assets/js/db.js"></script>
<script src="assets/js/data.js"></script>
<script src="assets/js/data-en.js"></script>
<script src="assets/js/i18n.js"></script>
<script src="assets/js/app.js"></script>
<script src="assets/js/bot-i18n.js"></script>
<script src="assets/js/bot-actions.js"></script>
<script src="assets/js/navbar.js"></script>
<script src="assets/js/chatbot.js"></script>
<script src="assets/js/PAGE.js"></script>
```

- في `saved.html` و`login.html` (CSP صارم) فيه `assets/js/theme-init.js` أول حاجة قبل سكربت Supabase، وفي `workouts.html` بيتحمّل `assets/js/save-plan.js` بعد `workouts.js`، وفي `login.html` بيتحمّل `login.js` في الآخر.
- كائن `SS` العالمي هو نقطة الوصول للدوال المشتركة، و`SSI18N` مسؤول عن اللغة والترجمة، و`SSBotActions`/`SSNAVBAR`/`SSChatbot` للبوت والهيدر.

---

## 🌍 اللغة (عربي / إنجليزي)

- اللغة الافتراضية عربي (`dir="rtl"`)، والتبديل من زرار `EN / AR` في الهيدر بيمشي على كل الصفحات.
- الاختيار بيتحفظ في `localStorage` تحت `ss_lang`، وبيتنقل معاك بين الصفحات (`SSI18N.setLang` بينقل بـ `?lang=`).
- في وضع الإنجليزي بيتم تحويل `<html>` لـ `lang="en"` و`dir="ltr"`، والخط بيتغير لـ Outfit.
- ترجمة **الواجهة الثابتة** من قاموس `DICT` جوّه `i18n.js` (مع `PATTERNS` للجمل المتغيرة)، وترجمة البوت/الهيدر/الصفحات المحمية من `bot-i18n.js`.
- ترجمة **البيانات** (رياضات/أطعمة/تمارين/نوادي) بتتدمج من `data-en.js` جوّه `window.SPORT_DATA` قبل تشغيل سكربتات الصفحات.
- أي نص جديد في HTML: ضيفه في `DICT` (عربي → إنجليزي). وللبوت والهيدر ضيفه في `bot-i18n.js`. للنصوص الديناميكية استخدم `SS.t('نص عربي')` أو `SSBOT_T('key')` أو `SSI18N.t()`.
- تقدر تفتح أي صفحة مباشرة بالإنجليزي بإضافة `?lang=en` للرابط.

### باراميترات مفيدة

- `sports.html?filter=fav` (أو `team|solo|indoor|outdoor|loss|muscle|beginner|all`) — يفتح الفلتر المطلوب مباشرة.
- `workouts.html?group=chest&equip=home#library` — يفلتر مكتبة التمارين بالعضلة/المعدات (القيم المسموحة: `chest,back,legs,shoulders,arms,core,cardio,fullbody` و`gym,home,body,none`).
- `login.html?next=saved.html` — يرجّع المستخدم للصفحة دي بعد الدخول (لو ضمن الصفحات المسموحة).

---

## 🛡️ الأمان وملاحظات CSP

- **صفحات CSP الصارم** (`login.html`, `saved.html`): `script-src 'self' https://cdn.jsdelivr.net` و`style-src 'self' https://fonts.googleapis.com` بدون `'unsafe-inline'`، مفيش أي inline script أو style attribute أو event handler، والثيم بيتحمّل من `assets/js/theme-init.js`.
- باقي الصفحات CSP بيسمح بـ `'unsafe-inline'` وبيحتوي على سكربت مبكر صغير للثيم/اللغة فقط.
- مفيش أي مفاتيح سرية في الفرونت: `config.js` بيحتوي فقط رابط Supabase والمفتاح العام (anon/publishable)، والحماية الحقيقية للبيانات عبر RLS وسياسات per-user في SQL.
- التحقق من `next` في `login.js` وفي `SSBotActions.safeRelative` بيمنع التحويل لأي أصل خارجي أو مسار غير مسموح.
- كل النصوص الديناميكية بتترسم بـ `textContent`/DOM APIs، ومفيش `innerHTML`.
- الصورة الرمزية في الهيدر بتتقبل `data:` فقط.

---

## 🗃️ البيانات

- كل الرياضات والأطعمة والتمارين في `assets/js/data.js` (عربي) و`assets/js/data-en.js` (إنجليزي) المصدر عبر `window.SPORT_DATA` بعد الدمج.
- لإضافة رياضة جديدة: ضيف عنصر في `SPORTS` بنفس الحقول الموجودة (خصوصًا `goals`, `met`, `aliases`)، وضيف الترجمة الإنجليزية بنفس `id` في `data-en.js`.
- لإضافة تمرين: ضيفه في `EXERCISES` بحقول `name, group, equip, level, sets, tip`، والترجمة بنفس الاسم العربي في `data-en.js`.
- لإضافة طعام: ضيفه في `FOODS` بحقول `name, serving, cal, p, c, f, meals, tags`، والترجمة بنفس الاسم العربي في `data-en.js`.

حقوق الحقول بالتفصيل موجودة في أول الملف.

> ⚠️ **بيانات النوادي في `GYMS_SEED` تجريبية للعرض فقط** (`demo: true`) وليست أسماء حقيقية. النوادي اللي بيضيفها المستخدم بتتحفظ في `localStorage` على جهازه فقط.

---

## 🧪 اختبار سريع

```bash
# فحص صياغة السكربتات
node --check assets/js/chatbot.js
node --check assets/js/navbar.js
node --check assets/js/bot-actions.js
node --check assets/js/bot-i18n.js
node --check assets/js/saved.js
node --check assets/js/save-plan.js
node --check login.js

# فحص الروابط والملفات وترتيب السكربتات (المتوقع: "problems": [])
node tools/check-links.js
```

اختبار يدوي مقترح في المتصفح:

1. افتح `index.html` وجرّب الكوتش: القائمة الرئيسية ← احسب سعراتي (مثال: ذكر، 30 سنة، 175 سم، 70 كجم، نشاط متوسط، حفاظ ← BMR 1649، TDEE 2556، هدف 2555).
2. جرّب الرجوع والقائمة الرئيسية أثناء خطوة إدخال رقم، وتأكد إن الحقول القديمة اختفت.
3. سجّل الدخول وتأكد من ظهور الاسم/الأفاتار والقائمة المنسدلة، وجرّب «خططي المحفوظة» و«المحفوظات» و«تسجيل الخروج».
4. بدّل اللغة واتأكد إن المحادثة بتعيد البدء باللغة الجديدة، وإن الهيدر والبوت والصفحات المحمية بيترجموا.
5. جرّب فتح `saved.html` و`login.html` واتأكد إن الـ Console مفيهوش أخطاء CSP.

---

## ⚠️ تنبيه

المحتوى توعوي وتعليمي عام، والحسابات (سعرات/ماكروز/BMI) تقديرية. مش بديل عن استشارة طبيب أو أخصائي تغذية أو مدرب معتمد، خصوصًا مع أي حالة صحية أو إصابة أو حمل.

---

© 2026 Sport Start — كل الحقوق محفوظة.
