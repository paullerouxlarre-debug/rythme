/* Retours discrets : sons générés (Web Audio, aucun fichier) et vibration.
   Réglages : prefs.snd et prefs.hap. Rien ne joue sans geste de Paul. */
type Prefs = { snd?: number; hap?: number };
const prefs = (): Prefs => window.__prefs?.() ?? {};

let ac: AudioContext | null = null;
function audio(): AudioContext | null {
  if (!prefs().snd) return null;
  try {
    ac = ac ?? new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    return ac;
  } catch { return null; }
}
function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', at = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

/* iOS 18+ : basculer un interrupteur natif fait vibrer. Sans effet ailleurs. */
let label: HTMLLabelElement | null = null;
export function buzz() {
  if (!prefs().hap) return;
  try {
    if (navigator.vibrate) { navigator.vibrate(8); return; }
    if (!label) {
      const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.id = 'hapsw'; i.tabIndex = -1;
      label = document.createElement('label'); label.htmlFor = 'hapsw'; label.setAttribute('aria-hidden', 'true');
      label.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
      label.append(i); document.body.append(label);
    }
    label.click();
  } catch { /* pas de vibration ici */ }
}

export const tick = () => { tone(1900, 0.025, 0.018, 'square'); buzz(); };
export const hourTick = () => { tone(1250, 0.05, 0.03, 'square'); buzz(); };
export const armed = () => { buzz(); };
export const clack = () => { tone(180, 0.09, 0.07, 'triangle'); tone(660, 0.16, 0.035, 'sine', 0.03); tone(990, 0.22, 0.025, 'sine', 0.09); buzz(); setTimeout(buzz, 90); };
