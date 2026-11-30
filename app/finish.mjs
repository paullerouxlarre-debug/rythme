/* Après « vite build » : produit les deux versions publiées, comme l'ancien src/build.py.
   - dist/rythme.html : page autonome pour l'Artifact Claude
   - index.html       : app installable (PWA) servie par GitHub Pages, + numéro de cache dans sw.js */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let html = fs.readFileSync(path.join(R, 'app/.out/index.html'), 'utf8');
/* vérification de syntaxe des scripts en ligne */
const scripts = [...html.matchAll(/<script type="module"[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length) throw new Error('aucun script dans la page construite');
const tmp = path.join(R, 'app/.out/check.mjs');
fs.writeFileSync(tmp, scripts.join('\n'));
execFileSync('node', ['--check', tmp], { stdio: 'inherit' });
fs.mkdirSync(path.join(R, 'dist'), { recursive: true });
fs.writeFileSync(path.join(R, 'dist/rythme.html'), html);
const head = `<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Rythme">
<meta name="theme-color" content="#DDD2C0" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#17110C" media="(prefers-color-scheme: dark)">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" type="image/png" href="icon-192.png">
`;
let pwa = html.replace('<title>Rythme</title>', '<title>Rythme</title>\n' + head);
const reg = "<script>if('serviceWorker' in navigator&&location.protocol==='https:'){let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl)return;rl=true;location.reload();});addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{window.__swr=r;r.update();}).catch(()=>{}));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.__swr)window.__swr.update();});}</script>\n</body>";
const i = pwa.lastIndexOf('</body>');
pwa = pwa.slice(0, i) + reg + pwa.slice(i + 7);
fs.writeFileSync(path.join(R, 'index.html'), pwa);
const sw = path.join(R, 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const C='rythme-[^']*'/, `const C='rythme-${Math.floor(Date.now() / 1000)}'`));
console.log('OK : index.html et dist/rythme.html construits');
