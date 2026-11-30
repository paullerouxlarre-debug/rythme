<script lang="ts">
  /* Cadran d'accueil : 24 h sur un cercle, minuit en bas, midi en haut.
     - tourner l'anneau : voyager dans la journée, retour à maintenant au lâcher
     - maintenir le bouton : pointer l'étape suivante */
  import { onMount } from 'svelte';
  import { Spring } from 'svelte/motion';
  import { tick, hourTick, armed, clack } from '../feedback';
  import type { Model } from './model';

  let { model, intro = false, onpunch, onact }: { model: () => Model; intro?: boolean; onpunch: (x: number, y: number) => void; onact: (act: string, id?: string) => void } = $props();

  let m = $state(model());
  const reduce = typeof matchMedia === 'function' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.rm === 'reduce');
  const C = 160, R = 128, TAU = Math.PI * 2;
  const tmin = (t: string) => { const [h, x] = t.split(':').map(Number); return h * 60 + x; };
  const hhmm = (n: number) => { const x = ((Math.round(n) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const dur = (n: number) => { const a = Math.max(Math.round(n), 0), h = Math.floor(a / 60), x = a % 60; return h ? `${h} h${x ? ' ' + String(x).padStart(2, '0') : ''}` : `${x} min`; };
  const clock = (n: number) => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}`;
  const ang = (min: number) => (min / 1440) * TAU + Math.PI / 2;
  const pt = (min: number, r: number): [number, number] => [C + r * Math.cos(ang(min)), C + r * Math.sin(ang(min))];
  const arc = (a: number, b: number, r: number) => {
    const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r);
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${b - a > 720 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };

  /* ---- arcs de la journée ---- */
  type Seg = { a: number; b: number; k: string };
  const work = $derived.by<Seg[]>(() => {
    const r = m.rec; if (!r.in) return [];
    const a = tmin(r.in), end = r.out ? tmin(r.out) : m.now, lo = r.lo ? tmin(r.lo) : null, li = r.li ? tmin(r.li) : null;
    const s: Seg[] = [];
    if (lo != null) { s.push({ a, b: Math.max(Math.min(lo, end), a), k: 'done' }); if (li != null && end > li) s.push({ a: li, b: end, k: 'done' }); }
    else s.push({ a, b: Math.max(end, a), k: 'done' });
    return s.filter(x => x.b > x.a);
  });
  const planned = $derived<Seg[]>(m.rec.in && !m.rec.out && m.leave && tmin(m.leave) > m.now ? [{ a: m.now, b: tmin(m.leave), k: 'plan' }] : []);
  const evs = $derived(m.events.filter(e => e.time).map(e => { const a = tmin(e.time); return { ...e, a, b: a + Math.max(e.dur || 30, 15) }; }));
  const allDay = $derived(m.events.filter(e => !e.time));

  /* ---- molette ---- */
  const pos = new Spring(m.now, { stiffness: 0.12, damping: 0.72 });
  let scrub = $state(false), last = 0, back = 0;
  const at = $derived(((Math.round(pos.current) % 1440) + 1440) % 1440);
  function near(v: number) { const c = pos.current; return c + (((v - c + 720) % 1440) + 1440) % 1440 - 720; }
  function angleOf(e: PointerEvent) {
    const b = (e.currentTarget as Element).closest('svg')!.getBoundingClientRect();
    const a = Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) - Math.PI / 2;
    return (((a / TAU) * 1440) % 1440 + 1440) % 1440;
  }
  let grab = 0;
  function down(e: PointerEvent) {
    clearTimeout(back); (e.currentTarget as Element).setPointerCapture(e.pointerId);
    grab = near(angleOf(e)) - pos.current; scrub = true; last = Math.round(pos.current / 15); armed();
  }
  function move(e: PointerEvent) {
    if (!scrub) return;
    const v = near(angleOf(e)) - grab; const snap = Math.round(v / 5) * 5;
    pos.set(snap, { instant: true });
    const d = Math.round(snap / 15); if (d !== last) { (d % 4 === 0 ? hourTick : tick)(); last = d; }
  }
  function up() {
    if (!scrub) return;
    back = window.setTimeout(() => { scrub = false; pos.set(near(m.now), { instant: reduce }); }, 1400);
  }

  /* ---- ce qu'il y a à l'heure pointée ---- */
  const label = $derived.by(() => {
    const t = at;
    const e = evs.find(x => t >= x.a && t < x.b);
    if (e) return { big: hhmm(t), top: e.title, sub: `${hhmm(e.a)} – ${hhmm(e.b)}` };
    const w = [...work, ...planned].find(x => t >= x.a && t <= x.b);
    if (w) return { big: hhmm(t), top: 'Boulot', sub: w.k === 'plan' ? `départ conseillé ${m.leave}` : 'temps pointé' };
    if (m.rec.lo && (m.rec.li ? t < tmin(m.rec.li) : t <= m.now) && t >= tmin(m.rec.lo)) return { big: hhmm(t), top: 'Pause déjeuner', sub: '' };
    const nx = evs.find(x => x.a > t);
    return { big: hhmm(t), top: 'Libre', sub: nx ? `jusqu'à ${hhmm(nx.a)}` : 'jusqu\'à minuit' };
  });
  const head = $derived.by(() => {
    if (m.rec.in && !m.rec.out && m.leave) {
      const left = tmin(m.leave) - m.now;
      return { top: 'Départ conseillé', big: m.leave, sub: left > 0 ? `dans ${dur(left)}` : `objectif dépassé de ${dur(-left)}` };
    }
    const nx = evs.find(x => x.a > m.now), cur = evs.find(x => m.now >= x.a && m.now < x.b);
    if (cur) return { top: cur.title, big: hhmm(cur.b), sub: `fin dans ${dur(cur.b - m.now)}` };
    if (nx) return { top: nx.title, big: hhmm(nx.a), sub: `dans ${dur(nx.a - m.now)}` };
    return { top: m.rec.out ? 'Journée finie' : m.workDay ? 'Pas encore pointé' : 'Journée libre', big: hhmm(m.now), sub: m.rec.out ? `${dur(m.workMin)} pointées` : allDay[0]?.title ?? 'rien de prévu' };
  });
  const show = $derived(scrub ? label : head);

  /* ---- bouton à maintenir ---- */
  const HOLD = 650;
  let hold = $state(0), t0 = 0, raf = 0;
  function start(e: PointerEvent) {
    if (!m.step) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    armed(); t0 = performance.now(); const x = e.clientX, y = e.clientY;
    const loop = (n: number) => { hold = Math.min((n - t0) / HOLD, 1); if (hold < 1) raf = requestAnimationFrame(loop); else { hold = 0; clack(); onpunch(x, y); } };
    raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); hold = 0; }
  function key(e: MouseEvent) { if (e.detail === 0 && m.step) { clack(); onpunch(innerWidth / 2, innerHeight / 2); } }

  onMount(() => {
    const id = setInterval(() => { m = model(); if (!scrub) pos.set(near(m.now), { instant: reduce }); }, 20000);
    return () => { clearInterval(id); clearTimeout(back); cancelAnimationFrame(raf); };
  });

  const gauges = $derived([
    { k: 'Bouger', v: m.move.v, g: m.move.g, t: `${m.move.v} / ${m.move.g} min` },
    { k: 'Séances', v: m.sess.v, g: m.sess.g, t: `${m.sess.v} / ${m.sess.g}` },
    m.workDay || m.rec.in ? { k: 'Boulot', v: m.workMin, g: m.target, t: `${clock(m.workMin)} / ${clock(m.target)}` } : { k: 'Pas', v: m.steps.v, g: m.steps.g, t: m.steps.v.toLocaleString('fr-FR') }
  ]);
  const hp = $derived(pt(pos.current, R));
  const ti = Array.from({ length: 24 }, (_, h) => h);
