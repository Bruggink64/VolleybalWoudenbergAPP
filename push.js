// push.js – pushmeldingen op dit toestel (december 2026; v2.0: één model per toestel).
// Werkt met gewone webpush: de browser maakt een abonnement (adres) met onze openbare sleutel. Wat je aanzet staat in localStorage op dit
// toestel. sync() geeft de hele stand in één keer door aan de verzender op Cloudflare (tools/bezorger/), die hem bewaart (pushtoestel) en
// alle meldingen stuurt. Bewijs: het anonieme account van dit toestel (anoniem.js) en, als je bent ingelogd, je eigen account.
// Berichten van je team volgen vanzelf je teams van dat moment. Er gaat geen naam of e-mail mee.
// iPhone/iPad: alleen als de app op het beginscherm staat (iOS 16.4 of nieuwer). Android en pc: in de browser.
(function(){
'use strict';
const SLEUTEL='BE8cDM-_8_U_7GdVPNiNZHdyRiXRxMQN7eDxSiXLHmJK-sYoIwpMJvRqJ2OP8N2CgUrAJfQk5hRcMBvddPmhps0'; // openbare VAPID-sleutel; leeg = meldingen nog niet ingesteld (dan geen schakelaar)
const ADRES='https://meldingen-bezorger.yannick-bruggink.workers.dev';
const LK='vvw.push';
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const lees=()=>{try{return JSON.parse(localStorage.getItem(LK)||'null');}catch(e){return null;}};
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const losseApp=()=>!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));
// 'ok' | 'ios-beginscherm' | 'nee' (browser kan het niet) | 'geblokkeerd' (meldingen geweigerd)
function kan(){
 if(!SLEUTEL)return 'uit';
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return ios&&!losseApp()?'ios-beginscherm':'nee';
 if(Notification.permission==='denied')return 'geblokkeerd';
 return 'ok';
}
// service worker klaar, met een grens: zonder werkende service worker bleef de schakelaar anders eindeloos "bezig"
const swKlaar=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,rej)=>setTimeout(()=>{const e=new Error('service worker niet klaar');e.code='sw';rej(e);},10000))]);
// abonnement van dit apparaat. Er is er maar één per browser: alle soorten meldingen hieronder gebruiken hetzelfde.
async function abonnement(){
 const k=kan();if(k!=='ok'){const e=new Error(k);e.code=k;throw e;}
 const p=await Notification.requestPermission();if(p!=='granted'){const e=new Error('geweigerd');e.code='geblokkeerd';throw e;}
 const reg=await swKlaar();
 let sub=await reg.pushManager.getSubscription();
 // gemaakt met een andere sleutel: daar kunnen wij niet naartoe sturen
 try{const k=sub&&sub.options&&sub.options.applicationServerKey;if(k&&String(new Uint8Array(k))!==String(b64(SLEUTEL))){await sub.unsubscribe();sub=null;}}catch(e){}
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(SLEUTEL)});
 return sub;
}
// Pas opzeggen als geen enkele soort melding het abonnement nog gebruikt. (Tot 1.69 zette bijvoorbeeld "Zet uit" bij Beheer
// ongemerkt ook de wedstrijdmelding uit, terwijl die schakelaar op aan bleef staan.)
async function opzeggen(){
 if(stand().soorten.length)return;
 try{const reg=await swKlaar();const sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}catch(e){}
}
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0));};
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},lsSet=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}};
const json=(k,anders)=>{try{return JSON.parse(lsGet(k)||'null')||anders;}catch(e){return anders;}},vlag=k=>lsGet(k)==='1';

