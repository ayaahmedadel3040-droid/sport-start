/* =========================================================
   Sport Start — i18n (Arabic default / English optional)
   Loaded after data.js + data-en.js and before app.js.
   ========================================================= */
window.SSI18N = (function () {
  const EN = 'en';
  const AR = 'ar';

  let lang = AR;
  try {
    /* ?lang=en في الرابط يغلب المحفوظ — مفيد للمشاركة وللتجربة */
    const queryLang = new URLSearchParams(location.search).get('lang');
    const saved = JSON.parse(localStorage.getItem('ss_lang'));
    if (queryLang === EN || queryLang === AR) {
      lang = queryLang;
      try { localStorage.setItem('ss_lang', JSON.stringify(lang)); } catch (e) {}
    } else if (saved === EN || saved === AR) lang = saved;
  } catch (e) {}

  const isEn = () => lang === EN;

  /* ---------- Static UI dictionary: Arabic → English ---------- */
  const DICT = {
    /* brand + shell */
    'ابدأ رياضتك': 'Start your sport',
    'الرئيسية': 'Home',
    'الرياضات': 'Sports',
    'اختار رياضتك': 'Find your sport',
    'التغذية': 'Nutrition',
    'التمارين': 'Workouts',
    'النوادي': 'Gyms',
    'دليل الرياضات': 'Sports guide',
    'النوادي والجيمات': 'Gyms & clubs',
    'حاسبة السعرات': 'Calorie calculator',
    'مولّد النظام الغذائي': 'Meal plan generator',
    'مولّد التمرين': 'Workout generator',
    'مكتبة التمارين': 'Exercise library',
    'ابدأ الآن': 'Get started',
    'اختبار الرياضة': 'Sport quiz',
    'نظام غذائي': 'Meal plan',
    'خطة تمرين': 'Workout plan',
    'اسأل الكوتش': 'Ask the coach',
    'اسأل الكوتش ←': 'Ask the coach →',
    '💬 اسأل الكوتش': '💬 Ask the coach',
    '💬 افتح المحادثة': '💬 Open chat',
    'الموقع': 'Site',
    'الأدوات': 'Tools',
    'Sport Start — كل الحقوق محفوظة.': 'Sport Start — All rights reserved.',
    'المحتوى توعوي وليس بديلًا عن استشارة طبية متخصصة.': 'Educational content only — not a substitute for professional medical advice.',
    'Sport Start الرئيسية': 'Sport Start home',
    'شعار Sport Start': 'Sport Start logo',
    'القائمة الرئيسية': 'Main menu',
    'تبديل الوضع': 'Toggle theme',
    'فتح القائمة': 'Open menu',
    'تفعيل الوضع الليلي': 'Enable dark mode',
    'تفعيل الوضع النهاري': 'Enable light mode',
    'منصتك العربية المتكاملة لاختيار الرياضة المناسبة، التغذية الذكية، وخطط التمرين — مع كوتش ذكي في أي وقت.':
      'Your all-in-one platform for choosing the right sport, smart nutrition and workout plans — with a smart coach anytime.',

    /* page titles */
    'Sport Start | ابدأ رحلتك الرياضية من هنا': 'Sport Start | Start your fitness journey here',
    'دليل الرياضات | Sport Start': 'Sports Guide | Sport Start',
    'اختار رياضتك | Sport Start': 'Find Your Sport | Sport Start',
    'التغذية وحاسبة السعرات | Sport Start': 'Nutrition & Calorie Calculator | Sport Start',
    'خطط التمارين | Sport Start': 'Workout Plans | Sport Start',
    'النوادي والجيمات | Sport Start': 'Gyms & Clubs | Sport Start',
    'Sport Start منصة رياضية متكاملة: دليل كل الرياضات، اختيار الرياضة المناسبة، حاسبة السعرات، نظام غذائي، خطط تمرين، نوادي وجيمات، وكوتش ذكي يجاوبك في أي وقت.':
      'Sport Start is an all-in-one sports platform: a guide to every sport, sport matching, a calorie calculator, meal plans, workout plans, gyms and clubs, and a smart coach that answers anytime.',
    'دليل شامل لـ 30 رياضة: الفوائد، العيوب، العضلات، المعدات، السعرات الحرارية، ونصائح البداية. ابحث وصفّي واختار رياضتك.':
      'A complete guide to 30 sports: benefits, drawbacks, muscles, equipment, calories and beginner tips. Search, filter and choose your sport.',
    'اختبار ذكي في 7 خطوات يساعدك تختار الرياضة المناسبة لهدفك وشخصيتك وميزانيتك، مع أفضل 3 رياضات ونسبة التوافق.':
      'A smart 7-step quiz that helps you choose the right sport for your goal, personality and budget, with the top 3 sports and match scores.',
    'احسب احتياجك اليومي من السعرات والبروتين والكارب والدهون، واعمل نظام غذائي متكامل لخسارة أو زيادة الوزن من أطعمة حقيقية.':
      'Calculate your daily calories, protein, carbs and fat, and build a complete meal plan for losing or gaining weight from real foods.',
    'ولّد خطة تمرين أسبوعية حسب هدفك ومستواك وعدد أيامك، مع مكتبة تمارين كاملة للأوزان والمنزل وتفاصيل المجموعات والتكرارات.':
      'Generate a weekly workout plan for your goal, level and available days, with a full exercise library for the gym and home plus sets and reps.',
    'دليل النوادي والجيمات: ابحث حسب المدينة والرياضة والسعر، شوف المميزات، وأضف ناديك بنفسك.':
      'A gyms and clubs directory: search by city, sport and price, see features, and add your own gym.',

    /* shared labels */
    'ملحوظة:': 'Note:',
    'الكل': 'All',
    'جماعية': 'Team',
    'فردية': 'Individual',
    'داخل صالة': 'Indoor',
    'هواء طلق': 'Outdoor',
    'خسارة وزن': 'Weight loss',
    'بناء عضلات': 'Muscle gain',
    'متعة': 'Fun',
    'صحة': 'Health',
    'صحة عامة': 'General health',
    'داخل وخارج': 'Indoor & outdoor',
    'سعرة/30د': 'kcal/30min',
    'التفاصيل': 'Details',
    'مناسبة للمبتدئين': 'Beginner friendly',
    'نقص في الوزن': 'Underweight',
    'وزن طبيعي': 'Normal weight',
    'زيادة في الوزن': 'Overweight',
    'سمنة': 'Obese',
    '❤️ المفضلة': '❤️ Favorites',
    'إعادة ضبط الفلاتر': 'Reset filters',
    'إغلاق': 'Close',
    'مبتدئ': 'Beginner',
    'متوسط': 'Intermediate',
    'متقدم': 'Advanced',
    'بروتين': 'Protein',
    'كاربوهيدرات': 'Carbs',
    'دهون': 'Fat',
    'سعرة / يوم': 'kcal / day',
    'سعرة': 'kcal',
    'سعرة/ساعة': 'kcal/hour',
    'على مقاسك': 'built for you',
    'رياضتك المناسبة': 'The right sport,',
    'على أرقامك': 'built on your numbers',

    /* home */
    'منصة رياضية متكاملة • عربي / إنجليزي': 'All-in-one sports platform • Arabic / English',
    'منصة رياضية متكاملة • عربي 100%': 'All-in-one sports platform • 100% Arabic',
    'مش مهم تبدأ قوي… المهم تبدأ. خطوتك النهاردة هي أول الطريق لجسم أقوى وحياة أحسن — وإحنا معاك خطوة بخطوة.':
      "It doesn't matter if you start strong… what matters is that you start. Today's step is the first on the road to a stronger body and a better life — and we're with you, step by step.",
    '🎯 اختار رياضتك الآن': '🎯 Find your sport now',
    'رياضة مشروحة': 'sports explained',
    'تمرين جاهز': 'ready workouts',
    'صنف غذائي': 'food items',
    'كوتش ذكي': 'smart coach',
    'ذكي': 'smart',
    'مخصصة': 'custom',
    'كوتش': 'Coach',
    'اعرف احتياجك اليومي والماكروز': 'Know your daily needs and macros',
    'اختبار ذكي في 7 خطوات': 'Smart 7-step quiz',
    'خطة أسبوعية حسب هدفك': 'Weekly plan for your goal',
    'دليل النوادي': 'Gyms directory',
    'جيمات ونوادي حسب مدينتك': 'Gyms and clubs in your city',
    'رياضات لكل هدف وكل مزاج': 'A sport for every goal and mood',
    'من كرة القدم لليوغا، اعرف مميزات وعيوب كل رياضة، والمعدات، وحرق السعرات.':
      "From football to yoga, learn each sport's pros and cons, equipment and calorie burn.",
    'شوف كل الـ 30 رياضة ←': 'See all 30 sports →',
    'ليه Sport Start؟': 'Why Sport Start?',
    'كل اللي تحتاجه في مكان واحد': 'Everything you need in one place',
    'بدل ما تدوّر في عشر مواقع، لقيت منصة واحدة بتمشي معاك من الاختيار للتنفيذ.':
      'Instead of searching ten websites, you get one platform that walks with you from choosing to doing.',
    'دليل رياضي شامل': 'A complete sports guide',
    '30 رياضة بشرح كامل: الفوائد، العيوب، العضلات، المعدات، السن المناسب، ونصائح البداية.':
      '30 sports explained in full: benefits, drawbacks, muscles, equipment, suitable age and beginner tips.',
    'استكشف الرياضات ←': 'Explore sports →',
    'اختيار ذكي للرياضة': 'Smart sport matching',
    'جاوب على 7 أسئلة عن هدفك وشخصيتك وميزانيتك، ونحسبلك نسبة التوافق مع كل رياضة.':
      "Answer 7 questions about your goal, personality and budget, and we'll score your match with every sport.",
    'ابدأ الاختبار ←': 'Start the quiz →',
    'تغذية على مقاسك': 'Nutrition built for you',
    'حاسبة سعرات دقيقة، ماكروز، ونظام غذائي يومي متكامل لخسارة أو زيادة الوزن.':
      'Accurate calorie calculator, macros and a full daily meal plan for losing or gaining weight.',
    'احسب سعراتك ←': 'Calculate your calories →',
    'خطط تمرين جاهزة': 'Ready workout plans',
    'اختار هدفك ومستواك وعدد أيامك، ونطلّعلك تقسيم أسبوعي بتمارين مناسبة للمبتدئ والمتقدم.':
      'Pick your goal, level and days, and get a weekly split with exercises for beginners and advanced lifters.',
    'جهّز خطتك ←': 'Build your plan →',
    'نوادي وجيمات': 'Gyms & clubs',
    'دليل قابل للبحث حسب المدينة والرياضة والسعر، وتقدر تضيف ناديك بنفسك.':
      'A searchable directory by city, sport and price — and you can add your own gym.',
    'دوّر على نادي ←': 'Find a gym →',
    'كوتش ذكي 24/7': 'Smart coach 24/7',
    'شات بوت عنده معلومات كل الرياضات والتغذية والتمارين — اسأله في أي وقت ومن أي صفحة.':
      'A chatbot that knows every sport, nutrition and workout — ask it anytime, from any page.',
    'كلّم الكوتش ←': 'Chat with the coach →',
    'رحلتك معانا': 'Your journey',
    '3 خطوات وتبدأ صح': '3 steps to a good start',
    'اعرف نفسك': 'Know yourself',
    'حدد هدفك، وقتك، وميزانيتك. جاوب على اختبار بسيط وهنرتّب أولوياتك.':
      "Set your goal, time and budget. Take a quick quiz and we'll sort your priorities.",
    'اختار خطتك': 'Choose your plan',
    'نرشحلك رياضة بنسبة توافق، ونبني نظام غذائي وخطة تمرين مناسبة ليك.':
      'We recommend a sport with a match score and build nutrition and workout plans for you.',
    'ابدأ وتابع': 'Start and track',
    'طبّق الخطة، احسب سعراتك، واسأل الكوتش عن أي حاجة بتقابلك في الطريق.':
      'Follow the plan, count your calories and ask the coach about anything along the way.',
    'تغذية ذكية': 'Smart nutrition',
    'نظامك الغذائي مبني على أرقامك، مش تخمين': 'Your meal plan is built on your numbers, not guesswork',
    'بنحسب BMR و TDEE ومعامل نشاطك، وبعدها نوزّع البروتين والكارب والدهون على وجبات حقيقية من مطبخنا العربي — فطار، غدا، عشا، وسناكس.':
      'We calculate BMR, TDEE and your activity factor, then spread protein, carbs and fat across real meals from our kitchen — breakfast, lunch, dinner and snacks.',
    'احسب سعراتك': 'Calculate your calories',
    'خطتك اليومية': 'Your daily plan',
    'نموذج': 'Sample',
    '160 جم': '160 g',
    '220 جم': '220 g',
    '65 جم': '65 g',
    '🍳 الفطار': '🍳 Breakfast',
    '🍗 الغدا': '🍗 Lunch',
    '🥗 العشا': '🥗 Dinner',
    '🍎 سناك': '🍎 Snack',
    'محتار تسأل مين؟ كوتش ستارت معاك': 'Not sure who to ask? Coach Start is here',
    'عنده معلومات كل الرياضات، السعرات، التغذية، التمارين، والإصابات. اسأله بالعربي وبأسلوبك.':
      'It knows every sport, calories, nutrition, workouts and injuries. Ask in Arabic or English, your way.',
    'أفضل رياضة لخسارة الوزن': 'Best sport for weight loss',
    'قوليلي عن السباحة': 'Tell me about swimming',
    'البروتين اليومي': 'Daily protein',
    'خطة للمبتدئين': 'Beginner plan',

    /* sports page */
    'الشامل': 'Sports Guide',
    '30 رياضة بكل تفاصيلها: الفوائد والعيوب، العضلات المستهدفة، المعدات، السن المناسب، وحرق السعرات. صفّي وابحث واختار الأنسب ليك.':
      '30 sports in full detail: pros and cons, target muscles, equipment, suitable age and calorie burn. Filter, search and pick what suits you.',
    'الترتيب الافتراضي': 'Default order',
    'الأكثر حرقًا للسعرات': 'Highest calorie burn',
    'الأسهل للمبتدئين': 'Easiest for beginners',
    'أبجديًا': 'Alphabetical',
    'مفيش رياضة مطابقة للفلتر ده': 'No sports match this filter',
    'جرّب كلمة بحث تانية أو ارجع لكل الرياضات.': 'Try another search term or go back to all sports.',
    'محتار بين رياضتين؟ اسأل كوتش ستارت': 'Torn between two sports? Ask Coach Start',
    'قوله هدفك وميزانيتك وإمكانياتك، وهيرشحلك الأنسب ويشرحلك الفرق بينهم بالتفصيل.':
      'Tell it your goal, budget and options, and it will recommend the best fit and explain the difference in detail.',
    'ابحث باسم الرياضة أو العضلة...': 'Search by sport or muscle...',
    'بحث في الرياضات': 'Search sports',
    'ترتيب الرياضات': 'Sort sports',
    'عرض تفاصيل': 'View details for',
    'إضافة للمفضلة': 'Add to favorites',
    'إزالة من المفضلة': 'Remove from favorites',
    'أضيفت للمفضلة ❤️': 'Added to favorites ❤️',
    'اتشالت من المفضلة': 'Removed from favorites',
    'منخفضة': 'Low',
    'متوسطة': 'Medium',
    'مرتفعة': 'High',
    'سهل': 'Easy',
    'في الهواء الطلق': 'Outdoors',
    'سعرة / 30 دقيقة*': 'kcal / 30 minutes*',
    'الشدة': 'Intensity',
    'القوة': 'Strength',
    'المرونة': 'Flexibility',
    '✓ المميزات': '✓ Pros',
    '✕ العيوب': '✕ Cons',
    'حرق السعرات حسب الوزن': 'Calorie burn by body weight',
    'الوزن': 'Weight',
    '30 دقيقة': '30 minutes',
    '60 دقيقة': '60 minutes',
    'المعدات والمكان والتكلفة': 'Equipment, place and cost',
    'المعدات المطلوبة': 'Required equipment',
    'التكلفة التقريبية': 'Approximate cost',
    'المكان': 'Place',
    'السن المناسب للبداية': 'Suitable starting age',
    'الأهداف الأنسب': 'Best goals',
    'العضلات المستهدفة': 'Target muscles',
    'نصائح للمبتدئين': 'Beginner tips',
    'أول خطوة:': 'First step:',
    '🏋️ اعمل خطة تمرين': '🏋️ Build a workout plan',
    '🧮 احسب سعراتك': '🧮 Calculate your calories',
    '💬 اسأل الكوتش': '💬 Ask the coach',
    '* تقديري وفق شدة الأداء ووزن الجسم، وبيختلف من شخص لآخر.':
      '* Estimated from effort intensity and body weight; results vary from person to person.',

    /* chooser page */
    '7 أسئلة بسيطة عن هدفك وشخصيتك وإمكانياتك، وهنحسبلك نسبة التوافق مع 30 رياضة ونرشحلك أفضل 3.':
      "7 simple questions about your goal, personality and options. We'll score your match with 30 sports and recommend the top 3.",
    '→ السابق': '← Previous',
    'التالي ←': 'Next →',
    'النتيجة استرشادية وبتعتمد على إجاباتك — استخدمها كنقطة بداية وقارن بين الرياضات في الدليل.':
      'The result is indicative and based on your answers — use it as a starting point and compare sports in the guide.',
    'تقدم الاختبار': 'Quiz progress',

    /* nutrition page */
    'تغذيتك': 'Your nutrition',
    'احسب BMR و TDEE واحتياجك اليومي، واعرف ماكروزك بالجرام، وجرّب نظام غذائي يومي مبني على أطعمة حقيقية — لخسارة الوزن أو زيادته.':
      'Calculate BMR, TDEE and your daily needs, see your macros in grams, and try a daily meal plan built on real foods — for losing or gaining weight.',
    'اعرف احتياجك اليومي بالظبط': 'Know your exact daily needs',
    'كل الحسابات بتعتمد على معادلة Mifflin-St Jeor المعتمدة علميًا + معامل نشاطك.':
      'All calculations use the scientifically validated Mifflin-St Jeor equation plus your activity factor.',
    'النوع': 'Sex',
    '👨 رجل': '👨 Male',
    '👩 امرأة': '👩 Female',
    'العمر (سنة)': 'Age (years)',
    'الطول (سم)': 'Height (cm)',
    'الوزن (كجم)': 'Weight (kg)',
    'مستوى النشاط اليومي': 'Daily activity level',
    'قليل الحركة (شغل مكتبي)': 'Sedentary (desk job)',
    'نشاط خفيف (رياضة 1-3 أيام)': 'Light activity (sport 1-3 days)',
    'نشاط متوسط (3-5 أيام)': 'Moderate activity (3-5 days)',
    'نشاط عالي (6-7 أيام)': 'High activity (6-7 days)',
    'نشاط شديد / عمل بدني': 'Very high / physical job',
    'هدفك': 'Your goal',
    'خسارة وزن سريعة (−500 سعرة)': 'Fast weight loss (−500 kcal)',
    'خسارة وزن تدريجية (−250 سعرة)': 'Gradual weight loss (−250 kcal)',
    'الحفاظ على الوزن': 'Maintain weight',
    'زيادة وزن تدريجية (+300 سعرة)': 'Gradual weight gain (+300 kcal)',
    'تضخيم (+500 سعرة)': 'Bulking (+500 kcal)',
    '🧮 احسب احتياجي': '🧮 Calculate my needs',
    'نظام غذائي ذكي': 'Smart meal plan',
    'مولّد الوجبات اليومية': 'Daily meal generator',
    'اختار سعراتك وعدد وجباتك ونوع النظام، وهنجهزلك خطة يومية من أطعمة حقيقية — تقدر تبدّلها أو تطبعها.':
      "Choose your calories, number of meals and plan type, and we'll build a daily plan from real foods — you can swap or print it.",
    'السعرات المستهدفة في اليوم': 'Target calories per day',
    'استخدم رقم الحاسبة اللي فوق، أو حدده يدويًا.': 'Use the number from the calculator above, or set it manually.',
    'عدد الوجبات': 'Number of meals',
    '3 وجبات': '3 meals',
    '4 وجبات': '4 meals',
    '5 وجبات': '5 meals',
    'نوع النظام': 'Plan type',
    'متوازن (كل حاجة)': 'Balanced (everything)',
    'بروتين عالي': 'High protein',
    'نباتي': 'Vegetarian',
    'نظام نباتي': 'Vegetarian plan',
    'كربوهيدرات': 'Carbs',
    '🍽️ اعمل الخطة': '🍽️ Build the plan',
    '🔄 بدّل الوجبات': '🔄 Swap meals',
    'الخطة تقديرية وبتحتاج تعديل حسب تفضيلاتك وحساسيتك الغذائية. لو عندك حالة صحية، استشير أخصائي تغذية.':
      'The plan is approximate and may need adjusting for your preferences and food sensitivities. If you have a health condition, consult a dietitian.',
    'مكتبة الأطعمة': 'Food library',
    'اعرف اللي بتاكله': 'Know what you eat',
    'قيم تقريبية للسعرات والبروتين والكارب والدهون لكل حصة — من أطعمة المطبخ العربي.':
      'Approximate calories, protein, carbs and fat per serving — from Arabic cuisine.',
    'دهون صحية': 'Healthy fats',
    'خفيف / ألياف': 'Light / fiber',
    'قبل التمرين': 'Before training',
    'كارب سهل الهضم + بروتين خفيف قبل 60-90 دقيقة: موز مع زبادي، أو توست مع جبنة قريش. تجنّب الوجبات الثقيلة.':
      'Easy-to-digest carbs + light protein 60-90 minutes before: banana with yogurt, or toast with cottage cheese. Avoid heavy meals.',
    'بعد التمرين': 'After training',
    'بروتين 20-40 جم + كارب خلال ساعتين: فراخ مع أرز، أو مخفوق بروتين مع موز. الماء جزء أساسي من الاستشفاء.':
      '20-40 g protein + carbs within two hours: chicken with rice, or a protein shake with banana. Water is essential for recovery.',
    'ركّز على العدس، الفول، الحمص، التوفو، والمكسرات. اجمع البروتين النباتي مع فيتامين C لتحسين امتصاص الحديد.':
      'Focus on lentils, fava beans, chickpeas, tofu and nuts. Pair plant protein with vitamin C to improve iron absorption.',
    'عايز نظام مخصص لحالتك؟': 'Want a plan tailored to you?',
    'اسأل كوتش ستارت عن البروتين، السعرات، أو وجبة معينة، وهيرد عليك من قاعدة بيانات التغذية.':
      'Ask Coach Start about protein, calories or a specific meal, and it will answer from the nutrition database.',
    'ابحث عن طعام...': 'Search foods...',
    'بحث في الأطعمة': 'Search foods',

    /* workouts page */
    'اختار هدفك ومستواك وعدد أيامك ومكان تمرينك، وهنطلعلك تقسيم أسبوعي كامل بتمارين ومجموعات وتكرارات مناسبة — مع مكتبة تمارين تشرحلك الأداء.':
      'Choose your goal, level, days and training place, and get a full weekly split with suitable exercises, sets and reps — plus a library that explains form.',
    'إعداد الخطة': 'Plan setup',
    'هدفك الأساسي': 'Main goal',
    'خسارة وزن وتنشيف': 'Weight loss & cutting',
    'بناء عضلات': 'Build muscle',
    'لياقة وصحة عامة': 'Fitness & general health',
    'قوة قصوى': 'Max strength',
    'مستواك': 'Your level',
    'عدد أيام التمرين أسبوعيًا': 'Training days per week',
    'يومان': '2 days',
    '3 أيام': '3 days',
    '4 أيام': '4 days',
    '5 أيام': '5 days',
    '6 أيام': '6 days',
    'مكان التمرين': 'Training place',
    '🏋️ جيم': '🏋️ Gym',
    '🏠 البيت': '🏠 Home',
    '⚡ ولّد الخطة': '⚡ Generate plan',
    'لو مبتدئ، ابدأ بأوزان خفيفة واتعلم الأداء الصح. لو عندك إصابة أو حالة صحية، استشير دكتور قبل البداية.':
      "If you're a beginner, start light and learn proper form. If you have an injury or health condition, consult a doctor before starting.",
    'اعرف كل تمرين': 'Know every exercise',
    'فلتر حسب العضلة أو المعدات، واعرف المجموعات والتكرارات ونصيحة الأداء.':
      'Filter by muscle or equipment, and see sets, reps and a form tip.',
    'كل العضلات': 'All muscles',
    'الصدر': 'Chest',
    'الظهر': 'Back',
    'الأرجل': 'Legs',
    'الكتف': 'Shoulders',
    'الذراع': 'Arms',
    'الكور': 'Core',
    'كارديو': 'Cardio',
    'كامل الجسم': 'Full body',
    'كل المعدات': 'All equipment',
    'جيم / أوزان': 'Gym / weights',
    'أدوات بسيطة': 'Basic equipment',
    'وزن الجسم': 'Bodyweight',
    'بدون أدوات': 'No equipment',
    'الحمل التدريجي': 'Progressive overload',
    'زوّد الوزن أو التكرارات أو المجموعات شوية كل أسبوع — ده اللي بيخلي الجسم يتطور. الزيادة المعقولة 2.5-5% أسبوعيًا.':
      'Increase weight, reps or sets slightly every week — that drives progress. A sensible increase is 2.5-5% per week.',
    'الراحة بين الجلسات': 'Rest between sessions',
    '48 ساعة لنفس العضلة قبل تدريبها تاني، ونوم 7-9 ساعات. العضلة بتكبر في الراحة مش أثناء التمرين.':
      '48 hours for the same muscle before training it again, and 7-9 hours of sleep. Muscle grows with rest, not during the workout.',
    'الأداء أهم من الوزن': 'Form beats weight',
    'حركة صحيحة بوزن أخف أفضل من حركة غلط بوزن تقيل. استخدم المرايا أو فيديو لمراجعة أدائك.':
      'Correct movement with lighter weight beats bad form with heavy weight. Use a mirror or video to check your form.',
    'محتاج تعديل في الخطة؟': 'Need to adjust the plan?',
    'قوله للكوتش هدفك أو إصابتك القديمة، وهيرشحلك بدائل وتمارين مناسبة.':
      'Tell the coach your goal or old injury, and it will suggest alternatives and suitable exercises.',
    'ابحث عن تمرين...': 'Search exercises...',
    'بحث في التمارين': 'Search exercises',
    'فلتر العضلة': 'Muscle filter',
    'فلتر المعدات': 'Equipment filter',

    /* gyms page */
    'لاقي': 'Find',
    'ناديك': 'your gym',
    'القريب منك': 'near you',
    'دوّر حسب المدينة أو الرياضة أو السعر، شوف مميزات كل مكان، واتصل بيه مباشرة — وتقدر تضيف ناديك للدليل بنفسك.':
      "Search by city, sport or price, see each place's features and call directly — and you can add your own gym.",
    'كل المدن': 'All cities',
    'كل الرياضات': 'All sports',
    'الأعلى تقييمًا': 'Highest rated',
    'الأقل سعرًا': 'Lowest price',
    'تجريبية للعرض فقط': 'demo only',
    'وليست أسماء حقيقية. أكّد العنوان والسعر بالاتصال قبل الاشتراك، أو أضف ناديك الحقيقي من الفورم تحت.':
      'and not real names. Confirm the address and price by phone before subscribing, or add your real gym using the form below.',
    'مفيش نتائج مطابقة': 'No matching results',
    'جرّب تغيّر المدينة أو كلمة البحث، أو اضغط "كل المدن".': 'Try changing the city or search term, or tap "All cities".',
    '🏟️ عندك نادي أو جيم؟ ضيفه للدليل': '🏟️ Own a gym or club? Add it to the directory',
    'البيانات بتتحفظ على جهازك وبتظهر فورًا في القائمة — ساعد غيرك يلاقي المكان المناسب.':
      'Your data is saved on your device and appears in the list instantly — help others find the right place.',
    'اسم النادي *': 'Gym name *',
    'رقم التواصل': 'Contact number',
    'المدينة *': 'City *',
    'اختار المدينة': 'Choose a city',
    'القاهرة': 'Cairo',
    'الجيزة': 'Giza',
    'الإسكندرية': 'Alexandria',
    'المنصورة': 'Mansoura',
    'طنطا': 'Tanta',
    'أسيوط': 'Asyut',
    'بورسعيد': 'Port Said',
    'الإسماعيلية': 'Ismailia',
    'أسوان': 'Aswan',
    'أخرى': 'Other',
    'المنطقة': 'Area',
    'الرياضات المتاحة': 'Available sports',
    'افصل بينهم بفاصلة': 'Separate with commas',
    'سعر الاشتراك الشهري (جنيه) *': 'Monthly membership price (EGP) *',
    'مميزات إضافية': 'Extra features',
    '➕ أضف النادي للدليل': '➕ Add gym to the directory',
    'مش عارف تختار نادي إيه؟': 'Not sure which gym to choose?',
    'اسأل كوتش ستارت عن الفرق بين الاشتراك في الجيم والنادي، وإزاي تختار المكان المناسب لهدفك.':
      'Ask Coach Start about gym vs club memberships and how to choose the right place for your goal.',
    'ابحث باسم النادي أو المنطقة...': 'Search by gym name or area...',
    'بحث في النوادي': 'Search gyms',
    'فلتر المدينة': 'City filter',
    'فلتر الرياضة': 'Sport filter',
    'ترتيب النوادي': 'Sort gyms',
    'مثال: نادي المدينة': 'e.g. City Gym',
    'مثال: المعادي': 'e.g. Maadi',
    'جيم، سباحة، كرة قدم': 'Gym, swimming, football',
    'مثال: 700': 'e.g. 700',
    'مسبح، ساونا، مدربين، مواعيد مرنة': 'Pool, sauna, coaches, flexible hours',
    'بيانات تجريبية': 'Demo data',
    'بيانات النوادي الحالية': 'The current gym data is',    'مضاف بواسطتك': 'Added by you',
    ' جنيه / شهر': ' EGP / month',
    'السعر حسب الاشتراك': 'Price depends on membership',
    '📞 اتصل': '📞 Call',
    'نادي الطاقة الرياضي': 'Energy Sports Club',
    'أكاديمية الشباب لكرة القدم': 'Youth Football Academy',
    'مركز الفنون القتالية': 'Martial Arts Center',
    'جيم الجيزة الحديث': 'Modern Giza Gym',
    'أكاديمية السباحة': 'Swimming Academy',
    'نادي اللياقة': 'Fitness Club',
    'نادي الكرة الطائرة': 'Volleyball Club',
    'مركز اللياقة والتغذية': 'Fitness & Nutrition Center',
    'نادي التنس': 'Tennis Club',
    'جيم أسيوط الرياضي': 'Asyut Sports Gym',
    'أكاديمية الجمباز': 'Gymnastics Academy',
    'مركز اليوغا والبيلاتس': 'Yoga & Pilates Center',

    /* gym tags / cities reused for cards */
    'جيم': 'Gym',
    'سباحة': 'Swimming',
    'كروس فيت': 'CrossFit',
    'كارديو': 'Cardio',
    'يوغا': 'Yoga',
    'بيلاتس': 'Pilates',
    'زومبا': 'Zumba',
    'ملاكمة': 'Boxing',
    'كيك بوكسينج': 'Kickboxing',
    'جودو': 'Judo',
    'كرة قدم': 'Football',
    'كرة سلة': 'Basketball',
    'كرة طائرة': 'Volleyball',
    'تنس': 'Tennis',
    'بادمنتون': 'Badminton',
    'جمباز': 'Gymnastics',
    'تغذية': 'Nutrition',
    'مسبح': 'Pool',
    'ساونا': 'Sauna',
    'مدربين': 'Coaches',
    'مواعيد مرنة': 'Flexible hours',
    'ملاعب': 'Pitches',
    'فئات عمرية': 'Age groups',
    'حلبة': 'Ring',
    'أكياس ملاكمة': 'Heavy bags',
    'أوزان حرة': 'Free weights',
    'أجهزة كارديو': 'Cardio machines',
    'لياقة': 'Fitness',
    'مسبح أولمبي': 'Olympic pool',
    'تدريب أطفال': 'Kids training',
    'استوديوهات': 'Studios',
    'حصص جماعية': 'Group classes',
    'ملاعب داخلية': 'Indoor courts',
    'مدرب': 'Coach',
    'استشارة تغذية': 'Nutrition consultation',
    'أجهزة': 'Machines',
    'ملاعب تنس': 'Tennis courts',
    'إضاءة ليلية': 'Night lighting',
    'أوزان': 'Weights',
    'قاعة مجهزة': 'Equipped hall',
    'استوديوهات هادئة': 'Quiet studios',
    'مدربات': 'Female coaches',
    'مجموعات صغيرة': 'Small classes',
    'المعادي': 'Maadi',
    'مدينة نصر': 'Nasr City',
    'الدقي': 'Dokki',
    'الهرم': 'Haram',
    'سموحة': 'Smouha',
    'سيدي جابر': 'Sidi Gaber',
    'المشاية': 'El Mashaya',
    'توريل': 'Toriel',
    'الجلا': 'El Galaa',
    'الجلاء': 'El Galaa',
    'الوليدية': 'El Walideya',
    'الشرق': 'El Sharq',
    'التجمع الخامس': 'Fifth Settlement',

    /* food tags */
    'ألياف': 'Fiber',
    'كربوهيدرات معقدة': 'Complex carbs',
    'بروتين عالي': 'High protein',
    'قليل الدسم': 'Low fat',
    'بروبيوتيك': 'Probiotic',
    'سكريات طبيعية': 'Natural sugars',
    'بوتاسيوم': 'Potassium',
    'فيتامين C': 'Vitamin C',
    'طاقة سريعة': 'Quick energy',
    'كالسيوم': 'Calcium',
    'حديد': 'Iron',
    'أوميغا 3': 'Omega-3',
    'مكمل': 'Supplement',
    'فيتامينات': 'Vitamins',
    'خفيف': 'Light',

    /* saved page */
    'الخطط المحفوظة': 'Saved plans',
    'الخطط المحفوظة | Sport Start': 'Saved Plans | Sport Start',
    'الخطط': 'Saved',
    'المحفوظة': 'Plans',
    'خطط التمرين اللي حفظتها على حسابك.': 'Workout plans saved to your account.',
    'خطط التمرين اللي حفظتها على حسابك في Sport Start.': 'Workout plans saved to your Sport Start account.',

    /* sports categories */
    'رياضات جماعية': 'Team sports',
    'رياضات فردية': 'Individual sports',
    'رياضات قتالية': 'Combat sports',
    'رياضات مائية': 'Water sports',
    'رياضات داخل صالة': 'Indoor sports',
    'رياضات خارجية': 'Outdoor sports'
  };

  /* ---------- Pattern-based translations for dynamic strings ---------- */
  const PATTERNS = [
    [/^سؤال (\d+) من (\d+)$/, (m) => `Question ${m[1]} of ${m[2]}`],
    [/^عرض (\d+) من (\d+) رياضة$/, (m) => `Showing ${m[1]} of ${m[2]} sports`],
    [/^(\d+) نادي$/, (m) => `${m[1]} gyms`],
    [/^(\d+) تمرين$/, (m) => `${m[1]} exercises`],
    [/^(\d+) رياضة$/, (m) => `${m[1]} sports`],
    [/^(\d+) كجم$/, (m) => `${m[1]} kg`],
    [/^(\d+) سعرة$/, (m) => `${m[1]} kcal`],
    [/^(\d+) جم$/, (m) => `${m[1]} g`],
    [/^(\d+) سنة$/, (m) => `${m[1]} years`],
    [/^(\d+) وجبات$/, (m) => `${m[1]} meals`],
    [/^(\d+) أيام$/, (m) => `${m[1]} days`],
    [/^(\d+)\/(\d+) شدة$/, (m) => `${m[1]}/${m[2]} intensity`],
    [/^(\d+) من (\d+)$/, (m) => `${m[1]} of ${m[2]}`]
  ];

  function t(value) {
    if (!isEn()) return value;
    if (value === null || value === undefined) return value;
    const s = String(value);
    if (Object.prototype.hasOwnProperty.call(DICT, s)) return DICT[s];
    for (let i = 0; i < PATTERNS.length; i++) {
      const m = s.match(PATTERNS[i][0]);
      if (m) return PATTERNS[i][1](m);
    }
    return s;
  }

  /* ---------- Units inside generated metric strings ---------- */
  function units(value) {
    if (!isEn()) return value;
    return String(value)
      .replace(/ثانية/g, 'sec')
      .replace(/دقيقة/g, 'min')
      .replace(/لكل رجل/g, 'per leg')
      .replace(/لكل جهة/g, 'per side')
      .replace(/شدة/g, 'intensity')
      .replace(/راحة/g, 'rest');
  }

  /* ---------- Data localization ---------- */
  function localizeData() {
    if (!isEn() || !window.SPORT_DATA_EN) return;
    const en = window.SPORT_DATA_EN;
    const data = window.SPORT_DATA;
    if (!data) return;

    (data.SPORTS || []).forEach((sport) => {
      const e = en.SPORTS && en.SPORTS[sport.id];
      if (e) Object.assign(sport, e);
    });

    (data.FOODS || []).forEach((food) => {
      if (!food.arName) food.arName = food.name;
      const e = en.FOODS && en.FOODS[food.name];
      if (e) {
        food.name = e.name;
        food.serving = e.serving;
        food.enTags = e.tags;
      }
    });

    (data.EXERCISES || []).forEach((ex) => {
      if (!ex.arName) ex.arName = ex.name;
      const e = en.EXERCISES && en.EXERCISES[ex.name];
      if (e) {
        ex.name = e.name;
        ex.tip = e.tip;
      }
    });

    (data.GYMS_SEED || []).forEach((gym) => {
      const e = en.GYMS && en.GYMS[gym.id];
      if (e) {
        gym.enName = e.name;
        gym.enSports = e.sports;
        gym.enFeatures = e.features;
      }
    });
  }

  /* ---------- DOM translation ---------- */
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  function translateTextNode(node) {
    const raw = node.nodeValue;
    if (!raw || !/[\u0600-\u06FF]/.test(raw)) return;
    const trimmed = raw.trim();
    if (!trimmed) return;

    let source = trimmed;
    let next = t(source);
    if (next === source) {
      const collapsed = trimmed.replace(/\s+/g, ' ');
      if (collapsed === trimmed) return;
      source = collapsed;
      next = t(source);
      if (next === source) return;
    }
    node.nodeValue = raw.replace(trimmed, next);
  }

  function translateAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    ATTRS.forEach((attr) => {
      if (!el.hasAttribute(attr)) return;
      const val = el.getAttribute(attr);
      if (val && /[\u0600-\u06FF]/.test(val)) {
        const next = t(val);
        if (next !== val) el.setAttribute(attr, next);
      }
    });
  }

  function translateElement(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      translateTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;

    if (root.nodeType === 1) translateAttrs(root);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n = walker.nextNode();
    const batch = [];
    while (n) { batch.push(n); n = walker.nextNode(); }
    batch.forEach(translateTextNode);

    if (root.querySelectorAll) {
      root.querySelectorAll('*').forEach(translateAttrs);
    }
  }

  function apply(root) {
    if (!isEn()) return;
    translateElement(root || document.body);
    // page title + meta description
    if (document.title) document.title = t(document.title);
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      const c = desc.getAttribute('content');
      const next = t(c);
      if (next !== c) desc.setAttribute('content', next);
    }
  }

  /* ---------- Language switch (shared by navbar / bot / login / toggle) ---------- */
  function setLang(next) {
    const target = next === EN ? EN : AR;
    try { localStorage.setItem('ss_lang', JSON.stringify(target)); } catch (e) {}
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', target);
      location.href = url.href;
    } catch (e) {
      try { location.reload(); } catch (e2) {}
    }
  }

  /* ---------- Language toggle ---------- */
  function injectToggle() {
    const actions = document.querySelector('.header-actions');
    if (!actions || document.getElementById('langToggle')) return;
    const btn = document.createElement('button');
    btn.className = 'icon-btn lang-btn';
    btn.id = 'langToggle';
    btn.type = 'button';
    btn.textContent = isEn() ? 'AR' : 'EN';
    btn.setAttribute('aria-label', isEn() ? 'Switch to Arabic' : 'Switch to English');
    btn.title = isEn() ? 'Arabic' : 'English';
    btn.addEventListener('click', () => {
      setLang(isEn() ? AR : EN);
    });
    actions.insertBefore(btn, actions.firstChild);
  }

  /* ---------- Run ---------- */
  const root = document.documentElement;
  if (isEn()) {
    root.lang = 'en';
    root.dir = 'ltr';
    localizeData();
    apply(document.body);
  } else {
    root.lang = 'ar';
    root.dir = 'rtl';
  }
  injectToggle();

  document.addEventListener('DOMContentLoaded', () => {
    if (isEn()) apply(document.body);
    injectToggle();
  });

  return {
    get lang() { return lang; },
    get isEn() { return isEn(); },
    t,
    apply,
    localizeData,
    setLang,
    units,
    gymName(g) { return isEn() && g.enName ? g.enName : g.name; },
    gymSports(g) { return isEn() && g.enSports ? g.enSports : g.sports || []; },
    gymFeatures(g) { return isEn() && g.enFeatures ? g.enFeatures : g.features || []; },
    foodTags(f) { return isEn() && f.enTags ? f.enTags : f.tags || []; }
  };
})();