</script>

<div class="cad" class:scrub class:intro={intro && !reduce}>
  <div class="dial">
    <svg viewBox="0 0 320 320" role="img" aria-label={`${head.top}, ${head.big}, ${head.sub}`}>
      <circle class="trk" cx={C} cy={C} r={R} />
      {#each ti as h}
        {@const [x1, y1] = pt(h * 60, R + 12)}{@const [x2, y2] = pt(h * 60, R + (h % 6 ? 16 : 21))}
        <line class="tk" class:maj={h % 6 === 0} {x1} {y1} {x2} {y2} />
      {/each}
      {#each [0, 6, 12, 18] as h}{@const [x, y] = pt(h * 60, R - 25)}<text class="hl" {x} y={y + 3.6}>{h}</text>{/each}
      {#each planned as s}<path class="seg plan" d={arc(s.a, s.b, R)} />{/each}
      {#each work as s, i}<path class="seg done" style:--i={i} pathLength="1" d={arc(s.a, s.b, R)} />{/each}
      {#each evs as e, i}<path class="ev" style:stroke={e.col} style:--i={i} pathLength="1" d={arc(e.a, Math.min(e.b, 1439), R - 14)} />{/each}
      <g class="hand"><line x1={pt(pos.current, R - 9)[0]} y1={pt(pos.current, R - 9)[1]} x2={pt(pos.current, R + 20)[0]} y2={pt(pos.current, R + 20)[1]} /><circle cx={hp[0]} cy={hp[1]} r="5.5" /></g>
      <path class="grab" d={`M${C} ${C - 156}a156 156 0 1 1 -.01 0ZM${C} ${C - 92}a92 92 0 1 0 .01 0Z`} fill-rule="evenodd"
        role="slider" tabindex="-1" aria-label="Voyager dans la journée" aria-valuenow={at} aria-valuemin={0} aria-valuemax={1439} aria-valuetext={hhmm(at)}
        onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} />
    </svg>
    <div class="ctr" aria-hidden="true">
      {#key scrub}<div class="in"><small>{show.top}</small><b>{show.big}</b><span>{show.sub}</span></div>{/key}
    </div>
  </div>

  <div class="gs">
    {#each gauges as g}
      {@const p = g.g ? Math.min(g.v / g.g, 1) : 0}
      <div class="g"><small>{g.k}</small><div class="bar" aria-hidden="true">{#each Array(12) as _, i}<i class:on={i < Math.round(p * 12)} style:--i={i}></i>{/each}</div><b>{g.t}</b></div>
    {/each}
  </div>

  <div class="ctl">
    <button class="side" onclick={() => onact('gosport')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h2M19 12h2M6 8v8M18 8v8M8 10v4M16 10v4M8 12h8" /></svg><span>Séance</span></button>
    <button class="knob" class:due={m.due === 'now' || m.due === 'late'} class:off={!m.step} disabled={!m.step} style:--h={hold}
      onpointerdown={start} onpointerup={stop} onpointercancel={stop} onpointerleave={stop} onclick={key} oncontextmenu={e => e.preventDefault()}
      aria-label={m.step ? `Maintenir pour pointer : ${m.step.l}` : 'Journée finie'}>
      <svg class="kr" viewBox="0 0 100 100" aria-hidden="true"><circle class="kb" cx="50" cy="50" r="46" /><circle class="kp" cx="50" cy="50" r="46" pathLength="1" /></svg>
      <i class="cap"></i>
    </button>
    <button class="side" onclick={() => onact('tab', 'plan')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16v13H4zM4 10h16M8.5 4v4M15.5 4v4" /></svg><span>Semaine</span></button>
  </div>
  <p class="kl">{m.step ? `Maintenir : ${m.step.l}` : 'Journée pointée'}</p>
</div>

<style>
  .cad { --num: ui-monospace, "SF Mono", Menlo, monospace; display: flex; flex-direction: column; gap: 16px; margin: 0 0 22px; }
  .dial { position: relative; width: min(100%, 322px); margin: 4px auto 0; }
  svg { display: block; width: 100%; overflow: visible; }
  .trk { fill: none; stroke: var(--cd-track); stroke-width: 16; }
  .tk { stroke: var(--faint); stroke-width: 1; opacity: .55; } .tk.maj { stroke: var(--muted); stroke-width: 1.8; opacity: 1; }
  .hl { font: 500 11px var(--num); fill: var(--muted); text-anchor: middle; }
  .seg { fill: none; stroke-width: 16; }
  .seg.done { stroke: var(--cd-lit); } .seg.plan { stroke: var(--cd-lit); opacity: .28; }
  .ev { fill: none; stroke-width: 6; stroke-linecap: round; }
  .intro .seg.done, .intro .ev { stroke-dasharray: 1; animation: draw .9s cubic-bezier(.3, .7, .2, 1) both; animation-delay: calc(.15s + var(--i) * .08s); }
  @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  .hand line { stroke: var(--text); stroke-width: 2; stroke-linecap: round; } .hand circle { fill: var(--text); stroke: var(--base); stroke-width: 2.5; }
  .scrub .hand line { stroke: var(--cd-lit); } .scrub .hand circle { fill: var(--cd-lit); }
  .grab { fill: transparent; touch-action: none; cursor: grab; outline: none; } .scrub .grab { cursor: grabbing; }
  .ctr { position: absolute; inset: 24% 17%; display: flex; align-items: center; justify-content: center; text-align: center; pointer-events: none; }
  .in { display: grid; gap: 3px; animation: inn .28s ease both; max-width: 100%; }
  @keyframes inn { from { opacity: 0; transform: scale(.97); } }
  .ctr small { font: 600 11.5px var(--num); letter-spacing: .05em; text-transform: uppercase; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ctr b { font: 500 46px/1.05 var(--num); letter-spacing: -.04em; color: var(--text); }
  .ctr span { font-size: 14px; color: var(--muted); }
  .gs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
  .g small { display: block; font: 600 11px var(--num); letter-spacing: .05em; text-transform: uppercase; color: var(--muted); }
  .g b { display: block; margin-top: 6px; font: 500 13px var(--num); letter-spacing: -.02em; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bar { display: grid; grid-template-columns: repeat(12, 1fr); gap: 2px; margin-top: 8px; }
  .bar i { height: 12px; border-radius: 1.5px; background: var(--cd-track); } .bar i.on { background: var(--text); }
  .intro .bar i.on { animation: lit .3s ease both; animation-delay: calc(.5s + var(--i) * .03s); }
  @keyframes lit { from { background: var(--cd-track); } }
  .ctl { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 14px; margin-top: 4px; }
  .side { display: flex; flex-direction: column; align-items: center; gap: 5px; min-height: 56px; justify-content: center; border: 0; background: none; color: var(--muted); font: 600 12.5px inherit; font-family: inherit; }
  .side svg { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  .side:active { color: var(--text); }
  .knob { position: relative; width: 104px; height: 104px; border: 0; border-radius: 50%; background: none; padding: 0; touch-action: none; -webkit-touch-callout: none; user-select: none; }
  .kr { position: absolute; inset: 0; transform: rotate(-90deg); }
  .kb { fill: none; stroke: var(--cd-track); stroke-width: 4; } .kp { fill: none; stroke: var(--cd-lit); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: calc(1 - var(--h)); opacity: min(1, var(--h) * 20); }
  .cap { position: absolute; inset: 11px; border-radius: 50%; background: radial-gradient(circle at 35% 28%, var(--cd-cap1), var(--cd-cap2) 68%); box-shadow: 0 6px 16px rgba(0, 0, 0, .28), inset 0 1px 0 var(--cd-rim), inset 0 -2px 6px rgba(0, 0, 0, .18); transform: scale(calc(1 - var(--h) * .06)); transition: transform .18s; }
  .cap::after { content: ""; position: absolute; left: 50%; top: 10px; width: 5px; height: 16px; margin-left: -2.5px; border-radius: 3px; background: var(--cd-lit); }
  .due .cap::after { animation: due 1.8s ease-in-out infinite; } @keyframes due { 50% { opacity: .35; } }
  .off { opacity: .45; }
  .kl { margin: -6px 0 0; text-align: center; font: 600 12px var(--num); letter-spacing: .04em; color: var(--muted); text-transform: uppercase; }
  @media (prefers-reduced-motion: reduce) { .in, .due .cap::after { animation: none; } }
</style>
