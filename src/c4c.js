
/* ================= Aujourd'hui v5 : Miroir, Fil, Moments =================
   Miroir : chaque chiffre est situé dans TA normale (28 derniers jours), avec un mot.
   Fil : la journée sur une ligne du temps, boulot pointé + événements + maintenant.
   Moments : l'ordre des blocs suit l'heure (matin, journée, soir). */

/* quartiles d'une série (valeurs vides exclues : une case vide n'est pas un 0) */
function qrt(a){a=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);if(a.length<5||!(a[a.length-1]>0))return null;const q=p=>{const i=(a.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo);};return {lo:q(.25),mid:q(.5),hi:q(.75),max:a[a.length-1],min:a[0],n:a.length};}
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
  let b0=0,top=Math.max(r.q.max,r.x,r.q.hi*1.25,1);
  if(r.rel){const lo=Math.min(r.q.min,r.x),hi=Math.max(r.q.max,r.x),pd=Math.max((hi-lo)*.35,hi*.04);b0=lo-pd;top=hi+pd;}
  const p=v=>Math.min(Math.max((v-b0)/(top-b0)*100,0),100);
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
  const lo=Math.min(7*60,...items.map(i=>i.a))/60|0,hi=Math.min(24,Math.ceil(Math.max(21*60,nm+30,...items.map(i=>i.b))/60)),PX=26,H=(hi-lo)*PX;
  const y=m=>(m/60-lo)*PX;
  /* chevauchements : deux colonnes au plus */
  items.sort((p,q)=>p.a-q.a);let lastEnd=-1,col=0;items.forEach(i=>{if(i.a<lastEnd){col=1-col;i.col=col;}else{col=0;i.col=0;}lastEnd=Math.max(lastEnd,i.b);});
  /* seuls les blocs qui se chevauchent passent en demi-largeur */
  items.forEach(i=>{i.ov=items.some(o=>o!==i&&o.a<i.b&&i.a<o.b);});
  const ticks=[];for(let hh=lo;hh<=hi;hh+=2)ticks.push(`<span class="ftk" style="top:${y(hh*60)}px">${pad(hh)}:00</span>`);
  const nowIn=nm>=lo*60&&nm<=hi*60;
  const blocks=items.map(i=>{const top=y(i.a),hgt=Math.max(y(i.b)-top,22);return `<button class="fblk ${i.b<=nm?'past':''} ${i.live?'live':''} ${hgt<46?'thin':''}" data-act="gopl" data-id="${td}" style="top:${top}px;height:${hgt}px;--c:${i.c};${i.ov?`left:calc(${i.col?'50% + 3px':'0px'});right:${i.col?'0px':'calc(50% + 3px)'}`:''}"><b>${esc(i.t)}${i.done?' ✓':''}</b><small>${esc(i.s)}</small></button>`;}).join('');
  const top=`${allDay.length||ws.length?`<div class="chips" style="margin-bottom:12px">${allDay.map(e=>`<span class="chip static"><i class="dot" style="background:${EK[e.kind]||EK.Perso}"></i>${esc(e.title)}</span>`).join('')}${ws.map(w=>`<span class="chip static"><i class="dot" style="background:${(SPORTS[w.type]||{}).col||'var(--c-sport)'}"></i>${esc(w.prog?progName(w.prog):(SPORTS[w.type]||{name:'Séance'}).name)} · ${w.min} min</span>`).join('')}</div>`:''}`;
  return `<div class="card fil">${top}<div class="fwrap" style="height:${H}px">${ticks.join("")}<div class="fcol">${blocks}${nowIn?`<div class="fnow" style="top:${y(nm)}px"><i></i><span>${pad(now.getHours())}:${pad(now.getMinutes())}</span></div><div class="fpast" style="height:${y(nm)}px"></div>`:''}</div></div>
    ${items.length?'':'<p class="note" style="margin:8px 0 0">Rien d\'horodaté aujourd\'hui. Pointe ou ajoute un événement avec une heure, il apparaîtra ici.</p>'}</div>`;
}

/* ---- Moments : quel bloc passe en premier ---- */
function momentOf(){const h=new Date().getHours();return h<11?'matin':h<18?'journee':'soir';}
const MOMENT_ORDER={matin:['fil','work','sport','steps'],journee:['work','fil','sport','steps'],soir:['sport','steps','fil','work']};
const MOMENT_LABEL={matin:'Ce matin',journee:'En journée',soir:'Ce soir'};

/* ================= Miroir des onglets : Sport, Nutrition, Argent =================
   Même principe que le Miroir du jour, en carte de verre : un verdict en mots,
   puis chaque chiffre situé dans ta propre normale. */
