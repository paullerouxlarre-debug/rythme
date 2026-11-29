
/* ================= Aujourd'hui v5 : Miroir, Fil, Moments =================
   Miroir : chaque chiffre est situé dans TA normale (28 derniers jours), avec un mot.
   Fil : la journée sur une ligne du temps, boulot pointé + événements + maintenant.
   Moments : l'ordre des blocs suit l'heure (matin, journée, soir). */

/* quartiles d'une série (valeurs vides exclues : une case vide n'est pas un 0) */
function qrt(a){a=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);if(a.length<5||!(a[a.length-1]>0))return null;const q=p=>{const i=(a.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo);};return {lo:q(.25),mid:q(.5),hi:q(.75),max:a[a.length-1],n:a.length};}
const pastDays=(n,from)=>{const r=[];for(let i=1;i<=n;i++)r.push(addD(from||todayK(),-i));return r;};

/* les lignes du miroir pour aujourd'hui */
function mirrorRows(){
  const td=todayK(),h=new Date().getHours(),rows=[],past=pastDays(28);
  const early=h<18; /* avant 18 h, « en dessous » n'est pas un verdict */
  const word=(v,q,unit)=>{
    if(!q)return {w:'Pas encore de repère',t:'new'};
    if(v>q.hi)return {w:'Au-dessus de ta normale',t:'up'};
    if(v>=q.lo)return {w:'Dans ta normale',t:'ok'};
    return early?{w:'Encore '+Math.max(Math.round(q.lo-v),1)+' '+unit+' pour ta normale',t:'soon'}:{w:'Sous ta normale',t:'low'};
  };
  /* bouger : minutes de sport + part des pas */
  const mv=moveMin(td),qm=qrt(past.map(k=>moveMin(k)));
  rows.push(Object.assign({k:'Bouger',v:mv+' min',x:mv,q:qm},word(mv,qm,'min')));
  /* pas : seulement les jours renseignés */
  const st=daySteps(td);
  if(st!=null||Object.keys(S.steps||{}).length){const qs=qrt(past.map(k=>daySteps(k)));const v=st||0;
    rows.push(Object.assign({k:'Pas',v:v.toLocaleString('fr-FR'),x:v,q:qs},word(v,qs,'pas').w.startsWith('Encore')?{w:'Encore '+Math.max(Math.round(qs.lo-v),1).toLocaleString('fr-FR')+' pas pour ta normale',t:'soon'}:word(v,qs,'pas')));}
  /* boulot : jours pointés seulement */
  const rec=S.work.days[td];
  if(dayCtx(td).work||(rec&&rec.in)){const v=workDay(td),qw=qrt(past.filter(k=>S.work.days[k]&&S.work.days[k].in).map(k=>workMin(S.work.days[k],false)));
    const r=word(v,qw,'min');if(r.t==='soon')r.w='Encore '+fmtH(qw.lo-v)+' pour ta normale';
    rows.push(Object.assign({k:'Boulot',v:fmtH(v),x:v,q:qw},r));}
  return rows.slice(0,3);
}

/* verdict du jour, en mots */
function mirrorVerdict(rows){
  const h=new Date().getHours(),t=rows.map(r=>r.t).filter(x=>x!=='new');
  if(!t.length)return ['Ton miroir se règle','Quelques jours de données et Rythme te situera dans ta normale.'];
  const up=t.filter(x=>x==='up').length,ok=t.filter(x=>x==='ok').length,low=t.filter(x=>x==='low').length;
  if(up&&!low)return ['Grosse journée','Tu dépasses ta normale sur '+(up>1?up+' plans':'un plan')+'.'];
  if(up+ok===t.length)return ['Dans ton rythme','Tout est dans ta normale.'];
  if(h<11)return ['La journée démarre','Ta normale est à portée.'];
  if(h<18)return ['En route','Il reste de la marge d\'ici ce soir.'];
  if(low===t.length)return ['Journée calme','En dessous de ta normale, ça arrive.'];
  return ['Journée en demi-teinte','Une partie dans ta normale, une partie en dessous.'];
}

/* bande façon Bevel : zone normale ombrée, repère médian, point du jour */
function mirrorBand(r){
  if(!r.q)return '<div class="mband none"><i></i></div>';
  const top=Math.max(r.q.max,r.x,r.q.hi*1.25,1),p=v=>Math.min(Math.max(v/top*100,0),100);
  return `<div class="mband" aria-hidden="true"><span class="nz" style="left:${p(r.q.lo)}%;width:${Math.max(p(r.q.hi)-p(r.q.lo),2)}%"></span><span class="md" style="left:${p(r.q.mid)}%"></span><b class="t-${r.t}" style="left:${p(r.x)}%"></b></div>`;
}