// ---- wat er op dit toestel aan staat ----
// vvw.push: {teams (id's), namen, keuze (wed, prik, rij, opk, cmp, wvo, duel; zonder keuze alleen wed), zonder (teams zonder wedstrijdmelding),
// uitslag (teams die je volgt: bij de wedstrijdmelding ook een melding met de uitslag)}
const AKK='vvw.pushakk',NWK='vvw.pushnieuws',KSK='vvw.pushkans',SK='vvw.pushsug',PK='vvw.pushspel',APP=['pushbeheer','pushtrainer'],ALLES=[LK,AKK,NWK,KSK,SK,PK].concat(APP.map(c=>'vvw.'+c));
const uniek=a=>a.filter((n,i)=>teamId(n)&&a.findIndex(x=>teamId(x)===teamId(n))===i);
const akkLees=()=>{const a=json(AKK,[]);return Array.isArray(a)?a:[];},akkZet=a=>lsSet(AKK,a.length?JSON.stringify(a):null);
const akkId=x=>teamId(x.team)+(x.rol==='trainer'?'?t':'?');
const sugLees=()=>json(SK,null),spelLees=()=>json(PK,null),vlagAan=c=>vlag('vvw.'+c);
const namenVan=v=>(v&&(v.namen||v.teams))||[],keuzeVan=v=>v?(v.keuze||['wed']):[];
function zetV(namen,keuze,zonder,uitsl){
 namen=uniek(namen).slice(-10);const ids=namen.map(teamId);zonder=(zonder||[]).filter((x,i,a)=>ids.includes(x)&&a.indexOf(x)===i);
 // de uitslag hoort bij de wedstrijdmelding: gaat die uit, dan de uitslag ook
 const uitslag=!keuze||keuze.includes('wed')?(uitsl||(lees()||{}).uitslag||[]).filter((x,i,a)=>ids.includes(x)&&!zonder.includes(x)&&a.indexOf(x)===i):[];
 lsSet(LK,!namen.length&&keuze&&!keuze.length?null:JSON.stringify(Object.assign({teams:ids,namen,t:Date.now()},keuze?{keuze}:{},zonder.length?{zonder}:{},uitslag.length?{uitslag}:{})));
}
// de hele stand, zoals de verzender hem wil hebben
function stand(){
 const v=lees(),sp=spelLees(),akk=akkLees();
 return {soorten:keuzeVan(v).concat(vlag(NWK)?'nieuws':[],vlag(KSK)?'kans':[],vlagAan('pushbeheer')?'beheer':[],vlagAan('pushtrainer')?'trainer':[],(sugLees()||{}).aan?'sug':[],sp&&(sp.teams||[]).length?'spel':[],akk.length?'akk':[]),
  teams:namenVan(v).map(teamId),uit:(v&&v.zonder)||[],uitslag:(v&&v.uitslag)||[],akk,spel:(sp&&sp.teams)||[]};
}

// ---- doorgeven aan de verzender ----
// CHK = laatst gelukt, VUIL = er moet nog iets door (geen internet), EPK = laatst doorgegeven adres, LID = teams waar je toen bij hoorde
const CHK='vvw.pushsync',VUIL='vvw.pushvuil',EPK='vvw.pushep',LID='vvw.pushlid',WIE='vvw.pushwie';
const ingelogd=()=>vlag('vvw.account');
async function vraag(pad,o){
 for(let keer=1;;keer++){
  const s=await vvwAnoniem.sessie(),c=new AbortController(),t=setTimeout(()=>c.abort(),15000);let r,j;
  try{r=await fetch(ADRES+pad,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({toestel:s.tok},o)),signal:c.signal});j=await r.json().catch(()=>({}));}finally{clearTimeout(t);}
  if(r.ok)return j;
  if(r.status===401&&j.wie==='toestel'&&keer===1){lsSet('vvw.anoniem',null);continue;} // het anonieme account is opgeruimd: neem een nieuw
  if(r.status>=500&&keer<3){await new Promise(k=>setTimeout(k,700*keer));continue;}
  throw Object.assign(new Error('HTTP '+r.status),{status:r.status});
 }
}
let rij=Promise.resolve();
const sync=o=>{const p=rij.then(()=>syncNu(o||{}));rij=p.catch(()=>{});return p;}; // één tegelijk
async function syncNu({sug,stil}){
 let sub=null;const S=stand();
 if(S.soorten.length)sub=await abonnement();else if(kan()==='ok')try{sub=await (await swKlaar()).pushManager.getSubscription();}catch(e){}
 const in_=ingelogd(),account=in_&&window.vvwFire?await vvwFire.tok():'';
 // ingelogd, maar het bewijs is er nu niet (geen internet): niet doen alsof je bent uitgelogd
 if(in_&&!account)throw Object.assign(new Error('inlogbewijs ontbreekt'),{code:'account'});
 const r=await vraag('/toestel',Object.assign({account,sub:sub&&sub.toJSON(),sug},S));
 // weg bij een team: dan ook de wedstrijdmelding van dat team niet meer
 const was=json(LID,[]),nu=r.lid||[],weg=account?was.filter(x=>!nu.includes(x)):[],v=lees();if(account)lsSet(LID,JSON.stringify(nu));
 if(v&&weg.some(x=>S.teams.includes(x))){zetV(namenVan(v).filter(n=>!weg.includes(teamId(n))),v.keuze||null,v.zonder);if(!stil)return syncNu({stil:1});}
 if(account)for(const [c,s] of [['pushbeheer','beheer'],['pushtrainer','trainer']])if(vlagAan(c)&&!r.soorten.includes(s))lsSet('vvw.'+c,null); // geen beheerder of trainer meer
 lsSet(EPK,sub?sub.endpoint:null);lsSet(CHK,String(Date.now()));lsSet(VUIL,null);lsSet(WIE,in_?'1':'0');
 // voor sw.js: het adres kan veranderen terwijl de app dicht is
 try{const c=await caches.open('vvw-meldingen'),k=new URL('__adres',document.baseURI).href;if(sub)await c.put(k,new Response(JSON.stringify({endpoint:sub.endpoint,auth:sub.toJSON().keys.auth,sleutel:SLEUTEL,naar:ADRES+'/vervang'})));else await c.delete(k);}catch(e){}
 return r;
}
// iets aan- of uitzetten: lukt doorgeven niet, dan blijft alles zoals het was. nodig = soort die daarna echt aan moet staan
async function wijzig(f,nodig,o){
 const oud=ALLES.map(k=>[k,lsGet(k)]);
 try{
  if(nodig)await abonnement();f();const r=await sync(o);
  if(nodig&&!r.soorten.includes(nodig))throw Object.assign(new Error('niet toegestaan'),{status:r.account?403:401});
  if(!nodig)await opzeggen();return true;
 }catch(e){oud.forEach(([k,v])=>lsSet(k,v));lsSet(VUIL,'1');throw e;}
}
const mag=()=>kan()==='ok'&&Notification.permission==='granted';

