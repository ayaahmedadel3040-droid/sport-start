/* =========================================================
   Sport Start — التغذية / Nutrition: calculator + meal plan + food library
   ========================================================= */
(function () {
  const { $, $$, fmt, store, toast, clamp, bmr, tdee, bmi, bmiCategory, idealWeight, macros, t, isEn } = SS;
  const FOODS = (window.SPORT_DATA || { FOODS: [] }).FOODS;
  const foodTags = (f) => (window.SSI18N ? SSI18N.foodTags(f) : f.tags || []);
  const G = isEn() ? 'g' : 'جم';
  const KCAL = isEn() ? 'kcal' : 'سعرة';
  const KG = isEn() ? 'kg' : 'كجم';

  const T = (ar, en) => (isEn() ? en : ar);

  /* =====================================================
     1) حاسبة السعرات
     ===================================================== */
  const calcForm = $('#calcForm');
  const calcResult = $('#calcResult');
  let sex = 'male';
  let lastCalc = null;

  const sexSeg = $('#sexSeg');
  if (sexSeg) {
    sexSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-value]');
      if (!btn) return;
      sex = btn.getAttribute('data-value');
      sexSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    });
  }

  const GOAL_LABEL = {
    '-500': T('خسارة وزن سريعة', 'Fast weight loss'),
    '-250': T('خسارة وزن تدريجية', 'Gradual weight loss'),
    '0': T('محافظة على الوزن', 'Maintain weight'),
    '300': T('زيادة وزن تدريجية', 'Gradual weight gain'),
    '500': T('تضخيم', 'Bulking')
  };

  const ACTIVITY_LABEL = {
    sedentary: T('قليل الحركة (شغل مكتبي)', 'Sedentary (desk job)'),
    light: T('نشاط خفيف (رياضة 1-3 أيام)', 'Light activity (sport 1-3 days)'),
    moderate: T('نشاط متوسط (3-5 أيام)', 'Moderate activity (3-5 days)'),
    active: T('نشاط عالي (6-7 أيام)', 'High activity (6-7 days)'),
    athlete: T('نشاط شديد / عمل بدني', 'Very high / physical job')
  };

  function restoreCalc() {
    const saved = store.get('calc');
    if (!saved) return;
    if (saved.sex) {
      sex = saved.sex;
      if (sexSeg) sexSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.getAttribute('data-value') === sex));
    }
    const map = { calcAge: 'age', calcHeight: 'height', calcWeight: 'weight', calcActivity: 'activity', calcGoal: 'goal' };
    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el && saved[map[id]] !== undefined) el.value = saved[map[id]];
    });
  }

  function renderCalc() {
    if (!calcResult) return;
    if (!lastCalc) {
      calcResult.innerHTML = `<div class="empty-state">
        <div class="es-icon">🧮</div>
        <b>${T('املأ بياناتك واضغط "احسب احتياجي"', 'Fill in your details and press "Calculate my needs"')}</b>
        <span>${T('هنطلعلك سعراتك اليومية وتوزيع الماكروز والوزن المثالي.', "We'll show your daily calories, macro split and ideal weight.")}</span>
      </div>`;
      return;
    }

    const { weight, height, age, activity, bmrVal, tdeeVal, target, goalAdj, clamped } = lastCalc;
    const bmiVal = bmi(weight, height);
    const cat = bmiCategory(bmiVal);
    const ideal = idealWeight(height);
    const macro = macros(target, weight, goalAdj > 0 ? 'gain' : 'loss');
    const water = (weight * 35 / 1000).toFixed(1);
    const diff = target - tdeeVal;
    const weekly = diff * 7 / 7700;
    const weeklyText = Math.abs(weekly) < 0.02
      ? T('ثابت تقريبًا', 'roughly stable')
      : `${weekly > 0 ? '+' : ''}${weekly.toFixed(2)} ${T('كجم/أسبوع', 'kg/week')}`;
    const pCal = macro.protein * 4, cCal = macro.carbs * 4, fCal = macro.fat * 9;
    const pPct = Math.round((pCal / target) * 100);
    const cPct = Math.round((cCal / target) * 100);
    const fPct = Math.max(0, 100 - pPct - cPct);

    calcResult.innerHTML = `
      <div class="calc-result-head">
        <div>
          <span class="eyebrow">${T('هدفك اليومي', 'Your daily target')}</span>
          <div class="big-num">${fmt(target)} <small>${T('سعرة / يوم', 'kcal / day')}</small></div>
        </div>
        <span class="result-badge">${GOAL_LABEL[String(goalAdj)] || T('هدفك', 'Your goal')}</span>
      </div>

      <div class="stat-grid">
        <div class="mini-stat"><b>${fmt(bmrVal)}</b><span>${T('BMR — حرق أساسي', 'BMR — basal burn')}</span></div>
        <div class="mini-stat"><b>${fmt(tdeeVal)}</b><span>${T('TDEE — مع نشاطك', 'TDEE — with activity')}</span></div>
        <div class="mini-stat accent"><b>${fmt(target)}</b><span>${T('هدفك اليومي', 'Your daily target')}</span></div>
        <div class="mini-stat"><b>${bmiVal}</b><span>BMI — ${cat.label}</span></div>
      </div>

      <div class="note-box">
        <span class="ni">💧</span>
        <div><b>${T('ماء يوميًا:', 'Daily water:')}</b> ${T('حوالي', 'about')} ${water} ${T('لتر', 'L')} • <b>${T('تغيّر متوقع:', 'Expected change:')}</b> ${weeklyText} • <b>${T('الوزن الصحي لطولك:', 'Healthy weight for your height:')}</b> ${ideal.min}–${ideal.max} ${KG}</div>
      </div>

      <h3 class="detail-sub">${T('ماكروزك اليومية', 'Your daily macros')}</h3>
      <div class="macro-list">
        <div class="macro">
          <div class="macro-head"><span>🥩 ${T('بروتين', 'Protein')}</span><span>${macro.protein} ${G} — ${pPct}%</span></div>
          <div class="macro-bar"><div class="macro-fill p" style="width:${pPct}%"></div></div>
        </div>
        <div class="macro">
          <div class="macro-head"><span>🍚 ${T('كاربوهيدرات', 'Carbs')}</span><span>${macro.carbs} ${G} — ${cPct}%</span></div>
          <div class="macro-bar"><div class="macro-fill c" style="width:${cPct}%"></div></div>
        </div>
        <div class="macro">
          <div class="macro-head"><span>🥑 ${T('دهون', 'Fat')}</span><span>${macro.fat} ${G} — ${fPct}%</span></div>
          <div class="macro-bar"><div class="macro-fill f" style="width:${fPct}%"></div></div>
        </div>
      </div>

      <h3 class="detail-sub">${T('تفاصيل الحساب', 'Calculation details')}</h3>
      <table class="info-table">
        <tbody>
          <tr><th>${T('معدل الأيض الأساسي (BMR)', 'Basal metabolic rate (BMR)')}</th><td>${fmt(bmrVal)} ${KCAL}</td></tr>
          <tr><th>${T('الحرق مع النشاط (TDEE)', 'Burn with activity (TDEE)')}</th><td>${fmt(tdeeVal)} ${KCAL}</td></tr>
          <tr><th>${T('الهدف اليومي', 'Daily target')}</th><td>${fmt(target)} ${KCAL}</td></tr>
          <tr><th>${T('الفرق اليومي', 'Daily difference')}</th><td>${diff > 0 ? '+' : ''}${fmt(diff)} ${KCAL}</td></tr>
          <tr><th>${T('نوع النشاط', 'Activity type')}</th><td>${activity}</td></tr>
          <tr><th>${T('الوزن / الطول / العمر', 'Weight / height / age')}</th><td>${weight} ${KG} • ${height} ${T('سم', 'cm')} • ${age} ${T('سنة', 'years')}</td></tr>
        </tbody>
      </table>
      ${clamped ? `<div class="note-box mt-2"><span class="ni">⚠️</span><div>${T(
        `تم رفع السعرات للحد الأدنى الآمن (${sex === 'male' ? '1500' : '1200'} سعرة). متقللش أكتر من كده بدون إشراف طبي.`,
        `Calories were raised to the safe minimum (${sex === 'male' ? '1500' : '1200'} kcal). Don't go lower without medical supervision.`
      )}</div></div>` : ''}

      <div class="wrap-actions mt-2">
        <button class="btn btn-primary btn-sm" type="button" id="useForMeal">${T('🥗 استخدم الرقم في النظام الغذائي', '🥗 Use this number in the meal plan')}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-ask="${T('نظام غذائي على ' + fmt(target) + ' سعرة', 'Meal plan for ' + fmt(target) + ' kcal')}">${T('💬 اسأل الكوتش', '💬 Ask the coach')}</button>
      </div>

      <p class="muted" style="font-size:.72rem;margin-top:14px">${T(
        'الحسابات تقديرية وبتعتمد على متوسطات علمية، وقد تختلف من شخص لآخر حسب تكوين الجسم والنشاط الفعلي.',
        'Calculations are estimates based on scientific averages and may vary by body composition and actual activity.'
      )}</p>`;
  }

  function calculate() {
    if (!calcForm) return;
    const age = Number($('#calcAge').value);
    const height = Number($('#calcHeight').value);
    const weight = Number($('#calcWeight').value);
    const activityKey = $('#calcActivity').value;
    const activityLabel = ACTIVITY_LABEL[activityKey] || '';
    const goalAdj = Number($('#calcGoal').value);

    if (!age || !height || !weight || age < 12 || height < 120 || weight < 30) {
      toast(T('راجع بياناتك: العمر والطول والوزن لازم يكونوا أرقام صحيحة', 'Check your details: age, height and weight must be valid numbers'), '⚠️');
      return;
    }

    const bmrVal = bmr({ sex, weight, height, age });
    const tdeeVal = tdee(bmrVal, activityKey);
    let target = Math.round((tdeeVal + goalAdj) / 5) * 5;
    const safeMin = sex === 'male' ? 1500 : 1200;
    let clamped = false;
    if (target < safeMin) { target = safeMin; clamped = true; }

    lastCalc = { weight, height, age, activity: activityLabel, goalAdj, bmrVal, tdeeVal, target, clamped };
    calcResult.innerHTML = '';
    renderCalc();

    store.set('calc', { sex, age, height, weight, activity: activityKey, goal: goalAdj });
  }

  if (calcForm) {
    calcForm.addEventListener('submit', (e) => {
      e.preventDefault();
      calculate();
      calcResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  if (calcResult) {
    calcResult.addEventListener('click', (e) => {
      if (e.target.closest('#useForMeal') && lastCalc) {
        const calInput = $('#planCalories');
        if (calInput) calInput.value = lastCalc.target;
        generatePlan();
        document.getElementById('mealplan').scrollIntoView({ behavior: 'smooth', block: 'start' });
        toast(T('تم تحديث النظام الغذائي على سعراتك', 'Meal plan updated to your calories'), '🥗');
      }
    });
  }

  /* =====================================================
     2) مولّد النظام الغذائي
     ===================================================== */
  const planResult = $('#mealPlanResult');
  const planCalories = $('#planCalories');
  const planPref = $('#planPref');
  const countSeg = $('#mealCountSeg');
  let mealCount = 4;

  if (countSeg) {
    countSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-value]');
      if (!btn) return;
      mealCount = Number(btn.getAttribute('data-value'));
      countSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    });
  }

  const MEAL_META = {
    breakfast: { label: T('الفطار', 'Breakfast'), icon: '🍳' },
    lunch: { label: T('الغدا', 'Lunch'), icon: '🍗' },
    dinner: { label: T('العشا', 'Dinner'), icon: '🥗' },
    snack: { label: T('سناك', 'Snack'), icon: '🍎' }
  };

  const MEAT_WORDS = ['فراخ', 'لحمة', 'سمك', 'تونة', 'كفتة', 'بروتين', 'شوربة فراخ', 'لانشون', 'سجق'];
  const isVeg = (f) => (f.tags || []).includes('نباتي') || !MEAT_WORDS.some((w) => (f.arName || f.name).includes(w));

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickItems(pool, target, used) {
    let candidates = pool.filter((f) => !used.has(f.name));
    if (candidates.length < 3) candidates = pool.slice();

    if (planPref && planPref.value === 'protein') {
      candidates = candidates.slice().sort((a, b) => (b.p / Math.max(b.cal, 1) + Math.random() * 0.015) - (a.p / Math.max(a.cal, 1) + Math.random() * 0.015));
    } else {
      candidates = shuffle(candidates);
    }

    const items = [];
    let sum = 0;
    for (const food of candidates) {
      if (items.length >= 4) break;
      if (sum >= target * 0.9) break;
      if (items.length > 0 && sum + food.cal > target * 1.18) continue;
      items.push(food);
      sum += food.cal;
      used.add(food.name);
    }
    return { items, sum };
  }

  function buildPlan(totalCalories) {
    const pref = planPref ? planPref.value : 'balanced';
    const used = new Set();
    let ratios, types, labels;
    if (mealCount === 3) {
      ratios = [0.3, 0.4, 0.3]; types = ['breakfast', 'lunch', 'dinner'];
      labels = [T('الفطار', 'Breakfast'), T('الغدا', 'Lunch'), T('العشا', 'Dinner')];
    } else if (mealCount === 5) {
      ratios = [0.24, 0.3, 0.24, 0.11, 0.11]; types = ['breakfast', 'lunch', 'dinner', 'snack', 'snack'];
      labels = [T('الفطار', 'Breakfast'), T('الغدا', 'Lunch'), T('العشا', 'Dinner'), T('سناك 1', 'Snack 1'), T('سناك 2', 'Snack 2')];
    } else {
      ratios = [0.25, 0.35, 0.25, 0.15]; types = ['breakfast', 'lunch', 'dinner', 'snack'];
      labels = [T('الفطار', 'Breakfast'), T('الغدا', 'Lunch'), T('العشا', 'Dinner'), T('سناك', 'Snack')];
    }

    let grand = 0;
    const meals = types.map((type, i) => {
      let pool = FOODS.filter((f) => f.meals.includes(type));
      if (pref === 'veg') pool = pool.filter(isVeg);
      if (pref === 'protein') pool = pool.filter((f) => f.p >= 5);
      if (!pool.length) pool = FOODS.filter((f) => f.meals.includes(type));

      const target = totalCalories * ratios[i];
      const picked = pickItems(pool, target, used);
      grand += picked.sum;
      const totals = picked.items.reduce((acc, f) => {
        acc.p += f.p; acc.c += f.c; acc.f += f.f;
        return acc;
      }, { p: 0, c: 0, f: 0 });

      return { type, label: labels[i], target, items: picked.items, sum: picked.sum, totals };
    });

    return { meals, grand, totalCalories };
  }

  function renderPlan(plan) {
    if (!planResult) return;
    const totals = plan.meals.reduce((acc, m) => {
      acc.p += m.totals.p; acc.c += m.totals.c; acc.f += m.totals.f;
      return acc;
    }, { p: 0, c: 0, f: 0 });

    planResult.innerHTML = `
      <div class="print-only print-brand"><b>Sport Start</b><span>${T('خطتك الغذائية اليومية', 'Your daily meal plan')}</span></div>
      <div class="calc-result-head">
        <div>
          <span class="eyebrow">${T('خطتك الغذائية', 'Your meal plan')}</span>
          <div class="big-num">${fmt(plan.grand)} <small>${T('سعرة / يوم', 'kcal / day')}</small></div>
        </div>
        <span class="result-badge">${mealCount} ${T('وجبات', 'meals')}</span>
      </div>

      <div class="stat-grid">
        <div class="mini-stat accent"><b>${fmt(plan.grand)}</b><span>${T('إجمالي السعرات', 'Total calories')}</span></div>
        <div class="mini-stat"><b>${Math.round(totals.p)} ${G}</b><span>${T('بروتين', 'Protein')}</span></div>
        <div class="mini-stat"><b>${Math.round(totals.c)} ${G}</b><span>${T('كاربوهيدرات', 'Carbs')}</span></div>
        <div class="mini-stat"><b>${Math.round(totals.f)} ${G}</b><span>${T('دهون', 'Fat')}</span></div>
      </div>

      <div class="meal-list">
        ${plan.meals.map((m) => `
          <div class="meal">
            <div class="meal-head">
              <b>${MEAL_META[m.type].icon} ${m.label}</b>
              <span>${fmt(m.sum)} ${KCAL}</span>
            </div>
            <ul class="meal-items">
              ${m.items.map((f) => `<li><span class="mi-name">${f.name} <span class="muted" style="font-size:.72rem">— ${f.serving}</span></span><span class="mi-cal">${f.cal}</span></li>`).join('')}
            </ul>
          </div>`).join('')}
      </div>

      <div class="plan-total"><span>${T('إجمالي اليوم', 'Daily total')}</span><span><b>${fmt(plan.grand)}</b> ${KCAL}</span></div>
      <p class="muted" style="font-size:.74rem;margin-top:10px">${T(
        'القيم تقريبية لكل حصة. عدّل الكميات حسب إحساسك بالشبع وهدفك، ووزن الأكل لو محتاج دقة أعلى.',
        'Values are approximate per serving. Adjust portions to your hunger and goal, and weigh food if you need more precision.'
      )}</p>

      <div class="plan-actions no-print">
        <button class="btn btn-ghost btn-sm" type="button" id="printPlan">${T('🖨️ اطبع الخطة', '🖨️ Print the plan')}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-ask="${T('راجعلي النظام الغذائي ده', 'Review this meal plan')}">${T('💬 اسأل الكوتش', '💬 Ask the coach')}</button>
      </div>`;
  }

  function generatePlan() {
    if (!planResult) return;
    let target = Number(planCalories ? planCalories.value : 2200);
    if (!target || target < 1000) target = 2200;
    target = clamp(target, 1000, 5000);
    const plan = buildPlan(target);
    renderPlan(plan);
  }

  if (planResult) {
    planResult.addEventListener('click', (e) => {
      if (e.target.closest('#printPlan')) {
        document.body.classList.add('print-mode');
        setTimeout(() => {
          window.print();
          setTimeout(() => document.body.classList.remove('print-mode'), 500);
        }, 120);
      }
    });
  }

  const genBtn = $('#genPlan');
  if (genBtn) genBtn.addEventListener('click', generatePlan);
  const swapBtn = $('#swapPlan');
  if (swapBtn) swapBtn.addEventListener('click', generatePlan);

  /* =====================================================
     3) مكتبة الأطعمة
     ===================================================== */
  const foodGrid = $('#foodGrid');
  const foodSearch = $('#foodSearch');
  const foodChips = $('#foodChips');
  const foodState = { q: '', filter: 'all' };

  function foodMatches(f) {
    const q = foodState.q.trim().toLowerCase();
    const hay = (f.name + ' ' + (f.tags || []).join(' ') + ' ' + ((f.enTags || []).join(' '))).toLowerCase();
    if (q && !hay.includes(q)) return false;
    const filter = foodState.filter;
    if (filter === 'all') return true;
    if (filter === 'protein') return f.p >= 12;
    if (filter === 'carb') return f.c >= 30;
    if (filter === 'fat') return (f.tags || []).includes('دهون صحية');
    if (filter === 'light') return f.cal <= 130 || (f.tags || []).some((x) => ['ألياف', 'خفيف', 'فيتامينات', 'فيتامين C'].includes(x));
    return true;
  }

  function renderFoods() {
    if (!foodGrid) return;
    const list = FOODS.filter(foodMatches);
    foodGrid.innerHTML = list.length
      ? list.map((f) => `
        <div class="food-card">
          <div class="food-top"><b>${f.name}</b><span class="food-cal">${f.cal}</span></div>
          <span class="food-serving">${f.serving}</span>
          <div class="food-macros">
            <span><i class="p"></i> ${f.p} ${G}</span>
            <span><i class="c"></i> ${f.c} ${G}</span>
            <span><i class="f"></i> ${f.f} ${G}</span>
          </div>
          <div class="food-tags">${foodTags(f).map((tag) => `<span class="tag">${t(tag)}</span>`).join('')}</div>
        </div>`).join('')
      : `<div class="empty-state"><div class="es-icon">🔎</div><b>${T('مفيش أطعمة مطابقة', 'No matching foods')}</b><span>${T('جرّب كلمة بحث أو فلتر تاني.', 'Try another search term or filter.')}</span></div>`;
  }

  if (foodSearch) {
    foodSearch.addEventListener('input', () => { foodState.q = foodSearch.value; renderFoods(); });
  }
  if (foodChips) {
    foodChips.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      foodState.filter = chip.getAttribute('data-filter');
      foodChips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderFoods();
    });
  }

  /* =====================================================
     تشغيل أولي
     ===================================================== */
  restoreCalc();
  if (calcForm) calculate();
  generatePlan();
  renderFoods();
})();
