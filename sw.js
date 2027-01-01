// Service worker (v2.0, fase 1): de app werkt zonder internet en draait altijd één complete versie.
// tools/bouw.mjs vult BOUW in: het nummer van de versie en elk bestand met zijn controlecode (SHA-256). In de losse broncode
// (lokaal, zonder bouwen) is BOUW leeg; dan bewaart hij niets en doet hij alleen de meldingen.
// - Installeren: alle bestanden van de versie ophalen en nakijken. Mist er één of klopt een code niet (half gedownload, inlogpagina
//   van de wifi in de sporthal), dan mislukt de installatie en blijft de oude versie gewoon draaien. De browser probeert het later
//   opnieuw; wat al goed binnen is, hoeft dan niet nog eens.
// - Elke versie heeft een eigen opslag: vvw-app-<versie>-<code>. Bestanden van een draaiende versie veranderen dus nooit.
// - Niet vanzelf wisselen: een nieuwe versie wacht tot de app dicht is geweest of tot pwa.js 'vvw-wissel' stuurt (tik op Vernieuwen).
// - De vorige versie blijft staan: voor een ander tabblad dat nog openstaat en om op terug te vallen (vvwHerstel in index.html).
// - vvw-extra-1: grote dingen die niet nodig zijn om te starten (3D, foto's). Lukt dat niet, dan is er niets aan de hand.
// - Nevobo, Firebase en andere diensten: altijd via het netwerk, nooit bewaard.
'use strict';
const BOUW=null; // {id, versie, nodig:[[bestand, sha256]], extra:[bestand]}
const APP='vvw-app-',CACHE=BOUW?APP+BOUW.id:'';
const EXTRA='vvw-extra-1',EXTERN='vvw-extern-1',STAND='vvw-stand';
const MELD='vvw-meldingen'; // ontvangen meldingen op dit apparaat (push.js, Meer)
const abs=f=>new URL(f,self.registration.scope).href;
const KLAAR='__klaar'; // staat in de opslag van een versie als die compleet is
const NODIG=new Set(BOUW?BOUW.nodig.map(x=>abs(x[0])):[]),EXTRAS=new Set(BOUW?BOUW.extra.map(abs):[]);
const metTijd=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('te traag')),ms);p.then(v=>{clearTimeout(t);res(v);},err=>{clearTimeout(t);rej(err);});});
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');

// ---------- installeren: alles of niets ----------
const appOpslag=async()=>(await caches.keys()).filter(k=>k.startsWith(APP)); // op volgorde van aanmaken
async function haal(f,code,vers){
 let fout;
 for(const cache of vers?['reload']:['no-cache','reload']){
  try{const r=await metTijd(fetch(abs(f),{cache}),45000);if(!r.ok||r.type!=='basic')throw new Error(f+' '+r.status);
   const b=await metTijd(r.arrayBuffer(),45000);if(await sha(b)!==code)throw new Error(f+' klopt niet');
   return new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}});}
  catch(e){fout=e;}
 }
 throw fout;
}
async function vul(naam,vers){
 const c=await caches.open(naam),oud=vers?[]:(await appOpslag()).filter(k=>k!==naam).reverse(),rij=BOUW.nodig.slice();
 const een=async()=>{for(let x;(x=rij.shift());){
  const [f,code]=x;let r=null;
  for(const k of vers?[]:[naam,...oud]){const o=await (await caches.open(k)).match(abs(f));if(!o)continue;
   const b=await o.clone().arrayBuffer();if(await sha(b)===code){if(k===naam){r=true;}else r=o;break;}}
  if(r===true)continue;
  await c.put(abs(f),r||await haal(f,code,vers));}};
 await Promise.all([een(),een(),een(),een(),een(),een()]);
 await c.put(abs(KLAAR),new Response('1'));
}
self.addEventListener('install',e=>{if(BOUW)e.waitUntil(vul(CACHE));
 // de losse broncode hoort niet online te staan; gebeurt dat toch, dan houdt iedereen zijn huidige versie
 else if(!/^(localhost|127\.0\.0\.1)$/.test(self.location.hostname))e.waitUntil(Promise.reject(new Error('niet gebouwd')));else self.skipWaiting();});
// alleen eigen opslag (vvw-) opruimen: de app van Keistad staat op hetzelfde webadres en deelt deze lijst
self.addEventListener('activate',e=>{if(BOUW)e.waitUntil((async()=>{
 await kies(null);
 const heel=[];for(const k of await appOpslag())if(k!==CACHE&&(k==='vvw-app-2'||await (await caches.open(k)).match(abs(KLAAR))))heel.push(k);
 const houd=new Set([CACHE,heel.pop(),EXTRA,EXTERN,STAND,MELD]);
 for(const k of await caches.keys())if(k.startsWith('vvw-')&&!houd.has(k))await caches.delete(k);
 // de allereerste keer: meteen meedoen, er is geen oudere versie om mee te botsen
 if(houd.has(undefined))await self.clients.claim();
})());});

