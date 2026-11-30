/* Construction de Rythme (phase 2 de la refonte).
   - src/b0.html + src/c*.js restent la source de l'interface actuelle (« legacy »).
   - app/src/*.ts : le nouveau socle (données, démarrage). Les futurs écrans Cadran seront des composants Svelte dans app/src/ui/.
   - Sortie : un seul fichier HTML autonome (app/.out/index.html), repris par app/finish.mjs. */
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
export const LEGACY = ['c1.js','c2.js','c3.js','c4.js','c4b.js','c4c.js','c5.js','c5b.js','c6.js','c6b.js','c6c.js','c8.js','c8b.js','c9.js','c7.js'];
const stamp = (() => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' })); const p = (n: number) => String(n).padStart(2, '0'); return `${p(d.getDate())}/${p(d.getMonth()+1)} ${p(d.getHours())}:${p(d.getMinutes())}`; })();

/* la page : b0.html sans sa balise <script> finale, plus le module de démarrage */
function writeIndex() {
  const b0 = fs.readFileSync(path.join(SRC, 'b0.html'), 'utf8');
  const i = b0.lastIndexOf('<script>');
  if (i < 0) throw new Error('b0.html : balise <script> finale introuvable');
  fs.writeFileSync(path.join(__dirname, 'index.html'), b0.slice(0, i) + '<script type="module" src="./src/main.ts"></script>\n</body>\n</html>\n');
}
writeIndex();

/* l'interface 3D (src/n3.html) embarquée comme texte, montée dans un cadre par c9.js */
function n3(): Plugin {
  const id = 'virtual:n3';
  return { name: 'rythme-n3', resolveId(s) { return s === id ? '\0' + id : null; }, load(s) { if (s !== '\0' + id) return null; const f = path.join(SRC, 'n3.html'); this.addWatchFile(f); return 'export default ' + JSON.stringify(fs.readFileSync(f, 'utf8')).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); } };
}

/* module virtuel : le code actuel, concaténé dans l'ordre, lancé par start() */
function legacy(): Plugin {
  const id = 'virtual:legacy';
  return {
    name: 'rythme-legacy',
    resolveId(s) { return s === id ? '\0' + id : null; },
    load(s) {
      if (s !== '\0' + id) return null;
      LEGACY.forEach(f => this.addWatchFile(path.join(SRC, f)));
      const code = LEGACY.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('').replace(/__BUILD__/g, stamp);
      return 'export function start(){\n' + code + '\n}\n';
    }
  };
}

export default defineConfig({
  root: __dirname,
  plugins: [legacy(), n3(), svelte(), viteSingleFile()],
  build: { outDir: path.join(__dirname, '.out'), emptyOutDir: true, target: 'es2022', minify: 'esbuild', modulePreload: { polyfill: false }, reportCompressedSize: false },
  define: { __STAMP__: JSON.stringify(stamp) }
});
