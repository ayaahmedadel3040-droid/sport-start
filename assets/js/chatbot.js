/* =========================================================
   Sport Start — Coach Start (interactive quick-reply chatbot)
   بوت محلي بالكامل: أزرار + ردود سريعة + حاسبة سعرات داخل المحادثة.
   لا يوجد أي اتصال بموديل خارجي ولا أي مفاتيح API.
   ========================================================= */
(function () {
  'use strict';

  const ACTIVITY_KEYS = ['sedentary', 'light', 'moderate', 'active', 'athlete'];
  const GOAL_KEYS = ['loss', 'maintain', 'gain'];
  const WO_GOALS = ['loss', 'muscle', 'fitness', 'strength'];
  const MUSCLES = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio', 'fullbody'];
  const LEVELS = ['beginner', 'intermediate', 'advanced'];
  const LEVEL_NUM = { beginner: 1, intermediate: 2, advanced: 3 };

  function normalizeAsk(text) {
    return String(text == null ? '' : text)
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

  function findSportInText(text, sports) {
    const normText = normalizeAsk(text);
    if (!normText) return null;
    let best = null;
    let bestLen = 0;
    (Array.isArray(sports) ? sports : []).forEach(function (sport) {
      if (!sport || !sport.id) return;
      const names = [sport.name, sport.id].concat(Array.isArray(sport.aliases) ? sport.aliases : []);
      try {
        const en = window.SPORT_DATA_EN && window.SPORT_DATA_EN.SPORTS && window.SPORT_DATA_EN.SPORTS[sport.id];
        if (en && en.name) names.push(en.name);
      } catch (e) {}
      names.forEach(function (name) {
        const norm = normalizeAsk(name);
        if (norm.length < 3) return;
        if (normText.indexOf(norm) > -1 && norm.length > bestLen) {
          bestLen = norm.length;
          best = sport;
        }
      });
    });
    return best;
  }

  /* ---------- تصنيف طلب الزائر (data-ask) بدون أي API ---------- */
  function classifyAsk(raw, sports) {
    const text = normalizeAsk(raw);
    if (!text) return { intent: 'generic' };

    /* النوايا أولًا (قبل أسماء الرياضات) عشان "جيم/نوادي" متتفسّرش غلط كرياضة كمال الأجسام */
    if (/(^|\s)(start|get started)(\s|$)/.test(text) ||
        /ساعدني.*ابدا|يلا نبدا|يلا ابدا|^ابدا|عايز ابدا|عاوز ابدا/.test(text)) {
      return { intent: 'start' };
    }
    if (/اختار.*رياض|اختيار.*رياض|انسب رياض|choose.*sport|find.*sport|sport quiz/.test(text)) {
      return { intent: 'chooseSport' };
    }
    if (/نظام غذا|وجبات|دايت|meal|diet/.test(text)) {
      return { intent: 'meal' };
    }
    if (/افضل.*رياض.*خسار|افضل رياضه|خساره الوزن|خسارة الوزن|weight loss|best.*loss/.test(text)) {
      return { intent: 'bestLoss' };
    }
    if (/بروتين|protein/.test(text)) return { intent: 'protein' };
    if (/سعرات|سعره حرار|كالوري|calorie|kcal|tdee|bmr/.test(text)) return { intent: 'calories' };
    if (/تمرين|تمارين|workout|exercise|خطه تمرين|خطه للمبتدئين/.test(text)) return { intent: 'workout' };
    if (/نوادي|نادي|انديه|جيم(?!ناس)|(^|\s)(gym|gyms|club|clubs)(\s|$)/.test(text)) return { intent: 'gym' };

    const sport = findSportInText(text, sports);
    if (sport) return { intent: 'sport', sportId: sport.id };
    return { intent: 'generic' };
  }

  /* ---------- حاسبة السعرات (Mifflin-St Jeor + معامل النشاط) ---------- */
  function computeNutrition(calc) {
    const c = calc || {};
    const sex = c.sex === 'female' ? 'female' : 'male';
    const weight = Number(c.weight);
    const height = Number(c.height);
    const age = Number(c.age);
    if (!isFinite(weight) || !isFinite(height) || !isFinite(age) || weight <= 0 || height <= 0 || age <= 0) return null;
    const activityKey = ACTIVITY_KEYS.indexOf(c.activity) > -1 ? c.activity : 'moderate';
    const goal = GOAL_KEYS.indexOf(c.goal) > -1 ? c.goal : 'maintain';
    const engine = (typeof window !== 'undefined' && window.SS) || {};

    const bmrVal = typeof engine.bmr === 'function'
      ? engine.bmr({ sex: sex, weight: weight, height: height, age: age })
      : Math.round(10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161));

    const factors = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9 };
    let factor = factors[activityKey];
    if (engine.activity && engine.activity[activityKey] && typeof engine.activity[activityKey].factor === 'number') {
      factor = engine.activity[activityKey].factor;
    }
    const tdeeVal = typeof engine.tdee === 'function'
      ? engine.tdee(bmrVal, activityKey)
      : Math.round(bmrVal * factor);

    const goalAdj = goal === 'loss' ? -500 : goal === 'gain' ? 300 : 0;
    let target = Math.round((tdeeVal + goalAdj) / 5) * 5;
    const safeMin = sex === 'male' ? 1500 : 1200;
    let clamped = false;
    if (target < safeMin) { target = safeMin; clamped = true; }

    const macroGoal = goalAdj > 0 ? 'gain' : 'loss';
    let macro;
    if (typeof engine.macros === 'function') {
      macro = engine.macros(target, weight, macroGoal);
    } else {
      const protein = Math.round(weight * (macroGoal === 'gain' ? 2.0 : 1.8));
      const fat = Math.round((target * 0.27) / 9);
      const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
      macro = { protein: protein, carbs: carbs, fat: fat };
    }
    return {
      sex: sex, age: age, height: height, weight: weight,
      activity: activityKey, goal: goal, goalAdj: goalAdj,
      bmr: bmrVal, tdee: tdeeVal, target: target, clamped: clamped, safeMin: safeMin,
      protein: macro.protein, carbs: macro.carbs, fat: macro.fat
    };
  }

  function init() {
    if (document.querySelector('.chat-fab')) return;

    const STATE_KEY = 'ss_bot_state_v1';
    const OPEN_KEY = 'ss_bot_open';
    const MAX_HISTORY = 100;

    const T = function (key, vars) {
      if (typeof window.SSBOT_T === 'function') return window.SSBOT_T(key, vars);
      return key;
    };
    const Actions = window.SSBotActions || { run: function () { return Promise.resolve({ ok: false }); } };

    const MUSCLE_KEYS = {
      chest: 'wo.muscleChest', back: 'wo.muscleBack', legs: 'wo.muscleLegs',
      shoulders: 'wo.muscleShoulders', arms: 'wo.muscleArms', core: 'wo.muscleCore',
      cardio: 'wo.muscleCardio', fullbody: 'wo.muscleFullbody'
    };
    const LEVEL_KEYS = { beginner: 'wo.levelBeginner', intermediate: 'wo.levelIntermediate', advanced: 'wo.levelAdvanced' };
    const GUIDE_LEVEL_KEYS = { 1: 'wo.levelBeginner', 2: 'wo.levelIntermediate', 3: 'wo.levelAdvanced' };
    const WO_GOAL_KEYS = { loss: 'wo.goalLoss', muscle: 'wo.goalMuscle', fitness: 'wo.goalFitness', strength: 'wo.goalStrength' };
    const GUIDE_MUSCLE_KEYS = {
      chest: 'guide.muscleChest', back: 'guide.muscleBack', shoulders: 'guide.muscleShoulders',
      biceps: 'guide.muscleBiceps', triceps: 'guide.muscleTriceps', legs: 'guide.muscleLegs', abs: 'guide.muscleAbs'
    };
    const EQUIP_KEYS = { gym: 'guide.equipGym', home: 'guide.equipHome', body: 'guide.equipBody', none: 'guide.equipNone' };

    function el(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined && text !== null) node.textContent = String(text);
      return node;
    }

    function currentLang() {
      try {
        if (window.SSI18N && typeof window.SSI18N.isEn === 'boolean') return window.SSI18N.isEn ? 'en' : 'ar';
      } catch (e) {}
      try {
        const saved = JSON.parse(localStorage.getItem('ss_lang'));
        if (saved === 'en' || saved === 'ar') return saved;
      } catch (e) {}
      return document.documentElement.lang === 'en' ? 'en' : 'ar';
    }

    function fmt(value) {
      const num = Number(value);
      if (!isFinite(num)) return '';
      try {
        if (window.SS && typeof window.SS.fmt === 'function') return window.SS.fmt(num);
      } catch (e) {}
      return num.toLocaleString('en-US');
    }

    function units(value) {
      try {
        if (window.SSI18N && typeof window.SSI18N.units === 'function') return window.SSI18N.units(value);
      } catch (e) {}
      return value;
    }

    function stripLead(label) {
      return String(label || '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
    }

    function plainText(text) {
      return String(text == null ? '' : text);
    }

    function clone(obj) {
      try { return JSON.parse(JSON.stringify(obj)); } catch (e) { return Object.assign({}, obj); }
    }

    function pause(ms) {
      return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function getSports() {
      return (window.SPORT_DATA && window.SPORT_DATA.SPORTS) || [];
    }

    function getExercises() {
      return (window.SPORT_DATA && window.SPORT_DATA.EXERCISES) || [];
    }

    function callGuideAction(name, payload) {
      try {
        const map = Actions && Actions.actions;
        if (map && typeof map[name] === 'function') return map[name](payload);
      } catch (e) {}
      return { ok: false, error: 'unknown_action' };
    }

    function getGuide(data) {
      const g = (data && data.guide) || {};
      const muscle = typeof g.muscle === 'string' && GUIDE_MUSCLE_KEYS[g.muscle] ? g.muscle : null;
      const exerciseId = typeof g.exerciseId === 'string' && /^[a-z0-9-]{1,60}$/.test(g.exerciseId) ? g.exerciseId : null;
      return { muscle: muscle, exerciseId: exerciseId };
    }

    function guideExerciseFor(data) {
      const g = getGuide(data);
      if (!g.muscle || !g.exerciseId) return null;
      const res = callGuideAction('guideExercise', { muscle: g.muscle, id: g.exerciseId });
      if (!res || !res.ok || !res.exercise) return null;
      if (res.exercise.muscle !== g.muscle || res.exercise.id !== g.exerciseId) return null;
      return res.exercise;
    }

    function guideSafeMedia(media) {
      try {
        if (window.SSBotActions && typeof window.SSBotActions.safeGuideMedia === 'function') {
          return window.SSBotActions.safeGuideMedia(media);
        }
      } catch (e) {}
      return null;
    }

    function buildGuideSoon() {
      return el('div', 'guide-media-soon', T('guide.demoSoon'));
    }

    function buildGuideCard(info) {
      const g = getGuide({ guide: info });
      if (!g.muscle || !g.exerciseId) return null;
      const ex = guideExerciseFor({ guide: g });
      if (!ex) return null;
      const lang = currentLang();
      const name = ex.name && (ex.name[lang] || ex.name.ar || ex.name.en);
      if (!name) return null;
      const tips = ex.tips && (ex.tips[lang] || ex.tips.ar || ex.tips.en);
      const card = el('div', 'guide-card');
      card.dataset.muscle = ex.muscle;
      card.dataset.exercise = ex.id;

      const head = el('div', 'guide-head');
      head.appendChild(el('div', 'guide-title', '🏋️ ' + name));
      const meta = el('div', 'guide-meta');
      if (EQUIP_KEYS[ex.equipment]) meta.appendChild(el('span', 'guide-chip', T(EQUIP_KEYS[ex.equipment])));
      if (GUIDE_LEVEL_KEYS[ex.level]) meta.appendChild(el('span', 'guide-chip', T(GUIDE_LEVEL_KEYS[ex.level])));
      if (meta.children.length) head.appendChild(meta);
      card.appendChild(head);

      const media = guideSafeMedia(ex.media);
      if (media) {
        const wrap = el('div', 'guide-media guide-media-' + media.type);
        if (media.type === 'image') {
          const img = document.createElement('img');
          img.setAttribute('loading', 'lazy');
          img.setAttribute('decoding', 'async');
          img.alt = T('guide.mediaAlt', { name: name });
          img.addEventListener('error', function () {
            if (wrap.parentNode) wrap.parentNode.replaceChild(buildGuideSoon(), wrap);
          });
          img.src = media.src;
          wrap.appendChild(img);
        } else if (media.type === 'video') {
          const video = document.createElement('video');
          video.setAttribute('controls', '');
          video.setAttribute('preload', 'none');
          video.setAttribute('playsinline', '');
          video.setAttribute('aria-label', T('guide.mediaAlt', { name: name }));
          video.addEventListener('error', function () {
            if (wrap.parentNode) wrap.parentNode.replaceChild(buildGuideSoon(), wrap);
          });
          video.src = media.src;
          wrap.appendChild(video);
        } else if (media.type === 'youtube') {
          const frame = document.createElement('iframe');
          frame.setAttribute('src', media.src);
          frame.setAttribute('loading', 'lazy');
          frame.setAttribute('title', T('guide.mediaAlt', { name: name }));
          frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
          frame.setAttribute('allowfullscreen', '');
          frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          wrap.appendChild(frame);
        }
        card.appendChild(wrap);
      } else {
        card.appendChild(buildGuideSoon());
      }

      const list = Array.isArray(tips)
        ? tips.filter(function (tip) { return typeof tip === 'string' && tip.trim(); })
        : [];
      if (list.length) {
        const tipsBox = el('div', 'guide-tips');
        tipsBox.appendChild(el('div', 'guide-tips-title', T('guide.tipsTitle')));
        const ul = el('ul', 'guide-tips-list');
        list.forEach(function (tip) { ul.appendChild(el('li', '', tip)); });
        tipsBox.appendChild(ul);
        card.appendChild(tipsBox);
      }
      return card;
    }

    function sportById(id) {
      return getSports().find(function (s) { return s.id === id; }) || null;
    }

    function getFavorites() {
      if (window.SS && typeof window.SS.getFavorites === 'function') {
        const list = window.SS.getFavorites();
        return Array.isArray(list) ? list.slice() : [];
      }
      try {
        const list = JSON.parse(localStorage.getItem('ss_favorites'));
        return Array.isArray(list) ? list : [];
      } catch (e) { return []; }
    }

    function sportCalories(met, weight, minutes) {
      if (window.SS && typeof window.SS.sportCalories === 'function') return window.SS.sportCalories(met, weight, minutes);
      return Math.round((met * weight * (minutes / 60)) / 5) * 5;
    }

    /* ---------- حالة المحادثة ---------- */
    function freshState() {
      return { lang: currentLang(), started: false, screen: 'menu', data: {}, stack: [], history: [] };
    }

    let state = freshState();
    let busy = false;
    let currentReplies = [];

    function loadState() {
      try {
        const raw = sessionStorage.getItem(STATE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        if (parsed.lang !== currentLang()) return null;
        if (!Array.isArray(parsed.history)) parsed.history = [];
        if (!Array.isArray(parsed.stack)) parsed.stack = [];
        if (!parsed.data || typeof parsed.data !== 'object') parsed.data = {};
        if (typeof parsed.screen !== 'string') parsed.screen = 'menu';
        if (typeof parsed.started !== 'boolean') parsed.started = parsed.history.length > 0;
        return parsed;
      } catch (e) { return null; }
    }

    function saveState() {
      try { sessionStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function setOpenFlag(value) {
      try { sessionStorage.setItem(OPEN_KEY, value ? '1' : '0'); } catch (e) {}
    }

    function getOpenFlag() {
      try { return sessionStorage.getItem(OPEN_KEY) === '1'; } catch (e) { return false; }
    }

    function snapshot() {
      return { screen: state.screen, data: clone(state.data) };
    }

    /* ---------- عناصر الواجهة ---------- */
    const fab = el('button', 'chat-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', T('bot.open'));
    fab.setAttribute('aria-controls', 'ssChatPanel');
    fab.setAttribute('aria-expanded', 'false');
    fab.appendChild(document.createTextNode('💬'));
    const fabDot = el('span', 'fab-dot');
    fabDot.setAttribute('aria-hidden', 'true');
    fab.appendChild(fabDot);

    const panel = el('section', 'chat-panel');
    panel.id = 'ssChatPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', T('bot.panelLabel'));
    panel.setAttribute('aria-hidden', 'true');

    const head = el('div', 'chat-head');
    const headAvatar = el('span', 'chat-avatar');
    const logoImg = document.createElement('img');
    logoImg.src = 'assets/logo.svg';
    logoImg.alt = '';
    headAvatar.appendChild(logoImg);
    const headInfo = el('div', 'ch-info');
    headInfo.appendChild(el('b', '', T('bot.name')));
    headInfo.appendChild(el('span', '', T('bot.online')));
    const headActions = el('div', 'ch-actions');
    const resetBtn = el('button', 'chat-reset', '🔄');
    resetBtn.type = 'button';
    resetBtn.setAttribute('aria-label', T('bot.reset'));
    resetBtn.title = T('bot.reset');
    const closeBtn = el('button', 'chat-close', '✕');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', T('bot.closeChat'));
    closeBtn.title = T('bot.close');
    headActions.appendChild(resetBtn);
    headActions.appendChild(closeBtn);
    head.appendChild(headAvatar);
    head.appendChild(headInfo);
    head.appendChild(headActions);

    const msgsEl = el('div', 'chat-msgs');
    msgsEl.setAttribute('role', 'log');
    msgsEl.setAttribute('aria-live', 'polite');
    msgsEl.setAttribute('aria-relevant', 'additions');

    const quickEl = el('div', 'chat-quick');
    quickEl.setAttribute('role', 'group');
    quickEl.setAttribute('aria-label', T('bot.quickReplies'));

    const navBar = el('div', 'chat-nav-bar');
    const backBtn = el('button', 'chat-nav-btn chat-back-btn', T('bot.back'));
    backBtn.type = 'button';
    backBtn.setAttribute('aria-label', T('bot.backAria'));
    const homeBtn = el('button', 'chat-nav-btn chat-home-btn', T('bot.home'));
    homeBtn.type = 'button';
    homeBtn.setAttribute('aria-label', T('bot.homeAria'));
    navBar.appendChild(backBtn);
    navBar.appendChild(homeBtn);

    panel.appendChild(head);
    panel.appendChild(msgsEl);
    panel.appendChild(quickEl);
    panel.appendChild(navBar);
    document.body.appendChild(fab);
    document.body.appendChild(panel);

    function scrollBottom() {
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function findActiveInputEntry() {
      for (let i = state.history.length - 1; i >= 0; i -= 1) {
        const entry = state.history[i];
        if (entry && entry.role === 'bot' && entry.input && !entry.input.done) return entry;
      }
      return null;
    }

    /* إلغاء أي حقول إدخال قديمة عند الرجوع/الانتقال عشان مايفضلش أكثر من حقل شغال */
    function retirePendingInputs() {
      let had = false;
      state.history.forEach(function (entry) {
        if (entry && entry.role === 'bot' && entry.input && !entry.input.done) {
          entry.input.done = true;
          had = true;
        }
      });
      if (had) {
        Array.prototype.forEach.call(msgsEl.querySelectorAll('.chat-inline-form'), function (form) {
          if (form.parentNode) form.parentNode.removeChild(form);
        });
      }
    }

    function buildInputForm(entry) {
      const cfg = entry.input;
      const form = el('form', 'chat-inline-form');
      form.dataset.field = cfg.field;
      form.setAttribute('novalidate', '');
      const input = el('input', 'chat-num-input');
      input.type = 'number';
      input.inputMode = cfg.integer ? 'numeric' : 'decimal';
      input.step = cfg.integer ? '1' : 'any';
      input.min = String(cfg.min);
      input.max = String(cfg.max);
      input.placeholder = T(cfg.placeholderKey);
      input.setAttribute('aria-label', T(cfg.placeholderKey));
      input.autocomplete = 'off';
      input.disabled = busy;
      const confirmBtn = el('button', 'chat-confirm-btn', T('bot.confirm'));
      confirmBtn.type = 'submit';
      confirmBtn.disabled = busy;
      const err = el('p', 'chat-input-error', '');
      err.setAttribute('role', 'alert');
      err.hidden = true;
      form.appendChild(input);
      form.appendChild(confirmBtn);
      form.appendChild(err);
      return form;
    }

    function renderMessage(entry) {
      const row = el('div', 'msg ' + (entry.role === 'user' ? 'msg-user' : 'msg-bot'));
      const avatar = el('div', 'msg-avatar', entry.role === 'user' ? T('bot.userInitial') : '🏅');
      avatar.setAttribute('aria-hidden', 'true');
      const bubble = el('div', 'msg-bubble');
      const guideInfo = entry.role === 'bot' && entry.guide ? entry.guide : null;
      const guideCard = guideInfo ? buildGuideCard(guideInfo) : null;
      if (guideCard) {
        row.classList.add('msg-guide');
        bubble.classList.add('msg-bubble-guide');
        bubble.appendChild(guideCard);
      }
      else bubble.appendChild(el('div', 'msg-text', entry.text || (guideInfo ? T('guide.notFound') : '')));
      if (entry.role === 'bot' && entry.input && !entry.input.done) {
        bubble.appendChild(buildInputForm(entry));
      }
      row.appendChild(avatar);
      row.appendChild(bubble);
      msgsEl.appendChild(row);
    }

    function appendMessage(role, text, input, guide) {
      const entry = { role: role === 'user' ? 'user' : 'bot', text: plainText(text) };
      if (input) entry.input = input;
      if (guide) {
        const safeGuide = getGuide({ guide: guide });
        if (safeGuide.muscle && safeGuide.exerciseId) entry.guide = safeGuide;
      }
      state.history.push(entry);
      if (state.history.length > MAX_HISTORY) state.history.splice(0, state.history.length - MAX_HISTORY);
      renderMessage(entry);
      scrollBottom();
      saveState();
      return entry;
    }

    function renderHistory() {
      while (msgsEl.firstChild) msgsEl.removeChild(msgsEl.firstChild);
      state.history.forEach(function (entry) {
        if (entry && (entry.role === 'user' || entry.role === 'bot')) renderMessage(entry);
      });
      scrollBottom();
    }

    function buildQuickButton(desc) {
      const btn = el('button', 'chat-quick-btn', desc.label);
      btn.type = 'button';
      btn.disabled = busy;
      btn.addEventListener('click', function () {
        onQuickClick(desc);
      });
      return btn;
    }

    function renderControls() {
      while (quickEl.firstChild) quickEl.removeChild(quickEl.firstChild);
      currentReplies = repliesFor(state.screen, state.data) || [];
      currentReplies.forEach(function (desc) {
        if (desc && desc.label) quickEl.appendChild(buildQuickButton(desc));
      });
      quickEl.hidden = currentReplies.length === 0;
      backBtn.disabled = busy || state.stack.length === 0;
      homeBtn.disabled = busy || (state.screen === 'menu' && state.stack.length === 0);
    }

    function setControlsDisabled(flag) {
      Array.prototype.forEach.call(quickEl.querySelectorAll('button'), function (b) { b.disabled = flag; });
      Array.prototype.forEach.call(msgsEl.querySelectorAll('.chat-inline-form input, .chat-inline-form button'), function (b) { b.disabled = flag; });
      backBtn.disabled = flag || state.stack.length === 0;
      homeBtn.disabled = flag || (state.screen === 'menu' && state.stack.length === 0);
    }

    function resetControlsFocus() {
      const first = quickEl.querySelector('.chat-quick-btn');
      if (first && panel.classList.contains('open')) first.focus();
    }

    /* ---------- فتح/غلق المحادثة ---------- */
    function ensureStarted() {
      if (state.started) return;
      state.started = true;
      state.screen = 'menu';
      state.stack = [];
      state.data = {};
      state.history = [];
      state.lang = currentLang();
      appendMessage('bot', T('bot.greeting'));
      renderControls();
      saveState();
    }

    function openPanel(fromInit) {
      ensureStarted();
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
      fab.classList.add('hidden');
      fab.setAttribute('aria-expanded', 'true');
      setOpenFlag(true);
      if (!fromInit) renderControls();
      scrollBottom();
      setTimeout(function () {
        if (panel.classList.contains('open') && !panel.contains(document.activeElement)) closeBtn.focus();
      }, 90);
    }

    function closePanel() {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      fab.classList.remove('hidden');
      fab.setAttribute('aria-expanded', 'false');
      setOpenFlag(false);
      try { fab.focus(); } catch (e) {}
    }

    function resetChat() {
      if (busy) return;
      state = freshState();
      state.started = true;
      while (msgsEl.firstChild) msgsEl.removeChild(msgsEl.firstChild);
      appendMessage('bot', T('bot.greeting'));
      renderControls();
      saveState();
      scrollBottom();
    }

    fab.addEventListener('click', function () { openPanel(false); });
    closeBtn.addEventListener('click', closePanel);
    resetBtn.addEventListener('click', resetChat);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!panel.classList.contains('open')) return;
      if (document.querySelector('.modal.open')) return;
      closePanel();
    });

    backBtn.addEventListener('click', function () {
      if (busy) return;
      goBack();
    });
    homeBtn.addEventListener('click', function () {
      if (busy) return;
      goHome();
    });

    /* ---------- إدخال الأرقام داخل فقاعة البوت ---------- */
    function parseNumber(raw) {
      let s = String(raw == null ? '' : raw).trim();
      if (!s) return null;
      s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
           .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
           .replace(/٫/g, '.')
           .replace(/,/g, '.');
      if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
      const num = Number(s);
      return isFinite(num) ? num : null;
    }

    function validateNumber(cfg, raw) {
      if (raw === null || raw === undefined || String(raw).trim() === '') return { errorKey: cfg.requiredKey };
      const value = parseNumber(raw);
      if (value === null) return { errorKey: 'calc.invalidNumber' };
      if (cfg.integer && !Number.isInteger(value)) return { errorKey: 'calc.invalidNumber' };
      if (value < cfg.min || value > cfg.max) return { errorKey: cfg.rangeKey };
      return { value: value };
    }

    function formatValue(value) {
      return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
    }

    msgsEl.addEventListener('submit', function (e) {
      const form = e.target && e.target.closest ? e.target.closest('.chat-inline-form') : null;
      if (!form) return;
      e.preventDefault();
      if (busy) return;
      const entry = findActiveInputEntry();
      if (!entry) return;
      const cfg = entry.input;
      const input = form.querySelector('.chat-num-input');
      const errEl = form.querySelector('.chat-input-error');
      const check = validateNumber(cfg, input ? input.value : '');
      if (check.errorKey) {
        if (errEl) {
          errEl.textContent = T(check.errorKey);
          errEl.hidden = false;
        }
        if (input) input.focus();
        return;
      }
      entry.input.done = true;
      if (errEl) errEl.hidden = true;
      if (form.parentNode) form.parentNode.removeChild(form);
      appendMessage('user', T(cfg.userMsgKey, { v: formatValue(check.value) }));
      state.stack.push(snapshot());
      const nextCalc = Object.assign({}, state.data.calc || {});
      nextCalc[cfg.field] = check.value;
      state.data.calc = nextCalc;
      const nextScreen = cfg.field === 'age' ? 'calc.height' : cfg.field === 'height' ? 'calc.weight' : 'calc.activity';
      state.screen = nextScreen;
      const prompt = promptFor(nextScreen, state.data);
      if (prompt && (prompt.text || prompt.guide)) appendMessage('bot', prompt.text, prompt.input, prompt.guide);
      saveState();
      renderControls();
      scrollBottom();
      focusAfterRender();
    });

    /* =====================================================
       منطق المحادثة: شاشات + ردود سريعة + رجوع + الرئيسية
       ===================================================== */
    const ACTIVITY_LABEL_KEYS = {
      sedentary: 'calc.actSedentary', light: 'calc.actLight', moderate: 'calc.actModerate',
      active: 'calc.actActive', athlete: 'calc.actAthlete'
    };
    const GOAL_LABEL_KEYS = { loss: 'calc.goalLoss', maintain: 'calc.goalMaintain', gain: 'calc.goalGain' };

    function getWo(data) {
      const w = (data && data.workout) || {};
      return {
        goal: WO_GOALS.indexOf(w.goal) > -1 ? w.goal : null,
        muscle: MUSCLES.indexOf(w.muscle) > -1 ? w.muscle : null,
        level: LEVELS.indexOf(w.level) > -1 ? w.level : null
      };
    }

    function matchExercises(wo) {
      if (!wo || !wo.muscle || !wo.level) return [];
      const maxLevel = LEVEL_NUM[wo.level] || 1;
      return getExercises().filter(function (ex) {
        return ex && ex.group === wo.muscle && Number(ex.level || 1) <= maxLevel;
      });
    }

    function favoriteSports() {
      const seen = {};
      const out = [];
      getFavorites().forEach(function (id) {
        if (seen[id]) return;
        const sport = sportById(id);
        if (!sport) return;
        seen[id] = true;
        out.push(sport);
      });
      return out;
    }

    /* ---------- نصوص الشاشات ---------- */
    function calcResultText(calc) {
      const r = computeNutrition(calc);
      if (!r) return T('bot.errorGeneric');
      const lines = [
        T('calc.resultTitle'),
        '',
        T('calc.bmr') + ': ' + T('calc.kcalDay', { v: fmt(r.bmr) }),
        T('calc.tdee') + ': ' + T('calc.kcalDay', { v: fmt(r.tdee) }),
        T('calc.target') + ': ' + T('calc.kcalDay', { v: fmt(r.target) }),
        '',
        T('calc.protein') + ': ' + T('calc.grams', { v: fmt(r.protein) }),
        T('calc.carbs') + ': ' + T('calc.grams', { v: fmt(r.carbs) }),
        T('calc.fat') + ': ' + T('calc.grams', { v: fmt(r.fat) })
      ];
      if (r.clamped) lines.push('', T('calc.clamped', { v: fmt(r.target) }));
      lines.push('', T('calc.disclaimer'));
      return lines.join('\n');
    }

    function workoutResultText(data) {
      const wo = getWo(data);
      if (!wo.muscle || !wo.level) return T('bot.errorGeneric');
      const list = matchExercises(wo);
      if (!list.length) return T('wo.empty');
      const goalKey = WO_GOAL_KEYS[wo.goal] || WO_GOAL_KEYS.fitness;
      const lines = [
        T('wo.resultTitle', {
          muscle: stripLead(T(MUSCLE_KEYS[wo.muscle])),
          level: T(LEVEL_KEYS[wo.level]),
          goal: stripLead(T(goalKey))
        })
      ];
      const shown = list.slice(0, 6);
      shown.forEach(function (ex) {
        lines.push('• ' + ex.name + ' — ' + units(ex.sets));
        if (ex.tip) lines.push('  ' + ex.tip);
      });
      if (list.length > shown.length) lines.push('', T('wo.more', { n: list.length - shown.length }));
      return lines.join('\n');
    }

    function favoritesText() {
      const sports = favoriteSports();
      if (!sports.length) return T('fav.empty');
      const lines = [T('fav.listTitle', { n: sports.length })];
      sports.forEach(function (sport) {
        lines.push('• ' + (sport.icon ? sport.icon + ' ' : '') + sport.name);
      });
      return lines.join('\n');
    }

    function sportText(id) {
      const sport = sportById(id);
      if (!sport) return T('bot.errorGeneric');
      let category = sport.category || '';
      try {
        if (window.SSI18N && typeof window.SSI18N.t === 'function') category = window.SSI18N.t(category);
      } catch (e) {}
      const lines = [];
      lines.push((sport.icon ? sport.icon + ' ' : '') + sport.name);
      if (category) lines.push(category);
      if (sport.desc) lines.push('', sport.desc);
      lines.push('', T('sport.burn') + ': ' + T('sport.kcal30', { v: fmt(sportCalories(sport.met, 70, 30)) }));
      return lines.join('\n');
    }

    function accountText(account) {
      const acc = account || {};
      const targetText = (acc.target !== null && acc.target !== undefined && isFinite(Number(acc.target)))
        ? T('calc.kcalDay', { v: fmt(acc.target) })
        : (acc.profileError ? T('nav.profileError') : T('acc.noTarget'));
      return [
        T('acc.title', { name: acc.name || T('nav.account') }),
        T('acc.email') + ': ' + (acc.email || '—'),
        T('acc.target') + ': ' + targetText
      ].join('\n');
    }

    function bestLossSports() {
      return getSports().filter(function (s) {
        return s && s.goals && Number(s.goals.loss) >= 4;
      }).sort(function (a, b) {
        return (Number(b.goals.loss) || 0) - (Number(a.goals.loss) || 0) ||
          (Number(b.met) || 0) - (Number(a.met) || 0);
      }).slice(0, 5);
    }

    function intentText(data) {
      const intent = data && data.intent;
      if (intent === 'chooseSport') return T('ask.chooseSportTitle') + '\n' + T('ask.chooseSportText');
      if (intent === 'bestLoss') {
        const lines = [T('ask.bestLossTitle')];
        const list = bestLossSports();
        if (!list.length) lines.push(T('bot.errorGeneric'));
        list.forEach(function (sport) {
          lines.push('• ' + (sport.icon ? sport.icon + ' ' : '') + sport.name + ' — ' +
            T('ask.burnShort', { v: fmt(sportCalories(sport.met, 70, 30)) }));
        });
        return lines.join('\n');
      }
      if (intent === 'protein') return T('ask.proteinTitle') + '\n' + T('ask.proteinText');
      if (intent === 'calories') return T('ask.caloriesTitle') + '\n' + T('ask.caloriesText');
      if (intent === 'meal') return T('ask.mealTitle') + '\n' + T('ask.mealText');
      if (intent === 'gym') return T('ask.gymTitle') + '\n' + T('ask.gymText');
      return T('ask.startTitle') + '\n' + T('ask.startText');
    }

    /* ---------- نص السؤال + بيانات الإدخال لكل شاشة ---------- */
    function promptFor(screen, data) {
      const d = data || {};
      switch (screen) {
        case 'menu': return { text: T('bot.menuTitle') };
        case 'calc.sex': return { text: T('calc.intro') };
        case 'calc.age':
          return {
            text: T('calc.askAge'),
            input: {
              field: 'age', min: 10, max: 100, integer: true,
              placeholderKey: 'calc.agePlaceholder', requiredKey: 'calc.ageRequired',
              rangeKey: 'calc.ageRange', userMsgKey: 'calc.ageUserMsg'
            }
          };
        case 'calc.height':
          return {
            text: T('calc.askHeight'),
            input: {
              field: 'height', min: 100, max: 250, integer: false,
              placeholderKey: 'calc.heightPlaceholder', requiredKey: 'calc.heightRequired',
              rangeKey: 'calc.heightRange', userMsgKey: 'calc.heightUserMsg'
            }
          };
        case 'calc.weight':
          return {
            text: T('calc.askWeight'),
            input: {
              field: 'weight', min: 30, max: 300, integer: false,
              placeholderKey: 'calc.weightPlaceholder', requiredKey: 'calc.weightRequired',
              rangeKey: 'calc.weightRange', userMsgKey: 'calc.weightUserMsg'
            }
          };
        case 'calc.activity': return { text: T('calc.askActivity') };
        case 'calc.goal': return { text: T('calc.askGoal') };
        case 'calc.result': return { text: calcResultText(d.calc) };
        case 'calc.saved': return { text: T('calc.savedOk', { v: fmt(d.savedTarget) }) };
        case 'calc.saveAuth': return { text: T('auth.requiredSave') };
        case 'calc.saveError': return { text: T(d.saveErrorKey || 'calc.saveFailed') };
        case 'wo.goal': return { text: T('wo.askGoal') };
        case 'wo.muscle': return { text: T('wo.askMuscle') };
        case 'wo.level': return { text: T('wo.askLevel') };
        case 'wo.result': return { text: workoutResultText(d) };
        case 'wo.empty': return { text: T('wo.empty') };
        case 'guide.muscle': return { text: T('guide.askMuscle') };
        case 'guide.list': {
          const g = getGuide(d);
          if (!g.muscle) return { text: T('guide.askMuscle') };
          return { text: T('guide.listTitle', { muscle: stripLead(T(GUIDE_MUSCLE_KEYS[g.muscle])) }) };
        }
        case 'guide.exercise': {
          const g = getGuide(d);
          const ex = guideExerciseFor(d);
          if (!ex) return { text: T('guide.notFound') };
          return { text: '', guide: { muscle: g.muscle, exerciseId: g.exerciseId } };
        }
        case 'favorites': return { text: favoritesText() };
        case 'favorites.remove':
          return { text: favoriteSports().length ? T('fav.removeTitle') : T('fav.noneToRemove') };
        case 'account': return { text: accountText(d.account) };
        case 'accountAuth': return { text: T('auth.requiredAccount') };
        case 'plansAuth': return { text: T('auth.requiredPlans') };
        case 'sport': return { text: sportText(d.sportId) };
        case 'intent': return { text: intentText(d) };
        default: return { text: T('bot.menuTitle') };
      }
    }

    /* ---------- الردود السريعة لكل شاشة ---------- */
    function repliesFor(screen, data) {
      const d = data || {};
      switch (screen) {
        case 'menu':
          return [
            { label: T('bot.menuCalc'), action: 'go', screen: 'calc.sex', patch: { calc: {} } },
            { label: T('bot.menuWorkouts'), action: 'go', screen: 'wo.goal', patch: { workout: {} } },
            { label: T('bot.menuGuide'), action: 'go', screen: 'guide.muscle', patch: { guide: {} } },
            { label: T('bot.menuPlans'), action: 'plans' },
            { label: T('bot.menuFavorites'), action: 'go', screen: 'favorites' },
            { label: T('bot.menuAccount'), action: 'account' },
            { label: T('bot.menuLang'), action: 'language' }
          ];
        case 'calc.sex':
          return [
            { label: T('calc.sexMale'), action: 'calcSex', sex: 'male' },
            { label: T('calc.sexFemale'), action: 'calcSex', sex: 'female' }
          ];
        case 'calc.age':
        case 'calc.height':
        case 'calc.weight':
          return [];
        case 'calc.activity':
          return ACTIVITY_KEYS.map(function (key) {
            return { label: T(ACTIVITY_LABEL_KEYS[key]), action: 'calcActivity', key: key };
          });
        case 'calc.goal':
          return GOAL_KEYS.map(function (key) {
            return { label: T(GOAL_LABEL_KEYS[key]), action: 'calcGoal', key: key };
          });
        case 'calc.result':
          return [
            { label: T('calc.save'), action: 'saveCalories' },
            { label: T('calc.openPage'), action: 'run', name: 'openCalculator' },
            { label: T('calc.again'), action: 'calcAgain' }
          ];
        case 'calc.saved':
          return [
            { label: T('bot.menuPlans'), action: 'plans' },
            { label: T('calc.again'), action: 'calcAgain' }
          ];
        case 'calc.saveAuth':
        case 'accountAuth':
        case 'plansAuth':
          return [{ label: T('auth.login'), action: 'run', name: 'login' }];
        case 'calc.saveError':
          return [
            { label: T('calc.save'), action: 'saveCalories' },
            { label: T('calc.again'), action: 'calcAgain' }
          ];
        case 'wo.goal':
          return WO_GOALS.map(function (key) {
            return { label: T(WO_GOAL_KEYS[key]), action: 'woGoal', key: key };
          });
        case 'wo.muscle':
          return MUSCLES.map(function (key) {
            return { label: T(MUSCLE_KEYS[key]), action: 'woMuscle', key: key };
          });
        case 'wo.level':
          return LEVELS.map(function (key) {
            return { label: T(LEVEL_KEYS[key]), action: 'woLevel', key: key };
          });
        case 'wo.result':
        case 'wo.empty': {
          const wo = getWo(d);
          return [
            { label: T('wo.openLibrary'), action: 'run', name: 'filterExercises', payload: { group: wo.muscle } },
            { label: T('wo.openGenerator'), action: 'run', name: 'openWorkoutGenerator' },
            { label: T('wo.changeMuscle'), action: 'woChangeMuscle' },
            { label: T('wo.restart'), action: 'woRestart' }
          ];
        }
        case 'guide.muscle': {
          const res = callGuideAction('guideMuscles');
          const muscles = res && res.ok && Array.isArray(res.muscles) ? res.muscles : [];
          return muscles.map(function (m) {
            return { label: T(GUIDE_MUSCLE_KEYS[m.key]), action: 'guideOpen', muscle: m.key };
          }).filter(function (desc) { return desc.label; });
        }
        case 'guide.list': {
          const g = getGuide(d);
          const res = g.muscle ? callGuideAction('guideExercises', g.muscle) : null;
          const list = res && res.ok && Array.isArray(res.exercises) ? res.exercises : [];
          if (!list.length) return repliesFor('guide.muscle', {});
          const lang = currentLang();
          return list.map(function (ex) {
            const label = ex.name && (ex.name[lang] || ex.name.ar || ex.name.en);
            return { label: label || ex.id, action: 'guideShow', muscle: ex.muscle, id: ex.id };
          });
        }
        case 'guide.exercise': {
          if (!guideExerciseFor(d)) return repliesFor('guide.muscle', {});
          const g = getGuide(d);
          return [
            { label: T('guide.another'), action: 'guideAnother', muscle: g.muscle, id: g.exerciseId },
            { label: T('guide.back'), action: 'guideBack' },
            { label: T('guide.mainMenu'), action: 'guideHome' }
          ];
        }
        case 'favorites': {
          const sports = favoriteSports();
          if (!sports.length) {
            return [{ label: T('fav.openSports'), action: 'run', name: 'openSports' }];
          }
          const list = sports.slice(0, 10).map(function (sport) {
            return {
              label: (sport.icon ? sport.icon + ' ' : '') + sport.name,
              action: 'showSport', id: sport.id
            };
          });
          list.push({ label: T('fav.removeMenu'), action: 'go', screen: 'favorites.remove' });
          list.push({ label: T('fav.showInDirectory'), action: 'run', name: 'filterSports', payload: 'fav' });
          list.push({ label: T('fav.openSports'), action: 'run', name: 'openSports' });
          return list;
        }
        case 'favorites.remove': {
          const sports = favoriteSports();
          if (!sports.length) {
            return [{ label: T('fav.back'), action: 'go', screen: 'favorites' }];
          }
          const list = sports.slice(0, 10).map(function (sport) {
            return { label: '🗑️ ' + sport.name, action: 'favRemove', id: sport.id };
          });
          list.push({ label: T('fav.back'), action: 'go', screen: 'favorites' });
          return list;
        }
        case 'account':
          return [
            { label: T('nav.account'), action: 'run', name: 'openAccount' },
            { label: T('acc.plans'), action: 'plans' },
            { label: T('acc.calc'), action: 'go', screen: 'calc.sex', patch: { calc: {} } }
          ];
        case 'sport': {
          const sport = sportById(d.sportId);
          if (!sport) return [{ label: T('ask.browseSports'), action: 'run', name: 'openSports' }];
          const isFav = getFavorites().indexOf(sport.id) > -1;
          return [
            {
              label: T('sport.openDetails'), action: 'run', name: 'openPage',
              payload: { page: 'sports.html', hash: sport.id }
            },
            { label: isFav ? T('fav.remove') : T('fav.add'), action: 'toggleFav', id: sport.id }
          ];
        }
        case 'intent': {
          const intent = d.intent;
          if (intent === 'chooseSport') {
            return [
              { label: T('ask.openChooser'), action: 'run', name: 'openChooser' },
              { label: T('ask.browseSports'), action: 'run', name: 'openSports' }
            ];
          }
          if (intent === 'bestLoss') {
            return [
              { label: T('ask.showLossSports'), action: 'run', name: 'filterSports', payload: 'loss' },
              { label: T('ask.openChooser'), action: 'run', name: 'openChooser' }
            ];
          }
          if (intent === 'protein' || intent === 'calories') {
            return [
              { label: T('bot.menuCalc'), action: 'go', screen: 'calc.sex', patch: { calc: {} } },
              { label: T('ask.openCalcPage'), action: 'run', name: 'openCalculator' }
            ];
          }
          if (intent === 'meal') {
            return [
              { label: T('ask.openMealPlan'), action: 'run', name: 'openMealPlan' },
              { label: T('ask.openCalcPage'), action: 'run', name: 'openCalculator' }
            ];
          }
          if (intent === 'gym') {
            return [{ label: T('ask.openGyms'), action: 'run', name: 'openGyms' }];
          }
          return [
            { label: T('ask.openChooser'), action: 'run', name: 'openChooser' },
            { label: T('bot.menuCalc'), action: 'go', screen: 'calc.sex', patch: { calc: {} } },
            { label: T('bot.menuWorkouts'), action: 'go', screen: 'wo.goal', patch: { workout: {} } },
            { label: T('ask.browseSports'), action: 'run', name: 'openSports' }
          ];
        }
        default:
          return [];
      }
    }

    /* ---------- الانتقالات ---------- */
    function focusAfterRender() {
      if (!panel.classList.contains('open') || busy) return;
      const activeForm = msgsEl.querySelector('.chat-inline-form');
      if (activeForm) {
        const input = activeForm.querySelector('.chat-num-input');
        if (input) {
          try { input.focus(); } catch (e) {}
        }
        return;
      }
      const first = quickEl.querySelector('.chat-quick-btn');
      if (first) {
        try { first.focus({ preventScroll: true }); } catch (e) {
          try { first.focus(); } catch (e2) {}
        }
      }
    }

    function refreshControls() {
      renderControls();
    }

    function pushStep(userText) {
      state.stack.push(snapshot());
      if (userText) appendMessage('user', String(userText));
      else saveState();
    }

    function showScreen(screen, patch, textOverride) {
      retirePendingInputs();
      if (patch) {
        state.data = Object.assign({}, clone(state.data || {}), clone(patch));
      }
      state.screen = screen;
      const prompt = promptFor(screen, state.data) || {};
      const text = textOverride !== undefined ? textOverride : prompt.text;
      if (text || prompt.guide) appendMessage('bot', text, prompt.input, prompt.guide);
      saveState();
      renderControls();
      scrollBottom();
      focusAfterRender();
    }

    function transition(userText, screen, patch, textOverride) {
      pushStep(userText);
      showScreen(screen, patch, textOverride);
    }

    function goBack() {
      if (busy || !state.stack.length) return;
      retirePendingInputs();
      const prev = state.stack.pop();
      if (!prev || typeof prev !== 'object') {
        renderControls();
        return;
      }
      state.screen = typeof prev.screen === 'string' && prev.screen ? prev.screen : 'menu';
      state.data = prev.data && typeof prev.data === 'object' ? clone(prev.data) : {};
      const prompt = promptFor(state.screen, state.data);
      if (prompt && (prompt.text || prompt.guide)) appendMessage('bot', prompt.text, prompt.input, prompt.guide);
      saveState();
      renderControls();
      scrollBottom();
      focusAfterRender();
    }

    function goHome() {
      if (busy) return;
      retirePendingInputs();
      state.stack = [];
      state.data = {};
      const prompt = promptFor('menu', state.data);
      transitionlessMenu(prompt);
    }

    function transitionlessMenu(prompt) {
      retirePendingInputs();
      state.screen = 'menu';
      if (prompt && prompt.text) appendMessage('bot', prompt.text);
      saveState();
      renderControls();
      scrollBottom();
      focusAfterRender();
    }

    function switchLang() {
      const next = currentLang() === 'en' ? 'ar' : 'en';
      if (window.SSI18N && typeof window.SSI18N.setLang === 'function') {
        window.SSI18N.setLang(next);
        return;
      }
      try { localStorage.setItem('ss_lang', JSON.stringify(next)); } catch (e) {}
      try {
        const url = new URL(location.href);
        url.searchParams.set('lang', next);
        location.href = url.href;
      } catch (e) {
        location.reload();
      }
    }

    /* ---------- إجراءات غير متزامنة (حفظ / حساب / خطط) ---------- */
    function handleSaveCalories(label) {
      const calc = (state.data && state.data.calc) || null;
      const result = computeNutrition(calc);
      if (!result) return;
      pushStep(label);
      busy = true;
      refreshControls();
      const payload = {
        target: result.target, bmr: result.bmr, tdee: result.tdee,
        protein: result.protein, carbs: result.carbs, fat: result.fat,
        goal: result.goal, activity: result.activity, sex: result.sex,
        age: result.age, height: result.height, weight: result.weight
      };
      Promise.resolve(Actions.run('saveCalories', payload)).then(function (res) {
        busy = false;
        if (res && res.ok) {
          showScreen('calc.saved', { savedTarget: res.target || result.target });
          return;
        }
        if (res && res.needsAuth) {
          showScreen('calc.saveAuth', null);
          return;
        }
        const key = res && res.noService ? 'calc.noService' : 'calc.saveFailed';
        showScreen('calc.saveError', { saveErrorKey: key });
      }).catch(function () {
        busy = false;
        showScreen('calc.saveError', { saveErrorKey: 'calc.saveFailed' });
      });
    }

    function handlePlans(label) {
      pushStep(label);
      busy = true;
      refreshControls();
      const A = window.SSBotActions || {};
      const getter = typeof A.getCurrentUser === 'function'
        ? A.getCurrentUser.bind(A)
        : function () { return Promise.resolve(null); };
      Promise.resolve(getter()).then(function (user) {
        busy = false;
        if (!user) {
          showScreen('plansAuth', null);
          return;
        }
        refreshControls();
        Actions.run('openSaved');
      }).catch(function () {
        busy = false;
        showScreen('plansAuth', null);
      });
    }

    function handleAccount(label) {
      pushStep(label);
      busy = true;
      refreshControls();
      const A = window.SSBotActions || {};
      const getter = typeof A.getCurrentUser === 'function'
        ? A.getCurrentUser.bind(A)
        : function () { return Promise.resolve(null); };
      Promise.resolve(getter()).then(function (user) {
        if (!user) {
          busy = false;
          showScreen('accountAuth', null);
          return null;
        }
        const profileGetter = typeof A.getProfile === 'function'
          ? A.getProfile.bind(A)
          : function () { return Promise.resolve({ ok: true, profile: null }); };
        const buildName = function (prof) {
          const meta = (user && user.user_metadata) || {};
          let name = String(meta.full_name || meta.name || meta.display_name || '').trim();
          if (!name && prof && prof.full_name) name = String(prof.full_name).trim();
          if (!name) name = String(user.email || '').split('@')[0] || T('nav.account');
          return name;
        };
        return Promise.resolve(profileGetter()).then(function (res) {
          busy = false;
          const prof = res && res.ok ? (res.profile || null) : null;
          const acc = {
            name: buildName(prof),
            email: user.email || '',
            target: null,
            profileError: Boolean(res && !res.ok)
          };
          if (prof && prof.target_calories !== null && prof.target_calories !== undefined &&
              isFinite(Number(prof.target_calories))) {
            acc.target = Number(prof.target_calories);
          }
          showScreen('account', { account: acc });
        }, function () {
          busy = false;
          showScreen('account', {
            account: { name: buildName(null), email: user.email || '', target: null, profileError: true }
          });
        });
      }).catch(function () {
        busy = false;
        showScreen('accountAuth', null);
      });
    }

    function handleToggleFav(desc) {
      const id = desc && desc.id;
      const sport = sportById(id);
      if (!sport) return;
      pushStep(desc.label);
      const wasFav = getFavorites().indexOf(id) > -1;
      Actions.run(wasFav ? 'removeFavorite' : 'addFavorite', id);
      const msg = wasFav
        ? T('fav.removed', { name: sport.name })
        : T('fav.added', { name: sport.name });
      showScreen('sport', null, msg);
    }

    function handleFavRemove(desc) {
      const id = desc && desc.id;
      const sport = sportById(id);
      pushStep(desc.label);
      Actions.run('removeFavorite', id);
      const prompt = promptFor('favorites', state.data) || {};
      const msg = (sport ? T('fav.removed', { name: sport.name }) + '\n\n' : '') + (prompt.text || '');
      showScreen('favorites', null, msg.trim());
    }

    function onQuickClick(desc) {
      if (!desc || busy) return;
      const action = desc.action;
      if (action === 'go') {
        transition(desc.label, desc.screen, desc.patch || null);
        return;
      }
      if (action === 'calcSex') {
        transition(desc.label, 'calc.age', { calc: { sex: desc.sex } });
        return;
      }
      if (action === 'calcActivity') {
        const calc = Object.assign({}, (state.data && state.data.calc) || {}, { activity: desc.key });
        transition(desc.label, 'calc.goal', { calc: calc });
        return;
      }
      if (action === 'calcGoal') {
        const calc = Object.assign({}, (state.data && state.data.calc) || {}, { goal: desc.key });
        transition(desc.label, 'calc.result', { calc: calc });
        return;
      }
      if (action === 'calcAgain') {
        transition(desc.label, 'calc.sex', { calc: {}, savedTarget: null });
        return;
      }
      if (action === 'saveCalories') {
        handleSaveCalories(desc.label);
        return;
      }
      if (action === 'plans') {
        handlePlans(desc.label);
        return;
      }
      if (action === 'account') {
        handleAccount(desc.label);
        return;
      }
      if (action === 'language') {
        switchLang();
        return;
      }
      if (action === 'run') {
        Actions.run(desc.name, desc.payload);
        return;
      }
      if (action === 'woGoal') {
        const wo = Object.assign({}, (state.data && state.data.workout) || {}, { goal: desc.key });
        transition(desc.label, 'wo.muscle', { workout: wo });
        return;
      }
      if (action === 'woMuscle') {
        const wo = Object.assign({}, (state.data && state.data.workout) || {}, { muscle: desc.key });
        transition(desc.label, 'wo.level', { workout: wo });
        return;
      }
      if (action === 'woLevel') {
        const wo = Object.assign({}, (state.data && state.data.workout) || {}, { level: desc.key });
        const screen = matchExercises(getWo({ workout: wo })).length ? 'wo.result' : 'wo.empty';
        transition(desc.label, screen, { workout: wo });
        return;
      }
      if (action === 'woChangeMuscle') {
        const wo = clone((state.data && state.data.workout) || {});
        delete wo.muscle;
        delete wo.level;
        transition(desc.label, 'wo.muscle', { workout: wo });
        return;
      }
      if (action === 'woRestart') {
        transition(desc.label, 'wo.goal', { workout: {} });
        return;
      }
      if (action === 'guideOpen') {
        if (!GUIDE_MUSCLE_KEYS[desc.muscle]) return;
        const res = callGuideAction('guideExercises', desc.muscle);
        if (!res || !res.ok) return;
        transition(desc.label, 'guide.list', { guide: { muscle: desc.muscle, exerciseId: null } });
        return;
      }
      if (action === 'guideShow') {
        const g = getGuide(state.data);
        if (!g.muscle || !desc.id) return;
        const res = callGuideAction('guideExercise', { muscle: g.muscle, id: desc.id });
        if (!res || !res.ok || !res.exercise || res.exercise.muscle !== g.muscle) return;
        transition(desc.label, 'guide.exercise', { guide: { muscle: g.muscle, exerciseId: res.exercise.id } });
        return;
      }
      if (action === 'guideAnother') {
        const g = getGuide(state.data);
        if (!g.muscle || !g.exerciseId) return;
        const res = callGuideAction('guideNextExercise', { muscle: g.muscle, id: g.exerciseId });
        if (!res || !res.ok || !res.exercise || res.exercise.muscle !== g.muscle) return;
        /* تمرين تاني = تنقّل جانبي في نفس القائمة من غير ما يزوّد خطوات الرجوع */
        appendMessage('user', desc.label);
        showScreen('guide.exercise', { guide: { muscle: g.muscle, exerciseId: res.exercise.id } });
        return;
      }
      if (action === 'guideBack') {
        const g = getGuide(state.data);
        if (state.stack.length) {
          goBack();
          return;
        }
        if (g.muscle) showScreen('guide.list', { guide: { muscle: g.muscle, exerciseId: null } });
        return;
      }
      if (action === 'guideHome') {
        goHome();
        return;
      }
      if (action === 'showSport') {
        transition(desc.label, 'sport', { sportId: desc.id });
        return;
      }
      if (action === 'toggleFav') {
        handleToggleFav(desc);
        return;
      }
      if (action === 'favRemove') {
        handleFavRemove(desc);
        return;
      }
      const prompt = promptFor('menu', {});
      showScreen('menu', {}, prompt.text);
    }

    /* ---------- استقبال طلبات data-ask ---------- */
    function handleAsk(rawText) {
      const text = String(rawText == null ? '' : rawText).trim();
      if (!text) return;
      const result = classifyAsk(text, getSports());
      pushStep(text);
      if (result.intent === 'workout') {
        showScreen('wo.goal', { workout: {} });
        return;
      }
      if (result.intent === 'sport') {
        showScreen('sport', { sportId: result.sportId });
        return;
      }
      showScreen('intent', { intent: result.intent, sportId: result.sportId || null });
    }

    function openFromAsk(raw, trigger) {
      const text = String(raw || (trigger && trigger.textContent) || '').trim();
      if (!panel.classList.contains('open')) {
        openPanel(false);
      } else {
        ensureStarted();
        renderControls();
      }
      if (text) handleAsk(text);
    }

    document.addEventListener('click', function (e) {
      const trigger = e.target && e.target.closest ? e.target.closest('[data-ask]') : null;
      if (!trigger) return;
      e.preventDefault();
      openFromAsk(trigger.getAttribute('data-ask') || trigger.textContent || '', trigger);
    });

    window.SSChatbot = {
      open: function () { openPanel(false); },
      close: closePanel,
      reset: resetChat,
      ask: function (text) { openFromAsk(text, null); },
      getState: function () { return clone(state); }
    };

    /* ---------- استعادة الحالة من الجلسة ---------- */
    function normalizeLoaded(parsed) {
      const fresh = freshState();
      fresh.history = Array.isArray(parsed.history)
        ? parsed.history.filter(function (entry) { return entry && (entry.role === 'user' || entry.role === 'bot'); })
        : [];
      fresh.history.forEach(function (entry) {
        if (!entry.guide) return;
        const safeGuide = entry.role === 'bot' ? getGuide({ guide: entry.guide }) : { muscle: null, exerciseId: null };
        if (safeGuide.muscle && safeGuide.exerciseId) entry.guide = safeGuide;
        else delete entry.guide;
      });
      if (fresh.history.length > MAX_HISTORY) fresh.history = fresh.history.slice(fresh.history.length - MAX_HISTORY);
      /* لو فيه أكثر من حقل إدخال غير منتهي من جلسة قديمة، نسيب الأحدث بس ونقفل الباقي */
      let lastPending = -1;
      fresh.history.forEach(function (entry, idx) {
        if (entry.role === 'bot' && entry.input && typeof entry.input === 'object' && !entry.input.done) lastPending = idx;
      });
      fresh.history.forEach(function (entry, idx) {
        if (idx !== lastPending && entry.role === 'bot' && entry.input && typeof entry.input === 'object' && !entry.input.done) {
          entry.input.done = true;
        }
      });
      fresh.started = parsed.started === true || fresh.history.length > 0;
      fresh.screen = typeof parsed.screen === 'string' && parsed.screen ? parsed.screen : 'menu';
      fresh.data = parsed.data && typeof parsed.data === 'object' ? parsed.data : {};
      fresh.stack = Array.isArray(parsed.stack) ? parsed.stack : [];
      fresh.lang = currentLang();
      return fresh;
    }

    function bootstrap() {
      let parsed = null;
      let hadStored = false;
      try {
        const raw = sessionStorage.getItem(STATE_KEY);
        if (raw) {
          hadStored = true;
          parsed = JSON.parse(raw);
        }
      } catch (e) { parsed = null; }

      if (parsed && typeof parsed === 'object' && parsed.lang === currentLang()) {
        state = normalizeLoaded(parsed);
      } else {
        state = freshState();
        if (hadStored) {
          try { sessionStorage.removeItem(STATE_KEY); } catch (e) {}
        }
      }

      const wasOpen = getOpenFlag();
      const hasHistory = state.started && state.history.length > 0;

      if (hasHistory) {
        renderHistory();
        renderControls();
      } else if (state.started) {
        state = freshState();
        try { sessionStorage.removeItem(STATE_KEY); } catch (e) {}
        renderControls();
      }

      if (wasOpen) {
        openPanel(true);
      } else {
        renderControls();
      }
    }

    bootstrap();
  }

  window.SSBotCalc = { compute: computeNutrition, classifyAsk: classifyAsk };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
