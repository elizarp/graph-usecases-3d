/* Teste de consistência (Node, sem dependências): node tests/check.js
   Falha (exit 1) se faltar qualquer chave de tradução em PT/EN/ES, texto trilíngue em datasets,
   rótulos/relações/propriedades sem tradução, ids quebrados ou arquivos de dados ausentes. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const LANGS = ['pt', 'en', 'es'];
const errors = [];
const err = (m) => errors.push(m);

const win = { I18N: {}, DATASETS: {} };
win.window = win;
const ctx = vm.createContext(win);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });

LANGS.forEach((l) => load(`i18n/${l}.js`));
load('js/dsl.js');
load('js/registry.js');

/* 1) paridade das chaves de UI */
const keys = new Set();
LANGS.forEach((l) => Object.keys(win.I18N[l]).forEach((k) => keys.add(k)));
keys.forEach((k) => LANGS.forEach((l) => {
  const v = win.I18N[l][k];
  if (v == null || String(v).trim() === '') err(`i18n/${l}.js: falta a chave "${k}"`);
}));

/* 2) chaves usadas no código existem */
const srcs = ['index.html', 'js/app.js', 'js/story.js'].map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
const used = new Set();
for (const m of srcs.matchAll(/data-i18n(?:-title|-ph)?="([^"]+)"/g)) used.add(m[1]);
for (const m of srcs.matchAll(/\bt\('([a-zA-Z0-9_.]+)'\)/g)) used.add(m[1]);
for (const m of srcs.matchAll(/'((?:home\.s)|)([1-3])\.(t|d)'/g)) { /* montadas dinamicamente */ }
for (let i = 1; i <= 3; i++) { used.add(`home.s${i}.t`); used.add(`home.s${i}.d`); }
['scenario', 'problem', 'reveal', 'result'].forEach((k) => used.add('bg.' + k));
used.forEach((k) => { if (!k.includes("'") && !keys.has(k)) err(`chave usada no código mas inexistente: "${k}"`); });

/* 3) objetos {pt,en,es} completos */
const isTri = (o) => o && typeof o === 'object' && !Array.isArray(o) && LANGS.some((l) => l in o);
function walk(v, where) {
  if (isTri(v)) {
    LANGS.forEach((l) => { if (!v[l] || !String(v[l]).trim()) err(`${where}: falta "${l}" em ${JSON.stringify(v)}`); });
    return;
  }
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
  else if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k], `${where}.${k}`));
}
walk(win.REGISTRY, 'registry');

const sentences = (s) => (String(s).match(/[.!?](\s|$)/g) || []).length;

/* 4) registro e datasets */
const entries = [];
win.REGISTRY.usecases.forEach((u) => (u.children ? u.children.forEach((c) => entries.push(c)) : entries.push(u)));

entries.forEach((e) => {
  const f = path.join(root, e.file);
  if (!fs.existsSync(f)) return err(`arquivo de dados ausente: ${e.file}`);
  try { load(e.file); } catch (x) { return err(`${e.file}: erro ao executar: ${x.message}`); }
  const ds = win.DATASETS[e.dataset];
  if (!ds) return err(`${e.file}: não registrou window.DATASETS.${e.dataset}`);
  const w = `dataset ${e.dataset}`;
  walk(ds, w);

  const ids = new Set();
  ds.nodes.forEach((n) => {
    if (ids.has(n.id)) err(`${w}: id duplicado "${n.id}"`);
    ids.add(n.id);
    if (!keys.has('label.' + n.label)) err(`${w}: label "${n.label}" sem tradução (label.${n.label})`);
    Object.keys(n.props || {}).forEach((p) => { if (!keys.has('prop.' + p)) err(`${w}: prop "${p}" sem tradução`); });
  });
  ds.links.forEach((l) => {
    if (!ids.has(l.source) || !ids.has(l.target)) err(`${w}: aresta quebrada ${l.source} -> ${l.target}`);
    if (!keys.has('rel.' + l.type)) err(`${w}: relação "${l.type}" sem tradução (rel.${l.type})`);
  });
  const nCore = ds.nodes.length;
  if (nCore < 50 || nCore > 400) err(`${w}: ${nCore} nós (esperado 50 a 400)`);

  ['scenario', 'problem', 'reveal', 'result'].forEach((k) => { if (!ds.background || !ds.background[k]) err(`${w}: background.${k} ausente`); });
  LANGS.forEach((l) => {
    const total = ['scenario', 'problem', 'reveal', 'result'].reduce((a, k) => a + sentences(ds.background[k][l]), 0);
    if (total > 5) err(`${w}: pano de fundo (${l}) tem ${total} frases (máx. 5)`);
    ['problem', 'why'].forEach((k) => { if (sentences(ds[k][l]) > 2) err(`${w}: "${k}" (${l}) passa de 2 frases`); });
  });
  if (!ds.steps || ds.steps.length < 3) err(`${w}: poucos passos`);
  (ds.steps || []).forEach((s, i) => {
    (s.highlight || []).forEach((h) => { if (!ids.has(h)) err(`${w}: passo ${i + 1} destaca id inexistente "${h}"`); });
    if (!s.cypher) err(`${w}: passo ${i + 1} sem Cypher`);
  });
  if (!ds.compare || !ds.compare.table || !ds.compare.table.rows.length) err(`${w}: compare incompleto`);
  ((ds.compare && ds.compare.focus) || []).forEach((h) => { if (!ids.has(h)) err(`${w}: compare.focus id inexistente "${h}"`); });
});

if (errors.length) {
  console.error('✗ ' + errors.length + ' problema(s):\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log(`✓ ok: ${keys.size} chaves × ${LANGS.length} idiomas, ${entries.length} datasets, registro consistente.`);
