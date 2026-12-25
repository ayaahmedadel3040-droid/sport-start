/* =========================================================
   Sport Start — Bot actions (action → function map)
   كل الأوامر القابلة للتنفيذ من الشات بوت أو أي زر في الموقع.
   لإضافة أمر جديد: SSBotActions.register('اسم_الأمر', function (payload) { ... })
   ========================================================= */
(function () {
  'use strict';

  const PAGES = ['index.html', 'sports.html', 'chooser.html', 'nutrition.html', 'workouts.html', 'gyms.html', 'saved.html'];
  const SPORT_FILTERS = ['all', 'team', 'solo', 'indoor', 'outdoor', 'loss', 'muscle', 'beginner', 'fav'];
  const EX_GROUPS = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio', 'fullbody'];
  const EX_EQUIP = ['gym', 'home', 'body', 'none'];
  const GUIDE_MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'abs'];

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('ss_' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('ss_' + key, JSON.stringify(value)); } catch (e) {}
    }
  };

  function isEn() {
    try {
      if (window.SSI18N && typeof window.SSI18N.isEn === 'boolean') return window.SSI18N.isEn;
    } catch (e) {}
    try {
      const saved = JSON.parse(localStorage.getItem('ss_lang'));
      if (saved === 'en') return true;
      if (saved === 'ar') return false;
    } catch (e) {}
    return document.documentElement.lang === 'en';
  }

  /* ---------- التحقق من المسارات النسبية داخل نفس الموقع ---------- */
  function safeRelative(raw, allowLogin) {
    if (!raw || typeof raw !== 'string') return null;
    const value = raw.trim();
    if (!value || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) || value.indexOf('//') === 0 || value.indexOf('\\') > -1) return null;
    try {
      const base = new URL('./', location.href);
      const url = new URL(value, base);
      if (url.origin !== base.origin) return null;
      if (url.pathname.indexOf(base.pathname) !== 0) return null;
      const rel = url.pathname.slice(base.pathname.length);
      const allowed = allowLogin ? PAGES.concat('login.html') : PAGES;
      if (allowed.indexOf(rel) === -1) return null;
      return rel + url.search + url.hash;
    } catch (e) { return null; }
  }

  function currentRelative() {
    try {
      const file = location.pathname.split('/').pop() || 'index.html';
      return file + location.search + location.hash;
    } catch (e) { return 'index.html'; }
  }

  function loginUrl(next) {
    const target = next === undefined ? currentRelative() : next;
    const clean = safeRelative(target, false);
    if (!clean || clean.indexOf('login.html') === 0) return './login.html';
    return './login.html?next=' + encodeURIComponent(clean);
  }

  function buildUrl(page, opts) {
    const cleanPage = PAGES.indexOf(page) > -1 ? page : 'index.html';
    const url = new URL('./' + cleanPage, location.href);
    if (opts && opts.query && typeof opts.query === 'object') {
      Object.keys(opts.query).forEach((key) => {
        const val = opts.query[key];
        if (val !== undefined && val !== null && val !== '') url.searchParams.set(key, String(val));
      });
    }
    if (opts && opts.hash) url.hash = String(opts.hash).replace(/^#/, '');
    return './' + cleanPage + url.search + url.hash;
  }

  function navigate(page, opts) {
    const rel = buildUrl(page, opts);
    location.href = rel;
    return { ok: true, navigate: rel };
  }

  function goLogin(next) {
    const rel = loginUrl(next);
    location.href = rel;
    return { ok: true, navigate: rel };
  }

  /* ---------- حالة المصادقة المشتركة (للنافبار والبوت) ---------- */
  let currentUser = null;
  let authReady = false;
  let authKey = null;
  const authListeners = [];
  let resolveAuth;
  const authPromise = new Promise((resolve) => { resolveAuth = resolve; });

  function userKey(user) {
    if (!user) return 'anon';
    let meta = '';
    try { meta = JSON.stringify(user.user_metadata || {}); } catch (e) {}
    return [user.id || '', user.email || '', meta].join('|');
  }

  function emitAuth(user) {
    const nextUser = user || null;
    const key = userKey(nextUser);
    const wasReady = authReady;
    currentUser = nextUser;
    if (!authReady) {
      authReady = true;
      resolveAuth(currentUser);
    }
    if (wasReady && key === authKey) return;
    authKey = key;
    authListeners.slice().forEach((cb) => {
      try { cb(currentUser); } catch (e) {}
    });
  }

  (function initAuth() {
    const sb = window.ssDb;
    if (!sb || !sb.auth) {
      emitAuth(null);
      return;
    }
    try {
      sb.auth.onAuthStateChange((event, session) => {
        emitAuth(session && session.user ? session.user : null);
      });
      Promise.resolve(sb.auth.getSession()).then((res) => {
        if (!authReady) {
          const session = res && res.data && res.data.session;
          emitAuth(session && session.user ? session.user : null);
        }
      }).catch(() => {
        if (!authReady) emitAuth(null);
      });
      setTimeout(() => { if (!authReady) emitAuth(currentUser); }, 4000);
    } catch (e) {
      emitAuth(null);
    }
  })();

  function getCurrentUser() {
    return authPromise.then(() => currentUser);
  }

  function onAuthChange(cb) {
    if (typeof cb !== 'function') return function () {};
    authListeners.push(cb);
    if (authReady) {
      setTimeout(() => {
        try { cb(currentUser); } catch (e) {}
      }, 0);
    }
    return function unsubscribe() {
      const idx = authListeners.indexOf(cb);
      if (idx > -1) authListeners.splice(idx, 1);
    };
  }

  /* ---------- المفضلة ---------- */
  function findSport(id) {
    const list = (window.SPORT_DATA && window.SPORT_DATA.SPORTS) || [];
    return list.find((s) => s.id === id) || null;
  }

  function getFavs() {
    if (window.SS && typeof window.SS.getFavorites === 'function') return window.SS.getFavorites();
    const list = store.get('favorites', []);
    return Array.isArray(list) ? list : [];
  }

  function setFavs(list) {
    if (window.SS && window.SS.store && typeof window.SS.store.set === 'function') {
      window.SS.store.set('favorites', list);
    } else {
      store.set('favorites', list);
    }
  }

  function setFavorite(id, wanted) {
    const sport = findSport(id);
    if (!sport) return { ok: false, error: 'sport_not_found' };
    const list = getFavs().slice();
    const idx = list.indexOf(id);
    let favorite = false;
    if (wanted) {
      if (idx === -1) list.push(id);
      favorite = true;
    } else {
      if (idx > -1) list.splice(idx, 1);
      favorite = false;
    }
    setFavs(list);
    try { window.dispatchEvent(new CustomEvent('ss:favorites-changed', { detail: { id: id, favorite: favorite } })); } catch (e) {}
    return { ok: true, favorite: favorite, id: id, name: sport.name };
  }

  /* ---------- حفظ السعرات في جدول profiles ---------- */
  async function saveCalories(payload) {
    const user = await getCurrentUser();
    if (!user) return { ok: false, needsAuth: true };
    const sb = window.ssDb;
    if (!sb) return { ok: false, noService: true };
    const p = payload || {};
    const target = Number(p.target);
    if (!isFinite(target) || target < 500 || target > 10000) return { ok: false, invalid: true };

    const row = {
      id: user.id,
      target_calories: Math.round(target),
      updated_at: new Date().toISOString()
    };
    const numMap = { bmr: 'bmr', tdee: 'tdee', protein: 'protein_g', carbs: 'carbs_g', fat: 'fat_g', age: 'age', height: 'height_cm', weight: 'weight_kg' };
    Object.keys(numMap).forEach((key) => {
      if (p[key] !== undefined && p[key] !== null && isFinite(Number(p[key]))) row[numMap[key]] = Math.round(Number(p[key]) * 10) / 10;
    });
    ['sex', 'activity', 'goal'].forEach((key) => {
      if (typeof p[key] === 'string' && p[key]) row[key] = p[key].slice(0, 24);
    });

    try {
      const { error } = await sb.from('profiles').upsert(row, { onConflict: 'id' });
      if (error) return { ok: false, error: error.message || 'save_failed' };
      try { window.dispatchEvent(new CustomEvent('ss:profile-updated', { detail: { target: row.target_calories } })); } catch (e) {}
      return { ok: true, target: row.target_calories };
    } catch (e) {
      return { ok: false, error: 'network' };
    }
  }

  async function getProfile() {
    const user = await getCurrentUser();
    if (!user) return { ok: false, needsAuth: true };
    const sb = window.ssDb;
    if (!sb) return { ok: false, noService: true };
    try {
      const { data, error } = await sb.from('profiles')
        .select('full_name,target_calories')
        .eq('id', user.id)
        .maybeSingle();
      if (error) return { ok: false, error: error.message || 'profile_failed' };
      return { ok: true, profile: data || null };
    } catch (e) {
      return { ok: false, error: 'network' };
    }
  }

  /* ---------- دليل التمارين (Exercise Guide) ---------- */
  function guideList() {
    const data = window.SS_EXERCISE_GUIDE;
    return data && Array.isArray(data.EXERCISES) ? data.EXERCISES : [];
  }

  function guideName(value) {
    const out = { ar: '', en: '' };
    if (!value || typeof value !== 'object') return out;
    ['ar', 'en'].forEach(function (lang) {
      if (typeof value[lang] === 'string') out[lang] = value[lang].trim();
    });
    return out;
  }

  function guideTips(value) {
    const out = { ar: [], en: [] };
    if (!value || typeof value !== 'object') return out;
    ['ar', 'en'].forEach(function (lang) {
      if (!Array.isArray(value[lang])) return;
      out[lang] = value[lang]
        .filter(function (tip) { return typeof tip === 'string' && tip.trim(); })
        .map(function (tip) { return tip.trim(); });
    });
    return out;
  }

  /* التحقق من ميديا التمرين: مسار نسبي داخل ./media/exercises فقط أو يوتيوب privacy-friendly */
  function safeGuideMedia(media) {
    if (!media || typeof media !== 'object') return null;
    const type = typeof media.type === 'string' ? media.type.trim().toLowerCase() : '';
    const src = typeof media.src === 'string' ? media.src.trim() : '';
    if (!src) return null;
    if (type === 'youtube') {
      if (/^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}(?:[?&][A-Za-z0-9_=%&.-]*)?$/.test(src)) {
        return { type: 'youtube', src: src };
      }
      return null;
    }
    if (type !== 'image' && type !== 'video') return null;
    if (!/^\.\/media\/exercises\/[a-z0-9-]+\/[a-z0-9-]+\.(?:jpe?g|png|webp|gif|mp4|webm|ogg)$/i.test(src)) return null;
    const allowedExt = type === 'image' ? /\.(?:jpe?g|png|webp|gif)$/i : /\.(?:mp4|webm|ogg)$/i;
    if (!allowedExt.test(src)) return null;
    return { type: type, src: src };
  }

  function sanitizeGuideExercise(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    const muscle = typeof raw.muscle === 'string' ? raw.muscle.trim() : '';
    if (!/^[a-z0-9-]{1,60}$/.test(id) || GUIDE_MUSCLES.indexOf(muscle) === -1) return null;
    const name = guideName(raw.name);
    if (!name.ar || !name.en) return null;
    const level = Number(raw.level);
    let media = safeGuideMedia(raw.media);
    if (media && media.type !== 'youtube') {
      const expected = './media/exercises/' + muscle + '/' + id + '.';
      if (media.src.indexOf(expected) !== 0) media = null;
    }
    return {
      id: id,
      muscle: muscle,
      name: name,
      media: media,
      tips: guideTips(raw.tips),
      equipment: EX_EQUIP.indexOf(raw.equipment) > -1 ? raw.equipment : 'none',
      level: level === 1 || level === 2 || level === 3 ? level : 1
    };
  }

  function guideMusclesList() {
    const items = guideList().map(sanitizeGuideExercise).filter(Boolean);
    return GUIDE_MUSCLES.map(function (key) {
      return { key: key, count: items.filter(function (ex) { return ex.muscle === key; }).length };
    }).filter(function (item) { return item.count > 0; });
  }

  function guideExercisesList(muscle) {
    if (GUIDE_MUSCLES.indexOf(muscle) === -1) return [];
    return guideList().map(sanitizeGuideExercise).filter(function (ex) {
      return ex && ex.muscle === muscle;
    });
  }

  function guideLocate(payload) {
    const p = typeof payload === 'string' ? { id: payload } : (payload || {});
    const id = typeof p.id === 'string' ? p.id.trim() : '';
    const muscle = typeof p.muscle === 'string' ? p.muscle.trim() : '';
    if (!id) return null;
    const keys = muscle ? [muscle] : GUIDE_MUSCLES;
    for (let k = 0; k < keys.length; k += 1) {
      const list = guideExercisesList(keys[k]);
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].id === id) return { exercise: list[i], index: i, total: list.length, list: list };
      }
    }
    return null;
  }

  /* ---------- خريطة الأوامر ---------- */
  const actions = {
    openPage(payload) {
      const opts = typeof payload === 'string' ? { page: payload } : (payload || {});
      if (PAGES.indexOf(opts.page) === -1) return { ok: false, error: 'invalid_page' };
      return navigate(opts.page, opts);
    },
    openHome() { return navigate('index.html'); },
    openSports() { return navigate('sports.html'); },
    openChooser() { return navigate('chooser.html'); },
    openGyms() { return navigate('gyms.html'); },
    openSaved() { return navigate('saved.html'); },
    openCalculator() { return navigate('nutrition.html', { hash: 'calculator' }); },
    openMealPlan() { return navigate('nutrition.html', { hash: 'mealplan' }); },
    openWorkoutGenerator() { return navigate('workouts.html', { hash: 'generator' }); },
    openWorkoutLibrary() { return navigate('workouts.html', { hash: 'library' }); },

    filterSports(filter) {
      const value = SPORT_FILTERS.indexOf(filter) > -1 ? filter : 'all';
      return navigate('sports.html', { query: { filter: value } });
    },

    filterExercises(payload) {
      const opts = typeof payload === 'string' ? { group: payload } : (payload || {});
      const query = {};
      if (EX_GROUPS.indexOf(opts.group) > -1) query.group = opts.group;
      if (EX_EQUIP.indexOf(opts.equip) > -1) query.equip = opts.equip;
      return navigate('workouts.html', { query: query, hash: 'library' });
    },

    /* دليل التمارين: أوامر قراءة البيانات مع تنقية الميديا */
    guideMuscles() {
      return { ok: true, muscles: guideMusclesList() };
    },
    guideExercises(muscle) {
      const key = typeof muscle === 'string' ? muscle.trim() : '';
      if (GUIDE_MUSCLES.indexOf(key) === -1) return { ok: false, error: 'invalid_muscle', exercises: [] };
      const list = guideExercisesList(key);
      if (!list.length) return { ok: false, error: 'empty_muscle', exercises: [] };
      return { ok: true, muscle: key, exercises: list };
    },
    guideExercise(payload) {
      const found = guideLocate(payload);
      if (!found) return { ok: false, error: 'not_found' };
      return { ok: true, exercise: found.exercise, index: found.index, total: found.total };
    },
    guideNextExercise(payload) {
      const found = guideLocate(payload);
      if (!found || !found.total) return { ok: false, error: 'not_found' };
      const nextIndex = (found.index + 1) % found.total;
      return { ok: true, exercise: found.list[nextIndex], index: nextIndex, total: found.total };
    },

    addFavorite(id) { return setFavorite(id, true); },
    removeFavorite(id) { return setFavorite(id, false); },
    toggleFavorite(id) {
      const sport = findSport(id);
      if (!sport) return { ok: false, error: 'sport_not_found' };
      return setFavorite(id, getFavs().indexOf(id) === -1);
    },

    saveCalories,
    getProfile,

    openAccount() {
      if (window.SSNAVBAR && typeof window.SSNAVBAR.openAccount === 'function') {
        window.SSNAVBAR.openAccount();
        return { ok: true };
      }
      return { ok: false, error: 'no_navbar' };
    },

    login(payload) {
      const next = typeof payload === 'string' ? payload : (payload && payload.next);
      return goLogin(next);
    },

    async logout() {
      const sb = window.ssDb;
      if (sb && sb.auth && typeof sb.auth.signOut === 'function') {
        try { await sb.auth.signOut(); } catch (e) {}
      }
      location.href = './login.html' + (isEn() ? '?lang=en' : '');
      return { ok: true };
    }
  };

  function register(name, fn) {
    if (typeof name === 'string' && name && typeof fn === 'function') actions[name] = fn;
  }

  function run(name, payload) {
    const fn = actions[name];
    if (typeof fn !== 'function') return Promise.resolve({ ok: false, error: 'unknown_action' });
    try {
      return Promise.resolve(fn(payload));
    } catch (e) {
      return Promise.resolve({ ok: false, error: String((e && e.message) || e) });
    }
  }

  window.SSBotActions = {
    actions,
    run,
    register,
    getCurrentUser,
    onAuthChange,
    getProfile,
    safeRelative,
    currentRelative,
    loginUrl,
    navigate,
    isEn,
    safeGuideMedia
  };
})();
