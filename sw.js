// Préconsultation réfractive – fonctionnement hors ligne
const V='cmc-preconsult-1.3.1';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET')return;
 if(u.origin===location.origin){
  // Appli : réseau d'abord (mises à jour), cache si pas de réponse en 3 s ou hors ligne
  const cached=()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
  e.respondWith(new Promise(resolve=>{let done=false;const t=setTimeout(()=>{cached().then(r=>{if(r&&!done){done=true;resolve(r)}})},3000);
   fetch(req).then(r=>{clearTimeout(t);put(req,r);if(!done){done=true;resolve(r)}}).catch(()=>{clearTimeout(t);cached().then(r=>{if(!done){done=true;resolve(r||Response.error())}})})}));
 }else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  // Polices : cache d'abord
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>put(req,x))));
 }});
