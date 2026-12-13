// spelers.js – spelers aanmelden bij hun team (december 2026).
// Een speler (geen trainer) logt in op Home (Mijn account) en meldt zich bij Mijn team aan bij zijn team:
//   teamspeler/<team-id>_<uid>  {team, teamnaam, naam (voornaam), uid, status: nieuw | ok | nee, door, tijd}
// De trainers van dat team (en de beheerder) zien de aanmelding bij Mijn team > Spelers en geven akkoord of weigeren.
// Met akkoord leest de speler spelersinfo/<team-id>: alleen wat de trainers bewust met hun spelers delen
//   {naam, bericht (mededeling), opst (opstelling per set, JSON-tekst; leeg = niet gedeeld), door, tijd}.
// Spelervolgkaarten, scouting en trainingen staan in teamdata en zijn nooit voor spelers (tools/firestore.rules).
// Op het apparaat: vvw.spelerstatus (laatste status per team) en vvw.spelersinfo (laatst gelezen info per team),
// zodat Mijn team ook zonder internet iets laat zien.
(function(){
'use strict';
const AK='teamspeler',IK='spelersinfo',SK='vvw.spelerstatus',CK='vvw.spelersinfo';
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const F=()=>window.vvwFire||null;
const s=v=>({stringValue:String(v==null?'':v)});
const v=f=>f?(f.stringValue!=null?f.stringValue:f.timestampValue!=null?f.timestampValue:''):'';
const naamIk=()=>{try{return localStorage.getItem('vvw.account.naam')||'';}catch(e){return '';}};
const ververs=()=>{try{if(window.mijnVerversen)mijnVerversen();}catch(e){}};
const docVan=d=>{const f=(d&&d.fields)||{};return {id:d&&d.name?d.name.split('/').pop():'',team:v(f.team),teamnaam:v(f.teamnaam),naam:v(f.naam),uid:v(f.uid),status:v(f.status)||'nieuw',door:v(f.door),tijd:v(f.tijd)};};

// ---------- speler ----------
// status van mijn aanmelding bij een team: {status:'geen'|'nieuw'|'ok'|'nee', naam, fout}
const status=team=>(get(SK,{})[teamId(team)])||{status:'onbekend'};
function zetStatus(team,o){const a=get(SK,{});a[teamId(team)]=o;put(SK,a);}
let bezig={};
async function vernieuw(team){
 const f=F(),id=teamId(team);if(!f||!id||bezig[id])return status(team);bezig[id]=1;
 try{const u=await f.user();if(!u){zetStatus(team,{status:'uit'});return status(team);}
  let d=null;try{d=await f.lees(AK,id+'_'+u.uid);}catch(e){if(e.status!==403)throw e;}
  const a=d?docVan(d):null;zetStatus(team,a?{status:a.status,naam:a.naam,bevestigd:u.bevestigd}:{status:'geen',bevestigd:u.bevestigd});
  if(a&&a.status==='ok')await leesInfo(team);
 }catch(e){const o=status(team);o.fout=e.status===403?'regels':'net';zetStatus(team,o);}
 finally{bezig[id]=0;ververs();}
 return status(team);
}
async function aanmelden(team,naam){
 const f=F(),id=teamId(team);if(!f||!id)throw new Error('geen verbinding');
 const u=await f.user();if(!u){const e=new Error('niet ingelogd');e.status=401;throw e;}
 naam=String(naam||'').trim().replace(/\s+/g,' ').slice(0,40);
 await f.schrijf(AK,id+'_'+u.uid,{team:s(id),teamnaam:s(String(team).slice(0,40)),naam:s(naam),uid:s(u.uid),status:s('nieuw'),tijd:{timestampValue:new Date().toISOString()}});
 zetStatus(team,{status:'nieuw',naam,bevestigd:u.bevestigd});
 ververs();
}
async function afmelden(team){
 const f=F(),id=teamId(team);if(!f||!id)return;const u=await f.user();if(!u)return;
 await f.wis(AK,id+'_'+u.uid);zetStatus(team,{status:'geen'});const c=get(CK,{});delete c[id];put(CK,c);ververs();
}
// gedeelde info van het team (speler met akkoord, of trainer): {bericht, opst:{...}|null, door, tijd}
const info=team=>get(CK,{})[teamId(team)]||null;
async function leesInfo(team){
 const f=F(),id=teamId(team);if(!f||!id)return null;
 let d=null;try{d=await f.lees(IK,id);}catch(e){if(e.status===403||e.status===404)d=null;else throw e;}
 const c=get(CK,{});
 if(d){const x=d.fields||{};let opst=null;try{opst=v(x.opst)?JSON.parse(v(x.opst)):null;}catch(e){}
  c[id]={bericht:v(x.bericht),opst,door:v(x.door),tijd:v(x.tijd)};}
 else delete c[id];
 put(CK,c);return c[id]||null;
}

// teamgenoten (december 2026): de voornamen van de andere spelers met akkoord in je team (speler met akkoord of trainer)
let genoten={};
const teamgenoten=team=>genoten[teamId(team)]||null;
async function laadGenoten(team){
 const f=F(),id=teamId(team);if(!f||!f.vraagEn||!id)return [];
 try{const u=await f.user();const r=await f.vraagEn(AK,{team:id,status:'ok'},100);
  genoten[id]={l:r.map(docVan).filter(a=>a.naam).sort((a,b)=>String(a.naam).localeCompare(String(b.naam),'nl')).map(a=>({naam:a.naam,ik:!!(u&&a.uid===u.uid)}))};}
 catch(e){genoten[id]={l:(teamgenoten(team)||{}).l||[],fout:e.status===403?'regels':'net'};}
 ververs();return genoten[id].l;
}

// ---------- trainer (of beheerder) ----------
// aanmeldingen voor een team; lijst per team in het geheugen
let lijsten={};
const lijst=team=>lijsten[teamId(team)]||null;
async function laadLijst(team){
 const f=F(),id=teamId(team);if(!f||!f.vraag||!id)return [];
 try{const r=await f.vraag(AK,'team',id,200);lijsten[id]={l:r.map(docVan).sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd))),t:Date.now()};}
 catch(e){lijsten[id]={l:(lijst(team)||{}).l||[],fout:e.status===403?'regels':'net',t:Date.now()};}
 try{await leesInfo(team);}catch(e){}
 ververs();return lijsten[id].l;
}
async function beslis(docId,st){
 const f=F();if(!f)return;
 await f.schrijf(AK,docId,{status:s(st),door:s(naamIk().slice(0,60)),tijd:{timestampValue:new Date().toISOString()}},['status','door','tijd']);
 Object.values(lijsten).forEach(x=>(x.l||[]).forEach(a=>{if(a.id===docId){a.status=st;a.door=naamIk();}}));ververs();
}
async function weg(docId){
 const f=F();if(!f)return;await f.wis(AK,docId);
 Object.values(lijsten).forEach(x=>{x.l=(x.l||[]).filter(a=>a.id!==docId);});ververs();
}
// delen met de spelers: bericht en/of opstelling (null = opstelling niet delen)
async function deel(team,o){
 const f=F(),id=teamId(team);if(!f||!id)return;
 const opst=o.opst?JSON.stringify(o.opst).slice(0,8000):'';
 await f.schrijf(IK,id,{naam:s(String(team).slice(0,40)),bericht:s(String(o.bericht||'').slice(0,1000)),opst:s(opst),door:s(naamIk().slice(0,60)),tijd:{timestampValue:new Date().toISOString()}});
 const c=get(CK,{});c[id]={bericht:String(o.bericht||''),opst:o.opst||null,door:naamIk(),tijd:new Date().toISOString()};put(CK,c);ververs();
}

