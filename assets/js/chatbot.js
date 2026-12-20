/* =========================================================
   Sport Start — كوتش ستارت (الشات بوت الذكي)
   محرك محادثة يعتمد على قاعدة بيانات الرياضات والتغذية
   Bilingual: Arabic (default) + English
   ========================================================= */

(function () {
  const DATA = window.SPORT_DATA || { SPORTS: [], FOODS: [] };
  const SPORTS = DATA.SPORTS;
  const { esc, sportCalories, t, isEn } = SS;
  const EN = isEn();
  const T = (ar, en) => (EN ? en : ar);

  /* ------------------------- تطبيع النص العربي ------------------------- */
  function norm(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const link = (href, text) => `<a class="mb-link" href="${href}">${text}</a>`;
  const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

  /* ------------------------- فهرس الرياضات ------------------------- */
  const sportIndex = [];
  const GENERIC_KEYS = new Set(['جيم', 'gym', 'نادي', 'club']);
  SPORTS.forEach((sport) => {
    const keys = new Set([sport.name, ...(sport.aliases || [])]);
    keys.forEach((key) => {
      const k = norm(key);
      if (k && k.length >= 3 && !GENERIC_KEYS.has(k)) sportIndex.push({ sport, key: k });
    });
  });
  sportIndex.sort((a, b) => b.key.length - a.key.length);

  function findSports(text) {
    let n = norm(text);
    const found = [];
    sportIndex.forEach(({ sport, key }) => {
      if (n.includes(key)) {
        if (!found.some((s) => s.id === sport.id)) found.push(sport);
        n = n.split(key).join(' ');
      }
    });
    return found;
  }

  const costLabel = { 1: T('منخفضة', 'low'), 2: T('متوسطة', 'moderate'), 3: T('مرتفعة', 'high') };
  const settingLabel = {
    outdoor: T('في الهواء الطلق', 'outdoors'),
    indoor: T('داخل صالة', 'indoors'),
    both: T('داخل وخارج', 'indoors & outdoors')
  };
  const typeLabel = (type) => (type === 'team' ? T('جماعية', 'team') : T('فردية', 'individual'));

  /* ------------------------- ردود الرياضات ------------------------- */
  function sportSummary(s) {
    return `<b>${s.icon} ${s.name}</b><br>${s.desc}
      <br><br><b>${T('أهم الفوائد:', 'Top benefits:')}</b>${list(s.pros.slice(0, 3))}
      <b>${T('خد بالك من:', 'Watch out for:')}</b>${list(s.cons.slice(0, 2))}
      <b>${T('حرق السعرات:', 'Calorie burn:')}</b> ${T('حوالي', 'about')} <b>${sportCalories(s.met, 70, 30)} ${T('سعرة', 'kcal')}</b> ${T('في 30 دقيقة لشخص وزنه 70 كجم.', 'in 30 minutes for a 70 kg person.')}
      <br><br>${T(`الرياضة ${typeLabel(s.type)}، شدة ${s.intensity}/5، وتكلفتها ${costLabel[s.cost]}.`, `It is a ${typeLabel(s.type)} sport, intensity ${s.intensity}/5, and cost is ${costLabel[s.cost]}.`)} ${link('sports.html', T('افتح دليل الرياضات ←', 'Open the sports guide →'))}`;
  }

  function sportPros(s) {
    return `<b>${T(`مميزات ${s.name}`, `Benefits of ${s.name}`)} ${s.icon}</b>${list(s.pros)}
      <b>${T('نصيحة:', 'Tip:')}</b> ${s.tips[0]}
      <br>${link('sports.html', T('شوف كل تفاصيل الرياضة ←', 'See the full sport details →'))}`;
  }

  function sportCons(s) {
    return `<b>${T(`عيوب ${s.name} (والحل)`, `Drawbacks of ${s.name} (and fixes)`)} ${s.icon}</b>${list(s.cons)}
      <b>${T('إزاي تقلل المخاطر:', 'How to reduce the risks:')}</b>${list(s.tips.slice(0, 2))}`;
  }

  function sportCaloriesReply(s) {
    const w = (kg) => sportCalories(s.met, kg, 30);
    return `<b>${T(`حرق السعرات في ${s.name}`, `Calorie burn in ${s.name}`)} ${s.icon}</b><br>
      ${T('الحساب بيعتمد على وزنك ومدة وشدة التمرين. تقديريًا لكل 30 دقيقة:', 'The calculation depends on your weight, duration and intensity. Roughly per 30 minutes:')}
      ${list([
        T(`وزن 60 كجم: حوالي <b>${w(60)} سعرة</b>`, `60 kg: about <b>${w(60)} kcal</b>`),
        T(`وزن 75 كجم: حوالي <b>${w(75)} سعرة</b>`, `75 kg: about <b>${w(75)} kcal</b>`),
        T(`وزن 90 كجم: حوالي <b>${w(90)} سعرة</b>`, `90 kg: about <b>${w(90)} kcal</b>`),
        T(`وزن 105 كجم: حوالي <b>${w(105)} سعرة</b>`, `105 kg: about <b>${w(105)} kcal</b>`)
      ])}
      ${link('nutrition.html', T('احسب سعراتك اليومية بدقة ←', 'Calculate your daily calories accurately →'))}`;
  }

  function sportEquip(s) {
    return `<b>${T(`معدات ${s.name}`, `Equipment for ${s.name}`)} ${s.icon}</b><br>${s.equip}
      <br><b>${T('التكلفة التقريبية:', 'Approximate cost:')}</b> ${costLabel[s.cost]}
      <br><b>${T('المكان:', 'Where:')}</b> ${settingLabel[s.setting]} • <b>${T('الحد الأدنى للسن:', 'Minimum age:')}</b> ${s.minAge} ${T('سنة', 'years')}
      <br>${link('gyms.html', T('دوّر على نادي قريب منك ←', 'Find a gym near you →'))}`;
  }

  function sportBeginner(s) {
    return `<b>${T(`تبدأ ${s.name} إزاي؟`, `How do you start ${s.name}?`)} ${s.icon}</b><br>${s.intro}
      <b>${T('نصائح للمبتدئ:', 'Beginner tips:')}</b>${list(s.tips)}
      <b>${T('عضلات بتشتغل:', 'Muscles worked:')}</b> ${s.muscles.join(T('، ', ', '))}
      <br>${link('workouts.html', T('جهّز خطة تمرين مناسبة ←', 'Build a suitable workout plan →'))}`;
  }

  function sportMuscles(s) {
    return `<b>${T(`عضلات ${s.name}`, `Muscles in ${s.name}`)} ${s.icon}</b>${list(s.muscles)}
      ${T('الشدة', 'Intensity')}: ${s.intensity}/5 • ${T('الكارديو', 'Cardio')}: ${s.cardio}/5 • ${T('القوة', 'Strength')}: ${s.strength}/5 • ${T('المرونة', 'Flexibility')}: ${s.flex}/5
      <br>${link('sports.html', T('كل الرياضات ←', 'All sports →'))}`;
  }

  function compareSports(a, b) {
    const winnerBurn = sportCalories(a.met, 70, 30) > sportCalories(b.met, 70, 30) ? a.name : b.name;
    const winnerStrength = a.strength > b.strength ? a.name : b.name;
    return `<b>${T('مقارنة سريعة:', 'Quick comparison:')} ${a.name} ${a.icon} vs ${b.name} ${b.icon}</b>
      ${list([
        T(`الحرق (70 كجم / 30 دقيقة): <b>${sportCalories(a.met, 70, 30)}</b> مقابل <b>${sportCalories(b.met, 70, 30)}</b> سعرة`,
          `Burn (70 kg / 30 min): <b>${sportCalories(a.met, 70, 30)}</b> vs <b>${sportCalories(b.met, 70, 30)}</b> kcal`),
        T(`الشدة: ${a.intensity}/5 مقابل ${b.intensity}/5`, `Intensity: ${a.intensity}/5 vs ${b.intensity}/5`),
        T(`القوة: ${a.strength}/5 مقابل ${b.strength}/5 • الكارديو: ${a.cardio}/5 مقابل ${b.cardio}/5`,
          `Strength: ${a.strength}/5 vs ${b.strength}/5 • Cardio: ${a.cardio}/5 vs ${b.cardio}/5`),
        T(`التكلفة: ${costLabel[a.cost]} مقابل ${costLabel[b.cost]}`, `Cost: ${costLabel[a.cost]} vs ${costLabel[b.cost]}`),
        T(`الأسلوب: ${typeLabel(a.type)} مقابل ${typeLabel(b.type)}`, `Style: ${typeLabel(a.type)} vs ${typeLabel(b.type)}`)
      ])}
      <b>${T('الخلاصة:', 'Bottom line:')}</b> ${T(
        `لو هدفك حرق أكتر ولياقة قلبية اختار ${winnerBurn}. ولو عايز بناء عضلات أكبر ${winnerStrength} أفضل.`,
        `If your goal is more burn and heart fitness, choose ${winnerBurn}. If you want more muscle building, ${winnerStrength} is better.`
      )}
      <br>${link('chooser.html', T('جاوب على كام سؤال واختار رياضتك ←', 'Answer a few questions and choose your sport →'))}`;
  }

  function sportReply(sport, n, text) {
    const chips = EN
      ? [`Benefits of ${sport.name}`, `Cons of ${sport.name}`, `Calories in ${sport.name}`, `Equipment for ${sport.name}`]
      : [`فوائد ${sport.name}`, `عيوب ${sport.name}`, `سعرات ${sport.name}`, `معدات ${sport.name}`];
    if (/(فوايد|فوائد|مميزات|ميزه|ليه احب|benefit|pros|advantage|why.*good)/.test(n)) return { html: sportPros(sport), chips };
    if (/(عيوب|مساوي|اضرار|مشاكل|خطر|cons|drawback|disadvantage|risk|bad)/.test(n)) return { html: sportCons(sport), chips };
    if (/(سعرات|سعره|حرق|كالوري|دهون|calorie|kcal|burn|fat)/.test(n)) return { html: sportCaloriesReply(sport), chips };
    if (/(معدات|ادوات|محتاج|تكلفه|مصاريف|سعر|equipment|gear|cost|price|need)/.test(n)) return { html: sportEquip(sport), chips };
    if (/(مبتدئ|ابدا|اول مره|اتعلم|تعلم|خطه|beginner|start|learn|how do i|plan)/.test(n)) return { html: sportBeginner(sport), chips };
    if (/(عضلات|بتشتغل|بيشتغل|جسم|\bmuscles?\b|\bbody\b)/.test(n)) return { html: sportMuscles(sport), chips };
    if (/(سن|عمر|اطفال|كبار|age|kids|children|old)/.test(n)) {
      return {
        html: `<b>${T(`${sport.name} والأعمار`, `${sport.name} and age`)} ${sport.icon}</b><br>${T(
          `الحد الأدنى المقترح للبداية هو <b>${sport.minAge} سنة</b> مع إشراف مناسب. للأطفال الأفضل يكون التدريب على أساسيات الحركة والمتعة قبل التنافس، ومع مدرب مؤهل. لو عندك حالة صحية أو إصابة قديمة، استشير دكتور قبل البداية.`,
          `The suggested minimum starting age is <b>${sport.minAge} years</b> with proper supervision. For children, training should focus on movement basics and fun before competition, with a qualified coach. If you have a health condition or old injury, consult a doctor before starting.`
        )}`,
        chips
      };
    }
    return { html: sportSummary(sport), chips };
  }

  /* ------------------------- ردود عامة ------------------------- */
  const BASE_CHIPS = EN
    ? ['Help me choose a sport', 'Tell me about swimming', 'Best sport for weight loss', 'How do I count calories?']
    : ['اختار رياضة مناسبة ليا', 'قوليلي عن السباحة', 'أفضل رياضة لخسارة الوزن', 'إزاي أحسب السعرات؟'];

  function chooseReply() {
    return {
      html: `<b>${T('نساعدك تختار صح 💡', 'Let us help you choose right 💡')}</b><br>${T(
        'أفضل طريقة إنك تجاوب على كام سؤال بسيط عن هدفك، طريقة لعبك، وميزانيتك، والموقع هيقترح عليك أفضل 3 رياضات بنسبة توافق.',
        'The best way is to answer a few simple questions about your goal, how you like to play and your budget, and the site will suggest your top 3 sports with match scores.'
      )}
        ${list([
          T('بتحب الرياضة الجماعية ولا الفردية؟', 'Do you prefer team or individual sports?'),
          T('هدفك خسارة وزن، بناء عضلات، لياقة، ولا متعة؟', 'Is your goal weight loss, muscle gain, fitness or fun?'),
          T('متاح لك جيم/ملعب ولا بتفضل البيت والهوا الطلق؟', 'Do you have a gym/pitch, or prefer home and outdoors?')
        ])}
        ${link('chooser.html', T('ابدأ اختبار اختيار الرياضة ←', 'Start the sport quiz →'))}
        <br>${T('أو قولي: <b>بتحب الجماعي</b> أو <b>فردي</b> وأنا أرشحلك.', 'Or tell me <b>team</b> or <b>individual</b> and I will recommend.')}`,
      chips: EN
        ? ['Team sports', 'Individual sports', 'Best sport for weight loss', 'Best sport for muscle']
        : ['رياضة جماعية', 'رياضة فردية', 'أفضل رياضة لخسارة الوزن', 'أفضل رياضة لبناء العضلات']
    };
  }

  function lossReply() {
    return {
      html: `<b>${T('خسارة الوزن ببساطة 🔥', 'Weight loss, simply 🔥')}</b><br>${T(
        'المعادلة الأساسية: عجز بسيط في السعرات + بروتين كافي + تدريب مقاومة + حركة يومية.',
        'The basic equation: a small calorie deficit + enough protein + resistance training + daily movement.'
      )}
        ${list([
          T('عجز <b>300-500 سعرة/يوم</b> = خسارة 0.25-0.5 كجم أسبوعيًا (آمن ومستدام)', 'A deficit of <b>300-500 kcal/day</b> = 0.25-0.5 kg loss per week (safe and sustainable)'),
          T('بروتين <b>1.6-2 جم لكل كجم</b> من وزنك للحفاظ على العضلات', '<b>1.6-2 g protein per kg</b> of body weight to preserve muscle'),
          T('تمرين مقاومة <b>2-3 مرات أسبوعيًا</b> + 150 دقيقة كارديو', 'Resistance training <b>2-3 times a week</b> + 150 minutes of cardio'),
          T('نوم 7-9 ساعات وشرب 2-3 لتر ماء', 'Sleep 7-9 hours and drink 2-3 litres of water'),
          T('قلل السكريات والمقليات، وزوّد الخضار والبروتين', 'Cut down on sugars and fried food, and increase vegetables and protein')
        ])}
        ${link('nutrition.html', T('احسب سعراتك واعمل نظام غذائي ←', 'Calculate your calories and build a meal plan →'))} • ${link('workouts.html', T('اعمل خطة تمرين ←', 'Build a workout plan →'))}`,
      chips: EN
        ? ['Weight loss plan', 'Running calories', 'Best sport for weight loss', 'Calorie calculator']
        : ['نظام لخسارة الوزن', 'سعرات الجري', 'أفضل رياضة لخسارة الوزن', 'حاسبة السعرات']
    };
  }

  function gainReply() {
    return {
      html: `<b>${T('زيادة الوزن والعضلات 💪', 'Weight and muscle gain 💪')}</b><br>${T(
        'الهدف هنا زيادة تدريجية مع تدريب مقاومة كفاية.',
        'The goal here is gradual gain with enough resistance training.'
      )}
        ${list([
          T('زيادة <b>300-500 سعرة</b> فوق احتياجك اليومي', 'Add <b>300-500 kcal</b> above your daily needs'),
          T('بروتين <b>1.6-2.2 جم/كجم</b> موزع على 3-5 وجبات', '<b>1.6-2.2 g/kg</b> of protein spread over 3-5 meals'),
          T('تمرين مقاومة <b>3-4 مرات أسبوعيًا</b> مع زيادة تدريجية في الأوزان', 'Resistance training <b>3-4 times a week</b> with progressive weight increases'),
          T('كربوهيدرات كفاية (أرز، شوفان، بطاطس) ودهون صحية (مكسرات، زيتون)', 'Enough carbs (rice, oats, potatoes) and healthy fats (nuts, olives)'),
          T('نام كويس وخد أسبوع راحة كل 6-8 أسابيع', 'Sleep well and take a rest week every 6-8 weeks')
        ])}
        ${link('nutrition.html', T('اعمل نظام زيادة وزن ←', 'Build a weight-gain plan →'))} • ${link('workouts.html', T('خطة تضخيم ←', 'Bulking plan →'))}`,
      chips: EN
        ? ['Weight gain plan', 'Best sport for muscle', 'Daily protein', 'Calorie calculator']
        : ['نظام لزيادة الوزن', 'أفضل رياضة لبناء العضلات', 'البروتين اليومي', 'حاسبة السعرات']
    };
  }

  function calorieReply() {
    return {
      html: `<b>${T('حساب السعرات 🧮', 'Counting calories 🧮')}</b><br>${T('بنستخدم معادلة Mifflin-St Jeor:', 'We use the Mifflin-St Jeor equation:')}
        ${list([
          T('رجال: 10×الوزن + 6.25×الطول − 5×العمر + 5', 'Men: 10×weight + 6.25×height − 5×age + 5'),
          T('نساء: 10×الوزن + 6.25×الطول − 5×العمر − 161', 'Women: 10×weight + 6.25×height − 5×age − 161'),
          T('بعدها نضرب في معامل النشاط (1.2 إلى 1.9)', 'Then multiply by your activity factor (1.2 to 1.9)'),
          T('لخسارة الوزن: اطرح 300-500 سعرة • لزيادة الوزن: زوّد 300-500 سعرة', 'To lose weight: subtract 300-500 kcal • to gain: add 300-500 kcal')
        ])}
        ${link('nutrition.html', T('افتح حاسبة السعرات الذكية ←', 'Open the smart calorie calculator →'))}
        <br>${T('مثال: شخص 75 كجم، 175 سم، 25 سنة، نشاط متوسط ≈ <b>2700 سعرة</b> للمحافظة.', 'Example: 75 kg, 175 cm, 25 years, moderate activity ≈ <b>2700 kcal</b> to maintain.')}`,
      chips: EN
        ? ['Running calories', 'Swimming calories', 'Weight loss plan', 'Daily protein']
        : ['سعرات الجري', 'سعرات السباحة', 'نظام لخسارة الوزن', 'البروتين اليومي']
    };
  }

  function nutritionReply() {
    return {
      html: `<b>${T('أساسيات التغذية الرياضية 🥗', 'Sports nutrition basics 🥗')}</b>
        ${list([
          T('نص الطبق خضار، ربع بروتين (فراخ/سمك/بيض/بقوليات)، ربع كربوهيدرات (أرز/شوفان/بطاطس)', 'Half the plate vegetables, a quarter protein (chicken/fish/eggs/legumes), a quarter carbs (rice/oats/potatoes)'),
          T('بروتين يومي 1.6-2.2 جم/كجم موزع على الوجبات', 'Daily protein 1.6-2.2 g/kg spread over meals'),
          T('دهون صحية باعتدال: زيت زيتون، مكسرات، أفوكادو', 'Healthy fats in moderation: olive oil, nuts, avocado'),
          T('قبل التمرين: كارب سهل + بروتين خفيف (موز + زبادي)', 'Before training: easy carbs + light protein (banana + yogurt)'),
          T('بعد التمرين: بروتين + كارب خلال ساعتين', 'After training: protein + carbs within two hours'),
          T('ماء 30-35 مل لكل كجم من وزنك يوميًا', 'Water 30-35 ml per kg of body weight daily')
        ])}
        ${link('nutrition.html', T('مولّد النظام الغذائي وحاسبة السعرات ←', 'Meal plan generator and calorie calculator →'))}`,
      chips: EN
        ? ['Weight loss plan', 'Weight gain plan', 'Daily protein', 'Hydration']
        : ['نظام لخسارة الوزن', 'نظام لزيادة الوزن', 'البروتين اليومي', 'شرب الماء']
    };
  }

  function proteinReply() {
    return {
      html: `<b>${T('البروتين اليومي 🍗', 'Daily protein 🍗')}</b><br>${T('الاحتياج اليومي التقريبي:', 'Approximate daily needs:')}
        ${list([
          T('لشخص عادي: 1-1.2 جم/كجم', 'For an average person: 1-1.2 g/kg'),
          T('لخسارة وزن: 1.6-2 جم/كجم', 'For weight loss: 1.6-2 g/kg'),
          T('لبناء عضلات: 1.6-2.2 جم/كجم', 'For muscle gain: 1.6-2.2 g/kg'),
          T('مثال: وزن 80 كجم وهدف بناء عضلات ≈ 130-175 جم بروتين/يوم', 'Example: 80 kg with a muscle-gain goal ≈ 130-175 g protein/day')
        ])}
        ${T('مصادر ممتازة: فراخ، سمك، بيض، جبنة قريش، لبن، عدس، فول، تونة.', 'Excellent sources: chicken, fish, eggs, cottage cheese, milk, lentils, fava beans, tuna.')}
        <br>${link('nutrition.html', T('اعمل نظام فيه البروتين محسوب ←', 'Build a plan with protein calculated →'))}`,
      chips: EN
        ? ['Weight gain plan', 'Supplements', 'Calorie calculator', 'Pre-workout meals']
        : ['نظام لزيادة الوزن', 'المكملات الغذائية', 'حاسبة السعرات', 'وجبات قبل التمرين']
    };
  }

  function waterReply() {
    return {
      html: `<b>${T('شرب الماء 💧', 'Drinking water 💧')}</b><br>${T('القاعدة العامة: <b>30-35 مل لكل كجم</b> من وزنك يوميًا. لو وزنك 80 كجم ≈ 2.4-2.8 لتر.', 'The general rule: <b>30-35 ml per kg</b> of body weight daily. At 80 kg that is ≈ 2.4-2.8 litres.')}
        ${list([
          T('زوّد 500-750 مل لكل ساعة تمرين شاق', 'Add 500-750 ml for every hour of hard training'),
          T('اشرب قبل التمرين وأثناءه وبعده', 'Drink before, during and after training'),
          T('التمرين الطويل أو الجو الحار يحتاج أملاح/إلكتروليت', 'Long training or hot weather needs salts/electrolytes'),
          T('لون البول الفاتح علامة جيدة على الترطيب', 'Light urine colour is a good sign of hydration')
        ])}`,
      chips: EN
        ? ['Weight loss plan', 'Supplements', 'Best sport for weight loss', 'Daily protein']
        : ['نظام لخسارة الوزن', 'المكملات الغذائية', 'أفضل رياضة لخسارة الوزن', 'البروتين اليومي']
    };
  }

  function gymsReply() {
    return {
      html: `<b>${T('النوادي والجيمات 🏟️', 'Gyms and clubs 🏟️')}</b><br>${T('في صفحة النوادي تقدر:', 'On the gyms page you can:')}
        ${list([
          T('تدوّر حسب المدينة والرياضة والسعر', 'Search by city, sport and price'),
          T('تشوف مميزات كل نادي (مسبح، ساونا، مدربين...)', 'See each gym’s features (pool, sauna, coaches...)'),
          T('تضيف ناديك أو جيمك بنفسك للقائمة', 'Add your own gym or club to the list')
        ])}
        ${T('ملاحظة: القائمة الحالية <b>بيانات تجريبية للعرض</b>، فأكّد العنوان والسعر بالاتصال قبل الاشتراك.', 'Note: the current list is <b>demo data</b>, so confirm the address and price by phone before subscribing.')}
        <br>${link('gyms.html', T('افتح دليل النوادي ←', 'Open the gyms directory →'))}`,
      chips: EN
        ? ['Gym in Cairo', 'Swimming club', 'Football club', 'Prices']
        : ['نادي في القاهرة', 'نادي سباحة', 'نادي كرة قدم', 'الأسعار']
    };
  }

  /* ------------------------- الإصابات والإسعافات ------------------------- */
  const INJURY_CHIPS = EN
    ? ['Ankle sprain', 'Knee pain', 'Muscle strain', 'When to see a doctor?']
    : ['التواء الكاحل', 'ألم الركبة', 'شد عضلي', 'إمتى أروح لدكتور؟'];

  const INJURY_WORDS = /(اصاب|injur|\bpains?\b|\bhurt\b|التواء|sprain|شد عضلي|strain|تمزق|\btears?\b|كسر|fracture|خلع|dislocat|تورم|swelling|تشنج|cramp|التهاب|tendin|رباط|ligament|غضروف|meniscus|ارتجاج|concussion|كدمه|bruise|اسعاف|first aid|تاهيل|rehab|دكتور|طبيب|\bdoctors?\b|physio|علاج طبيعي|وجع|(?<![\u0621-\u064A])(?:ال)?الم(?![\u0621-\u064A]))/;

  const INJURIES = [
    {
      id: 'fracture',
      test: /(كسر|شرخ|خلع|fracture|broken|dislocat)/,
      icon: '🦴',
      name: ['كسر أو خلع', 'Fracture or dislocation'],
      what: [
        'كسر في العظم أو خروج المفصل من مكانه بعد صدمة. الحالة دي محتاجة تقييم فوري، مش تمرين.',
        'A broken bone or a joint forced out of place after impact. This needs immediate medical care, not training.'
      ],
      first: [
        ['ثبّت الجزء المصاب في مكانه ومتحركوش.', 'Immobilise the injured area and do not move it.'],
        ['حط كمادات باردة حوالين المنطقة (مش مباشرة على جرح مفتوح).', 'Place cold packs around the area (not directly on an open wound).'],
        ['اتصل بالإسعاف أو روح أقرب طوارئ.', 'Call emergency services or go to the nearest emergency room.']
      ],
      avoid: [
        ['محاولة إرجاع المفصل أو تدليكه بنفسك.', 'Trying to pop the joint back or massaging it yourself.'],
        ['الضغط على الجزء المصاب أو تحميل وزن عليه.', 'Putting weight or pressure on the injured area.']
      ],
      time: ['حسب التشخيص — أسابيع لشهور مع تأهيل.', 'Depends on the diagnosis — weeks to months with rehab.'],
      red: [
        ['تشوه واضح، عظمة ظاهرة، تنميل أو فقدان إحساس.', 'Obvious deformity, visible bone, numbness or loss of sensation.'],
        ['مش قادر تحرك الجزء خالص.', 'You cannot move the area at all.']
      ]
    },
    {
      id: 'concussion',
      test: /(ارتجاج|concussion|ضربه في الراس|head injury|head impact)/,
      icon: '🧠',
      name: ['ارتجاج في المخ', 'Concussion'],
      what: [
        'ارتجاج المخ بعد ضربة في الرأس. مش شرط تفقد الوعي عشان تكون الإصابة جدية.',
        'A concussion after a head impact. You do not have to lose consciousness for it to be serious.'
      ],
      first: [
        ['وقف اللعب فورًا ومترجعش نفس اليوم.', 'Stop playing immediately and do not return the same day.'],
        ['راحة جسدية ومعرفية 24-48 ساعة (شاشات أقل).', 'Physical and mental rest for 24-48 hours (less screen time).'],
        ['متابعة طبيب قبل أي رجوع للرياضة.', 'See a doctor before any return to sport.']
      ],
      avoid: [
        ['الرجوع لنفس المباراة أو التمرين الشديد.', 'Returning to the same match or hard training.'],
        ['تجاهل الصداع أو الدوخة.', 'Ignoring a headache or dizziness.']
      ],
      time: ['أيام لأسابيع، وقرار الرجوع طبي بالكامل.', 'Days to weeks; the return decision is fully medical.'],
      red: [
        ['قيء متكرر، صداع بيزيد، تشوش، زغللة، فقدان وعي، ضعف في طرف أو كلام غير واضح → طوارئ فورًا.', 'Repeated vomiting, worsening headache, confusion, blurred vision, loss of consciousness, weakness or slurred speech → emergency.']
      ]
    },
    {
      id: 'ankle',
      test: /(كاحل|ankle)/,
      icon: '🦶',
      name: ['التواء الكاحل', 'Ankle sprain'],
      what: [
        'التواء أربطة الكاحل، شائع جدًا في كرة القدم والباسكت بول والجري على أرض غير مستوية.',
        'Sprain of the ankle ligaments, very common in football, basketball and running on uneven ground.'
      ],
      first: [
        ['وقف النشاط فورًا، ارفع القدم واستخدم ضغط مرن.', 'Stop the activity immediately, elevate the foot and use light compression.'],
        ['ثلج 10-15 دقيقة كل 2-3 ساعات أول 48 ساعة.', 'Ice for 10-15 minutes every 2-3 hours for the first 48 hours.'],
        ['بعد 48-72 ساعة ابدأ تحريك خفيف بدون ألم.', 'After 48-72 hours, start gentle pain-free movement.']
      ],
      avoid: [
        ['الجري أو القفز على الكاحل المصاب.', 'Running or jumping on the injured ankle.'],
        ['الحرارة أو التدليك العميق أول 48 ساعة.', 'Heat or deep massage in the first 48 hours.']
      ],
      time: ['بسيط 1-2 أسبوع، متوسط 3-6 أسابيع، شديد 8-12 أسبوع مع تأهيل.', 'Mild 1-2 weeks, moderate 3-6 weeks, severe 8-12 weeks with rehab.'],
      red: [
        ['مش قادر تحمل وزن، تورم شديد وسريع، ألم مباشر على عظمة الكاحل → أشعة.', 'Cannot bear weight, severe rapid swelling, or direct pain on the ankle bone → X-ray.']
      ]
    },
    {
      id: 'knee',
      test: /(ركب|knee|منيسك|acl)/,
      icon: '🦵',
      name: ['ألم أو إصابة الركبة', 'Knee pain or injury'],
      what: [
        'ألم الركبة له أسباب: إجهاد الغضروف أو الرباط، ألم أمامي من القفز والسكوات، أو إصابة ACL/منيسك.',
        'Knee pain has several causes: cartilage or ligament irritation, front-knee pain from jumping and squats, or ACL/meniscus injury.'
      ],
      first: [
        ['قلل الحمل ومتعملش الحركة اللي بتوجع.', 'Reduce the load and avoid the painful movement.'],
        ['ثلج 10-15 دقيقة، وتقوية الفخذ والأرداف بمدى غير مؤلم.', 'Ice for 10-15 minutes, and strengthen the thigh and glutes through a pain-free range.'],
        ['لو في طقة + تورم سريع + إحساس بعدم الثبات → دكتور فورًا.', 'A pop with rapid swelling and a feeling of instability → see a doctor immediately.']
      ],
      avoid: [
        ['القفز العميق، السكوات الثقيل، واللف المفاجئ.', 'Deep jumping, heavy squats and sudden twisting.'],
        ['زيادة الأوزان وانت في ألم.', 'Increasing weights while in pain.']
      ],
      time: ['إجهاد بسيط 1-3 أسابيع؛ إصابات الرباط أو الغضروف محتاجة تقييم.', 'Mild irritation 1-3 weeks; ligament or meniscus injuries need assessment.'],
      red: [
        ['المفصل بيقفل أو يفرقع، تورم في خلال ساعات، أو مش قادر تمد الركبة.', 'The joint locks or clicks, swelling within hours, or you cannot straighten the knee.']
      ]
    },
    {
      id: 'strain',
      test: /(شد عضلي|تمزق|هامسترينج|سمانه|strain|hamstring|calf tear|muscle tear)/,
      icon: '💪',
      name: ['شد أو تمزق عضلي', 'Muscle strain or tear'],
      what: [
        'شد أو تمزق في ألياف العضلة (غالبًا الهامسترينج أو السمانة) من انقباض مفاجئ.',
        'A pulled or torn muscle (often hamstring or calf) from a sudden contraction.'
      ],
      first: [
        ['وقف فورًا، ضغط ورفع، وثلج أول 48 ساعة.', 'Stop immediately, compress and elevate, and ice for the first 48 hours.'],
        ['بعد 72 ساعة: تحريك وتمدد خفيف بدون ألم.', 'After 72 hours: gentle pain-free movement and stretching.'],
        ['تقوية تدريجية قبل الرجوع للسرعة أو الأوزان.', 'Progressive strengthening before returning to speed or weights.']
      ],
      avoid: [
        ['التمدد العنيف أول 48 ساعة.', 'Aggressive stretching in the first 48 hours.'],
        ['الرجوع لنفس الشدة فور اختفاء الألم.', 'Returning to the same intensity as soon as pain disappears.']
      ],
      time: ['درجة 1: 1-2 أسبوع، درجة 2: 3-6 أسابيع، درجة 3: 8+ أسابيع.', 'Grade 1: 1-2 weeks, grade 2: 3-6 weeks, grade 3: 8+ weeks.'],
      red: [
        ['تجويف أو كتلة واضحة، ألم شديد، أو كدمات كبيرة.', 'A visible dent or lump, severe pain, or large bruising.']
      ]
    },
    {
      id: 'back',
      test: /(ظهر|\bback\b|backache|lower back|اسفل الظهر)/,
      icon: '🧍',
      name: ['ألم أسفل الظهر', 'Lower-back pain'],
      what: [
        'ألم أسفل الظهر غالبًا من حمل زائد، ضعف عضلات الكور، أو رفع بطريقة غلط.',
        'Lower-back pain often comes from overload, weak core muscles, or lifting with poor form.'
      ],
      first: [
        ['حركة خفيفة ومشي أفضل من الراحة التامة.', 'Light movement and walking beat complete rest.'],
        ['تمارين كور وتنفس، ونوم كافي.', 'Core and breathing exercises, plus enough sleep.'],
        ['لو الألم بينزل في الرجل أو في تنميل → دكتور.', 'If pain travels down the leg or there is numbness → see a doctor.']
      ],
      avoid: [
        ['الرفع من الأرض بظهر مقوس.', 'Lifting from the floor with a rounded back.'],
        ['الجلوس الطويل أو الأوزان الثقيلة وقت الألم.', 'Long sitting or heavy weights while in pain.']
      ],
      time: ['غالبًا 1-2 أسبوع؛ لو مستمر أكتر من 4-6 أسابيع يحتاج تقييم.', 'Usually 1-2 weeks; if it lasts over 4-6 weeks, get assessed.'],
      red: [
        ['تنميل أو ضعف في الرجل، مشكلة في التحكم في البول أو البراز، أو ألم ليلي شديد.', 'Numbness or weakness in the leg, loss of bladder or bowel control, or severe night pain.']
      ]
    },
    {
      id: 'neck',
      test: /(رقبه|رقبة|neck)/,
      icon: '🧣',
      name: ['ألم أو إصابة الرقبة', 'Neck pain or injury'],
      what: [
        'ألم الرقبة غالبًا من الجلوس الطويل، وضعية الشاشة، أو حمل الأثقال بجسم مشدود.',
        'Neck pain often comes from long sitting, screen posture, or lifting with a tense upper body.'
      ],
      first: [
        ['عدّل ارتفاع الشاشة وخد فترات حركة كل 30-45 دقيقة.', 'Adjust your screen height and take movement breaks every 30-45 minutes.'],
        ['حركة خفيفة للرقبة وتمارين لوح الكتف بدون ألم.', 'Gentle neck movement and shoulder-blade exercises without pain.'],
        ['كمادات دافئة للشد العضلي، وباردة لو في إصابة حديثة.', 'Warm packs for muscle tightness, cold packs for a recent impact.']
      ],
      avoid: [
        ['لف الرقبة بعنف أو تمارين رقبة بالأوزان.', 'Forcing neck rotation or weighted neck exercises.'],
        ['النوم على وسادة عالية جدًا.', 'Sleeping on a very high pillow.']
      ],
      time: ['غالبًا أيام لأسبوعين مع تعديل الوضعية.', 'Usually days to two weeks with posture correction.'],
      red: [
        ['تنميل أو ضعف في الذراع، دوخة مع لف الرقبة، أو ألم بعد حادث أو ضربة → دكتور فورًا.', 'Numbness or weakness in the arm, dizziness with neck rotation, or pain after an accident or impact → see a doctor immediately.']
      ]
    },
    {
      id: 'shoulder',
      test: /(كتف|shoulder|rotator)/,
      icon: '🤾',
      name: ['ألم الكتف', 'Shoulder pain'],
      what: [
        'ألم الكتف شائع في السباحة ورفع الأثقال والتنس، وغالبًا من أوتار الكفة المدورة.',
        'Shoulder pain is common in swimming, lifting and tennis, often from the rotator cuff.'
      ],
      first: [
        ['راحة من الحركة المؤلمة فقط، مش توقف كامل.', 'Rest from the painful movement only, not complete inactivity.'],
        ['تقوية عضلات لوح الكتف ومقاومة خفيفة بمدى غير مؤلم.', 'Strengthen the shoulder blade muscles with light resistance in a pain-free range.'],
        ['راجع تقنية الرفع فوق الرأس.', 'Review your overhead lifting technique.']
      ],
      avoid: [
        ['الضغط خلف الرقبة والرفع المتكرر فوق الرأس بسرعة.', 'Behind-the-neck presses and fast repeated overhead lifting.'],
        ['الاستمرار في نفس الحركة المؤلمة.', 'Continuing the same painful movement.']
      ],
      time: ['إجهاد 1-3 أسابيع؛ التهاب وتر 4-8 أسابيع تأهيل.', 'Irritation 1-3 weeks; tendon inflammation 4-8 weeks of rehab.'],
      red: [
        ['ضعف مفاجئ في رفع الذراع أو طقة مع ألم شديد.', 'Sudden weakness lifting the arm, or a pop with severe pain.']
      ]
    },
    {
      id: 'elbow',
      test: /(مرفق|كوع|elbow)/,
      icon: '🎾',
      name: ['ألم المرفق (Tennis elbow)', 'Elbow pain (tennis elbow)'],
      what: [
        'التهاب أوتار المرفق من الحركة المتكررة زي التنس والبادل ورفع الأثقال.',
        'Elbow tendon irritation from repetitive motion such as tennis, padel and weight training.'
      ],
      first: [
        ['قلل الحركة المتكررة والقبضة القوية.', 'Reduce repetitive motion and strong gripping.'],
        ['شد خفيف للساعد وتقوية تحملية تدريجية.', 'Gentle forearm stretching and progressive endurance work.'],
        ['كم ضغط على الساعد ممكن يساعد.', 'A forearm compression strap may help.']
      ],
      avoid: [
        ['الاستمرار بنفس الحمل ونفس الحركة.', 'Continuing the same load and the same movement.'],
        ['الإطالة العنيفة للمرفق.', 'Aggressive elbow stretching.']
      ],
      time: ['3-6 أسابيع، وممكن يطول لو الحمل مستمر.', '3-6 weeks, and may linger if the load continues.'],
      red: [
        ['ألم مستمر وقت الراحة أو تنميل في اليد.', 'Pain at rest or numbness in the hand.']
      ]
    },
    {
      id: 'shin',
      test: /(شين|سبلينت|قصبه|shin|tibialis)/,
      icon: '🏃',
      name: ['ألم الساق الأمامي (Shin splints)', 'Shin splints'],
      what: [
        'ألم الساق الأمامي الداخلي من زيادة الحمل بسرعة في الجري.',
        'Inner shin pain from rapidly increasing running load.'
      ],
      first: [
        ['قلل المسافة والسرعة مؤقتًا.', 'Temporarily reduce distance and speed.'],
        ['حذاء مناسب وثلج بعد التمرين.', 'Proper shoes and ice after training.'],
        ['تقوية السمانة والقدم تدريجيًا.', 'Gradually strengthen the calf and foot.']
      ],
      avoid: [
        ['زيادة المسافة أو الشدة أكتر من 10% أسبوعيًا.', 'Increasing distance or intensity by more than 10% per week.'],
        ['الجري على أرض صلبة بنفس الحذاء القديم.', 'Running on hard ground in old shoes.']
      ],
      time: ['1-3 أسابيع مع تقليل الحمل.', '1-3 weeks with reduced load.'],
      red: [
        ['ألم في عظمة الساق عند اللمس أو وقت الراحة → احتمال شرخ إجهادي، محتاج أشعة.', 'Bone pain on touch or at rest → possible stress fracture, needs imaging.']
      ]
    },
    {
      id: 'achilles',
      test: /(اكيليس|عرقوب|achilles)/,
      icon: '🦶',
      name: ['ألم وتر أكيليس', 'Achilles tendon pain'],
      what: [
        'ألم وتر أكيليس خلف الكعب من زيادة الحمل أو قلة مرونة.',
        'Achilles tendon pain at the back of the heel from increased load or stiffness.'
      ],
      first: [
        ['قلل الجري والقفز.', 'Reduce running and jumping.'],
        ['كعب مرتفع مؤقتًا وتمارين تحميل غريب (Eccentric) تدريجية.', 'A temporary heel raise and progressive eccentric loading exercises.'],
        ['متعملش إطالة عنيفة في الأول.', 'Do not do aggressive stretching at first.']
      ],
      avoid: [
        ['القفز المفاجئ وزيادة السرعة بسرعة.', 'Sudden jumping and rapid speed increases.'],
        ['الإطالة العنيفة أول أسبوع.', 'Aggressive stretching in the first week.']
      ],
      time: ['2-6 أسابيع حسب الشدة.', '2-6 weeks depending on severity.'],
      red: [
        ['صوت طقة + مش قادر تدفع القدم → احتمال قطع وتر، طوارئ.', 'A pop and inability to push off → possible rupture, emergency.']
      ]
    },
    {
      id: 'wrist',
      test: /(رسغ|wrist)/,
      icon: '🤚',
      name: ['التواء أو إجهاد الرسغ', 'Wrist sprain or strain'],
      what: [
        'التواء أو إجهاد الرسغ من السقوط أو حمل الأوزان بزاوية خاطئة.',
        'A wrist sprain or strain from a fall or lifting at a bad angle.'
      ],
      first: [
        ['دعامة أو رباط ضاغط ورفع اليد.', 'Use a splint or compression bandage and elevate the hand.'],
        ['ثلج أول 48 ساعة.', 'Ice for the first 48 hours.'],
        ['تحريك خفيف بعد 48-72 ساعة بدون ألم.', 'Gentle pain-free movement after 48-72 hours.']
      ],
      avoid: [
        ['الضغط على اليد (بلانك/ضغط) وقت الألم.', 'Weight-bearing on the hand (plank/push-up) while in pain.'],
        ['حمل الأوزان بمفصل مقوس.', 'Lifting weights with a bent wrist.']
      ],
      time: ['1-3 أسابيع.', '1-3 weeks.'],
      red: [
        ['تشوه، تنميل في الأصابع، أو ألم شديد عند الحركة.', 'Deformity, finger numbness, or severe pain on movement.']
      ]
    },
    {
      id: 'groin',
      test: /(فتحه|groin|adductor|اصل الفخذ)/,
      icon: '🕺',
      name: ['شد عضلات أصل الفخذ', 'Groin strain'],
      what: [
        'شد عضلات أصل الفخذ (الأدكتور) من تغيير الاتجاه أو الركل المتكرر.',
        'Groin or adductor strain from changing direction or repeated kicking.'
      ],
      first: [
        ['راحة من الركل وتغيير الاتجاه.', 'Rest from kicking and changing direction.'],
        ['تقوية الأدكتور تدريجيًا وتمدد خفيف.', 'Gradually strengthen the adductors with gentle stretching.'],
        ['راجع تقنية الجري والالتفاف.', 'Review running and turning technique.']
      ],
      avoid: [
        ['الرجوع السريع للسرعة أو تغيير الاتجاه.', 'Quick return to sprinting or changing direction.'],
        ['التمدد العنيف وقت الألم.', 'Aggressive stretching while in pain.']
      ],
      time: ['2-4 أسابيع عادة.', 'Usually 2-4 weeks.'],
      red: [
        ['ألم شديد مع كتلة أو كدمات، أو ألم في الخصية.', 'Severe pain with a lump or bruising, or testicular pain.']
      ]
    },
    {
      id: 'plantar',
      test: /(فاشيا|plantar|كعب|heel)/,
      icon: '🦶',
      name: ['ألم كعب القدم (الفاشيا)', 'Heel pain (plantar fasciitis)'],
      what: [
        'ألم كعب القدم (الفاشيا الأخمصية) غالبًا ألم صباحي حاد من الوقوف أو الجري.',
        'Heel pain (plantar fasciitis), often sharp in the morning after standing or running.'
      ],
      first: [
        ['شد الفاشيا وتدليك بطة القدم.', 'Stretch the plantar fascia and massage the arch.'],
        ['دعم قوس القدم وحذاء مريح.', 'Arch support and comfortable shoes.'],
        ['قلل الوقوف الطويل والجري مؤقتًا.', 'Temporarily reduce long standing and running.']
      ],
      avoid: [
        ['المشي حافي على أرض صلبة.', 'Walking barefoot on hard floors.'],
        ['زيادة المسافة بسرعة.', 'Increasing distance too quickly.']
      ],
      time: ['2-6 أسابيع، وممكن يطول.', '2-6 weeks, and may take longer.'],
      red: [
        ['ألم شديد مستمر أو تنميل في القدم.', 'Severe persistent pain or foot numbness.']
      ]
    },
    {
      id: 'cramp',
      test: /(تشنج|cramp|spasm)/,
      icon: '⚡',
      name: ['تشنج عضلي', 'Muscle cramp'],
      what: [
        'تشنج عضلي مفاجئ من الإجهاد أو الجفاف أو نقص الأملاح.',
        'A sudden muscle cramp from fatigue, dehydration or low salts.'
      ],
      first: [
        ['وقف وشد العضلة بلطف.', 'Stop and stretch the muscle gently.'],
        ['سوائل وأملاح، وتدليك خفيف.', 'Fluids and electrolytes, plus light massage.'],
        ['رجوع تدريجي مش مفاجئ.', 'Return gradually, not suddenly.']
      ],
      avoid: [
        ['الاستمرار بنفس الشدة.', 'Continuing at the same intensity.'],
        ['شرب ماء قليل أثناء التمرين الطويل.', 'Drinking too little during long training.']
      ],
      time: ['دقائق عادة، ولو متكرر راجع السبب.', 'Usually minutes; if recurrent, find the cause.'],
      red: [
        ['تشنج متكرر شديد أو مع دوخة أو ضعف.', 'Severe recurrent cramps with dizziness or weakness.']
      ]
    }
  ];

  function findInjury(text) {
    const n = norm(text);
    return INJURIES.find((inj) => inj.test.test(n)) || null;
  }

  function injuryTypeReply(inj, sport) {
    const name = T(inj.name[0], inj.name[1]);
    const sportNote = sport
      ? `<b>${T(`وبالنسبة لـ${sport.name}:`, `For ${sport.name}:`)}</b> ${T('خد بالك من المخاطر دي:', 'Watch out for these risks:')}${list(sport.cons.slice(0, 3))}`
      : '';
    return {
      html: `<b>${inj.icon} ${name}</b><br>${T(inj.what[0], inj.what[1])}
        <b>${T('أول 48-72 ساعة:', 'First 48-72 hours:')}</b>${list(inj.first.map((p) => T(p[0], p[1])))}
        <b>${T('تجنب:', 'Avoid:')}</b>${list(inj.avoid.map((p) => T(p[0], p[1])))}
        <b>${T('مدة التعافي التقريبية:', 'Approximate recovery:')}</b> ${T(inj.time[0], inj.time[1])}
        <b>${T('روح لدكتور فورًا لو:', 'See a doctor immediately if:')}</b>${list(inj.red.map((p) => T(p[0], p[1])))}
        ${sportNote}
        <br>${T('⚠️ ده إرشاد عام مش تشخيص. لو الألم شديد أو مستمر، لازم كشف طبي.', '⚠️ This is general guidance, not a diagnosis. If pain is severe or persistent, get a medical assessment.')}
        <br>${link('workouts.html', T('رجّع نفسك للتمرين بالتدريج ←', 'Return to training gradually →'))} • ${link('nutrition.html', T('تغذية تساعد التعافي ←', 'Nutrition for recovery →'))}`,
      chips: INJURY_CHIPS
    };
  }

  function sportInjuryReply(s) {
    return {
      html: `<b>${T(`الإصابات في ${s.name}`, `Injuries in ${s.name}`)} ${s.icon}</b><br>${T('أكتر المخاطر الشائعة:', 'Most common risks:')}
        ${list(s.cons)}
        <b>${T('إزاي تقلل الخطر:', 'How to reduce the risk:')}</b>${list(s.tips.slice(0, 4))}
        <b>${T('لو حصلت إصابة، أول 48-72 ساعة:', 'If an injury happens, first 48-72 hours:')}</b>${list([
          T('وقف النشاط المؤلم فورًا.', 'Stop the painful activity immediately.'),
          T('حماية + رفع + ضغط مرن، وثلج 10-15 دقيقة.', 'Protect, elevate, apply light compression, and ice for 10-15 minutes.'),
          T('لو مش قادر تحمل الوزن أو في تشوه أو تورم شديد → دكتور.', 'If you cannot bear weight, or there is deformity or severe swelling → see a doctor.')
        ])}
        <b>${T('ارجع للرياضة إمتى؟', 'When can you return?')}</b> ${T('لما الحركة ترجع كاملة بدون ألم، والقوة توصل 90% من الطرف السليم، وبعد ما تجرب حركات الرياضة بشدة تدريجية.', 'When full pain-free movement is back, strength is about 90% of the other side, and you have tested sport-specific moves gradually.')}
        <br>${link('sports.html', T('كل تفاصيل الرياضة ←', 'Full sport details →'))}`,
      chips: INJURY_CHIPS
    };
  }

  function injuryReply() {
    return {
      html: `<b>${T('الإصابات الرياضية: اتعامل معاها إزاي؟ 🩹', 'Sports injuries: how to handle them 🩹')}</b><br>${T('القاعدة الأولى: متكملش تمرين فيه ألم حاد. التعامل بيمشي على مرحلتين — حماية أول 48-72 ساعة، وبعدها تحميل تدريجي.', 'First rule: do not push through sharp pain. Management has two phases — protection for the first 48-72 hours, then gradual loading.')}
        <b>${T('أول 48-72 ساعة (PEACE):', 'First 48-72 hours (PEACE):')}</b>${list([
          T('<b>P</b> حماية: وقف الحركة المؤلمة واستخدم عكاز لو مش قادر تحمل الوزن', '<b>P</b> Protect: stop painful movement and use crutches if you cannot bear weight'),
          T('<b>E</b> رفع: ارفع الجزء المصاب أعلى من مستوى القلب', '<b>E</b> Elevate: raise the injured area above heart level'),
          T('<b>A</b> تجنب مضادات الالتهاب القوية إلا بتوصية طبيب', '<b>A</b> Avoid strong anti-inflammatories unless a doctor advises them'),
          T('<b>C</b> ضغط: رباط ضاغط مرن', '<b>C</b> Compress: a light elastic bandage'),
          T('<b>E</b> تعليم: افهم إصابتك وحدد خطة رجوع واضحة', '<b>E</b> Educate: understand the injury and set a clear return plan')
        ])}
        <b>${T('بعد 72 ساعة (LOVE):', 'After 72 hours (LOVE):')}</b>${list([
          T('<b>L</b> تحميل تدريجي بدون ألم', '<b>L</b> Load gradually without pain'),
          T('<b>O</b> تفاؤل — الخوف الزائد بيبطّأ التعافي', '<b>O</b> Optimism — excessive fear slows recovery'),
          T('<b>P</b> كارديو بلا ألم (مشي/دراجة/سباحة حسب الإصابة)', '<b>P</b> Pain-free cardio (walk/bike/swim depending on the injury)'),
          T('<b>E</b> تمارين تدريجية للقوة والحركة', '<b>E</b> Progressive strength and movement exercises')
        ])}
        ${T('🧊 الثلج مسكن مؤقت: 10-15 دقيقة بفاصل مع حماية الجلد، مش بديل عن التشخيص.', '🧊 Ice is a temporary pain reliever: 10-15 minutes with skin protection; it is not a substitute for diagnosis.')}
        <b>${T('روح طوارئ فورًا لو:', 'Go to emergency immediately if:')}</b>${list([
          T('تشوه واضح، كسر، أو عظمة ظاهرة', 'Obvious deformity, fracture, or visible bone'),
          T('مش قادر تحمل وزن أو تحريك المفصل', 'You cannot bear weight or move the joint'),
          T('تورم شديد وسريع، تنميل أو تغير لون', 'Severe rapid swelling, numbness or colour change'),
          T('ضربة في الرأس مع قيء أو دوخة أو تشوش (ارتجاج)', 'Head impact with vomiting, dizziness or confusion (concussion)'),
          T('ألم شديد مستمر أو حمى', 'Severe persistent pain or fever')
        ])}
        <b>${T('دكتور خلال 48-72 ساعة لو:', 'See a doctor within 48-72 hours if:')}</b>${list([
          T('الألم مستمر أكتر من 3-5 أيام أو بيزيد', 'Pain lasts more than 3-5 days or gets worse'),
          T('تورم متكرر أو المفصل بيفرقع أو بيقفل', 'Recurrent swelling, or the joint clicks or locks'),
          T('نفس الإصابة بتتكرر', 'The same injury keeps recurring'),
          T('مفيش تحسن مع الراحة', 'No improvement with rest')
        ])}
        ${link('workouts.html', T('خطة رجوع تدريجي للتمرين ←', 'Gradual return-to-training plan →'))} • ${link('sports.html', T('إصابات كل رياضة ←', 'Injuries by sport →'))}`,
      chips: INJURY_CHIPS
    };
  }

  function restReply() {
    return {
      html: `<b>${T('الراحة والاستشفاء 😴', 'Rest and recovery 😴')}</b>
        ${list([
          T('نوم <b>7-9 ساعات</b> هو أهم عامل استشفاء', '<b>7-9 hours</b> of sleep is the most important recovery factor'),
          T('راحة 48 ساعة لنفس مجموعة العضلات قبل تدريبها تاني', '48 hours rest for the same muscle group before training it again'),
          T('يوم راحة كامل على الأقل أسبوعيًا', 'At least one full rest day per week'),
          T('تمرين خفيف (مشي/تمدد) أفضل من الراحة الكاملة يوم الاستشفاء', 'Light activity (walk/stretch) beats complete rest on a recovery day'),
          T('بروتين + ماء + كارب كافي بعد التمرين', 'Protein + water + enough carbs after training')
        ])}`,
      chips: EN
        ? ['Warm-up and stretching', 'Supplements', 'Beginner tips', 'Workout plan']
        : ['الإحماء والتمدد', 'المكملات الغذائية', 'نصائح للمبتدئين', 'خطة تمارين']
    };
  }

  function warmupReply() {
    return {
      html: `<b>${T('الإحماء والتمدد 🤸', 'Warm-up and stretching 🤸')}</b>
        ${list([
          T('5-10 دقائق كارديو خفيف (مشي/جري خفيف)', '5-10 minutes of light cardio (walk/light jog)'),
          T('تمدد ديناميكي: دوران كتف، مرجحة أرجل، لانجز خفيف', 'Dynamic stretching: shoulder circles, leg swings, light lunges'),
          T('تمدد ثابت (إطالة) بعد التمرين مش قبله', 'Static stretching after training, not before'),
          T('ابدأ بأوزان خفيفة في أول مجموعة', 'Start with light weights in the first set'),
          T('متتجاهلش إحماء الرقبة والكتف لو تمرينك علوي', 'Do not skip neck and shoulder warm-up for upper-body sessions')
        ])}`,
      chips: EN
        ? ['Sports injuries', 'Rest and recovery', 'Beginner tips', 'Workout plan']
        : ['الإصابات الرياضية', 'الراحة والاستشفاء', 'نصائح للمبتدئين', 'خطة تمارين']
    };
  }

  function supplementsReply() {
    return {
      html: `<b>${T('المكملات الغذائية 💊', 'Supplements 💊')}</b><br>${T('الأكل الحقيقي أولًا. أشهر مكملات لها دليل:', 'Real food first. The most evidence-backed supplements:')}
        ${list([
          T('<b>بروتين واي:</b> وسيلة سهلة للبروتين، مش سحر. 20-30 جم بعد التمرين أو كسناك', '<b>Whey protein:</b> a convenient way to get protein, not magic. 20-30 g after training or as a snack'),
          T('<b>كرياتين مونوهيدرات:</b> 3-5 جم يوميًا، أبحاث قوية على القوة', '<b>Creatine monohydrate:</b> 3-5 g daily, strong research for strength'),
          T('<b>كافيين:</b> قبل التمرين بـ30-60 دقيقة لتحسين التركيز', '<b>Caffeine:</b> 30-60 minutes before training to improve focus'),
          T('<b>أوميجا 3:</b> مفيد لو مش بتاكل سمك كفاية', '<b>Omega-3:</b> useful if you do not eat enough fish')
        ])}
        ${T('⚠️ ابتعد عن المكملات مجهولة المصدر، واستشير دكتور لو عندك حالة صحية أو بتاخد أدوية.', '⚠️ Avoid supplements from unknown sources, and consult a doctor if you have a health condition or take medication.')}`,
      chips: EN
        ? ['Daily protein', 'Weight gain plan', 'Rest and recovery', 'Calorie calculator']
        : ['البروتين اليومي', 'نظام لزيادة الوزن', 'الراحة والاستشفاء', 'حاسبة السعرات']
    };
  }

  function planReply() {
    return {
      html: `<b>${T('خطة تمرين مناسبة 🏋️', 'A suitable workout plan 🏋️')}</b><br>${T('القاعدة الذهبية: اختار خطة تقدر تلتزم بيها.', 'Golden rule: choose a plan you can stick with.')}
        ${list([
          T('مبتدئ: 3 أيام Full Body أسبوعيًا (سكوات + ضغط + سحب + كور)', 'Beginner: 3 Full Body days a week (squat + push + pull + core)'),
          T('خسارة وزن: 3 أيام مقاومة + 150 دقيقة كارديو موزعة', 'Weight loss: 3 resistance days + 150 minutes of cardio spread out'),
          T('بناء عضلات: 4 أيام Upper/Lower أو 3 أيام Full Body مع حمل تدريجي', 'Muscle gain: 4 Upper/Lower days or 3 Full Body days with progressive overload'),
          T('قوة: 3-4 أيام تمارين أساسية بتكرارات 4-6 وراحة 2-3 دقائق', 'Strength: 3-4 days of main lifts, 4-6 reps and 2-3 minutes rest'),
          T('مهم: إحماء 5-10 دقائق + تمدد بعد التمرين + نوم 7-9 ساعات', 'Important: 5-10 minutes warm-up + post-workout stretching + 7-9 hours sleep')
        ])}
        ${link('workouts.html#generator', T('ولّد خطتك الأسبوعية بالتفصيل ←', 'Generate your detailed weekly plan →'))}`,
      chips: EN
        ? ['Beginner workout plan', 'Home workout', 'Rest and recovery', 'Best sport for muscle']
        : ['خطة تمرين للمبتدئين', 'تمرين في البيت', 'الراحة والاستشفاء', 'أفضل رياضة لبناء العضلات']
    };
  }

  function pricingReply() {
    return {
      html: `<b>${T('أسعار الاشتراكات (تقديرية) 💳', 'Membership prices (estimates) 💳')}</b>
        ${list([
          T('جيم عادي: من 300 لـ 1200 جنيه/شهر حسب المدينة والمميزات', 'Standard gym: 300-1,200 EGP/month depending on city and features'),
          T('نادي سباحة: من 500 لـ 1500 جنيه/شهر', 'Swimming club: 500-1,500 EGP/month'),
          T('فنون قتالية: من 400 لـ 1000 جنيه/شهر', 'Martial arts: 400-1,000 EGP/month'),
          T('تنس / بادمنتون: من 500 لـ 1500 جنيه/شهر (ملعب + تدريب)', 'Tennis / badminton: 500-1,500 EGP/month (court + coaching)'),
          T('مدرب شخصي: من 150 لـ 400 جنيه للحصة في المتوسط', 'Personal trainer: 150-400 EGP per session on average')
        ])}
        ${T('الأسعار بتختلف حسب المدينة والموسم، والأفضل تتصلي بالنادي وتتأكدي من التفاصيل.', 'Prices vary by city and season; it is best to call the club and confirm the details.')}
        <br>${link('gyms.html', T('شوف دليل النوادي والأسعار ←', 'See the gyms and prices directory →'))}`,
      chips: EN
        ? ['Gym in Cairo', 'Swimming club', 'Football club', 'How do I choose a gym?']
        : ['نادي في القاهرة', 'نادي سباحة', 'نادي كرة قدم', 'إزاي أختار جيم مناسب؟']
    };
  }

  function beginnerReply() {
    return {
      html: `<b>${T('لو أول مرة تتمرن، ابدأ كده ✅', 'If it is your first time, start like this ✅')}</b>
        ${list([
          T('اختار رياضة أو تمرين بتحبه (الاستمرارية أهم من الكمال)', 'Pick a sport or exercise you enjoy (consistency beats perfection)'),
          T('ابدأ 2-3 مرات أسبوعيًا، 20-30 دقيقة', 'Start 2-3 times a week, 20-30 minutes'),
          T('في الجيم: برنامج Full Body 3 أيام أسبوعيًا', 'At the gym: a 3-day-a-week Full Body program'),
          T('في البيت: مشي + سكوات + ضغط + بلانك', 'At home: walk + squat + push-up + plank'),
          T('زوّد الجهد 10% كل أسبوع فقط', 'Increase effort by only 10% each week'),
          T('سخّن 5-10 دقايق قبل، وتمدد بعد', 'Warm up 5-10 minutes before, stretch after'),
          T('متقارنش نفسك بحد، قارن نفسك بنفسك الشهر اللي فات', 'Do not compare yourself to others; compare to yourself last month')
        ])}
        ${link('chooser.html', T('اختار رياضتك ←', 'Choose your sport →'))} • ${link('workouts.html', T('خطة مبتدئ جاهزة ←', 'A ready beginner plan →'))}`,
      chips: EN
        ? ['Help me choose a sport', 'Workout plan', 'Warm-up and stretching', 'Weight loss plan']
        : ['اختار رياضة مناسبة ليا', 'خطة تمارين', 'الإحماء والتمدد', 'نظام لخسارة الوزن']
    };
  }

  function teamReply() {
    const teams = SPORTS.filter((s) => s.type === 'team').slice(0, 5);
    const askPrefix = T('قوليلي عن ', 'Tell me about ');
    return {
      html: `<b>${T('رياضات جماعية مقترحة 👥', 'Suggested team sports 👥')}</b>${list(teams.map((s) => `${s.icon} <b>${s.name}</b> — ${s.desc.split(T('.', '.'))[0]}.`))}
        ${link('sports.html', T('شوف كل الرياضات الجماعية ←', 'See all team sports →'))}`,
      chips: teams.slice(0, 3).map((s) => `${askPrefix}${s.name}`)
    };
  }

  function soloReply() {
    const solos = ['running', 'swimming', 'cycling', 'bodybuilding', 'yoga'].map((id) => SPORTS.find((s) => s.id === id)).filter(Boolean);
    const askPrefix = T('قوليلي عن ', 'Tell me about ');
    return {
      html: `<b>${T('رياضات فردية مقترحة 👤', 'Suggested individual sports 👤')}</b>${list(solos.map((s) => `${s.icon} <b>${s.name}</b> — ${s.desc.split(T('.', '.'))[0]}.`))}
        ${link('sports.html', T('شوف كل الرياضات الفردية ←', 'See all individual sports →'))}`,
      chips: solos.slice(0, 3).map((s) => `${askPrefix}${s.name}`)
    };
  }

  function bmiReply(text) {
    const nums = (norm(text).match(/\d{2,3}(?:\.\d+)?/g) || []).map(Number).filter((n) => n > 25 && n < 260);
    if (nums.length >= 2) {
      const weight = Math.min(...nums);
      const height = Math.max(...nums);
      if (height >= 130 && weight >= 35) {
        const value = SS.bmi(weight, height);
        const cat = SS.bmiCategory(value);
        const ideal = SS.idealWeight(height);
        return {
          html: `<b>${T('مؤشر كتلة الجسم (BMI)', 'Body mass index (BMI)')}</b><br>${T(
            `وزن ${weight} كجم وطول ${height} سم → <b>${value}</b> (${cat.label}).`,
            `Weight ${weight} kg and height ${height} cm → <b>${value}</b> (${cat.label}).`
          )}
            <br>${T('الوزن الصحي المقترح لطولك:', 'Suggested healthy weight for your height:')} <b>${ideal.min}-${ideal.max} ${T('كجم', 'kg')}</b>.
            <br>${link('nutrition.html', T('احسب سعراتك وخطتك ←', 'Calculate your calories and plan →'))}`,
          chips: EN
            ? ['Calorie calculator', 'Weight loss plan', 'Weight gain plan', 'Hydration']
            : ['حاسبة السعرات', 'نظام لخسارة الوزن', 'نظام لزيادة الوزن', 'شرب الماء']
        };
      }
    }
    return {
      html: `<b>${T('مؤشر كتلة الجسم (BMI)', 'Body mass index (BMI)')}</b><br>${T(
        'المعادلة: الوزن (كجم) ÷ مربع الطول (متر).<br>مثال: 80 كجم ÷ (1.75×1.75) = <b>26.1</b> = زيادة في الوزن.',
        'Formula: weight (kg) ÷ height squared (m).<br>Example: 80 kg ÷ (1.75×1.75) = <b>26.1</b> = overweight.'
      )}
        <br>${T('اكتبلي وزنك وطولك في رسالة واحدة (مثال: وزني 80 وطولي 175) وأنا أحسبها لك.', 'Send me your weight and height in one message (e.g. weight 80 and height 175) and I will calculate it.')}
        <br>${link('nutrition.html', T('أو استخدم الحاسبة ←', 'Or use the calculator →'))}`,
      chips: EN
        ? ['Calorie calculator', 'Weight loss plan', 'Weight gain plan', 'Hydration']
        : ['حاسبة السعرات', 'نظام لخسارة الوزن', 'نظام لزيادة الوزن', 'شرب الماء']
    };
  }

  function womenReply() {
    return {
      html: `<b>${T('الرياضة للنساء والبنات 🌸', 'Sports for women and girls 🌸')}</b>
        ${list([
          T('مفيش رياضة "ممنوعة" على النساء، اختاري اللي بتحبيه', 'No sport is "forbidden" for women; choose what you enjoy'),
          T('تدريب المقاومة آمن ومفيد ومش بيخلي شكل الجسم ذكوري', 'Resistance training is safe, beneficial and will not make your body masculine'),
          T('وقت الدورة الشهرية ممكن تخففي الشدة أو تبدلي بتمدد/مشي حسب حالتك', 'During your period you can reduce intensity or switch to stretching/walking as you feel'),
          T('الحمل يحتاج متابعة دكتور وتعديل الخطة', 'Pregnancy needs a doctor’s follow-up and plan adjustments'),
          T('البروتين والحديد والكالسيوم مهمين بشكل خاص', 'Protein, iron and calcium are especially important')
        ])}`,
      chips: EN
        ? ['Yoga', 'Beginner tips', 'Meal plan', 'Help me choose a sport']
        : ['اليوغا', 'نصائح للمبتدئين', 'نظام غذائي', 'اختار رياضة مناسبة ليا']
    };
  }

  function kidsReply() {
    return {
      html: `<b>${T('الرياضة للأطفال 👧🧒', 'Sports for children 👧🧒')}</b>
        ${list([
          T('الأهم المتعة والحركة مش التنافس أو الأوزان الثقيلة', 'Fun and movement matter most, not competition or heavy weights'),
          T('السباحة، الجمباز، كرة القدم، الكاراتيه اختيارات ممتازة', 'Swimming, gymnastics, football and karate are excellent choices'),
          T('6-12 سنة: 60 دقيقة حركة يوميًا', 'Ages 6-12: 60 minutes of activity daily'),
          T('تجنّب رفع الأوزان الثقيلة قبل سن 14-16 بدون مدرب', 'Avoid heavy lifting before age 14-16 without a coach'),
          T('خلي الطفل يجرب أكتر من رياضة قبل ما يختار', 'Let the child try more than one sport before choosing')
        ])}
        ${link('chooser.html', T('اختبار اختيار الرياضة ←', 'Sport chooser quiz →'))}`,
      chips: EN
        ? ['Swimming', 'Gymnastics', 'Karate', 'Beginner tips']
        : ['السباحة', 'الجمباز', 'الكاراتيه', 'نصائح للمبتدئين']
    };
  }

  function ramadanReply() {
    return {
      html: `<b>${T('التمرين في رمضان 🌙', 'Training in Ramadan 🌙')}</b>
        ${list([
          T('أفضل وقت للتمرين: قبل الفطار بساعة أو بعد الفطار بـ2-3 ساعات', 'Best training time: an hour before iftar or 2-3 hours after iftar'),
          T('قلل الشدة واختصر الجلسة (30-45 دقيقة)', 'Reduce intensity and shorten the session (30-45 minutes)'),
          T('ركز على الحفاظ على العضلات مش الزيادة', 'Focus on maintaining muscle, not gaining'),
          T('بروتين كافي في الفطار والسحور + ماء بين الفطار والسحور', 'Enough protein at iftar and suhoor + water between them'),
          T('لو حسيت بدوخة أو هبوط، أوقف فورًا', 'If you feel dizzy or faint, stop immediately')
        ])}`,
      chips: EN
        ? ['Meal plan', 'Rest and recovery', 'Beginner tips', 'Hydration']
        : ['نظام غذائي', 'الراحة والاستشفاء', 'نصائح للمبتدئين', 'شرب الماء']
    };
  }

  function homeReply() {
    return {
      html: `<b>${T('تمرين في البيت بدون معدات 🏠', 'Home workout without equipment 🏠')}</b>
        ${list([
          T('سكوات وزن الجسم 3×20', 'Bodyweight squat 3×20'),
          T('ضغط 3×10-15 (على الرُكب لو صعب)', 'Push-up 3×10-15 (on your knees if hard)'),
          T('بلانك 3×30-60 ثانية', 'Plank 3×30-60 seconds'),
          T('لانجز 3×10 لكل رجل', 'Lunge 3×10 per leg'),
          T('ماونتن كلايمر 3×30 ثانية', 'Mountain climber 3×30 seconds'),
          T('مشي سريع 20-30 دقيقة', 'Brisk walk 20-30 minutes')
        ])}
        ${link('workouts.html', T('اعمل خطة كاملة حسب هدفك ←', 'Build a full plan for your goal →'))}`,
      chips: EN
        ? ['Workout plan', 'Best sport for weight loss', 'Warm-up and stretching', 'Beginner tips']
        : ['خطة تمارين', 'أفضل رياضة لخسارة الوزن', 'الإحماء والتمدد', 'نصائح للمبتدئين']
    };
  }

  function aboutReply() {
    return {
      html: `<b>${T('أنا كوتش ستارت 🤖', 'I am Coach Start 🤖')}</b><br>${T('مساعدك داخل موقع <b>Sport Start</b>. أقدر أساعدك في:', 'Your assistant inside <b>Sport Start</b>. I can help you with:')}
        ${list([
          T('معلومات وافية عن أي رياضة (فوائد، عيوب، معدات، سعرات)', 'Detailed info on any sport (benefits, drawbacks, equipment, calories)'),
          T('اختيار الرياضة المناسبة لهدفك', 'Choosing the right sport for your goal'),
          T('حساب السعرات والبروتين وشرح التغذية', 'Calorie and protein calculations and nutrition explanations'),
          T('الإصابات الشائعة، الإسعافات الأولية، ومتى تحتاج دكتور', 'Common injuries, first aid, and when to see a doctor'),
          T('خطط التمرين والنصائح للمبتدئين', 'Workout plans and beginner tips'),
          T('النوادي والجيمات القريبة', 'Nearby gyms and clubs')
        ])}
        ${T('جرّب تسألني: "قوليلي عن السباحة" أو "أفضل رياضة لخسارة الوزن".', 'Try asking me: "Tell me about swimming" or "Best sport for weight loss".')}`,
      chips: BASE_CHIPS
    };
  }

  /* ------------------------- محرك الرد ------------------------- */
  function respond(raw) {
    const text = String(raw || '').trim();
    const n = norm(text);
    if (!n) return { html: T('اكتب سؤالك وأنا معاك 💪', 'Type your question and I am with you 💪'), chips: BASE_CHIPS };

    const found = findSports(text);

    /* ألم الصدر/البطن مش إصابة عضلية عادية — تنبيه طبي */
    if (/(صدر|chest|بطن|معده|معدة|stomach|abdominal)/.test(n) && /((?<![\u0621-\u064A])(?:ال)?الم(?![\u0621-\u064A])|وجع|\bpains?\b|\bhurt\b|\baches?\b)/.test(n)) {
      return {
        html: `<b>${T('⚠️ ألم في الصدر أو البطن', '⚠️ Chest or abdominal pain')}</b><br>${T('النوع ده مش إصابة رياضية عادية. لو الألم في الصدر، أو معاه ضيق نفس أو عرق أو دوخة أو ألم في الذراع → اتصل بالإسعاف فورًا. ألم البطن الشديد أو المستمر محتاج كشف طبي، ومتبدأش تمرين عليه.', 'This is not a typical sports injury. If chest pain comes with shortness of breath, sweating, dizziness or arm pain → call emergency services immediately. Severe or persistent abdominal pain needs a medical assessment; do not train through it.')}`,
        chips: INJURY_CHIPS
      };
    }

    /* الإصابات أولًا: نوع الإصابة، أو إصابة رياضة معينة، أو إرشاد عام */
    const injury = findInjury(text);
    if (injury || INJURY_WORDS.test(n)) {
      if (injury) return injuryTypeReply(injury, found[0]);
      if (found.length) return sportInjuryReply(found[0]);
      return injuryReply();
    }

    const wantsCompare = /(مقارنه|مقارنة|افضل|ولا|vs|فرق|بين|compare|difference|better|between)/.test(n);

    if (found.length >= 2 && wantsCompare) {
      return {
        html: compareSports(found[0], found[1]),
        chips: EN
          ? [`Benefits of ${found[0].name}`, `Benefits of ${found[1].name}`, 'Help me choose a sport']
          : [`فوائد ${found[0].name}`, `فوائد ${found[1].name}`, 'اختار رياضة مناسبة ليا']
      };
    }
    if (found.length >= 1) {
      const sport = found[0];
      return sportReply(sport, n, text);
    }

    if (/(اسعار|سعر الاشتراك|تكلفه|فلوس|مصاريف|بكام|price|prices|cost|fees|how much|subscription)/.test(n)) return pricingReply();
    if (/(في البيت|بدون معدات|بدون جيم|البيت|at home|home workout|no equipment|without gym|without equipment)/.test(n)) return homeReply();
    if (/(خطه تمرين|خطة تمرين|برنامج تمرين|جدول تمرين|خطه اسبوعيه|خطة اسبوعية|تمارين|تمرين|workout plan|training plan|weekly plan|routine|schedule|program)/.test(n)) return planReply();

    if (/(جيم|نادي|نوادي|صاله|صالة|اشتراك|gym|gyms|club|clubs|membership)/.test(n)) return gymsReply();

    if (/(مؤشر كتله|bmi|كتله الجسم|body mass)/.test(n)) return bmiReply(text);
    if (/(مكمل|كرياتين|whey|بروتين بودر|سيرياس|supplement|creatine|protein powder)/.test(n)) return supplementsReply();
    if (/(نوم|راحه|استشفاء|تعب|ارهاق|sleep|rest|recovery|tired|fatigue)/.test(n)) return restReply();
    if (/(احماء|تسخين|تمدد|اطاله|warm.?up|stretch|mobility)/.test(n)) return warmupReply();
    if (/(ماء|مياه|ميه|اشرب|ترطيب|جفاف|water|hydrat|drink)/.test(n)) return waterReply();
    if (/(رمضان|صيام|صايم|ramadan|fasting)/.test(n)) return ramadanReply();
    if (/(اطفال|طفل|عمر|سن|كبار|kids|children|child)/.test(n)) return kidsReply();
    if (/(نساء|بنات|ستات|حامل|دوره شهريه|women|female|girls|pregnan|period)/.test(n)) return womenReply();
    if (/(تخس|اخس|خس|انحف|نحف|خساره|انزل وزن|انقص وزن|دايت|رجيم|حرق دهون|دهون|تنشيف|lose weight|weight loss|fat loss|slim|cut fat)/.test(n)) return lossReply();
    if (/(بروتين|protein)/.test(n)) return proteinReply();
    if (/(ازيد وزن|زياده وزن|اتخن|تخين|تضخيم|ضخامه|بلك|عضلات|gain weight|weight gain|bulk|muscle mass|build muscle)/.test(n)) return gainReply();
    if (/(سعرات|سعره|كالوري|حرق|calorie|calories|kcal)/.test(n)) return calorieReply();
    if (/(غذاء|تغذيه|نظام غذائي|وجبات|وجبه|اكل|دايت|طبخ|nutrition|\bmeals?\b|\bfood\b|\beat\b|diet)/.test(n)) return nutritionReply();
    if (/(جماعي|فريق|team|group)/.test(n)) return teamReply();
    if (/(فردي|لوحدي|لحالي|solo|alone|individual)/.test(n)) return soloReply();
    if (/(اختار|اختيار|مناسب ليا|انسب|محتار|ترشح|رياضه ايه|ايه الرياضه|ابدا رياضه|choose|pick|which sport|best sport|recommend|help me choose)/.test(n)) return chooseReply();
    if (/(مبتدئ|اول مره|ازاي ابدا|ابدا|ابدأ|beginner|first time|how do i start|how to start)/.test(n)) return beginnerReply();
    if (/(بتعمل ايه|الموقع|ازاي استخدم|خدمات|بتقدم|انت مين|مين انت|كوتش|who are you|what can you do|the site|about you|coach)/.test(n)) return aboutReply();
    if (/(سلام|اهلا|هلا|هاي|صباح|مساء|ازيك|عامل ايه|\bhello\b|\bhi\b|\bhey\b|good morning|good evening)/.test(n)) {
      return {
        html: T(
          'أهلًا بيك يا بطل 💪 أنا <b>كوتش ستارت</b>. اسألني عن أي رياضة، أو خليني أساعدك تختار الرياضة المناسبة ليك.',
          'Welcome, champ 💪 I am <b>Coach Start</b>. Ask me about any sport, or let me help you choose the right one.'
        ),
        chips: BASE_CHIPS
      };
    }
    if (/(شكرا|تسلم|مشكور|تمام|جميل|رائع|thanks|thank you|great|cool|nice)/.test(n)) {
      return {
        html: T(
          'العفو يا بطل 💚 أي وقت تحتاجني أنا موجود. تحب نسأل عن رياضة معينة ولا نبدأ بخطة؟',
          'You are welcome, champ 💚 I am here whenever you need me. Want to ask about a specific sport or start with a plan?'
        ),
        chips: BASE_CHIPS
      };
    }

    return {
      html: `${T('مش متأكد إني فهمت قصدك 🤔', 'I am not sure I understood 🤔')}<br>${T('جرّب تسألني عن:', 'Try asking me about:')}
        ${list([
          T('رياضة معينة: "قوليلي عن السباحة"', 'A specific sport: "Tell me about swimming"'),
          T('هدفك: "عايز أخس" أو "عايز أضخم"', 'Your goal: "I want to lose weight" or "I want to bulk"'),
          T('التغذية: "البروتين اليومي" أو "حاسبة السعرات"', 'Nutrition: "Daily protein" or "Calorie calculator"'),
          T('التمرين: "خطة للمبتدئين" أو "تمرين في البيت"', 'Training: "Beginner plan" or "Home workout"')
        ])}`,
      chips: BASE_CHIPS
    };
  }

  /* ------------------------- واجهة الشات ------------------------- */
  function buildUI() {
    const fab = document.createElement('button');
    fab.className = 'chat-fab';
    fab.id = 'chatFab';
    fab.setAttribute('aria-label', T('افتح كوتش ستارت', 'Open Coach Start'));
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<span>💬</span><span class="fab-dot"></span>';

    const panel = document.createElement('div');
    panel.className = 'chat-panel';
    panel.id = 'chatPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', T('كوتش ستارت - المساعد الرياضي', 'Coach Start - sports assistant'));
    panel.innerHTML = `
      <div class="chat-head">
        <div class="chat-avatar"><img src="assets/logo.svg" alt="Sport Start"></div>
        <div class="ch-info"><b>${T('كوتش ستارت', 'Coach Start')}</b><span>${T('متصل الآن', 'Online now')}</span></div>
        <div class="ch-actions">
          <button type="button" id="chatReset" title="${T('محادثة جديدة', 'New chat')}" aria-label="${T('محادثة جديدة', 'New chat')}">↺</button>
          <button type="button" id="chatClose" title="${T('إغلاق', 'Close')}" aria-label="${T('إغلاق الشات', 'Close chat')}">✕</button>
        </div>
      </div>
      <div class="chat-msgs" id="chatMsgs" aria-live="polite"></div>
      <div class="chat-chips" id="chatChips"></div>
      <form class="chat-form" id="chatForm">
        <input id="chatInput" type="text" placeholder="${T('اكتب سؤالك هنا...', 'Type your question here...')}" autocomplete="off" maxlength="2000" aria-label="${T('رسالتك', 'Your message')}">
        <button type="submit" aria-label="${T('إرسال', 'Send')}">➤</button>
      </form>`;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const msgs = panel.querySelector('#chatMsgs');
    const chipsEl = panel.querySelector('#chatChips');
    const form = panel.querySelector('#chatForm');
    const input = panel.querySelector('#chatInput');
    const closeBtn = panel.querySelector('#chatClose');
    const resetBtn = panel.querySelector('#chatReset');

    let history = [];
    let aiHistory = [];
    let typingEl = null;
    let busy = false;
    let aiRequestId = 0;

    const AI_MAX_HISTORY = 12;
    const AI_MAX_MESSAGE_CHARS = 2000;

    function storeHistory() {
      try {
        sessionStorage.setItem('ss_chat_history', JSON.stringify(history.slice(-40)));
        sessionStorage.setItem('ss_chat_ai_history', JSON.stringify(aiHistory.slice(-40)));
        sessionStorage.setItem('ss_chat_lang', EN ? 'en' : 'ar');
      } catch (e) {}
    }

    function scrollDown() {
      requestAnimationFrame(() => { msgs.scrollTop = msgs.scrollHeight; });
    }

    function addMessage(role, html, save = true) {
      const wrap = document.createElement('div');
      wrap.className = 'msg ' + (role === 'user' ? 'msg-user' : 'msg-bot');
      const avatar = document.createElement('div');
      avatar.className = 'msg-avatar';
      avatar.textContent = role === 'user' ? '🙋' : '🤖';
      const bubble = document.createElement('div');
      bubble.className = 'msg-bubble';
      bubble.innerHTML = html;
      wrap.appendChild(avatar);
      wrap.appendChild(bubble);
      msgs.appendChild(wrap);
      if (save) {
        history.push({ role, html });
        storeHistory();
      }
      scrollDown();
      return bubble;
    }

    function setChips(items) {
      chipsEl.innerHTML = '';
      (items || BASE_CHIPS).slice(0, 6).forEach((label) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.addEventListener('click', () => send(label));
        chipsEl.appendChild(b);
      });
    }

    function showTyping() {
      if (typingEl) return;
      const wrap = document.createElement('div');
      wrap.className = 'msg msg-bot';
      wrap.id = 'chatTyping';
      wrap.innerHTML = '<div class="msg-avatar">🤖</div><div class="msg-bubble"><span class="typing"><span></span><span></span><span></span></span><span class="typing-label">' + T('جاري الكتابة...', 'Typing...') + '</span></div>';
      msgs.appendChild(wrap);
      typingEl = wrap;
      scrollDown();
    }

    function hideTyping() {
      if (typingEl) { typingEl.remove(); typingEl = null; }
    }

    /* ---------- عرض رد Gemini بأمان (بدون HTML من الموديل) ---------- */
    function renderAiText(text) {
      const lines = esc(String(text || '')).split(/\r?\n/);
      let html = '';
      let inList = false;

      const inline = (value) => value
        .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
        .replace(/__([^_]+)__/g, '<b>$1</b>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a class="mb-link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

      lines.forEach((raw) => {
        const line = raw.trim();
        if (!line) {
          if (inList) { html += '</ul>'; inList = false; }
          return;
        }

        const bullet = line.match(/^[-*•]\s+(.+)$/);
        const numbered = line.match(/^\d+[.)]\s+(.+)$/);
        if (bullet || numbered) {
          if (!inList) { html += '<ul>'; inList = true; }
          html += `<li>${inline((bullet || numbered)[1])}</li>`;
          return;
        }

        if (inList) { html += '</ul>'; inList = false; }
        const heading = line.match(/^#{1,6}\s+(.+)$/);
        html += (html ? '<br>' : '') + (heading ? `<b>${inline(heading[1])}</b>` : inline(line));
      });

      if (inList) html += '</ul>';
      return html || esc(String(text || ''));
    }

    /* ---------- رسائل الأخطاء والتوجيه ---------- */
    function notice(kind) {
      const loginHref = 'login.html' + (EN ? '?lang=en' : '');
      const login = '<a class="mb-link" href="' + loginHref + '">' + T('سجّل دخول', 'Sign in') + '</a>';
      const messages = {
        auth: T(
          `🔒 عشان تجرب ردود Gemini، ${login} الأول. دلوقتي برد من معرفة الموقع.`,
          `🔒 To use Gemini replies, ${login} first. For now I will answer from the site knowledge base.`
        ),
        network: T(
          '⚠️ تعذر الاتصال بالمساعد الذكي. برد عليك من معرفة الموقع دلوقتي.',
          '⚠️ Could not reach the smart assistant. I will answer from the site knowledge base for now.'
        ),
        rate: T(
          '⏳ وصلت للحد الأقصى من الرسائل. جرب تاني بعد شوية.',
          '⏳ You reached the message limit. Please try again shortly.'
        ),
        too_long: T(
          '✂️ الرسالة طويلة أو عدد الرسائل كبير. اختصر رسالتك أو ابدأ محادثة جديدة.',
          '✂️ Your message is too long or there are too many messages. Shorten it or start a new chat.'
        ),
        empty: T(
          '⚠️ المساعد ماردش. جرب تاني.',
          '⚠️ The assistant did not reply. Please try again.'
        ),
        generic: T(
          '⚠️ حصل خطأ غير متوقع. جرب تاني.',
          '⚠️ Something went wrong. Please try again.'
        )
      };
      return `<div class="chat-notice">${messages[kind] || messages.generic}</div>`;
    }

    async function classifyFunctionError(error) {
      let status = Number(error?.status || error?.context?.status || 0);
      let code = '';
      try {
        if (error?.context && typeof error.context.json === 'function') {
          const body = await error.context.json();
          status = Number(body?.status || status);
          code = String(body?.error || '');
        }
      } catch (e) {}
      if (status === 401 || code === 'unauthorized') return 'auth';
      if (status === 429 || code === 'rate_limited') return 'rate';
      if (code === 'message_too_long' || code === 'too_many_messages' || code === 'conversation_too_long') return 'too_long';
      if (!status || /failed to fetch|failed to send|network|load failed|relay/i.test(String(error?.message || ''))) return 'network';
      return 'generic';
    }

    async function getAiReply(clean) {
      if (clean.length > AI_MAX_MESSAGE_CHARS) throw { kind: 'too_long' };
      if (!window.ssDb) throw { kind: 'network' };

      let session = null;
      try {
        const { data } = await window.ssDb.auth.getSession();
        session = data?.session || null;
      } catch (e) {
        session = null;
      }
      if (!session) throw { kind: 'auth' };

      const messages = aiHistory.concat({ role: 'user', content: clean }).slice(-AI_MAX_HISTORY);
      let result;
      try {
        result = await window.ssDb.functions.invoke('chat', {
          body: { messages, lang: EN ? 'en' : 'ar' }
        });
      } catch (e) {
        throw { kind: await classifyFunctionError(e), error: e };
      }
      if (result.error) throw { kind: await classifyFunctionError(result.error), error: result.error };

      const text = String(result.data?.reply || '').trim();
      if (!text) throw { kind: 'empty' };

      aiHistory = messages.concat({ role: 'assistant', content: text }).slice(-AI_MAX_HISTORY);
      return { html: renderAiText(text), chips: BASE_CHIPS };
    }

    async function send(text) {
      const clean = String(text || '').trim();
      if (!clean || busy) return;

      busy = true;
      const requestId = ++aiRequestId;
      addMessage('user', esc(clean));
      input.value = '';
      showTyping();

      try {
        const reply = await getAiReply(clean);
        if (requestId !== aiRequestId) return;
        hideTyping();
        addMessage('bot', reply.html);
        setChips(reply.chips);
      } catch (err) {
        if (requestId !== aiRequestId) return;
        hideTyping();
        const kind = err && err.kind ? err.kind : 'generic';
        const canFallback = kind !== 'too_long';
        let html = notice(kind);
        let chips = BASE_CHIPS;

        if (canFallback) {
          const local = respond(clean);
          html += local.html;
          chips = local.chips;
        }

        addMessage('bot', html);
        setChips(chips);
      } finally {
        if (requestId === aiRequestId) {
          busy = false;
          input.focus();
        }
      }
    }

    function open() {
      panel.classList.add('open');
      fab.classList.add('hidden');
      fab.setAttribute('aria-expanded', 'true');
      setTimeout(() => input.focus(), 180);
    }

    function close() {
      panel.classList.remove('open');
      fab.classList.remove('hidden');
      fab.setAttribute('aria-expanded', 'false');
    }

    function greet() {
      addMessage('bot', EN
        ? 'Welcome to <b>Sport Start</b> 💪<br>I am <b>Coach Start</b>, your sports assistant. I can explain any sport, help you choose what suits your goal, count your calories, and build a nutrition and workout plan.<br>Where would you like to start?'
        : `أهلًا بيك في <b>Sport Start</b> 💪<br>أنا <b>كوتش ستارت</b>، مساعدك الرياضي. أقدر أشرحلك أي رياضة، أساعدك تختار الأنسب لهدفك، أحسب سعراتك، وأجهّزلك خطة تغذية وتمرين.
        <br>تحب نبدأ بإيه؟`, false);
      setChips(BASE_CHIPS);
    }

    /* استرجاع المحادثة — تُمسح لو اللغة اتغيرت */
    try {
      const savedLang = sessionStorage.getItem('ss_chat_lang');
      const saved = JSON.parse(sessionStorage.getItem('ss_chat_history') || '[]');
      const savedAi = JSON.parse(sessionStorage.getItem('ss_chat_ai_history') || '[]');
      if (savedLang && savedLang !== (EN ? 'en' : 'ar')) {
        sessionStorage.removeItem('ss_chat_history');
        sessionStorage.removeItem('ss_chat_ai_history');
        aiHistory = [];
        greet();
        storeHistory();
      } else if (Array.isArray(saved) && saved.length) {
        history = saved;
        aiHistory = Array.isArray(savedAi)
          ? savedAi.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
          : [];
        saved.forEach((m) => addMessage(m.role, m.html, false));
        setChips(BASE_CHIPS);
      } else {
        aiHistory = [];
        greet();
      }
    } catch (e) {
      aiHistory = [];
      greet();
    }

    fab.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    resetBtn.addEventListener('click', () => {
      aiRequestId++;
      busy = false;
      history = [];
      aiHistory = [];
      storeHistory();
      msgs.innerHTML = '';
      hideTyping();
      greet();
      input.focus();
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      send(input.value);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) close();
    });

    /* أوامر سريعة من الصفحات: data-ask */
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-ask]');
      if (!trigger) return;
      e.preventDefault();
      open();
      setTimeout(() => send(trigger.getAttribute('data-ask')), 220);
    });
  }

  document.addEventListener('DOMContentLoaded', buildUI);
})();
