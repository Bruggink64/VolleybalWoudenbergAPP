// Service worker (december 2026): de app werkt ook zonder internet, bijvoorbeeld in een zaal zonder bereik.
// Werkwijze (sinds 1.50, sneller openen):
// - Bij installeren haalt hij index.html op en bewaart hij alle bestanden die daarin staan (scripts, data-later-lijst,
//   stijlen, iconen). Zo werkt de app offline nadat hij één keer is geopend, ook tabbladen die je nog niet hebt bekeken.
// - Eigen bestanden komen meteen uit de opslag op de telefoon: de app opent dan net zo snel met slecht of geen bereik.
//   Vroeger vroeg hij bij elke start eerst ruim 50 bestanden aan de server (tot 2 seconden wachten in de zaal).
// - Na het openen kijkt hij op de achtergrond of er iets nieuws is (ververs): alle bestanden opnieuw ophalen (de server
//   antwoordt meestal "niets veranderd") en pas als ALLES binnen is de veranderde bestanden in één keer vervangen.
//   Zo krijg je nooit een mengsel van oude en nieuwe bestanden. Daarna meldt pwa.js "Nieuwe versie" of vernieuwt vanzelf.
// - versie.json: altijd eerst het netwerk (daarmee ziet pwa.js of er een nieuwe versie is).
// - three.js (3D) en de lettertypen: de bewaarde versie (die veranderen niet).
// - Nevobo, Firebase en andere diensten: altijd via het netwerk, nooit bewaard.
// Er hoeft niets bijgewerkt te worden bij een nieuwe versie van de app.
'use strict';
const CACHE='vvw-app-2';
const EXTERN='vvw-extern-1';
const MELD='vvw-meldingen'; // ontvangen meldingen op dit apparaat (push.js, Meer)
const VAST=['./','index.html','manifest.webmanifest','versie.json','favicon.svg','logo.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','badge-96.png'];
const LIJST='__lijst'; // in de opslag: welke bestanden bij de app horen (die worden alleen samen ververst)
function lijstUit(h){const s=new Set(VAST);
 for(const m of h.matchAll(/<script[^>]+src="([^"]+)"/g))s.add(m[1]);
 for(const m of h.matchAll(/<link[^>]+rel="(?:stylesheet|icon|apple-touch-icon|manifest)"[^>]+href="([^"]+)"/g))s.add(m[1]);
 const later=/data-later="([^"]+)"/.exec(h);if(later)later[1].split(/\s+/).filter(Boolean).forEach(f=>s.add(f));
 return [...s].filter(f=>!/^(https?:)?\/\//.test(f));
}
const abs=f=>new URL(f,self.registration.scope).href;
let lijstMem=null;
async function lijst(){if(lijstMem)return lijstMem;try{const c=await caches.open(CACHE);const r=await c.match(abs(LIJST));lijstMem=r?new Set(await r.json()):new Set();}catch(e){lijstMem=new Set();}return lijstMem;}
async function bewaarLijst(c,L){lijstMem=new Set(L.map(abs));await c.put(abs(LIJST),new Response(JSON.stringify([...lijstMem]),{headers:{'content-type':'application/json'}}));}
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{const c=await caches.open(CACHE);
  // een bestand dat niet lukt mag de rest niet tegenhouden
  try{const h=await (await fetch('index.html',{cache:'no-cache'})).text();const L=lijstUit(h);
   await Promise.all(L.map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.ok?c.put(abs(f),r):null).catch(()=>null)));await bewaarLijst(c,L);}catch(err){}
  await self.skipWaiting();})());
});
// alleen eigen opslag (vvw-) opruimen: de app van Keistad staat op hetzelfde webadres en deelt deze lijst
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('vvw-')&&k!==CACHE&&k!==EXTERN&&k!==MELD)await caches.delete(k);await self.clients.claim();})());
});
// ---------- op de achtergrond verversen ----------
let bezig=null,laatst=0;
const zelfde=(a,b)=>{if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true;};
function ververs(nu){
 if(bezig)return bezig;
 if(!nu&&Date.now()-laatst<60e3)return Promise.resolve(false);
 bezig=(async()=>{
  const c=await caches.open(CACHE);
  const h=await (await fetch('index.html',{cache:'no-cache'})).text();
  const L=lijstUit(h);
  // alles ophalen; mislukt er één, dan niets vervangen (volgende keer opnieuw)
  const nieuw=await Promise.all(L.map(async f=>{const r=await fetch(f,{cache:'no-cache'});if(!r.ok||r.type!=='basic')throw new Error(f+' '+r.status);
   const b=await r.clone().arrayBuffer();const oud=await c.match(abs(f));const ob=oud?await oud.arrayBuffer():null;return {f,r,anders:!ob||!zelfde(ob,b)};}));
  const weg=nieuw.filter(x=>x.anders);
  for(const x of weg)await c.put(abs(x.f),x.r);
  // './' is dezelfde pagina als index.html
  if(weg.some(x=>x.f==='index.html')){const r=await c.match(abs('index.html'));if(r)await c.put(abs('./'),r);}
  await bewaarLijst(c,L);laatst=Date.now();
  if(weg.length){const cl=await self.clients.matchAll({type:'window'});cl.forEach(k=>k.postMessage({type:'vvw-bijgewerkt',n:weg.length}));}
  return weg.length>0;
 })().catch(()=>false).finally(()=>{bezig=null;});
 return bezig;
}
self.addEventListener('message',e=>{const d=e.data||{};
 if(d.type==='vvw-ververs'){const p=ververs(!!d.nu).then(r=>{if(e.ports&&e.ports[0])e.ports[0].postMessage({klaar:true,nieuw:r});});e.waitUntil(p);}
 if(d.type==='vvw-meldingen-gelezen')e.waitUntil(gelezen());
 if(d.type==='vvw-meldingen-wis')e.waitUntil(gelezen(null,true));
});
// ---------- bestanden leveren ----------
const metTijd=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('te traag')),ms);p.then(v=>{clearTimeout(t);res(v);},err=>{clearTimeout(t);rej(err);});});
const sleutelVan=req=>{const u=new URL(req.url);return u.origin+u.pathname;};
// bestanden van de app: meteen uit de opslag; nog niet bewaard: van het netwerk (en bewaren)
async function eerstOpslag(req){
 const c=await caches.open(CACHE);const k=sleutelVan(req);
 const b=await c.match(k)||(req.mode==='navigate'?await c.match(abs('index.html')):null);
 if(b)return b;
 const r=await fetch(req);if(r&&r.ok&&r.type==='basic')c.put(k,r.clone());return r;
}
// versie.json en andere losse bestanden: eerst het netwerk (max ms), anders de bewaarde versie
async function eerstNetwerk(req,ms,nietBewaren){
 const c=await caches.open(CACHE);const k=sleutelVan(req);
 const net=fetch(req,{cache:'no-cache'}).then(r=>{if(!nietBewaren&&r&&r.ok&&r.type==='basic')c.put(k,r.clone());return r;});
 try{return await metTijd(net,ms||2000);}
 catch(err){const b=await c.match(k);if(b)return b;return net;} // niets bewaard: toch op het netwerk wachten
}
async function eerstCacheDanNetwerk(req){
 const c=await caches.open(CACHE);const k=sleutelVan(req);
 const b=await c.match(k);
 const net=fetch(req).then(r=>{if(r&&r.ok&&r.type==='basic')c.put(k,r.clone());return r;}).catch(()=>null);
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
  // versie.json?bewaard = de versie van de bestanden die nu in de opslag staan (= de code die draait);
  // gewoon versie.json = de nieuwste online. Die laatste niet bewaren: alleen ververs() vervangt de bewaarde.
  if(/\/versie\.json$/.test(u.pathname)){e.respondWith(u.search.includes('bewaard')?eerstOpslag(req):eerstNetwerk(req,3500,true));return;}
  e.respondWith((async()=>{const L=await lijst();const k=sleutelVan(req);
   // de pagina zelf en alles uit index.html: uit de opslag (samen ververst); andere eigen bestanden: eerst het netwerk
   if(req.mode==='navigate'||L.has(k))return eerstOpslag(req);
   return eerstNetwerk(req,2000);})());
  return;}
 if(/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)){e.respondWith(eerstBewaard(req));return;}
 // al het andere (Nevobo, Firebase, kaarten): gewoon het netwerk
});