function mirrorPanel(title,verdict,rows,leg){
  if(!rows.length)return '';
  return `<div class="card mpanel"><div class="mph"><small>${title}</small><b>${verdict[0]}</b><span>${verdict[1]}</span></div>
    <div class="mrows">${rows.map(r=>`<div class="mrow"><div class="mrh"><span>${r.k}</span><b>${esc(r.v)}</b></div>${mirrorBand(r)}<small class="t-${r.t}">${r.w}</small></div>`).join('')}</div>
    ${rows.some(r=>r.q)?`<p class="mleg"><i></i>${leg}</p>`:''}</div>`;
}
/* mot neutre selon la position dans la normale ; early = la période n'est pas finie */
function mWord(v,q,early,rest){
  if(!q)return {w:'Pas encore de repère',t:'new'};
  if(v>q.hi)return {w:'Au-dessus de ta normale',t:'up'};
  if(v>=q.lo)return {w:'Dans ta normale',t:'ok'};
  return early?{w:'Encore '+rest(q.lo-v)+' pour ta normale',t:'soon'}:{w:'Sous ta normale',t:'low'};
}
function mVerdict(rows,early,words){
  const t=rows.map(r=>r.t).filter(x=>x!=='new');
  if(!t.length)return ['Ton miroir se règle','Quelques semaines de données et Rythme te situera.'];
  const up=t.filter(x=>x==='up').length,low=t.filter(x=>x==='low').length,soon=t.filter(x=>x==='soon').length;
  if(up&&!low&&!soon)return words.up;
  if(!low&&!soon)return words.ok;
  if(soon&&!low)return words.soon;
  return words.low;
}

/* Sport : la semaine en cours comparée aux 8 précédentes, au même jour de la semaine */
function sportMirror(){
  const td=todayK(),ws=wk(td),n=(new Date(td+'T12:00').getDay()+6)%7; /* 0 = lundi */
  const upTo=start=>{const d=[];for(let i=0;i<=n;i++)d.push(addD(start,i));return inDays(d);};
  const cur=upTo(ws),past=[];for(let i=1;i<=8;i++)past.push(upTo(addD(ws,-7*i)));
  const early=n<6,cm=sum(cur.map(w=>w.min)),qm=qrt(past.map(a=>sum(a.map(w=>w.min))));
  const qs=qrt(past.map(a=>a.length));
  const rows=[Object.assign({k:'Minutes cette semaine',v:cm+' min',x:cm,q:qm},mWord(cm,qm,early,v=>Math.max(Math.round(v),1)+' min')),
    Object.assign({k:'Séances cette semaine',v:String(cur.length),x:cur.length,q:qs},mWord(cur.length,qs,early,v=>{const s=Math.max(Math.ceil(v),1);return s+' séance'+(s>1?'s':'');}))];
  const v=mVerdict(rows,early,{up:['Semaine costaude','Au-dessus de tes semaines habituelles.'],ok:['Semaine dans ton rythme','Comme tes semaines habituelles.'],soon:['Semaine en cours','Il reste '+(6-n)+' jour'+(6-n>1?'s':'')+' pour rejoindre ta normale.'],low:['Semaine calme','En dessous de tes semaines habituelles.']});
  return mirrorPanel('Miroir de la semaine',v,rows,'tes 8 dernières semaines, au même jour');
}

