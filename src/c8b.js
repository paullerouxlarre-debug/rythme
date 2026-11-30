
/* ================= Mes données : copie complète, copies automatiques, contrôle ================= */
const blob64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(b);});
const b64blob=(s,type)=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||'application/pdf'});};
async function idbKeys(){const d=await idb.open();return new Promise((res,rej)=>{const q=d.transaction('f').objectStore('f').getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error);});}
/* une seule copie qui contient tout : données de tous les profils, PDF des fiches, archives (dont le jeu) */
async function fullCopy(){
  const files={};let keys=[];try{keys=await idbKeys();}catch(e){}
  for(const k of keys){try{const b=await idb.get(k);if(b)files[k]={type:b.type||'application/pdf',name:b.name||'',b64:await blob64(b)};}catch(e){}}
  let use=[];try{use=JSON.parse(localStorage.getItem('rythme_usage')||'[]');}catch(e){}
  return JSON.stringify({rythme:'copie-complete',v:1,build:BUILD,date:new Date().toISOString(),counts:counts(R),R,files,usage:use});
}
const ageTxt=t=>{if(!t)return 'jamais';const d=Math.floor((Date.now()-t)/864e5);return d<1?'aujourd\'hui':d===1?'hier':'il y a '+d+' jours';};
async function runDiag(){
  const d={ls:[],pdf:0,orph:[],miss:[],snaps:[],est:null,pers:null,idbOk:true};
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);d.ls.push([k,(localStorage.getItem(k)||'').length]);}}catch(e){}
  let fk=[];try{fk=await idbKeys();}catch(e){d.idbOk=false;}
  const ids=new Set();R.profiles.forEach(p=>(((p.data||{}).pays)||[]).forEach(x=>ids.add(x.id)));
  d.pdf=fk.length;d.orph=fk.filter(k=>!ids.has(k));d.miss=[...ids].filter(k=>!fk.includes(k));
  try{d.snaps=await vault.list();}catch(e){d.snapErr=1;}
  try{if(navigator.storage){if(navigator.storage.estimate)d.est=await navigator.storage.estimate();if(navigator.storage.persisted)d.pers=await navigator.storage.persisted();}}catch(e){}
  ui.diag=d;if(ui.sheet)renderSheet();
}
const ko=n=>n>=1048576?fmtN(n/1048576,1)+' Mo':fmtN(Math.max(n,1)/1024)+' Ko';
function vaultHTML(){
  const c=counts(R),d=ui.diag,last=R.prefs.lastFull;
  const rows=CNT.map(([n])=>`<div class="vrow"><span>${n}</span><b>${c[n]||0}</b></div>`).join('');
  const alert=_integ?`<div class="vwarn"><b>Des données ont disparu depuis ta dernière ouverture</b>${_integ.drop.map(([n,a,b])=>`<span>${n} : ${a} → ${b}</span>`).join('')}<small>Une copie d'avant la perte a été gardée : restaure-la ci-dessous.</small></div>`:'';
  const full=_saveErr?`<div class="vwarn"><b>Le stockage est plein</b><small>Tes derniers ajouts ne sont pas enregistrés. Enregistre une copie complète, puis supprime des PDF dont tu n'as plus besoin.</small></div>`:'';
  let diag='<p class="note">Contrôle en cours…</p>';
  if(d){
    const pdfLine=d.idbOk?`<div class="vrow"><span>PDF de fiches gardés</span><b>${d.pdf}</b></div>`:`<div class="vrow"><span>PDF de fiches</span><b>stockage indisponible ici</b></div>`;
    diag=`${pdfLine}
    ${d.miss.length?`<div class="vrow bad"><span>Fiches dont le PDF manque</span><b>${d.miss.length}</b></div><p class="note">Leurs montants sont gardés. Le PDF n'est plus dans ce navigateur : il peut être dans une copie complète ou dans l'autre version de l'app (Claude ou iPhone).</p>`:''}
    ${d.orph.length?`<div class="vrow good"><span>PDF retrouvés sans fiche</span><b>${d.orph.length}</b></div><button class="btn btn-primary" style="width:100%;margin:6px 0 4px" data-act="vrecover">${d.orph.length>1?'Remettre ces '+d.orph.length+' fiches':'Remettre cette fiche'} dans Revenus</button>`:''}
    ${d.est&&d.est.usage!=null?`<div class="vrow"><span>Place utilisée</span><b>${ko(d.est.usage)}${d.est.quota?' sur '+ko(d.est.quota):''}</b></div>`:''}
    <div class="vrow"><span>Stockage protégé du nettoyage</span><b>${d.pers?'oui':'non garanti'}</b></div>
    <div class="vrow"><span>Rangement</span><b>${window.__storeInfo&&window.__storeInfo().idb?'Base du téléphone + copie':'Copie locale seulement'}</b></div>
    <div class="vrow"><span>Version de l'app</span><b>${BUILD}</b></div>${usageLine()}`;
  }
  const snaps=d&&d.snaps&&d.snaps.length?d.snaps.map(m=>{const tot=sum(Object.values(m.c||{}).map(Number).filter(isFinite));
    return `<div class="row"><div style="min-width:0"><div class="row-title">${new Date(m.t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} · ${new Date(m.t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</div><div class="row-sub">${esc(m.why)} · ${tot} éléments · ${ko(m.size)}</div></div><button class="btn btn-ghost" style="padding:6px 12px;font-size:12.5px;flex:none" data-act="vsnap" data-id="${esc(m.id)}">${ui.vsure===m.id?'Confirmer':'Restaurer'}</button></div>`;}).join(''):`<div class="empty">${d?'Aucune copie automatique pour l\'instant : la première se fait à la prochaine ouverture.':'…'}</div>`;
  return `${alert}${full}
  <div class="card vcard"><div class="vhead"><div><small>Dernière copie complète</small><b>${ageTxt(last)}</b></div><span class="vdot ${last&&Date.now()-last<8*864e5?'ok':'old'}"></span></div>
    <button class="btn btn-primary" style="width:100%" data-act="vfull">Enregistrer une copie complète</button>
    <p class="note" style="margin:8px 0 0">Tout est dedans : tous les profils, les PDF des fiches de paie et les archives. Sur l'iPhone, choisis <b>Enregistrer dans Fichiers</b> puis <b>iCloud Drive</b> : la copie est dans ton cloud, gratuitement.</p></div>
  <div class="sublabel">Ce que contient l'app</div>
  <div class="card vlist">${rows}${diag}</div>
  <div class="sublabel">Copies automatiques</div>
  <div class="card"><p class="note" style="margin:0 0 8px">Une copie est faite seule chaque jour et avant chaque mise à jour, dans le téléphone. Les 20 dernières sont gardées.</p><div class="row-list">${snaps}</div></div>
  <div class="sublabel">Restaurer depuis un fichier</div>
  <div class="card"><div style="display:flex;gap:8px;align-items:center"><input id="rs-f" type="file" accept=".json,application/json" style="flex:1;min-width:0"><button class="btn btn-ghost" data-act="restore">Restaurer</button></div>
    <p class="note" style="margin:8px 0 0">Ta situation actuelle est copiée avant, tu peux donc revenir en arrière.</p></div>`;
}
/* rappel discret sur Aujourd'hui : seulement s'il y a un vrai sujet */
function vaultNudge(){
  if(_integ)return `<button class="card vnudge bad" data-act="opendata"><b>Des données ont disparu</b><span>Ouvre Mes données pour les restaurer</span></button>`;
  if(_saveErr)return `<button class="card vnudge bad" data-act="opendata"><b>Stockage plein</b><span>Tes derniers ajouts ne sont pas enregistrés</span></button>`;
  const l=R.prefs.lastFull;if(!l||Date.now()-l>14*864e5)return `<button class="card vnudge" data-act="vfull"><b>${l?'Ta dernière copie date de '+Math.floor((Date.now()-l)/864e5)+' jours':'Aucune copie de tes données'}</b><span>Un toucher pour l'enregistrer dans iCloud</span></button>`;
  return '';
}
async function restoreObj(o,label){
  await snapshot('Avant '+label);
  const whole=o;let files=null;if(o&&o.rythme==='copie-complete'){files=o.files||{};o=o.R;}
  if(!o||!o.profiles||!o.profiles.length)throw new Error('x');
  if(files&&Array.isArray(whole.usage)&&!localStorage.getItem('rythme_usage')){try{localStorage.setItem('rythme_usage',JSON.stringify(whole.usage));}catch(e){}}
  if(files)for(const k of Object.keys(files)){try{await idb.put(k,b64blob(files[k].b64,files[k].type));}catch(e){}}
  R=o;R.prefs=Object.assign({accent:ACCENTS[0][1],theme:'auto'},R.prefs||{});if(!R.profiles.find(p=>p.id===R.active))R.active=R.profiles[0].id;
  _integ=null;applyPrefs();useProfile();resetUi();save();
}
async function vaultAct(a,id){
  if(a==='vfull'){toast('Préparation de la copie…');
    try{const t=await fullCopy();await saveFile('rythme-copie-'+todayK()+'.json',t);R.prefs.lastFull=Date.now();save();toast('Copie enregistrée');}
    catch(er){toast(er&&er.code==='declined'?'Copie annulée':'Copie impossible ici');}
    if(ui.sheet)renderSheet();render();return true;}
  if(a==='vsnap'){if(ui.vsure!==id){ui.vsure=id;renderSheet();return true;}ui.vsure=null;
    try{const raw=await vault.get('snap:'+id);await restoreObj(JSON.parse(raw),'restauration');toast('Copie restaurée');}catch(e){toast('Cette copie est illisible');}
    runDiag();renderSheet();render();return true;}
  if(a==='vrecover'){const d=ui.diag;if(!d)return true;let n=0;
    for(const k of d.orph){try{const b=await idb.get(k);if(!b)continue;S.pays.push({id:k,m:todayK().slice(0,7),source:'Salaire',net:0,name:b.name||'fiche-retrouvee.pdf',size:b.size||0});n++;}catch(e){}}
    save();scanPays();toast(n+' fiche'+(n>1?'s':'')+' remise'+(n>1?'s':''));runDiag();render();return true;}
  return false;
}

