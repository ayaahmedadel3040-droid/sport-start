/* =========================================================
   Sport Start — الصفحة الرئيسية / Home page
   ========================================================= */
(function () {
  const { $, sportById, sportCalories, t } = SS;
  const wrap = $('#homeSports');
  if (!wrap) return;

  const ids = ['football', 'swimming', 'running', 'bodybuilding', 'basketball', 'yoga'];
  const goalLabel = (key) => t({ loss: 'خسارة وزن', muscle: 'بناء عضلات', fitness: 'لياقة', fun: 'متعة', health: 'صحة' }[key] || 'لياقة');
  const settingLabel = (s) => (s.setting === 'indoor' ? t('داخل صالة') : s.setting === 'outdoor' ? t('هواء طلق') : t('داخل وخارج'));

  wrap.innerHTML = ids.map((id, i) => {
    const s = sportById(id);
    if (!s) return '';
    const topGoal = Object.keys(s.goals).sort((a, b) => s.goals[b] - s.goals[a])[0];
    return `
      <a class="sport-card reveal" href="sports.html#${s.id}" style="transition-delay:${i * 45}ms">
        <div class="sport-top">
          <div class="sport-icon">${s.icon}</div>
          <span class="tag ${s.type === 'team' ? '' : 'accent'}">${s.type === 'team' ? t('جماعية') : t('فردية')}</span>
        </div>
        <h3>${s.name}</h3>
        <p class="desc">${s.desc}</p>
        <div class="sport-meta">
          <span class="tag">${goalLabel(topGoal)}</span>
          <span class="tag">${settingLabel(s)}</span>
        </div>
        <div class="sport-foot">
          <span class="kcal">🔥 <b>${sportCalories(s.met, 70, 30)}</b> ${t('سعرة/30د')}</span>
          <span class="link-more">${t('التفاصيل')} ←</span>
        </div>
      </a>`;
  }).join('');

  /* إعادة تشغيل الظهور التدريجي للكروت الجديدة */
  const revealEls = wrap.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }
})();