function mirrorCard(RG,chips){
  const rows=mirrorRows(),[h1,sub]=mirrorVerdict(rows);
  return `<div class="hero2 tday mirror">
    <div class="tday-top"><div class="mv"><small>Miroir du jour</small><b>${h1}</b><span>${sub}</span></div>${actRings(RG,96)}</div>
    <div class="mrows">${rows.map(r=>`<div class="mrow"><div class="mrh"><span>${r.k}</span><b>${esc(r.v)}</b></div>${mirrorBand(r)}<small class="t-${r.t}">${r.w}</small></div>`).join('')}</div>
    ${rows.some(r=>r.q)?'<p class="mleg"><i></i>ta normale sur 4 semaines</p>':''}
    ${chips}</div>`;
}

/* ---- le Fil : ligne du temps verticale ---- */
function filCard(){
  const td=todayK(),rec=S.work.days[td]||{},now=new Date(),nm=now.getHours()*60+now.getMinutes();
  const items=[];
  /* boulot pointé : matin puis après-midi */
  if(rec.in){const a=tmin(rec.in),lo=rec.lo?tmin(rec.lo):null,li=rec.li?tmin(rec.li):null,out=rec.out?tmin(rec.out):null;
    const e1=lo!=null?lo:(out!=null?out:nm);items.push({a,b:Math.max(e1,a+15),t:'Boulot',s:rec.in+' – '+(lo!=null?rec.lo:out!=null?rec.out:'en cours'),c:EK.Boulot,live:lo==null&&out==null});
    if(li!=null){const e2=out!=null?out:nm;items.push({a:li,b:Math.max(e2,li+15),t:'Boulot',s:rec.li+' – '+(out!=null?rec.out:'en cours'),c:EK.Boulot,live:out==null});}}
  evOn(td).filter(e=>e.time&&!e.end).forEach(e=>{const a=tmin(e.time),d=e.dur>0?e.dur:30;items.push({a,b:a+d,t:e.title,s:hm(e),c:EK[e.kind]||EK.Perso,done:e.done&&e.done[td]});});
  const allDay=evOn(td).filter(e=>!e.time||e.end),ws=wOn(td);
  const lo=Math.min(7*60,...items.map(i=>i.a))/60|0,hi=Math.ceil(Math.max(21*60,...items.map(i=>i.b))/60),PX=26,H=(hi-lo)*PX;
  const y=m=>(m/60-lo)*PX;
  /* chevauchements : deux colonnes au plus */
  items.sort((p,q)=>p.a-q.a);let lastEnd=-1,col=0;items.forEach(i=>{if(i.a<lastEnd){col=1-col;i.col=col;}else{col=0;i.col=0;}lastEnd=Math.max(lastEnd,i.b);});
  const ov=items.some(i=>i.col);
  const ticks=[];for(let hh=lo;hh<=hi;hh+=2)ticks.push(`<span class="ftk" style="top:${y(hh*60)}px">${pad(hh)}:00</span>`);
  const nowIn=nm>=lo*60&&nm<=hi*60;
  const blocks=items.map(i=>{const top=y(i.a),hgt=Math.max(y(i.b)-top,22);return `<button class="fblk ${i.b<=nm?'past':''} ${i.live?'live':''} ${hgt<38?'thin':''}" data-act="gopl" data-id="${td}" style="top:${top}px;height:${hgt}px;--c:${i.c};${ov?`left:calc(${i.col?'50% + 3px':'0px'});right:${i.col?'0px':'calc(50% + 3px)'}`:''}"><b>${esc(i.t)}${i.done?' ✓':''}</b><small>${esc(i.s)}</small></button>`;}).join('');
  const top=`${allDay.length||ws.length?`<div class="chips" style="margin-bottom:12px">${allDay.map(e=>`<span class="chip static"><i class="dot" style="background:${EK[e.kind]||EK.Perso}"></i>${esc(e.title)}</span>`).join('')}${ws.map(w=>`<span class="chip static"><i class="dot" style="background:${(SPORTS[w.type]||{}).col||'var(--c-sport)'}"></i>${esc(w.prog?progName(w.prog):(SPORTS[w.type]||{name:'Séance'}).name)} · ${w.min} min</span>`).join('')}</div>`:''}`;
  return `<div class="card fil">${top}<div class="fwrap" style="height:${H}px">${ticks.join("")}<div class="fcol">${blocks}${nowIn?`<div class="fnow" style="top:${y(nm)}px"><i></i><span>${pad(now.getHours())}:${pad(now.getMinutes())}</span></div><div class="fpast" style="height:${y(nm)}px"></div>`:''}</div></div>
    ${items.length?'':'<p class="note" style="margin:8px 0 0">Rien d\'horodaté aujourd\'hui. Pointe ou ajoute un événement avec une heure, il apparaîtra ici.</p>'}</div>`;
}

/* ---- Moments : quel bloc passe en premier ---- */
function momentOf(){const h=new Date().getHours();return h<11?'matin':h<18?'journee':'soir';}
const MOMENT_ORDER={matin:['fil','work','sport','steps'],journee:['work','fil','sport','steps'],soir:['sport','steps','fil','work']};
const MOMENT_LABEL={matin:'Ce matin',journee:'En journée',soir:'Ce soir'};
