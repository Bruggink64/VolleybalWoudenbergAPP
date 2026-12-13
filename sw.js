// Service worker (december 2026): de app werkt ook zonder internet, bijvoorbeeld in een zaal zonder bereik.
// Werkwijze:
// - Bij installeren haalt hij index.html op en bewaart hij alle bestanden die daarin staan (scripts, data-later-lijst,
//   stijlen, iconen). Zo werkt de app offline nadat hij één keer is geopend, ook tabbladen die je nog niet hebt bekeken.
// - Eigen bestanden: eerst het netwerk (altijd de nieuwste versie, de browser controleert of het bestand veranderd is),
//   en alleen als er geen of te traag internet is (4 seconden) de bewaarde versie.
// - three.js (3D) en de lettertypen: de bewaarde versie (die veranderen niet).
// - Nevobo, Firebase en andere diensten: altijd via het netwerk, nooit bewaard.
// Er hoeft niets bijgewerkt te worden bij een nieuwe versie van de app.
'use strict';
const CACHE='vvw-app-1';
const EXTERN='vvw-extern-1';
const VAST=['./','index.html','manifest.webmanifest','versie.json','favicon.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png'];
async function bestandenUitIndex(){
 const r=await fetch('index.html',{cache:'no-cache'});const h=await r.text();const s=new Set(VAST);
 for(const m of h.matchAll(/<script[^>]+src="([^"]+)"/g))s.add(m[1]);
 for(const m of h.matchAll(/<link[^>]+rel="(?:stylesheet|icon|apple-touch-icon|manifest)"[^>]+href="([^"]+)"/g))s.add(m[1]);
 const later=/data-later="([^"]+)"/.exec(h);if(later)later[1].split(/\s+/).filter(Boolean).forEach(f=>s.add(f));
 return [...s].filter(f=>!/^(https?:)?\/\//.test(f));
}
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{const c=await caches.open(CACHE);
  // een bestand dat niet lukt mag de rest niet tegenhouden
  try{const L=await bestandenUitIndex();await Promise.all(L.map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.ok?c.put(f,r):null).catch(()=>null)));}catch(err){}
  await self.skipWaiting();})());
});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE&&k!==EXTERN)await caches.delete(k);await self.clients.claim();})());
});
const metTijd=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('te traag')),ms);p.then(v=>{clearTimeout(t);res(v);},err=>{clearTimeout(t);rej(err);});});
async function eerstNetwerk(req,ms){
 const c=await caches.open(CACHE);
 // index.html en de app zelf: zelfde sleutel zonder ?zoekdeel en #, zodat ./ en index.html allebei werken
 const u=new URL(req.url);const sleutel=u.origin+u.pathname;
 const net=fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok&&r.type==='basic')c.put(sleutel,r.clone());return r;});
 try{return await metTijd(net,ms||2000);}
 catch(err){const b=await c.match(sleutel)||(req.mode==='navigate'?await c.match(new URL('index.html',self.registration.scope).href):null);
  if(b)return b;return net;} // niets bewaard: toch op het netwerk wachten
}
async function eerstCacheDanNetwerk(req){
 const c=await caches.open(CACHE);
 const u=new URL(req.url);const sleutel=u.origin+u.pathname;
 const b=await c.match(sleutel);
 const net=fetch(req).then(r=>{if(r&&r.ok&&r.type==='basic')c.put(sleutel,r.clone());return r;}).catch(()=>null);
 if(b){net;return b;}
 return (await net)||Response.error();
}
async function eerstBewaard(req){
 const c=await caches.open(EXTERN);const b=await c.match(req);if(b)return b;
 const r=await fetch(req);if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r;
}
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const u=new URL(req.url);
 if(u.origin===self.location.origin){
  if(/\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(u.pathname)){e.respondWith(eerstCacheDanNetwerk(req));return;}
  // versie.json en index.html: iets ruimer de tijd geven, overige bestanden max 2s zodat traag zaal-internet niet blijft hangen
  const ms=/\/(index\.html|versie\.json)?$/.test(u.pathname)?3500:2000;
  e.respondWith(eerstNetwerk(req,ms));return;}
 if(/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)){e.respondWith(eerstBewaard(req));return;}
 // al het andere (Nevobo, Firebase, kaarten): gewoon het netwerk
});

// meldingen de dag vóór een wedstrijd (push.js, tools/push-wedstrijd.mjs)
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{};}catch(err){d={tekst:e.data?e.data.text():''};}
 e.waitUntil(self.registration.showNotification(d.titel||'Volleybal Woudenberg',{body:d.tekst||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'wedstrijd',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
 e.waitUntil((async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of L){if(c.url.startsWith(self.registration.scope)&&'focus' in c){try{await c.navigate(url);}catch(err){}return c.focus();}}
  return self.clients.openWindow(url);})());
});
