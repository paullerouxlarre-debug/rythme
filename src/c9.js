
/* ================= Interface 3D (décembre 2026) =================
   src/n3.html vit dans un cadre isolé (iframe) posé sur l'app. Il ne touche jamais au stockage :
   tout passe par window.__n3, qui lit et écrit S avec les mêmes fonctions que le reste de l'app.
   Les écrans de saisie détaillés (séances, fiches, placements…) restent ceux de l'app, ouverts par n3Open. */
const n3On=()=>R.prefs.n3!==0;
const qn=a=>{const b=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);if(b.length<4)return null;const q=p=>{const i=(b.length-1)*p,l=Math.floor(i),h=Math.ceil(i);return b[l]+(b[h]-b[l])*(i-l);};return [q(.25),q(.75)];};
/* les 12 mois : 11 mois pleins puis le mois en cours */
function n3Months(){const t=new Date();return Array.from({length:12},(_,i)=>{const a=new Date(t.getFullYear(),t.getMonth()-11+i,1,12),b=new Date(t.getFullYear(),t.getMonth()-10+i,0,12),A=dkey(a),B=i===11?todayK():dkey(b),days=[];for(let k=A;k<=B;k=addD(k,1))days.push(k);return{m:A.slice(0,7),a:A,b:B,days};});}
function n3Stats(){
  const O={},MS=n3Months(),td=todayK(),H=new Date().getHours(),ws=wk(td),wdays=[0,1,2,3,4,5,6].map(i=>addD(ws,i)),wi=wdays.indexOf(td);
  const ok=v=>v==null||!isFinite(v)?null:v;
  /* now : valeur du moment · f(mois) : valeur d'un mois passé, null s'il n'y a rien (une case vide n'est pas un 0) */
  const put=(n,now,f,o={})=>{let v=null;try{v=ok(typeof now==='function'?now():now);}catch(e){}
    const q=MS.map((m,i)=>{if(i===11)return v;if(!f)return null;try{return ok(f(m,i));}catch(e){return null;}});
    const b=o.nb?null:qn(q.slice(0,11));let st='.',w=v==null?'Pas encore de donnée':'Repère sans normale';
    if(v!=null&&b){if(v>b[1]){st='+';w='Au-dessus de ta normale';}else if(v>=b[0]){st='=';w='Dans ta normale';}else if(o.run){w='En cours';}else{st='-';w='Sous ta normale';}}
    else if(v!=null&&f&&!o.nb)w='Pas encore de repère';
    O[n]={v,q,st,w,lo:b?b[0]:null,hi:b?b[1]:null};};
  /* ---- boulot ---- */
  const W=k=>workMin(S.work.days[k],false),done=Object.keys(S.work.days).filter(workDone).sort(),dSet=new Set(done),inM=m=>m.days.filter(k=>dSet.has(k));
  const A=(L,f)=>L.length?avg(L.map(f)):null,past=done.filter(k=>k>=addD(td,-28)),dt=dayTarget(),tgt=(S.work.target||39)*60;
  const diff=k=>W(k)-(isWkday(k)?dt:0),weekAvg=m=>{const g={};inM(m).forEach(k=>{const w=wk(k);g[w]=(g[w]||0)+W(k);});const v=Object.values(g);return v.length?avg(v):null;};
  const rec=S.work.days[td]||{},wkNow=workWeek(ws),anyW=done.length||rec.in,mD=inM(MS[11]);
  put('Boulot du jour',rec.in?workDay(td):null,m=>A(inM(m),W),{run:H<18});
  put('Cette semaine',anyW?wkNow:null,weekAvg,{run:wi<4});
  put('Reste à faire',anyW?Math.max(0,tgt-wkNow):null);
  put('Solde d\'heures',done.length?sum(done.map(diff)):null,m=>{const L=done.filter(k=>k<=m.b);return L.length?sum(L.map(diff)):null;});
  const mSum=m=>{const L=inM(m);return L.length?sum(L.map(W)):null;};
  put('Ce mois-ci',mSum(MS[11]),mSum,{run:1});
  put('Solde du mois',mD.length?sum(mD.map(diff)):null,m=>{const L=inM(m);return L.length?sum(L.map(diff)):null;});
  put('Jours complets',mD.length||null,m=>inM(m).length||null,{run:1});
  const w8=weeks(9).slice(0,8).map(k=>workWeek(k)).filter(v=>v>0);put('Heures par semaine',w8.length?avg(w8):null,weekAvg);
  const m6=MS.slice(5,11).map(mSum).filter(v=>v!=null);put('Heures par mois',m6.length?avg(m6):null,mSum);
  put('Moyenne par jour',A(past,W),m=>A(inM(m),W));
  put('Plus longue journée',past.length?Math.max(...past.map(W)):null,m=>{const L=inM(m);return L.length?Math.max(...L.map(W)):null;});
  const lun=L=>{const x=L.map(k=>S.work.days[k]).filter(r=>r.lo&&r.li&&r.li>r.lo);return x.length?avg(x.map(r=>tmin(r.li)-tmin(r.lo))):null;};
  put('Pause moyenne',lun(past),m=>lun(inM(m)));
  put('Arrivée moyenne',A(past,k=>tmin(S.work.days[k].in)),m=>A(inM(m),k=>tmin(S.work.days[k].in)));
  put('Départ moyen',A(past,k=>tmin(S.work.days[k].out)),m=>A(inM(m),k=>tmin(S.work.days[k].out)));
  put('Jour le plus long',past.length?dow(past.reduce((a,k)=>W(k)>W(a)?k:a)):null);
  const d8=done.filter(k=>k>=addD(ws,-56));
  ['Lundi','Mardi','Mercredi','Jeudi','Vendredi'].forEach((n,i)=>put(n+' moyen',A(d8.filter(k=>dow(k)===i+1),W),m=>A(inM(m).filter(k=>dow(k)===i+1),W)));
  const evN=k=>evOn(k).length,evT=k=>sum(evOn(k).filter(e=>e.time&&!e.end).map(e=>+e.dur||0)),hasE=m=>S.events.some(e=>e.date<=m.b);
  put('Événements du jour',evN(td),m=>hasE(m)?avg(m.days.map(evN)):null,{nb:1});
  put('Temps réservé',evT(td),m=>hasE(m)?avg(m.days.map(evT)):null,{nb:1});
  put('Événements semaine',sum(wdays.map(evN)),m=>hasE(m)?avg(m.days.map(evN))*7:null,{nb:1});
  let av=0;for(let i=0;i<30;i++)av+=evN(addD(td,i));put('À venir',av);
  /* ---- sport ---- */
  const first=S.workouts.length?S.workouts.map(w=>w.date).sort()[0]:null,wsIn=m=>{const s=new Set(m.days);return S.workouts.filter(w=>s.has(w.date));};
  const sp=f=>m=>first&&m.b>=first?f(wsIn(m),m):null,week=inDays(wdays),goal=S.goals.dayMin||45,perW=m=>m.days.length/7;
  const anyS=S.workouts.length>0||Object.keys(S.steps||{}).length>0;
  put('Minutes bougées',anyS?moveMin(td):null,m=>{const L=m.days.filter(k=>k>=(first||'9')||daySteps(k)!=null);return L.length?avg(L.map(moveMin)):null;},{run:H<18});
  put('Séances',first?week.length:null,sp((w,m)=>w.length/perW(m)),{run:wi<6});
  put('Série de jours',first?streak():null);
  put('Effort',first?sum(week.map(w=>+w.min||0)):null,sp((w,m)=>sum(w.map(x=>+x.min||0))/perW(m)),{run:wi<6});
  put('Volume',first?sum(week.map(volOf))/1000:null,sp((w,m)=>sum(w.map(volOf))/1000/perW(m)),{run:wi<6});
  const km=L=>sum(L.filter(w=>w.type==='course').map(w=>+w.dist||0));
  put('Course',first?km(week):null,sp((w,m)=>km(w)/perW(m)),{run:wi<6});
  const reg=L=>{const g=S.goals.weekSessions||4;return L.length?Math.round(avg(L.map(k=>Math.min(inDays([0,1,2,3,4,5,6].map(i=>addD(k,i))).length/g,1)))*100):null;};
  put('Régularité',first?reg(weeks(13).slice(0,12).filter(k=>k>=wk(first))):null,sp((w,m)=>reg([...new Set(m.days.map(wk))].filter(k=>k>=wk(first)))));
  const w8m=weeks(9).slice(0,8).filter(k=>first&&k>=wk(first));put('Minutes par semaine',w8m.length?avg(w8m.map(k=>sum(inDays([0,1,2,3,4,5,6].map(i=>addD(k,i))).map(w=>+w.min||0)))):null,sp((w,m)=>sum(w.map(x=>+x.min||0))/perW(m)));
  put('Objectif du jour',anyS?Math.round(moveMin(td)/goal*100):null,m=>{const L=m.days.filter(k=>k>=(first||'9')||daySteps(k)!=null);return L.length?avg(L.map(moveMin))/goal*100:null;},{run:H<18});
  const anyM=S.workouts.some(w=>exsOf(w).length),g7=groupStats(lastDays(7));
  GROUPS.forEach(n=>put(n,anyM?g7[n].sets:null,m=>wsIn(m).some(w=>exsOf(w).length)?groupStats(m.days)[n].sets/perW(m):null));
  /* ---- pas ---- */
  const stp=L=>L.map(daySteps).filter(v=>v!=null),SG=STEPGOAL(),sA=f=>m=>{const v=stp(m.days);return v.length?f(v,m):null;},ss=stepStats(),s0=daySteps(td);
  put('Pas du jour',s0,sA(avg),{run:H<20});
  put('Marche du jour',walkSteps(td),m=>{const v=m.days.map(walkSteps).filter(x=>x!=null);return v.length?avg(v):null;},{run:H<20});
  put('Objectif de pas',s0==null?null:Math.round(s0/SG*100),sA(v=>avg(v)/SG*100),{run:H<20});
  put('Moyenne 7 j',ss.a7,sA(avg));put('Moyenne 30 j',ss.a30,sA(avg));
  put('Meilleur jour',ss.best?ss.best[1]:null,sA(v=>Math.max(...v)));
  put('Jours à l\'objectif',ss.n?ss.hit:null,sA(v=>v.filter(x=>x>=SG).length));
  put('Série de pas',ss.n?ss.streak:null);
  put('Distance 30 j',ss.n?ss.km30:null,sA(v=>sum(v)*.75/1000));
  put('Pas de course 30 j',ss.n?ss.run30:null,m=>stp(m.days).length?sum(m.days.map(runSteps)):null);
  put('Jour le plus actif',ss.n?[1,2,3,4,5,6,0][ss.dw.reduce((b,x,i)=>x.v>ss.dw[b].v?i:b,0)]:null);
  const pd=ss.d30.filter(k=>daySteps(k)!=null);put('Minutes de pas',s0==null?null:stepMin(td),m=>{const L=m.days.filter(k=>daySteps(k)!=null);return L.length?avg(L.map(stepMin)):null;},{run:H<20});
  /* ---- max : valeur connue à la fin de chaque mois ---- */
  const E=k=>MXL.find(e=>e.k===k),mv=k=>{const e=E(k);return e?mxVal(e):null;},at=(k,m)=>{const h=((S.maxHist||{})[k]||[]).filter(x=>x.d<=m.b);return h.length?h[h.length-1].v:null;};
  [['Tractions','pull',1],['Développé couché','bench',1],['Squat','squat',1],['Soulevé de terre','dead',1],['Militaire','ohp',1],['Rowing','row',1],['Pompes','push',1],['400 m','run400',60],['5 km','run5',60],['10 km','run10',60],['Semi','run21',60],['Marathon','run42',60]]
    .forEach(([n,k,f])=>put(n,mv(k)==null?null:mv(k)*f,m=>at(k,m)==null?null:at(k,m)*f));
  /* ---- course : prédictions (Riegel) depuis ta meilleure référence renseignée ---- */
  const RF=[['run5',5],['run10',10],['run21',21.0975],['run42',42.195],['run400',.4]];
  const base=g=>{for(const [k,d] of RF){const t=g(k);if(t>0)return[d,t*60];}return null;},pred=(b,d)=>b?b[1]*Math.pow(d/b[0],1.06):null;
  const run=(n,f)=>put(n,()=>{const b=base(mv);return b?f(d=>pred(b,d)):null;},m=>{const b=base(k=>at(k,m));return b?f(d=>pred(b,d)):null;});
  run('Allure 5 km',p=>p(5)/5);run('Allure 10 km',p=>p(10)/10);run('Au mile',p=>p(5)/5*1.609344);run('Vitesse 5 km',p=>18000/p(5));run('Passage au 5e km',p=>p(10)/2);
  run('Prédiction 10 km',p=>p(10));run('Prédiction semi',p=>p(21.0975));run('Prédiction marathon',p=>p(42.195));
  run('Allure footing',p=>p(10)/10*1.21);run('Allure seuil',p=>p(10)/10*1.03);run('Allure fractionné',p=>p(5)/5*.96);run('Allure longue',p=>p(10)/10*1.28);
  /* ---- forme : mêmes calculs que Mon analyse ---- */
  const pans=mxPanels(),age=+(S.profile||{}).age||30,fl=MXL.map(e=>({k:e.k,q:mxVal(e)!=null?mxPct(e,pans[0]):null})).filter(x=>x.q!=null),grp=ks=>{const L=fl.filter(x=>ks.includes(x.k));return L.length?avg(L.map(x=>x.q)):null;},toAge=q=>q==null?null:Math.min(80,Math.max(18,age-(q-.5)*20));
  const PF=mxProfile(),G=mxGlobal(),pc=v=>v==null?null:Math.round(v*100);
  put('Âge physiologique',fl.length?toAge(avg(fl.map(x=>x.q))):null);put('Âge cardio',toAge(grp(['run400','run5','run10','run21','run42'])));put('Âge force',toAge(grp(['bench','squat','dead','ohp','row','pull','push'])));
  put('Athlète hybride',PF.str!=null&&PF.end!=null?Math.sqrt(PF.str*PF.end)*100:null);
  put('Rang à mon âge',G?pc(G.age):null);put('Rang de tous',G?pc(G.all):null);put('Rang en salle',G?pc(G.gym):null);put('Rang compétition',G?pc(G.comp):null);
  put('Classement padel',+((S.padel||{}).rank)||null);
  /* ---- table ---- */
  const n=nutriDay(td),c=n&&n.c,h=c?c.min/60:0,rate=c&&c.min>=45?(c.min<=150?45:75):0,wg=weight();
  put('Calories',n&&n.kc);put('Métabolisme',n&&n.bmr);put('Eau',n&&n.water);put('Glucides',n&&n.carbs);put('Glucides bas',n&&n.carbLo);put('Glucides haut',n&&n.carbHi);put('Protéines',n&&n.prot);put('Protéines bas',n&&n.protLo);put('Protéines haut',n&&n.protHi);put('Lipides',n&&n.fat);
  put('Glucides pendant',n?rate:null);put('Glucides sur l\'effort',n?Math.round(rate*h):null);put('Boisson à l\'effort',n?.6*h:null);put('Sport prévu',n?c.min:null);put('Calories d\'effort',n?c.kc:null);put('Glucides après',n&&c.id>=2?Math.round(wg):null);
  const WL=(S.wlog||[]).slice().sort((a,b)=>a.d<b.d?-1:1),last=WL[WL.length-1],bef=k=>{let r=null;WL.forEach(x=>{if(x.d<=k)r=x;});return r;},wm=m=>WL.filter(x=>x.d>=m.a&&x.d<=m.b).map(x=>x.kg);
  put('Poids',last?last.kg:null,m=>{const v=wm(m);return v.length?avg(v):null;});
  put('Depuis le début',WL.length>1?last.kg-WL[0].kg:null,m=>{const v=wm(m);return v.length?avg(v)-WL[0].kg:null;},{nb:1});
  const p30=bef(addD(td,-30));put('Sur 30 jours',p30&&last?last.kg-p30.kg:null);
  put('Minimum',WL.length?Math.min(...WL.map(x=>x.kg)):null,m=>{const v=wm(m);return v.length?Math.min(...v):null;},{nb:1});put('Maximum',WL.length?Math.max(...WL.map(x=>x.kg)):null,m=>{const v=wm(m);return v.length?Math.max(...v):null;},{nb:1});
  const RR=WL.filter(x=>x.d>=addD(td,-90));let sl=null;if(RR.length>=3){const t0=new Date(RR[0].d+'T12:00'),xs=RR.map(x=>(new Date(x.d+'T12:00')-t0)/6048e5),ys=RR.map(x=>x.kg),mx=avg(xs),my=avg(ys),den=sum(xs.map(x=>(x-mx)**2));if(den>0)sl=sum(xs.map((x,i)=>(x-mx)*(ys[i]-my)))/den;}
  put('Tendance',sl);
  /* ---- paie ---- */
  const PL=payWithD(),LP=PL[PL.length-1],pay=m=>{const x=PL.filter(p=>p.m===m.m);return x.length?x[x.length-1]:null;};
  const pv=(nm,f,o)=>put(nm,LP?f(LP.d,LP):null,m=>{const p=pay(m);return p?f(p.d,p):null;},o);
  pv('Net versé',d=>d.net);pv('Brut',d=>d.brut);pv('Cotisations',d=>d.charges);pv('Impôt',d=>d.impot);pv('Taux d\'impôt',d=>d.taux);pv('Net imposable',d=>d.imposable);pv('Net social',d=>d.netSocial);pv('Coût employeur',d=>d.cout||(d.brut&&d.patronal?d.brut+d.patronal:null));
  pv('Net par heure',(d,p)=>{const hh=sum(Object.keys(S.work.days).filter(k=>k.startsWith(p.m)).map(W))/60;return hh>=60&&d.net?d.net/hh:null;});pv('Congés payés',d=>d.cp);pv('RTT',d=>d.rtt);
  const T={};monthTotals().forEach(x=>T[x.m]=x.amount);const cm=MS[11].m,yr=cm.slice(0,4),tk=Object.keys(T).sort(),l6=tk.slice(-6).map(k=>T[k]),l12=tk.slice(-12).map(k=>T[k]);
  put('Revenus du mois',T[cm]||null,m=>T[m.m]||null,{run:1});put('Moyenne mensuelle',l12.length?avg(l12):null);
  const cumu=(f,m)=>{const v=f.filter(x=>x[0].startsWith(m.m.slice(0,4))&&x[0]<=m.m);return v.length?sum(v.map(x=>x[1])):null;},incL=tk.map(k=>[k,T[k]]),Lf=k=>PL.filter(p=>p.d[k]).map(p=>[p.m,p.d[k]]);
  put('Cumul de l\'année',cumu(incL,MS[11]),m=>cumu(incL,m),{nb:1});put('Cumul imposable',()=>(LP&&LP.m.startsWith(yr)&&LP.d.cumImposable)||cumu(Lf('imposable'),MS[11]),m=>cumu(Lf('imposable'),m),{nb:1});put('Cumul d\'impôt',()=>(LP&&LP.m.startsWith(yr)&&LP.d.cumImpot)||cumu(Lf('impot'),MS[11]),m=>cumu(Lf('impot'),m),{nb:1});
  put('Meilleur mois',l12.length?Math.max(...l12):null);put('Origines actives',S.incomes.length?new Set(S.incomes.filter(i=>i.m.startsWith(yr)).map(i=>i.source)).size:null);
  const dca=S.dca||0,mean=avg(l6);put('Taux d\'épargne',mean>0&&dca>0?dca/mean*100:null);put('Épargne par mois',dca||null);
  /* ---- placements, projections ---- */
  const mx=mix(),bl=blended(),tot=amtTot(),has=S.lines.length>0,clsA=c0=>sum(S.lines.filter(l=>l.cls===c0).map(l=>+l.amt||0));
  put('Portefeuille',tot||null);CLASSES.forEach(k=>put(k,has&&tot?clsA(k):null));put('DCA',dca||null);[['DCA en ETF','ETF'],['DCA en actions','Actions'],['DCA en crypto','Crypto']].forEach(([a,k])=>put(a,dca&&has?dca*mx.sh[k]:null));
  put('Versé par an',dca?dca*12:null);put('Rendement moyen',has?bl.r:null);const py=Math.min(Math.max(Math.round(S.proj.years)||20,1),40);put('Projection',has||dca?evCalc(py).mid[py]:null);const gc=goalCalc();put('Vers l\'objectif',dca&&gc.need>0?Math.min(dca/gc.need,1)*100:null);
  const ci=ciRun(S.ci),lr=ci.rows[ci.y],lp=ci.rows[ci.y-1];put('Capital composé',ci.fin);put('Total versé',ci.ver);put('Intérêts composés',ci.int);put('Part des intérêts',ci.fin?ci.int/ci.fin*100:null);put('Sans composer',ci.simple);put('Effet composé',ci.fin-ci.simple);put('Gagné l\'an dernier',lr&&lp?lr.int-lp.int:null);put('Multiplié par',ci.ver?ci.fin/ci.ver:null);put('Pour doubler',S.ci.rate>0?Math.log(2)/Math.log(1+S.ci.rate/100):null);
  const mg=mortgage(S.sim),a3=avg(monthTotals().slice(-3).map(i=>i.amount)),mm=a3>0?Math.max(a3*.35-(S.sim.charges||0),0):null,ff=mg.f+S.sim.assu/1200,cap=mm!=null&&ff>0?mm/ff:null;
  put('Prix estimé',cap==null?null:Math.max(cap+S.sim.apport-S.sim.notaire,0));put('Capital empruntable',cap);put('Emprunté',mg.emprunt);put('Mensualité',mg.mens);put('Mensualité maximale',mm);put('Assurance par mois',mg.assu);put('Coût des intérêts',mg.interets);put('Coût du crédit',mg.interets+mg.assuTot);put('Frais de notaire',+S.sim.notaire||null);
  return O;
}
/* réglages d'objets 3D qui ne sont pas des statistiques */
function n3Extra(){const td=todayK();return{steps:[6,5,4,3,2,1,0].map(i=>{const k=addD(td,-i);return[['D','L','M','M','J','V','S'][dow(k)],daySteps(k)];}),ci:ciRun(S.ci).rows,apport:+S.sim.apport||0,weekT:(S.work.target||39)*60,goalS:S.goals.weekSessions||4,stepG:STEPGOAL(),payM:(p=>p?new Date(p.m+'-15T12:00').toLocaleDateString('fr-FR',{month:'long'}):'')(payWithD().slice(-1)[0]),projY:Math.min(Math.max(Math.round(S.proj.years)||20,1),40),
  months:n3Months().map(m=>new Date(m.m+'-15T12:00').toLocaleDateString('fr-FR',{month:'short'})),name:(R.profiles.find(p=>p.id===R.active)||{}).name||''};}
