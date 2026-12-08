const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
const problems = [];
const idsByPage = {};

for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  idsByPage[file] = ids;

  const refs = [
    ...html.matchAll(/(?:href|src)="([^"]+)"/g),
    ...html.matchAll(/href="([^"]+)"/g)
  ].map((m) => m[1]);

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|javascript:|data:)/.test(ref) || ref === '#') continue;
    if (ref.startsWith('#')) {
      if (ref.length > 1 && !ids.has(ref.slice(1))) problems.push(`${file}: anchor ${ref} not found`);
      continue;
    }
    const [filePart, hash] = ref.split('#');
    const target = path.join(root, filePart);
    if (!fs.existsSync(target)) { problems.push(`${file}: missing ${ref}`); continue; }
    if (hash && filePart.endsWith('.html')) {
      const targetHtml = fs.readFileSync(target, 'utf8');
      if (!new RegExp(`id="${hash}"`).test(targetHtml)) problems.push(`${file}: ${ref} anchor missing`);
    }
  }
}

/* تحقق من معرفات السكربتات المطلوبة داخل JS: document.querySelector('#x') */
for (const file of fs.readdirSync(path.join(root, 'assets', 'js'))) {
  if (!file.endsWith('.js')) continue;
  const js = fs.readFileSync(path.join(root, 'assets', 'js', file), 'utf8');
  const sels = [...js.matchAll(/[^a-zA-Z](\$\$?)\(['"]#([A-Za-z][\w-]*)['"]/g)].map((m) => m[2]);
  for (const id of new Set(sels)) {
    const pagesWithScript = htmlFiles.filter((h) => fs.readFileSync(path.join(root, h), 'utf8').includes(file));
    for (const page of pagesWithScript) {
      if (idsByPage[page] && !idsByPage[page].has(id)) {
        // may legitimately be optional; report for review
        problems.push(`${file}: #${id} used but absent on ${page}`);
      }
    }
  }
}

const pages = htmlFiles.map((f) => {
  const html = fs.readFileSync(path.join(root, f), 'utf8');
  return {
    file: f,
    lang: /<html[^>]*lang="ar"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="ar"/.test(html),
    scripts: [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]),
    css: [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]),
    themeInit: html.includes("localStorage.getItem('ss_theme')")
  };
});

console.log(JSON.stringify({ pages, problems }, null, 2));
