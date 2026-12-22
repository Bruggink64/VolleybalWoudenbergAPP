// push.js – melding op de telefoon de dag vóór een wedstrijd (december 2026).
// Werkt met gewone webpush (gratis, geen eigen server): de browser maakt een abonnement aan met onze openbare sleutel,
// dat bewaren we in Firestore (pushabo/<uid van dit apparaat>, met de team-id's). Elke avond om 18:00 kijkt een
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
// (nieuw, december 2026) abonnement van dit apparaat, gebruikt voor de beheerder en voor de inzender van een suggestie
async function abonnement(){
 const k=kan();if(k!=='ok'){const e=new Error(k);e.code=k;throw e;}
 const p=await Notification.requestPermission();if(p!=='granted'){const e=new Error('geweigerd');e.code='geblokkeerd';throw e;}
 const reg=await navigator.serviceWorker.ready;
 let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(SLEUTEL)});
 return sub;
}
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0));};
async function fs(method,s,body,coll){
 const r=await fetch('https://firestore.googleapis.com/v1/'+ROOT+'/'+(coll||'pushabo')+'/'+s.uid+'?key='+KEY,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+s.tok},body:body?JSON.stringify(body):undefined});
 if(!r.ok&&!(method==='DELETE'&&r.status===404)){const e=new Error('HTTP '+r.status);e.status=r.status;throw e;}
}
// keuze (1.54): welke meldingen dit apparaat wil: wed (wedstrijd morgen), prik (teamberichten), rij (rij- en wasbeurt).
// Zonder keuze (zoals vóór 1.54) alleen wed; dan gaat het veld ook niet mee, zodat het met de oude regels blijft werken.
const alleenWed=k=>!k||(k.length===1&&k[0]==='wed');
async function schrijf(teams,keuze){
 const k=kan();if(k!=='ok'){const e=new Error(k);e.code=k;throw e;}
 if(!window.vvwAnoniem||!vvwAnoniem.sessie)throw new Error('anoniem.js ontbreekt');
 const p=await Notification.requestPermission();if(p!=='granted'){const e=new Error('geweigerd');e.code='geblokkeerd';throw e;}
 const reg=await navigator.serviceWorker.ready;
 let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(SLEUTEL)});
 teams=teams.filter((n,i,a)=>teamId(n)&&a.findIndex(x=>teamId(x)===teamId(n))===i).slice(-5);
 const ids=teams.map(teamId),s=await vvwAnoniem.sessie();
 const fields={sub:{stringValue:JSON.stringify(sub.toJSON())},teams:{arrayValue:{values:ids.map(x=>({stringValue:x}))}},tijd:{timestampValue:new Date().toISOString()}};
 if(!alleenWed(keuze))fields.keuze={arrayValue:{values:keuze.map(x=>({stringValue:x}))}};
 // opkomstmelding (opk): de taak slaat een apparaat over als de speler die training al heeft ingevuld; daarvoor hoort bij het apparaat de account-uid (acc)
 if(fields.keuze&&keuze.includes('opk')){try{const u=window.vvwFire&&vvwFire.user?await vvwFire.user():null;if(u&&/^[A-Za-z0-9]{1,128}$/.test(u.uid||''))fields.acc={stringValue:u.uid};}catch(e){}}
 try{await fs('PATCH',s,{fields});}catch(e){if(e.status===403&&fields.keuze)e.code='regels';throw e;}
 bewaar(Object.assign({teams:ids,namen:teams.slice(0,5),t:Date.now()},keuze?{keuze}:{}));return true;
}
// melding de dag vóór een wedstrijd aan voor deze teams; teams die al aan stonden blijven aan (bijv. een ouder met kinderen in twee teams)
async function aan(teams){
 const v=lees()||{},k=v.keuze?v.keuze.filter(x=>x!=='wed').concat('wed'):null;
 return schrijf((v.namen||v.teams||[]).concat(teams),k);
}
// uit(team): alleen dat team uit (de andere blijven aan); uit() of het laatste team: alles uit
async function uit(team){
 const v=lees();if(team&&v&&v.teams){const rest=(v.namen||v.teams).filter(n=>teamId(n)!==teamId(team));
  if(rest.length){try{await schrijf(rest,v.keuze?v.keuze.filter(x=>x!=='wed').length?v.keuze:null:null);}catch(e){bewaar(v);throw e;}return true;}}
 try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}catch(e){}
 try{const s=await vvwAnoniem.sessie();await fs('DELETE',s);}catch(e){}
 bewaar(null);return true;
}
// staat aan voor dit team?
const staatAan=team=>{const v=lees();return !!(v&&v.teams&&v.teams.includes(teamId(team))&&(!v.keuze||v.keuze.includes('wed')));};
// teamberichten (prik) en rij- en wasbeurt (rij), 1.54: voor alle teams van dit apparaat (teams = de teams waarvoor het moet)
const soortAan=s=>{const v=lees();return !!(v&&v.keuze&&v.keuze.includes(s))&&kan()==='ok'&&Notification.permission==='granted';};
async function zetSoort(soort,aanZet,teams){
 const v=lees(),oud=v?(v.keuze||['wed']):[];
 const k=oud.filter(x=>x!==soort).concat(aanZet?[soort]:[]);
 if(!k.length)return uit();
 return schrijf(((v&&(v.namen||v.teams))||[]).concat(aanZet?(teams||[]):[]),k);
}
// eens per week het abonnement opnieuw bewaren (de browser kan het vervangen), alleen als meldingen nog mogen
setTimeout(async()=>{const v=lees();if(!v||Date.now()-(v.t||0)<7*864e5||kan()!=='ok'||Notification.permission!=='granted')return;try{await schrijf(v.namen||v.teams,v.keuze||null);}catch(e){}},8000);

