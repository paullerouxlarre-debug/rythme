(function(){
"use strict";

/* ================= utils ================= */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:NaN;};
const fmt=n=>(isFinite(n)?n:0).toLocaleString('fr-FR',{maximumFractionDigits:0})+' €';
const fmtS=n=>(n>=0?'+':'−')+Math.abs(isFinite(n)?n:0).toLocaleString('fr-FR',{maximumFractionDigits:0})+' €';
const fmtN=(n,d=0)=>(isFinite(n)?n:0).toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d});
const pct=(n,d=1)=>(n>=0?'+':'−')+Math.abs(isFinite(n)?n:0).toFixed(d).replace('.',',')+' %';
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayK=()=>dkey(new Date());
const addD=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dkey(d);};
const mkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}`;
const dShort=k=>new Date(k+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
const dLong=k=>new Date(k+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const mShort=k=>{const[y,m]=k.split('-');return new Date(+y,+m-1,1).toLocaleDateString('fr-FR',{month:'short'}).replace('.','')+' '+y.slice(2);};
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const sum=a=>a.reduce((s,x)=>s+x,0);

const fmtC=n=>{n=Math.floor(n);if(n<1e4)return n.toLocaleString('fr-FR');const u=['k','M','Md','T'];let i=-1,v=n;while(v>=1000&&i<u.length-1){v/=1000;i++;}return v.toLocaleString('fr-FR',{maximumFractionDigits:v<100?2:1})+' '+u[i];};
const fmtH=m=>{m=Math.max(Math.round(m),0);return Math.floor(m/60)+' h '+pad(m%60);};
const hhmm=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes());};
const tmin=s=>{if(!s)return NaN;const[h,m]=s.split(':').map(Number);return h*60+m;};

/* ================= constants ================= */
const CLASSES=['ETF','Actions','Crypto'];
const CCOL={ETF:'#5E9C80',Actions:'#D97757',Crypto:'#9A7BC0'};
const SPORTS={course:{name:'Course à pied',col:'#FF9500'},muscu:{name:'Musculation',col:'#0A84FF'},padel:{name:'Padel',col:'#FFCC00'},bodyboard:{name:'Bodyboard',col:'#32ADE6'}};
const EK={Voyage:'#0A84FF',Sport:'#FF6B2C',Anniversaire:'#FF2D55',Boulot:'#5E5CE6',Congé:'#F5A400',Perso:'#AF52DE',Santé:'#14B8A6',Détente:'#34C759'};
const SRC_COL=['#34C759','#0A84FF','#FF9500','#AF52DE','#FF2D55','#32ADE6','#FFCC00','#8E8E93'];
const ACCENTS=[['Cobalt','#3B5BDB'],['Pin','#0B7A5C'],['Pétrole','#0E7490'],['Prune','#7B3FA0'],['Brique','#B8461B'],['Ardoise','#475569']];
/* ambiances « verre liquide » : [id, nom, halo, fond, sombre] */
const SKINS=[['lilas','Lilas','#C9B8FF','#EEF0F7',0],['aube','Aube','#FFB4A2','#FFF3EE',0],['lagon','Lagon','#8EE3D0','#EAF7F5',0],['brume','Brume','#D6DCE8','#F1F2F4',0],['minuit','Minuit','#4C2BB8','#0B0D1A',1],['foret','Forêt','#1F6B4E','#0C1612',1],['alu','Cadran clair','#F4F5F1','#E7E8E4',0],['cadran','Cadran sombre','#2B2F31','#101213',1],['sable','Sable','#EFE8DB','#DDD2C0',0],['sablen','Sable nuit','#251B13','#17110C',1],['graph','Graphite','#EAEEF0','#D8DDE0',0],['graphn','Graphite nuit','#1A1E20','#0D0F10',1]];
const KEY='rythme_v4';
const BUILD='__BUILD__';

const blank=()=>({lines:[],ret:{ETF:6.5,Actions:8,Crypto:12},spread:{ETF:2.5,Actions:3.5,Crypto:8},dca:0,scen:null,
  proj:{init:5000,monthly:300,years:20,infl:2,goal:200000},ci:{init:1000,monthly:200,rate:7,years:20,freq:12},
  incomes:[],sources:['Salaire','Freelance','Dividendes','Autre'],pays:[],
  sim:{prix:300000,apport:30000,taux:3.6,duree:25,assu:0.34,notaire:21000,charges:0},sims:[],
  workouts:[],goals:{dayMin:45,weekSessions:4},profile:null,wlog:[],customEx:[],templates:[],events:[],
  work:{days:{},target:39,m39:1},archive:{},imported:0});

function migrate(d){
  const o=Object.assign(blank(),d||{});
  o.lines=(o.lines||[]).map(l=>{const n=Object.assign({},l);if(n.pct==null)n.pct=n.w||0;delete n.w;return n;});
  o.incomes=(o.incomes||[]).map(i=>Object.assign({source:'Salaire'},i));
  o.events=(o.events||[]).map(e=>Object.assign({},e,{kind:e.kind==='Travail'?'Boulot':(EK[e.kind]?e.kind:'Perso')}));
  /* le jeu a quitté l'app : ses données sont gardées telles quelles dans archive.jeu (exportées avec chaque copie) */
  o.archive=Object.assign({},o.archive||{});
  if(o.game&&!o.archive.jeu)o.archive.jeu=o.game;delete o.game;
  o.goalT=Object.assign({target:200000,years:15,init:null,rate:null},o.goalT||{});
  o.work=Object.assign({days:{},target:39},o.work||{});
  if(!o.work.m39){o.work.m39=1;if(o.work.target===35)o.work.target=39;}
  o.maxes=o.maxes||{};
  o.steps=o.steps||{};
  o.ci=Object.assign({init:1000,monthly:200,rate:7,years:20,freq:12},o.ci||{});
  if(!o.proj.monthly&&o.dca)o.proj.monthly=o.dca;
  if(!o.dca&&o.proj&&o.proj.monthly)o.dca=o.proj.monthly;
  if(!Array.isArray(o.scen)||!o.scen.length)o.scen=[
    {id:'s1',name:'Prudent',mode:'mix',tilt:-1,rate:5,years:o.proj.years||20,init:o.proj.init,monthly:null,infl:o.proj.infl},
    {id:'s2',name:'Central',mode:'mix',tilt:0,rate:7,years:o.proj.years||20,init:o.proj.init,monthly:null,infl:o.proj.infl},
    {id:'s3',name:'Optimiste',mode:'mix',tilt:1,rate:9,years:o.proj.years||20,init:o.proj.init,monthly:null,infl:o.proj.infl}];
  ['holdings','targets','log'].forEach(k=>{if(o[k]!=null){if(o.archive[k]==null)o.archive[k]=o[k];delete o[k];}});delete o.wx;
  return o;
}

/* ================= coffre : copies automatiques et contrôle d'intégrité ================= */
/* au démarrage, le socle (app/src/store.ts) fournit la copie la plus récente : IndexedDB ou localStorage */
const RAW0=(()=>{const b=window.__boot;if(b&&b.raw!=null)return b.raw;try{return localStorage.getItem(KEY);}catch(e){return null;}})();
const vault={_d:null,
  open(){return this._d||(this._d=new Promise((res,rej)=>{try{const r=indexedDB.open('rythme_safe',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}}));},
  async run(mode,fn){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('s',mode),q=fn(t.objectStore('s'));let out;if(q)q.onsuccess=()=>{out=q.result;};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});},
  put(k,v){return this.run('readwrite',s=>{s.put(v,k);});},
  get(k){return this.run('readonly',s=>s.get(k));},
  del(k){return this.run('readwrite',s=>{s.delete(k);});},
  list(){return this.run('readonly',s=>s.getAll(IDBKeyRange.bound('meta:','meta:\uffff'))).then(L=>(L||[]).sort((a,b)=>b.t-a.t));}
};
/* compte ce qu'il y a dans chaque domaine (tous profils) : sert au contrôle et à l'écran Mes données */
const CNT=[['Séances de sport','workouts'],['Records et maxis','maxes'],['Programmes','progs'],['Jours de pas','steps'],['Pesées','wlog'],['Profil nutrition','profile'],['Événements','events'],['Jours pointés','work.days'],['Revenus','incomes'],['Fiches de paie','pays'],['Placements','lines'],['Simulations immo','sims']];
function countOf(d,k){const v=k.split('.').reduce((o,x)=>o&&o[x],d);return v==null?0:Array.isArray(v)?v.length:typeof v==='object'?Object.keys(v).length:1;}
function counts(r){const c={};((r&&r.profiles)||[]).forEach(p=>CNT.forEach(([n,k])=>{c[n]=(c[n]||0)+countOf(p.data||{},k);}));return c;}
const snapId=()=>new Date().toISOString().replace(/[:.]/g,'-');
async function snapshot(why,raw){
  try{raw=raw==null?(window.__lastJson||localStorage.getItem(KEY)):raw;if(!raw)return;let c={};try{c=counts(JSON.parse(raw));}catch(e){c={illisible:1};}
    const id=snapId();await vault.put('snap:'+id,raw);await vault.put('meta:'+id,{id,t:Date.now(),why,build:BUILD,size:raw.length,c});
    const L=await vault.list();for(const m of L.slice(20)){await vault.del('snap:'+m.id);await vault.del('meta:'+m.id);}
  }catch(e){}
}
let _integ=null,_saveErr=0;
(function bootSafety(){
  let chk=null;try{chk=JSON.parse(localStorage.getItem('rythme_check')||'null');}catch(e){}
  const day=new Date().toISOString().slice(0,10);
  if(RAW0&&(!chk||chk.b!==BUILD||chk.day!==day))snapshot(!chk||chk.b!==BUILD?'Avant la mise à jour':'Copie du jour',RAW0);
  window.__chk=chk;
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
})();

/* ================= state ================= */
let R={active:null,profiles:[],prefs:{accent:ACCENTS[0][1],theme:'auto'}},S;
try{
  const raw=RAW0,v3=localStorage.getItem('rythme_v3');
  if(raw)R=JSON.parse(raw);
  else if(v3){const o=JSON.parse(v3);R.profiles=o.profiles||[];R.active=o.active;}
}catch(e){}
R.prefs=Object.assign({accent:ACCENTS[0][1],theme:'auto'},R.prefs||{});
if(!R.prefs.v3){R.prefs.v3=1;R.prefs.accent=ACCENTS[0][1];}
R.prefs=Object.assign({skinL:'alu',skinD:'cadran',fs:1,hc:0,rm:'auto',warm:0,snd:1,hap:1},R.prefs);
/* refonte phase 3 : identité Cadran ; l'ancienne ambiance est gardée dans prefs.avant */
if(!R.prefs.cadran){R.prefs.cadran=1;R.prefs.avant={skinL:R.prefs.skinL,skinD:R.prefs.skinD};R.prefs.skinL='alu';R.prefs.skinD='cadran';}
window.__prefs=()=>R.prefs;
if(!R.profiles||!R.profiles.length)R.profiles=[{id:uid(),name:'Moi',data:blank()}];
if(!R.profiles.find(p=>p.id===R.active))R.active=R.profiles[0].id;
function useProfile(){const p=R.profiles.find(p=>p.id===R.active);p.data=migrate(p.data);S=p.data;}
useProfile();
const save=()=>{
  const j=JSON.stringify(R);window.__lastJson=j;
  try{window.__persist&&window.__persist(j);}catch(e){}
  try{localStorage.setItem(KEY,j);localStorage.setItem('rythme_saved_at',String(Date.now()));if(window.__sig)localStorage.setItem('rythme_saved_sig',window.__sig(j));}
  catch(e){if(window.__storeInfo&&window.__storeInfo().idb)return;if(!_saveErr){_saveErr=1;setTimeout(()=>{try{toast('Stockage plein : tes derniers ajouts ne sont pas enregistrés. Ouvre Mes données.');}catch(_){}},0);}return;}
  _saveErr=0;
  try{localStorage.setItem('rythme_check',JSON.stringify({b:BUILD,day:new Date().toISOString().slice(0,10),t:Date.now(),c:counts(R)}));}catch(e){}
};
/* contrôle à l'ouverture : un domaine qui a perdu des éléments sans que tu les supprimes = alerte */
(function integrity(){const chk=window.__chk;if(!chk||!chk.c)return save();const now=counts(R),drop=[];
  Object.keys(chk.c).forEach(n=>{if((now[n]||0)<chk.c[n])drop.push([n,chk.c[n],now[n]||0]);});
  if(drop.length){_integ={drop,t:chk.t};snapshot('Juste avant la perte',RAW0);}else save();})();
const ui={tab:'today',gt:'quest',qs:'d',bv:'f',tl:'',_dir:0,money:'hub',sp:'over',plan:'month',open:{},draft:null,sel:null,pm:0,edraft:null,msg:'',sheet:false,per:'7',grp:null,wd:null,rc:{d:'',t:'',p:'',v:'',order:[],neg:false},fuel:{min:90}};

function applyPrefs(){
  const r=document.documentElement,p=R.prefs;
  const dark=p.theme==='dark'||(p.theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
  const sk=SKINS.find(x=>x[0]===(dark?p.skinD:p.skinL))||SKINS[dark?4:0];
  r.style.removeProperty('--accent');
  r.setAttribute('data-theme',dark?'dark':'light');r.setAttribute('data-skin',sk[0]);
  r.style.setProperty('--fs',p.fs||1);
  r.toggleAttribute('data-hc',!!p.hc);
  r.toggleAttribute('data-fsl',(p.fs||1)>=1.2);
  if(p.rm==='reduce')r.setAttribute('data-rm','reduce');else r.removeAttribute('data-rm');
  warmTick();
  R._bar=sk[3];syncBar();
}
/* animations réduites : réglage de l'app ou de l'iPhone */
const reduceMo=()=>R.prefs.rm==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches;
/* lumière douce le soir : voile chaud de 21 h à 6 h */
const warmNow=()=>{const h=new Date().getHours();return h>=21||h<6;};
function warmTick(){document.documentElement.toggleAttribute('data-warm',!!R.prefs.warm&&warmNow());}
setInterval(warmTick,60000);
/* couleur de la barre d'état de l'iPhone : celle du fond de l'ambiance, assombrie quand une fenêtre est ouverte */
function syncBar(){
  const base=R._bar||'#DDD2C0',dim=!!document.querySelector('#cfm:not(.out)');
  let c=base;if(dim){const n=parseInt(base.slice(1),16),k=.55;c='#'+[16,8,0].map(s=>Math.round(((n>>s)&255)*k).toString(16).padStart(2,'0')).join('');}
  let ms=document.querySelectorAll('meta[name=theme-color]');
  if(!ms.length){const m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m);ms=[m];}
  ms.forEach(m=>{if(m.getAttribute('content')!==c)m.setAttribute('content',c);m.removeAttribute('media');});
}
try{new MutationObserver(syncBar).observe(document.body,{childList:true,subtree:false});}catch(e){}
applyPrefs();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyPrefs);}catch(e){}
function greet(){
  const n=new Date(),h=n.getHours(),sl=h<6?'Bonne nuit':h<12?'Bonjour':h<18?'Bon après-midi':'Bonsoir';
  const a=R.profiles.find(p=>p.id===R.active);
  $('#greeting').textContent=sl+', '+a.name;$('#profBtn').textContent=a.name.slice(0,1).toUpperCase();
}

/* ================= charts (inline SVG) ================= */
let gid=0;
function lineChart(pts,fy){
  if(!pts.length)return '';
  const W=340,H=160,pl=10,pr=10,pt=16,pb=24;
  const vals=pts.map(p=>p.v);let mn=Math.min(...vals),mx=Math.max(...vals);
  if(mn===mx){mn=mn*.9;mx=mx*1.1+1;}
  const X=i=>pts.length===1?W/2:pl+(W-pl-pr)*i/(pts.length-1);
  const Y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn));
  const d=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)).join(' ');
  const id='g'+(++gid);
  const area=pts.length>1?`<path d="${d} L${X(pts.length-1)} ${H-pb} L${X(0)} ${H-pb} Z" fill="url(#${id})"/>`:'';
  const step=Math.ceil(pts.length/5);
  const labs=pts.map((p,i)=>(i%step===0||i===pts.length-1)?`<text x="${X(i)}" y="${H-6}" font-size="10" text-anchor="middle" style="fill:var(--muted)">${p.l}</text>`:'').join('');
  const dots=pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="${i===pts.length-1?4:2.5}" style="fill:var(--tc)"/>`).join('');
  const hi=vals.indexOf(Math.max(...vals));
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Courbe"${scrubData(W,pt,H-pb,pts.map((_,i)=>X(i)),pts.map(p=>`<b>${esc(p.l)}</b>${esc((fy||fmt)(p.v))}`))}>
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--tc);stop-opacity:.28"/><stop offset="1" style="stop-color:var(--tc);stop-opacity:0"/></linearGradient></defs>
    <line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" style="stroke:var(--border)"/>
    ${area}${pts.length>1?`<path d="${d}" fill="none" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" style="stroke:var(--tc)"/>`:''}
    ${dots}${labs}
    <text x="${X(hi)}" y="${Y(vals[hi])-9}" font-size="10.5" text-anchor="${X(hi)<50?'start':X(hi)>W-50?'end':'middle'}" style="fill:var(--text)">${(fy||fmt)(vals[hi])}</text>
  </svg>`;
}
function barChart(items,o={}){
  if(!items.length)return '';
  /* étiquette d'objectif dans une marge à droite, et valeurs écartées de la ligne pointillée pour ne jamais se chevaucher */
  const gl=o.goal&&o.goalLabel?String(o.goalLabel):'',W=340,H=o.h||150,pl=6,pr=gl?Math.max(30,gl.length*5.6+10):6,pt=18,pb=22,n=items.length;
  const mx=Math.max(o.max||0,o.goal||0,...items.map(i=>i.v),1e-9),bw=(W-pl-pr)/n,w=Math.min(bw*.62,34);
  const Y=v=>pt+(H-pt-pb)*(1-v/mx),gy=o.goal?Y(o.goal):null;
  const bars=items.map((it,i)=>{const x=pl+bw*i+(bw-w)/2,y=Y(it.v),h=Math.max(H-pb-y,it.v>0?2:0),top=H-pb-h;
    let ly=top-5;if(gy!=null&&gy>ly-10&&gy<ly+3)ly=gy+10<=top-2?gy+10:gy-4;
    return `<rect class="bar" style="animation-delay:${i*28}ms" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${it.c||'var(--tc)'}"/>
    ${it.v>0&&n<=12?`<text x="${(x+w/2).toFixed(1)}" y="${ly.toFixed(1)}" font-size="9.5" text-anchor="middle" style="fill:var(--muted)">${(o.fy||fmtN)(it.v)}</text>`:''}
    <text x="${(x+w/2).toFixed(1)}" y="${H-6}" font-size="9.5" text-anchor="middle" style="fill:var(--muted)">${it.l}</text>`;}).join('');
  const goal=gy!=null?`<line x1="${pl}" x2="${W-pr+2}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}" stroke-dasharray="4 4" style="stroke:var(--muted)" opacity=".55"/>${gl?`<text x="${W-pr+6}" y="${(gy+3.3).toFixed(1)}" font-size="9.5" text-anchor="start" style="fill:var(--muted)">${esc(gl)}</text>`:''}`:'';
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Histogramme"><line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" style="stroke:var(--border)"/>${goal}${bars}</svg>`;
}
function stackBars(items,o={}){
  if(!items.length)return '';
  const W=340,H=o.h||150,pl=6,pr=6,pt=14,pb=22,n=items.length;
  const tot=items.map(i=>sum(i.parts.map(p=>p.v)));
  const mx=Math.max(...tot,1e-9),bw=(W-pl-pr)/n,w=Math.min(bw*.62,34);
  const bars=items.map((it,i)=>{const x=pl+bw*i+(bw-w)/2;let y=H-pb;
    const segs=it.parts.filter(p=>p.v>0).map(p=>{const h=(H-pt-pb)*p.v/mx;y-=h;return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h-1,1).toFixed(1)}" rx="3" fill="${p.c}"/>`;}).join('');
    return segs+`<text x="${(x+w/2).toFixed(1)}" y="${H-6}" font-size="9.5" text-anchor="middle" style="fill:var(--muted)">${it.l}</text>`;}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Histogramme empilé"><line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" style="stroke:var(--border)"/>${bars}</svg>`;
}
function multiLine(series,xl,fy){
  const W=340,H=190,pl=10,pr=10,pt=14,pb=24,n=xl.length;
  const all=series.flatMap(s=>s.v);let mx=Math.max(...all,1);
  const X=i=>n===1?W/2:pl+(W-pl-pr)*i/(n-1),Y=v=>pt+(H-pt-pb)*(1-v/mx);
  const step=Math.ceil(n/6);
  const labs=xl.map((l,i)=>(i%step===0||i===n-1)?`<text x="${X(i)}" y="${H-6}" font-size="10" text-anchor="middle" style="fill:var(--muted)">${l}</text>`:'').join('');
  const grid=[.25,.5,.75,1].map(f=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(mx*f)}" y2="${Y(mx*f)}" style="stroke:var(--border)"/>`).join('');
  const lines=series.map(s=>{const d=s.v.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(' ');
    const last=s.v[s.v.length-1];
    return `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w||2.2}" ${s.dash?'stroke-dasharray="5 4"':''} stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(n-1)}" cy="${Y(last)}" r="3.5" fill="${s.c}"/>`;}).join('');
  const F=fy||fmtK;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Projection"${scrubData(W,pt,H-pb,xl.map((_,i)=>X(i)),xl.map((l,i)=>`<b>${esc(l)}</b>`+series.filter(s=>s.n).map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)} ${esc(F(s.v[i]))}</span>`).join('')))}>${grid}<line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" style="stroke:var(--border)"/>${lines}${labs}</svg>`;
}
function donut(segs,center){
  const tot=sum(segs.map(x=>x.v));const r=44,C=2*Math.PI*r;let off=0;
  const arcs=tot>0?segs.filter(s=>s.v>0).map(s=>{const l=s.v/tot*C;const a=`<circle cx="60" cy="60" r="${r}" fill="none" stroke="${s.c}" stroke-width="14" stroke-dasharray="${Math.max(l-1.5,0)} ${C}" stroke-dashoffset="${-off}"/>`;off+=l;return a;}).join(''):'';
  return `<div style="position:relative;width:128px;height:128px;flex:none"><svg viewBox="0 0 120 120" width="128" height="128" style="transform:rotate(-90deg)"><circle cx="60" cy="60" r="${r}" fill="none" style="stroke:var(--surface-3)" stroke-width="14"/>${arcs}</svg>${center?`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;color:var(--muted)">${center}</div>`:''}</div>`;
}
function ring(p,col,size=104,sw=10,track){
  const r=40,C=2*Math.PI*r,v=Math.max(Math.min(p,1),0);
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><circle cx="50" cy="50" r="${r}" fill="none" style="stroke:${track||'var(--surface-3)'}" stroke-width="${sw}"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${v*C} ${C}" transform="rotate(-90 50 50)" class="rg"/></svg>`;
}
function radar(labels,vals,col){
  const W=300,H=240,cx=W/2,cy=H/2+4,R0=82,n=labels.length;
  const P=(i,f)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*R0*f,cy+Math.sin(a)*R0*f];};
  const rings=[.33,.66,1].map(f=>`<polygon points="${labels.map((_,i)=>P(i,f).join(',')).join(' ')}" fill="none" style="stroke:var(--border)"/>`).join('');
  const axes=labels.map((_,i)=>{const p=P(i,1);return `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" style="stroke:var(--border)"/>`;}).join('');
  const poly=labels.map((_,i)=>P(i,Math.max(vals[i],.04)).join(',')).join(' ');
  const labs=labels.map((l,i)=>{const p=P(i,1.2);return `<text x="${p[0]}" y="${p[1]+3}" font-size="10.5" text-anchor="middle" style="fill:var(--muted)">${l}</text>`;}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Radar">${rings}${axes}<polygon points="${poly}" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-width="2"/>${labs}</svg>`;
}

