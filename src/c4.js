
/* ================= vues ================= */
const V={},M={},SP={};
const evPlanned=k=>evOn(k).filter(e=>e.kind==='Sport'&&!e.end);
function evRow(e,k,full){
  const dn=e.done&&e.done[k];
  return `<div class="row" style="align-items:stretch;gap:12px" ${full?`data-act="edite" data-id="${e.id}"`:''}><div class="evbar" style="background:${EK[e.kind]||EK.Perso}"></div><div style="flex:1;min-width:0"><div class="row-title">${esc(e.title)}${dn?' <span class="tag pos">fait</span>':''}</div><div class="row-sub">${hm(e)} · ${esc(e.kind)}${e.rep==='w'?' · chaque semaine':e.rep==='y'?' · chaque année':''}</div></div>
  <div style="display:flex;gap:6px;align-items:center;flex:none">${e.kind==='Sport'&&!e.end&&!dn&&k<=todayK()?`<button class="btn btn-ghost" style="padding:6px 10px;font-size:12.5px" data-act="evdone" data-id="${e.id}" data-k="${k}">Valider</button>`:''}${full?`<button class="row-del" data-act="dele" data-id="${e.id}" aria-label="Supprimer l'événement">×</button>`:''}</div></div>`;
}
function weekDots(){
  const td=todayK();
  return `<div class="wkstrip">${Array.from({length:7},(_,i)=>addD(td,i)).map(k=>{
    const kinds=[...new Set(evOn(k).map(e=>e.kind))].slice(0,3);
    return `<button class="daycell ${k===td?'tod':''}" data-act="gopl" data-id="${k}"><span>${new Date(k+'T12:00').toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')}</span><b>${+k.slice(8)}</b><i>${kinds.map(x=>`<u style="background:${k===td?'#fff':EK[x]}"></u>`).join('')}</i></button>`;}).join('')}</div>`;
}


/* ---- Ma journée ---- */
V.today=function(){
  if(ui.tl==='calc')return `<button class="back" data-act="tl" data-id="">‹ Aujourd'hui</button><h1 class="page" style="margin-top:0">Calcul de course</h1>${SP.calc()}`;
  const td=todayK(),tm=addD(td,1),ev0=evOn(td),ev1=evOn(tm),w=wOn(td),min=moveMin(td),smin=stepMin(td),g=S.goals.dayMin;
  const dtxt=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const ws=wk(td),days=[0,1,2,3,4,5,6].map(i=>addD(ws,i)),wsess=inDays(days);
  const ctx=dayCtx(td);
  const bars=lastDays(7).map(k=>({l:new Date(k+'T12:00').toLocaleDateString('fr-FR',{weekday:'narrow'}),v:moveMin(k),c:k===td?'var(--c-sport)':'var(--surface-3)'}));
  const wmn=workDay(td),wtg=Math.max(dayTarget(),60),pl=evPlanned(td),pld=pl.filter(e=>e.done&&e.done[td]).length;
  /* trois anneaux : clairs pour rester lisibles sur la carte colorée */
  const r3=ctx.work?{p:wmn/wtg,c1:'#FFFFFF',k:'Boulot',v:fmtH(wmn)+' / '+fmtH(wtg)}:{p:pl.length?pld/pl.length:1,c1:'#FFFFFF',k:'Planning',v:pld+' / '+pl.length};
  const RG=[{p:g?min/g:0,c1:'#FFC078',k:'Bouger',v:min+' / '+g+' min'},{p:S.goals.weekSessions?wsess.length/S.goals.weekSessions:0,c1:'#8CE99A',k:'Séances',v:wsess.length+' / '+S.goals.weekSessions+' cette sem.'},r3];
  RG.forEach(r=>r.c2=r.c1);
  const mo=momentOf(),B={fil:`  <div class="section-head"><h2 class="section-title">Ton fil</h2><a class="section-sub" href="#" data-act="gopl" data-id="${td}">Voir le planning</a></div>
  ${filCard()}${ev0.filter(e=>e.kind==='Sport'&&!e.end).length?`<div class="row-list" style="margin-top:12px">${ev0.filter(e=>e.kind==='Sport'&&!e.end).map(e=>evRow(e,td)).join('')}</div>`:''}
  ${ev1.length?`<div class="sublabel">Demain</div><div class="row-list">${ev1.map(e=>evRow(e,tm)).join('')}</div>`:''}
  <div style="margin-top:12px">${weekDots()}</div>

`,work:workCard(),sport:`  <div class="section-head"><h2 class="section-title">Sport</h2><span class="section-sub">${min} sur ${g} min</span></div>
  <div class="card"><div style="display:flex;align-items:center;gap:16px">
    <div class="rw" style="width:96px;height:96px;flex:none">${ring(g?min/g:0,'var(--c-sport)',96,10)}<div class="rc" style="flex-direction:column;font-size:22px;font-weight:700">${min}<small class="muted" style="font-size:12px;font-weight:600">min</small></div></div>
    <div style="flex:1;min-width:0"><div style="font-weight:650;font-size:16px">${min>=g?'Objectif atteint':min>0?'Encore '+(g-min)+' min':'Pas encore de séance'}</div>
    <div class="muted" style="font-size:14px;margin:3px 0 10px">${[w.length?w.map(x=>x.prog?progName(x.prog):SPORTS[x.type].name).join(', '):'',smin?'dont '+smin+' min de pas':''].filter(Boolean).join(' · ')||'Note une séance en deux gestes'}</div>
    <button class="btn btn-primary" style="width:100%" data-act="gosport">Ajouter une séance</button></div></div>
    <div style="margin-top:12px">${barChart(bars,{h:90,goal:g,goalLabel:g+' min'})}</div></div>

`,steps:stepsCard()};
  return `<h1 class="page cadh"><span>${dtxt}</span></h1>
  <div id="cadran"></div><button id="cadPunch" data-act="punch" hidden></button>
  ${vaultNudge()}
  ${mirrorCard(RG,`<div class="chips" style="margin-top:14px"><span class="chip static">${ctx.name}${ctx.min?' · '+ctx.min+' min prévues':''}</span>${streak()?`<span class="chip static">Série de ${streak()} j</span>`:''}</div>`)}
  ${MOMENT_ORDER[mo].map(k=>B[k]).join('')}
`;
};

/* ---- Planning v7 : Miroir de la journée + calendrier continu ----
   Le calendrier part de la semaine en cours et coule sur plusieurs mois ;
   les semaines à cheval sur deux mois restent entières. */
V.plan=function(){return `<h1 class="page">Planning</h1>${planMirror()}${planCal()}`;};

/* temps réservé d'un jour : événements à heure fixe (30 min par défaut) + boulot pointé */
const plBusy=k=>sum(evOn(k).filter(e=>e.time&&!e.end).map(e=>e.dur>0?e.dur:30))+(S.work.days[k]&&S.work.days[k].in?workDay(k):0);
const plWeekN=ws=>{const ids=new Set();for(let i=0;i<7;i++)evOn(addD(ws,i)).forEach(e=>ids.add(e.id));return ids.size;};

function planMirror(){
  const td=todayK(),ev=evOn(td),past8=[1,2,3,4,5,6,7,8].map(i=>addD(td,-7*i)),ws=wk(td);
  const n=ev.length,qn=qrt(past8.map(k=>evOn(k).length));
  const busy=plBusy(td),qb=qrt(past8.map(k=>plBusy(k)||null));
  const wn=plWeekN(ws),qw=qrt([1,2,3,4,5,6,7,8].map(i=>plWeekN(addD(ws,-7*i))));
  const wd=(v,q)=>!q?{w:'Pas encore de repère',t:'new'}:v>q.hi?{w:'Plus chargé que d\'habitude',t:'up'}:v>=q.lo?{w:'Dans ta normale',t:'ok'}:{w:'Plus léger que d\'habitude',t:'low'};
  const rows=[Object.assign({k:'Événements aujourd\'hui',v:String(n),x:n,q:qn},wd(n,qn)),
    Object.assign({k:'Temps réservé',v:busy?fmtH(busy):'—',x:busy,q:qb},wd(busy,qb)),
    Object.assign({k:'Cette semaine',v:wn+' événement'+(wn>1?'s':''),x:wn,q:qw},wd(wn,qw))];
  const off=ev.find(e=>e.kind==='Congé'||e.kind==='Voyage');
  const t=rows.map(r=>r.t).filter(x=>x!=='new'),up=t.filter(x=>x==='up').length,low=t.filter(x=>x==='low').length;
  const verdict=off?[off.kind==='Voyage'?'Jour de voyage':'Jour de congé',n>1?'Avec '+(n-1)+' autre'+(n>2?'s':'')+' chose'+(n>2?'s':'')+' de prévue'+(n>2?'s':'')+'.':'Rien d\'autre de prévu.']
    :!t.length?(n?['Ta journée',n+' événement'+(n>1?'s':'')+' de prévu'+(n>1?'s':'')+'.']:['Journée libre','Rien de prévu pour l\'instant.'])
    :up>=2||(up&&!low)?['Journée chargée','Plus remplie que tes journées habituelles.']
    :low&&!up?['Journée légère','De la place dans ton agenda.']
    :['Journée dans ton rythme','Comme tes journées habituelles.'];
  /* récap : ce qui est passé, en cours, à venir */
  const now=new Date(),nm=now.getHours()*60+now.getMinutes(),rec=S.work.days[td]||{};
  const timed=ev.filter(e=>e.time&&!e.end),allDay=ev.filter(e=>!e.time||e.end);
  const st=e=>{const a=tmin(e.time),b=a+(e.dur>0?e.dur:30);return b<=nm?'past':a<=nm?'now':'next';};
  const nxt=timed.find(e=>st(e)!=='past');
  const items=timed.map(e=>{const s=st(e);return `<button class="prc ${s}" data-act="plsel" data-id="${td}" data-jump="1"><i style="background:${EK[e.kind]||EK.Perso}"></i><span>${e.time}</span><b>${esc(e.title)}</b>${s==='now'?'<em>en cours</em>':e===nxt?'<em>ensuite</em>':''}</button>`;}).join('');
  const work=rec.in?`<span class="chip static">${IC('clock',14)}Boulot ${rec.in}${rec.out?' – '+rec.out:''} · ${fmtH(workDay(td))}</span>`:'';
  const tm=evOn(addD(td,1))[0];
  return `<div class="card mpanel plm"><div class="mph"><small>Miroir de la journée</small><b>${verdict[0]}</b><span>${verdict[1]}</span></div>
    <div class="mrows">${rows.map(r=>`<div class="mrow"><div class="mrh"><span>${r.k}</span><b>${esc(r.v)}</b></div>${mirrorBand(Object.assign({},r,{t:r.t==='new'?'new':'ok'}))}<small class="t-${r.t==='new'?'new':'ok'}">${r.w}</small></div>`).join('')}</div>
    ${rows.some(r=>r.q)?'<p class="mleg"><i></i>tes 8 derniers '+new Date(td+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'})+'s</p>':''}
    <div class="prec"><div class="sublabel" style="margin:0 0 8px">Récap du jour</div>
    ${allDay.length||work?`<div class="chips" style="margin-bottom:${items?10:0}px">${allDay.map(e=>`<span class="chip static"><i class="dot" style="background:${EK[e.kind]||EK.Perso}"></i>${esc(e.title)}</span>`).join('')}${work}</div>`:''}
    ${items?`<div class="prcl">${items}</div>`:allDay.length||work?'':'<p class="note" style="margin:0">Rien à l\'agenda aujourd\'hui.</p>'}
    ${tm?`<p class="note" style="margin:10px 0 0">Demain : <b>${esc(tm.title)}</b> · ${hm(tm)}</p>`:''}</div></div>`;
}

/* garde un jour visible dans le calendrier, puis le centre à l'écran */
function plShow(k){
  const s=addD(wk(todayK()),-7*(ui.pw||0));
  if(k<s)ui.pw=(ui.pw||0)+Math.ceil((new Date(s+'T12:00')-new Date(k+'T12:00'))/(7*864e5));
  const s2=addD(wk(todayK()),-7*(ui.pw||0)),e=addD(s2,7*((ui.pn||13)+(ui.pw||0))-1);
  if(k>e)ui.pn=(ui.pn||13)+Math.ceil((new Date(k+'T12:00')-new Date(e+'T12:00'))/(7*864e5))+2;
  ui.plGo=k;
}
function plAfter(){
  if(ui.plGo){const k=ui.plGo;ui.plGo=null;requestAnimationFrame(()=>{const c=document.querySelector('.mday[data-k="'+k+'"]');if(c)c.scrollIntoView({block:'center',behavior:reduceMo()?'auto':'smooth'});});}
  plMonth();
}
/* mois affiché dans l'en-tête collant : celui de la semaine qui passe dessous */
function plMonth(){
  const h=$('#calmon'),hd=$('.calhd');if(!h||!hd)return;
  const y=hd.getBoundingClientRect().bottom+4;let lab=null;
  document.querySelectorAll('.cal .mgrid').forEach(r=>{if(r.getBoundingClientRect().top<=y+30)lab=r.dataset.m;});
  lab=lab||(document.querySelector('.cal .mgrid')||{dataset:{}}).dataset.m;
  if(lab&&h.textContent!==lab)h.textContent=lab;
}
addEventListener('scroll',()=>{if(ui.tab==='plan')plMonth();},{passive:true});

const plMName=k=>{const s=new Date(k+'T12:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});return s[0].toUpperCase()+s.slice(1);};
function planCal(){
  if(!ui.sel)ui.sel=todayK();
  const td=todayK(),pn=(ui.pn||13)+(ui.pw||0),start=addD(wk(td),-7*(ui.pw||0));
  const sel=ui.sel,seen=new Set(),rows=[];
  for(let w=0;w<pn;w++){
    const ws=addD(start,7*w),days=[0,1,2,3,4,5,6].map(i=>addD(ws,i));
    const first=days.find(k=>k.endsWith('-01'));
    /* étiquette de mois : en tête, puis à chaque semaine qui contient un 1er */
    if(w===0||first)rows.push(`<div class="mlab">${plMName(days[6])}</div>`);
    const cells=days.map(k=>{
      const dt=new Date(k+'T12:00'),ev=evOn(k),hasW=wOn(k).length>0,alt=dt.getMonth()%2;
      const kinds=[...new Set(ev.map(e=>e.kind).concat(hasW?['Sport']:[]))].slice(0,4);kinds.forEach(x=>seen.add(x));
      const trip=ev.find(e=>e.end&&e.date<=k&&k<=e.end);
      const inR=ui.rs&&ui.re&&k>=ui.rs&&k<=ui.re,rc=inR?' rng'+(k===ui.rs?' rs':'')+(k===ui.re?' re':''):'';
      const one=dt.getDate()===1;
      return `<button class="mday ${alt?'alt':''} ${k<td?'past':''} ${sel===k&&!inR?'sel':''} ${k===td?'tod':''}${rc}" data-k="${k}" ${sel!==k&&(ev.length||hasW)?`style="background:color-mix(in srgb,${EK[(trip||ev[0]||{kind:'Sport'}).kind]} ${trip?26:14}%,var(--surface))"`:''} data-act="plsel" data-id="${k}"><b class="${one?'one':''}">${one?'1 '+dt.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''):dt.getDate()}</b><i>${kinds.map(x=>`<u style="background:${sel===k?'#fff':EK[x]}"></u>`).join('')}</i></button>`;}).join('');
    rows.push(`<div class="mgrid" data-m="${plMName(days[6])}">${cells}</div>`);
    if(days.includes(sel))rows.push(planDay(sel));
  }
  const sm=new Date(start+'T12:00');
  const up=[];for(let i=0;i<90&&up.length<6;i++){const k=addD(td,i);evOn(k).forEach(e=>{if(!up.find(x=>x.e.id===e.id)&&up.length<6)up.push({k,e});});}
  const ks=Object.keys(EK).filter(k=>seen.has(k));
  return `
  <div class="chips plq">${sel!==td||ui.pw?'<button class="chip" data-act="pltoday">Aujourd\'hui</button>':''}<button class="chip ${ui.rmode?'on':''}" data-act="plmulti">${IC('cal',15)}Plusieurs jours</button><button class="chip" data-act="newev">+ Événement</button><button class="chip" data-act="plquick" data-id="Congé"><span class="dot" style="background:${EK['Congé']}"></span>Congé</button><button class="chip" data-act="plquick" data-id="Voyage"><span class="dot" style="background:${EK.Voyage}"></span>Voyage</button></div>
  ${ui.rmode?`<p class="note plhint">${ui.rpick?'Touche le dernier jour.':'Touche le premier jour, puis le dernier.'} Astuce : appui long sur un jour puis glisse.</p>`:''}
  <div class="cal">
    <div class="calhd"><b id="calmon">${plMName(addD(start,6))}</b><div class="mhead">${['L','M','M','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div></div>
    <button class="calmore up" data-act="plpast">${IC('cal',15)}Semaines passées</button>
    ${rows.join('')}
    <button class="calmore" data-act="plmore">Afficher 3 mois de plus</button>
  </div>
  ${ks.length?`<div class="lgrow">${ks.map(k=>`<span class="lg"><span class="dot" style="background:${EK[k]}"></span>${k}</span>`).join('')}</div>`:''}
  ${up.length?`<div class="section-head"><h2 class="section-title">À venir</h2></div><div class="row-list">${up.map(({k,e})=>`<div class="row" style="align-items:stretch;gap:12px;cursor:pointer" data-act="plsel" data-id="${k}" data-jump="1"><div class="evbar" style="background:${EK[e.kind]}"></div><div style="flex:1;min-width:0"><div class="row-title">${esc(e.title)}</div><div class="row-sub">${k===td?'Aujourd\'hui':dShort(k)} · ${hm(e)}</div></div></div>`).join('')}</div>`:''}`;
}

/* le jour touché s'ouvre sous sa semaine : événements, séances, saisie */
function planDay(sel){
  const evs=evOn(sel),ws=wOn(sel);
  const d=ui.edraft,f=(l,k,attr,cls='')=>`<div class="field ${cls}"><label>${l}</label><input data-e="${k}" value="${esc(d[k]||'')}" ${attr}></div>`;
  const ch=(k,v,l)=>`<button class="chip ${String(d[k]||'')===String(v)?'on':''}" data-act="eset" data-k="${k}" data-v="${v}">${l}</button>`;
  const ndays=d&&d.end&&d.end>d.date?Math.round((new Date(d.end+'T12:00')-new Date(d.date+'T12:00'))/864e5)+1:1;
  const form=ui.open.fe&&d?`<div class="form-panel qadd" style="margin:10px 0 0">
    <div class="qadd-h"><b>${d.id?'Modifier l\'événement':'Nouvel événement'}</b><span>${d.date?(ndays>1?'Du '+dShort(d.date)+' au '+dShort(d.end)+' · '+ndays+' jours':dLong(d.date)):''}</span></div>
    <div class="chips qk">${Object.keys(EK).map(x=>`<button class="chip ${d.kind===x?'on':''}" data-act="eset" data-k="kind" data-v="${x}"><span class="dot" style="background:${EK[x]}"></span>${x}</button>`).join('')}</div>
    <div class="form-grid" style="margin-top:12px">
    ${f('Titre','title','placeholder="'+(EVT[d.kind]||'Titre')+'"','wide')}
    ${f('Du','date','type="date"')}${f('Au','end','type="date"')}</div>
    <div class="sublabel" style="margin:14px 2px 8px">Heure</div>
    <div class="chips">${ch('time','','Toute la journée')}${ch('time','08:00','8:00')}${ch('time','12:30','12:30')}${ch('time','18:00','18:00')}${ch('time','19:00','19:00')}</div>
    ${d.time?`<div class="form-grid" style="margin-top:10px">${f('Heure précise','time','type="time"')}${f('Durée (min)','dur','type="number" inputmode="numeric"')}</div>
    <div class="chips" style="margin-top:8px">${ch('dur','30','30 min')}${ch('dur','60','1 h')}${ch('dur','90','1 h 30')}${ch('dur','120','2 h')}</div>`:''}
    <div class="sublabel" style="margin:14px 2px 8px">Répétition</div>
    <div class="chips">${ch('rep','','Aucune')}${ch('rep','w','Chaque semaine')}${ch('rep','y','Chaque année')}</div>
    ${d.kind==='Sport'?`<div class="field" style="margin-top:12px"><label>Sport</label><select data-e="sport">${Object.entries(SPORTS).map(([k,v])=>`<option value="${k}" ${d.sport===k?'selected':''}>${v.name}</option>`).join('')}</select></div>`:''}
    <div class="form-actions"><button class="btn btn-primary" data-act="adde">${d.id?'Enregistrer':'Ajouter'+(ndays>1?' sur '+ndays+' jours':'')}</button><button class="btn" data-act="toggle" data-id="fe">Annuler</button>${d.id?`<button class="btn btn-ghost" data-act="evdup" data-id="${d.id}">Dupliquer</button><button class="btn btn-ghost danger" data-act="dele" data-id="${d.id}">Supprimer</button>`:''}</div></div>`
    :`<button class="btn btn-ghost pdadd" data-act="newev">+ Ajouter ce jour-là</button>`;
  return `<div class="pday"><div class="pdh cap1">${dLong(sel)}</div>
  ${evs.length||ws.length?`<div class="row-list">${evs.map(e=>evRow(e,sel,true)).join('')}${ws.map(x=>`<div class="row" style="align-items:stretch;gap:12px"><div class="evbar" style="background:${SPORTS[x.type].col}"></div><div style="flex:1"><div class="row-title">${SPORTS[x.type].name}${x.src==='strava'?'<span class="src">Strava</span>':''}</div><div class="row-sub">Séance enregistrée · ${x.min} min${x.dist?' · '+fmtN(x.dist,1)+' km':''}</div></div></div>`).join('')}</div>`:'<p class="note" style="margin:0 2px">Rien ce jour-là.</p>'}
  ${form}</div>`;
}


/* ---- Boulot (dans Ma journée) : pointage modifiable ---- */
function dueBanner(){
  const p=punchDue();if(!p)return '';
  const t=p.st==='late'?'Tu n\'as pas pointé '+p.label:p.st==='soon'?'Bientôt : pointer '+p.label:'C\'est l\'heure de pointer '+p.label;
  const s=p.st==='late'?'Prévu entre '+hm2(p.w[0])+' et '+hm2(p.w[1])+' · l\'heure reste modifiable':'Créneau habituel '+hm2(p.w[0])+'–'+hm2(p.w[1]);
  return `<div class="pdue ${p.st}"><div class="pdi">${IC('clock',20)}</div><div class="pdt"><b>${t}</b><small>${s}</small></div><button class="pdb" data-act="punch">Pointer <span id="pdnow">${hhmm()}</span></button></div>`;
}
function workCard(){
  const td=todayK(),rec=S.work.days[td]||{},ns=nextStep(rec),tgt=S.work.target||39;
  const ws=wk(td),wkMin=workWeek(ws),pct=Math.min(wkMin/(tgt*60),1);
  if(!dayCtx(td).work&&!rec.in)return '';
  const open=!!ui.open.wk||!!punchDue();
  const head=`<div class="section-head"><h2 class="section-title">Boulot</h2><span class="section-sub">${fmtH(wkMin)} sur ${tgt} h cette semaine</span></div>`;
  if(!open)return head+`<button class="card wkmini" data-act="toggle" data-id="wk"><div style="flex:1;min-width:0"><b id="wlive">${fmtH(workMin(rec,true))}</b><small>${rec.in?'Arrivée '+rec.in+(rec.out?' · départ '+rec.out:ns?' · prochaine étape : '+ns[1].toLowerCase():''):'Pas encore pointé'}</small></div><span class="mxgo" style="margin:0">Détails ›</span></button>`;
  return head+`<div class="card punch">
    <div class="bignum" id="wlive">${fmtH(workMin(rec,true))}</div>
    <div class="muted" style="font-size:13px;margin-top:-8px">travaillées aujourd'hui</div>
    <button class="pbtn ${ns?'':'done'} ${punchDue()?'due':''}" data-act="punch" ${ns?'':'disabled'} aria-label="Pointer"><span>${ns?ns[1]:'Journée finie'}</span><small>${ns?'Appuie pour pointer':'À demain'}</small></button>
    <div class="steps">${PSTEPS.map(([k,l])=>`<label class="${rec[k]?'on':''}">${l}<input type="time" value="${rec[k]||''}" data-wt="${k}" data-wd="${td}" aria-label="Modifier ${l}"></label>`).join('')}</div>
    ${leaveAt(rec)?`<div class="leave">${IC('clock',15)}<span>Départ pour ${fmtH(dayTarget())} : <b>${leaveAt(rec)}</b></span></div>`:''}
    <div class="muted" style="font-size:12px">Touche une heure pour la modifier.</div>
    ${ns&&ns[0]==='lo'?'<button class="chip" data-act="nolunch">Pas de pause aujourd\'hui</button>':''}
    <div class="progress" style="width:100%;height:10px"><div style="width:${Math.round(pct*100)}%;background:linear-gradient(90deg,var(--tc),var(--tc2))"></div></div>
  </div>
  <details class="card wdet" ${ui.open.wst?'open':''}><summary data-act="togglesum" data-id="wst"><span>Stats et historique</span><span class="muted" style="font-size:13px">${ui.open.wst?'Masquer':'Afficher'}</span></summary>${ui.open.wst?workStats():''}</details>`;
}
function workStats(){
  const td=todayK(),tgt=S.work.target||39,ws=wk(td),dt=dayTarget();
  const dayItems=[0,1,2,3,4,5,6].map(i=>{const k=addD(ws,i);return {l:['L','M','M','J','V','S','D'][i],v:workDay(k),c:k===td?'var(--tc)':'var(--surface-3)'};});
  const wsList=weeks(8);
  const wkItems=wsList.map(k=>({l:dShort(k).split(' ')[0],v:workWeek(k),c:k===ws?'var(--tc)':'var(--surface-3)'}));
  const done=Object.keys(S.work.days).filter(workDone).sort();
  const past=done.filter(k=>k>=addD(td,-28));
  const avgDay=avg(past.map(workDay));
  const avgIn=avg(past.map(k=>tmin(S.work.days[k].in))),avgOut=avg(past.map(k=>tmin(S.work.days[k].out)));
  const lun=past.map(k=>S.work.days[k]).filter(r=>r.lo&&r.li&&r.li>r.lo).map(r=>tmin(r.li)-tmin(r.lo));
  /* solde : chaque journée complète comparée à l'objectif du jour (week-end : tout compte en plus) */
  const diff=k=>workDay(k)-(isWkday(k)?dt:0);
  const bal=sum(done.map(diff));
  const sg=v=>(v>=0?'+':'−')+fmtH(Math.abs(v));
  const mk=td.slice(0,7),mDays=done.filter(k=>k.startsWith(mk));
  const mTot=sum(mDays.map(workDay)),mBal=sum(mDays.map(diff));
  const wkLeft=tgt*60-workWeek(ws);
  const long=past.length?past.reduce((a,k)=>workDay(k)>workDay(a)?k:a):null;
  const dows=[1,2,3,4,5].map(d=>{const ks=done.filter(k=>k>=wsList[0]&&new Date(k+'T12:00').getDay()===d);return {l:['L','M','M','J','V'][d-1],v:ks.length?avg(ks.map(workDay)):0,c:'var(--tc)'};});
  const months=[5,4,3,2,1,0].map(i=>{const d=new Date(td+'T12:00');d.setDate(1);d.setMonth(d.getMonth()-i);const m=dkey(d).slice(0,7);
    return {l:d.toLocaleDateString('fr-FR',{month:'short'}).replace('.',''),v:sum(done.filter(k=>k.startsWith(m)).map(workDay)),c:m===mk?'var(--tc)':'var(--surface-3)'};});
  const sd=ui.wd||td,sr=S.work.days[sd]||{};
  /* saisie d'un jour : brouillon jusqu'à « Valider » */
  const dr=ui.wdraft&&ui.wdraft.k===sd?ui.wdraft:null,fv=dr||sr,dmin=dr?workMin(dr,false):0;
  const hist=Object.keys(S.work.days).filter(k=>S.work.days[k].in).sort().reverse().slice(0,8);
  const box=(k,v,s)=>`<div class="stat box"><div class="k">${k}</div><div class="v">${v}</div>${s?`<div class="s">${s}</div>`:''}</div>`;
  return `<div style="margin-top:14px">
  <div class="sublabel" style="margin-top:0">Cette semaine</div>${barChart(dayItems,{h:120,fy:v=>fmtN(v/60,1)+' h'})}
  <div class="grid2" style="margin-top:12px">
    ${box(wkLeft>0?'Reste cette semaine':'Semaine faite',wkLeft>0?fmtH(wkLeft):sg(-wkLeft),'sur '+tgt+' h')}
    ${box('Solde d\'heures',done.length?sg(bal):'—',done.length?'depuis le '+dShort(done[0])+' · '+fmtH(dt)+' par jour':'aucune journée complète')}
  </div>
  <div class="sublabel">Ce mois-ci</div>
  <div class="grid2">
    ${box('Heures travaillées',mDays.length?fmtH(mTot):'—',mDays.length+' jour'+(mDays.length>1?'s':'')+' complet'+(mDays.length>1?'s':''))}
    ${box('Solde du mois',mDays.length?sg(mBal):'—','vs '+fmtH(dt)+' par jour')}
  </div>
  <div class="sublabel">4 dernières semaines</div>
  <div class="grid2">
    ${box('Moyenne par jour',past.length?fmtH(avgDay):'—')}
    ${box('Pause déjeuner',lun.length?fmtH(avg(lun)):'—','en moyenne')}
    ${box('Arrivée moyenne',past.length?mhm(avgIn):'—')}
    ${box('Départ moyen',past.length?mhm(avgOut):'—')}
    ${long?box('Plus longue journée',fmtH(workDay(long)),dLong(long)):''}
    ${past.length?box('Jours complets',past.length,'sur 4 semaines'):''}
  </div>
  <div class="sublabel">Heures par semaine</div>${barChart(wkItems,{h:130,goal:tgt*60,goalLabel:tgt+' h',fy:v=>fmtN(v/60,0)})}
  ${dows.some(d=>d.v>0)?`<div class="sublabel">Moyenne par jour de la semaine</div><div class="note" style="margin:-4px 4px 6px">Pointillés : ${fmtH(dt)}</div>${barChart(dows,{h:120,goal:dt,fy:v=>fmtN(v/60,1)})}`:''}
  <div class="sublabel">Heures par mois</div>${barChart(months,{h:120,fy:v=>fmtN(v/60,0)})}
  <div class="sublabel">Modifier une journée</div>
  <div class="form-panel" style="margin:0"><div class="form-grid">
    <div class="field wide"><label>Date</label><input type="date" value="${sd}" data-wdate="1"></div>
    ${PSTEPS.map(([k,l])=>`<div class="field"><label>${l}</label><input type="time" value="${fv[k]||''}" data-wdr="${k}" data-wd="${sd}"></div>`).join('')}</div>
    <button class="btn btn-ghost" style="width:100%;margin-top:12px" data-act="wfull" data-id="${sd}">Journée complète · ${fmtH(dt)}</button>
    <p class="note" style="margin:8px 2px 0">${dr?'Total : <b>'+fmtH(dmin)+'</b> · pas encore enregistré.':'Saisis tes heures, ou remplis une journée complète (congé compté 39 h / 5), puis valide.'}</p>
    <div class="form-actions"><button class="btn btn-primary" data-act="wdsave" ${dr?'':'disabled'}>Valider</button>${dr?'<button class="btn" data-act="wdcancel">Annuler</button>':''}<button class="btn btn-ghost danger" data-act="wclear">Effacer</button></div></div>
  <div class="form-panel" style="margin:12px 0 0"><div class="field"><label>Objectif hebdomadaire (heures)</label><input type="number" inputmode="decimal" value="${tgt}" data-wtarget="1"></div></div>
  <div class="row-list" style="margin-top:12px">${hist.map(k=>{const r=S.work.days[k];return `<div class="row" style="cursor:pointer" data-act="wsel" data-id="${k}"><div><div class="row-title cap1">${dLong(k)}</div><div class="row-sub">${r.in||'--'} à ${r.out||'--'}${r.lo&&r.li?' · pause '+r.lo+' à '+r.li:''}</div></div><span class="row-value">${fmtH(workDay(k))}</span></div>`;}).join('')||'<div class="empty">Aucun pointage pour le moment.</div>'}</div></div>`;
}