/* Nutrition : le poids dans ta plage habituelle, lu selon ton objectif */
function foodMirror(){
  const L=(S.wlog||[]).slice().sort((a,b)=>a.d<b.d?-1:1);if(!L.length)return '';
  const last=L[L.length-1],from=addD(todayK(),-42),prev=L.slice(0,-1).filter(x=>x.d>=from).map(x=>x.kg);
  const a=prev.filter(v=>v>0).sort((x,y)=>x-y);
  let q=null;if(a.length>=4){const p=t=>{const i=(a.length-1)*t,lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo);};q={lo:p(.25),mid:p(.5),hi:p(.75),max:a[a.length-1],min:a[0]};}
  const goal=(S.profile||{}).goal||'maintien';
  let w={w:'Pas encore de repère',t:'new'};
  if(q){const d=last.kg>q.hi?'up':last.kg<q.lo?'down':'in';
    w=d==='in'?{w:'Dans ta plage habituelle',t:'ok'}:d==='up'?{w:'Au-dessus de ta plage habituelle',t:goal==='prise'?'up':goal==='perte'?'low':'soon'}:{w:'En dessous de ta plage habituelle',t:goal==='perte'?'up':goal==='prise'?'low':'soon'};}
  /* bande du poids : axe resserré autour de la plage (± 2 kg) */
  const row={k:'Poids · '+dShort(last.d),v:fmtN(last.kg,1)+' kg',x:last.kg,q,t:w.t,w:w.w};
  const band=r=>{if(!r.q)return '<div class="mband none"><i></i></div>';const lo=Math.min(r.q.min,r.x)-1.5,hi=Math.max(r.q.max,r.x)+1.5,p=v=>Math.min(Math.max((v-lo)/(hi-lo)*100,0),100);
    return `<div class="mband" aria-hidden="true"><span class="nz" style="left:${p(r.q.lo)}%;width:${Math.max(p(r.q.hi)-p(r.q.lo),2)}%"></span><span class="md" style="left:${p(r.q.mid)}%"></span><b class="t-${r.t}" style="left:${p(r.x)}%"></b></div>`;};
  const V={perte:{up:['Ça descend','Sous ta plage habituelle, dans le sens de ton objectif.'],low:['Ça remonte un peu','Au-dessus de ta plage habituelle.']},prise:{up:['Ça monte','Au-dessus de ta plage, dans le sens de ton objectif.'],low:['Ça redescend un peu','Sous ta plage habituelle.']}}[goal]||{};
  const verdict=!q?['Ton miroir se règle','Encore quelques pesées pour connaître ta plage.']:w.t==='ok'?['Poids stable','Dans ta plage des 6 dernières semaines.']:(w.t==='up'?V.up:w.t==='low'?V.low:null)||['Ça bouge','Hors de ta plage habituelle.'];
  return `<div class="card mpanel"><div class="mph"><small>Miroir du poids</small><b>${verdict[0]}</b><span>${verdict[1]}</span></div>
    <div class="mrows"><div class="mrow"><div class="mrh"><span>${row.k}</span><b>${row.v}</b></div>${band(row)}<small class="t-${row.t}">${row.w}</small></div></div>
    ${q?'<p class="mleg"><i></i>ta plage sur 6 semaines</p>':''}</div>`;
}

/* Argent : les revenus du mois comparés à tes 12 derniers mois (mois vides exclus) */
function moneyMirror(){
  const d=new Date(),tot=m=>{const v=sum(S.incomes.filter(i=>i.m===m).map(i=>i.amount));return v>0?v:null;};
  /* mois comparé : le mois en cours s'il a des revenus, sinon le dernier mois renseigné (une case vide n'est pas un 0) */
  let off=tot(mkey(d))?0:1;if(!tot(mkey(new Date(d.getFullYear(),d.getMonth()-off,1))))return '';
  const md=new Date(d.getFullYear(),d.getMonth()-off,1),v=tot(mkey(md)),ms=[];
  for(let i=1;i<=12;i++)ms.push(mkey(new Date(md.getFullYear(),md.getMonth()-i,1)));
  const q=qrt(ms.map(tot)),w=mWord(v,q,false,x=>fmtK(x));
  const rows=[Object.assign({k:'Revenus de '+md.toLocaleDateString('fr-FR',{month:'long'}),v:fmtK(v),x:v,q,rel:1},w)];
  const mn=off?'Le mois dernier':'Ce mois-ci';
  const verdict=!q?['Ton miroir se règle','Quelques mois de revenus et Rythme te situera.']:w.t==='up'?['Beau mois',mn+', au-dessus de tes revenus habituels.']:w.t==='ok'?['Mois dans ton rythme',mn+', comme tes mois habituels.']:['Mois plus léger',mn+', en dessous de tes revenus habituels.'];
  return mirrorPanel(off?'Miroir du mois dernier':'Miroir du mois',verdict,rows,'les 12 mois précédents');
}

/* ================= pont vers le cadran (app/src/ui/Cadran.svelte) ================= */
window.__cadranModel=()=>{
  const td=todayK(),rec=S.work.days[td]||{},ns=nextStep(rec),d=new Date(),ws=wk(td),days=[0,1,2,3,4,5,6].map(i=>addD(ws,i)),pd=punchDue(),ctx=dayCtx(td);
  return {now:d.getHours()*60+d.getMinutes(),
    rec:{in:rec.in||'',lo:rec.lo||'',li:rec.li||'',out:rec.out||''},leave:leaveAt(rec)||'',workMin:workMin(rec,true),target:dayTarget(),workDay:!!ctx.work,
    step:ns?{k:ns[0],l:ns[1]}:null,due:pd?pd.st:'',
    events:evOn(td).map(e=>({id:e.id,title:e.title||e.kind,kind:e.kind,col:EK[e.kind]||EK.Perso,time:e.end?'':(e.time||''),dur:+e.dur||0})),
    move:{v:moveMin(td),g:S.goals.dayMin},sess:{v:inDays(days).length,g:S.goals.weekSessions},steps:{v:daySteps(td)||0,g:STEPGOAL()}};
};
