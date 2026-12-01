
/* ================= réglages ================= */
function sheetInner(){
  const act=R.profiles.find(p=>p.id===R.active),pf=R.prefs;
  return `<div class="sheet-in">
  <div class="sheet-top"><h1 class="page" style="margin:0">Réglages</h1><button class="btn btn-primary" style="flex:none" data-act="closeset">OK</button></div>

  <details class="setg vset" data-keep="sgdata" ${ui.open.sgdata?'open':''}><summary><span><b>Mes données</b><small>Copie complète, copies automatiques, contrôle</small></span></summary>
  ${vaultHTML()}
  </details>

  <div class="row-list" style="margin-top:12px"><div class="row"><div><div class="row-title">Interface 3D</div><div class="row-sub">Coupée : l'interface classique revient, mêmes données</div></div><button class="btn btn-ghost" style="flex:none" data-act="n3sw">${R.prefs.n3===0?'Activer':'Couper'}</button></div></div>

  <div class="sublabel">Profils</div>
  <div class="row-list">${R.profiles.map(p=>`<div class="row" style="cursor:pointer" data-act="switchprof" data-id="${p.id}"><div class="row-title">${esc(p.name)}</div>${p.id===R.active?'<span class="tag pos">actif</span>':'<span class="muted" style="font-size:12.5px">Passer sur ce profil</span>'}</div>`).join('')}</div>
  <div class="card" style="margin-top:10px">
    <div class="field"><label>Renommer le profil actif</label><div style="display:flex;gap:8px"><input id="pr-name" value="${esc(act.name)}" class="inl"><button class="btn btn-ghost" data-act="renprof">Renommer</button></div></div>
    <div class="field" style="margin-top:12px"><label>Nouveau profil (données séparées)</label><div style="display:flex;gap:8px"><input id="pr-new" placeholder="Prénom" class="inl"><button class="btn btn-primary" style="flex:none" data-act="addprof">Créer</button></div></div>
    ${R.profiles.length>1?`<button class="btn btn-ghost danger" style="width:100%;margin-top:12px" data-act="delprof">${ui.open.delp?'Confirmer la suppression de « '+esc(act.name)+' »':'Supprimer le profil actif'}</button>`:''}</div>

  <div class="sublabel">Apparence</div>
  <div class="card"><div class="field" style="margin:0"><label>Mode</label><div class="seg" style="margin:0">${[['auto','Auto'],['light','Clair'],['dark','Sombre']].map(([k,l])=>`<button class="${pf.theme===k?'on':''}" data-act="theme" data-id="${k}">${l}</button>`).join('')}</div></div></div>

  <div class="sublabel">Confort</div>
  <div class="card">
    <div class="field" style="margin:0"><label>Taille du texte</label>
      <div class="fsprev" style="--fsp:${pf.fs||1}"><b>Aa</b><span>${pf.fs>=1.3?'Maxi':pf.fs>=1.2?'Très grand':pf.fs>=1.1?'Grand':'Standard'}</span></div>
      <div class="seg" style="margin:0">${[[1,'A'],[1.1,'A+'],[1.2,'A++'],[1.32,'A+++']].map(([k,l])=>`<button class="${(pf.fs||1)===k?'on':''}" data-act="fs" data-id="${k}" aria-pressed="${(pf.fs||1)===k}" aria-label="Taille ${l}">${l}</button>`).join('')}</div></div>
    <div style="margin-top:12px">${[['hc','Contraste renforcé','Panneaux opaques, textes et bords plus nets.',pf.hc],['rmt','Réduire les animations','Coupe les mouvements et les effets.',pf.rm==='reduce'],['warm','Lumière douce le soir','Voile chaud de 21 h à 6 h, plus reposant pour les yeux.',pf.warm],['snd','Sons discrets','Crans du cadran et pointage. Suit le mode silencieux.',pf.snd],['hap','Vibrations','Si ton iPhone le permet.',pf.hap],['use','Journal d\'usage','Note l\'écran ou le bouton et l\'heure, jamais le contenu. Couper efface le journal.',pf.use!==0]].map(([k,l,s,on])=>`<div class="tglrow"><div class="tx"><b>${l}</b><small>${s}</small></div><button class="tgl" role="switch" aria-checked="${!!on}" aria-label="${l}" data-act="pref" data-id="${k}"></button></div>`).join('')}</div></div>

  <div class="sublabel">Objectifs</div>
  <div class="card"><div class="form-grid">
    <div class="field"><label>Sport par jour (min)</label><input type="number" inputmode="numeric" value="${S.goals.dayMin}" data-goal="dayMin"></div>
    <div class="field"><label>Séances par semaine</label><input type="number" inputmode="numeric" value="${S.goals.weekSessions}" data-goal="weekSessions"></div>
    <div class="field wide"><label>Heures de boulot par semaine</label><input type="number" inputmode="decimal" value="${S.work.target}" data-wtarget="1"></div></div></div>

  <details class="setg" data-keep="sgimp" ${ui.open.sgimp?'open':''}><summary><span><b>Imports et synchronisation</b><small>Strava, heures travaillées, pas Santé</small></span></summary>
  <div class="sublabel">Strava</div>
  <div class="card"><p class="note" style="margin:0 0 10px">La connexion directe n'est pas possible depuis une page comme celle-ci. Sur strava.com, ouvre Paramètres, Mon compte, puis « Télécharger ou supprimer votre compte » pour demander l'export. Dépose ici le fichier <b>activities.csv</b> du dossier reçu. Les courses, la musculation, le padel et le surf sont importés, sans doublon.</p>
    <input id="sv-f" type="file" accept=".csv,text/csv"><div class="form-actions"><button class="btn btn-primary" data-act="svimport">Importer</button></div>
    ${S.imported?`<p class="note">${S.imported} sortie${S.imported>1?'s':''} déjà importée${S.imported>1?'s':''}.</p>`:''}</div>

  <div class="sublabel">Heures travaillées</div>
  <div class="card"><p class="note" style="margin:0 0 10px">Importe un fichier Excel (.xlsx, .xls) ou .csv avec une ligne par jour : <b>Date</b>, <b>Début</b>, <b>Fin</b>, et si tu veux <b>Pause</b> (ou début et fin de pause). Une colonne <b>Heures</b> seule marche aussi. Les jours déjà pointés ne sont pas écrasés.</p>
    <input id="hr-f" type="file" accept=".xlsx,.xls,.csv,.ods"><div class="form-actions"><button class="btn btn-primary" data-act="hrimport">Importer les heures</button></div>${ui.hmsg?`<p class="note" style="color:var(--text);font-weight:600">${esc(ui.hmsg)}</p>`:''}</div>

  <div class="sublabel">Pas (app Santé)</div>
  <div class="card"><p class="note" style="margin:0 0 10px">Colle les pas copiés par ton raccourci, ou importe tout l'historique depuis l'export de l'app Santé (fichier <b>export.xml</b>, après avoir ouvert le zip dans Fichiers).</p>
    <div class="form-actions" style="margin-top:0"><button class="btn btn-ghost" data-act="stepsguide">Comment faire</button><button class="btn btn-ghost" data-act="stepspaste">Coller mes pas</button></div>
    <input id="stx-f" type="file" accept=".xml,text/xml,application/xml" style="margin-top:12px"><div class="form-actions"><button class="btn btn-primary" data-act="stepsxml">Importer export.xml</button></div><p class="note stxp" style="margin:4px 0 0"></p>
    <div class="field" style="margin-top:10px"><label>Synchro automatique : lien de ton Gist GitHub</label><input data-stepsync="1" value="${esc(S.stepsSync||'')}" placeholder="https://gist.github.com/…" autocomplete="off" autocapitalize="off"></div>
    <div class="form-actions" style="margin-top:8px"><button class="btn btn-ghost" data-act="stepsynctest">Synchroniser maintenant</button></div>
    ${S.stepsSyncAt?`<p class="note" style="margin:4px 0 0">Dernière synchro : ${new Date(S.stepsSyncAt).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</p>`:''}
    <div class="field" style="margin-top:10px"><label>Part des pas dans l'objectif sport (%)</label><input type="number" inputmode="numeric" value="${stepPct()}" data-steppct="1"></div><p class="note" style="margin:4px 0 0">Atteindre ton objectif de pas remplit ce pourcentage de tes ${S.goals.dayMin} min de sport du jour.</p>
    <div class="field" style="margin-top:10px"><label>Objectif de pas par jour</label><input type="number" inputmode="numeric" value="${S.stepGoal||10000}" data-stepgoal="1"></div>
    <div class="field" style="margin-top:10px"><label>Pas de mes courses</label><select data-runmode="1"><option value="in"${runMode()==='in'?' selected':''}>Je cours avec mon iPhone</option><option value="add"${runMode()==='add'?' selected':''}>Je cours sans iPhone : les ajouter</option></select></div><p class="note" style="margin:4px 0 0">Avec l'iPhone, Grain isole la course dans tes pas (environ 160 pas par minute) : seule la marche remplit la part pas de ton objectif sport. Sans iPhone, l'estimation s'ajoute à tes pas du jour.</p></div>

  </details>

  <details class="setg" data-keep="sgnot" ${ui.open.sgnot?'open':''}><summary><span><b>Rappels et installation</b><small>Calendrier, app sur l\'iPhone</small></span></summary>
  <div class="sublabel">Notifications</div>
  <div class="card"><p class="note" style="margin:0 0 10px">L'app étant 100 % locale, les notifications passent par le Calendrier de ton iPhone : ajoute les rappels une fois, il te prévient tout seul, même app fermée.</p>
    <button class="btn btn-primary" style="width:100%" data-act="icspt">Rappels de pointage (lun–ven)</button>
    <p class="note" style="margin:6px 0 10px">7:00 arrivée · 12:00 pause · 13:00 retour · 17:00 départ, sauf tes jours de congé.</p>
    <button class="btn btn-ghost" style="width:100%" data-act="icspl">Ajouter mon planning au Calendrier</button>
    <p class="note" style="margin:6px 0 0">Rappel 30 min avant chaque événement à venir. Sur l'iPhone, choisis « Calendrier » puis « Tout ajouter ».</p></div>

  <div class="sublabel">Sur ton iPhone</div>
  <div class="card"><p class="note" style="margin:0">${(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'Grain est installée comme une app sur cet appareil. Tes données restent sur le téléphone.'+'<br>Version du '+BUILD+'. <button class="chip" style="margin-top:8px" data-act="appupd">Rechercher une mise à jour</button>':'Pour une vraie app (icône, plein écran, hors ligne), installe la version autonome de Grain depuis Safari : Partager, puis <b>Sur l\'écran d\'accueil</b>. Pour passer tes données, utilise « Enregistrer une copie » ici puis « Restaurer » dans l\'app.'}</p></div>

  </details>

  <details class="setg danger" data-keep="sgdel" ${ui.open.sgdel?'open':''}><summary><span><b>Effacer les données</b><small>Profil ou tout Grain</small></span></summary>
  <div class="card"><p class="note" style="margin:0 0 10px">Pense à enregistrer une copie avant. Ce qui est effacé ne peut pas être récupéré.</p>
    <button class="btn btn-ghost danger" style="width:100%" data-act="wipeprof">Remettre ce profil à zéro</button>
    <button class="btn danger" style="width:100%;margin-top:10px;background:var(--negative);color:#fff" data-act="wipeall">Tout effacer (tous les profils)</button></div>
  ${ui.msg&&ui.sheet?`<p class="note" style="color:var(--text)">${esc(ui.msg)}</p>`:''}
  </details>
  </div>`;
}
function renderSheet(){
  const el=$('#sheet');
  if(!ui.sheet){el.innerHTML='';document.body.style.overflow=$('#pdfv')?'hidden':'';return;}
  const old=$('#sh'),st=old?old.scrollTop:0;
  el.innerHTML=`<div class="sheet ${old?'static':''}" id="sh">${sheetInner()}</div>`;
  $('#sh').scrollTop=st;document.body.style.overflow='hidden';
}

/* ================= fichiers ================= */
function askConfirm(k){ui.cf=k;ui.cfstep=1;renderConfirm();}
function closeConfirm(){const m=$('#cfm');if(m){m.classList.add('out');setTimeout(()=>m.remove(),250);}ui.cf=null;syncBar();}
function renderConfirm(){
  const k=ui.cf,act=R.profiles.find(p=>p.id===R.active),all=k==='wipeall',s2=ui.cfstep===2;
  const n=all?R.profiles.length:1,nw=all?sum(R.profiles.map(p=>((p.data||{}).workouts||[]).length)):S.workouts.length;
  const t=all?(s2?'Vraiment tout effacer ?':'Tout effacer ?'):'Remettre « '+esc(act.name)+' » à zéro ?';
  const d=all?(s2?'Dernière confirmation. Il n\'y aura aucun moyen de revenir en arrière.':n+' profil'+(n>1?'s':'')+', '+nw+' séance'+(nw>1?'s':'')+', tes placements, revenus, heures et fiches de paie seront supprimés.'):nw+' séance'+(nw>1?'s':'')+', placements, revenus et heures de ce profil seront supprimés. Les autres profils ne bougent pas.';
  let m=$('#cfm');if(!m){m=document.createElement('div');m.id='cfm';m.className='cfm';document.body.appendChild(m);}
  m.innerHTML=`<div class="cfbox" role="alertdialog" aria-modal="true" aria-labelledby="cft"><div class="cfi">${IC(s2?'warn':'trash',26)}</div><h3 id="cft">${t}</h3><p>${d}</p>
    <button class="btn btn-ghost" style="width:100%" data-act="vfull">Enregistrer une copie complète d'abord</button>
    <div class="cfrow"><button class="btn" data-act="cfno">Annuler</button><button class="btn cfdel" data-act="cfyes">${all?(s2?'Oui, tout effacer':'Effacer'):'Remettre à zéro'}</button></div></div>`;
  const box=m.querySelector('.cfbox');box.classList.remove('shake');void box.offsetWidth;if(s2)box.classList.add('shake');
}
function doWipe(k){
  if(k==='wipeprof'){const pr=R.profiles.find(p=>p.id===R.active);pr.data=blank();useProfile();resetUi();save();ui.msg='Profil remis à zéro.';renderSheet();render();toast('Profil remis à zéro');return;}
  try{localStorage.removeItem(KEY);localStorage.removeItem('rythme_v3');}catch(er){}
  try{indexedDB.deleteDatabase('rythme_files');}catch(er){}
  try{window.__wipeStore&&window.__wipeStore();}catch(er){}
  R={active:null,profiles:[{id:uid(),name:'Moi',data:blank()}],prefs:{accent:ACCENTS[0][1],theme:'auto'}};R.active=R.profiles[0].id;
  applyPrefs();useProfile();resetUi();save();ui.msg='Toutes les données ont été effacées.';renderSheet();render();toast('Données effacées');
}
/* ---- rappels dans le Calendrier de l'iPhone (.ics, notifications natives, 100 % local) ---- */
const icsD=(k,t)=>k.replace(/-/g,'')+'T'+t.replace(':','')+'00';
const icsEsc=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
function icsWrap(evs){return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Grain//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Grain'].concat(evs,['END:VCALENDAR']).join('\r\n');}
function icsPointage(){
  let k=todayK();while(new Date(k+'T12:00').getDay()!==1)k=addD(k,1);
  const offs=[];for(let i=0;i<400;i++){const d=addD(todayK(),i);if(evOn(d).some(e=>e.kind==='Congé'))offs.push(d);}
  const st=Date.now();
  return icsWrap([['in','07:00','Pointer ton arrivée'],['lo','12:00','Pointer ta pause déjeuner'],['li','13:00','Pointer ton retour'],['out','17:00','Pointer ton départ']].map(([id,t,txt])=>{
    const e=t.split(':'),end=pad(+e[0])+':'+pad(+e[1]+5);
    return ['BEGIN:VEVENT','UID:rythme-'+id+'@rythme','DTSTAMP:'+icsD(todayK(),'00:00')+'Z','DTSTART:'+icsD(k,t),'DTEND:'+icsD(k,end),'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',
      ...(offs.length?['EXDATE:'+offs.map(d=>icsD(d,t)).join(',')]:[]),'SUMMARY:'+icsEsc(txt),'DESCRIPTION:Ouvre Grain pour pointer.','TRANSP:TRANSPARENT',
      'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(txt),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n');}));
}
function icsPlanning(){
  const td=todayK(),evs=S.events.filter(e=>(e.end||e.date)>=td&&e.kind!=='Congé');
  return icsWrap(evs.map(e=>{const allDay=!e.time||e.end;const L=['BEGIN:VEVENT','UID:rythme-'+e.id+'@rythme','DTSTAMP:'+icsD(td,'00:00')+'Z'];
    if(allDay){L.push('DTSTART;VALUE=DATE:'+e.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+addD(e.end||e.date,1).replace(/-/g,''));}
    else{const[h,m]=e.time.split(':').map(Number),t2=h*60+m+(+e.dur||60);L.push('DTSTART:'+icsD(e.date,e.time),'DTEND:'+icsD(e.date,pad(Math.floor(t2/60)%24)+':'+pad(t2%60)));}
    if(e.rep==='w')L.push('RRULE:FREQ=WEEKLY');else if(e.rep==='o')L.push('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');else if(e.rep==='m')L.push('RRULE:FREQ=MONTHLY');else if(e.rep==='y')L.push('RRULE:FREQ=YEARLY');
    if(e.ex&&e.ex.length&&!allDay)L.push('EXDATE:'+e.ex.map(d=>icsD(d,e.time)).join(','));
    L.push('SUMMARY:'+icsEsc(e.title||e.kind),'CATEGORIES:'+icsEsc(e.kind));
    if(!allDay)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.title||e.kind),'TRIGGER:-PT30M','END:VALARM');
    L.push('END:VEVENT');return L.join('\r\n');}));
}
function openIcs(name,txt){
  const blob=new Blob([txt],{type:'text/calendar;charset=utf-8'});
  if(window.claude&&window.claude.use){toast('À faire depuis l\'app installée sur ton iPhone');return;}
  try{const f=new File([blob],name,{type:'text/calendar'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Grain'}).catch(()=>{});return;}}catch(e){}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);
}
function saveFile(name,data){
  try{
    if(window.claude&&window.claude.use){return window.claude.use('downloads').then(d=>{if(!d)return saveLocal(name,data);return d.save({filename:name,data});});}
  }catch(e){}
  return saveLocal(name,data);
}
function saveLocal(name,data){
  const type=/\.png$/.test(name)?'image/png':'application/json';
  const blob=data instanceof Blob?data:new Blob([data],{type});
  try{const f=new File([blob],name,{type});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:name}).catch(e=>{if(e&&e.name==='AbortError'){const er=new Error('declined');er.code='declined';throw er;}throw e;});}catch(e){}
  try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return Promise.resolve();}catch(e){return Promise.reject(e);}
}
const XLSXURL='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
let _xl=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve(window.XLSX);if(_xl)return _xl;
  _xl=new Promise((res,rej)=>{const s=document.createElement('script');s.src=XLSXURL;s.onload=()=>window.XLSX?res(window.XLSX):rej(new Error('x'));s.onerror=()=>{_xl=null;rej(new Error('x'));};document.head.appendChild(s);});return _xl;}
