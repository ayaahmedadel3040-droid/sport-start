/* =========================================================
   Sport Start — الوظائف المشتركة
   ========================================================= */

const SS = (() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const I18N = window.SSI18N;
  const t = (s) => (I18N ? I18N.t(s) : s);
  const isEn = () => (I18N ? I18N.isEn : false);

  /* ---------- تخزين محلي آمن ---------- */
  const store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem('ss_' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('ss_' + key, JSON.stringify(value)); } catch (e) {}
    },
    remove(key) {
      try { localStorage.removeItem('ss_' + key); } catch (e) {}
    }
  };

  /* ---------- أدوات عامة ---------- */
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toast(message, icon = '✅') {
    let wrap = $('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span>' + icon + '</span><span>' + esc(message) + '</span>';
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .3s, transform .3s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => el.remove(), 320);
    }, 2800);
  }

  /* ---------- نوافذ منبثقة ---------- */
  function setupModal(modal) {
    if (!modal) return { open() {}, close() {} };
    let lastFocus = null;
    const close = () => {
      modal.classList.remove('open');
      document.body.classList.remove('no-scroll');
      if (lastFocus) lastFocus.focus();
    };
    const open = () => {
      lastFocus = document.activeElement;
      modal.classList.add('open');
      document.body.classList.add('no-scroll');
      const btn = $('.modal-close', modal);
      if (btn) setTimeout(() => btn.focus(), 60);
    };
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-modal]')) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });
    return { open, close, el: modal };
  }

  /* ---------- حسابات رياضية ---------- */
  function bmr({ sex, weight, height, age }) {
    const base = 10 * weight + 6.25 * height - 5 * age;
    return Math.round(base + (sex === 'male' ? 5 : -161));
  }

  const activity = {
    sedentary: { factor: 1.2, label: 'قليل الحركة (شغل مكتبي)' },
    light: { factor: 1.375, label: 'نشاط خفيف (رياضة 1-3 أيام)' },
    moderate: { factor: 1.55, label: 'نشاط متوسط (3-5 أيام)' },
    active: { factor: 1.725, label: 'نشاط عالي (6-7 أيام)' },
    athlete: { factor: 1.9, label: 'نشاط شديد / عمل بدني' }
  };

  function tdee(bmrValue, key) {
    return Math.round(bmrValue * (activity[key] ? activity[key].factor : 1.375));
  }

  function bmi(weight, height) {
    if (!weight || !height) return 0;
    return +(weight / Math.pow(height / 100, 2)).toFixed(1);
  }

  function bmiCategory(value) {
    if (value < 18.5) return { label: t('نقص في الوزن'), cls: 'low', color: '#38bdf8' };
    if (value < 25) return { label: t('وزن طبيعي'), cls: 'ok', color: '#58e08b' };
    if (value < 30) return { label: t('زيادة في الوزن'), cls: 'over', color: '#ffd166' };
    return { label: t('سمنة'), cls: 'obese', color: '#ff7a7a' };
  }

  function macros(target, weight, goal) {
    const protein = Math.round(weight * (goal === 'muscle' || goal === 'gain' ? 2.0 : 1.8));
    const fat = Math.round((target * 0.27) / 9);
    const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
    return { protein, fat, carbs };
  }

  function idealWeight(height) {
    if (!height) return { min: 0, max: 0 };
    const m = Math.pow(height / 100, 2);
    return { min: Math.round(18.5 * m), max: Math.round(24.9 * m) };
  }

  function sportCalories(met, weight, minutes = 30) {
    return Math.round((met * weight * (minutes / 60)) / 5) * 5;
  }

  function sportById(id) {
    return (window.SPORT_DATA ? window.SPORT_DATA.SPORTS : []).find((s) => s.id === id);
  }

  function stars(n) {
    return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
  }

  /* ---------- تهيئة العناصر المشتركة ---------- */
  function initShell() {
    /* الوضع الليلي / النهاري */
    const root = document.documentElement;
    const themeBtn = $('#themeToggle');
    const paintTheme = () => {
      const theme = root.dataset.theme === 'light' ? 'light' : 'dark';
      if (themeBtn) {
        themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
        themeBtn.setAttribute('aria-label', theme === 'light' ? t('تفعيل الوضع الليلي') : t('تفعيل الوضع النهاري'));
      }
    };
    paintTheme();
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        store.set('theme', root.dataset.theme);
        paintTheme();
      });
    }

    /* قائمة الموبايل */
    const burger = $('#burger');
    const nav = $('#mainNav');
    if (nav) {
      /* تفعيل رابط الصفحة الحالية في الهيدر المشترك */
      const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      nav.querySelectorAll('a[href]').forEach((a) => {
        const href = (a.getAttribute('href') || '').split(/[?#]/)[0].toLowerCase();
        const active = href === currentFile;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    }
    if (burger && nav) {
      burger.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(isOpen));
      });
      nav.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') nav.classList.remove('open');
      });
      document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && !burger.contains(e.target)) nav.classList.remove('open');
      });
    }

    /* سنة الفوتر */
    $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

    /* ظهور تدريجي */
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('in'));
    }
  }

  /* ---------- المفضلة ---------- */
  function getFavorites() { return store.get('favorites', []); }
  function toggleFavorite(id) {
    const list = getFavorites();
    const idx = list.indexOf(id);
    if (idx > -1) list.splice(idx, 1); else list.push(id);
    store.set('favorites', list);
    return list.includes(id);
  }

  return {
    $, $$, store, clamp, fmt, esc, toast, t, isEn,
    setupModal, bmr, tdee, activity, bmi, bmiCategory, macros, idealWeight,
    sportCalories, sportById, stars, initShell, getFavorites, toggleFavorite
  };
})();

document.addEventListener('DOMContentLoaded', () => SS.initShell());