// ---------- terug naar de vorige versie (als de nieuwe niet start) ----------
// gekozen = naam van de opslag waaruit de app nu komt; niets gekozen = deze versie. Vervalt zodra er een nieuwere versie is.
let gekozen;
async function kies(naam){gekozen=naam||'';const c=await caches.open(STAND);if(naam)await c.put(abs('__kies'),new Response(naam));else await c.delete(abs('__kies'));}
async function keuze(){if(gekozen===undefined){const r=await (await caches.open(STAND)).match(abs('__kies'));gekozen=r?await r.text():'';if(gekozen&&!await caches.has(gekozen))gekozen='';}return gekozen||CACHE;}
async function terug(){const A=await appOpslag(),L=A.slice(0,Math.max(0,A.indexOf(CACHE))); // alleen oudere, geen halve nieuwe
 for(const k of L.reverse()){const c=await caches.open(k);if(await c.match(abs('index.html'))&&(k==='vvw-app-2'||await c.match(abs(KLAAR)))){await kies(k);return true;}}
 return false;}
async function opnieuw(){await vul(CACHE,true);await kies(null);return true;}
// 3D en foto's op de achtergrond, na het starten
let extraBezig=null;
function haalExtra(){return extraBezig||(extraBezig=(async()=>{const c=await caches.open(EXTRA);
 for(const f of BOUW.extra)if(!await c.match(abs(f)))try{const r=await fetch(abs(f));if(r.ok&&r.type==='basic')await c.put(abs(f),r);}catch(e){}
 // oude uitgaven van bibliotheken weg
 for(const q of await c.keys())if(q.url.startsWith(abs('bieb/'))&&!EXTRAS.has(q.url))await c.delete(q);
 return true;})().catch(()=>false).finally(()=>{extraBezig=null;}));}
self.addEventListener('message',e=>{const d=e.data||{},meld=x=>{if(e.ports&&e.ports[0])e.ports[0].postMessage(x);};
 const doe=(p,x)=>e.waitUntil(p.then(r=>meld(Object.assign({klaar:!!r},x)),()=>meld({klaar:false})));
 if(d.type==='vvw-wie')meld({id:BOUW?BOUW.id:''});
 if(d.type==='vvw-wissel')e.waitUntil(self.skipWaiting());
 if(BOUW&&d.type==='vvw-terug')doe(terug());
 if(BOUW&&d.type==='vvw-opnieuw')doe(opnieuw());
 if(BOUW&&d.type==='vvw-extra')doe(haalExtra());
 // van een pagina van voor v2.0 die nog openstaat: alles is al binnen, hij mag herladen
 if(d.type==='vvw-ververs')meld({klaar:true,nieuw:false});
 if(d.type==='vvw-meldingen-gelezen')e.waitUntil(gelezen());
 if(d.type==='vvw-meldingen-wis')e.waitUntil(gelezen(null,true));
});