function readText(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result));r.onerror=()=>rej(r.error);r.readAsText(f);});}
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
function loadPdfJs(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  return new Promise((res,rej)=>{const s=document.createElement('script');s.src=PDFJS+'pdf.min.js';
    s.onload=()=>{const L=window.pdfjsLib;if(!L)return rej(new Error('x'));L.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';res(L);};
    s.onerror=()=>rej(new Error('x'));document.head.appendChild(s);});
}
async function showPdf(blob,p){
  const old=$('#pdfv');if(old)old.remove();
  const ov=document.createElement('div');ov.className='pdfv';ov.id='pdfv';
  ov.innerHTML='<button class="btn btn-primary x" data-act="closepdf">Fermer</button><div class="msg">Chargement…</div>';
  document.body.appendChild(ov);document.body.style.overflow='hidden';
  try{
    const L=await loadPdfJs(),buf=await blob.arrayBuffer(),doc=await L.getDocument({data:buf}).promise;
    const m=ov.querySelector('.msg');if(m)m.remove();
    const n=Math.min(doc.numPages,15);
    for(let i=1;i<=n;i++){const pg=await doc.getPage(i),vp=pg.getViewport({scale:2}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;ov.appendChild(cv);await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;}
  }catch(er){
    const m=ov.querySelector('.msg');
    if(m)m.innerHTML='Impossible d\'afficher ce PDF ici.<br><br><button class="btn btn-primary" data-act="getpay" data-id="'+esc(p.id)+'">Enregistrer le fichier</button>';
  }
}

/* ================= rendu ================= */
let lastKey='',_en=null;
function animateCounts(){
  const els=document.querySelectorAll('#main .cu');if(!els.length)return;
  const t0=performance.now(),D=650;
  const step=now=>{const k=Math.min((now-t0)/D,1),e=1-Math.pow(1-k,5);
    els.forEach(el=>{const v=+el.dataset.v,f=CUF[el.dataset.f];if(f)el.textContent=f(v*e);});
    if(k<1)requestAnimationFrame(step);else els.forEach(el=>{const f=CUF[el.dataset.f];if(f)el.textContent=f(+el.dataset.v);});};
  requestAnimationFrame(step);
}
function revealBelow(main){return;
  if(!('IntersectionObserver' in window))return;
  const vh=innerHeight,els=[...main.children].filter(el=>el.getBoundingClientRect().top>vh*0.92);
  if(!els.length)return;
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('rvin');io.unobserve(en.target);}}),{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  els.forEach(el=>{el.classList.add('rv');io.observe(el);});
  setTimeout(()=>{els.forEach(el=>el.classList.add('rvin'));io.disconnect();},4000);
}
function render(){
  greet();
  const sub=ui.tab==='money'?ui.money:ui.tab==='sport'?ui.sp+'|'+ui.tl:ui.tab==='plan'?ui.plan:ui.tab==='today'?ui.tl:'';
  const key=ui.tab+'|'+sub+'|'+R.active;
  const main=$('#main');
  if(window.__cadran)window.__cadran.unmount();
  main.innerHTML=V[ui.tab]();
  const cr=$('#cadran');if(cr&&window.__cadran)window.__cadran.mount(cr);
  document.body.setAttribute('data-tab',ui.tab);
  const chg=key!==lastKey;
  /* fréquent = moins d'animation : l'entrée complète seulement la première fois qu'on ouvre une vue */
  ui._seen=ui._seen||{};const first=chg&&!ui._seen[key];if(chg)ui._seen[key]=1;
  main.className=chg?(first?'enter':'quick'):'';ui._dir=0;
  if(chg){clearTimeout(_en);_en=setTimeout(()=>{main.className='';},first?1200:300);}
  if(first&&!reduceMo())animateCounts();
  lastKey=key;
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.id===ui.tab));
  if(ui.tab==='money'&&ui.money==='immo')simUpdate();
  gLive();decorate();placePill();
  if(ui.tab==='plan')plMonth();
}
const val=id=>{const e=$('#'+id);return e?e.value:'';};
function scrollTop(){window.scrollTo({top:0});}
function resetUi(){ui.open={};ui.draft=null;ui.sel=null;ui.pw=0;ui.pn=13;ui.edraft=null;ui.rs=ui.re=null;ui.rmode=false;ui.rpick=null;ui.msg='';ui.hmsg='';ui.grp=null;ui.wd=null;}
const newEv=(o)=>Object.assign({title:'',kind:'Perso',date:ui.sel||todayK(),end:'',time:'',dur:'',rep:'',sport:'course'},o||{});
const EVT={Voyage:'Voyage',Sport:'Séance',Anniversaire:'Anniversaire de …',Boulot:'Boulot',Congé:'Congé',Perso:'Titre',Santé:'Rendez-vous',Détente:'Détente'};
/* ouvre la saisie rapide sur la plage choisie (ou le jour sélectionné) */
function openQuick(o){const r=ui.rs&&ui.re?{date:ui.rs,end:ui.re>ui.rs?ui.re:''}:{};ui.open.fe=true;ui.edraft=newEv(Object.assign(r,o||{}));render();setTimeout(()=>{const p=$('.qadd');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});qkFocus();},60);}
const qkFocus=()=>{const c=$('.qk .chip.on'),r=c&&c.parentElement;if(r)r.scrollLeft=c.offsetLeft-r.clientWidth/2+c.offsetWidth/2;};
const monthOff=k=>{const t=new Date(),d=new Date(k+'T12:00');return (d.getFullYear()-t.getFullYear())*12+d.getMonth()-t.getMonth();};
function afterProfile(){useProfile();resetUi();save();renderSheet();render();}