/* ================= data helpers ================= */
const wOn=d=>S.workouts.filter(w=>w.date===d);
const weight=()=>S.profile?S.profile.weight:75;
function kcal(w){
  const h=w.min/60;let met=5;
  if(w.type==='course'){const sp=w.dist>0?w.dist/h:9;met=Math.max(6,Math.min(14,sp*1.03));}
  else if(w.type==='muscu')met=5;else if(w.type==='padel')met=6.5;else met=5;
  return met*weight()*h;
}
function pace(w){if(!(w.dist>0))return '';return mmss(w.min/w.dist)+'/km';}
function mmss(m){let a=Math.floor(m),b=Math.round((m-a)*60);if(b===60){a++;b=0;}return a+':'+pad(b);}
function lastDays(n){const a=[];for(let i=n-1;i>=0;i--)a.push(addD(todayK(),-i));return a;}
function streak(){let s=0,k=todayK();if(!wOn(k).length)k=addD(k,-1);while(wOn(k).length){s++;k=addD(k,-1);}return s;}
function maxStreak(){const ds=[...new Set(S.workouts.map(w=>w.date))].sort();let b=0,c=0,p=null;ds.forEach(d=>{c=(p&&addD(p,1)===d)?c+1:1;if(c>b)b=c;p=d;});return b;}
const wk=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-((x.getDay()+6)%7));return dkey(x);};
function weeks(n){const a=[],x=wk(todayK());for(let i=n-1;i>=0;i--)a.push(addD(x,-7*i));return a;}
const weekSeries=(f,n=8)=>weeks(n).map(k=>({l:dShort(k),v:sum(S.workouts.filter(w=>wk(w.date)===k).map(f))}));
const inDays=days=>S.workouts.filter(w=>days.includes(w.date));
const incSorted=()=>S.incomes.slice().sort((a,b)=>a.m<b.m?-1:1);
const monthTotals=()=>{const m={};S.incomes.forEach(i=>{m[i.m]=(m[i.m]||0)+i.amount;});return Object.keys(m).sort().map(k=>({m:k,amount:m[k]}));};
function mortgage(p){
  const emprunt=Math.max(p.prix+p.notaire-p.apport,0),r=p.taux/100/12,n=p.duree*12;
  const f=n>0?(r>0?r/(1-Math.pow(1+r,-n)):1/n):0;
  const cap=emprunt*f,assu=emprunt*p.assu/100/12;
  return{emprunt,cap,assu,mens:cap+assu,interets:Math.max(cap*n-emprunt,0),assuTot:assu*n,n,f};
}
const dow=k=>new Date(k+'T12:00').getDay();
function evOn(k){
  return (S.events||[]).filter(e=>{
    if((e.ex||[]).includes(k))return false;
    if(e.date===k)return true;
    if(e.end&&e.date<k&&k<=e.end)return true;
    if(e.rep==='w'&&e.date<k&&dow(e.date)===dow(k))return true;
    if(e.rep==='o'&&e.date<k&&dow(k)>0&&dow(k)<6)return true;
    if(e.rep==='m'&&e.date<k&&e.date.slice(8)===k.slice(8))return true;
    if(e.rep==='y'&&e.date<k&&e.date.slice(5)===k.slice(5))return true;
    return false;
  }).sort((a,b)=>(a.time||'')<(b.time||'')?-1:(a.time||'')>(b.time||'')?1:0);
}
const hm=e=>{if(e.end)return dShort(e.date)+' au '+dShort(e.end);if(!e.time)return 'Toute la journée';if(!(e.dur>0))return e.time;const [h,m]=e.time.split(':').map(Number),t=h*60+m+e.dur;return e.time+' – '+pad(Math.floor(t/60)%24)+':'+pad(t%60);};
