/* =========================================================
   Sport Start — صفحة دليل الرياضات / Sports guide
   ========================================================= */
(function () {
  const { $, $$, t, isEn, esc, toast } = SS;
  const data = window.SPORT_DATA || { SPORTS: [] };
  const sports = data.SPORTS;

  const grid = $('#sportsGrid');
  if (!grid) return;

  const modal = SS.setupModal($('#sportModal'));
  const modalContent = $('#sportModalContent');
  const searchInput = $('#sportSearch');
  const sortSelect = $('#sportSort');
  const countEl = $('#sportCount');
  const emptyEl = $('#sportsEmpty');
  const chipsWrap = $('#sportChips');

  let favorites = new Set(SS.getFavorites());
  const state = { q: '', filter: 'all', sort: 'default' };
  const FILTERS = ['all', 'team', 'solo', 'indoor', 'outdoor', 'loss', 'muscle', 'beginner', 'fav'];
  try {
    const queryFilter = new URLSearchParams(location.search).get('filter');
    if (queryFilter && FILTERS.indexOf(queryFilter) > -1) state.filter = queryFilter;
  } catch (e) {}

  const costLabel = { 1: t('منخفضة'), 2: t('متوسطة'), 3: t('مرتفعة') };
  const diffLabel = { 1: t('سهل'), 2: t('متوسط'), 3: t('متقدم') };
  const settingLabel = (value) => (value === 'indoor' ? t('داخل صالة') : value === 'outdoor' ? (isEn() ? 'Outdoors' : 'في الهواء الطلق') : t('داخل وخارج'));
  const kg = isEn() ? 'kg' : 'كجم';
  const kcal = t('سعرة');

  function matchesFilter(s) {
    const f = state.filter;
    if (f === 'all') return true;
    if (f === 'team') return s.type === 'team';
    if (f === 'solo') return s.type === 'solo';
    if (f === 'indoor') return s.setting === 'indoor' || s.setting === 'both';
    if (f === 'outdoor') return s.setting === 'outdoor' || s.setting === 'both';
    if (f === 'loss') return s.goals.loss >= 4;
    if (f === 'muscle') return s.goals.muscle >= 3;
    if (f === 'beginner') return s.difficulty === 1;
    if (f === 'fav') return favorites.has(s.id);
    return true;
  }

  function matchesSearch(s) {
    if (!state.q) return true;
    const q = state.q.toLowerCase().trim();
    const haystack = [s.name, s.desc, s.muscles.join(' '), (s.aliases || []).join(' '), s.category].join(' ').toLowerCase();
    return haystack.includes(q);
  }

  function getList() {
    let list = sports.filter((s) => matchesFilter(s) && matchesSearch(s));
    if (state.sort === 'burn') list = list.slice().sort((a, b) => b.met - a.met);
    else if (state.sort === 'easy') list = list.slice().sort((a, b) => a.difficulty - b.difficulty || a.intensity - b.intensity);
    else if (state.sort === 'name') list = list.slice().sort((a, b) => a.name.localeCompare(b.name, isEn() ? 'en' : 'ar'));
    return list;
  }

  function cardHTML(s, i) {
    const fav = favorites.has(s.id);
    return `<article class="sport-card reveal" data-id="${s.id}" tabindex="0" role="button" aria-label="${t('عرض تفاصيل')} ${s.name}" style="transition-delay:${Math.min(i * 30, 300)}ms">
      <div class="sport-top">
        <div class="sport-icon">${s.icon}</div>
        <button class="fav-btn ${fav ? 'on' : ''}" type="button" data-fav="${s.id}"
          aria-label="${fav ? t('إزالة من المفضلة') : t('إضافة للمفضلة')}" aria-pressed="${fav}">${fav ? '♥' : '♡'}</button>
      </div>
      <h3>${s.name}</h3>
      <p class="desc">${s.desc}</p>
      <div class="sport-meta">
        <span class="tag">${s.type === 'team' ? t('جماعية') : t('فردية')}</span>
        <span class="tag">${diffLabel[s.difficulty]}</span>
        <span class="tag accent">${s.intensity}/5 ${isEn() ? 'intensity' : 'شدة'}</span>
      </div>
      <div class="sport-foot">
        <span class="kcal">🔥 <b>${SS.sportCalories(s.met, 70, 30)}</b> ${t('سعرة/30د')}</span>
        <span class="link-more">${t('التفاصيل')} ←</span>
      </div>
    </article>`;
  }

  function render() {
    const list = getList();
    grid.innerHTML = list.map(cardHTML).join('');
    countEl.textContent = isEn()
      ? `Showing ${list.length} of ${sports.length} sports`
      : `عرض ${list.length} من ${sports.length} رياضة`;
    emptyEl.classList.toggle('hidden', list.length > 0);

    const els = $$('.reveal', grid);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.08 });
      els.forEach((el) => io.observe(el));
    } else {
      els.forEach((el) => el.classList.add('in'));
    }
  }

  function openSport(id) {
    const s = sports.find((x) => x.id === id);
    if (!s) return;

    const goals = Object.keys(s.goals).sort((a, b) => s.goals[b] - s.goals[a]);
    const goalNames = {
      loss: t('خسارة وزن'), muscle: t('بناء عضلات'), fitness: t('لياقة'), fun: t('متعة'), health: t('صحة عامة')
    };
    const weights = [60, 75, 90, 105];

    modalContent.innerHTML = `
      <div class="modal-hero">
        <div class="sport-big-icon">${s.icon}</div>
        <div>
          <h2 id="sportModalTitle">${s.name}</h2>
          <div class="mh-meta">
            <span class="tag">${t(s.category)}</span>
            <span class="tag">${diffLabel[s.difficulty]}</span>
            <span class="tag accent">${s.intensity}/5 ${isEn() ? 'intensity' : 'شدة'}</span>
            <span class="tag">${settingLabel(s.setting)}</span>
          </div>
        </div>
      </div>
      <p class="sport-big-desc">${s.desc}</p>

      <div class="stat-grid">
        <div class="mini-stat accent"><b>${SS.sportCalories(s.met, 70, 30)}</b><span>${t('سعرة / 30 دقيقة*')}</span></div>
        <div class="mini-stat"><b>${s.intensity}/5</b><span>${t('الشدة')}</span></div>
        <div class="mini-stat"><b>${s.strength}/5</b><span>${t('القوة')}</span></div>
        <div class="mini-stat"><b>${s.flex}/5</b><span>${t('المرونة')}</span></div>
      </div>

      <div class="pros-cons">
        <div class="pc-box good">
          <h4>${t('✓ المميزات')}</h4>
          <ul>${s.pros.map((p) => `<li>${p}</li>`).join('')}</ul>
        </div>
        <div class="pc-box bad">
          <h4>${t('✕ العيوب')}</h4>
          <ul>${s.cons.map((c) => `<li>${c}</li>`).join('')}</ul>
        </div>
      </div>

      <h3 class="detail-sub">${t('حرق السعرات حسب الوزن')}</h3>
      <table class="info-table">
        <thead><tr><th>${t('الوزن')}</th>${weights.map((w) => `<th>${w} ${kg}</th>`).join('')}</tr></thead>
        <tbody>
          <tr>
            <td>${t('30 دقيقة')}</td>
            ${weights.map((w) => `<td>${SS.sportCalories(s.met, w, 30)} ${kcal}</td>`).join('')}
          </tr>
          <tr>
            <td>${t('60 دقيقة')}</td>
            ${weights.map((w) => `<td>${SS.sportCalories(s.met, w, 60)} ${kcal}</td>`).join('')}
          </tr>
        </tbody>
      </table>
      <p class="muted" style="font-size:.72rem;margin-top:6px">${t('* تقديري وفق شدة الأداء ووزن الجسم، وبيختلف من شخص لآخر.')}</p>

      <h3 class="detail-sub">${t('المعدات والمكان والتكلفة')}</h3>
      <table class="info-table">
        <tbody>
          <tr><th>${t('المعدات المطلوبة')}</th><td>${s.equip}</td></tr>
          <tr><th>${t('التكلفة التقريبية')}</th><td>${costLabel[s.cost]}</td></tr>
          <tr><th>${t('المكان')}</th><td>${settingLabel(s.setting)}</td></tr>
          <tr><th>${t('السن المناسب للبداية')}</th><td>${s.minAge}+ ${isEn() ? 'years' : 'سنة'}</td></tr>
          <tr><th>${t('الأهداف الأنسب')}</th><td>${goals.slice(0, 3).map((g) => goalNames[g]).join(' • ')}</td></tr>
        </tbody>
      </table>

      <h3 class="detail-sub">${t('العضلات المستهدفة')}</h3>
      <div class="sport-meta">${s.muscles.map((m) => `<span class="tag accent">${m}</span>`).join('')}</div>

      <h3 class="detail-sub">${t('نصائح للمبتدئين')}</h3>
      <ul class="tip-list">
        ${s.tips.map((tip, i) => `<li><span class="tn">${String(i + 1).padStart(2, '0')}</span><span>${tip}</span></li>`).join('')}
      </ul>

      <div class="note-box mt-2"><span class="ni">🚀</span><div><b>${t('أول خطوة:')}</b> ${s.intro}</div></div>

      <div class="modal-actions">
        <a class="btn btn-primary" href="workouts.html">${t('🏋️ اعمل خطة تمرين')}</a>
        <a class="btn btn-ghost" href="nutrition.html#calculator">${t('🧮 احسب سعراتك')}</a>
        <button class="btn btn-ghost" type="button" data-ask="${isEn() ? 'Tell me about ' + s.name : 'كل حاجة عن ' + s.name}" data-close-modal>${t('💬 اسأل الكوتش')}</button>
      </div>`;

    modal.open();
    const card = $('.modal-card', modal.el);
    if (card) card.scrollTop = 0;
  }

  /* البحث والفلترة */
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.q = searchInput.value;
      render();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      render();
    });
  }
  if (chipsWrap) {
    if (state.filter !== 'all') {
      chipsWrap.querySelectorAll('.chip').forEach((c) => {
        c.classList.toggle('active', c.getAttribute('data-filter') === state.filter);
      });
    }
    chipsWrap.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      state.filter = chip.getAttribute('data-filter');
      chipsWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      render();
    });
  }
  const resetBtn = $('#resetFilters');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.q = '';
      state.filter = 'all';
      state.sort = 'default';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'default';
      if (chipsWrap) chipsWrap.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c.getAttribute('data-filter') === 'all'));
      render();
    });
  }

  /* التفاعل مع الكروت */
  grid.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.getAttribute('data-fav');
      const nowFav = SS.toggleFavorite(id);
      if (nowFav) favorites.add(id); else favorites.delete(id);
      toast(nowFav ? t('أضيفت للمفضلة ❤️') : t('اتشالت من المفضلة'), nowFav ? '❤️' : '🤍');
      render();
      return;
    }
    const card = e.target.closest('.sport-card');
    if (card) openSport(card.getAttribute('data-id'));
  });

  grid.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('sport-card')) {
      e.preventDefault();
      openSport(e.target.getAttribute('data-id'));
    }
  });

  /* فتح الرياضة من الرابط #id */
  function openFromHash() {
    const id = (location.hash || '').replace('#', '').trim();
    if (!id) return;
    if (sports.some((s) => s.id === id)) {
      setTimeout(() => openSport(id), 120);
      const card = grid.querySelector(`[data-id="${id}"]`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
  window.addEventListener('hashchange', openFromHash);

  render();
  openFromHash();
})();