/* imports et restauration : la même logique pour l'écran classique et l'interface 3D ; chaque fonction rend le message à afficher */
function impHours(f){return loadXLSX().then(X=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsArrayBuffer(f);}).then(buf=>{
      /* CSV en UTF-8 sans marque : on l'ajoute, sinon « Début » est mal lu */
      if(/\.csv$/i.test(f.name)){const u=new Uint8Array(buf);if(u[0]!==0xEF)try{new TextDecoder('utf-8',{fatal:true}).decode(u);const w=new Uint8Array(u.length+3);w.set([0xEF,0xBB,0xBF]);w.set(u,3);buf=w.buffer;}catch(e){}}
      const wb=X.read(buf,{type:'array'});const d1904=!!(wb.Workbook&&wb.Workbook.WBProps&&wb.Workbook.WBProps.date1904);
      const r={added:0,dup:0,bad:0,tot:0,off:0,conge:0,cols:''};let seen=0;
      wb.SheetNames.forEach(n=>{const rows=X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:''});
        if(!rows.slice(0,15).some(x=>(x||[]).some(c=>/^(date|jour)\b/i.test(String(c).trim()))))return;
        seen++;const q=importHours(rows,{d1904});['added','dup','bad','tot','off','conge'].forEach(k=>r[k]+=q[k]||0);});
      if(!seen){const q=importHours(X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''}),{d1904});Object.assign(r,q);}
      const m=(r.added||r.conge)?(r.added+' jour'+(r.added>1?'s':'')+' importé'+(r.added>1?'s':'')+' · '+fmtH(r.tot)+' au total'+(r.dup?', '+r.dup+' déjà pointé'+(r.dup>1?'s':''):'')+(r.conge?', '+r.conge+' jour'+(r.conge>1?'s':'')+' de congé ajouté'+(r.conge>1?'s':'')+' au planning':r.off?', congés déjà dans le planning':'')+(r.bad?', '+r.bad+' ligne'+(r.bad>1?'s':'')+' illisible'+(r.bad>1?'s':''):'')+'.'+(r.cols?' Fichier '+r.cols+'.':'')):(r.dup||r.off?'Rien de nouveau : '+(r.dup?r.dup+' jour'+(r.dup>1?'s':'')+' déjà pointé'+(r.dup>1?'s':''):'')+(r.dup&&r.off?', ':'')+(r.off?'congés déjà dans le planning':'')+'.':'Aucun jour trouvé. Vérifie les colonnes Date, Début et Fin.');
      if(r.added||r.conge)save();return m;})).catch(()=>'Lecture impossible. Vérifie ta connexion et le format du fichier.');}
