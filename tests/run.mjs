/* Tests de Rythme : node tests/run.mjs
   - données : l'ancien format se charge sans perte, IndexedDB prend le relais, copie complète aller-retour
   - écrans : chaque onglet s'affiche sans erreur ni débordement, en clair et en sombre (390 × 844)
   - avec BASE=chemin/vers/ancienne.html : copie complète et écrans identiques entre l'ancienne et la nouvelle version */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const NEW = path.join(ROOT, 'dist/rythme.html');
const BASE = process.env.BASE || '';
const OUT = process.env.OUT || path.join(ROOT, 'tests/.out');
fs.mkdirSync(OUT, { recursive: true });
const FIX = fs.readFileSync(path.join(ROOT, 'tests/fixtures/ancien-format.json'), 'utf8');
const NOW = new Date('2026-11-30T14:20:00+01:00');
const TABS = ['today', 'plan', 'sport', 'food', 'money'];

/* serveur local : même origine pour l'ancienne et la nouvelle version, donc même stockage */
const pages = { '/new.html': NEW, '/vide.html': null, ...(BASE ? { '/old.html': BASE } : {}) };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/vide.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><title>vide</title>'); }
  const f = pages[u]; if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(fs.readFileSync(f, 'utf8').replace(/env\(safe-area-inset-top,\s*0px\)/g, '59px')); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = p => `http://127.0.0.1:${srv.address().port}${p}`;

let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});

