/* =========================================================
   Sport Start — Exercise Guide data
   بيانات دليل التمارين: عضلات + تمارين + نصائح أداء (عربي / إنجليزي).
   ---------------------------------------------------------
   إضافة ميديا لتمرين:
   1) حط ملف الصورة أو الفيديو في المسار:
        ./media/exercises/<muscle>/<id>.<ext>
      مثال: ./media/exercises/chest/bench-press.jpg
   2) عدّل media.type و media.src للتمرين هنا.
      - image:   ./media/exercises/<muscle>/<id>.jpg|jpeg|png|webp|gif
      - video:   ./media/exercises/<muscle>/<id>.mp4|webm|ogg
      - youtube: https://www.youtube-nocookie.com/embed/<VIDEO_ID>
   3) لو مفيش ميديا، سيب src فاضي — البوت هيعرض ملاحظة
      "الشرح قريبًا" مع النصائح بدل صورة مكسورة.
   أي رابط تاني غير المسارات النسبية أعلاه أو روابط
   youtube-nocookie.com/embed هيتجاهله البوت تلقائيًا.
   ========================================================= */
(function () {
  "use strict";

  const MUSCLES = ["chest", "back", "shoulders", "biceps", "triceps", "legs", "abs"];

  const EXERCISES = [
    /* ------------------------- Chest / الصدر ------------------------- */
    {
      id: "bench-press",
      muscle: "chest",
      name: { ar: "بنش برس بار", en: "Barbell bench press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ثبّت الكتفين والقدمين على الأرض، وانزل بالبار ببطء لحد منتصف الصدر.",
          "خلّي الكوع أقرب للجسم شوية ومتفتحوش بالكامل عشان تحمي كتفك."
        ],
        en: [
          "Keep shoulders and feet planted; lower the bar slowly to mid-chest.",
          "Keep elbows slightly tucked rather than fully flared to protect your shoulders."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "dumbbell-bench-press",
      muscle: "chest",
      name: { ar: "بنش برس دمبل", en: "Dumbbell bench press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "الدمبل أسهل في التحكم للمبتدئ، ابدأ بوزن خفيف واتعلم الحركة.",
          "انزل بالدمبل لحد ما تحس بشد في الصدر ومترجّحش الأوزان."
        ],
        en: [
          "Dumbbells are easier for beginners to control — start light and learn the pattern.",
          "Lower until you feel a stretch in your chest and avoid swinging the weights."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "incline-bench-press",
      muscle: "chest",
      name: { ar: "بنش برس مائل", en: "Incline bench press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ميل 30 درجة بيركّز على أعلى الصدر، متزودش الميل عن كده.",
          "حافظ على ظهرك ملتصق بالبنش وقدميك ثابتتين على الأرض."
        ],
        en: [
          "A 30° incline targets the upper chest; avoid going steeper.",
          "Keep your back pressed to the bench and your feet planted."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "dumbbell-fly",
      muscle: "chest",
      name: { ar: "تفتيح دمبل", en: "Dumbbell fly" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "متحاولش تفتح زيادة عن اللازم لتجنب إجهاد الكتف، وخلّي الكوع ميل بسيط.",
          "ركّز على ضم الدمبل من الصدر مش من الذراع."
        ],
        en: [
          "Don't open too wide to avoid shoulder strain; keep a slight bend in the elbows.",
          "Focus on squeezing the dumbbells together using your chest, not your arms."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "push-up",
      muscle: "chest",
      name: { ar: "ضغط (بوش أب)", en: "Push-up" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "الجسم خط مستقيم من الرأس للكعب، ومتنزلش بسرعة.",
          "لو صعب عليك ابدأ بضغط على الركب أو على حيطة."
        ],
        en: [
          "Keep your body in a straight line from head to heels and don't drop fast.",
          "If it feels hard, start on your knees or with your hands on a wall."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "cable-crossover",
      muscle: "chest",
      name: { ar: "كابل كروس", en: "Cable crossover" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ركّز على انقباض الصدر في نهاية الحركة وثبّت الكوع بحركة خفيفة.",
          "اختار وزن تقدر تتحكم فيه ومترجّحش جسمك مع الكابل."
        ],
        en: [
          "Squeeze your chest at the end of the movement and keep a slight bend in the elbows.",
          "Choose a weight you can control and don't let your body swing with the cable."
        ]
      },
      equipment: "gym",
      level: 2
    },

    /* ------------------------- Back / الظهر ------------------------- */
    {
      id: "lat-pulldown",
      muscle: "back",
      name: { ar: "سحب علوي (لات)", en: "Lat pulldown" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "اسحب بالكوع مش باليد، وافتح صدرك وحافظ على ظهر مستقيم.",
          "متسحبش البار خلف الرقبة، اسحبه لحد أعلى الصدر."
        ],
        en: [
          "Pull with your elbows, not your hands, and open your chest while keeping your back straight.",
          "Never pull the bar behind your neck — bring it to your upper chest."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "seated-cable-row",
      muscle: "back",
      name: { ar: "سحب أرضي", en: "Seated cable row" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "حافظ على ظهر مستقيم ومتلفّش بجذعك مع كل تكرار.",
          "اسحب المقبض ناحية الوسط وخلّي الكوع قريب من الجسم."
        ],
        en: [
          "Keep your back straight and don't swing your torso on each rep.",
          "Pull the handle toward your midsection and keep your elbows close to your body."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "bent-over-row",
      muscle: "back",
      name: { ar: "تجديف بار منحني", en: "Bent-over barbell row" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "اسحب البار لبطنك وضغط الكتفين لتحت، وخلّي ظهرك مستقيم.",
          "ابدأ بوزن خفيف واتعلم ميل الورك قبل ما تزوّد الحمل."
        ],
        en: [
          "Row the bar to your belly and keep your shoulders down and back straight.",
          "Start light and learn to hinge at the hips before adding weight."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "pull-up",
      muscle: "back",
      name: { ar: "عقلة (بولي أب)", en: "Pull-up" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "استخدم مساعدة لو مش قادر تعمل تكرار كامل، ومتشدش جسمك بقوة.",
          "انزل ببطء لحد ما تمد الدراع بالكامل."
        ],
        en: [
          "Use assistance if you can't do a full rep yet, and avoid jerking your body.",
          "Lower slowly until your arms are fully extended."
        ]
      },
      equipment: "body",
      level: 2
    },
    {
      id: "one-arm-dumbbell-row",
      muscle: "back",
      name: { ar: "سحب دمبل بذراع واحدة", en: "One-arm dumbbell row" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ظهرك موازي للأرض ومتلفّش بجسمك مع التكرار.",
          "اسحب الدمبل ناحية الوسط وخلّي الكتف بعيد عن الودان."
        ],
        en: [
          "Keep your back parallel to the floor and don't twist as you row.",
          "Pull the dumbbell toward your waist and keep your shoulder away from your ear."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "superman",
      muscle: "back",
      name: { ar: "سوبرمان", en: "Superman" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ارفع يدين ورجلين معًا ببطء وحافظ على رقبتك محايدة.",
          "ثبّت الوضعية ثانية فوق قبل النزول بتحكم."
        ],
        en: [
          "Lift arms and legs together slowly and keep your neck neutral.",
          "Pause briefly at the top before lowering with control."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "face-pull",
      muscle: "back",
      name: { ar: "فيس بول", en: "Face pull" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "اسحب الحبل ناحية وشك وافتح الكوع لبرا في نهاية الحركة.",
          "ممتاز لقوام الكتف وتقوية الظهر العلوي — ركّز على الحركة البطيئة."
        ],
        en: [
          "Pull the rope toward your face and open your elbows at the end.",
          "Great for shoulder posture and upper-back strength — move slowly."
        ]
      },
      equipment: "gym",
      level: 1
    },

    /* ------------------------- Shoulders / الكتف ------------------------- */
    {
      id: "overhead-press",
      muscle: "shoulders",
      name: { ar: "ضغط كتف بار", en: "Barbell overhead press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "متقوسش ظهرك للخلف، وشدّ وسطك خلال الرفع.",
          "خلّي البار قريب من وشك وهو طالع فوق."
        ],
        en: [
          "Don't arch your lower back, and brace your core as you press.",
          "Keep the bar close to your face as it travels overhead."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "dumbbell-shoulder-press",
      muscle: "shoulders",
      name: { ar: "ضغط كتف دمبل", en: "Dumbbell shoulder press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ابدأ بوزن خفيف للتحكم وارفع الدمبل فوق الكتف مباشرة.",
          "متقفلش الكوع تمامًا في الأعلى."
        ],
        en: [
          "Start light to stay in control and press the dumbbells directly overhead.",
          "Don't fully lock out your elbows at the top."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "lateral-raise",
      muscle: "shoulders",
      name: { ar: "رفع جانبي", en: "Lateral raise" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ارفع في مستوى الجسم وبطء في النزول.",
          "استخدم وزن خفيف ومتساعدش بهزّ جسمك."
        ],
        en: [
          "Raise to shoulder level and lower slowly.",
          "Use a light weight and don't use momentum to swing it up."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "front-raise",
      muscle: "shoulders",
      name: { ar: "رفع أمامي", en: "Front raise" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "متزودش الوزن عشان متحركش جسمك للخلف.",
          "ارفع لحد مستوى الكتف فقط وثبّت للحظة."
        ],
        en: [
          "Don't go too heavy or your body will swing back.",
          "Raise only to shoulder height and pause briefly."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "rear-delt-raise",
      muscle: "shoulders",
      name: { ar: "رفع خلفي منحني", en: "Bent-over rear delt raise" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "لف الكتف لتحت في نهاية الحركة ومتخفّضش الوزن بسرعة.",
          "حافظ على ظهر مستقيم وميل بسيط من الورك."
        ],
        en: [
          "Turn the shoulder down at the end of each rep and lower slowly.",
          "Keep your back straight with a slight hinge at the hips."
        ]
      },
      equipment: "gym",
      level: 1
    },

    /* ------------------------- Biceps / البايسبس ------------------------- */
    {
      id: "barbell-curl",
      muscle: "biceps",
      name: { ar: "بايسبس بار", en: "Barbell curl" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "الكوع ثابت جانب الجسم ومتساعدش بظهرك.",
          "انزل بالبار ببطء لحد ما تمد الذراع تقريبًا."
        ],
        en: [
          "Keep elbows pinned to your sides and avoid swinging your back.",
          "Lower the bar slowly until your arms are almost straight."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "dumbbell-curl",
      muscle: "biceps",
      name: { ar: "بايسبس دمبل", en: "Dumbbell curl" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "بدّل بين اليدين بتحكم ولف الكف لفوق في نهاية الرفع.",
          "متلويش جسمك للخلف عشان ترفع."
        ],
        en: [
          "Alternate arms with control and rotate your palm up at the top.",
          "Don't lean back to help lift the weight."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "hammer-curl",
      muscle: "biceps",
      name: { ar: "هامر كيرل", en: "Hammer curl" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "بيشتغل على العضلة العضدية وقوة القبضة.",
          "خلّي قبضتك محايدة وثبّت الكوع جانب الجسم."
        ],
        en: [
          "Targets the brachialis and grip strength.",
          "Keep a neutral grip and your elbows fixed at your sides."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "concentration-curl",
      muscle: "biceps",
      name: { ar: "تركيز بايسبس", en: "Concentration curl" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ارتكز بكوعك على الفخذ الداخلي وارفع ببطء.",
          "ركّز على انقباض البايسبس في الأعلى بدون هز."
        ],
        en: [
          "Rest your elbow against your inner thigh and curl slowly.",
          "Squeeze your biceps at the top without swinging."
        ]
      },
      equipment: "gym",
      level: 1
    },

    /* ------------------------- Triceps / الترايسبس ------------------------- */
    {
      id: "rope-triceps-pushdown",
      muscle: "triceps",
      name: { ar: "ترايسبس حبل", en: "Rope triceps pushdown" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "افتح الحبل في نهاية الحركة وثبّت الكوع جانب الجسم.",
          "متحرّكش كتفك لتحت أو لبرا أثناء الدفع."
        ],
        en: [
          "Spread the rope at the end of the movement and keep your elbows at your sides.",
          "Don't let your shoulders move during the push."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "french-press",
      muscle: "triceps",
      name: { ar: "ترايسبس فرنسي", en: "French press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "متفتحش الكوع كثير لتجنب الإجهاد، وانزل ببطء خلف رأسك.",
          "حافظ على الكوع قريب من الرأس ومتحرّكش الكتف."
        ],
        en: [
          "Don't flare the elbows too much to avoid strain; lower slowly behind your head.",
          "Keep your elbows close to your head and avoid moving your shoulders."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "dips",
      muscle: "triceps",
      name: { ar: "ديبس", en: "Dips" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "متزلش لدرجة تحس معاها بألم في الكتف.",
          "ميل بسيط للأمام يشتغل الصدر أكتر، والجسم المستقيم يركّز على الترايسبس."
        ],
        en: [
          "Stop before you feel shoulder pain.",
          "A slight forward lean hits the chest more; staying upright targets the triceps more."
        ]
      },
      equipment: "body",
      level: 2
    },
    {
      id: "triceps-kickback",
      muscle: "triceps",
      name: { ar: "ترايسبس كيك باك", en: "Triceps kickback" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ثبّت الكوع عاليًا جانب الجسم وافرد الذراع للخلف.",
          "استخدم وزن خفيف وركّز على انقباض الترايسبس."
        ],
        en: [
          "Keep the elbow high and fixed at your side as you extend back.",
          "Use a light weight and focus on squeezing your triceps."
        ]
      },
      equipment: "gym",
      level: 1
    },

    /* ------------------------- Legs / الأرجل ------------------------- */
    {
      id: "barbell-squat",
      muscle: "legs",
      name: { ar: "سكوات بار", en: "Barbell squat" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "الركبة في اتجاه القدم، وانزل لحد الفخذ الموازي للأرض.",
          "شدّ وسطك وحافظ على صدرك مرفوع وظهرك مستقيم."
        ],
        en: [
          "Knees track over toes; descend until thighs are parallel to the floor.",
          "Brace your core, keep your chest up and your back straight."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "leg-press",
      muscle: "legs",
      name: { ar: "ليج برس", en: "Leg press" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "متقفلش الركبة تمامًا في الأعلى.",
          "خلّي رجليك بعرض الحوض ومتنزلش لدرجة ترفع وركك عن المقعد."
        ],
        en: [
          "Don't lock the knees at the top.",
          "Keep feet hip-width apart and lower only as far as your hips stay on the pad."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "romanian-deadlift",
      muscle: "legs",
      name: { ar: "رومانيان ديدليفت", en: "Romanian deadlift" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "حركة من الورك، والظهر مستقيم دايمًا.",
          "خلّي البار قريب من الفخذين وانزل لحد الركبة من غير تقويس الظهر."
        ],
        en: [
          "Hinge from the hips and keep your back straight at all times.",
          "Keep the bar close to your thighs and lower to knee height without rounding your back."
        ]
      },
      equipment: "gym",
      level: 2
    },
    {
      id: "walking-lunge",
      muscle: "legs",
      name: { ar: "لانجز مشي", en: "Walking lunges" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "خطوة واسعة وظهر مستقيم والركبة الخلفية قريبة من الأرض.",
          "خلّي الركبة الأمامية في اتجاه القدم ومتعديش أصابع القدم."
        ],
        en: [
          "Take a wide step, keep your back straight and lower the back knee toward the floor.",
          "Keep the front knee tracking over your foot."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "leg-extension",
      muscle: "legs",
      name: { ar: "تمديد أرجل", en: "Leg extension" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "تحكم في الحركة ومترميش الوزن، خذ ثانية في الأعلى.",
          "حافظ على وركك ملتصق بالمقعد ومتساعدش برفع جسمك."
        ],
        en: [
          "Control the movement; don't let the weight drop and pause briefly at the top.",
          "Keep your hips pressed against the seat."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "leg-curl",
      muscle: "legs",
      name: { ar: "مرجحة أرجل", en: "Leg curl" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ركّز على عضلة الفخذ الخلفي وخلّي الحركة بطيئة.",
          "متقوسش ظهرك أو ترفع وركك مع الوزن."
        ],
        en: [
          "Focus on your hamstrings and keep the movement slow.",
          "Don't arch your back or lift your hips with the weight."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "standing-calf-raise",
      muscle: "legs",
      name: { ar: "سمانة واقف", en: "Standing calf raise" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "خذ وقفة ثانية في الأعلى ومدد السمانة بالكامل في الأسفل.",
          "حركة كاملة بمدى واسع أفضل من وزن تقيل بحركة قصيرة."
        ],
        en: [
          "Pause for a second at the top and lower your heel for a full stretch.",
          "A full range of motion beats heavy weight with a short range."
        ]
      },
      equipment: "gym",
      level: 1
    },
    {
      id: "bodyweight-squat",
      muscle: "legs",
      name: { ar: "سكوات وزن الجسم", en: "Bodyweight squat" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ممتاز للمبتدئ وفي البيت — انزل ببطء والركبة في اتجاه القدم.",
          "متنزلش لدرجة أن أسفل ظهرك يتقوس."
        ],
        en: [
          "Great for beginners and at home — lower slowly with knees tracking over toes.",
          "Don't go so low that your lower back rounds."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "deadlift",
      muscle: "legs",
      name: { ar: "ديدليفت", en: "Deadlift" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "اتعلم التقنية مع مدرب قبل الأوزان الثقيلة.",
          "خلّي البار قريب من الجسم وشدّ وسطك قبل الرفع."
        ],
        en: [
          "Learn the technique with a coach before using heavy weights.",
          "Keep the bar close to your body and brace your core before lifting."
        ]
      },
      equipment: "gym",
      level: 3
    },

    /* ------------------------- Abs / البطن ------------------------- */
    {
      id: "plank",
      muscle: "abs",
      name: { ar: "بلانك", en: "Plank" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "الجسم خط مستقيم ومتسدّش الوسط.",
          "شدّ البطن والوسط وخلّي رقبتك محايدة."
        ],
        en: [
          "Body in a straight line; don't let your hips sag.",
          "Brace your abs and keep your neck neutral."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "crunch",
      muscle: "abs",
      name: { ar: "كرانش", en: "Crunch" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "ارفع ببطء وانزل بتحكم من غير ما تشد رقبتك.",
          "ارفع كتفيك عن الأرض مش رقبتك كله."
        ],
        en: [
          "Lift slowly and lower under control.",
          "Lift your shoulders off the floor, not by pulling your neck."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "hanging-leg-raise",
      muscle: "abs",
      name: { ar: "رفع أرجل معلق", en: "Hanging leg raise" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "مترجحش الجسم أثناء الحركة وارفع الأرجل بتحكم.",
          "ابدأ برفع الركب لو مش قادر على الأرجل المستقيم."
        ],
        en: [
          "Don't swing your body during the movement — lift under control.",
          "Start with bent knees if straight legs are too hard."
        ]
      },
      equipment: "body",
      level: 3
    },
    {
      id: "side-plank",
      muscle: "abs",
      name: { ar: "سايد بلانك", en: "Side plank" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "الجسم خط مستقيم والورك مرفوع.",
          "ثبّت الكوع تحت الكتف وخلّي رقبتك محايدة."
        ],
        en: [
          "Body straight and hips lifted.",
          "Keep your elbow under your shoulder and your neck neutral."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "dead-bug",
      muscle: "abs",
      name: { ar: "ديد باج", en: "Dead bug" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "حافظ على أسفل الظهر ملتصق بالأرض.",
          "مدد الذراع المعاكسة للرجل ببطء ومتذبذبش الوسط."
        ],
        en: [
          "Keep your lower back pressed to the floor.",
          "Extend the opposite arm and leg slowly without arching your back."
        ]
      },
      equipment: "body",
      level: 2
    },
    {
      id: "mountain-climber",
      muscle: "abs",
      name: { ar: "ماونتن كلايمر", en: "Mountain climber" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "حافظ على الحوض ثابت وبدّل الرجلين بسرعة متوسطة.",
          "خلّي اليدين تحت الكتفين والجسم خط مستقيم."
        ],
        en: [
          "Keep your hips stable and alternate legs at a steady pace.",
          "Keep your hands under your shoulders and your body in a straight line."
        ]
      },
      equipment: "body",
      level: 1
    },
    {
      id: "russian-twist",
      muscle: "abs",
      name: { ar: "روسيا توست", en: "Russian twist" },
      media: { type: "image", src: "" },
      tips: {
        ar: [
          "لف بتحكم من الجذع مش بالذراعين.",
          "لو بترفع رجليك عن الأرض، خلّي ظهرك مستقيم من غير ما يتقوس."
        ],
        en: [
          "Rotate from your core, not your arms.",
          "If you lift your feet, keep your back straight and avoid rounding."
        ]
      },
      equipment: "body",
      level: 2
    }
  ];

  window.SS_EXERCISE_GUIDE = { MUSCLES: MUSCLES, EXERCISES: EXERCISES };
})();