// ---------- meldingen (push.js, tools/push-*.mjs) ----------
// Elke melding komt ook in een lijstje op dit apparaat (laatste 20). Het aantal ongelezen staat op het app-icoon: iPhone (app op het
// beginscherm), Windows en Mac via setAppBadge; Android zet zelf een stip of getal zolang de melding er staat.
let rij=Promise.resolve(); // één tegelijk, anders overschrijven twee meldingen vlak na elkaar elkaars lijst
function metMeldingen(f){
 const p=rij.then(async()=>{const c=await caches.open(MELD),k=abs('__meldingen'),r=await c.match(k);let L=[];try{L=r?await r.json():[];}catch(e){}
  L=f(Array.isArray(L)?L:[]).slice(0,20);await c.put(k,new Response(JSON.stringify(L),{headers:{'content-type':'application/json'}}));
  const n=L.filter(x=>!x.g).length;
  try{if(self.navigator.setAppBadge)await (n?self.navigator.setAppBadge(n):self.navigator.clearAppBadge());}catch(e){}
  (await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage({type:'vvw-melding',n}));});
 rij=p.catch(()=>{});return rij;
}
// gelezen: één melding (id) of allemaal; wis = de hele lijst weg (uitloggen)
async function gelezen(id,wis){
 await metMeldingen(L=>wis?[]:L.map(x=>!id||x.i===id?Object.assign(x,{g:1}):x));
 if(!id)try{(await self.registration.getNotifications()).forEach(n=>n.close());}catch(e){}
}
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{};}catch(err){d={tekst:e.data?e.data.text():''};}
 // knoppen in de melding (opkomst: Ja en Nee), elk met een eigen adres; iPhone en Mac (Safari) tonen ze niet, daar opent een tik url
 const acties=(Array.isArray(d.acties)?d.acties:[]).filter(a=>a&&a.actie&&a.titel&&a.url).slice(0,2);
 const titel=d.titel||'Volleybal Woudenberg',url=d.url||'./',i=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 // eerst tonen (verplicht bij elke push), het lijstje mag dat nooit tegenhouden. renotify: ook geluid als er nog een oudere van dezelfde soort staat
 e.waitUntil(Promise.all([
  self.registration.showNotification(titel,{body:d.tekst||'',icon:'icon-192.png',badge:'badge-96.png',tag:d.tag||'wedstrijd',renotify:true,timestamp:Date.now(),
   actions:acties.map(a=>({action:a.actie,title:a.titel})),data:{url,i,acties}}),
  metMeldingen(L=>[{i,titel,tekst:d.tekst||'',url,t:Date.now()}].concat(L))]));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const D=e.notification.data||{},knop=e.action&&(D.acties||[]).find(a=>a.actie===e.action),url=new URL((knop&&knop.url)||D.url||'./',self.registration.scope).href;
 e.waitUntil(Promise.all([D.i?gelezen(D.i):null,(async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of L){if(c.url.startsWith(self.registration.scope)&&'focus' in c){try{await c.navigate(url);}catch(err){}return c.focus();}}
  return self.clients.openWindow(url);})()]));
});
// de browser vervangt het abonnement: meteen een nieuw nemen; push.js bewaart het bij de volgende keer openen
self.addEventListener('pushsubscriptionchange',e=>{
 const o=e.oldSubscription&&e.oldSubscription.options;if(e.newSubscription||!o||!o.applicationServerKey)return;
 e.waitUntil(self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:o.applicationServerKey}).catch(()=>{}));
});