// ---------- trainer: andere trainer uitnodigen voor het eigen team (uitnodigingen/<code>, tools/firestore.rules) ----------
// De link (#uitnodiging=<code>) werkt 14 dagen en één keer: wie hem opent en inlogt, koppelt zichzelf aan dit team (account.js).
let uitL={};
const nieuweCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',r=new Uint8Array(20);crypto.getRandomValues(r);return Array.from(r,x=>a[x%a.length]).join('');};
const uitLink=c=>location.origin+location.pathname+'#uitnodiging='+c;
const uitnodigingen=team=>uitL[teamId(team)]||null;
async function laadUit(team){
 const f=F(),id=teamId(team);if(!f||!f.vraag||!id)return [];
 try{const r=await f.vraag('uitnodigingen','teamid',id,50);uitL[id]={l:r.map(d=>{const x=d.fields||{};return {code:d.name.split('/').pop(),naam:v(x.naam),door:v(x.door),tijd:v(x.tijd)};}).sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd)))};}
 catch(e){uitL[id]={l:[],fout:e.status===403?'regels':'net'};}
 ververs();return uitL[id].l;
}
async function nodigUit(team,naam){
 const f=F(),id=teamId(team);if(!f||!id)throw new Error('geen verbinding');const code=nieuweCode(),nu=new Date().toISOString();
 await f.schrijf('uitnodigingen',code,{team:s(String(team).slice(0,40)),teamid:s(id),naam:s(String(naam||'').slice(0,60)),door:s(naamIk().slice(0,60)),tijd:{timestampValue:nu}});
 const u={code,naam:String(naam||''),door:naamIk(),tijd:nu};(uitL[id]=uitL[id]||{l:[]}).l.unshift(u);ververs();return u;
}
async function trekIn(team,code){const f=F();if(!f)return;await f.wis('uitnodigingen',code);const x=uitL[teamId(team)];if(x)x.l=x.l.filter(u=>u.code!==code);ververs();}
const uitTekst=(team,u)=>'Hoi'+(u.naam?' '+u.naam:'')+'! Je bent uitgenodigd als trainer van '+team+' in de app van VV Woudenberg. Open deze link en log in met Google of e-mail (de link werkt 14 dagen):\n'+uitLink(u.code);

window.vvwSpelers={teamId,teamgenoten,laadGenoten,status,vernieuw,aanmelden,afmelden,info,leesInfo,lijst,laadLijst,beslis,weg,deel,uitnodigingen,laadUit,nodigUit,trekIn,uitLink,uitTekst};
})();
