/* =========================================================
   Sport Start — خطط التمارين + مكتبة التمارين
   ========================================================= */
(function () {
  const { $, $$, fmt, toast, clamp, t, isEn } = SS;
  const EXERCISES = (window.SPORT_DATA || { EXERCISES: [] }).EXERCISES;
  const T = (ar, en) => (isEn() ? en : ar);
  const units = (v) => (window.SSI18N ? SSI18N.units(v) : v);

  const resultEl = $('#workoutResult');
  if (!resultEl) return;

  const goalEl = $('#wGoal');
  const levelEl = $('#wLevel');
  const daysEl = $('#wDays');
  const placeSeg = $('#wPlace');
  let place = 'gym';

  const DAY_NAMES = isEn()
    ? ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    : ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  const GOAL_INFO = {
    loss: {
      label: T('خسارة وزن وتنشيف', 'Weight loss & cutting'), icon: '🔥',
      note: T(
        'ركّز على الاستمرارية والحركة اليومية. بعد كل جلسة أضف 15-20 دقيقة كارديو (مشي سريع، دراجة، حبل).',
        'Focus on consistency and daily movement. After each session add 15-20 minutes of cardio (brisk walking, cycling, jump rope).'
      ),
      card: T(
        '🔥 كارديو بعد التمرين: 15-20 دقيقة بوتيرة متوسطة، مع راحة 60-90 ثانية بين المجموعات.',
        '🔥 Post-workout cardio: 15-20 minutes at a moderate pace, with 60-90 seconds rest between sets.'
      )
    },
    muscle: {
      label: T('بناء عضلات', 'Muscle gain'), icon: '💪',
      note: T(
        'كل أسبوع زوّد الوزن أو التكرارات شوية (2.5-5%). خد 1.5-2 جم بروتين لكل كجم من وزنك.',
        'Each week increase weight or reps slightly (2.5-5%). Take 1.5-2 g of protein per kg of body weight.'
      ),
      card: T(
        '💪 راحة 90-120 ثانية بين المجموعات، وركّز على الأداء الصحيح في آخر تكرارين.',
        '💪 Rest 90-120 seconds between sets, and focus on proper form in the last two reps.'
      )
    },
    fitness: {
      label: T('لياقة وصحة عامة', 'Fitness & general health'), icon: '🏃',
      note: T(
        'مزيج مقاومة وكارديو هو الأفضل لصحة القلب والتحمل. خليك نشيط في أيام الراحة بمشي خفيف.',
        'A mix of resistance and cardio is best for heart health and endurance. Stay active on rest days with light walking.'
      ),
      card: T(
        '🏃 ختام الجلسة: 10-15 دقيقة كارديو خفيف + تمدد 5 دقائق.',
        '🏃 Session finisher: 10-15 minutes of light cardio + 5 minutes of stretching.'
      )
    },
    strength: {
      label: T('قوة قصوى', 'Max strength'), icon: '🏋️',
      note: T(
        'ابدأ التمارين الأساسية (سكوات، ديدليفت، بنش) بأوزان تقيلة وتكرارات 4-6 وراحة 2-3 دقائق.',
        'Start with the main lifts (squat, deadlift, bench) using heavy weights, 4-6 reps and 2-3 minutes rest.'
      ),
      card: T(
        '🏋️ راحة 2-3 دقائق بين المجموعات، وسخّن جيدًا قبل الأوزان الثقيلة.',
        '🏋️ Rest 2-3 minutes between sets, and warm up well before heavy weights.'
      )
    }
  };

  const SPLITS = {
    2: [
      { name: 'Full Body A', groups: ['legs', 'chest', 'back'] },
      { name: 'Full Body B', groups: ['legs', 'shoulders', 'arms', 'core'] }
    ],
    3: [
      { name: 'Full Body A', groups: ['legs', 'chest', 'back'] },
      { name: 'Full Body B', groups: ['legs', 'shoulders', 'arms'] },
      { name: 'Full Body C', groups: ['back', 'chest', 'legs', 'core'] }
    ],
    4: [
      { name: 'Upper A', groups: ['chest', 'back', 'shoulders'] },
      { name: 'Lower A', groups: ['legs', 'core'] },
      { name: 'Upper B', groups: ['back', 'chest', 'arms'] },
      { name: 'Lower B', groups: ['legs', 'core'] }
    ],
    5: [
      { name: 'Push', groups: ['chest', 'shoulders', 'arms'] },
      { name: 'Pull', groups: ['back', 'arms'] },
      { name: 'Legs', groups: ['legs', 'core'] },
      { name: 'Upper', groups: ['chest', 'back', 'shoulders'] },
      { name: 'Lower', groups: ['legs', 'core'] }
    ],
    6: [
      { name: 'Push 1', groups: ['chest', 'shoulders', 'arms'] },
      { name: 'Pull 1', groups: ['back', 'arms'] },
      { name: 'Legs 1', groups: ['legs', 'core'] },
      { name: 'Push 2', groups: ['chest', 'shoulders', 'arms'] },
      { name: 'Pull 2', groups: ['back', 'arms'] },
      { name: 'Legs 2', groups: ['legs', 'core'] }
    ]
  };

  const WEEK_INDEX = {
    2: [0, 3],
    3: [0, 2, 4],
    4: [0, 1, 3, 4],
    5: [0, 1, 2, 4, 5],
    6: [0, 1, 2, 3, 4, 5]
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickExercises(groups, level) {
    const maxLevel = level === 'beginner' ? 1 : level === 'intermediate' ? 2 : 3;
    const placeOk = (e) => place === 'gym' || ['home', 'body', 'none'].includes(e.equip);

    let pool = EXERCISES.filter((e) => groups.includes(e.group) && e.level <= maxLevel && placeOk(e));
    if (pool.length < 4) {
      pool = EXERCISES.filter((e) => groups.includes(e.group) && placeOk(e));
    }
    if (pool.length < 3) {
      pool = EXERCISES.filter((e) => placeOk(e));
    }

    const picked = [];
    groups.forEach((group) => {
      const opts = shuffle(pool.filter((e) => e.group === group));
      if (opts[0]) picked.push(opts[0]);
      if (opts[1] && (groups.length <= 2 || picked.length < 3)) picked.push(opts[1]);
    });

    const extras = shuffle(pool.filter((e) => !picked.includes(e)));
    while (picked.length < 5 && extras.length) picked.push(extras.shift());

    const seen = new Set();
    return picked.filter((e) => {
      if (seen.has(e.name)) return false;
      seen.add(e.name);
      return true;
    }).slice(0, 6);
  }

  function renderPlan() {
    const goal = GOAL_INFO[goalEl.value] || GOAL_INFO.muscle;
    const level = levelEl.value;
    const days = Number(daysEl.value);
    const split = SPLITS[days] || SPLITS[3];
    const weekIdx = WEEK_INDEX[days] || WEEK_INDEX[3];

    const levelLabel = level === 'beginner' ? T('مبتدئ', 'Beginner') : level === 'intermediate' ? T('متوسط', 'Intermediate') : T('متقدم', 'Advanced');
    const placeLabel = place === 'gym' ? T('جيم / أوزان', 'Gym / weights') : T('البيت', 'Home');

    const workoutDays = split.map((day, i) => ({
      ...day,
      weekday: DAY_NAMES[weekIdx[i]],
      exercises: pickExercises(day.groups, level)
    }));

    const usedDays = weekIdx;
    const restDays = DAY_NAMES.filter((_, i) => !usedDays.includes(i));

    resultEl.innerHTML = `
      <div class="print-only print-brand"><b>Sport Start</b><span>${T('خطتك التدريبية الأسبوعية', 'Your weekly workout plan')}</span></div>
      <div class="calc-result-head">
        <div>
          <span class="eyebrow">${T('خطتك التدريبية', 'Your workout plan')}</span>
          <div class="big-num">${days} <small>${T('أيام / أسبوع', 'days / week')}</small></div>
        </div>
        <span class="result-badge">${goal.icon} ${goal.label}</span>
      </div>

      <div class="stat-grid">
        <div class="mini-stat accent"><b>${goal.label.split(' ')[0]}</b><span>${T('الهدف', 'Goal')}</span></div>
        <div class="mini-stat"><b>${levelLabel}</b><span>${T('المستوى', 'Level')}</span></div>
        <div class="mini-stat"><b>${placeLabel}</b><span>${T('المكان', 'Place')}</span></div>
        <div class="mini-stat"><b>${usedDays.length}</b><span>${T('يوم تمرين', 'training days')}</span></div>
      </div>

      <div class="note-box mb-2"><span class="ni">📌</span><div>${goal.note}</div></div>

      <div class="plan-grid">
        ${workoutDays.map((day) => `
          <div class="day-card">
            <div class="day-head">
              <b>📅 ${day.weekday} — ${day.name}</b>
              <span class="badge">${day.exercises.length} ${T('تمارين', 'exercises')}</span>
            </div>
            <div class="plan-note" style="padding:10px 18px 4px">🟢 ${T('إحماء: 5-10 دقائق مشي/دراجة + تمدد ديناميكي للجزء المستهدف.', 'Warm-up: 5-10 minutes walk/bike + dynamic stretching for the target area.')}</div>
            <ul class="ex-list">
              ${day.exercises.map((e) => `
                <li class="ex-item" title="${e.tip}">
                  <span class="ex-name"><span class="ex-dot"></span>${e.name}</span>
                  <span class="ex-sets">${units(e.sets)}</span>
                </li>`).join('')}
            </ul>
            <div class="plan-note">${goal.card}</div>
          </div>`).join('')}
      </div>

      <div class="plan-total"><span>${T('أيام الراحة المتبقية', 'Remaining rest days')}</span><span>${restDays.join(' • ') || '—'}</span></div>

      <div class="plan-actions no-print">
        <button class="btn btn-ghost btn-sm" type="button" id="printWorkout">${T('🖨️ اطبع الخطة', '🖨️ Print the plan')}</button>
        <button class="btn btn-ghost btn-sm" type="button" id="regenWorkout">${T('🔄 بدّل التمارين', '🔄 Swap exercises')}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-ask="${T('اعملي خطة تمرين', 'Build me a workout plan')}">${T('💬 اسأل الكوتش', '💬 Ask the coach')}</button>
        <a class="btn btn-ghost btn-sm" href="nutrition.html#calculator">${T('🥗 نظام غذائي', '🥗 Meal plan')}</a>
      </div>

      <p class="muted" style="font-size:.72rem;margin-top:12px">${T(
        'الخطة إرشادية. عدّل الأوزان والتكرارات حسب قدرتك، ولو حسيت بألم غير طبيعي أوقف التمرين واستشير مختص.',
        'This plan is a guide. Adjust weights and reps to your ability, and if you feel unusual pain stop training and consult a specialist.'
      )}</p>`;
  }

  /* أحداث المولد */
  if (placeSeg) {
    placeSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-value]');
      if (!btn) return;
      place = btn.getAttribute('data-value');
      placeSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      renderPlan();
    });
  }
  [goalEl, levelEl, daysEl].forEach((el) => {
    if (el) el.addEventListener('change', renderPlan);
  });
  const genBtn = $('#genWorkout');
  if (genBtn) genBtn.addEventListener('click', () => { renderPlan(); toast(T('تم توليد خطة جديدة', 'A new plan has been generated'), '⚡'); });

  resultEl.addEventListener('click', (e) => {
    if (e.target.closest('#printWorkout')) {
      document.body.classList.add('print-mode');
      setTimeout(() => {
        window.print();
        setTimeout(() => document.body.classList.remove('print-mode'), 500);
      }, 120);
    }
    if (e.target.closest('#regenWorkout')) renderPlan();
  });

  /* =====================================================
     مكتبة التمارين
     ===================================================== */
  const exGrid = $('#exerciseGrid');
  const exSearch = $('#exSearch');
  const exGroup = $('#exGroup');
  const exEquip = $('#exEquip');
  const exCount = $('#exCount');
  const exState = { q: '', group: 'all', equip: 'all' };
  const EX_GROUPS = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio', 'fullbody'];
  const EX_EQUIP = ['gym', 'home', 'body', 'none'];
  try {
    const params = new URLSearchParams(location.search);
    const qGroup = params.get('group');
    const qEquip = params.get('equip');
    if (qGroup && EX_GROUPS.indexOf(qGroup) > -1) {
      exState.group = qGroup;
      if (exGroup) exGroup.value = qGroup;
    }
    if (qEquip && EX_EQUIP.indexOf(qEquip) > -1) {
      exState.equip = qEquip;
      if (exEquip) exEquip.value = qEquip;
    }
  } catch (e) {}

  const GROUP_LABEL = isEn()
    ? { chest: 'Chest', back: 'Back', legs: 'Legs', shoulders: 'Shoulders', arms: 'Arms', core: 'Core', cardio: 'Cardio', fullbody: 'Full body' }
    : { chest: 'صدر', back: 'ظهر', legs: 'أرجل', shoulders: 'كتف', arms: 'ذراع', core: 'كور', cardio: 'كارديو', fullbody: 'كامل الجسم' };
  const EQUIP_LABEL = isEn()
    ? { gym: 'Gym', home: 'Basic equipment', body: 'Bodyweight', none: 'No equipment' }
    : { gym: 'جيم', home: 'أدوات بسيطة', body: 'وزن الجسم', none: 'بدون أدوات' };

  function renderLibrary() {
    if (!exGrid) return;
    const q = exState.q.trim().toLowerCase();
    const list = EXERCISES.filter((e) => {
      if (exState.group !== 'all' && e.group !== exState.group) return false;
      if (exState.equip !== 'all' && e.equip !== exState.equip) return false;
      if (q && !(e.name + ' ' + e.tip).toLowerCase().includes(q)) return false;
      return true;
    });

    exGrid.innerHTML = list.length
      ? list.map((e) => `
        <div class="ex-card">
          <div class="ex-head">
            <b>${e.name}</b>
            <span class="ex-tag">${GROUP_LABEL[e.group] || e.group}</span>
          </div>
          <div class="ex-meta">
            <span>${EQUIP_LABEL[e.equip] || e.equip}</span>
            <span>${units(e.sets)}</span>
          </div>
          <p>${e.tip}</p>
        </div>`).join('')
      : `<div class="empty-state" style="grid-column:1/-1"><div class="es-icon">🔎</div><b>${T('مفيش تمرين مطابق', 'No matching exercise')}</b><span>${T('جرّب فلتر أو كلمة بحث تانية.', 'Try another filter or search term.')}</span></div>`;

    if (exCount) exCount.textContent = isEn() ? `${list.length} exercises` : `${list.length} تمرين`;
  }

  if (exSearch) exSearch.addEventListener('input', () => { exState.q = exSearch.value; renderLibrary(); });
  if (exGroup) exGroup.addEventListener('change', () => { exState.group = exGroup.value; renderLibrary(); });
  if (exEquip) exEquip.addEventListener('change', () => { exState.equip = exEquip.value; renderLibrary(); });

  /* التشغيل */
  renderPlan();
  renderLibrary();
})();
