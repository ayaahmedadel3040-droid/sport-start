/* =========================================================
   Sport Start — Shared auth-aware navbar
   يعرض زر تسجيل الدخول أو حساب المستخدم (اسم + صورة/حرف) + قائمة منسدلة.
   يتحدث تلقائيًا مع onAuthStateChange عبر SSBotActions.
   ========================================================= */
(function () {
  'use strict';

  function T(key, vars) {
    if (typeof window.SSBOT_T === 'function') return window.SSBOT_T(key, vars);
    return key;
  }

  function isEnNow() {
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

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function basename() {
    try { return location.pathname.split('/').pop() || 'index.html'; } catch (e) { return 'index.html'; }
  }

  function metaName(user) {
    const meta = (user && user.user_metadata) || {};
    return String(meta.full_name || meta.name || meta.display_name || '').trim();
  }

  function displayName(user) {
    if (!user) return '';
    const name = metaName(user) || profileNames[user.id] || '';
    if (name) return name;
    return String(user.email || '').split('@')[0] || T('nav.account');
  }

  function initialOf(name) {
    const clean = String(name || '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
    const chars = Array.from(clean || '?');
    return (chars[0] || '?').toUpperCase();
  }

  function avatarSrc(user) {
    const meta = (user && user.user_metadata) || {};
    const raw = String(meta.avatar_url || meta.picture || meta.avatar || '').trim();
    return /^data:image\//i.test(raw) ? raw : '';
  }

  function fillAvatar(node, user, name) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
    const src = avatarSrc(user);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = T('nav.avatarAlt');
      img.className = 'nav-avatar-img';
      node.appendChild(img);
      node.classList.add('has-img');
    } else {
      node.textContent = initialOf(name);
      node.classList.remove('has-img');
    }
  }

  function loginHref() {
    try {
      if (basename() === 'login.html') return './login.html';
      if (window.SSBotActions && typeof window.SSBotActions.loginUrl === 'function') {
        return window.SSBotActions.loginUrl();
      }
    } catch (e) {}
    return './login.html';
  }

  function switchLanguage() {
    const next = isEnNow() ? 'ar' : 'en';
    if (window.SSI18N && typeof window.SSI18N.setLang === 'function') {
      window.SSI18N.setLang(next);
      return;
    }
    try { localStorage.setItem('ss_lang', JSON.stringify(next)); } catch (e) {}
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', next);
      location.href = url.href;
    } catch (e) { location.reload(); }
  }

  let actionsRoot = null;
  let authBox = null;
  let currentUser = null;
  let lastRenderKey = '';
  const profileNames = {};
  const refs = { wrap: null, button: null, menu: null };

  /* ---------- القائمة المنسدلة ---------- */
  function closeMenu(restoreFocus) {
    if (!refs.menu || refs.menu.hidden) return;
    refs.menu.hidden = true;
    if (refs.button) {
      refs.button.setAttribute('aria-expanded', 'false');
      if (restoreFocus) refs.button.focus();
    }
  }

  function openMenu() {
    if (!refs.menu || !refs.button) return;
    refs.menu.hidden = false;
    refs.button.setAttribute('aria-expanded', 'true');
    const first = refs.menu.querySelector('[role="menuitem"]');
    if (first) first.focus();
  }

  function menuItems() {
    if (!refs.menu) return [];
    return Array.from(refs.menu.querySelectorAll('[role="menuitem"]'));
  }

  document.addEventListener('click', (e) => {
    if (!refs.menu || refs.menu.hidden || !refs.wrap) return;
    if (!refs.wrap.contains(e.target)) closeMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && refs.menu && !refs.menu.hidden) {
      e.preventDefault();
      closeMenu(true);
    }
  });

  /* ---------- نافذة حسابي ---------- */
  let modalEl = null;
  let modalLastFocus = null;
  let modalToken = 0;
  let modalParts = null;

  function closeAccountModal() {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    modalEl.classList.remove('open');
    document.body.classList.remove('no-scroll');
    modalToken += 1;
    if (modalLastFocus && modalLastFocus.isConnected) modalLastFocus.focus();
    modalLastFocus = null;
  }

  function ensureModal() {
    if (modalEl) return modalEl;

    modalEl = el('div', 'modal nav-account-modal');
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-labelledby', 'navAccountTitle');

    const card = el('div', 'modal-card nav-account-card');
    const closeBtn = el('button', 'modal-close', '✕');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', T('nav.close'));

    const head = el('div', 'nav-acc-head');
    const avatar = el('span', 'nav-avatar nav-avatar-lg');
    const headText = el('div', 'nav-acc-head-text');
    const title = el('h2', '', T('nav.modalTitle'));
    title.id = 'navAccountTitle';
    const sub = el('p', 'nav-acc-sub', '');
    headText.appendChild(title);
    headText.appendChild(sub);
    head.appendChild(avatar);
    head.appendChild(headText);

    const rows = el('div', 'nav-acc-rows');
    const nameRow = el('div', 'nav-acc-row');
    nameRow.appendChild(el('span', '', T('nav.name')));
    const nameVal = el('b', '', '');
    nameRow.appendChild(nameVal);
    const emailRow = el('div', 'nav-acc-row');
    emailRow.appendChild(el('span', '', T('acc.email')));
    const emailVal = el('b', '', '');
    emailRow.appendChild(emailVal);
    const targetRow = el('div', 'nav-acc-row');
    targetRow.appendChild(el('span', '', T('nav.target')));
    const targetVal = el('b', 'nav-acc-target', '');
    targetRow.appendChild(targetVal);
    rows.appendChild(nameRow);
    rows.appendChild(emailRow);
    rows.appendChild(targetRow);

    const actions = el('div', 'nav-acc-actions');
    const plansLink = el('a', 'nav-acc-btn primary', T('nav.plans'));
    plansLink.href = 'saved.html';
    const calcLink = el('a', 'nav-acc-btn', T('nav.accountCalc'));
    calcLink.href = 'nutrition.html#calculator';
    const favLink = el('a', 'nav-acc-btn', T('nav.favorites'));
    favLink.href = 'sports.html?filter=fav';
    actions.appendChild(plansLink);
    actions.appendChild(calcLink);
    actions.appendChild(favLink);

    card.appendChild(closeBtn);
    card.appendChild(head);
    card.appendChild(rows);
    card.appendChild(actions);
    modalEl.appendChild(card);

    closeBtn.addEventListener('click', closeAccountModal);
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeAccountModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl.classList.contains('open')) {
        e.preventDefault();
        closeAccountModal();
      }
    });

    modalParts = { avatar, sub, nameVal, emailVal, targetVal, closeBtn };
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function fmtNumber(value) {
    const num = Number(value);
    if (!isFinite(num)) return '';
    try {
      if (window.SS && typeof window.SS.fmt === 'function') return window.SS.fmt(num);
    } catch (e) {}
    return num.toLocaleString('en-US');
  }

  function openAccount() {
    ensureModal();
    const user = currentUser;
    if (!user) return;
    modalLastFocus = document.activeElement;
    modalToken += 1;
    const token = modalToken;
    const name = displayName(user);

    fillAvatar(modalParts.avatar, user, name);
    modalParts.sub.textContent = name;
    modalParts.nameVal.textContent = name;
    modalParts.emailVal.textContent = user.email || '—';
    modalParts.targetVal.textContent = T('nav.loading');
    modalParts.targetVal.classList.remove('is-error');

    modalEl.classList.add('open');
    document.body.classList.add('no-scroll');
    setTimeout(() => { if (modalParts.closeBtn) modalParts.closeBtn.focus(); }, 40);

    const loader = window.SSBotActions && typeof window.SSBotActions.getProfile === 'function'
      ? window.SSBotActions.getProfile()
      : Promise.resolve({ ok: false, error: 'no_service' });

    loader.then((res) => {
      if (token !== modalToken || !modalEl.classList.contains('open')) return;
      if (res && res.ok) {
        const profile = res.profile || null;
        if (profile && profile.full_name && !metaName(user)) {
          profileNames[user.id] = String(profile.full_name).trim();
          const updatedName = displayName(user);
          modalParts.nameVal.textContent = updatedName;
          modalParts.sub.textContent = updatedName;
          fillAvatar(modalParts.avatar, user, updatedName);
          renderAuth(currentUser, true);
        }
        if (profile && profile.target_calories !== null && profile.target_calories !== undefined) {
          modalParts.targetVal.textContent = T('calc.kcalDay', { v: fmtNumber(profile.target_calories) });
        } else {
          modalParts.targetVal.textContent = T('nav.noTarget');
        }
      } else if (res && res.needsAuth) {
        closeAccountModal();
      } else {
        modalParts.targetVal.textContent = T('nav.profileError');
        modalParts.targetVal.classList.add('is-error');
      }
    }).catch(() => {
      if (token !== modalToken || !modalEl.classList.contains('open')) return;
      modalParts.targetVal.textContent = T('nav.profileError');
      modalParts.targetVal.classList.add('is-error');
    });
  }

  /* ---------- بناء واجهة الحساب ---------- */
  function renderLoggedOut(box) {
    refs.wrap = null;
    refs.button = null;
    refs.menu = null;
    const link = el('a', 'nav-login-btn');
    link.href = loginHref();
    const ico = el('span', 'nav-login-ico', '👤');
    ico.setAttribute('aria-hidden', 'true');
    link.appendChild(ico);
    link.appendChild(el('span', 'nav-login-label', T('nav.login')));
    box.appendChild(link);
  }

  function renderLoggedIn(box, user) {
    const name = displayName(user);
    const wrap = el('div', 'nav-account');
    const btn = el('button', 'nav-account-btn');
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'navAccountMenu');

    const avatar = el('span', 'nav-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    fillAvatar(avatar, user, name);
    const nameEl = el('span', 'nav-user-name', name);
    const caret = el('span', 'nav-caret', '▾');
    caret.setAttribute('aria-hidden', 'true');
    btn.appendChild(avatar);
    btn.appendChild(nameEl);
    btn.appendChild(caret);

    const menu = el('div', 'nav-menu');
    menu.id = 'navAccountMenu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', T('nav.menuAria'));
    menu.hidden = true;

    const head = el('div', 'nav-menu-head');
    head.appendChild(el('b', '', name));
    head.appendChild(el('small', '', user.email || ''));
    menu.appendChild(head);

    const accountBtn = el('button', 'nav-menu-item', T('nav.account'));
    accountBtn.type = 'button';
    accountBtn.setAttribute('role', 'menuitem');
    accountBtn.addEventListener('click', () => {
      closeMenu(false);
      openAccount();
    });
    menu.appendChild(accountBtn);

    const plansLink = el('a', 'nav-menu-item', T('nav.plans'));
    plansLink.href = 'saved.html';
    plansLink.setAttribute('role', 'menuitem');
    plansLink.addEventListener('click', () => closeMenu(false));
    menu.appendChild(plansLink);

    const favLink = el('a', 'nav-menu-item', T('nav.favorites'));
    favLink.href = 'sports.html?filter=fav';
    favLink.setAttribute('role', 'menuitem');
    favLink.addEventListener('click', () => closeMenu(false));
    menu.appendChild(favLink);

    const langBtn = el('button', 'nav-menu-item', T('nav.lang'));
    langBtn.type = 'button';
    langBtn.setAttribute('role', 'menuitem');
    langBtn.addEventListener('click', () => {
      closeMenu(false);
      switchLanguage();
    });
    menu.appendChild(langBtn);

    const sep = el('div', 'nav-menu-sep');
    sep.setAttribute('role', 'separator');
    menu.appendChild(sep);

    const logoutBtn = el('button', 'nav-menu-item danger', T('nav.logout'));
    logoutBtn.type = 'button';
    logoutBtn.setAttribute('role', 'menuitem');
    logoutBtn.addEventListener('click', async () => {
      if (logoutBtn.disabled) return;
      logoutBtn.disabled = true;
      closeMenu(false);
      if (window.SSBotActions && typeof window.SSBotActions.run === 'function') {
        await window.SSBotActions.run('logout');
      } else {
        try { if (window.ssDb && window.ssDb.auth) await window.ssDb.auth.signOut(); } catch (e) {}
        location.href = './login.html';
      }
    });
    menu.appendChild(logoutBtn);

    btn.addEventListener('click', () => {
      if (menu.hidden) openMenu();
      else closeMenu(false);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      if (menu.hidden) openMenu();
      const items = menuItems();
      if (!items.length) return;
      (e.key === 'ArrowUp' ? items[items.length - 1] : items[0]).focus();
    });
    menu.addEventListener('keydown', (e) => {
      const items = menuItems();
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(idx + 1 + items.length) % items.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(idx - 1 + items.length) % items.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        if (items[0]) items[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        if (items[items.length - 1]) items[items.length - 1].focus();
      } else if (e.key === 'Tab') {
        closeMenu(false);
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    box.appendChild(wrap);
    refs.wrap = wrap;
    refs.button = btn;
    refs.menu = menu;
  }

  function renderAuth(user, force) {
    if (!authBox) return;
    const nextUser = user || null;
    const key = nextUser
      ? [nextUser.id || '', nextUser.email || '', metaName(nextUser), profileNames[nextUser.id] || '', avatarSrc(nextUser)].join('|')
      : 'anon';
    if (!force && key === lastRenderKey) return;
    lastRenderKey = key;
    currentUser = nextUser;
    closeMenu(false);
    if (modalEl && modalEl.classList.contains('open')) closeAccountModal();
    authBox.removeAttribute('aria-busy');
    authBox.classList.remove('is-loading');
    while (authBox.firstChild) authBox.removeChild(authBox.firstChild);
    if (nextUser) renderLoggedIn(authBox, nextUser);
    else renderLoggedOut(authBox);

    /* لو مفيش اسم في user_metadata، نجيب الاسم من جدول profiles مرة واحدة */
    if (nextUser && !metaName(nextUser) && !profileNames[nextUser.id] &&
        window.SSBotActions && typeof window.SSBotActions.getProfile === 'function') {
      const uid = nextUser.id;
      window.SSBotActions.getProfile().then((res) => {
        if (res && res.ok && res.profile && res.profile.full_name && currentUser && currentUser.id === uid) {
          profileNames[uid] = String(res.profile.full_name).trim();
          renderAuth(currentUser, true);
        }
      }).catch(() => {});
    }
  }

  function init() {
    actionsRoot = document.querySelector('.header-actions');
    if (!actionsRoot) return;
    if (actionsRoot.querySelector('.nav-auth')) return;

    authBox = el('div', 'nav-auth is-loading');
    authBox.setAttribute('data-nav-auth', '');
    authBox.setAttribute('aria-busy', 'true');
    authBox.appendChild(el('span', 'nav-auth-skeleton', ''));
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn && themeBtn.parentNode === actionsRoot) actionsRoot.insertBefore(authBox, themeBtn);
    else actionsRoot.appendChild(authBox);

    if (window.SSBotActions && typeof window.SSBotActions.onAuthChange === 'function') {
      window.SSBotActions.onAuthChange((user) => renderAuth(user, false));
    } else {
      renderAuth(null, false);
    }
  }

  window.SSNAVBAR = {
    openAccount: openAccount,
    closeAccount: closeAccountModal,
    refresh: function () { renderAuth(currentUser, true); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