// ---- melding aan de inzender van een suggestie (pushsug/<uid>: sub, ids van suggesties, tijd) ----
// Geen naam of account nodig: het anonieme account van dit apparaat (anoniem.js). De GitHub-taak tools/push-beheer.mjs
// stuurt één melding zodra de suggestie live staat en haalt dan het id weg.
const SK='vvw.pushsug';
const sugLees=()=>{try{return JSON.parse(localStorage.getItem(SK)||'null');}catch(e){return null;}};
const sugStaatAan=()=>{const v=sugLees();return !!(v&&v.aan)&&kan()==='ok'&&Notification.permission==='granted';};
async function sugAan(id){
 const sub=await abonnement(),s=await vvwAnoniem.sessie(),v=sugLees()||{};
 const ids=(v.ids||[]).concat(id?[id]:[]).filter((x,i,a)=>x&&a.indexOf(x)===i).slice(-10);
 await fs('PATCH',s,{fields:{sub:{stringValue:JSON.stringify(sub.toJSON())},ids:{arrayValue:{values:ids.map(x=>({stringValue:x}))}},tijd:{timestampValue:new Date().toISOString()}}},'pushsug');
 localStorage.setItem(SK,JSON.stringify({aan:1,ids}));return true;
}
// stil bijwerken (al toestemming gegeven): nieuwe suggestie erbij zonder vragen
async function sugErbij(id){if(!sugStaatAan())return false;try{return await sugAan(id);}catch(e){return false;}}
async function sugUit(){try{const s=await vvwAnoniem.sessie();await fs('DELETE',s,null,'pushsug');}catch(e){}try{localStorage.removeItem(SK);}catch(e){}return true;}

// ---- melding bij een nieuw teamrecord van het minispel (pushspel/<uid>: sub, team-id's, tijd), spel.js en tools/spel-teams.mjs ----
const PK='vvw.pushspel';
const spelLees=()=>{try{return JSON.parse(localStorage.getItem(PK)||'null');}catch(e){return null;}};
const spelStaatAan=team=>{const v=spelLees();return !!(v&&(v.teams||[]).includes(teamId(team)))&&kan()==='ok'&&Notification.permission==='granted';};
async function spelSchrijf(ids){
 const s=await vvwAnoniem.sessie();
 if(!ids.length){await fs('DELETE',s,null,'pushspel');localStorage.removeItem(PK);return true;}
 const sub=await abonnement();
 await fs('PATCH',s,{fields:{sub:{stringValue:JSON.stringify(sub.toJSON())},teams:{arrayValue:{values:ids.map(x=>({stringValue:x}))}},tijd:{timestampValue:new Date().toISOString()}}},'pushspel');
 localStorage.setItem(PK,JSON.stringify({teams:ids}));return true;
}
async function spelAan(team){const v=spelLees()||{},id=teamId(team);return spelSchrijf((v.teams||[]).concat(id).filter((x,i,a)=>x&&a.indexOf(x)===i).slice(-5));}
async function spelUit(team){const v=spelLees()||{},id=teamId(team);return spelSchrijf((v.teams||[]).filter(x=>x!==id));}
window.vvwPush={kan,aan,uit,staatAan,soortAan,zetSoort,ios,losseApp,abonnement,sugAan,sugErbij,sugUit,sugStaatAan,spelAan,spelUit,spelStaatAan};
})();