// melding de dag vóór een wedstrijd aan voor deze teams; teams die al aan stonden blijven aan (bijv. een ouder met kinderen in twee teams)
async function aan(teams,uitslag){return wijzig(()=>{
 const v=lees(),had=keuzeVan(v),nieuw=teams.map(teamId);
 // stond de wedstrijdmelding nog uit, dan alleen aan voor deze teams en niet voor de teams van de andere meldingen
 const zonder=(had.includes('wed')?(v&&v.zonder)||[]:namenVan(v).map(teamId).concat(json(LID,[]))).filter(x=>!nieuw.includes(x));
 zetV(namenVan(v).concat(teams),had.filter(x=>x!=='wed').concat('wed'),zonder,((v&&v.uitslag)||[]).concat(uitslag?nieuw:[]));},'wed');}
// een team volgen (supporter.html en de ster op Home): de avond voor een wedstrijd en zodra de uitslag er is
const volg=team=>aan([team],true);
const volgtAan=team=>staatAan(team)&&((lees()||{}).uitslag||[]).includes(teamId(team));
// uit(team): de wedstrijdmelding van alleen dat team uit; uit(): de wedstrijdmelding van alle teams uit. Andere meldingen blijven aan.
async function uit(team){return wijzig(()=>{
 const v=lees();if(!v)return;const k=keuzeVan(v),anders=k.filter(x=>x!=='wed'),ids=namenVan(v).map(teamId),zonder=team?(v.zonder||[]).concat(teamId(team)):ids;
 zetV(namenVan(v),ids.every(x=>zonder.includes(x))?anders:k,zonder);});}
const nieuwsAan=()=>vlag(NWK)&&mag();
const zetNieuws=aanZet=>wijzig(()=>lsSet(NWK,aanZet?'1':null),aanZet?'nieuws':'');
// teams die alleen voor een andere melding meegaan, krijgen niet ongevraagd de wedstrijdmelding
function erbij(teams,keuze){const v=lees(),er=namenVan(v),L=(teams||[]).filter(n=>!er.some(x=>teamId(x)===teamId(n)));zetV(er.concat(L),keuze(keuzeVan(v)),((v&&v.zonder)||[]).concat(L.map(teamId)));}
// de kans van je team (kans.js)
const kansAan=()=>vlag(KSK)&&mag();
const zetKans=(aanZet,teams)=>wijzig(()=>{lsSet(KSK,aanZet?'1':null);if(aanZet)erbij(teams,k=>k);},aanZet?'kans':'');
// de teams (namen) met de wedstrijdmelding aan
const wedTeams=()=>{const v=lees();return v&&mag()&&keuzeVan(v).includes('wed')?namenVan(v).filter(n=>!(v.zonder||[]).includes(teamId(n))):[];};
const staatAan=team=>wedTeams().some(n=>teamId(n)===teamId(team));
// berichten van je team (prik, rij, opk, cmp, wvo, duel): voor alle teams waar je bij hoort
const soortAan=s=>{const v=lees();return !!(v&&v.keuze&&v.keuze.includes(s))&&mag();};
const zetSoort=(soort,aanZet,teams)=>wijzig(()=>erbij(aanZet?teams:[],k=>k.filter(x=>x!==soort).concat(aanZet?[soort]:[])),aanZet?soort:'');

