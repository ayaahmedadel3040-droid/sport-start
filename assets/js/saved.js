/* =========================================================
   Sport Start — صفحة الخطط المحفوظة
   عرض وحذف الخطط من جدول workout_plans (Supabase) بأمان
   كل النصوص تُعرض عبر DOM APIs / textContent بدون innerHTML.
   ========================================================= */
(function () {
  'use strict';

  const list = document.getElementById('list');
  if (!list) return;

  function T(key, vars) {
    if (typeof window.SSBOT_T === 'function') return window.SSBOT_T(key, vars);
    return key;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function loginUrl() {
    if (window.SSBotActions && typeof window.SSBotActions.loginUrl === 'function') {
      return window.SSBotActions.loginUrl('saved.html');
    }
    return './login.html?next=saved.html';
  }

  function messageCard(text, link) {
    const card = el('div', 'card saved-msg');
    card.appendChild(el('p', '', text));
    if (link) {
      const a = el('a', 'btn btn-primary btn-sm saved-link', link.label);
      a.href = link.href;
      card.appendChild(a);
    }
    return card;
  }

  function daysBlock(plan) {
    const wrap = el('div', 'saved-days');
    if (!Array.isArray(plan)) return wrap;
    plan.forEach(function (day) {
      if (!day || typeof day !== 'object') return;
      const dayEl = el('div', 'saved-day');
      const title = el('b', 'saved-day-title', day.title || '');
      dayEl.appendChild(title);
      const exercises = Array.isArray(day.exercises) ? day.exercises : [];
      if (exercises.length) {
        const ul = el('ul', 'saved-ex-list');
        exercises.forEach(function (ex) {
          if (ex === null || ex === undefined) return;
          const text = typeof ex === 'string' ? ex : (ex.name || ex.text || '');
          if (!text) return;
          ul.appendChild(el('li', '', text));
        });
        if (ul.firstChild) dayEl.appendChild(ul);
      }
      wrap.appendChild(dayEl);
    });
    return wrap;
  }

  function planCard(plan) {
    const card = el('article', 'card saved-card');

    const head = el('div', 'saved-head');
    const title = el('h2', 'saved-title', plan && plan.title ? plan.title : '');
    const del = el('button', 'btn btn-ghost btn-sm saved-del', T('saved.delete'));
    del.type = 'button';
    del.dataset.del = plan && plan.id !== undefined && plan.id !== null ? String(plan.id) : '';
    del.setAttribute('aria-label', T('saved.delete') + ' — ' + (plan && plan.title ? plan.title : ''));
    head.appendChild(title);
    head.appendChild(del);
    card.appendChild(head);
    card.appendChild(daysBlock(plan && plan.plan));
    return card;
  }

  async function render() {
    const sb = window.ssDb;
    clear(list);
    if (!sb) {
      list.appendChild(messageCard(T('saved.noService')));
      return;
    }

    list.setAttribute('aria-busy', 'true');
    list.appendChild(messageCard(T('saved.loading')));

    try {
      const { data: authData, error: authError } = await sb.auth.getUser();
      const user = authData && authData.user;
      if (authError || !user) {
        location.href = loginUrl();
        return;
      }

      const { data, error } = await sb.from('workout_plans')
        .select('id,title,plan')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      clear(list);
      if (error) {
        list.appendChild(messageCard(T('saved.error')));
        return;
      }

      if (!Array.isArray(data) || !data.length) {
        list.appendChild(messageCard(T('saved.empty'), {
          label: T('saved.openWorkouts'),
          href: './workouts.html#generator'
        }));
        return;
      }

      const frag = document.createDocumentFragment();
      data.forEach(function (plan) {
        if (plan && typeof plan === 'object') frag.appendChild(planCard(plan));
      });
      list.appendChild(frag);
    } catch (err) {
      clear(list);
      list.appendChild(messageCard(T('saved.connError')));
    } finally {
      list.removeAttribute('aria-busy');
    }
  }

  list.addEventListener('click', async function (e) {
    const btn = e.target && e.target.closest ? e.target.closest('[data-del]') : null;
    if (!btn || btn.disabled) return;
    const sb = window.ssDb;
    if (!sb) {
      alert(T('saved.noService'));
      return;
    }
    if (!window.confirm(T('saved.confirmDelete'))) return;

    const id = btn.dataset.del;
    if (!id) return;
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = T('saved.deleting');

    try {
      const { data: authData, error: authError } = await sb.auth.getUser();
      const user = authData && authData.user;
      if (authError || !user) {
        alert(T('saved.deleteLogin'));
        location.href = loginUrl();
        return;
      }
      const { error } = await sb.from('workout_plans')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) {
        alert(T('saved.deleteFailed'));
        return;
      }
      await render();
    } catch (err) {
      alert(T('saved.connError'));
    } finally {
      if (btn.isConnected) {
        btn.disabled = false;
        btn.textContent = original;
      }
    }
  });

  render();
})();
