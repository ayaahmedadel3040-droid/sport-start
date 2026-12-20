/*
 * Sport Start — توليد إعدادات المتصفح من متغيرات البيئة
 * يقرأ .env ثم .env.local (بقيم .env.local أولوية) ويولد assets/js/config.js.
 * المتصفح لا يستطيع قراءة ملفات .env مباشرة لأن المشروع Static بدون Bundler،
 * لذلك هذا الملف هو خطوة الـ build الوحيدة المطلوبة قبل التشغيل/النشر.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function parseEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const result = {};
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[match[1]] = value;
  }
  return result;
}

const env = {
  ...parseEnvFile(path.join(root, '.env')),
  ...parseEnvFile(path.join(root, '.env.local'))
};

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_KEY in .env/.env.local');
  process.exit(1);
}

let parsedUrl;
try {
  parsedUrl = new URL(supabaseUrl);
} catch (err) {
  console.error('VITE_SUPABASE_URL is not a valid URL');
  process.exit(1);
}
if (parsedUrl.protocol !== 'https:') {
  console.error('VITE_SUPABASE_URL must use https://');
  process.exit(1);
}

const output = `/* AUTO-GENERATED FILE — do not edit or commit. Run: node tools/generate-config.js */
(function () {
  const PRODUCTION_SITE = 'https://ayaahmedadel3040-droid.github.io/sport-start';
  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
  const siteUrl = isHttp
    ? new URL('./', location.href).href.replace(/\\/$/, '')
    : PRODUCTION_SITE;

  window.SS_CONFIG = Object.freeze({
    SUPABASE_URL: ${JSON.stringify(supabaseUrl)},
    SUPABASE_KEY: ${JSON.stringify(supabaseKey)},
    SITE_URL: siteUrl
  });
})();
`;

fs.writeFileSync(path.join(root, 'assets', 'js', 'config.js'), output, 'utf8');
console.log('Generated assets/js/config.js from environment variables.');