// van team veranderd (spelers.js verhuisd): de meldingen van de oude teams gaan uit en, als ze aan stonden, aan voor de nieuwe
async function wissel(weg,bij){
 const W=weg.map(teamId),v=lees(),sp=spelLees();
 if(v&&namenVan(v).some(n=>W.includes(teamId(n)))){
  const Z=v.zonder||[],oud=namenVan(v).filter(n=>W.includes(teamId(n))),wedUit=oud.every(n=>Z.includes(teamId(n)));
  zetV(namenVan(v).filter(n=>!W.includes(teamId(n))).concat(bij),v.keuze||null,Z.concat(wedUit?bij.map(teamId):[]));}
 if(sp&&(sp.teams||[]).some(x=>W.includes(x)))spelZet(sp.teams.filter(x=>!W.includes(x)).concat(bij.map(teamId)));
 lsSet(VUIL,'1');return bijhouden();
}

// melding zodra de trainer of beheerder akkoord geeft; L = [{team,rol}]
const akkoordStaatAan=x=>akkLees().includes(akkId(x))&&mag();
async function akkoordAan(L){
 if(!ingelogd())throw Object.assign(new Error('niet ingelogd'),{status:401});
 return wijzig(()=>akkZet(akkLees().concat(L.map(akkId)).filter((x,i,b)=>b.indexOf(x)===i).slice(-8)),'akk');
}
// beoordeeld of ingetrokken: niet meer nodig
async function akkoordWeg(L){
 const oud=akkLees(),weg=L.map(akkId),a=oud.filter(x=>!weg.includes(x));if(a.length===oud.length)return false;
 akkZet(a);lsSet(VUIL,'1');return bijhouden();
}

// ---- beheerder en trainer: de verzender controleert of je dat (nog) bent ----
const apparaatStaatAan=c=>vlagAan(c)&&mag();
const apparaatAan=c=>ingelogd()?wijzig(()=>lsSet('vvw.'+c,'1'),c.slice(4)):Promise.reject(Object.assign(new Error('niet ingelogd'),{status:401}));
const apparaatUit=c=>wijzig(()=>lsSet('vvw.'+c,null));

// ---- bijhouden: elke dag, en meteen als het adres, het account of een keuze is veranderd ----
// Een browser mag een abonnement op elk moment vervangen, en een vervallen abonnement ruimt de verzender op. Zonder dit
// blijft de schakelaar op aan staan terwijl er nooit meer iets aankomt.
async function bijhouden(altijd){
 if(!navigator.onLine||!window.vvwAnoniem)return false;const iets=stand().soorten.length;
 if(!iets){if(!vlag(VUIL)||!lsGet(CHK))return false;}else if(!mag())return false;
 if(!altijd&&!vlag(VUIL)&&lsGet(WIE)===(ingelogd()?'1':'0')&&Date.now()-(+lsGet(CHK)||0)<864e5){
  const sub=await (await swKlaar()).pushManager.getSubscription();if(!iets||(sub&&sub.endpoint===lsGet(EPK)))return false;}
 try{await sync();await opzeggen();return true;}catch(e){lsSet(VUIL,'1');return false;}
}
let straksT=0;const straks=(ms,altijd)=>{clearTimeout(straksT);straksT=setTimeout(()=>{bijhouden(altijd).catch(()=>{});},ms);};
straks(2500);window.addEventListener('online',()=>straks(1500));document.addEventListener('visibilitychange',()=>{if(!document.hidden)straks(1500);});
// na inloggen, uitloggen of een andere rol (account.js)
const bijwerk=()=>{if(stand().soorten.length)lsSet(VUIL,'1');straks(1200);};

