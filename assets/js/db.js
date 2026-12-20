/* Sport Start — عميل Supabase موحّد (يتطلب config.js ثم مكتبة supabase-js) */
(function () {
  const cfg = window.SS_CONFIG || {};
  if (!window.supabase || !cfg.SUPABASE_URL || !cfg.SUPABASE_KEY) {
    console.error('Supabase configuration is missing.');
    return;
  }
  if (!window.ssDb) {
    window.ssDb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
  }
})();
