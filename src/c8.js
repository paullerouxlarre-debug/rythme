
/* ================= v6 : 10 conseils UX =================
   1 pulsation pour confirmer · 2 agrandir au lieu de remplacer · 3 icône qui change avec un flou
   4 effet élastique au bout · 5 révéler avec un masque · 6 un seul point focal
   7 fréquent = moins d'animation (dans render) · 8 loi de Fitts (cibles de 44 px, CSS)
   9 loi de Hick (réglages regroupés) · 10 seuil de Doherty (réponse immédiate) */

/* 1 + 3 : après une action, l'élément touché confirme (pulsation) ou change d'état avec un flou */
let _fb=null,_vtOn=false;
const FB_SWAP='.iconbtn,.chip,.seg button,.skin,.mxs,.navbtn,.bseg button';
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||_vtOn)return;
  const a=el.dataset.act;if(a==='tab')return;
  _fb={a,id:el.dataset.id||'',k:el.dataset.k||'',kind:el.matches(FB_SWAP)?'swap':'pulse',t:Date.now()};
  setTimeout(applyFb,0);
},true);
function applyFb(){
  if(!_fb||Date.now()-_fb.t>800)return;const f=_fb;_fb=null;if(reduceMo())return;
  const q=v=>String(v).replace(/["\\]/g,'\\$&');
  const sel=`[data-act="${q(f.a)}"]`+(f.id?`[data-id="${q(f.id)}"]`:'')+(f.k?`[data-k="${q(f.k)}"]`:'');
  const el=document.querySelector(sel);if(!el)return;
  el.classList.remove('fb-pulse','fb-swap');void el.offsetWidth;el.classList.add('fb-'+f.kind);
  setTimeout(()=>el.classList.remove('fb-'+f.kind),700);
}

/* 2 : agrandir au lieu de remplacer. Ouvrir un outil, le planning ou les réglages fait grandir
   l'élément touché jusqu'à la nouvelle vue (View Transitions, Safari 18 et plus). */
const GROW=el=>{const a=el.dataset.act,id=el.dataset.id;
  if(a==='money')return id&&id!=='hub';if(a==='tl')return !!id;return a==='gopl';};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(!el||_vtOn||!document.startViewTransition||reduceMo()||!GROW(el))return;
  e.preventDefault();e.stopImmediatePropagation();
  el.style.viewTransitionName='grow';
  _vtOn=true;
  const vt=document.startViewTransition(()=>{
    el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
    el.style.viewTransitionName='';
    const tgt=$('#sh')||$('#main');if(tgt)tgt.style.viewTransitionName='grow';
  });
  const done=()=>{_vtOn=false;document.querySelectorAll('#main,#sh').forEach(x=>x.style.viewTransitionName='');};
  vt.finished.then(done,done);vt.updateCallbackDone.catch(done);
},true);

/* 4 : effet élastique quand on tire au-delà du haut ou du bas de la page */
(function(){
  let y0=null,mode=0,app=null,last=0;
  const skip=t=>t.closest('input,textarea,select,svg[data-scrub],.mxpans,.chips,.skins,.wkstrip,.qk,#sheet,.cfm,.fwrap');
  const rub=d=>Math.sign(d)*70*(1-Math.exp(-Math.abs(d)/180));
  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||skip(e.target)||reduceMo()){y0=null;return;}
    y0=e.touches[0].clientY;mode=0;app=$('.app');
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(y0==null||!app)return;const dy=e.touches[0].clientY-y0;
    const top=scrollY<=0,bot=innerHeight+scrollY>=document.documentElement.scrollHeight-1;
    if(!mode){if(top&&dy>6)mode=1;else if(bot&&dy<-6)mode=-1;else if(Math.abs(dy)>6){y0=null;return;}else return;}
    last=rub(mode===1?Math.max(dy,0):Math.min(dy,0));
    app.style.transition='none';app.style.transform=`translateY(${last}px)`;
  },{passive:true});
  const end=()=>{if(app&&mode){app.style.transition='transform .55s cubic-bezier(.34,1.5,.64,1)';app.style.transform='';setTimeout(()=>{if(app)app.style.transition='';},600);}y0=null;mode=0;};
  document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true});
})();

/* 9 : les sections repliées des Réglages gardent leur état quand la feuille se redessine */
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.keep)ui.open[d.dataset.keep]=d.open;},true);