// ---- hoe staat het ervoor, en de testmelding (Meer > Meldingen) ----
async function status(){
 const u={kan:kan(),mag:mag(),iets:stand().soorten.length>0,adres:false,laatst:+lsGet(CHK)||0,verzender:null};
 try{if(u.mag){const sub=await (await swKlaar()).pushManager.getSubscription();u.adres=!!sub;if(sub)u.verzender=await vraag('/status',{ep:sub.endpoint});}}catch(e){u.fout=navigator.onLine?'verzender':'internet';}
 return u;
}
// stuurt een echte melding langs dezelfde weg als alle andere; herstelt eerst wat er mis is. true = aangenomen door Google, Apple of Mozilla
async function test(){
 if(!stand().soorten.length)throw Object.assign(new Error('alles staat uit'),{code:'uit'});
 for(let keer=1;;keer++){
  await sync();const sub=await abonnement(),r=await vraag('/test',{ep:sub.endpoint});if(r.status>=200&&r.status<300)return true;
  if(keer>1||(r.status!==404&&r.status!==410))throw Object.assign(new Error('push '+r.status),{code:'dienst'});
  await sub.unsubscribe(); // het adres bestaat niet meer: één keer een nieuw proberen
 }
}

// ---- melding aan de inzender van een suggestie: de verzender onthoudt welke suggesties nog lopen ----
const sugStaatAan=()=>!!(sugLees()||{}).aan&&mag();
const sugAan=id=>wijzig(()=>{const v=sugLees()||{};lsSet(SK,JSON.stringify({aan:1,ids:(v.ids||[]).concat(id||[]).filter((x,i,a)=>a.indexOf(x)===i).slice(-10)}));},'sug',{sug:id});
// stil bijwerken (al toestemming gegeven): nieuwe suggestie erbij zonder vragen
async function sugErbij(id){if(!sugStaatAan())return false;try{return await sugAan(id);}catch(e){return false;}}
const sugUit=()=>wijzig(()=>lsSet(SK,null));

// ---- melding bij een nieuw teamrecord van het minispel (spel.js) ----
const spelZet=ids=>{ids=ids.filter((x,i,a)=>x&&a.indexOf(x)===i).slice(-5);lsSet(PK,ids.length?JSON.stringify({teams:ids}):null);};
const spelStaatAan=team=>((spelLees()||{}).teams||[]).includes(teamId(team))&&mag();
const spelAan=team=>wijzig(()=>spelZet(((spelLees()||{}).teams||[]).concat(teamId(team))),'spel');
const spelUit=team=>wijzig(()=>spelZet(((spelLees()||{}).teams||[]).filter(x=>x!==teamId(team))));

// ---- ontvangen meldingen en de teller op het app-icoon ----
// sw.js bewaart elke melding die binnenkomt op dit apparaat (opslag vvw-meldingen) en zet het aantal ongelezen op het icoon.
// Gelezen: na een tik op de melding, of als je de lijst bij Meer bekijkt. Op Android zet het toestel zelf een stip of
// getal op het icoon zolang de melding er nog staat; daarom sluit sw.js bij "gelezen" ook de open meldingen.
const IN='vvw-meldingen';let inbox=[];
const ongelezen=()=>inbox.filter(x=>!x.g).length;
async function laadInbox(){
 try{const r=await (await caches.open(IN)).match(new URL('__meldingen',document.baseURI).href);const L=r?await r.json():[];inbox=Array.isArray(L)?L:[];}catch(e){inbox=[];}
 try{window.dispatchEvent(new Event('vvwmeldingen'));}catch(e){}
 return inbox;
}
async function naarSw(type){try{const reg=await swKlaar();if(reg.active)reg.active.postMessage({type});}catch(e){}}
const gelezen=()=>ongelezen()?naarSw('vvw-meldingen-gelezen'):Promise.resolve();
const wisInbox=()=>naarSw('vvw-meldingen-wis');
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='vvw-melding')laadInbox();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)laadInbox();});
laadInbox();
window.vvwPush={kan,aan,uit,volg,volgtAan,staatAan,wedTeams,soortAan,zetSoort,nieuwsAan,zetNieuws,kansAan,zetKans,akkoordAan,akkoordWeg,akkoordStaatAan,wissel,ios,losseApp,abonnement,apparaatAan,apparaatUit,apparaatStaatAan,mag,bijhouden,bijwerk,status,test,adres:ADRES,sugAan,sugErbij,sugUit,sugStaatAan,spelAan,spelUit,spelStaatAan,
 inbox:()=>inbox,ongelezen,gelezen,wisInbox};
})();
