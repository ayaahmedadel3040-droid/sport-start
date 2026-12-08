/* =========================================================
   Sport Start — اختبار اختيار الرياضة / Sport chooser quiz
   ========================================================= */
(function () {
  const { $, $$, store, clamp, t, isEn } = SS;
  const SPORTS = (window.SPORT_DATA || { SPORTS: [] }).SPORTS;

  const stepsEl = $('#quizSteps');
  if (!stepsEl) return;

  const box = $('#quizBox');
  const resultEl = $('#quizResult');
  const info = $('#qInfo');
  const progress = $('#qProgress');
  const backBtn = $('#qBack');
  const nextBtn = $('#qNext');

  const GOAL_LABEL = {
    loss: t('خسارة وزن'), muscle: t('بناء عضلات'), fitness: t('لياقة'), fun: t('متعة'), health: t('صحة عامة')
  };

  const QUESTIONS_AR = [
    {
      id: 'goal', title: 'إيه هدفك الأساسي من الرياضة؟', sub: 'اختار الهدف الأهم بالنسبالك دلوقتي.',
      options: [
        { v: 'loss', icon: '🔥', label: 'خسارة وزن وشد الجسم', hint: 'حرق دهون وتحسين الشكل' },
        { v: 'muscle', icon: '💪', label: 'بناء عضلات وقوة', hint: 'تضخيم وزيادة كتلة عضلية' },
        { v: 'fitness', icon: '🏃', label: 'لياقة وقلب أقوى', hint: 'تحمّل ونفس أحسن' },
        { v: 'fun', icon: '🎉', label: 'متعة وتجديد نشاط', hint: 'رياضة بتحبها ومش روتين' },
        { v: 'health', icon: '🌿', label: 'صحة عامة ومرونة', hint: 'حركة وتوازن واسترخاء' }
      ]
    },
    {
      id: 'type', title: 'بتحب تتلعب لوحدك ولا مع فريق؟', sub: 'مفيش إجابة غلط — اختار اللي يريّحك.',
      options: [
        { v: 'team', icon: '👥', label: 'رياضة جماعية', hint: 'فريق وأجواء اجتماعية' },
        { v: 'solo', icon: '👤', label: 'رياضة فردية', hint: 'تركيز مع نفسي' },
        { v: 'any', icon: '🤝', label: 'مش فارقة', hint: 'الأهم تكون مناسبة' }
      ]
    },
    {
      id: 'setting', title: 'فين تحب تمرن؟', sub: 'على حسب المكان المتاح ليك.',
      options: [
        { v: 'indoor', icon: '🏟️', label: 'داخل صالة / جيم', hint: 'مكيّف ومنظم' },
        { v: 'outdoor', icon: '🌳', label: 'في الهواء الطلق', hint: 'هوا وشمس ومساحة' },
        { v: 'any', icon: '📍', label: 'أي مكان', hint: 'مش عندي مشكلة' }
      ]
    },
    {
      id: 'budget', title: 'ميزانيتك الشهرية للرياضة؟', sub: 'تقدير تقريبي للاشتراك والمعدات.',
      options: [
        { v: '1', icon: '🪙', label: 'منخفضة', hint: 'أقل من 500 جنيه' },
        { v: '2', icon: '💳', label: 'متوسطة', hint: 'من 500 لـ 1200 جنيه' },
        { v: '3', icon: '💎', label: 'مرنة', hint: 'مستعد أدفع أكتر للجودة' }
      ]
    },
    {
      id: 'intensity', title: 'بتحب شدة التمرين إيه؟', sub: 'اختار اللي بيحمسك مش اللي بيعذبك.',
      options: [
        { v: 'low', icon: '🌱', label: 'خفيفة ومريحة', hint: 'هدوء واستمرارية' },
        { v: 'med', icon: '⚡', label: 'متوسطة', hint: 'تعرّق مع راحة' },
        { v: 'high', icon: '🔥', label: 'عالية جدًا', hint: 'تحدي وحرق قوي' }
      ]
    },
    {
      id: 'experience', title: 'مستواك الرياضي الحالي؟', sub: 'عشان نختار حاجة مناسبة مش صعبة زيادة.',
      options: [
        { v: '1', icon: '🐣', label: 'مبتدئ تمامًا', hint: 'أول مرة أتمرن بجدية' },
        { v: '2', icon: '🚶', label: 'متوسط', hint: 'بتمرن من فترة متقطعة' },
        { v: '3', icon: '🏅', label: 'متقدم', hint: 'بتمرن بانتظام من سنين' }
      ]
    },
    {
      id: 'days', title: 'كام يوم تقدر تخصص للرياضة أسبوعيًا؟', sub: 'كن واقعي — الاستمرارية أهم من العدد.',
      options: [
        { v: '2', icon: '📅', label: '1-2 يوم', hint: 'وقت محدود' },
        { v: '4', icon: '🗓️', label: '3-4 أيام', hint: 'توازن كويس' },
        { v: '6', icon: '🏋️', label: '5 أيام أو أكتر', hint: 'جهد عالي' }
      ]
    }
  ];

  const QUESTIONS_EN = [
    {
      id: 'goal', title: 'What is your main goal?', sub: 'Pick the goal that matters most to you right now.',
      options: [
        { v: 'loss', icon: '🔥', label: 'Lose weight & tone up', hint: 'Burn fat and improve your shape' },
        { v: 'muscle', icon: '💪', label: 'Build muscle & strength', hint: 'Bulk up and add muscle mass' },
        { v: 'fitness', icon: '🏃', label: 'Fitness & a stronger heart', hint: 'Better endurance and breathing' },
        { v: 'fun', icon: '🎉', label: 'Fun & fresh energy', hint: 'A sport you love, not a routine' },
        { v: 'health', icon: '🌿', label: 'General health & flexibility', hint: 'Movement, balance and relaxation' }
      ]
    },
    {
      id: 'type', title: 'Do you prefer playing alone or with a team?', sub: "There's no wrong answer — pick what feels right.",
      options: [
        { v: 'team', icon: '👥', label: 'Team sport', hint: 'A team and social atmosphere' },
        { v: 'solo', icon: '👤', label: 'Individual sport', hint: 'Focus on myself' },
        { v: 'any', icon: '🤝', label: "Doesn't matter", hint: 'The right fit matters most' }
      ]
    },
    {
      id: 'setting', title: 'Where do you like to train?', sub: "Based on what's available to you.",
      options: [
        { v: 'indoor', icon: '🏟️', label: 'Indoor / gym', hint: 'Air-conditioned and organized' },
        { v: 'outdoor', icon: '🌳', label: 'Outdoors', hint: 'Air, sun and space' },
        { v: 'any', icon: '📍', label: 'Anywhere', hint: "I don't mind" }
      ]
    },
    {
      id: 'budget', title: 'Your monthly sports budget?', sub: 'A rough estimate for membership and gear.',
      options: [
        { v: '1', icon: '🪙', label: 'Low', hint: 'Under 500 EGP' },
        { v: '2', icon: '💳', label: 'Medium', hint: '500–1,200 EGP' },
        { v: '3', icon: '💎', label: 'Flexible', hint: "I'll pay more for quality" }
      ]
    },
    {
      id: 'intensity', title: 'What training intensity do you enjoy?', sub: 'Pick what motivates you, not what tortures you.',
      options: [
        { v: 'low', icon: '🌱', label: 'Light & comfortable', hint: 'Calm and sustainable' },
        { v: 'med', icon: '⚡', label: 'Moderate', hint: 'Sweat with some rest' },
        { v: 'high', icon: '🔥', label: 'Very high', hint: 'Challenge and serious burn' }
      ]
    },
    {
      id: 'experience', title: 'Your current fitness level?', sub: 'So we pick something suitable, not too hard.',
      options: [
        { v: '1', icon: '🐣', label: 'Complete beginner', hint: 'First time training seriously' },
        { v: '2', icon: '🚶', label: 'Intermediate', hint: 'I train on and off' },
        { v: '3', icon: '🏅', label: 'Advanced', hint: "I've trained regularly for years" }
      ]
    },
    {
      id: 'days', title: 'How many days can you dedicate to sport each week?', sub: 'Be realistic — consistency beats quantity.',
      options: [
        { v: '2', icon: '📅', label: '1-2 days', hint: 'Limited time' },
        { v: '4', icon: '🗓️', label: '3-4 days', hint: 'A good balance' },
        { v: '6', icon: '🏋️', label: '5+ days', hint: 'High effort' }
      ]
    }
  ];

  const QUESTIONS = isEn() ? QUESTIONS_EN : QUESTIONS_AR;

  let answers = store.get('quizAnswers', {}) || {};
  let current = 0;

  function renderSteps() {
    stepsEl.innerHTML = QUESTIONS.map((q, qi) => `
      <div class="quiz-step ${qi === 0 ? 'active' : ''}" data-step="${qi}">
        <h2>${q.title}</h2>
        <p class="q-sub">${q.sub}</p>
        <div class="opt-grid">
          ${q.options.map((o) => `
            <label class="opt">
              <input type="radio" name="q_${q.id}" value="${o.v}" ${answers[q.id] === o.v ? 'checked' : ''}>
              <span class="opt-body">
                <span class="oi">${o.icon}</span>
                <span><b>${o.label}</b><small>${o.hint}</small></span>
              </span>
            </label>`).join('')}
        </div>
      </div>`).join('');
  }

  function updateNav() {
    const q = QUESTIONS[current];
    const selected = stepsEl.querySelector(`.quiz-step.active input[name="q_${q.id}"]:checked`);
    nextBtn.disabled = !selected;
    backBtn.disabled = current === 0;
    info.textContent = isEn() ? `Question ${current + 1} of ${QUESTIONS.length}` : `سؤال ${current + 1} من ${QUESTIONS.length}`;
    progress.style.width = `${((current + 1) / QUESTIONS.length) * 100}%`;
    nextBtn.textContent = current === QUESTIONS.length - 1 ? (isEn() ? 'See my result 🎯' : 'شوف نتيجتي 🎯') : (isEn() ? 'Next →' : 'التالي ←');
  }

  function goTo(index) {
    current = clamp(index, 0, QUESTIONS.length - 1);
    $$('.quiz-step', stepsEl).forEach((el, i) => el.classList.toggle('active', i === current));
    updateNav();
    const top = $('.quiz-shell').getBoundingClientRect().top + window.scrollY - 100;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  /* ---------- الحساب ---------- */
  function scoreSport(s) {
    const a = answers;
    let score = 0;
    const reasons = [];
    const goal = a.goal || 'fitness';

    const goalScore = s.goals[goal] || 3;
    score += goalScore * 6;
    if (goalScore >= 4) reasons.push(isEn() ? `Matches your goal: ${GOAL_LABEL[goal]}` : `مناسبة لهدفك: ${GOAL_LABEL[goal]}`);

    if (a.type === 'any' || !a.type) score += 6;
    else if (s.type === a.type) {
      score += 12;
      reasons.push(isEn()
        ? (a.type === 'team' ? 'A team sport, as you like' : 'An individual sport, as you like')
        : (a.type === 'team' ? 'رياضة جماعية زي ما تحب' : 'رياضة فردية زي ما تحب'));
    } else score += 2;

    if (a.setting === 'any' || !a.setting) score += 4;
    else if (s.setting === a.setting || s.setting === 'both') {
      score += 8;
      reasons.push(isEn()
        ? (a.setting === 'outdoor' ? 'You can do it outdoors' : 'You can do it indoors')
        : (a.setting === 'outdoor' ? 'ممكن تمارسها في الهواء الطلق' : 'ممكن تمارسها داخل صالة'));
    } else score += 1;

    const budget = Number(a.budget || 3);
    if (s.cost <= budget) {
      score += 8;
      if (budget === 1 && s.cost === 1) reasons.push(isEn() ? 'Low cost' : 'تكلفتها منخفضة');
    }

    const prefIntensity = a.intensity === 'low' ? 2 : a.intensity === 'high' ? 5 : 3.5;
    score += Math.max(0, 8 - Math.abs(s.intensity - prefIntensity) * 3);
    if (Math.abs(s.intensity - prefIntensity) <= 0.5) reasons.push(isEn() ? 'Intensity close to what you asked' : 'شدتها قريبة من اللي طلبته');

    const exp = Number(a.experience || 1);
    const diffTable = { 1: [10, 4, 0], 2: [6, 10, 5], 3: [4, 8, 10] };
    score += diffTable[exp][s.difficulty - 1];
    if (exp === 1 && s.difficulty === 1) reasons.push(isEn() ? 'Beginner friendly' : 'مناسبة للمبتدئين');
    if (exp === 3 && s.difficulty === 3) reasons.push(isEn() ? 'Challenging enough for your level' : 'فيها تحدي يناسب مستواك');

    const days = Number(a.days || 4);
    if (days >= 5) score += s.intensity >= 4 ? 6 : 2;
    else if (days <= 2) score += s.intensity <= 3 ? 6 : 3;
    else score += 5;

    if (reasons.length < 2) {
      if (s.cardio >= 4) reasons.push(isEn() ? 'Burns calories and strengthens the heart' : 'بتحرق سعرات وتقوّي القلب');
      if (s.social >= 4) reasons.push(isEn() ? 'Great social atmosphere' : 'أجواء اجتماعية حلوة');
      if (s.flex >= 4) reasons.push(isEn() ? 'Improves flexibility' : 'بتحسّن المرونة');
      if (s.strength >= 4) reasons.push(isEn() ? 'Builds muscle strength' : 'بتبني قوة عضلية');
    }

    const maxScore = 82;
    const match = clamp(Math.round((score / maxScore) * 100), 40, 98);
    return { sport: s, score, match, reasons: reasons.slice(0, 4) };
  }

  function showResults() {
    const ranked = SPORTS.map(scoreSport).sort((a, b) => b.score - a.score);
    const top = ranked.slice(0, 3);

    resultEl.innerHTML = `
      <div class="result-hero">
        <div class="rh-icon">🎯</div>
        <h2>${isEn() ? 'Your top 3 sports' : 'أفضل 3 رياضات ليك'}</h2>
        <p>${isEn()
          ? `Based on your goal (${GOAL_LABEL[answers.goal] || t('لياقة')}) and your answers, these are your closest matches:`
          : `بناءً على هدفك (${GOAL_LABEL[answers.goal] || 'لياقة'}) وإجاباتك، دي أقرب الرياضات ليك:`}</p>
      </div>
      ${top.map((r, i) => `
        <div class="result-sport">
          <div class="result-rank">${String(i + 1).padStart(2, '0')}</div>
          <div class="rs-body">
            <h3><span>${r.sport.icon}</span> ${r.sport.name}
              <span class="match-val">${r.match}% ${isEn() ? 'match' : 'توافق'}</span>
            </h3>
            <p class="rs-desc">${r.sport.desc}</p>
            <div class="match-bar"><div class="match-fill" style="width:${r.match}%"></div></div>
            <div class="rs-reasons">
              ${r.reasons.map((reason) => `<span class="tag accent">${reason}</span>`).join('')}
            </div>
            <div class="wrap-actions mt-2">
              <a class="btn btn-primary btn-sm" href="sports.html#${r.sport.id}">${isEn() ? 'View details' : 'شوف التفاصيل'}</a>
              <button class="btn btn-ghost btn-sm" type="button" data-ask="${isEn() ? 'Tell me about ' + r.sport.name : 'قوليلي عن ' + r.sport.name}">${isEn() ? 'Ask the coach' : 'اسأل الكوتش'}</button>
              <a class="btn btn-ghost btn-sm" href="workouts.html">${t('خطة تمرين')}</a>
            </div>
          </div>
        </div>`).join('')}
      <div class="note-box mt-2">
        <span class="ni">💡</span>
        <div>${isEn()
          ? 'This result is indicative. Try more than one sport, and above all choose something you enjoy and can stick with. You can retake the quiz anytime with different answers.'
          : 'النتيجة استرشادية. جرّب أكتر من رياضة، والأهم تختار حاجة تستمتع بيها وتقدر تلتزم بيها. تقدر تعيد الاختبار في أي وقت بإجابات مختلفة.'}</div>
      </div>
      <div class="wrap-actions mt-2">
        <button class="btn btn-ghost" type="button" id="quizRestart">${isEn() ? '↺ Retake the quiz' : '↺ أعد الاختبار'}</button>
        <a class="btn btn-ghost" href="sports.html">${isEn() ? 'Open the sports guide' : 'افتح دليل الرياضات'}</a>
        <a class="btn btn-primary" href="nutrition.html#calculator">${isEn() ? 'Calculate your calories' : 'احسب سعراتك'}</a>
      </div>`;

    box.classList.add('hidden');
    resultEl.classList.add('active');
    window.scrollTo({ top: $('.quiz-shell').getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
  }

  /* ---------- الأحداث ---------- */
  nextBtn.addEventListener('click', () => {
    if (nextBtn.disabled) return;
    if (current === QUESTIONS.length - 1) showResults();
    else goTo(current + 1);
  });
  backBtn.addEventListener('click', () => goTo(current - 1));

  resultEl.addEventListener('click', (e) => {
    if (e.target.closest('#quizRestart')) {
      answers = {};
      store.set('quizAnswers', answers);
      current = 0;
      resultEl.classList.remove('active');
      resultEl.innerHTML = '';
      box.classList.remove('hidden');
      renderSteps();
      updateNav();
      goTo(0);
    }
  });

  stepsEl.addEventListener('change', (e) => {
    if (e.target.type !== 'radio') return;
    const q = QUESTIONS[current];
    answers[q.id] = e.target.value;
    store.set('quizAnswers', answers);
    updateNav();
  });

  renderSteps();
  updateNav();
})();
