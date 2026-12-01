/* Démarrage : on charge d'abord les données (IndexedDB ou miroir local), puis l'app. */
import { mount, unmount } from 'svelte';
import { initStore } from './store';
import { start } from 'virtual:legacy';
import n3html from 'virtual:n3';
import Cadran from './ui/Cadran.svelte';
import { buzz } from './feedback';

/* les écrans Svelte vivent dans les vues actuelles : render() prévient avant de redessiner */
let inst: Record<string, unknown> | null = null, seen = false;
window.__cadran = {
  unmount() { if (inst) { void unmount(inst); inst = null; } },
  mount(el: HTMLElement) {
    if (!window.__cadranModel) return;
    const click = (sel: HTMLElement, x: number, y: number) => sel.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
    inst = mount(Cadran, {
      target: el,
      props: {
        model: window.__cadranModel, intro: !seen,
        onpunch: (x: number, y: number) => { const b = document.getElementById('cadPunch'); if (b) click(b, x, y); },
        onact: (act: string, id?: string) => { const b = document.createElement('button'); b.dataset.act = act; if (id) b.dataset.id = id; b.hidden = true; document.body.append(b); click(b, innerWidth / 2, innerHeight / 2); b.remove(); }
      }
    });
    seen = true;
  }
};

window.__n3html = n3html;
window.__buzz = buzz;
initStore().catch(() => { /* sans IndexedDB, l'app lit localStorage comme avant */ }).finally(() => start());
