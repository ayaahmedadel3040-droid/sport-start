/* =========================================================
   Sport Start — حفظ خطة التمرين في جدول workout_plans
   ========================================================= */
(function () {
  'use strict';

  const btn = document.getElementById('savePlan');
  if (!btn) return;

  function T(key, vars) {
    if (typeof window.SSBOT_T === 'function') return window.SSBOT_T(key, vars);
    return key;
  }

  function isEn() {
    try {
      if (window.SSI18N && typeof window.SSI18N.isEn === 'boolean') return window.SSI18N.isEn;
    } catch (e) {}
    return document.documentElement.lang === 'en';
  }

  let busy = false;

  btn.addEventListener('click', async function () {
    if (busy) return;
    const sb = window.ssDb;
    if (!sb) {
      alert(T('saved.noService'));
      return;
    }

    busy = true;
    const originalLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = T('plan.saving');

    try {
      const { data: authData, error: authError } = await sb.auth.getUser();
      const user = authData && authData.user;
      if (authError || !user) {
        alert(T('plan.loginRequired'));
        const next = 'workouts.html#generator';
        if (window.SSBotActions && typeof window.SSBotActions.loginUrl === 'function') {
          location.href = window.SSBotActions.loginUrl(next);
        } else {
          location.href = './login.html?next=' + encodeURIComponent(next);
        }
        return;
      }

      const days = Array.from(document.querySelectorAll('#workoutResult .day-card')).map(function (card) {
        const titleEl = card.querySelector('.day-head b');
        const exercises = Array.from(card.querySelectorAll('.ex-name')).map(function (e) {
          return e.textContent.trim();
        });
        return {
          title: titleEl ? titleEl.textContent.trim() : '',
          exercises: exercises
        };
      }).filter(function (day) { return day.title || day.exercises.length; });

      if (!days.length) {
        alert(T('plan.noPlan'));
        return;
      }

      const goalEl = document.getElementById('wGoal');
      const levelEl = document.getElementById('wLevel');
      const daysEl = document.getElementById('wDays');
      const placeEl = document.querySelector('#wPlace .active') || document.querySelector('#wPlace [aria-pressed="true"]');
      const place = placeEl ? (placeEl.dataset.value || placeEl.textContent.trim()) : '';
      const date = new Date().toLocaleDateString(isEn() ? 'en-GB' : 'ar-EG');

      const { error } = await sb.from('workout_plans').insert({
        user_id: user.id,
        title: T('plan.title', { date: date }),
        goal: goalEl ? goalEl.value : '',
        level: levelEl ? levelEl.value : '',
        days: daysEl ? Number(daysEl.value) : days.length,
        place: place,
        plan: days
      });

      if (error) {
        alert(T('plan.saveFailed'));
        return;
      }
      alert(T('plan.savedOk'));
    } catch (err) {
      alert(T('plan.connError'));
    } finally {
      busy = false;
      btn.disabled = false;
      btn.textContent = originalLabel;
    }
  });
})();
