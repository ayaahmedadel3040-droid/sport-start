/* =========================================================
   Sport Start — دليل النوادي والجيمات
   ========================================================= */
(function () {
  const { $, $$, fmt, store, toast, esc, t, isEn } = SS;
  const I18N = window.SSI18N;
  const SEED = (window.SPORT_DATA || { GYMS_SEED: [] }).GYMS_SEED;
  const T = (ar, en) => (isEn() ? en : ar);

  const grid = $('#gymsGrid');
  if (!grid) return;

  const searchInput = $('#gymSearch');
  const citySelect = $('#gymCity');
  const sportSelect = $('#gymSport');
  const sortSelect = $('#gymSort');
  const countEl = $('#gymCount');
  const emptyEl = $('#gymsEmpty');
  const state = { q: '', city: 'all', sport: 'all', sort: 'rating' };

  let custom = store.get('customGyms', []);
  if (!Array.isArray(custom)) custom = [];

  let gyms = [];
  function rebuild() {
    gyms = SEED.concat(custom);
  }

  function toList(value) {
    return String(value || '')
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function sanitizeCustom(list) {
    return list
      .filter((g) => g && g.name && g.city)
      .map((g) => ({
        id: g.id || 'u' + Math.random().toString(36).slice(2, 9),
        name: String(g.name).slice(0, 60),
        city: String(g.city).slice(0, 40),
        area: String(g.area || '').slice(0, 40),
        sports: Array.isArray(g.sports) ? g.sports.map((s) => String(s).slice(0, 30)).slice(0, 8) : toList(g.sports),
        features: Array.isArray(g.features) ? g.features.map((s) => String(s).slice(0, 30)).slice(0, 8) : toList(g.features),
        price: Math.max(0, Number(g.price) || 0),
        phone: String(g.phone || '').slice(0, 20),
        rating: 0,
        demo: false
      }));
  }

  /* القيم المعروضة حسب اللغة */
  const gymName = (g) => (I18N ? I18N.gymName(g) : g.name);
  const gymSports = (g) => (I18N ? I18N.gymSports(g) : g.sports || []);
  const gymFeatures = (g) => (I18N ? I18N.gymFeatures(g) : g.features || []);
  const cityLabel = (city) => t(city);
  const areaLabel = (area) => t(area);

  custom = sanitizeCustom(custom);
  rebuild();

  function populateFilters() {
    if (citySelect) {
      const current = citySelect.value || 'all';
      const cities = Array.from(new Set(gyms.map((g) => g.city).filter(Boolean))).sort((a, b) => a.localeCompare(b, isEn() ? 'en' : 'ar'));
      citySelect.innerHTML = `<option value="all">${T('كل المدن', 'All cities')}</option>` + cities.map((c) => `<option value="${esc(c)}">${esc(cityLabel(c))}</option>`).join('');
      citySelect.value = cities.includes(current) ? current : 'all';
      state.city = citySelect.value;
    }
    if (sportSelect) {
      const current = sportSelect.value || 'all';
      const sports = Array.from(new Set(gyms.flatMap((g) => g.sports || []))).sort((a, b) => a.localeCompare(b, isEn() ? 'en' : 'ar'));
      sportSelect.innerHTML = `<option value="all">${T('كل الرياضات', 'All sports')}</option>` + sports.map((s) => `<option value="${esc(s)}">${esc(t(s))}</option>`).join('');
      sportSelect.value = sports.includes(current) ? current : 'all';
      state.sport = sportSelect.value;
    }
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    let list = gyms.filter((g) => {
      const haystack = [
        g.name, gymName(g), g.city, cityLabel(g.city), g.area, areaLabel(g.area),
        (g.sports || []).join(' '), gymSports(g).join(' '),
        (g.features || []).join(' '), gymFeatures(g).join(' ')
      ].join(' ').toLowerCase();
      if (q && !haystack.includes(q)) return false;
      if (state.city !== 'all' && g.city !== state.city) return false;
      if (state.sport !== 'all' && !(g.sports || []).includes(state.sport)) return false;
      return true;
    });

    if (state.sort === 'price') list = list.slice().sort((a, b) => (a.price || 0) - (b.price || 0));
    else list = list.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }

  function cardHTML(g) {
    const sports = gymSports(g).slice(0, 4);
    const features = gymFeatures(g).slice(0, 4);
    const phone = String(g.phone || '').replace(/[^\d+]/g, '');
    const isCustom = !g.demo;
    const name = gymName(g);

    return `<article class="card gym-card" data-id="${esc(g.id)}">
      <div class="gym-top">
        <div>
          <h3>${esc(name)}</h3>
          <div class="gym-loc">📍 ${esc(g.area ? areaLabel(g.area) + T('، ', ', ') : '')}${esc(cityLabel(g.city))}</div>
        </div>
        ${g.rating > 0 ? `<span class="rating">★ ${Number(g.rating).toFixed(1)}</span>` : ''}
      </div>
      <div>
        ${g.demo
          ? `<span class="demo-badge">${T('بيانات تجريبية', 'Demo data')}</span>`
          : `<span class="demo-badge" style="color:var(--accent);border-color:rgba(198,255,61,.3);background:rgba(198,255,61,.08)">${T('مضاف بواسطتك', 'Added by you')}</span>`}
      </div>
      <div class="gym-features">
        ${sports.map((s) => `<span class="tag accent">${esc(t(s))}</span>`).join('')}
        ${features.map((f) => `<span class="tag">${esc(t(f))}</span>`).join('')}
      </div>
      <div class="gym-foot">
        <div class="price">
          ${g.price > 0 ? `<b>${fmt(g.price)}</b><span> ${T('جنيه / شهر', 'EGP / month')}</span>` : `<span>${T('السعر حسب الاشتراك', 'Price depends on membership')}</span>`}
        </div>
        <div class="wrap-actions">
          ${phone ? `<a class="btn btn-ghost btn-sm" href="tel:${esc(phone)}">${T('📞 اتصل', '📞 Call')}</a>` : ''}
          ${isCustom ? `<button class="btn btn-ghost btn-sm" type="button" data-del="${esc(g.id)}" aria-label="${T('حذف ', 'Delete ')}${esc(name)}">🗑️</button>` : ''}
        </div>
      </div>
    </article>`;
  }

  function render() {
    const list = filtered();
    grid.innerHTML = list.map(cardHTML).join('');
    if (countEl) countEl.textContent = isEn() ? `${list.length} gyms` : `${list.length} نادي`;
    if (emptyEl) emptyEl.classList.toggle('hidden', list.length > 0);
  }

  /* الفلاتر */
  if (searchInput) searchInput.addEventListener('input', () => { state.q = searchInput.value; render(); });
  if (citySelect) citySelect.addEventListener('change', () => { state.city = citySelect.value; render(); });
  if (sportSelect) sportSelect.addEventListener('change', () => { state.sport = sportSelect.value; render(); });
  if (sortSelect) sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; render(); });

  const resetBtn = $('#resetGyms');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.q = ''; state.city = 'all'; state.sport = 'all'; state.sort = 'rating';
      if (searchInput) searchInput.value = '';
      if (citySelect) citySelect.value = 'all';
      if (sportSelect) sportSelect.value = 'all';
      if (sortSelect) sortSelect.value = 'rating';
      render();
    });
  }

  /* إضافة نادي */
  const form = $('#addGymForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#gName').value.trim();
      const city = $('#gCity').value;
      const price = Number($('#gPrice').value);
      if (!name || !city || !price) {
        toast(T('اكتب اسم النادي والمدينة والسعر', 'Enter the gym name, city and price'), '⚠️');
        return;
      }
      const gym = {
        id: 'u' + Date.now(),
        name: name.slice(0, 60),
        city,
        area: $('#gArea').value.trim().slice(0, 40),
        sports: toList($('#gSports').value).slice(0, 8),
        features: toList($('#gFeatures').value).slice(0, 8),
        price,
        phone: $('#gPhone').value.trim().slice(0, 20),
        rating: 0,
        demo: false
      };
      custom.push(gym);
      store.set('customGyms', custom);
      rebuild();
      populateFilters();
      state.q = ''; state.city = 'all'; state.sport = 'all';
      if (searchInput) searchInput.value = '';
      if (citySelect) citySelect.value = 'all';
      if (sportSelect) sportSelect.value = 'all';
      render();
      form.reset();
      toast(T('تمت إضافة النادي للدليل ✅', 'Gym added to the directory ✅'), '🏟️');
      $('#gymsGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* حذف نادي مضاف */
  grid.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (!del) return;
    const id = del.getAttribute('data-del');
    const gym = custom.find((g) => g.id === id);
    if (!gym) return;
    const msg = T(`تحذف "${gym.name}" من الدليل؟`, `Remove "${gym.name}" from the directory?`);
    if (!window.confirm(msg)) return;
    custom = custom.filter((g) => g.id !== id);
    store.set('customGyms', custom);
    rebuild();
    populateFilters();
    render();
    toast(T('تم حذف النادي', 'Gym removed'), '🗑️');
  });

  populateFilters();
  render();
})();