function impStrava(f){return readText(f).then(t=>{const r=importStrava(t);if(r.err)return r.err;save();return r.added+' sortie'+(r.added>1?'s':'')+' importée'+(r.added>1?'s':'')+(r.dup?', '+r.dup+' déjà présente'+(r.dup>1?'s':''):'')+(r.skip?', '+r.skip+' ignorée'+(r.skip>1?'s':'')+' (autre sport ou trop courte)':'')+(r.bad?', '+r.bad+' avec une date illisible':'')+'.';}).catch(()=>'Lecture du fichier impossible.');}
function impHealth(f,cb){return parseHealthXml(f,cb||(()=>{})).then(o=>{mergeSteps(o);const k=Object.keys(o).length;save();return k?k+' jours de pas importés.':'Aucun pas trouvé dans ce fichier.';}).catch(()=>'Lecture impossible.');}
function impRestore(f){return readText(f).then(t=>restoreObj(JSON.parse(t),'restauration d\'un fichier')).then(()=>'Données restaurées',()=>{throw 'Ce fichier n\'est pas une copie valide';});}
function stepSyncMsg(){if(!gistApi(S.stepsSync))return Promise.resolve('Colle d\'abord le lien de ton Gist.');if(window.claude&&window.claude.use)return Promise.resolve('La synchro marche depuis l\'app installée sur ton iPhone.');
  return syncSteps(true).then(k=>k>0?k+' jours de pas synchronisés.':k===0?'Le Gist ne contient pas encore de pas : lance le raccourci une fois.':'Impossible de lire le Gist. Vérifie le lien.');}

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(!el)return;
  const a=el.dataset.act,id=el.dataset.id,k=el.dataset.k,td=todayK();
  if(a==='tab'){e.preventDefault();const same=id===ui.tab;ui.scr=ui.scr||{};ui.scr[ui.tab]=scrollY;if(id==='money'&&same)ui.money='hub';ui.tl='';ui.tab=id;render();if(same)window.scrollTo({top:0,behavior:'smooth'});else window.scrollTo(0,ui.scr[id]||0);onScroll();return;}
  if(a==='money'){ui._dir=id==='hub'?-1:1;ui.money=id;ui.open.fi=false;ui.open.fp=false;render();scrollTop();return;}
  if(a==='bv'){ui.bv=id;render();return;}
  if(a==='gtarget'){S.goalT.target=+id;save();render();return;}
  if(a==='grate'){S.goalT.rate=null;save();render();return;}
  if(a==='sp'){ui.sp=id;if(id==='add'&&!ui.draft)ui.draft=newDraft();render();return;}
  if(a==='togglesum'){e.preventDefault();ui.open[id]=!ui.open[id];render();return;}
  if(a==='per'){ui.per=id;render();return;}
  if(a==='grp'){ui.grp=ui.grp===id?null:id;if(ui.grp==='Dos')ui.bv='b';else if(ui.grp==='Pectoraux'||ui.grp==='Abdos')ui.bv='f';render();return;}
  if(a==='gosport'){ui.tab='sport';ui.sp='add';ui.draft=newDraft();ui.open.tn=false;ui.msg='';render();scrollTop();return;}
  if(a==='gopl'){e.preventDefault();if(id){ui.sel=id;if(id!==todayK())plShow(id);}ui.tab='plan';ui.plan='month';render();if(!ui.plGo)scrollTop();plAfter();return;}
  if(a==='toggle'){ui.open[id]=!ui.open[id];ui.msg='';if(id==='fe'){ui.edraft=null;ui.rs=ui.re=null;}if(id==='goal'||id==='tn'||id==='fl'||id==='pf'){render();return;}render();return;}

  /* réglages */
  if(a==='settings'||a==='opendata'){ui.sheet=true;ui.msg='';ui.diag=null;if(a==='opendata')ui.open.sgdata=true;renderSheet();runDiag();return;}
  if(/^v(full|snap|recover)$/.test(a)){vaultAct(a,id);return;}
  if(a==='closeset'){ui.sheet=false;ui.open.delp=false;ui.msg='';renderSheet();return;}
  if(a==='skin'){const sk=SKINS.find(x=>x[0]===id);if(!sk)return;if(sk[4])R.prefs.skinD=id;else R.prefs.skinL=id;if(R.prefs.theme!=='auto')R.prefs.theme=sk[4]?'dark':'light';applyPrefs();save();renderSheet();render();return;}
  if(a==='accent'){R.prefs.accent=id;applyPrefs();save();renderSheet();render();return;}
  if(a==='fs'){R.prefs.fs=+id||1;applyPrefs();save();renderSheet();render();return;}
  if(a==='pref'){const p=R.prefs;if(id==='hc')p.hc=p.hc?0:1;else if(id==='snd')p.snd=p.snd?0:1;else if(id==='hap')p.hap=p.hap?0:1;else if(id==='use'){p.use=p.use===0?1:0;if(p.use===0){usage.clear();toast('Journal coupé et effacé');}}else if(id==='rmt')p.rm=p.rm==='reduce'?'auto':'reduce';else if(id==='warm'){p.warm=p.warm?0:1;if(p.warm&&!warmNow())toast('Actif de 21 h à 6 h');}applyPrefs();save();renderSheet();return;}
  if(a==='theme'){R.prefs.theme=id;applyPrefs();save();renderSheet();return;}
  if(a==='switchprof'){R.active=id;afterProfile();return;}
  if(a==='renprof'){const n=val('pr-name').trim();if(!n)return;R.profiles.find(p=>p.id===R.active).name=n;save();renderSheet();render();return;}
  if(a==='addprof'){const n=val('pr-new').trim();if(!n)return;const p={id:uid(),name:n,data:blank()};R.profiles.push(p);R.active=p.id;ui.tab='today';afterProfile();return;}
  if(a==='wipeprof'||a==='wipeall'){askConfirm(a);return;}
  if(a==='cfno'){closeConfirm();return;}
  if(a==='cfyes'){const k=ui.cf;if(!k)return;if(k==='wipeall'&&ui.cfstep!==2){ui.cfstep=2;renderConfirm();return;}closeConfirm();snapshot('Avant effacement').then(()=>{doWipe(k);window.__n3.after();});return;}
  if(a==='delprof'){if(!ui.open.delp){ui.open.delp=true;renderSheet();return;}snapshot('Avant suppression d\'un profil');R.profiles=R.profiles.filter(p=>p.id!==R.active);R.active=R.profiles[0].id;afterProfile();return;}
  if(a==='backup'){saveFile('rythme-sauvegarde.json',JSON.stringify(R)).then(()=>{ui.msg='Copie enregistrée.';renderSheet();}).catch(er=>{ui.msg=er&&er.code==='declined'?'Enregistrement annulé.':'L\'enregistrement de fichiers n\'est pas disponible ici.';renderSheet();});return;}
  if(a==='restore'){const f=$('#rs-f')&&$('#rs-f').files[0];if(!f){toast('Choisis d\'abord un fichier de copie');return;}
    impRestore(f).then(m=>{toast(m);ui.diag=null;renderSheet();render();runDiag();},m=>toast(m));return;}
  if(a==='hrimport'){
    const f=$('#hr-f')&&$('#hr-f').files[0];if(!f){ui.hmsg='Choisis d\'abord un fichier Excel.';renderSheet();return;}
    ui.hmsg='Lecture du fichier…';renderSheet();impHours(f).then(m=>{ui.hmsg=m;renderSheet();render();});return;}
  if(a==='svimport'){
    const f=$('#sv-f')&&$('#sv-f').files[0];if(!f){ui.msg='Choisis le fichier activities.csv.';renderSheet();return;}
    impStrava(f).then(m=>{ui.msg=m;renderSheet();render();});return;}

  if(a==='mxadd'){const n=val('mx-new');if(!n)return;S.maxCustom=S.maxCustom||[];S.maxCustom.push({k:'c'+uid(),n});save();render();return;}
  if(a==='mxdel'){S.maxCustom=(S.maxCustom||[]).filter(x=>x.k!==id);if(S.maxes)delete S.maxes[id];save();render();return;}
  if(a==='mxpan'){ui.mxp=id;render();return;}
  if(a==='mxstep'){const[k,d]=id.split(':'),e=allMx().find(x=>x.k===k);S.maxes=S.maxes||{};const m=S.maxes[k]||(S.maxes[k]={});
    if(e.u==='kg'){const v=Math.max((num(m.kg)||0)+(+d),0);m.kg=String(v).replace('.',',');if(!m.reps)m.reps='1';}else{m.reps=Math.max((+m.reps||0)+(+d),0);}
    m.date=td;mxRecord(k);saveSoon();render();return;}
  if(a==='mxuse'){const e=allMx().find(x=>x.k===id),jb=journalBest(e);if(!jb)return;S.maxes=S.maxes||{};S.maxes[id]=e.u==='reps'?{reps:jb.reps,date:jb.date}:{kg:String(jb.kg).replace('.',','),reps:String(jb.reps),date:jb.date};mxRecord(id);save();render();toast('Max mis à jour');return;}
  if(a==='appupd'){toast('Recherche…');const go=()=>location.reload();if(window.__swr)window.__swr.update().then(go,go);else go();return;}
  if(a==='icspt'){openIcs('rythme-rappels-pointage.ics',icsPointage());return;}
  if(a==='icspl'){openIcs('rythme-planning.ics',icsPlanning());return;}
  if(a==='stepsynctest'){ui.msg='Synchronisation…';renderSheet();stepSyncMsg().then(m=>{ui.msg=m;renderSheet();render();});return;}
  if(a==='stepsguide'){showModal(stepsGuide());return;}
  if(a==='stx'){ui.stx=!ui.stx;render();return;}
  if(a==='stepsync'){toast('Synchronisation…');syncSteps(true).then(k=>{toast(k>0?'Pas à jour':k===0?'Le Gist est vide : lance le raccourci':'Gist injoignable');render();});return;}
  if(a==='stepspaste'){(async()=>{let t='';try{if(navigator.clipboard&&navigator.clipboard.readText)t=await navigator.clipboard.readText();}catch(er){}
      const o=parseStepsText(t);if(Object.keys(o).length){importStepsText(t);}else showModal(stepsPasteBox(t?'Le presse-papiers ne contient pas de pas. Lance d\'abord le raccourci « Pas Rythme », ou colle le texte ici.':''));})();return;}
  if(a==='stepsok'){importStepsText(val('stp-t'));return;}
  if(a==='stepsxml'){const f=$('#stx-f')&&$('#stx-f').files[0];if(!f){ui.msg='Choisis le fichier export.xml.';renderSheet();return;}
    ui.msg='Lecture du fichier…';renderSheet();
impHealth(f,p=>{const n=document.querySelector('#sheet .stxp');if(n)n.textContent=Math.round(p*100)+' %';}).then(m=>{ui.msg=m;renderSheet();render();});return;}
  if(a==='qprog'){const p=myProgs().find(x=>x.k===id);ui.qd=Object.assign(ui.qd||{date:todayK()},{p:id||null,min:p?String(p.min):'',dist:''});render();if(p)scrollTop();return;}
  if(a==='qsave'){const q=ui.qd||{},p=myProgs().find(x=>x.k===q.p);if(!p)return;const mn=num(q.min)>0?num(q.min):p.min;
    const w={id:uid(),date:q.date||td,type:p.t,rpe:6,min:mn,prog:p.k};
    if(p.t==='muscu'&&(p.groups||[]).length)w.exs=p.groups.map(g=>({name:g,group:g,sets:Array.from({length:3},()=>({kg:0,reps:10}))}));
    if(p.t==='course'&&num(q.dist)>0)w.dist=num(q.dist);if(p.fmt)w.fmt=p.fmt;
    S.workouts.push(w);evPlanned(w.date).filter(ev=>!ev.sport||ev.sport===p.t).forEach(ev=>{ev.done=ev.done||{};ev.done[w.date]=true;});
    ui.qd=null;ui.sp='over';save();burst(e.clientX,e.clientY,20);toast(p.n+' notée · '+mn+' min');render();scrollTop();return;}
  if(a==='wsave'){const kg=num(val('wt-kg')),d=val('wt-d')||td;if(!(kg>20&&kg<400)){toast('Indique ton poids en kg');return;}
    S.wlog=S.wlog||[];const ex=S.wlog.find(x=>x.d===d);if(ex)ex.kg=kg;else S.wlog.push({d,kg});S.wlog.sort((a,b)=>a.d<b.d?-1:1);
    if(S.profile)S.profile.weight=S.wlog[S.wlog.length-1].kg;save();toast('Poids noté : '+fmtN(kg,1)+' kg');render();return;}
  if(a==='wdel'){S.wlog=(S.wlog||[]).filter(x=>x.d!==id);save();render();return;}
  if(a==='pedit'){ui.pedit=!ui.pedit;ui.pe=null;ui.ped=null;render();return;}
  if(a==='pe'){ui.pe=id;ui.ped=null;render();scrollTop();return;}
  if(a==='pecancel'){ui.pe=null;ui.ped=null;render();return;}
  if(a==='pegrp'){const p=ui.ped;if(!p)return;p.groups=p.groups||[];p.groups=p.groups.includes(id)?p.groups.filter(x=>x!==id):p.groups.concat([id]);render();return;}
  if(a==='pesave'){const p=ui.ped;if(!p)return;if(!String(p.n||'').trim()){toast('Donne un nom au programme');return;}p.min=Math.max(Math.round(num(p.min))||30,5);
    const PR=myProgs(),i=PR.findIndex(x=>x.k===p.k);if(i>=0)PR[i]=p;else PR.push(p);ui.pe=null;ui.ped=null;save();toast('Programme enregistré');render();return;}
  if(a==='pedel'){S.progs=myProgs().filter(x=>x.k!==ui.pe);ui.pe=null;ui.ped=null;save();render();return;}
  if(a==='totop'){window.scrollTo({top:0,behavior:'smooth'});return;}
  if(a==='rest'){restStart(+id);return;}
  if(a==='restx'){ui.rest=null;restTick();return;}
  if(a==='dcastep'){S.dca=Math.max((S.dca||0)+(+id),0);save();render();return;}
  if(a==='tl'){ui.tl=id||'';ui._dir=id?1:-1;render();scrollTop();return;}

  /* pointage */
  if(a==='punchpop'){closeConfirm();const rec=S.work.days[td]||(S.work.days[td]={}),ns=nextStep(rec);if(!ns)return;rec[ns[0]]=hhmm();save();toast(ns[1]+' à '+rec[ns[0]]);burst(innerWidth/2,innerHeight/2,14);render();return;}
  if(a==='punch'){const rec=S.work.days[td]||(S.work.days[td]={}),ns=nextStep(rec);if(!ns)return;rec[ns[0]]=hhmm();save();toast(ns[1]+' à '+rec[ns[0]]);burst(e.clientX,e.clientY,ns[0]==='out'?30:14);render();return;}
  if(a==='nolunch'){const rec=S.work.days[td];if(!rec)return;const t=hhmm();rec.lo=t;rec.li=t;save();render();return;}
  if(a==='wsel'){ui.wd=id;ui.wdraft=null;render();return;}
  if(a==='wfull'){const k=id||ui.wd||td;ui.wdraft=Object.assign({k},fullDay());render();return;}
  if(a==='wdsave'){const d=ui.wdraft;if(!d)return;const r={};PSTEPS.forEach(([s])=>{if(d[s])r[s]=d[s];});if(Object.keys(r).length)S.work.days[d.k]=r;else delete S.work.days[d.k];ui.wdraft=null;save();toast('Heures enregistrées · '+(d.k===td?'aujourd\'hui':dShort(d.k))+' · '+fmtH(workMin(r,false)));render();return;}
  if(a==='wdcancel'){ui.wdraft=null;render();return;}
  if(a==='wclear'){delete S.work.days[ui.wd||td];ui.wdraft=null;save();toast('Journée effacée');render();return;}

  if(a==='ciport'){const bl=blended();S.ci.init=S.proj.init||0;S.ci.monthly=S.dca||0;S.ci.rate=Math.round(bl.r*10)/10;S.ci.years=S.proj.years||20;save();render();return;}
  if(a==='rcneg'){ui.rc.neg=!ui.rc.neg;const o=$('#rcout');if(o)o.innerHTML=rcResult();return;}
  /* argent */
  if(a==='addline'){const n=val('l-n').trim(),w=num(val('l-w')),r=num(val('l-r'));if(!n||!(w>0))return;S.lines.push({id:uid(),name:n,cls:val('l-c'),pct:0,amt:w,r:isNaN(r)?null:r});syncInit();ui.open.fl=false;save();render();return;}
  if(a==='dell'){S.lines=S.lines.filter(x=>x.id!==id);syncInit();save();render();return;}
  if(a==='norm'){const t=pctTot();if(t>0){S.lines.forEach(l=>{l.pct=Math.round((l.pct||0)/t*1000)/10;});save();render();}return;}
  if(a==='addsc'){const l=S.scen[S.scen.length-1];S.scen.push(Object.assign({},l,{id:uid(),name:'Scénario '+(S.scen.length+1)}));save();render();return;}
  if(a==='delsc'){if(S.scen.length>1){S.scen=S.scen.filter(x=>x.id!==id);save();render();}return;}
  if(a==='scmode'){const[sid,mode]=id.split(':');const s=S.scen.find(x=>x.id===sid);if(s){s.mode=mode;save();render();}return;}
  if(a==='addinc'){const m=val('i-m'),v=num(val('i-a')),s=val('i-s');if(!m||isNaN(v))return;
    const ex=S.incomes.find(i=>i.m===m&&i.source===s);if(ex)ex.amount=v;else S.incomes.push({id:uid(),m,amount:v,source:s});save();render();return;}
  if(a==='delinc'){S.incomes=S.incomes.filter(i=>i.id!==id);save();render();return;}
  if(a==='addsrc'){const n=val('src-n').trim();if(!n||S.sources.includes(n))return;S.sources.push(n);save();render();return;}
  if(a==='addpay'){
    const fs=$('#p-f')?[...$('#p-f').files]:[],mDef=val('p-m'),s=val('p-s');
    if(!fs.length){ui.msg='Choisis un ou plusieurs fichiers PDF.';render();return;}
    ui.msg='Lecture de '+fs.length+' fiche'+(fs.length>1?'s':'')+'…';render();
    (async()=>{let ok=0,read=0,fail=0;
      for(const f of fs){const pid=uid();
        try{await idb.put(pid,f);}catch(er){fail++;continue;}
        const p={id:pid,m:mDef,source:s,net:0,name:f.name,size:f.size,tried:1};
        const d=await readPay(f);if(d&&(d.net||d.brut)){read++;}
        const dup=d&&d.m&&S.pays.find(x=>x.m===d.m&&x.source===s&&x.d&&x.d.net===d.net);
        if(dup){idb.del(pid).catch(()=>{});continue;}
        S.pays.push(p);if(d&&(d.net||d.brut))applyPay(p,d);ok++;}
      ui.msg=ok?(ok+' fiche'+(ok>1?'s':'')+' ajoutée'+(ok>1?'s':'')+(read<ok?', dont '+(ok-read)+' sans lecture automatique (renseigne le net à la main)':'')+'.'):(fail?'Le stockage de fichiers n\'est pas disponible dans ce navigateur.':'Ces fiches sont déjà enregistrées.');
      save();render();if(read)toast(read+' fiche'+(read>1?'s':'')+' lue'+(read>1?'s':''));})();return;}
  if(a==='rereadpays'){S.pays.forEach(p=>{delete p.tried;});scanPays();return;}
  if(a==='openpay'){const p=S.pays.find(x=>x.id===id);if(!p)return;
    idb.get(id).then(b=>{if(!b)throw new Error('x');return showPdf(b,p);}).catch(()=>{ui.msg='Impossible d\'ouvrir ce fichier ici.';render();});return;}
  if(a==='closepdf'){const o=$('#pdfv');if(o)o.remove();document.body.style.overflow=ui.sheet?'hidden':'';return;}
  if(a==='getpay'){const p=S.pays.find(x=>x.id===id);if(!p)return;
    idb.get(id).then(b=>{if(!b)throw new Error('x');return saveFile(p.name.toLowerCase().endsWith('.pdf')?p.name:p.name+'.pdf',b);}).then(()=>{ui.msg='Fiche enregistrée.';render();}).catch(er=>{ui.msg=er&&er.code==='declined'?'Enregistrement annulé.':'Impossible d\'enregistrer ce fichier ici.';render();});return;}
  if(a==='delpay'){idb.del(id).catch(()=>{});S.pays=S.pays.filter(x=>x.id!==id);save();render();return;}
  if(a==='savesim'){const p=S.sim,m=mortgage(p);S.sims.push({id:uid(),name:`${fmt(p.prix)} · ${p.taux} % · ${p.duree} ans`,mens:m.mens});save();render();return;}
  if(a==='delsim'){S.sims=S.sims.filter(x=>x.id!==id);save();render();return;}

  /* planning */
  if(a==='plsel'){e.preventDefault();if(Date.now()-(ui._drag||0)<500)return;
    if(ui.rmode){if(!ui.rpick){ui.rpick=id;ui.rs=ui.re=id;render();return;}const s=[ui.rpick,id].sort();ui.rs=s[0];ui.re=s[1];ui.rmode=false;ui.rpick=null;ui.sel=s[0];openQuick();return;}
    if(id===ui.sel&&!el.dataset.jump&&!ui.rs&&!ui.open.fe){openQuick({date:id});return;}
    ui.sel=id;ui.rs=ui.re=null;ui.open.fe=false;ui.edraft=null;if(el.dataset.jump)plShow(id);render();plAfter();return;}
  if(a==='plmulti'){ui.rmode=!ui.rmode;ui.rpick=null;if(ui.rmode){ui.rs=ui.re=null;ui.open.fe=false;}render();return;}
  if(a==='pltoday'){ui.pw=0;ui.sel=todayK();ui.rs=ui.re=null;ui.open.fe=false;ui.edraft=null;plShow(ui.sel);render();plAfter();return;}
  if(a==='plpast'){ui.pw=(ui.pw||0)+4;const y=scrollY,h=document.body.scrollHeight;render();scrollTo(0,y+document.body.scrollHeight-h);plMonth();return;}
  if(a==='plmore'){ui.pn=(ui.pn||13)+13;render();plMonth();return;}
  if(a==='plquick'){openQuick({kind:id});return;}
  if(a==='eset'){const d=ui.edraft;if(!d)return;const k=el.dataset.k,v=el.dataset.v;d[k]=v;if(k==='time'&&!v)d.dur='';if(k==='time'&&v&&!d.dur)d.dur=d.kind==='Sport'?'60':'';const sl=($('.qk')||{}).scrollLeft;render();const q=$('.qk');if(q&&sl!=null)q.scrollLeft=sl;return;}
  if(a==='edite'){const ev=S.events.find(x=>x.id===id);if(!ev)return;ui.rs=ui.re=null;ui.open.fe=true;ui.edraft=newEv(Object.assign({},ev,{end:ev.end||'',time:ev.time||'',dur:ev.dur?String(ev.dur):'',rep:ev.rep||'',sport:ev.sport||'course'}));render();setTimeout(()=>{const p=$('.qadd');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});},60);return;}
  if(a==='n3sw'){R.prefs.n3=R.prefs.n3===0?1:0;if(R.prefs.n3===0){const v=R.prefs.avant3;if(v){R.prefs.skinL=v.skinL;R.prefs.skinD=v.skinD;}}save();location.reload();return;}
  if(a==='evdup'){const ev=S.events.find(x=>x.id===id);if(!ev)return;const c=Object.assign({},ev,{id:uid()});delete c.done;S.events.push(c);ui.open.fe=false;ui.edraft=null;save();toast('Événement dupliqué');render();return;}
    if(a==='newev'){ui.open.fe=true;ui.edraft=newEv();render();return;}
  if(a==='adde'){
    const d=ui.edraft;if(!d||!d.date)return;
    const title=(d.title||'').trim()||(EVT[d.kind]&&!/…|Titre/.test(EVT[d.kind])?EVT[d.kind]:d.kind);
    const ev={id:d.id||uid(),title,kind:d.kind,date:d.date,time:d.time||'',dur:d.time?(num(d.dur)||0):0,rep:d.rep||''};
    if(d.end&&d.end>d.date)ev.end=d.end;if(d.kind==='Sport')ev.sport=d.sport;
    const i=d.id?S.events.findIndex(x=>x.id===d.id):-1;if(i>=0){ev.done=S.events[i].done;if(S.events[i].ex&&S.events[i].rep===ev.rep)ev.ex=S.events[i].ex;S.events[i]=ev;}else S.events.push(ev);
    ui.sel=d.date;plShow(d.date);ui.open.fe=false;ui.edraft=null;ui.rs=ui.re=null;save();toast(i>=0?'Événement modifié':(ev.end?'Ajouté du '+dShort(ev.date)+' au '+dShort(ev.end):'Ajouté au planning'));render();return;}
  if(a==='dele'){S.events=S.events.filter(x=>x.id!==id);if(ui.edraft&&ui.edraft.id===id){ui.open.fe=false;ui.edraft=null;}save();toast('Événement supprimé');render();return;}
  if(a==='evdone'){const ev=S.events.find(x=>x.id===id);if(!ev)return;
    ui.tab='sport';ui.sp='add';ui.draft=newDraft();ui.draft.type=ev.sport||'course';ui.draft.date=k||td;if(ev.dur)ui.draft.min=ev.dur;render();scrollTop();return;}

  /* nutrition */
  if(a==='saveprofile'){
    const age=num(val('p-a')),h=num(val('p-h')),w=num(val('p-w'));
    if(isNaN(age)||isNaN(h)||isNaN(w)||age<14||h<100||w<30)return;
    S.profile={sex:val('p-s'),age,height:h,weight:w,base:num(val('p-b')),goal:val('p-g')};
    S.wlog=S.wlog||[];const last=S.wlog[S.wlog.length-1];
    if(last&&last.d===td)last.kg=w;else if(!last||last.kg!==w)S.wlog.push({d:td,kg:w});
    ui.open.pf=false;save();render();return;}

  /* saisie */
  if(a==='dtype'){ui.draft.type=id;render();return;}
  if(a==='tpl'){applyTpl(id);render();return;}
  if(a==='deltpl'){S.templates=S.templates.filter(x=>x.id!==id);save();render();return;}
  if(a==='addex'){
    const name=val('ex-n').trim();if(!name)return;
    const lib=exLib();let group=lib[name];
    if(!group){group=val('ex-g');S.customEx.push({name,group});save();}
    const prev=lastSets(name);
    ui.draft.exs.push({name,group,prev,sets:prev?prev.map(t=>({kg:t.kg,reps:t.reps})):[{kg:'',reps:''}]});render();return;}
  if(a==='delex'){ui.draft.exs.splice(+id,1);render();return;}
  if(a==='addset'){const ex=ui.draft.exs[+id],l=ex.sets[ex.sets.length-1]||{kg:'',reps:''};ex.sets.push({kg:l.kg,reps:l.reps});render();return;}
  if(a==='delset'){const[i,j]=id.split(':').map(Number);const ex=ui.draft.exs[i];ex.sets.splice(j,1);if(!ex.sets.length)ui.draft.exs.splice(i,1);render();return;}
  if(a==='savetpl'){
    const n=val('tpl-n').trim(),d=ui.draft;if(!n){ui.msg='Donne un nom au modèle.';render();return;}
    const t={id:uid(),name:n,type:d.type};
    if(d.type==='muscu'){t.exs=d.exs.filter(x=>x.name).map(x=>[x.name,x.sets.length||3,num(x.sets[0]&&x.sets[0].reps)||10]);if(!t.exs.length){ui.msg='Ajoute au moins un exercice.';render();return;}}
    else{const m=num(d.min),di=num(d.dist);if(m>0)t.min=m;if(di>0)t.dist=di;if(d.type==='padel')t.fmt=d.fmt;if(!t.min&&!t.dist){ui.msg='Renseigne la durée ou la distance.';render();return;}}
    S.templates.push(t);ui.open.tn=false;ui.msg='';save();toast('Modèle ajouté');render();return;}
  if(a==='addw'){
    const d=ui.draft,t=d.type;let min=num(d.min);
    const w={id:uid(),date:d.date||td,type:t,rpe:num(d.rpe)||6};
    if(t==='muscu'){
      const exs=d.exs.map(x=>({name:x.name,group:x.group,sets:x.sets.map(y=>({kg:num(y.kg)||0,reps:num(y.reps)||0})).filter(y=>y.reps>0)})).filter(x=>x.sets.length);
      if(!exs.length){ui.msg='Ajoute au moins un exercice avec des répétitions.';render();return;}w.exs=exs;
      if(!(min>0))min=Math.round(sum(exs.map(x=>x.sets.length))*2.5+5);
    }else{
      if(!(min>0)){ui.msg='Indique la durée.';render();return;}
      if(t==='course'){const kk=num(d.dist);if(kk>0)w.dist=kk;}
      if(t==='padel')w.fmt=d.fmt;
      if(t==='bodyboard'){w.spot=d.spot;w.swell=d.swell;}
    }
    w.min=min;const prs=t==='muscu'?prCheck(w.exs):[];S.workouts.push(w);
    if(prs.length){setTimeout(()=>{toast('Record · '+prs[0].name+' '+prs[0].kg+' kg × '+prs[0].reps+(prs.length>1?' (+'+(prs.length-1)+')':''));},900);}
    evPlanned(w.date).filter(ev=>!ev.sport||ev.sport===t).forEach(ev=>{ev.done=ev.done||{};ev.done[w.date]=true;});
    ui.draft=null;ui.msg='';ui.sp='over';ui.open.tn=false;save();burst(e.clientX,e.clientY,26);toast('Séance enregistrée');render();scrollTop();return;}
  if(a==='delw'){S.workouts=S.workouts.filter(w=>w.id!==id);save();render();return;}
  if(a==='rcd'){ui.rc.d=String(id).replace('.',',');rcUpdate('d');return;}
  if(a==='rcclear'){ui.rc={d:'',t:'',p:'',v:'',order:[],neg:false};render();return;}
  if(a==='rcsave'){const f=rcFinal();if(!f)return;ui.tab='sport';ui.tl='';ui.sp='add';ui.qd={p:'race',date:todayK(),dist:String(Math.round(f.d*100)/100),min:String(Math.round(f.t))};render();scrollTop();return;}
});
const rcStr=(k,v)=>k==='d'?String(Math.round(v*100)/100).replace('.',','):k==='t'?fmtDur(v):fmtPace(v);
/* saisie sans « : » : les chiffres tapés sont mis en forme (500 → 5:00, 14530 → 1:45:30) */
function autoColon(v){
  v=String(v||'');
  if(/[.,]/.test(v))return v.replace(/[^0-9.,]/g,'');
  const d=v.replace(/\D/g,'').replace(/^0+(?=\d{3})/,'').slice(0,6);
  if(d.length<=2)return d;
  if(d.length<=4)return d.slice(0,-2)+':'+d.slice(-2);
  return d.slice(0,-4)+':'+d.slice(-4,-2)+':'+d.slice(-2);
}
function syncInit(){const t=sum(S.lines.map(l=>+l.amt||0));if(t>0)S.proj.init=Math.round(t);}
function rcUpdate(f){
  const r=ui.rc,key=f==='v'?'p':f;
  if(f==='v'){const v=num(r.v);r.p=v>0?fmtPace(60/v):'';}
  r.order=[key].concat(r.order.filter(x=>x!==key)).slice(0,2);
  const c=rcCompute();
  if(c.miss&&c.o[c.miss]!=null)r[c.miss]=rcStr(c.miss,c.o[c.miss]);
  const pm=parseDur(r.p);
  if(f!=='v')r.v=pm>0?String(Math.round(60/pm*100)/100).replace('.',','):'';
  ['d','t','p','v'].forEach(x=>{if(x!==f){const i=$('#rc-'+x);if(i&&i.value!==r[x])i.value=r[x];}});
  const o=$('#rcout');if(o)o.innerHTML=rcResult();
}
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.stepsync){S.stepsSync=t.value.trim();saveSoon();return;}
  if(t.dataset.pe&&ui.ped){ui.ped[t.dataset.pe]=t.value;if(t.dataset.pe==='t')render();return;}
  if(t.dataset.q&&ui.qd){ui.qd[t.dataset.q]=t.value;return;}
  if(t.dataset.runmode){S.runMode=t.value;save();render();return;}
  if(t.dataset.steppct){const v=Math.round(num(t.value));if(v>=0&&v<=100){S.stepPct=v;saveSoon();}return;}
  if(t.dataset.stepgoal){const v=Math.round(num(t.value));if(v>0){S.stepGoal=v;saveSoon();}return;}
  if(t.dataset.padel){S.padel=S.padel||{};S.padel[t.dataset.padel]=t.value.replace(/\D/g,'');S.padel.date=todayK();saveSoon();clearTimeout(ui._pdt);ui._pdt=setTimeout(()=>{const a=document.activeElement,sel=a&&a.dataset&&a.dataset.padel;render();if(sel){const n=document.querySelector('[data-padel="'+sel+'"]');if(n){n.focus();}}},700);return;}
  if(t.dataset.mx){const[k,f]=t.dataset.mx.split(':');S.maxes=S.maxes||{};const m=S.maxes[k]||(S.maxes[k]={});let v=t.value;if(f==='t'){v=autoColon(v);if(v!==t.value)t.value=v;}m[f]=v;m.date=todayK();saveSoon();clearTimeout(ui._mxt);ui._mxt=setTimeout(()=>mxRefresh(k),450);return;}
  if(t.dataset.rc){const f=t.dataset.rc;if(f==='t'||f==='p'){const nv=autoColon(t.value);if(nv!==t.value)t.value=nv;}ui.rc[f]=t.value;rcUpdate(f);return;}
  if(t.dataset.evy){S.proj.years=+t.value;const l=$('#evy-l');if(l)l.textContent=S.proj.years+' an'+(S.proj.years>1?'s':'');evUpdate(false);saveSoon();return;}
  if(t.dataset.evi){S.proj.init=Math.max(num(t.value)||0,0);evUpdate(false);saveSoon();return;}
  if(t.dataset.dca&&ui.tab==='money'&&ui.money==='evol'){S.dca=Math.max(num(t.value)||0,0);evUpdate(false);saveSoon();return;}
  if(t.dataset.ci){const f=t.dataset.ci;if(f==='freq')return;const v=num(t.value);if(isNaN(v))return;S.ci[f]=v;
    document.querySelectorAll('[data-ci="'+f+'"]').forEach(x=>{if(x!==t)x.value=v;});ciUpdate();saveSoon();return;}
  if(t.dataset.gl){const f=t.dataset.gl,v=num(t.value);if(isNaN(v))return;S.goalT[f]=v;
    document.querySelectorAll('[data-gl="'+f+'"]').forEach(x=>{if(x!==t)x.value=v;});goalUpdate();saveSoon();return;}
  if(t.dataset.ng&&ui.ng){ui.ng[t.dataset.ng]=t.value;return;}
  if(t.dataset.sim){S.sim[t.dataset.sim]=num(t.value)||0;save();simUpdate();return;}
  if(t.dataset.e&&ui.edraft){ui.edraft[t.dataset.e]=t.value;return;}
  if(t.dataset.d&&ui.draft){ui.draft[t.dataset.d]=t.value;if(t.dataset.d==='rpe')render();return;}
  if(t.dataset.s&&ui.draft){const[i,j,k]=t.dataset.s.split(':');ui.draft.exs[+i].sets[+j][k]=t.value;}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.e&&ui.edraft){ui.edraft[t.dataset.e]=t.value;if(['kind','date','end','time'].includes(t.dataset.e))render();return;}
  if(t.dataset.d&&ui.draft){ui.draft[t.dataset.d]=t.value;if(t.dataset.d==='min'||t.dataset.d==='dist')render();return;}
  if(t.dataset.s&&ui.draft){render();return;}
  if(t.dataset.goal){S.goals[t.dataset.goal]=Math.max(num(t.value)||1,1);save();renderSheet();render();return;}
  if(t.dataset.wdate){ui.wd=t.value||null;ui.wdraft=null;render();return;}
  if(t.dataset.wdr){const k=t.dataset.wd;if(!ui.wdraft||ui.wdraft.k!==k)ui.wdraft=Object.assign({k},S.work.days[k]||{});if(t.value)ui.wdraft[t.dataset.wdr]=t.value;else delete ui.wdraft[t.dataset.wdr];render();return;}
  if(t.dataset.wt){const k=t.dataset.wd||ui.wd||todayK();const r=S.work.days[k]||(S.work.days[k]={});if(t.value)r[t.dataset.wt]=t.value;else delete r[t.dataset.wt];save();render();return;}
  if(t.dataset.wtarget){S.work.target=Math.max(num(t.value)||39,1);save();if(ui.sheet)renderSheet();render();return;}
  if(t.dataset.ci==='freq'){S.ci.freq=+t.value;ciUpdate();save();return;}
  if(t.dataset.dca){S.dca=Math.max(num(t.value)||0,0);save();render();return;}
  if(t.dataset.la){const l=S.lines.find(x=>x.id===t.dataset.la);if(l){l.amt=Math.max(num(t.value)||0,0);syncInit();saveSoon();clearTimeout(ui._lat);ui._lat=setTimeout(()=>{const a=document.activeElement,sel=a&&a.dataset&&a.dataset.la,pos=a&&a.selectionStart;render();if(sel){const n=document.querySelector('[data-la="'+sel+'"]');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(er){}}}},700);}return;}
  if(t.dataset.lp){const l=S.lines.find(x=>x.id===t.dataset.lp);if(l){l.pct=Math.max(num(t.value)||0,0);save();render();}return;}
  if(t.dataset.sc){const[sid,f]=t.dataset.sc.split(':'),s=S.scen.find(x=>x.id===sid);
    if(s){if(f==='name')s.name=t.value.trim()||s.name;else if(f==='tilt')s.tilt=+t.value;else if(f==='monthly')s.monthly=t.value===''?null:Math.max(num(t.value)||0,0);else s[f]=f==='years'?Math.min(Math.max(Math.round(num(t.value))||1,1),50):(num(t.value)||0);save();render();}return;}
  if(t.dataset.ret){S.ret[t.dataset.ret]=num(t.value)||0;save();render();return;}
  if(t.dataset.spr){S.spread[t.dataset.spr]=Math.max(num(t.value)||0,0);save();render();return;}
  if(t.dataset.pj){S.proj[t.dataset.pj]=num(t.value)||0;save();render();return;}
  if(t.dataset.fuel){ui.fuel[t.dataset.fuel]=Math.max(num(t.value)||0,0);render();return;}
});