async function ctx(dark = false) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', timezoneId: 'Europe/Paris', locale: 'fr-FR', acceptDownloads: true });
  const p = await c.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.clock.install({ time: NOW });
  return { c, p };
}
async function seed(p, dark) {
  await p.goto(url('/vide.html'));
  await p.evaluate(async ([fix, dark]) => {
    localStorage.clear();
    for (const n of ['rythme_db', 'rythme_safe', 'rythme_files']) await new Promise(r => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
    const R = JSON.parse(fix); R.prefs.n3 = 0; R.prefs.theme = dark ? 'dark' : 'light'; localStorage.setItem('rythme_v4', JSON.stringify(R));
    const d = await new Promise(r => { const q = indexedDB.open('rythme_files', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => r(q.result); });
    await new Promise(r => { const t = d.transaction('f', 'readwrite'); t.objectStore('f').put(new Blob(['%PDF-1.4 A'], { type: 'application/pdf' }), 'pdfA'); t.objectStore('f').put(new Blob(['%PDF-1.4 B'], { type: 'application/pdf' }), 'pdfB'); t.oncomplete = () => { d.close(); r(); }; });
  }, [FIX, dark]);
}
const counts = p => p.evaluate(() => { const r = JSON.parse(localStorage.getItem('rythme_v4')); const d = r.profiles[0].data;
  return { w: d.workouts.length, s: Object.keys(d.steps).length, wl: d.wlog.length, e: d.events.length, j: Object.keys(d.work.days).length, i: d.incomes.length, p: d.pays.length, l: d.lines.length, jeu: !!(d.archive && d.archive.jeu), hold: !!(d.archive && d.archive.holdings), game: 'game' in d }; });
const idbR = p => p.evaluate(() => new Promise(res => { const q = indexedDB.open('rythme_db', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv');
  q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('R'); g.onsuccess = () => res(g.result || null); }; }));
async function fullCopy(p, name) {
  await p.evaluate(() => document.querySelector('[data-act=settings]').click()); await p.waitForTimeout(300);
  const dl = p.waitForEvent('download', { timeout: 8000 });
  await p.evaluate(() => document.querySelector('[data-act=vfull]').click());
  const f = await dl; const out = path.join(OUT, name); await f.saveAs(out);
  await p.evaluate(() => { const b = document.querySelector('[data-act=closeset]'); b && b.click(); }); await p.waitForTimeout(200);
  return JSON.parse(fs.readFileSync(out, 'utf8'));
}
/* comparaison du contenu, indépendante de l'ordre des clés */
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const norm = c => { const R = structuredClone(c.R); delete R.prefs.lastFull; return canon({ R, files: c.files }); };

/* ---------- 1. données ---------- */
console.log('Données');
{
  const { c, p } = await ctx();
  await seed(p, false);
  await p.goto(url('/new.html')); await p.waitForTimeout(900);
  const n = await counts(p);
  ok(n.w === 25 && n.s === 60 && n.wl === 20 && n.e === 4 && n.i === 11 && n.p === 2 && n.l === 3 && n.j > 20, 'ancien format chargé sans perte ' + JSON.stringify(n));
  ok(n.jeu && n.hold && !n.game, 'jeu et anciens champs rangés dans archive');
  const rec = await idbR(p);
  ok(rec && rec.raw && JSON.parse(rec.raw).profiles[0].data.workouts.length === 25, 'données recopiées dans IndexedDB');
  /* Safari efface localStorage (ou il est plein) : IndexedDB prend le relais */
  await p.goto(url('/vide.html'));
  await p.evaluate(() => { localStorage.removeItem('rythme_v4'); localStorage.removeItem('rythme_saved_at'); });
  await p.goto(url('/new.html')); await p.waitForTimeout(900);
  ok((await counts(p)).w === 25, 'localStorage vidé : tout revient depuis IndexedDB');
  /* localStorage plus ancien qu'IndexedDB : la version la plus récente gagne */
  /* localStorage écrit par cette version (empreinte valide) mais plus ancien, comme quand il est plein */
  await p.goto(url('/vide.html'));
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('rythme_v4')); r.profiles[0].data.workouts = r.profiles[0].data.workouts.slice(0, 3); const j = JSON.stringify(r);
    let h = 0x811c9dc5; for (let i = 0; i < j.length; i++) { h ^= j.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    localStorage.setItem('rythme_v4', j); localStorage.setItem('rythme_saved_at', '1'); localStorage.setItem('rythme_saved_sig', (h >>> 0).toString(36) + ':' + j.length); });
  await p.goto(url('/new.html')); await p.waitForTimeout(900);
  ok((await counts(p)).w === 25, 'localStorage périmé : la copie la plus récente (IndexedDB) gagne');
  /* une ancienne version (sans empreinte) modifie localStorage après coup : ses ajouts ne sont pas écrasés */
  await p.goto(url('/vide.html'));
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('rythme_v4')); r.profiles[0].data.workouts.push({ id: 'old', date: '2026-11-30', type: 'course', rpe: 6, min: 30 }); localStorage.setItem('rythme_v4', JSON.stringify(r)); });
  await p.goto(url('/new.html')); await p.waitForTimeout(900);
  ok((await counts(p)).w === 26, 'ajout fait dans une ancienne version : gardé');
  /* copie complète, tout effacer, restaurer */
  const A = await fullCopy(p, 'copie-a.json');
  ok(Object.keys(A.files).length === 2 && A.R.profiles[0].data.archive.jeu, 'copie complète : PDF et jeu inclus');
  await p.goto(url('/vide.html'));
  await p.evaluate(async () => { localStorage.clear(); for (const n of ['rythme_db', 'rythme_files']) await new Promise(r => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); }); });
  await p.goto(url('/new.html')); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('[data-act=settings]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => { const d = document.querySelector('[data-keep=sgdata]'); d.open = true; });
  await p.setInputFiles('#rs-f', path.join(OUT, 'copie-a.json'));
  await p.evaluate(() => document.querySelector('[data-act=restore]').click()); await p.waitForTimeout(1200);
  const B = await fullCopy(p, 'copie-b.json');
  ok(JSON.stringify(norm(A)) === JSON.stringify(norm(B)), 'restauration : copie identique à l\'originale');
  ok(!p.errs.length, 'aucune erreur ' + p.errs.join(' | '));
  await c.close();
}

/* ---------- 2. écrans ---------- */
console.log('Écrans');
const shoot = async (page, dark, tag) => {
  const { c, p } = await ctx(dark); await seed(p, dark);
  await p.goto(url(page)); await p.waitForTimeout(900);
  const shots = {};
  for (const t of TABS) {
    await p.evaluate(t => document.querySelector(`.tab[data-id=${t}]`).click(), t); await p.waitForTimeout(500);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);
    const f = path.join(OUT, `${tag}-${dark ? 'sombre' : 'clair'}-${t}.png`); await p.screenshot({ path: f, fullPage: true }); shots[t] = f;
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${tag} ${dark ? 'sombre' : 'clair'} ${t} : pas de débordement`);
  }
  ok(!p.errs.length, `${tag} ${dark ? 'sombre' : 'clair'} : aucune erreur ${p.errs.join(' | ')}`);
  await c.close(); return shots;
};
for (const dark of [false, true]) {
  const N = await shoot('/new.html', dark, 'nouveau');
  if (BASE) {
    const O = await shoot('/old.html', dark, 'ancien');
    for (const t of TABS) {
      const a = PNG.sync.read(fs.readFileSync(O[t])), b = PNG.sync.read(fs.readFileSync(N[t]));
      if (a.width !== b.width || a.height !== b.height) { ok(false, `${t} ${dark ? 'sombre' : 'clair'} : taille différente ${a.height} / ${b.height}`); continue; }
      const diff = new PNG({ width: a.width, height: a.height });
      const px = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
      if (px) fs.writeFileSync(path.join(OUT, `diff-${dark ? 'sombre' : 'clair'}-${t}.png`), PNG.sync.write(diff));
      ok(px / (a.width * a.height) < 0.001, `${t} ${dark ? 'sombre' : 'clair'} : identique à l'ancienne version (${px} px différents)`);
    }
  }
}

