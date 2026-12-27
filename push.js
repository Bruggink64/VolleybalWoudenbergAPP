// push.js – melding op de telefoon de dag vóór een wedstrijd (december 2026).
// Werkt met gewone webpush (gratis, geen eigen server): de browser maakt een abonnement aan met onze openbare sleutel,
// dat bewaren we in Firestore (pushabo/<uid van dit apparaat>, met de team-id's). Elke avond kijkt een
// GitHub-taak (tools/push-wedstrijd.mjs) welke teams morgen spelen en stuurt alleen die apparaten een melding.
// Er gaat geen naam of e-mail mee: het apparaat gebruikt het anonieme account van anoniem.js.
// iPhone/iPad: alleen als de app op het beginscherm staat (iOS 16.4 of nieuwer). Android en pc: in de browser.
(function(){
'use strict';
const SLEUTEL='BE8cDM-_8_U_7GdVPNiNZHdyRiXRxMQN7eDxSiXLHmJK-sYoIwpMJvRqJ2OP8N2CgUrAJfQk5hRcMBvddPmhps0'; // openbare VAPID-sleutel; leeg = meldingen nog niet ingesteld (dan geen schakelaar)
const KEY='AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY',ROOT='projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const LK='vvw.push';
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const lees=()=>{try{return JSON.parse(localStorage.getItem(LK)||'null');}catch(e){return null;}};
const bewaar=v=>{try{if(v)localStorage.setItem(LK,JSON.stringify(v));else localStorage.removeItem(LK);}catch(e){}};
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
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(SLEUTEL)});
 return sub;
}
// Pas opzeggen als geen enkele soort melding het abonnement nog gebruikt. (Tot 1.69 zette bijvoorbeeld "Zet uit" bij Beheer
// ongemerkt ook de wedstrijdmelding uit, terwijl die schakelaar op aan bleef staan.)
async function opzeggen(){
 if(lees()||(sugLees()||{}).aan||spelLees()||APP.some(vlagAan))return;
 try{const reg=await swKlaar();const sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}catch(e){}
}
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0));};
async function fs(method,s,body,coll){
 const r=await fetch('https://firestore.googleapis.com/v1/'+ROOT+'/'+(coll||'pushabo')+'/'+s.uid+'?key='+KEY,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+s.tok},body:body?JSON.stringify(body):undefined});
 if(method==='GET'&&r.status===404)return null;
 if(!r.ok&&!(method==='DELETE'&&r.status===404)){const e=new Error('HTTP '+r.status);e.status=r.status;throw e;}
 return method==='DELETE'?null:r.json();
}
// keuze (1.54): welke meldingen dit apparaat wil: wed (wedstrijd morgen), prik (teamberichten), rij (rij- en wasbeurt).
// Zonder keuze (zoals vóór 1.54) alleen wed; dan gaat het veld ook niet mee, zodat het met de oude regels blijft werken.
const alleenWed=k=>!k||(k.length===1&&k[0]==='wed');
// zonder: team-id's waarvoor de wedstrijdmelding uit staat terwijl andere meldingen voor dat team aan staan.
// Die gaan als '<team-id>~' mee in teams; de taken lezen dat met teamsVan (tools/push-hulp.mjs).
const uniek=a=>a.filter((n,i)=>teamId(n)&&a.findIndex(x=>teamId(x)===teamId(n))===i);
// Wachten op akkoord (akkoord.js): '<team-id>?' in teams = melden zodra mijn aanmelding als speler of ouder is beoordeeld,
// '<team-id>?t' = zodra ik trainer van dat team ben. Dat mag ook met een lege keuze: dan komt alleen die ene melding.
// Berichten van het team krijgt dit apparaat dan nog niet; dat kan pas na het akkoord.
const AKK='vvw.pushakk';
const akkLees=()=>{try{const a=JSON.parse(localStorage.getItem(AKK)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
const akkZet=a=>{try{if(a.length)localStorage.setItem(AKK,JSON.stringify(a));else localStorage.removeItem(AKK);}catch(e){}};
// Extra meldingen als '!<naam>' in teams: '!nieuws' = clubnieuws op maandag (tools/push-nieuws.mjs), '!kans' = de kans van je team verandert
// (tools/push-kans.mjs). Zo is er geen andere Firestore-regel nodig; teamsVan (push-hulp.mjs) slaat ze over.
const NWK='vvw.pushnieuws',NWS='!nieuws',KSK='vvw.pushkans',KNS='!kans',vlag=k=>{try{return localStorage.getItem(k)==='1';}catch(e){return false;}};
const nwLees=()=>vlag(NWK),extras=()=>[[NWK,NWS],[KSK,KNS]].filter(([k])=>vlag(k)).map(x=>x[1]);
const MAX=8; // plekken in teams: hooguit vijf teams, de rest is voor akkoord en de extra meldingen
const akkId=x=>teamId(x.team)+(x.rol==='trainer'?'?t':'?');
async function accUid(){try{const u=window.vvwFire&&vvwFire.user?await vvwFire.user():null;return u&&/^[A-Za-z0-9]{1,128}$/.test(u.uid||'')?u.uid:'';}catch(e){return '';}}
async function schrijf(teams,keuze,zonder,akk){
 if(!window.vvwAnoniem||!vvwAnoniem.sessie)throw new Error('anoniem.js ontbreekt');
 const sub=await abonnement();
 teams=uniek(teams).slice(-5);
 const ids=teams.map(teamId),s=await vvwAnoniem.sessie();
 akk=(akk||akkLees()).slice(0,MAX-ids.length); // zoveel staan de regels toe
 akk=akk.concat(extras().slice(0,MAX-ids.length-akk.length));
 zonder=(zonder||[]).filter(x=>ids.includes(x));
 const fields={sub:{stringValue:JSON.stringify(sub.toJSON())},teams:{arrayValue:{values:ids.map(x=>({stringValue:x+(zonder.includes(x)?'~':'')})).concat(akk.map(x=>({stringValue:x})))}},tijd:{timestampValue:new Date().toISOString()}};
 if(!alleenWed(keuze))fields.keuze={arrayValue:{values:keuze.map(x=>({stringValue:x}))}};
 // opkomstmelding (opk): de taak slaat een apparaat over als de speler die training al heeft ingevuld; daarvoor hoort bij het apparaat de account-uid (acc)
 // Ook nodig voor een compliment (cmp), een duel (duel) en voor de melding bij akkoord: zo vindt de taak je eigen aanmelding
 if(akk.some(x=>x[0]!=='!')||(fields.keuze&&(['opk','cmp','duel'].some(x=>keuze.includes(x))))){const u=await accUid();if(u)fields.acc={stringValue:u};}
 try{await fs('PATCH',s,{fields});}catch(e){if(e.status===403&&fields.keuze)e.code='regels';throw e;}
 bewaar(Object.assign({teams:ids,namen:teams,t:Date.now()},keuze?{keuze}:{},zonder.length?{zonder}:{}));return true;
}
const namenVan=v=>(v&&(v.namen||v.teams))||[];
const keuzeVan=v=>v?(v.keuze||['wed']):[];
const mag=()=>kan()==='ok'&&Notification.permission==='granted';
// melding de dag vóór een wedstrijd aan voor deze teams; teams die al aan stonden blijven aan (bijv. een ouder met kinderen in twee teams)
async function aan(teams){
 const v=lees(),had=keuzeVan(v),nieuw=teams.map(teamId);
 // stond de wedstrijdmelding nog uit, dan alleen aan voor deze teams en niet voor de teams van de andere meldingen
 const zonder=(had.includes('wed')?(v&&v.zonder)||[]:namenVan(v).map(teamId)).filter(x=>!nieuw.includes(x));
 return schrijf(namenVan(v).concat(teams),had.filter(x=>x!=='wed').concat('wed'),zonder);
}
// uit(team): de wedstrijdmelding van alleen dat team uit; uit(): de wedstrijdmelding van alle teams uit.
// Andere meldingen (teamberichten, rij- en wasbeurt, opkomst) blijven aan.
async function uit(team){
 const v=lees();if(!v)return alles();
 const anders=keuzeVan(v).filter(x=>x!=='wed'),id=team?teamId(team):'';
 if(!anders.length&&!vlag(KSK)){const rest=id?namenVan(v).filter(n=>teamId(n)!==id):[];return rest.length?schrijf(rest,null):alles();}
 const ids=namenVan(v).map(teamId),zonder=id?uniek((v.zonder||[]).concat(id)):ids;
 return ids.every(x=>zonder.includes(x))?schrijf(namenVan(v),anders):schrijf(namenVan(v),keuzeVan(v),zonder);
}
// alle meldingen van pushabo uit. Lukt wissen niet (geen internet), dan een fout: anders staat de schakelaar uit en komen de meldingen nog
async function alles(){
 if(akkLees().length||extras().length)return schrijf(vlag(KSK)?namenVan(lees()):[],[]); // nog wel de melding bij akkoord, het clubnieuws en de kans van je team
 const s=await vvwAnoniem.sessie();await fs('DELETE',s);
 bewaar(null);await opzeggen();return true;
}
const nieuwsAan=()=>nwLees()&&mag();
async function zetExtra(sleutel,aanZet,teams){
 const v=lees(),was=vlag(sleutel);if(aanZet)lsSet(sleutel,'1');else lsWeg(sleutel);
 try{
  if(!aanZet&&!keuzeVan(v).length)return await alles();
  const er=namenVan(v),erbij=(teams||[]).filter(n=>!er.some(x=>teamId(x)===teamId(n))),namen=er.concat(erbij);
  if(aanZet&&namen.length+akkLees().length+extras().length>MAX)throw Object.assign(new Error('te veel teams'),{code:'vol'});
  // teams die alleen voor deze melding meegaan, krijgen niet ongevraagd de wedstrijdmelding
  return await schrijf(namen,v?v.keuze||null:[],((v&&v.zonder)||[]).concat(erbij.map(teamId)));
 }catch(e){if(was)lsSet(sleutel,'1');else lsWeg(sleutel);throw e;}
}
const zetNieuws=aanZet=>zetExtra(NWK,aanZet);
// de kans van je team (kans.js): daarvoor moet de taak weten welke teams bij dit apparaat horen
const kansAan=()=>vlag(KSK)&&mag();
const zetKans=(aanZet,teams)=>zetExtra(KSK,aanZet,teams);
// de teams (namen) met de wedstrijdmelding aan
const wedTeams=()=>{const v=lees();return v&&mag()&&keuzeVan(v).includes('wed')?namenVan(v).filter(n=>!(v.zonder||[]).includes(teamId(n))):[];};
const staatAan=team=>wedTeams().some(n=>teamId(n)===teamId(team));
// teamberichten (prik), rij- en wasbeurt (rij) en opkomst (opk): voor alle teams van dit apparaat (teams = de teams waarvoor het moet)
const soortAan=s=>{const v=lees();return !!(v&&v.keuze&&v.keuze.includes(s))&&mag();};
async function zetSoort(soort,aanZet,teams){
 const v=lees(),k=keuzeVan(v).filter(x=>x!==soort).concat(aanZet?[soort]:[]);
 if(!k.length)return alles();
 let namen=namenVan(v),zonder=(v&&v.zonder)||[];
 if(aanZet){const erbij=(teams||[]).filter(n=>!namen.some(x=>teamId(x)===teamId(n)));
  if(k.includes('wed'))zonder=zonder.concat(erbij.map(teamId)); // teams die erbij komen krijgen niet ongevraagd de wedstrijdmelding
  namen=namen.concat(erbij);}
 if(alleenWed(k)){namen=namen.filter(n=>!zonder.includes(teamId(n)));zonder=[];if(!namen.length)return alles();}
 return schrijf(namen,k,zonder);
}

// van team veranderd (spelers.js verhuisd): de meldingen van de oude teams gaan uit en, als ze aan stonden, aan voor de nieuwe
async function wissel(weg,erbij){
 const W=weg.map(teamId),v=lees(),sp=spelLees();
 if(v&&mag()&&namenVan(v).some(n=>W.includes(teamId(n)))){
  const Z=v.zonder||[],oud=namenVan(v).filter(n=>W.includes(teamId(n))),wedUit=oud.every(n=>Z.includes(teamId(n)));
  const namen=namenVan(v).filter(n=>!W.includes(teamId(n))).concat(erbij);
  if(namen.length)await schrijf(namen,v.keuze||null,Z.concat(wedUit?erbij.map(teamId):[]));else await alles();}
 if(sp&&(sp.teams||[]).some(x=>W.includes(x)))await spelSchrijf(sp.teams.filter(x=>!W.includes(x)).concat(erbij.map(teamId)).slice(-5));
}

// melding zodra de trainer of beheerder akkoord geeft; L = [{team,rol}]
const akkoordStaatAan=x=>akkLees().includes(akkId(x))&&mag();
async function akkoordAan(L){
 const v=lees(),a=akkLees().concat(L.map(akkId)).filter((x,i,b)=>b.indexOf(x)===i);
 if(!await accUid())throw Object.assign(new Error('niet ingelogd'),{status:401});
 if(namenVan(v).length+a.length>MAX)throw new Error('te veel teams');
 await schrijf(namenVan(v),v?v.keuze||null:[],v&&v.zonder,a);akkZet(a);return true;
}
// beoordeeld of ingetrokken: niet meer nodig
async function akkoordWeg(L){
 const oud=akkLees(),weg=L.map(akkId),a=oud.filter(x=>!weg.includes(x));if(a.length===oud.length)return false;
 akkZet(a);const v=lees();if(!v)return true;
 return keuzeVan(v).length||a.length||extras().length?schrijf(namenVan(v),v.keuze||null,v.zonder):alles();
}

// ---- beheerder (pushbeheer/<uid>) en trainer (pushtrainer/<uid>): per account één document, met alle apparaten van dat account ----
// sub is een JSON-lijst van abonnementen met t = laatst gezien. (Tot 1.69 stond er één abonnement: zette je het op je pc aan, dan
// kreeg je telefoon niets meer.) De regels staan 2000 tekens toe; past het niet, dan valt het oudste apparaat af.
const APP=['pushbeheer','pushtrainer'];
const vlagAan=c=>{try{return localStorage.getItem('vvw.'+c)==='1';}catch(e){return false;}};
const apparaatStaatAan=c=>vlagAan(c)&&mag();
const EPK='vvw.pushep'; // laatst bewaarde adres van dit apparaat, om het oude te herkennen als de browser het vervangt
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},lsWeg=k=>{try{localStorage.removeItem(k);}catch(e){}};
async function apparaten(c){
 const F=window.vvwFire,u=F&&await F.user();if(!u)throw Object.assign(new Error('niet ingelogd'),{status:401});
 const d=await F.lees(c,u.uid);let L=[];
 try{const x=JSON.parse(d.fields.sub.stringValue);L=(Array.isArray(x)?x:[x]).filter(y=>y&&y.endpoint);}catch(e){}
 return {F,u,L};
}
async function apparaatBewaar({F,u,c,L}){
 while(L.length>1&&JSON.stringify(L).length>2000)L.shift();
 return F.schrijf(c,u.uid,{sub:{stringValue:JSON.stringify(L)},tijd:{timestampValue:new Date().toISOString()}});
}
async function apparaatAan(c){
 const sub=(await abonnement()).toJSON(),{F,u,L}=await apparaten(c),nu=Date.now(),oud=lsGet(EPK);
 const rest=L.filter(x=>x.endpoint!==sub.endpoint&&x.endpoint!==oud&&!(x.t<nu-60*864e5)).map(x=>({endpoint:x.endpoint,keys:x.keys,t:x.t||nu}));
 await apparaatBewaar({F,u,c,L:rest.concat({endpoint:sub.endpoint,keys:sub.keys,t:nu})});
 lsSet('vvw.'+c,'1');return true;
}
async function apparaatUit(c){
 const {F,u,L}=await apparaten(c);let ep=lsGet(EPK);
 try{const sub=await (await swKlaar()).pushManager.getSubscription();if(sub)ep=sub.endpoint;}catch(e){}
 const rest=L.filter(x=>x.endpoint!==ep&&x.endpoint!==lsGet(EPK));
 if(rest.length)await apparaatBewaar({F,u,c,L:rest});else await F.wis(c,u.uid);
 lsWeg('vvw.'+c);await opzeggen();return true;
}

// ---- bijhouden: één keer per dag, en meteen als de browser het abonnement heeft vervangen, alles opnieuw bewaren ----
// Een browser mag een abonnement op elk moment vervangen en de taak ruimt verlopen abonnementen op. Zonder dit
// blijft de schakelaar op aan staan terwijl er nooit meer iets aankomt.
const CHK='vvw.pushcheck';
async function bijhouden(){
 const v=lees(),sp=spelLees(),sg=sugLees(),app=APP.filter(vlagAan);
 if(!(v||sp||(sg&&sg.aan)||app.length)||!mag()||!navigator.onLine)return false;
 const sub=await abonnement(),anders=sub.endpoint!==lsGet(EPK);
 if(!anders&&Date.now()-(+lsGet(CHK)||0)<864e5)return false;
 let goed=true;const doe=async f=>{try{await f();}catch(e){goed=false;}};
 if(v)await doe(()=>schrijf(namenVan(v),v.keuze||null,v.zonder));
 if(sp&&(sp.teams||[]).length)await doe(()=>spelSchrijf(sp.teams));
 if(sg&&sg.aan)await doe(()=>sugAan());
 for(const c of app)await doe(()=>apparaatAan(c));
 if(goed){lsSet(EPK,sub.endpoint);lsSet(CHK,String(Date.now()));}
 return goed;
}
setTimeout(()=>{bijhouden().catch(()=>{});},8000);

// ---- melding aan de inzender van een suggestie (pushsug/<uid>: sub, ids van suggesties, tijd) ----
// Geen naam of account nodig: het anonieme account van dit apparaat (anoniem.js). De GitHub-taak tools/push-beheer.mjs
// stuurt één melding zodra de suggestie live staat en haalt dan het id weg.
const SK='vvw.pushsug';
const sugLees=()=>{try{return JSON.parse(localStorage.getItem(SK)||'null');}catch(e){return null;}};
const sugStaatAan=()=>{const v=sugLees();return !!(v&&v.aan)&&mag();};
// Welke suggesties nog lopen weet de database: de taak haalt een id weg na de melding. De lijst van het apparaat zelf niet
// terugschrijven, anders komt "staat live" bij een volgende suggestie nog een keer.
async function sugAan(id){
 const sub=await abonnement(),s=await vvwAnoniem.sessie(),d=await fs('GET',s,null,'pushsug');
 const loopt=((d&&d.fields&&d.fields.ids&&d.fields.ids.arrayValue&&d.fields.ids.arrayValue.values)||[]).map(x=>x.stringValue);
 const ids=loopt.concat(id?[id]:[]).filter((x,i,a)=>x&&a.indexOf(x)===i).slice(-10);
 if(ids.length)await fs('PATCH',s,{fields:{sub:{stringValue:JSON.stringify(sub.toJSON())},ids:{arrayValue:{values:ids.map(x=>({stringValue:x}))}},tijd:{timestampValue:new Date().toISOString()}}},'pushsug');
 localStorage.setItem(SK,JSON.stringify({aan:1,ids}));return true;
}
// stil bijwerken (al toestemming gegeven): nieuwe suggestie erbij zonder vragen
async function sugErbij(id){if(!sugStaatAan())return false;try{return await sugAan(id);}catch(e){return false;}}
async function sugUit(){try{const s=await vvwAnoniem.sessie();await fs('DELETE',s,null,'pushsug');}catch(e){}lsWeg(SK);await opzeggen();return true;}

// ---- melding bij een nieuw teamrecord van het minispel (pushspel/<uid>: sub, team-id's, tijd), spel.js en tools/spel-teams.mjs ----
const PK='vvw.pushspel';
const spelLees=()=>{try{return JSON.parse(localStorage.getItem(PK)||'null');}catch(e){return null;}};
const spelStaatAan=team=>{const v=spelLees();return !!(v&&(v.teams||[]).includes(teamId(team)))&&mag();};
async function spelSchrijf(ids){
 const s=await vvwAnoniem.sessie();
 if(!ids.length){await fs('DELETE',s,null,'pushspel');localStorage.removeItem(PK);await opzeggen();return true;}
 const sub=await abonnement();
 await fs('PATCH',s,{fields:{sub:{stringValue:JSON.stringify(sub.toJSON())},teams:{arrayValue:{values:ids.map(x=>({stringValue:x}))}},tijd:{timestampValue:new Date().toISOString()}}},'pushspel');
 localStorage.setItem(PK,JSON.stringify({teams:ids}));return true;
}
async function spelAan(team){const v=spelLees()||{},id=teamId(team);return spelSchrijf((v.teams||[]).concat(id).filter((x,i,a)=>x&&a.indexOf(x)===i).slice(-5));}
async function spelUit(team){const v=spelLees()||{},id=teamId(team);return spelSchrijf((v.teams||[]).filter(x=>x!==id));}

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
window.vvwPush={kan,aan,uit,staatAan,wedTeams,soortAan,zetSoort,nieuwsAan,zetNieuws,kansAan,zetKans,akkoordAan,akkoordWeg,akkoordStaatAan,wissel,ios,losseApp,abonnement,apparaatAan,apparaatUit,apparaatStaatAan,bijhouden,sugAan,sugErbij,sugUit,sugStaatAan,spelAan,spelUit,spelStaatAan,
 inbox:()=>inbox,ongelezen,gelezen,wisInbox};
})();
