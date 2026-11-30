/* Rythme : fonctionne hors ligne. Les données restent dans le téléphone (localStorage).
   Stratégie : réseau d'abord (toujours la dernière version), cache en secours hors connexion.
   Exception : vendor/ (fichiers dont le nom porte la version, donc jamais modifiés) est lu d'abord dans son cache. */
const C='rythme-1796079525';
const V='rythme-vendor',VEND=['./vendor/three-0.149.0.min.js'];
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()));
  e.waitUntil(caches.open(V).then(c=>Promise.all(VEND.map(async u=>{if(!await c.match(u)){const r=await fetch(u);if(r.ok)await c.put(u,r);}}))).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const same=new URL(r.url).origin===location.origin;
  if(same&&new URL(r.url).pathname.includes('/vendor/')){e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r);if(hit)return hit;const net=await fetch(r);if(net.ok)c.put(r,net.clone());return net;}));return;}
  e.respondWith(caches.open(C).then(async c=>{
    try{
      const net=await fetch(same?new Request(r,{cache:'no-cache'}):r);
      if(net&&(net.ok||net.type==='opaque'))c.put(r,net.clone());
      return net;
    }catch(err){
      const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./index.html'):null);
      if(hit)return hit;throw err;
    }
  }));
});