/* ================= journal d'usage (phase 1 de la refonte) =================
   Local seulement : l'heure et le nom de l'écran ou de l'action, jamais le contenu.
   Sert à mesurer ce que Paul ouvre et quand, pendant deux semaines. */
const UKEY='rythme_usage';
const usage={L:null,
  load(){if(this.L)return this.L;try{this.L=JSON.parse(localStorage.getItem(UKEY)||'[]');}catch(e){this.L=[];}if(!Array.isArray(this.L))this.L=[];return this.L;},
  clear(){clearTimeout(this._tm);this.L=[];try{localStorage.removeItem(UKEY);}catch(e){}},
  add(v){if(R.prefs.use===0)return;const L=this.load(),t=Math.round(Date.now()/1000),p=L[L.length-1];if(p&&p[1]===v&&t-p[0]<3)return;L.push([t,v]);if(L.length>6000)L.splice(0,L.length-6000);this._sv();},
  _tm:0,_sv(){clearTimeout(this._tm);this._tm=setTimeout(()=>{try{localStorage.setItem(UKEY,JSON.stringify(this.L));}catch(e){}},400);}
};
const UVIEW=new Set(['tab','money','sp','tl','settings','opendata','plsel','gopl']);
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;
  if(UVIEW.has(a)&&a!=='plsel'&&a!=='gopl')usage.add('v:'+a+(el.dataset.id?':'+el.dataset.id:''));else usage.add('a:'+a);},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)usage.add('open');});
usage.add('open');
function usageLine(){const L=usage.load();if(!L.length)return '';const d=Math.max(1,Math.ceil((Date.now()/1000-L[0][0])/86400));
  return `<div class="vrow"><span>Journal d'usage</span><b>${L.filter(x=>x[1]==='open').length} ouvertures en ${d} j</b></div>`;}