/* ---------- 2 bis. cadran d'accueil ---------- */
console.log('Cadran');
for (const dark of [false, true]) {
  const { c, p } = await ctx(dark); await seed(p, dark);
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('rythme_v4')), d = r.profiles[0].data;
    d.work.days['2026-11-30'] = { in: '08:05', lo: '12:10', li: '13:05' };
    d.events.push({ id: 'r', title: 'Réunion', kind: 'Boulot', date: '2026-11-30', time: '15:00', dur: 60 }, { id: 'q', title: 'Padel', kind: 'Sport', date: '2026-11-30', time: '18:30', dur: 90 });
    localStorage.setItem('rythme_v4', JSON.stringify(r)); });
  await p.goto(url('/new.html')); await p.waitForTimeout(1500);
  const txt = () => p.evaluate(() => document.querySelector('.cad .ctr').innerText.replace(/\n+/g, ' | '));
  const out = () => p.evaluate(() => JSON.parse(localStorage.getItem('rythme_v4')).profiles[0].data.work.days['2026-11-30'].out || '');
  ok(/16:4\d/.test(await txt()), 'centre : départ conseillé — ' + await txt());
  await p.screenshot({ path: path.join(OUT, `cadran-${dark ? 'sombre' : 'clair'}.png`) });
  const k = await p.locator('.knob').boundingBox(), tb = await p.locator('nav.tabbar').boundingBox();
  ok(k.y + k.height < tb.y, 'bouton de pointage au-dessus de la barre d\'onglets');
  /* tourner l'anneau jusqu'à 18 h 45 (à droite, un peu plus bas) */
  const g = await p.locator('.dial svg').boundingBox(), cx = g.x + g.width / 2, cy = g.y + g.height / 2, r = g.width * .4;
  const at = m => { const a = m / 1440 * Math.PI * 2 + Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  await p.mouse.move(...at(860)); await p.mouse.down();
  for (let m = 870; m <= 1125; m += 15) await p.mouse.move(...at(m));
  const st = await txt(); await p.screenshot({ path: path.join(OUT, `cadran-tourne-${dark ? 'sombre' : 'clair'}.png`) });
  ok(/padel/i.test(st), 'tourner : on lit ce qui se passe plus tard — ' + st);
  await p.mouse.up(); await p.waitForTimeout(2600);
  ok(/16:4\d/.test(await txt()), 'lâcher : retour à maintenant');
  /* un toucher court ne pointe pas, maintenir pointe */
  const kx = k.x + k.width / 2, ky = k.y + k.height / 2;
  await p.mouse.move(kx, ky); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(250);
  ok(!(await out()), 'toucher court : rien n\'est pointé');
  await p.mouse.down(); await p.waitForTimeout(1100); await p.mouse.up(); await p.waitForTimeout(500);
  ok(/^\d\d:\d\d$/.test(await out()), 'maintenir : départ pointé à ' + await out());
  ok(!p.errs.length, 'aucune erreur ' + p.errs.join(' | '));
  await c.close();
}

