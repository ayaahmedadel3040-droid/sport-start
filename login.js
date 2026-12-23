/* Sport Start — منطق صفحة تسجيل الدخول */
(function () {
  'use strict';

  const ssDb = window.ssDb;

  const T = {
    ar: {
      pageTitle: 'تسجيل الدخول',
      brandTagline: 'ابدأ رحلتك الرياضية',
      tabsAria: 'اختيار نوع الحساب',
      loginTab: 'تسجيل الدخول',
      signupTab: 'إنشاء حساب',
      email: 'الإيميل',
      emailPlaceholder: 'name@example.com',
      password: 'الباسورد',
      passwordPlaceholder: '••••••••',
      forgot: 'نسيت الباسورد؟',
      name: 'الاسم',
      namePlaceholder: 'اكتب اسمك الكامل',
      confirmPassword: 'تأكيد الباسورد',
      confirmPlaceholder: 'أعد كتابة الباسورد',
      newPassword: 'الباسورد الجديد',
      newPasswordConfirm: 'تأكيد الباسورد الجديد',
      newPasswordPlaceholder: 'اكتب باسورد جديد',
      recoveryTitle: 'تعيين باسورد جديد',
      recoveryHint: 'اكتب باسورد جديد لحسابك لإكمال استعادة الحساب.',
      loginSubmit: 'تسجيل الدخول',
      signupSubmit: 'إنشاء الحساب',
      recoverySubmit: 'حفظ الباسورد الجديد',
      loading: 'جاري التنفيذ...',
      langToggle: 'English',
      langAria: 'التبديل إلى اللغة الإنجليزية',
      showPassword: 'إظهار الباسورد',
      hidePassword: 'إخفاء الباسورد',
      strength: 'قوة الباسورد',
      strengthWeak: 'ضعيف',
      strengthFair: 'متوسط',
      strengthGood: 'جيد',
      strengthStrong: 'قوي',
      backHome: 'الرجوع للصفحة الرئيسية',
      errEmailRequired: 'اكتب الإيميل الأول.',
      errEmailInvalid: 'اكتب إيميل صحيح.',
      errPasswordRequired: 'اكتب الباسورد.',
      errNameRequired: 'اكتب اسمك.',
      errNameShort: 'الاسم لازم يكون حرفين على الأقل.',
      errPasswordShort: 'الباسورد لازم يكون 6 حروف على الأقل.',
      errPasswordWeak: 'الباسورد لازم يحتوي على حروف وأرقام.',
      errPasswordMatch: 'الباسورد وتأكيده مش متطابقين.',
      noService: 'خدمة الحساب مش متاحة دلوقتي، جرب تاني.',
      badCreds: 'الإيميل أو الباسورد غير صحيح.',
      notConfirmed: 'لازم تأكد الإيميل الأول من الرسالة اللي وصلتك.',
      tooMany: 'محاولات كتير، جرب تاني بعد شوية.',
      genericError: 'حصل خطأ، جرب تاني.',
      signedUp: 'تم إنشاء الحساب. اتأكد من إيميلك وبعدين سجّل دخول.',
      signedUpGeneric: 'لو الإيميل ده جديد، هيوصلك رابط تأكيد على الإيميل.',
      resetSent: 'تم إرسال رابط استعادة الباسورد على الإيميل.',
      passSaved: 'تم تغيير الباسورد ✅'
    },
    en: {
      pageTitle: 'Sign in',
      brandTagline: 'Start your fitness journey',
      tabsAria: 'Choose account action',
      loginTab: 'Sign in',
      signupTab: 'Create account',
      email: 'Email',
      emailPlaceholder: 'name@example.com',
      password: 'Password',
      passwordPlaceholder: '••••••••',
      forgot: 'Forgot password?',
      name: 'Name',
      namePlaceholder: 'Enter your full name',
      confirmPassword: 'Confirm password',
      confirmPlaceholder: 'Re-enter your password',
      newPassword: 'New password',
      newPasswordConfirm: 'Confirm new password',
      newPasswordPlaceholder: 'Enter a new password',
      recoveryTitle: 'Set a new password',
      recoveryHint: 'Enter a new password for your account to finish recovery.',
      loginSubmit: 'Sign in',
      signupSubmit: 'Create account',
      recoverySubmit: 'Save new password',
      loading: 'Working...',
      langToggle: 'عربي',
      langAria: 'Switch to Arabic',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      strength: 'Password strength',
      strengthWeak: 'Weak',
      strengthFair: 'Fair',
      strengthGood: 'Good',
      strengthStrong: 'Strong',
      backHome: 'Back to home',
      errEmailRequired: 'Enter your email first.',
      errEmailInvalid: 'Enter a valid email address.',
      errPasswordRequired: 'Enter your password.',
      errNameRequired: 'Enter your name.',
      errNameShort: 'Name must be at least 2 characters.',
      errPasswordShort: 'Password must be at least 6 characters.',
      errPasswordWeak: 'Password must include letters and numbers.',
      errPasswordMatch: 'Passwords do not match.',
      noService: 'Account service is unavailable right now. Please try again.',
      badCreds: 'Incorrect email or password.',
      notConfirmed: 'Please confirm your email first.',
      tooMany: 'Too many attempts. Please try again later.',
      genericError: 'Something went wrong. Please try again.',
      signedUp: 'Account created. Check your email, then sign in.',
      signedUpGeneric: 'If this email is new, a confirmation link will be sent to it.',
      resetSent: 'A password reset link was sent to your email.',
      passSaved: 'Password updated ✅'
    }
  };

  const $ = (id) => document.getElementById(id);

  const authTabs = $('authTabs');
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const loginPanel = $('loginPanel');
  const signupPanel = $('signupPanel');
  const recoveryPanel = $('recoveryPanel');

  const loginForm = loginPanel;
  const signupForm = signupPanel;
  const recoveryForm = recoveryPanel;

  const loginEmail = $('loginEmail');
  const loginPassword = $('loginPassword');
  const loginSubmit = $('loginSubmit');
  const loginMessage = $('loginMessage');
  const forgotBtn = $('forgotBtn');

  const signupName = $('signupName');
  const signupEmail = $('signupEmail');
  const signupPassword = $('signupPassword');
  const signupConfirm = $('signupConfirm');
  const signupSubmit = $('signupSubmit');
  const signupMessage = $('signupMessage');
  const signupStrength = $('signupStrength');
  const signupStrengthLabel = $('signupStrengthLabel');

  const recoveryPassword = $('recoveryPassword');
  const recoveryConfirm = $('recoveryConfirm');
  const recoverySubmit = $('recoverySubmit');
  const recoveryMessage = $('recoveryMessage');
  const recoveryStrength = $('recoveryStrength');
  const recoveryStrengthLabel = $('recoveryStrengthLabel');

  const langToggle = $('authLangToggle');

  const STRENGTH_KEYS = ['strength', 'strengthWeak', 'strengthFair', 'strengthGood', 'strengthStrong'];
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const NEXT_ALLOWED = ['index.html', 'sports.html', 'chooser.html', 'nutrition.html', 'workouts.html', 'gyms.html', 'saved.html'];
  const submitButtons = [
    { btn: loginSubmit, key: 'loginSubmit' },
    { btn: signupSubmit, key: 'signupSubmit' },
    { btn: recoverySubmit, key: 'recoverySubmit' }
  ];

  let lang = initLang();
  let recoveryMode = false;

  function initLang() {
    const query = new URLSearchParams(location.search).get('lang');
    if (query === 'en' || query === 'ar') return query;
    try {
      const saved = JSON.parse(localStorage.getItem('ss_lang'));
      if (saved === 'en' || saved === 'ar') return saved;
    } catch (err) { /* ignore */ }
    return 'ar';
  }

  function t(key) {
    return (T[lang] && T[lang][key]) || key;
  }

  function getSiteUrl() {
    const configured = window.SS_CONFIG && window.SS_CONFIG.SITE_URL;
    if (configured) return String(configured).replace(/\/$/, '');
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      return new URL('./', location.href).href.replace(/\/$/, '');
    }
    return 'https://ayaahmedadel3040-droid.github.io/sport-start';
  }

  const SITE = getSiteUrl();

  /* ---------- التحقق من next (صفحات الموقع فقط، نفس الأصل) ---------- */
  function safeNext(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const value = raw.trim();
    if (!value || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) || value.indexOf('//') === 0 || value.indexOf('\\') > -1) return '';
    try {
      const base = new URL('./', location.href);
      const url = new URL(value, base);
      if (url.origin !== base.origin) return '';
      if (url.pathname.indexOf(base.pathname) !== 0) return '';
      const rel = url.pathname.slice(base.pathname.length);
      if (NEXT_ALLOWED.indexOf(rel) === -1) return '';
      return rel + url.search + url.hash;
    } catch (err) {
      return '';
    }
  }

  function nextTarget() {
    let raw = '';
    try { raw = new URLSearchParams(location.search).get('next') || ''; } catch (err) { raw = ''; }
    return safeNext(raw);
  }

  function withLang(url) {
    if (lang !== 'en') return url;
    const hashIdx = url.indexOf('#');
    const hash = hashIdx > -1 ? url.slice(hashIdx) : '';
    const before = hashIdx > -1 ? url.slice(0, hashIdx) : url;
    if (/([?&])lang=/.test(before)) return url;
    return before + (before.indexOf('?') > -1 ? '&' : '?') + 'lang=en' + hash;
  }

  function signupRedirectUrl() {
    const next = nextTarget();
    return SITE + '/' + (next || 'workouts.html');
  }

  let redirecting = false;
  function go() {
    if (redirecting) return;
    redirecting = true;
    location.href = withLang(nextTarget() || './workouts.html');
  }

  function isRecoveryUrl() {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('type') === 'recovery' || q.get('error_description') || q.get('code')) return true;
      const hash = location.hash || '';
      if (/type=recovery/.test(hash) || /error_description=/.test(hash) || /access_token=/.test(hash)) return true;
    } catch (err) { /* ignore */ }
    return false;
  }

  /* ---------- الترجمة ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title = t(recoveryMode ? 'recoveryTitle' : 'pageTitle') + ' | Sport Start';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
    });

    authTabs.setAttribute('aria-label', t('tabsAria'));

    document.querySelectorAll('.field-error[data-error-key]').forEach((el) => {
      el.textContent = t(el.dataset.errorKey);
    });
    document.querySelectorAll('.form-message[data-message-key]').forEach((el) => {
      el.textContent = t(el.dataset.messageKey);
    });
    document.querySelectorAll('.password-toggle').forEach((btn) => {
      const showing = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-label', t(showing ? 'hidePassword' : 'showPassword'));
    });

    updateButtonLabels();
    updateStrengthLabels();
  }

  function updateButtonLabels() {
    submitButtons.forEach(({ btn, key }) => {
      if (!btn) return;
      const label = btn.querySelector('.btn-label');
      if (label) label.textContent = t(btn.classList.contains('is-loading') ? 'loading' : key);
    });
  }

  function setBusy(btn, busy) {
    if (!btn) return;
    btn.disabled = busy;
    btn.classList.toggle('is-loading', busy);
    btn.setAttribute('aria-busy', String(busy));
    updateButtonLabels();
  }

  /* ---------- رسائل الحقول والنماذج ---------- */
  function setFieldError(input, key) {
    const field = input.closest('.field');
    if (field) field.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
    const error = document.querySelector('.field-error[data-error-for="' + input.id + '"]');
    if (error) {
      error.dataset.errorKey = key;
      error.textContent = t(key);
      error.hidden = false;
    }
  }

  function clearFieldError(input) {
    const field = input.closest('.field');
    if (field) field.classList.remove('has-error');
    input.removeAttribute('aria-invalid');
    const error = document.querySelector('.field-error[data-error-for="' + input.id + '"]');
    if (error) {
      error.textContent = '';
      error.hidden = true;
      delete error.dataset.errorKey;
    }
  }

  function showFormMessage(el, key, type) {
    el.dataset.messageKey = key;
    el.dataset.messageType = type;
    el.textContent = t(key);
    el.classList.toggle('is-error', type === 'error');
    el.classList.toggle('is-success', type === 'success');
    el.hidden = false;
  }

  function clearFormMessage(el) {
    el.hidden = true;
    el.textContent = '';
    el.classList.remove('is-error', 'is-success');
    delete el.dataset.messageKey;
    delete el.dataset.messageType;
  }

  function clearForm(form) {
    form.querySelectorAll('.input').forEach(clearFieldError);
    const message = form.querySelector('.form-message');
    if (message) clearFormMessage(message);
  }

  /* ---------- قوة الباسورد ---------- */
  function passwordLevel(value) {
    if (!value) return 0;
    if (value.length < 6) return 1;
    let points = 0;
    if (value.length >= 6) points += 1;
    if (value.length >= 10) points += 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) points += 1;
    if (/\d/.test(value)) points += 1;
    if (/[^A-Za-z0-9]/.test(value)) points += 1;
    if (points <= 2) return 2;
    if (points === 3) return 3;
    return 4;
  }

  function updateStrength(input, wrap, label) {
    const level = passwordLevel(input.value);
    wrap.dataset.level = String(level);
    if (label) label.textContent = t(STRENGTH_KEYS[level]);
  }

  function updateStrengthLabels() {
    [[signupPassword, signupStrength, signupStrengthLabel], [recoveryPassword, recoveryStrength, recoveryStrengthLabel]]
      .forEach(([input, wrap, label]) => {
        const level = Number(wrap.dataset.level || 0);
        if (label) label.textContent = t(STRENGTH_KEYS[level] || 'strength');
      });
  }

  /* ---------- التحقق ---------- */
  function validateEmail(input) {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, 'errEmailRequired');
      return false;
    }
    if (!EMAIL_RE.test(value)) {
      setFieldError(input, 'errEmailInvalid');
      return false;
    }
    clearFieldError(input);
    return true;
  }

  function validateName(input) {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, 'errNameRequired');
      return false;
    }
    if (value.length < 2) {
      setFieldError(input, 'errNameShort');
      return false;
    }
    clearFieldError(input);
    return true;
  }

  function validateNewPassword(input, confirmInput) {
    const value = input.value;
    let valid = true;

    if (!value) {
      setFieldError(input, 'errPasswordRequired');
      valid = false;
    } else if (value.length < 6) {
      setFieldError(input, 'errPasswordShort');
      valid = false;
    } else if (!/[A-Za-z\u0600-\u06FF]/.test(value) || !/\d/.test(value)) {
      setFieldError(input, 'errPasswordWeak');
      valid = false;
    } else {
      clearFieldError(input);
    }

    if (confirmInput) {
      if (!confirmInput.value || confirmInput.value !== value) {
        setFieldError(confirmInput, 'errPasswordMatch');
        valid = false;
      } else {
        clearFieldError(confirmInput);
      }
    }

    return valid;
  }

  function authErrorKey(error) {
    const message = String((error && error.message) || '').toLowerCase();
    const status = error && error.status;
    if (message.includes('invalid login credentials')) return 'badCreds';
    if (message.includes('email not confirmed')) return 'notConfirmed';
    if (message.includes('rate limit') || status === 429) return 'tooMany';
    if (message.includes('password')) return 'errPasswordShort';
    return 'genericError';
  }

  /* ---------- التبويبات ---------- */
  function selectTab(name, focusTab) {
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });

    const showLogin = name === 'login';
    loginPanel.hidden = !showLogin;
    signupPanel.hidden = showLogin;
    loginPanel.classList.toggle('is-active', showLogin);
    signupPanel.classList.toggle('is-active', !showLogin);

    clearForm(loginForm);
    clearForm(signupForm);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.tab));
  });

  authTabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    e.preventDefault();
    const direction = document.documentElement.dir === 'rtl' ? -1 : 1;
    const step = (e.key === 'ArrowRight' ? 1 : -1) * direction;
    const next = tabs[(index + step + tabs.length) % tabs.length];
    selectTab(next.dataset.tab, true);
  });

  function enterRecoveryMode() {
    recoveryMode = true;
    authTabs.hidden = true;
    loginPanel.hidden = true;
    signupPanel.hidden = true;
    loginPanel.classList.remove('is-active');
    signupPanel.classList.remove('is-active');
    recoveryPanel.hidden = false;
    recoveryPanel.classList.add('is-active');
    clearForm(loginForm);
    clearForm(signupForm);
    applyLang();
    recoveryPassword.focus();
  }

  /* ---------- إظهار/إخفاء الباسورد ---------- */
  document.querySelectorAll('.password-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(btn.dataset.togglePassword);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.classList.toggle('is-showing', show);
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', t(show ? 'hidePassword' : 'showPassword'));
    });
  });

  /* ---------- مسح الأخطاء أثناء الكتابة ---------- */
  document.querySelectorAll('.input').forEach((input) => {
    input.addEventListener('input', () => {
      clearFieldError(input);
      if (input === signupPassword) {
        updateStrength(signupPassword, signupStrength, signupStrengthLabel);
        if (signupConfirm.value && signupConfirm.value === signupPassword.value) clearFieldError(signupConfirm);
      } else if (input === recoveryPassword) {
        updateStrength(recoveryPassword, recoveryStrength, recoveryStrengthLabel);
        if (recoveryConfirm.value && recoveryConfirm.value === recoveryPassword.value) clearFieldError(recoveryConfirm);
      } else if (input === signupConfirm && signupConfirm.value === signupPassword.value) {
        clearFieldError(signupConfirm);
      } else if (input === recoveryConfirm && recoveryConfirm.value === recoveryPassword.value) {
        clearFieldError(recoveryConfirm);
      }
    });
  });

  /* ---------- تسجيل الدخول ---------- */
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearForm(loginForm);

    const emailValid = validateEmail(loginEmail);
    const passwordValid = Boolean(loginPassword.value);
    if (!passwordValid) setFieldError(loginPassword, 'errPasswordRequired');
    if (!emailValid || !passwordValid) return;

    if (!ssDb) {
      showFormMessage(loginMessage, 'noService', 'error');
      return;
    }

    setBusy(loginSubmit, true);
    try {
      const { error } = await ssDb.auth.signInWithPassword({
        email: loginEmail.value.trim(),
        password: loginPassword.value
      });
      if (error) {
        showFormMessage(loginMessage, authErrorKey(error), 'error');
        return;
      }
      go();
    } catch (err) {
      showFormMessage(loginMessage, 'genericError', 'error');
    } finally {
      setBusy(loginSubmit, false);
    }
  });

  /* ---------- إنشاء حساب ---------- */
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearForm(signupForm);

    const nameValid = validateName(signupName);
    const emailValid = validateEmail(signupEmail);
    const passwordValid = validateNewPassword(signupPassword, signupConfirm);
    if (!nameValid || !emailValid || !passwordValid) return;

    if (!ssDb) {
      showFormMessage(signupMessage, 'noService', 'error');
      return;
    }

    setBusy(signupSubmit, true);
    try {
      const { error } = await ssDb.auth.signUp({
        email: signupEmail.value.trim(),
        password: signupPassword.value,
        options: {
          data: { full_name: signupName.value.trim() },
          emailRedirectTo: signupRedirectUrl()
        }
      });
      if (error) {
        const message = String(error.message || '').toLowerCase();
        const code = String(error.code || '').toLowerCase();
        if (message.includes('already registered') || message.includes('already exists') || code.includes('already')) {
          showFormMessage(signupMessage, 'signedUpGeneric', 'success');
          return;
        }
        showFormMessage(signupMessage, authErrorKey(error), 'error');
        return;
      }
      signupPassword.value = '';
      signupConfirm.value = '';
      updateStrength(signupPassword, signupStrength, signupStrengthLabel);
      showFormMessage(signupMessage, 'signedUp', 'success');
    } catch (err) {
      showFormMessage(signupMessage, 'genericError', 'error');
    } finally {
      setBusy(signupSubmit, false);
    }
  });

  /* ---------- نسيت الباسورد ---------- */
  forgotBtn.addEventListener('click', async () => {
    clearForm(loginForm);
    if (!validateEmail(loginEmail)) {
      loginEmail.focus();
      return;
    }
    if (!ssDb) {
      showFormMessage(loginMessage, 'noService', 'error');
      return;
    }

    forgotBtn.disabled = true;
    forgotBtn.classList.add('is-loading');
    try {
      const { error } = await ssDb.auth.resetPasswordForEmail(loginEmail.value.trim(), {
        redirectTo: SITE + '/login.html'
      });
      if (error) {
        if (error.status === 429 || /rate limit/i.test(error.message || '')) {
          showFormMessage(loginMessage, 'tooMany', 'error');
          return;
        }
        showFormMessage(loginMessage, 'resetSent', 'success');
        return;
      }
      showFormMessage(loginMessage, 'resetSent', 'success');
    } catch (err) {
      showFormMessage(loginMessage, 'genericError', 'error');
    } finally {
      forgotBtn.disabled = false;
      forgotBtn.classList.remove('is-loading');
    }
  });

  /* ---------- استعادة الباسورد من رابط الإيميل ---------- */
  if (ssDb) {
    ssDb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        enterRecoveryMode();
        return;
      }
      if (event === 'SIGNED_IN' && session && !recoveryMode && !isRecoveryUrl()) go();
    });
    if (isRecoveryUrl()) {
      /* رابط استعادة: نعرض شاشة الباسورد الجديد فورًا ونمنع أي تحويل تلقائي */
      enterRecoveryMode();
    } else {
      Promise.resolve(ssDb.auth.getSession()).then((res) => {
        const session = res && res.data && res.data.session;
        if (session && !recoveryMode && !isRecoveryUrl()) go();
      }).catch(() => {});
    }
  }

  recoveryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearForm(recoveryForm);
    if (!validateNewPassword(recoveryPassword, recoveryConfirm)) return;

    if (!ssDb) {
      showFormMessage(recoveryMessage, 'noService', 'error');
      return;
    }

    setBusy(recoverySubmit, true);
    try {
      const { error } = await ssDb.auth.updateUser({ password: recoveryPassword.value });
      if (error) {
        showFormMessage(recoveryMessage, authErrorKey(error), 'error');
        return;
      }
      recoveryPassword.value = '';
      recoveryConfirm.value = '';
      updateStrength(recoveryPassword, recoveryStrength, recoveryStrengthLabel);
      showFormMessage(recoveryMessage, 'passSaved', 'success');
      setTimeout(go, 1200);
    } catch (err) {
      showFormMessage(recoveryMessage, 'genericError', 'error');
    } finally {
      setBusy(recoverySubmit, false);
    }
  });

  /* ---------- تبديل اللغة ---------- */
  if (langToggle) {
    langToggle.addEventListener('click', () => {
      const next = lang === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('ss_lang', JSON.stringify(next)); } catch (err) { /* ignore */ }
      if (window.SSI18N && typeof window.SSI18N.setLang === 'function') {
        window.SSI18N.setLang(next);
        return;
      }
      lang = next;
      applyLang();
    });
  }

  /* ---------- التهيئة ---------- */
  updateStrength(signupPassword, signupStrength, signupStrengthLabel);
  updateStrength(recoveryPassword, recoveryStrength, recoveryStrengthLabel);
  applyLang();
  if (!recoveryMode) selectTab('login');

  if (!ssDb) showFormMessage(loginMessage, 'noService', 'error');
})();