/* ================= démarrage ================= */
render();
visInit();
(function boot(){
  setInterval(gLive,1000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
  window.addEventListener('pagehide',save);
})();


/* ===== Planning : gestes façon Outlook =====
   Appui long sur un jour puis glisser : sélection de plusieurs jours, la saisie rapide s'ouvre au lâcher.
   Le calendrier défile en continu (v7) : plus de balayage de mois. */
(function(){
  let tm=null,st=null,ranging=false;
  const paint=()=>document.querySelectorAll('.mgrid .mday').forEach(c=>{const k=c.dataset.k,on=ui.rs&&k>=ui.rs&&k<=ui.re;c.classList.toggle('rng',!!on);c.classList.toggle('rs',on&&k===ui.rs);c.classList.toggle('re',on&&k===ui.re);});
  const keyAt=(x,y)=>{const el=document.elementFromPoint(x,y);const c=el&&el.closest('.mgrid .mday');return c?c.dataset.k:null;};
  document.addEventListener('pointerdown',e=>{const c=e.target.closest('.mgrid .mday');if(!c)return;st={x:e.clientX,y:e.clientY,k:c.dataset.k};
    clearTimeout(tm);tm=setTimeout(()=>{ranging=true;ui.anchor=st.k;ui.rs=ui.re=st.k;ui.rmode=false;ui.rpick=null;paint();try{navigator.vibrate&&navigator.vibrate(8);}catch(_){}},380);},{passive:true});
  document.addEventListener('pointermove',e=>{if(!st)return;
    if(!ranging){if(Math.abs(e.clientX-st.x)>8||Math.abs(e.clientY-st.y)>8)clearTimeout(tm);return;}
    const k=keyAt(e.clientX,e.clientY);if(!k)return;const s=[ui.anchor,k].sort();if(s[0]!==ui.rs||s[1]!==ui.re){ui.rs=s[0];ui.re=s[1];paint();}},{passive:true});
  document.addEventListener('touchmove',e=>{if(ranging)e.preventDefault();},{passive:false});
  const end=e=>{clearTimeout(tm);if(!st)return;const s0=st;st=null;
    if(ranging){ranging=false;ui._drag=Date.now();ui.sel=ui.rs;openQuick();return;}
  };
  document.addEventListener('pointerup',end,{passive:true});document.addEventListener('pointercancel',end,{passive:true});
})();

})();