/* ---------- 2 ter. interface 3D : vraies données, rien de modifié sans geste ---------- */
console.log('Interface 3D');
{
  const { c, p } = await ctx(); await seed(p, false);
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('rythme_v4')); delete r.prefs.n3; const d = r.profiles[0].data;
    d.work.days['2026-11-30'] = { in: '08:05', lo: '12:10', li: '13:05' };
    d.events.push({ id: 'q', title: 'Padel du lundi', kind: 'Sport', date: '2026-11-23', time: '18:30', dur: 90, rep: 'w', sport: 'padel', done: { '2026-11-23': true } });
    localStorage.setItem('rythme_v4', JSON.stringify(r)); });
  await p.clock.resume().catch(() => {});
  await p.goto(url('/new.html')); await p.clock.runFor(500).catch(() => {});
  await p.waitForSelector(':root[data-n3]', { state: 'attached', timeout: 45000 });
  const f = p.frames().find(x => x !== p.mainFrame()), D = () => p.evaluate(() => JSON.parse(localStorage.getItem('rythme_v4')).profiles[0].data);
  const d0 = await D(); ok(d0.workouts.length === 25 && d0.events.length === 5, 'données chargées sans perte');
  ok(await f.evaluate(() => __R.by('Poids').v === 74.8 && __R.by('Squat').v === null && __R.by('Portefeuille').v === 10000), 'chiffres réels, vides laissés vides');
  const bad = await f.evaluate(async () => { const o = [], R = __R; for (const r of ['boulot', 'sport', 'sante', 'argent']) for (let g = 0; g < R.D[r].g.length; g++) { Object.assign(R.S, { p: 'rub', r, gp: g }); R.draw(true); if (/NaN|undefined|Infinity/.test(document.body.innerText)) o.push(r + g); } R.S.p = 'home'; R.draw(true); return o; });
  ok(!bad.length, 'toutes les rubriques s\'affichent ' + bad);
  await f.evaluate(() => { document.querySelector('[data-a=plus]').click(); document.querySelector('#wi').value = 'Foot jeudi 19h 1h30'; document.querySelector('#sh .wr').requestSubmit(); }); await p.waitForTimeout(300);
  ok((await D()).events.some(e => e.title === 'Foot' && e.date === '2026-12-03' && e.time === '19:00' && e.dur === 90), 'phrase ajoutée au planning');
  await f.evaluate(() => document.querySelector('#say button')?.click()); await p.waitForTimeout(300);
  ok(JSON.stringify((await D()).events) === JSON.stringify(d0.events), 'annuler : planning identique à l\'octet près');
  ok(!p.errs.length, 'aucune erreur ' + p.errs.join(' | '));
  await c.close();
}

