/* Sport Start — إعدادات Supabase العامة (publishable/anon key فقط، للاستخدام في المتصفح) */
(function () {
  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
  const siteUrl = isHttp
    ? new URL('./', location.href).href.replace(/\/$/, '')
    : 'https://ayaahmedadel3040-droid.github.io/sport-start';

  window.SS_CONFIG = Object.freeze({
    SUPABASE_URL: 'https://xpcmgkjsvnogrrsbjwyj.supabase.co',
    SUPABASE_KEY: 'sb_publishable_uOJUKCo9OOPsl_pm91mQXQ_PZ0j7H97',
    SITE_URL: siteUrl
  });
})();