/* ---- planning : on ne change que ce qui a été modifié, champ par champ ---- */
const n3Ev=e=>{const all=!e.time||e.end;return{id:e.id,title:e.title||e.kind,cat:e.kind,day:e.date,start:all?0:tmin(e.time),dur:all?0:(+e.dur||30),rep:e.rep||'',all:all?(e.end&&e.end>e.date?Math.round((new Date(e.end+'T12:00')-new Date(e.date+'T12:00'))/864e5)+1:1):0,ex:e.ex||[]};};
const n3Bin={};
function n3Events(){return (S.events||[]).map(n3Ev);}
function n3SaveEvents(L){
  const ids=new Set(L.map(e=>e.id)),cur=new Map(S.events.map(e=>[e.id,e]));let ch=0;
  S.events.forEach(e=>{if(!ids.has(e.id)){n3Bin[e.id]=e;ch=1;}});
  S.events=S.events.filter(e=>ids.has(e.id));
  L.forEach(n=>{let e=cur.get(n.id);if(!e&&n3Bin[n.id]){e=n3Bin[n.id];S.events.push(e);ch=1;}
    if(!e){e={id:n.id,title:'',kind:'Perso',date:n.day,time:'',dur:0,rep:''};S.events.push(e);ch=1;}
    const o=n3Ev(e),df=k=>JSON.stringify(o[k])!==JSON.stringify(n[k]===undefined&&k==='ex'?[]:n[k]);
    if(df('title')||!e.title){e.title=n.title;ch=1;}if(df('cat')){e.kind=n.cat;if(n.cat==='Sport'&&!e.sport)e.sport=/padel/i.test(n.title)?'padel':/muscu/i.test(n.title)?'muscu':/body/i.test(n.title)?'bodyboard':'course';ch=1;}
    if(df('rep')){e.rep=n.rep;ch=1;}if(df('ex')){e.ex=(n.ex||[]).slice();if(!e.ex.length)delete e.ex;ch=1;}
    if(df('day')||df('start')||df('dur')||df('all')){e.date=n.day;if(n.all){e.time='';e.dur=0;if(n.all>1)e.end=addD(n.day,n.all-1);else delete e.end;}else{delete e.end;e.time=pad(Math.floor(n.start/60))+':'+pad(n.start%60);e.dur=n.dur;}ch=1;}
  });
  if(ch)save();
}
/* ---- accueil ---- */
function n3Home(){
  const td=todayK(),rec=S.work.days[td]||{},ns=nextStep(rec),pd=punchDue(),cg=evOn(td).some(e=>e.kind==='Congé'),al=[];
  if(_integ)al.push(['Des données ont disparu : à vérifier','data']);
  const l=R.prefs.lastFull,j=l?Math.floor((Date.now()-l)/864e5):null;if(countOf(S,'work.days')+S.workouts.length+(S.wlog||[]).length>5&&(j==null||j>14))al.push([j==null?'Aucune copie de tes données':'Dernière copie il y a '+j+' jours','copy']);
  let y=addD(td,-1);while(!isWkday(y))y=addD(y,-1);const ry=S.work.days[y];if(al.length<1&&ry&&ry.in&&!ry.out)al.push(['Départ oublié '+new Date(y+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'}),'day:'+y]);
  return{work:isWkday(td)&&!cg&&dayCtx(td).work,rec:Object.assign({},rec),step:ns?{k:ns[0],l:ns[1]}:null,due:pd?pd.st:'',win:ns?PWIN[ns[0]]:null,leave:leaveAt(rec),worked:workMin(rec,true),target:dayTarget(),al:al.slice(0,1)};
}
/* ---- À savoir : phrases tirées des données, les plus utiles d'abord ; celles de fond tournent chaque jour ---- */
function n3Insights(){
  const td=todayK(),d0=new Date(),H=d0.getHours(),ws=wk(td),wi=[0,1,2,3,4,5,6].findIndex(i=>addD(ws,i)===td),U=[],B=[],add=(L,t,s,to)=>L.push({t,s,to}),pl=(n,w)=>n+' '+w+(n>1?'s':''),wd=k=>new Date(k+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'}),sh=v=>(v<0?'−':'+')+fmtH(Math.abs(v));
  const run=f=>{try{f();}catch(e){}};
  /* prochain rendez-vous au-delà d'aujourd'hui */
  run(()=>{for(let i=1;i<=14;i++){const k=addD(td,i),e=evOn(k).filter(e=>e.time&&!e.end)[0];if(e){if(i>2&&H<18)break;add(U,(i===1?'Demain':wd(k).replace(/^./,c=>c.toUpperCase()))+' '+e.time.replace(/^0/,'')+' : '+(e.title||e.kind),i===1&&evOn(k).length>1?pl(evOn(k).length,'rendez-vous').replace('vouss','vous')+' ce jour-là':'prochain rendez-vous','plan:'+k);break;}}});
  /* boulot : avance ou retard de la semaine */
  run(()=>{const days=[0,1,2,3,4,5,6].map(i=>addD(ws,i)).filter(workDone);if(!days.length)return;const dt=dayTarget(),v=sum(days.map(k=>workMin(S.work.days[k],false)-(isWkday(k)?dt:0))),left=Math.max(0,(S.work.target||39)*60-workWeek(ws));if(Math.abs(v)>=5)add(wi>=2?U:B,v>0?fmtH(v)+' d\'avance cette semaine':fmtH(-v)+' de retard cette semaine',left>0?'reste '+fmtH(left)+' pour '+(S.work.target||39)+' h':'semaine complète','boulot:0');});
  /* sport : objectif de la semaine */
  run(()=>{if(!S.workouts.length)return;const g=S.goals.weekSessions||4,n=inDays([0,1,2,3,4,5,6].map(i=>addD(ws,i))).length,left=7-wi;if(n>=g)add(B,'Objectif sport atteint',pl(n,'séance')+' cette semaine','sport:0');else add(g-n>=left-1||wi>=3?U:B,'Encore '+pl(g-n,'séance')+' d\'ici dimanche',n+' sur '+g+' cette semaine','sport:0');});
  /* muscle oublié */
  run(()=>{const g=groupStats(null),L=GROUPS.filter(x=>g[x].last).map(x=>[x,Math.round((new Date(td+'T12:00')-new Date(g[x].last+'T12:00'))/864e5)]).sort((a,b)=>b[1]-a[1])[0];if(L&&L[1]>=7&&L[1]<120)add(B,L[0]+' : '+L[1]+' jours sans séance','le muscle le moins travaillé','sport:1');});
  /* pas : 7 jours contre 7 jours */
  run(()=>{const s=stepStats();if(s.a7&&s.ap7){const p=Math.round((s.a7/s.ap7-1)*100);if(Math.abs(p)>=5)add(B,(p>0?'+':'−')+Math.abs(p)+' % de pas en 7 jours','moyenne '+fmtN(s.a7)+' par jour','sante:1');}if(s.streak>=3)add(B,pl(s.streak,'jour')+' d\'affilée à l\'objectif de pas',fmtN(STEPGOAL())+' pas par jour','sante:1');});
  /* poids */
  run(()=>{const L=(S.wlog||[]).slice().sort((a,b)=>a.d<b.d?-1:1),l=L[L.length-1];if(!l)return;const age=Math.round((new Date(td+'T12:00')-new Date(l.d+'T12:00'))/864e5);if(age>=14){add(B,'Dernière pesée il y a '+age+' jours',fmtN(l.kg,1)+' kg','sante:0');return;}const p=L.filter(x=>x.d<=addD(td,-28)).pop();if(p&&Math.abs(l.kg-p.kg)>=.3)add(B,(l.kg<p.kg?'−':'+')+fmtN(Math.abs(l.kg-p.kg),1)+' kg en un mois','de '+fmtN(p.kg,1)+' à '+fmtN(l.kg,1)+' kg','sante:0');});
  /* voyages, congés, anniversaires */
  run(()=>{for(let i=1;i<=45;i++){const k=addD(td,i),e=evOn(k).find(e=>['Voyage','Congé','Anniversaire'].includes(e.kind)&&!evOn(addD(k,-1)).includes(e));if(e){add(i<=7?U:B,(e.title||e.kind)+(i===1?' demain':' dans '+i+' jours'),dLong(k),'plan:'+k);break;}}});
  /* paie et épargne */
  run(()=>{const P=payWithD(),l=P[P.length-1],pm=mkey(new Date(d0.getFullYear(),d0.getMonth()-1,1,12));if(!l)return;if(l.m<pm&&d0.getDate()>=5)add(U,'Fiche de '+new Date(pm+'-15T12:00').toLocaleDateString('fr-FR',{month:'long'})+' à ajouter','dernière : '+mShort(l.m),'o:money:pay');const a=P.slice(-13,-1).map(p=>p.d.net).filter(x=>x>0);if(a.length>=3&&l.d.net){const v=l.d.net-avg(a);if(Math.abs(v)>=10)add(B,'Paie '+fmtS(v)+' par rapport à ta moyenne',fmt(l.d.net)+' net en '+mShort(l.m).split(' ')[0],'argent:0');}});
  run(()=>{const tm=monthTotals().slice(-6),m=avg(tm.map(i=>i.amount)),d=S.dca||0;if(m>0&&d>0){const p=d/m*100;add(B,'Tu épargnes '+fmtN(p)+' % de tes revenus',p>=20?'au-dessus du repère de 20 %':'repère 20 % : '+fmt(m*.2)+' par mois','argent:2');}});
  run(()=>{const g=goalCalc();if(S.dca&&g.months!=null&&g.months>0&&S.lines.length)add(B,fmtK(g.T)+' dans '+Math.max(1,Math.round(g.months/12))+' ans','à '+fmt(S.dca)+' par mois','argent:2');});
  /* progrès récent sur un record */
  run(()=>{let b=null;MXL.forEach(e=>{const h=(S.maxHist||{})[e.k]||[];if(h.length<2)return;const l=h[h.length-1],o=h.filter(x=>x.d<=addD(td,-60)).pop()||h[0];if(o===l)return;const p=e.u==='time'?o.v/l.v-1:l.v/o.v-1;if(p>.01&&(!b||p>b.p))b={p,e,o,l};});if(b){const f=v=>b.e.u==='time'?fmtDur(v):fmtN(v,1)+(b.e.u==='kg'?' kg':' rép.');add(B,b.e.n+' : +'+fmtN(b.p*100)+' %',f(b.o.v)+' → '+f(b.l.v),'sport:2');}});
  /* les infos de fond tournent : un jour, un angle différent */
  const n=Math.floor(Date.now()/864e5)%Math.max(1,B.length);
  return U.concat(B.slice(n),B.slice(0,n));
}
/* ---- ouvrir un écran détaillé de l'app par-dessus, puis revenir ---- */
V.boulot=function(){const c=workCard();return `<h1 class="page">Boulot</h1>${c||`<div class="card">${workStats()}</div>`}`;};
V.pas=function(){return `<h1 class="page">Pas</h1>${stepsCard()}`;};
let n3F=null,n3W=null,n3T=0,n3Leg=false;
function n3Show(leg){n3Leg=leg;document.documentElement.toggleAttribute('data-n3',!leg&&n3On()&&!!n3F);document.documentElement.toggleAttribute('data-n3leg',leg&&n3On()&&!!n3F);if(n3F)n3F.inert=leg;if(n3W&&n3W.__show){n3W.__show(!leg);if(!leg)n3Dirty();}}
function n3Open(to,from){
  const nb=$('#n3back');if(nb)nb.textContent='Retour à '+(from||'Grain');
  const [a,b]=String(to).split(':');
  if(a==='settings'||a==='data'){ui.sheet=true;ui.msg='';ui.diag=null;if(a==='data')ui.open.sgdata=true;renderSheet();runDiag();return;}
  if(a==='copy'){vaultAct('vfull');return;}
  resetUi();ui.tl='';
  if(a==='money'&&b==='rv'){ui.tab='money';ui.money='alloc';ui.rv={};n3Show(true);render();setTimeout(()=>{const p=$('.rvp');if(p)p.scrollIntoView({block:'center'});},60);return;}
  if(a==='boulot'||a==='day'){ui.tab='boulot';ui.open.wk=true;ui.open.wst=true;if(a==='day')ui.wd=b;}
  else if(a==='pas')ui.tab='pas';
  else if(a==='sport'){ui.tab='sport';ui.sp=b==='max'?'max':b==='add'?'add':'over';if(b==='add')ui.draft=newDraft();if(b==='calc')ui.tl='calc';}
  else if(a==='food')ui.tab='food';
  else if(a==='money'){ui.tab='money';ui.money=b||'hub';if(b==='pay'){ui.money='inc';}}
  else if(a==='plan')ui.tab='plan';
  n3Show(true);render();window.scrollTo(0,0);
  if(a==='day')setTimeout(()=>{const x=document.querySelector('[data-wdate]');if(x)x.scrollIntoView({block:'center'});},60);
}
let n3D=0;function n3Dirty(){clearTimeout(n3D);n3D=setTimeout(()=>{try{n3W&&n3W.__refresh&&n3W.__refresh();}catch(e){}},120);}
const n3P0=window.__persist;window.__persist=j=>{if(n3P0)n3P0(j);n3Dirty();};
window.__n3={
  stats:n3Stats,insights:n3Insights,extra:n3Extra,events:n3Events,saveEvents:n3SaveEvents,home:n3Home,open:n3Open,uid:()=>uid(),build:()=>BUILD,async copy(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){try{if(navigator.share){await navigator.share({text:t});return true;}}catch(_){}return false;}},
  prefs:()=>({tint:R.prefs.tint||'s',light:{auto:'auto',light:'j',dark:'n'}[R.prefs.theme]||'auto',z:n3Z(),snd:!!R.prefs.snd,calm:reduceMo(),hc:!!R.prefs.hc,cp:R.prefs.lastFull?dShort(dkey(new Date(R.prefs.lastFull))):'jamais'}),
  setPrefs(p){if(!n3On())return;const q=R.prefs,o=JSON.stringify(q);q.tint=p.tint;q.theme={auto:'auto',j:'light',n:'dark'}[p.light]||'auto';if(p.z!==n3Z())q.fs={1:1,1.12:1.1,1.25:1.2,1.32:1.32}[p.z]||1;q.snd=p.snd?1:0;if(p.calm!==reduceMo())q.rm=p.calm?'reduce':'auto';n3Skin();if(JSON.stringify(q)!==o){applyPrefs();save();}},
  bar(c){if(!n3On())return;R._bar=c;syncBar();},
  punch(){const td=todayK(),rec=S.work.days[td]||(S.work.days[td]={}),ns=nextStep(rec);if(!ns)return null;rec[ns[0]]=hhmm();save();render();return{k:ns[0],l:ns[1],t:rec[ns[0]]};},
  unpunch(k,t){const td=todayK(),r=S.work.days[td];if(r&&r[k]===t){delete r[k];if(!Object.keys(r).length)delete S.work.days[td];save();render();}},
  weigh(kg){const d=todayK();if(!(kg>20&&kg<400))return null;S.wlog=S.wlog||[];const ex=S.wlog.find(x=>x.d===d),old={kg:ex?ex.kg:null,w:S.profile?S.profile.weight:null};if(ex)ex.kg=kg;else S.wlog.push({d,kg});S.wlog.sort((a,b)=>a.d<b.d?-1:1);if(S.profile)S.profile.weight=S.wlog[S.wlog.length-1].kg;save();return{old};},
  unweigh(old){const d=todayK(),i=S.wlog.findIndex(x=>x.d===d);if(i<0)return;if(old.kg==null)S.wlog.splice(i,1);else S.wlog[i].kg=old.kg;if(S.profile&&old.w!=null)S.profile.weight=old.w;save();},
  ready(w){if(!n3On()){n3F&&n3F.remove();n3F=null;n3Show(false);document.documentElement.removeAttribute('data-n3wait');return;}n3W=w;clearTimeout(n3T);document.documentElement.removeAttribute('data-n3wait');n3Show(false);},
  remount(){if(!n3Leg)n3Mount();},
  /* ---- réglages : tout ce que l'écran classique sait faire ---- */
  cfg(){const p=R.prefs,d=ui.diag;return{hc:!!p.hc,warm:!!p.warm,hap:!!p.hap,use:p.use!==0,
    g:{dayMin:S.goals.dayMin,weekSessions:S.goals.weekSessions,target:S.work.target,stepGoal:STEPGOAL(),stepPct:stepPct(),runMode:runMode(),stepsSync:S.stepsSync||''},
    syncAt:S.stepsSyncAt?new Date(S.stepsSyncAt).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'',imported:S.imported||0,
    prof:R.profiles.map(x=>({id:x.id,n:x.name,on:x.id===R.active})),
    last:ageTxt(p.lastFull),old:!p.lastFull||Date.now()-p.lastFull>8*864e5,c:counts(R),full:!!_saveErr,lost:_integ?_integ.drop.map(([n,x,y])=>n+' : '+x+' → '+y):[],
    diag:d?{pdf:d.idbOk?d.pdf:null,miss:d.miss.length,orph:d.orph.length,use:d.est&&d.est.usage!=null?ko(d.est.usage):'',pers:!!d.pers,idb:!!(window.__storeInfo&&window.__storeInfo().idb),
      snaps:d.snaps.map(m=>({id:m.id,t:new Date(m.t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' · '+new Date(m.t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),s:m.why+' · '+sum(Object.values(m.c||{}).map(Number).filter(isFinite))+' éléments · '+ko(m.size)}))}:null,
    inst:!!(navigator.standalone||matchMedia('(display-mode: standalone)').matches),claude:!!(window.claude&&window.claude.use),jr:usage.load().length};},
  toggle(k){const p=R.prefs;if(k==='use'){p.use=p.use===0?1:0;if(p.use===0)usage.clear();}else if(k==='hc'||k==='warm'||k==='hap')p[k]=p[k]?0:1;else return;applyPrefs();save();},
  set(k,v){const n=num(v),I=Math.round(n);
    if(k==='dayMin'){if(!(I>=1&&I<=1440))return false;S.goals.dayMin=I;}
    else if(k==='weekSessions'){if(!(I>=1&&I<=30))return false;S.goals.weekSessions=I;}
    else if(k==='target'){if(!(n>=1&&n<=100))return false;S.work.target=n;}
    else if(k==='stepGoal'){if(!(I>=1&&I<=200000))return false;S.stepGoal=I;}
    else if(k==='stepPct'){if(!(I>=0&&I<=100))return false;S.stepPct=I;}
    else if(k==='runMode'){if(v!=='in'&&v!=='add')return false;S.runMode=v;}
    else if(k==='stepsSync'){v=String(v).trim();if(v&&!gistApi(v))return false;S.stepsSync=v;}
    else if(k==='name'){v=String(v).trim();if(!v)return false;R.profiles.find(x=>x.id===R.active).name=v;}
    else return false;
    save();render();return true;},
  diag:()=>runDiag(),
  async snap(){await snapshot('À ta demande',JSON.stringify(R));await runDiag();},
  async unsnap(id){const raw=await vault.get('snap:'+id);await restoreObj(JSON.parse(raw),'restauration');render();await n3Mount();toast('Copie restaurée');},
  async imp(k,f,cb){if(k==='restore'){const m=await impRestore(f);render();await n3Mount();toast(m);return m;}const m=await(k==='hours'?impHours(f):k==='strava'?impStrava(f):impHealth(f,cb));render();return m;},
  sync:()=>stepSyncMsg().then(m=>{render();return m;}),
  steps(t){const o=parseStepsText(t),k=Object.keys(o).length;if(!k)return 0;mergeSteps(o);save();render();return k;},
  stepsBox(m){showModal(stepsPasteBox(m));},
  act(a,id){if(!['vfull','vrecover','icspt','icspl','stepsguide','appupd','wipeprof','wipeall','n3sw'].includes(a))return;if(a==='vrecover'||a==='vfull')return vaultAct(a,id);
    const b=document.createElement('button');b.dataset.act=a;if(id)b.dataset.id=id;b.hidden=true;document.body.append(b);b.click();b.remove();},
  prof(k,v){if(k==='on'){if(!R.profiles.some(x=>x.id===v))return false;R.active=v;}
    else if(k==='add'){v=String(v||'').trim();if(!v)return false;const p={id:uid(),name:v,data:blank()};R.profiles.push(p);R.active=p.id;ui.tab='today';}
    else if(k==='del'){if(R.profiles.length<2)return false;const id=R.active;snapshot('Avant suppression d\'un profil').then(()=>{R.profiles=R.profiles.filter(x=>x.id!==id);R.active=R.profiles[0].id;afterProfile();n3Mount();});return true;}
    else return false;setTimeout(()=>{afterProfile();n3Mount();},30);return true;},
  after(){n3Skin();applyPrefs();if(n3On()&&n3F&&!n3Leg)n3Mount();},
  pins(L){if(L){S.suivis=L.slice(0,60);save();}return(S.suivis||[]).slice();},
  buzz(){if(window.__buzz)window.__buzz();},
  log(v){usage.add(v);}
};
/* tailles de texte : les quatre crans des réglages (1, 1,1, 1,2, 1,32) et leur rendu dans la 3D */
function n3Z(){const f=R.prefs.fs||1;return f>=1.3?1.32:f>=1.2?1.25:f>=1.1?1.12:1;}
function n3Skin(){if(!n3On())return;const g=R.prefs.tint==='g';R.prefs.skinL=g?'graph':'sable';R.prefs.skinD=g?'graphn':'sablen';}
/* l'interface se charge dans un cadre ; si elle tarde (12 s), l'app classique s'affiche en attendant */
let n3Three=null;
/* Three.js : copie du dépôt, gardée en cache par sw.js (version installée) ; sur l'artifact Claude, qui n'a que la page, on garde le CDN */
const N3T=document.querySelector('link[rel=manifest]')?'vendor/three-0.149.0.min.js':'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
async function n3Mount(){
  if(!n3On()||!window.__n3html)return;
  if(R.prefs.avant3==null)R.prefs.avant3={skinL:R.prefs.skinL,skinD:R.prefs.skinD};
  n3Skin();applyPrefs();
  if(n3Three==null){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000),r=await fetch(N3T,{signal:c.signal});n3Three=r.ok?await r.text():'';clearTimeout(t);}catch(e){n3Three='';}}
  if(n3F)n3F.remove();n3W=null;
  const f=document.createElement('iframe');f.id='n3';f.title='Grain';f.setAttribute('allow','autoplay');
  const pr=getComputedStyle($('#n3safe')),v=`--sat:${pr.paddingTop};--sab:${pr.paddingBottom}`;
  f.srcdoc=window.__n3html.replace('<html lang="fr">',`<html lang="fr" style="${v}">`).replace('@@three@@',()=>n3Three?'<script>'+n3Three.replace(/<\/script/gi,'<\\/script')+'<\/script>':'');
  n3F=f;document.body.append(f);
  clearTimeout(n3T);n3T=setTimeout(()=>{if(!n3W)document.documentElement.removeAttribute('data-n3wait');},12000);
}
document.addEventListener('click',e=>{const b=e.target.closest('#n3back');if(b){e.preventDefault();n3Show(false);}});
addEventListener('resize',()=>{if(!n3W)return;const pr=getComputedStyle($('#n3safe')),d=n3W.document.documentElement;d.style.setProperty('--sat',pr.paddingTop);d.style.setProperty('--sab',pr.paddingBottom);});
/* clavier de l'iPhone : il recouvre la page sans la redimensionner ; les fenêtres du cadre se placent au-dessus (--kb) */
function n3Kb(){const v=window.visualViewport;if(!v||!n3W)return;const h=innerHeight-v.height,on=h>80&&v.scale<1.05,d=n3W.document.documentElement;
  d.style.setProperty('--kb',(on?Math.max(0,Math.round(h-v.offsetTop)):0)+'px');d.style.setProperty('--kt',(on?Math.round(v.offsetTop):0)+'px');
  if(on){const a=n3W.document.activeElement;if(a&&a.matches('#sh input'))a.scrollIntoView({block:'nearest'});else if(a&&a.matches('.cfg input'))a.scrollIntoView({block:'center'});}}
if(window.visualViewport){visualViewport.addEventListener('resize',n3Kb);visualViewport.addEventListener('scroll',n3Kb);}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&n3W)n3Dirty();});
if(n3On()&&window.__n3html){document.documentElement.setAttribute('data-n3wait','');n3Mount();}