/* ---------- réglages dans l'interface 3D ---------- */
console.log('Réglages 3D');
{
  const { c, p } = await ctx(true); await seed(p, true);
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('rythme_v4')); delete r.prefs.n3; localStorage.setItem('rythme_v4', JSON.stringify(r)); });
  await p.clock.resume().catch(() => {});
  await p.goto(url('/new.html')); await p.clock.runFor(500).catch(() => {});
  await p.waitForSelector(':root[data-n3]', { state: 'attached', timeout: 45000 });
  const fr = () => p.frames().find(x => x !== p.mainFrame() && !x.isDetached());
  const R = () => p.evaluate(() => JSON.parse(localStorage.getItem('rythme_v4'))), D = async () => { const r = await R(); return r.profiles.find(x => x.id === r.active).data; };
  const ready = async () => { for (let i = 0; i < 60; i++) { await p.waitForTimeout(250); try { if (await fr().evaluate(() => !!window.__R)) return; } catch { /* en cours */ } } throw new Error('3D non prête'); };
  const open = async k => { await fr().evaluate(k => { const R = __R; Object.assign(R.S, { p: 'set', ms: '', sure: '' }); R.draw(true); document.querySelector('[data-sg=' + k + ']').click(); }, k); await p.waitForTimeout(250); };
  const set = async (k, v) => { await fr().evaluate(([k, v]) => { const i = document.querySelector('[data-cf=' + k + ']'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, [k, v]); await p.waitForTimeout(80); };
  const tap = async s => { await fr().evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(350); };
  await ready();
  for (const z of [1, 1.32]) {
    const bad = await fr().evaluate(z => { const o = []; __R.S.z = z; __R.theme(); for (const k of ['', ...Object.keys(__R.CFG)]) { Object.assign(__R.S, k ? { p: 'cfg', sg: k } : { p: 'set' }); __R.draw(true); const v = document.querySelector('#v'); if (document.documentElement.scrollWidth > innerWidth || v.scrollWidth > v.clientWidth) o.push(k + ' déborde'); if (/undefined|NaN/.test(v.innerText)) o.push(k + ' vide'); v.querySelectorAll('button,.op span,.fi').forEach(e => { const r = e.getBoundingClientRect(); if (r.height < 43.5 || e.scrollWidth > e.clientWidth + 2) o.push(k + ' ' + (e.textContent || e.className).slice(0, 18)); }); document.querySelectorAll('#dock button').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) o.push(k + ' barre'); }); } __R.S.z = 1; __R.theme(); return [...new Set(o)]; }, z);
    ok(!bad.length, 'pages de réglages lisibles, taille ' + z + ' ' + bad.join(', '));
  }
  await open('obj'); for (const [k, v] of [['dayMin', '37'], ['weekSessions', '5'], ['target', '38,5'], ['stepGoal', '8700'], ['stepPct', '22']]) await set(k, v);
  let d = await D(); ok(d.goals.dayMin === 37 && d.goals.weekSessions === 5 && d.work.target === 38.5 && d.stepGoal === 8700 && d.stepPct === 22, 'objectifs enregistrés');
  await set('dayMin', ''); await set('target', 'abc'); await set('stepPct', '300'); d = await D(); ok(d.goals.dayMin === 37 && d.work.target === 38.5 && d.stepPct === 22, 'valeurs impossibles refusées');
  await open('aff'); for (const k of ['hc', 'warm', 'hap']) await tap('[data-tg=' + k + ']');
  let r = await R(); ok(r.prefs.hc === 1 && r.prefs.warm === 1 && r.prefs.hap === 0 && await fr().evaluate(() => document.documentElement.classList.contains('hc')), 'contraste, lumière douce, vibrations');
  await fr().evaluate(() => { const i = [...document.querySelectorAll('input[name=z]')].pop(); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(80);
  ok((await R()).prefs.fs === 1.32 && await fr().evaluate(() => document.documentElement.style.getPropertyValue('--z') === '1.32'), 'taille Maxi gardée et affichée');
  await open('app'); await tap('[data-tg=use]'); ok((await R()).prefs.use === 0, 'journal coupé'); await tap('[data-tg=use]'); await tap('#dock [data-sec=sport]'); await p.waitForTimeout(600);
  ok(/v:3d:/.test(await p.evaluate(() => localStorage.getItem('rythme_usage') || '')), 'journal : gestes de la 3D notés');
  await open('pas'); await set('stepsSync', 'bonjour'); ok(!(await D()).stepsSync, 'lien de Gist invalide refusé'); await set('stepsSync', 'https://gist.github.com/p/0123456789abcdef0123456789abcdef'); await set('runMode', 'add'); d = await D(); ok(/0123456789abcdef/.test(d.stepsSync) && d.runMode === 'add', 'Gist et mode course enregistrés');
  await set('stepsSync', '');
  const nW = (await D()).workouts.length, up = async (k, name, txt) => { await p.frameLocator('#n3').locator('[data-fi=' + k + ']').setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(txt) }); await p.waitForTimeout(900); };
  await open('imp'); const j0 = Object.keys((await D()).work.days).length; await up('hours', 'heures.csv', 'Date;Début;Fin;Pause\n01/09/2025;08:00;17:00;01:00\n02/09/2025;08:00;17:00;01:00\n'); await p.waitForTimeout(2500); ok(Object.keys((await D()).work.days).length === j0 + 2, 'import des heures ' + await fr().evaluate(() => __R.S.ms));
  await up('health', 'export.xml', '<HealthData><Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2026-10-02 08:00:00 +0200" endDate="2026-10-02 08:10:00 +0200" value="4321"/></HealthData>');
  ok((await D()).steps['2026-10-02'] === 4321, 'import Santé'); 
  await up('strava', 'activities.csv', 'Activity Date,Activity Type,Moving Time,Distance\n"Oct 3, 2026, 8:00:00 AM",Run,1800,5.2\n'); ok((await D()).workouts.length === nW + 1, 'import Strava ' + await fr().evaluate(() => __R.S.ms));
  await up('strava', 'activities.csv', 'n\'importe quoi'); ok((await D()).workouts.length === nW + 1, 'fichier illisible : rien ne change');
  await fr().evaluate(() => { const R = __R; R.go({ p: 'stat', st: R.by('Poids'), cmp: null, mo: 11 }); document.querySelector('[data-a=pin]').click(); }); await p.waitForTimeout(300); ok(JSON.stringify((await D()).suivis) === '["Poids"]', 'chiffre suivi enregistré');
  const full = JSON.stringify(await R());
  await open('sauv'); await p.waitForTimeout(500); await tap('[data-c=snap]'); await p.waitForTimeout(500);
  const id = await fr().evaluate(() => document.querySelector('[data-sn]').dataset.sn);
  await open('sauv'); const dl = p.waitForEvent('download', { timeout: 8000 }); await tap('[data-c=full]'); const cp = path.join(OUT, 'copie-3d.json'); await (await dl).saveAs(cp);
  ok(JSON.parse(fs.readFileSync(cp, 'utf8')).rythme === 'copie-complete', 'copie complète depuis la 3D');
  await open('obj'); await set('dayMin', '99');
  await open('sauv'); await p.waitForTimeout(400); await tap(`[data-sn="${id}"]`); ok((await D()).goals.dayMin === 99, 'restaurer demande une confirmation'); await tap(`[data-sn="${id}"]`); await p.waitForTimeout(800); await ready();
  ok((await D()).goals.dayMin === 37 && (await D()).workouts.length === nW + 1, 'copie automatique restaurée'); ok(await fr().evaluate(() => __R.S.pins[0] === 'Poids'), 'chiffres suivis retrouvés');
  await open('obj'); await set('dayMin', '98'); await open('sauv'); await p.frameLocator('#n3').locator('[data-fi=restore]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await p.waitForTimeout(700); ok((await D()).goals.dayMin === 98, 'mauvais fichier de copie refusé');
  await p.frameLocator('#n3').locator('[data-fi=restore]').setInputFiles(cp); await p.waitForTimeout(1200); await ready(); ok((await D()).goals.dayMin === 37, 'copie complète restaurée');
  await open('prof'); await fr().evaluate(() => { document.querySelector('#c-new').value = 'Essai'; }); await tap('[data-c=padd]'); await p.waitForTimeout(600); await ready(); r = await R(); ok(r.profiles.length === 2 && (await D()).workouts.length === 0, 'profil créé, données séparées');
  await open('prof'); await set('name', 'Essai 2'); ok((await R()).profiles.some(x => x.name === 'Essai 2'), 'profil renommé');
  await open('prof'); await tap('[data-c=pdel]'); ok((await R()).profiles.length === 2, 'supprimer demande une confirmation'); await tap('[data-c=pdel]'); await p.waitForTimeout(800); await ready(); ok((await R()).profiles.length === 1 && (await D()).workouts.length === nW + 1, 'profil supprimé, l\'autre intact');
  await open('eff'); await tap('[data-c=wipeprof]'); ok(await p.evaluate(() => !!document.querySelector('#cfm [data-act=cfyes]')) && (await D()).workouts.length === nW + 1, 'effacer demande une confirmation'); await p.evaluate(() => document.querySelector('#cfm [data-act=cfno]').click()); await p.waitForTimeout(400); ok((await D()).workouts.length === nW + 1, 'effacement annulé : rien ne change');
  ok(JSON.parse(full).prefs.fs === (await R()).prefs.fs, 'réglages d\'affichage gardés après restauration');
  await open('imp'); await tap('[data-o="money:rv"]'); ok(await p.evaluate(() => !!document.querySelector('#rv-f')), 'relevé Revolut ouvert'); await p.evaluate(() => document.querySelector('#n3back').click());
  ok(!p.errs.length, 'aucune erreur ' + p.errs.join(' | '));
  for (const k of ['set', 'aff', 'obj', 'sauv', 'imp', 'pas', 'prof', 'app']) { await fr().evaluate(k => { __R.S.z = 1; __R.S.hc = false; __R.theme(); Object.assign(__R.S, k === 'set' ? { p: 'set' } : { p: 'cfg', sg: k, ms: '' }); __R.draw(true); }, k); await p.waitForTimeout(250); await p.screenshot({ path: path.join(OUT, 'reglages-' + k + '.png') }); }
  await c.close();
}

/* ---------- 3. compatibilité ancienne → nouvelle version ---------- */
if (BASE) {
  console.log('Passage de l\'ancienne à la nouvelle version');
  const { c, p } = await ctx(); await seed(p, false);
  await p.goto(url('/old.html')); await p.waitForTimeout(900);
  const A = await fullCopy(p, 'copie-ancienne.json');
  await p.goto(url('/vide.html')); await p.goto(url('/new.html')); await p.waitForTimeout(900);
  const B = await fullCopy(p, 'copie-nouvelle.json');
  const strip = x => { const n = norm(x); n.R.profiles.forEach(pr => { delete pr.data.stepsSyncAt; }); return JSON.stringify(n); };
  ok(strip(A) === strip(B), 'copie complète identique avant et après la mise à jour');
  ok(!p.errs.length, 'aucune erreur ' + p.errs.join(' | '));
  await c.close();
}

await browser.close(); srv.close();
console.log(fails ? `\n${fails} échec(s)` : '\nTout est bon.');
process.exit(fails ? 1 : 0);
