#!/usr/bin/env node
/*
 * Bouwt de site: teksten.yml + src/template.html -> dist/
 * Bewust zonder externe pakketten (geen npm install), zodat er niets
 * van buitenaf in de site kan meeliften.
 * Klopt er iets niet in teksten.yml, dan stopt de build met een duidelijke
 * melding en blijft de vorige versie online.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const fail = (m) => { console.error('\nFOUT in teksten.yml: ' + m + '\n'); process.exit(1); };

/* ---- teksten.yml lezen: "naam: tekst", inspringen met 2 spaties ---- */
function parse(text) {
  const out = {};
  const stack = [{ indent: -1, obj: out }];
  text.split(/\r?\n/).forEach((raw, n) => {
    const line = raw.replace(/\t/g, '  ');
    if (!line.trim() || line.trim().startsWith('#')) return;
    const m = line.match(/^(\s*)([A-Za-z0-9_]+):(?:\s+(.*))?$/);
    if (!m) fail(`regel ${n + 1} begrijp ik niet: "${raw.trim()}". Elke regel is "naam: tekst".`);
    const indent = m[1].length, key = m[2];
    let val = m[3] === undefined ? undefined : m[3].trim();
    while (stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    if (val === undefined || val === '') {
      parent[key] = {};
      stack.push({ indent, obj: parent[key] });
      return;
    }
    const q = val[0];
    if (q === '"' || q === "'") {
      if (val.length < 2 || val[val.length - 1] !== q) fail(`regel ${n + 1} ("${key}"): het aanhalingsteken aan het eind ontbreekt.`);
      val = val.slice(1, -1);
      if (q === '"') val = val.replace(/\\"/g, '"');
    }
    parent[key] = val;
  });
  return out;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const accent = (s) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
const get = (obj, key) => key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);

const t = parse(fs.readFileSync(path.join(root, 'teksten.yml'), 'utf8'));

/* ---- controles op instellingen ---- */
const inst = t.instellingen || {};
if (!/^https:\/\/calendly\.com\/[A-Za-z0-9_\-\/]+$/.test(inst.calendly || '')) fail('instellingen.calendly moet een https://calendly.com/... link zijn.');
if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(inst.email || '')) fail('instellingen.email is geen geldig e-mailadres.');
if (!/^[A-Za-z0-9\-]{8,64}$/.test(inst.web3forms_sleutel || '')) fail('instellingen.web3forms_sleutel heeft vreemde tekens.');
if (/VUL-HIER/.test(inst.web3forms_sleutel)) console.warn('LET OP: de Web3Forms-sleutel is nog niet ingevuld. Formulieren versturen nog niets.');

/* ---- afgeleide waarden (al veilig gemaakt, gaan zonder extra bewerking de pagina in) ---- */
const raw = {};
raw['hero.aria'] = esc([t.hero.regel1, t.hero.regel2, t.hero.regel3_voor, t.hero.regel3_accent].join(' ') + t.hero.regel3_na);
raw['trainer.merken_html'] = String(t.trainer.merken).split(',').map((s) => s.trim()).filter(Boolean).map((s) => `<li>${esc(s)}</li>`).join('');
for (const k of ['cijfer1', 'cijfer2', 'cijfer3']) {
  const m = String(t.cijfers[k]).match(/^(\d+)(?:,(\d+))?(\D*)$/);
  if (!m) fail(`cijfers.${k} moet een getal zijn zoals 9,2 of 70+.`);
  let a = `data-to="${m[1]}${m[2] ? '.' + m[2] : ''}"`;
  if (m[2]) a += ` data-dec="${m[2].length}"`;
  if (m[3]) a += ` data-suf="${esc(m[3])}"`;
  raw[`cijfers.${k}_attr`] = a;
}
const f = t.formulieren;
raw['formulieren.json'] = JSON.stringify({
  workshop: { titel: f.workshop.titel, intro: f.workshop.intro },
  contact: { titel: f.contact.titel, intro: f.contact.intro },
  offerte: { titel: f.offerte.titel, intro: f.offerte.intro },
  fout: f.fout,
}).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

/* ---- template vullen ---- */
const missing = [];
const html = fs.readFileSync(path.join(src, 'template.html'), 'utf8').replace(/\{\{([a-z0-9_.]+)\}\}/gi, (_, key) => {
  if (key in raw) return raw[key];
  const v = get(t, key);
  if (typeof v !== 'string') { missing.push(key); return ''; }
  return accent(esc(v));
});
if (missing.length) fail('deze teksten ontbreken: ' + missing.join(', ') + '. Is er een naam of inspringing veranderd?');

/* ---- dist/ opbouwen ---- */
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'index.html'), html);
for (const name of ['style.css', 'site.js', 'head.js', 'forms.js', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'CNAME']) {
  fs.copyFileSync(path.join(src, name), path.join(dist, name));
}
for (const dir of ['img', 'fonts', 'apps']) fs.cpSync(path.join(src, dir), path.join(dist, dir), { recursive: true });
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'));
console.log('Klaar: dist/ gebouwd (' + Math.round(html.length / 1024) + ' kB html).');
