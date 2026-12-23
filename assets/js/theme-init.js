/* Sport Start — تطبيق مبكر للثيم واللغة قبل رسم الصفحة (بدون inline scripts) */
(function () {
  try {
    var root = document.documentElement;
    var t = JSON.parse(localStorage.getItem('ss_theme'));
    if (t === 'light' || t === 'dark') root.dataset.theme = t;
    var q = new URLSearchParams(location.search).get('lang');
    var l = (q === 'en' || q === 'ar') ? q : JSON.parse(localStorage.getItem('ss_lang'));
    if (l === 'en') { root.lang = 'en'; root.dir = 'ltr'; }
    else if (l === 'ar') { root.lang = 'ar'; root.dir = 'rtl'; }
  } catch (e) {}
})();