// ---------- bestanden leveren ----------
const sleutelVan=req=>{const u=new URL(req.url);return u.origin+u.pathname;};
// een bestand van de app: uit de gekozen versie, dan deze, dan de vorige (ander tabblad), dan het netwerk
async function uitApp(k){
 const K=await keuze();
 for(const n of new Set([K,CACHE,...(await appOpslag()).reverse()])){if(!await caches.has(n))continue;const b=await (await caches.open(n)).match(k);if(b)return b;}
 return null;
}
async function appBestand(req,k){
 const b=await uitApp(k);if(b)return b;
 const r=await fetch(req);
 // de telefoon heeft de opslag (deels) opgeruimd: weer aanvullen, maar alleen als het precies het bestand van deze versie is
 if(r.ok&&r.type==='basic'&&NODIG.has(k)){const f=BOUW.nodig.find(x=>abs(x[0])===k),b2=await r.clone().arrayBuffer();
  if(await sha(b2)===f[1])try{await (await caches.open(CACHE)).put(k,r.clone());}catch(e){}}
 return r;
}
async function pagina(req){
 return await uitApp(abs('index.html'))||fetch(req);
}
// versie.json en andere losse bestanden: eerst het netwerk (max ms), anders de bewaarde versie
async function eerstNetwerk(req,ms,bewaar){
 const k=sleutelVan(req),net=fetch(req,{cache:'no-cache'}).then(async r=>{if(bewaar&&r.ok&&r.type==='basic'){const x=r.clone();(await caches.open(EXTRA)).put(k,x).catch(()=>{});}return r;});
 net.catch(()=>{});
 try{return await metTijd(net,ms);}
 catch(err){const b=await (await caches.open(EXTRA)).match(k)||await uitApp(k);if(b)return b;return net;} // niets bewaard: toch op het netwerk wachten
}
// foto's en 3D: de bewaarde versie; foto's (vaste naam) op de achtergrond verversen
async function uitExtra(req,k){
 const c=await caches.open(EXTRA),b=await c.match(k)||await uitApp(k),vast=k.startsWith(abs('bieb/'));
 if(b&&vast)return b;
 const net=fetch(req).then(r=>{if(r.ok&&r.type==='basic')c.put(k,r.clone()).catch(()=>{});return r;});
 if(b){net.catch(()=>{});return b;}
 return net;
}
async function eerstBewaard(req){
 const c=await caches.open(EXTERN);const b=await c.match(req);if(b)return b;
 const r=await fetch(req);if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r;
}
self.addEventListener('fetch',e=>{
 const req=e.request;if(!BOUW||req.method!=='GET')return;
 const u=new URL(req.url),k=sleutelVan(req);
 if(u.origin===self.location.origin){
  // de supporterspagina staat los van de app: altijd de nieuwste, zonder internet de laatst bewaarde
  if(u.pathname.endsWith('/supporter.html')){e.respondWith(eerstNetwerk(req,4000,true));return;}
  if(req.mode==='navigate'){e.respondWith(pagina(req));return;}
  // versie.json?bewaard = de versie van de code die nu draait; gewoon versie.json = de nieuwste online
  if(/\/versie\.json$/.test(u.pathname)){e.respondWith(u.search.includes('bewaard')?appBestand(req,k):u.search?fetch(req):eerstNetwerk(req,3500));return;}
  if(NODIG.has(k)){e.respondWith(appBestand(req,k));return;}
  if(EXTRAS.has(k)||/\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(u.pathname)){e.respondWith(uitExtra(req,k));return;}
  // scripts en stijlen van een andere versie (ander tabblad, of teruggevallen): uit die opslag
  if(/\.(js|css)$/.test(u.pathname)){e.respondWith(appBestand(req,k));return;}
  e.respondWith(eerstNetwerk(req,2000,true));return;}
 if(u.hostname==='www.gstatic.com')e.respondWith(eerstBewaard(req)); // Firebase (vaste versienummers)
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
  self.registration.showNotification(titel,{body:d.tekst||'',icon:'icon-192.png',badge:'badge-96.png',tag:d.tag||'melding-'+i,renotify:true,timestamp:Date.now(),
   actions:acties.map(a=>({action:a.actie,title:a.titel})),data:{url,i,acties}}),
  metMeldingen(L=>[{i,titel,tekst:d.tekst||'',url,t:Date.now()}].concat(L))]));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const D=e.notification.data||{},knop=e.action&&(D.acties||[]).find(a=>a.actie===e.action),url=new URL((knop&&knop.url)||D.url||'./',self.registration.scope).href;
 e.waitUntil(Promise.all([D.i?gelezen(D.i):null,(async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of L){if(c.url.startsWith(self.registration.scope)&&'focus' in c){try{await c.navigate(url);}catch(err){}return c.focus();}}
  return self.clients.openWindow(url);})()]));
});
// De browser vervangt het abonnement, ook als de app dicht is: meteen een nieuw nemen en doorgeven aan de verzender (tools/bezorger/), met het
// oude adres en de geheime code als bewijs. push.js zette die klaar (__adres). Lukt het niet, dan doet push.js het bij de volgende keer openen.
self.addEventListener('pushsubscriptionchange',e=>{
 e.waitUntil((async()=>{
  const c=await caches.open(MELD),k=abs('__adres'),r=await c.match(k),o=r?await r.json().catch(()=>null):null,oud=e.oldSubscription;
  const sleutel=(oud&&oud.options&&oud.options.applicationServerKey)||(o&&Uint8Array.from(atob((o.sleutel+'='.repeat((4-o.sleutel.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0)));if(!sleutel)return;
  const sub=(e.newSubscription||await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:sleutel})).toJSON();
  if(!o||o.endpoint===sub.endpoint)return;
  const a=await fetch(o.naar,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({oud:{endpoint:o.endpoint,auth:o.auth},sub})});
  if(a.ok)await c.put(k,new Response(JSON.stringify(Object.assign(o,{endpoint:sub.endpoint,auth:sub.keys.auth}))));
 })().catch(()=>{}));
});
