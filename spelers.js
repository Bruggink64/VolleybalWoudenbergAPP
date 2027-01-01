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
const docVan=d=>{const f=(d&&d.fields)||{};return {id:d&&d.name?d.name.split('/').pop():'',team:v(f.team),teamnaam:v(f.teamnaam),naam:v(f.naam),uid:v(f.uid),status:v(f.status)||'nieuw',door:v(f.door),tijd:v(f.tijd),rol:v(f.rol)||'speler',kind:v(f.kind),nr:v(f.nr),was:v(f.was)};};
// ouders en rijden & wassen alleen bij jeugd en mini's (zelfde regel als jeugdTeam in tools/firestore.rules):
// teamnaam begint met MA-MD, JA-JD, XA-XD (jongens, meiden, gemengd A t/m D), N of L + cijfer (mini's, bijv. L5 1) of CMV. DS/HS/DR/HR = senioren.
const jeugd=team=>/^(m[a-d]|j[a-d]|x[a-d]|n[0-9]|l[0-9]|cmv)[0-9]{0,3}$/.test(teamId(team));
// wie gebruikt de spelerskant op dit apparaat: speler of ouder (alleen lokaal, vvw.spelerrol)
const rolIk=()=>{try{return localStorage.getItem('vvw.spelerrol')==='ouder'?'ouder':'speler';}catch(e){return 'speler';}};
const zetRol=r=>{try{localStorage.setItem('vvw.spelerrol',r==='ouder'?'ouder':'speler');}catch(e){}};
// voorbeeld: "Mark (Anna)" voor een ouder, anders gewoon de voornaam
// rugnummer (december 2026): optioneel, 1 of 2 cijfers, alleen bij spelers
const nrSchoon=x=>{const t=String(x==null?'':x).replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,2);return t;};
const toonNaam=a=>a.rol==='ouder'&&a.kind?a.naam+' ('+a.kind+')':a.naam;

// ---------- speler ----------
// status van mijn aanmelding bij een team: {status:'geen'|'nieuw'|'ok'|'nee', naam, fout}
const status=team=>(get(SK,{})[teamId(team)])||{status:'onbekend'};
function zetStatus(team,o){const a=get(SK,{});a[teamId(team)]=o;put(SK,a);}
let bezig={};
async function vernieuw(team){
 const f=F(),id=teamId(team);if(!f||!id||bezig[id])return status(team);bezig[id]=1;
 try{const u=await f.user();if(!u){zetStatus(team,{status:'uit'});return status(team);}
  // een bestaande eigen aanmelding mag je altijd lezen; 403 of 404 betekent dus: er is (geen) aanmelding (meer), bijv. na verwijderen door de beheerder
  let d=null;try{d=await f.lees(AK,id+'_'+u.uid);}catch(e){if(e.status!==403)throw e;}
  const a=d?docVan(d):null;zetStatus(team,a?{status:a.status,naam:a.naam,rol:a.rol,kind:a.kind,bevestigd:u.bevestigd}:{status:'geen',bevestigd:u.bevestigd});
  if(!a){const c=get(CK,{});if(c[id]){delete c[id];put(CK,c);}}
  if(a&&a.rol)zetRol(a.rol);
  if(a&&a.status==='ok')await leesInfo(team);
 }catch(e){const o=status(team);o.fout=e.status===403?'regels':'net';zetStatus(team,o);}
 finally{bezig[id]=0;ververs();}
 return status(team);
}
async function aanmelden(team,naam,o){
 o=o||{};const rol=o.rol==='ouder'&&jeugd(team)?'ouder':'speler',kind=rol==='ouder'?String(o.kind||'').trim().replace(/\s+/g,' ').slice(0,40):'';
 const f=F(),id=teamId(team);if(!f||!id)throw new Error('geen verbinding');
 const u=await f.user();if(!u){const e=new Error('niet ingelogd');e.status=401;throw e;}
 naam=String(naam||'').trim().replace(/\s+/g,' ').slice(0,40);
 const code=o.code?String(o.code):''; // speler- of ouder-link: meteen akkoord
 const doc={team:s(id),teamnaam:s(String(team).slice(0,40)),naam:s(naam),uid:s(u.uid),status:s(code?'ok':'nieuw'),rol:s(rol),kind:s(kind),tijd:{timestampValue:new Date().toISOString()}};
 if(code){doc.code=s(code);doc.door=s('Speler-link');}
 const nr=rol==='speler'?nrSchoon(o.nr):'';
 // met rugnummer; weigert Firestore dat nog (regels nog niet bijgewerkt), dan zonder: de aanmelding gaat altijd door
 if(nr){try{await f.schrijf(AK,id+'_'+u.uid,Object.assign({nr:s(nr)},doc));}catch(e){await f.schrijf(AK,id+'_'+u.uid,doc);}}
 else await f.schrijf(AK,id+'_'+u.uid,doc);
 zetStatus(team,{status:code?'ok':'nieuw',naam,rol,kind,bevestigd:u.bevestigd});zetRol(rol);
 if(code){try{await leesInfo(team);}catch(e){}}
 ververs();
}
async function afmelden(team){
 const f=F(),id=teamId(team);if(!f||!id)return;const u=await f.user();if(!u)return;
 await f.wis(AK,id+'_'+u.uid);zetStatus(team,{status:'geen'});const c=get(CK,{});delete c[id];put(CK,c);ververs();
}
// al mijn aanmeldingen (december 2026): bij welke teams ben ik speler of ouder (ook als de beheerder mij koppelde).
// Zo vindt de app na het inloggen zelf je team(s), ook voor een ouder met kinderen in meerdere teams.
const MK='vvw.mijnaanm';
const mijnAanm=()=>get(MK,null);
let mijnBezig=false;
async function laadMijn(){
 const f=F();if(!f||!f.vraag||mijnBezig)return mijnAanm();mijnBezig=true;
 try{const u=await f.user();if(!u){put(MK,[]);return [];}
  const r=(await f.vraag(AK,'uid',u.uid,50)).map(docVan).filter(a=>a.status!=='nee'&&a.teamnaam);
  const oud=mijnAanm()||[];
  put(MK,r.map(a=>({team:a.teamnaam,id:a.team,rol:a.rol,status:a.status,kind:a.kind,naam:a.naam,nr:a.nr,docId:a.team+'_'+u.uid})));
  r.forEach(a=>{const o=status(a.teamnaam);if(o.status!==a.status||o.rol!==a.rol)zetStatus(a.teamnaam,{status:a.status,naam:a.naam,rol:a.rol,kind:a.kind,bevestigd:u.bevestigd});});
  verhuisd(oud,mijnAanm()||[],u.uid);
 }catch(e){}finally{mijnBezig=false;ververs();}
 return mijnAanm();
}
// overgezet naar een ander team (Beheer > Seizoenswissel, seizoen.js): het gekozen team en de meldingen op dit apparaat gaan mee.
// Zonder dit bleef Mijn op het oude team staan en kwamen de berichten van dat team nog binnen.
function verhuisd(oud,nu,uid){
 const weg=oud.filter(a=>a.status==='ok'&&a.docId===a.id+'_'+uid&&!nu.some(b=>b.id===a.id));if(!weg.length)return;
 const erbij=nu.filter(b=>b.status==='ok'&&!oud.some(a=>a.id===b.id));
 try{const k=localStorage.getItem('vvw.spelerteam'),w=k&&weg.find(a=>a.id===teamId(k));
  if(w){const n=erbij.find(b=>b.rol===w.rol&&b.kind===w.kind)||erbij.find(b=>b.rol===w.rol)||nu.find(b=>b.status==='ok');
   if(n){localStorage.setItem('vvw.spelerteam',n.team);zetRol(n.rol);}}}catch(e){}
 const c=get(CK,{});weg.forEach(a=>{delete c[a.id];zetStatus(a.team,{status:'geen'});});put(CK,c);
 try{if(window.vvwPush&&vvwPush.wissel)vvwPush.wissel(weg.map(a=>a.team),erbij.map(b=>b.team)).catch(()=>{});}catch(e){}
}
// bij het openen één keer kijken of je teams nog kloppen, ook als je Mijn niet opent (alleen wie bij een team hoort)
setTimeout(()=>{if((mijnAanm()||[]).some(a=>a.status==='ok'))laadMijn();},8000);
// gedeelde info van het team (speler met akkoord, of trainer): {bericht, opst:{...}|null, door, tijd}
const info=team=>get(CK,{})[teamId(team)]||null;
async function leesInfo(team){
 const f=F(),id=teamId(team);if(!f||!id)return null;
 let d=null;try{d=await f.lees(IK,id);}catch(e){if(e.status===403||e.status===404)d=null;else throw e;}
 const c=get(CK,{});
 if(d){const x=d.fields||{};let opst=null;try{opst=v(x.opst)?JSON.parse(v(x.opst)):null;}catch(e){}
  let hulp={};try{hulp=v(x.hulp)?JSON.parse(v(x.hulp)):{};}catch(e){}
  // 1.54 (rooster.js): trainingstijden (tt) en prikbord (prik), JSON-tekst; ontbreken bij de oude regels
  const js=(k,d)=>{try{const q=v(x[k]);return q?JSON.parse(q):d;}catch(e){return d;}};
  c[id]={bericht:v(x.bericht),opst,hulp,tt:js('tt',[]),prik:js('prik',[]),door:v(x.door),tijd:v(x.tijd),er:true};}
 else delete c[id];
 put(CK,c);return c[id]||null;
}

// teamgenoten (december 2026): de voornamen van de andere spelers met akkoord in je team (speler met akkoord of trainer)
let genoten={};
const teamgenoten=team=>genoten[teamId(team)]||null;
// namenlijst van het team: [{n:voornaam, nr, k:1 als het een kind van een ouder in de app is}]. Teamgenoten mogen alleen deze lijst
// lezen, niet elkaars aanmelding (tools/teamnamen.mjs houdt hem bij). Is hij er nog niet, dan de aanmeldingen zelf: dat kan alleen een trainer
async function laadNamen(team){
 const f=F(),id=teamId(team);
 try{const d=await f.lees('teamnamen',id),l=d&&JSON.parse(v((d.fields||{}).l));if(Array.isArray(l))return l.filter(a=>a&&typeof a.n==='string'&&a.n);}
 catch(e){if(e.status!==403&&!(e instanceof SyntaxError))throw e;}
 return (await f.vraagEn(AK,{team:id,status:'ok'},100)).map(docVan).map(a=>a.rol==='ouder'?{n:a.kind,k:1}:{n:a.naam,nr:a.nr}).filter(a=>a.n);
}
async function laadGenoten(team){
 const f=F(),id=teamId(team);if(!f||!f.vraagEn||!id)return [];
 try{const ik=(mijnAanm()||[]).find(a=>a.id===id&&a.rol!=='ouder'),L=(await laadNamen(team)).filter(a=>!a.k).sort((a,b)=>a.n.localeCompare(b.n,'nl'));
  const ikI=ik?L.findIndex(a=>a.n===ik.naam&&String(a.nr||'')===String(ik.nr||'')):-1;
  genoten[id]={l:L.map((a,i)=>({naam:a.n,nr:a.nr||'',ik:i===ikI}))};}
 catch(e){genoten[id]={l:(teamgenoten(team)||{}).l||[],fout:e.status===403?'regels':'net'};}
 ververs();return genoten[id].l;
}

// rugnummer wijzigen: de speler zelf (eigen aanmelding) of een trainer van het team (docId uit de lijst)
// je eigen voornaam verbeteren bij al je teams en in de ranglijsten van Net-duik. 'was' = je vorige namen (door | gescheiden, de regels
// controleren dat): daarmee vervangt de app van de trainer je oude naam in de spelerslijst en de opstelling. true = overal gelukt
async function zetNaam(n){
 const f=F(),u=f&&await f.user();if(!u)return false;
 const r=(await f.vraag(AK,'uid',u.uid,50)).map(docVan),taken=[];
 r.forEach(a=>{
  if(a.naam!==n)taken.push(()=>f.schrijf(AK,a.id,{naam:s(n),was:s(a.was?a.was+'|'+a.naam:a.naam)},['naam','was']));
  for(const c of ['spelscores','ouderscores'])taken.push(async()=>{const d=await f.lees(c,a.id),kort=n.slice(0,30);if(d&&d.fields&&v(d.fields.naam)!==kort)await f.schrijf(c,a.id,{naam:s(kort)},['naam']);});
 });
 const uit=await Promise.allSettled(taken.map(t=>t()));
 r.forEach(a=>{const o=status(a.teamnaam);if(o.naam&&o.naam!==n)zetStatus(a.teamnaam,Object.assign({},o,{naam:n}));});
 await laadMijn();
 return uit.every(x=>x.status==='fulfilled');
}
// trainer: de naam van een speler met een account gelijk maken aan de voornaam in de spelerslijst ("Irisvanewijk" wordt "Iris").
// 'was' werkt als bij zetNaam; het account en de antwoorden van de speler blijven zoals ze zijn
async function zetNaamVan(a,n){
 const f=F();if(!f)throw new Error('geen verbinding');const was=a.was?a.was+'|'+a.naam:a.naam;
 await f.schrijf(AK,a.id,{naam:s(n),was:s(was)},['naam','was']);
 Object.values(lijsten).forEach(x=>(x.l||[]).forEach(y=>{if(y.id===a.id){y.naam=n;y.was=was;}}));
}
async function zetNr(docId,nr){
 const f=F();if(!f)throw new Error('geen verbinding');nr=nrSchoon(nr);
 await f.schrijf(AK,docId,{nr:s(nr)},['nr']);
 Object.values(lijsten).forEach(x=>(x.l||[]).forEach(a=>{if(a.id===docId)a.nr=nr;}));
 const m=mijnAanm();if(m){m.forEach(a=>{if(a.docId===docId)a.nr=nr;});put(MK,m);}
 const g=genoten[docId.slice(0,docId.lastIndexOf('_'))];if(g)(g.l||[]).forEach(a=>{if(a.ik)a.nr=nr;});
 ververs();return nr;
}
// dubbele nummers in een lijst met aanmeldingen: Set met nummers die vaker voorkomen
const dubbelNr=l=>{const c={};(l||[]).forEach(a=>{if(a.nr)c[a.nr]=(c[a.nr]||0)+1;});return new Set(Object.keys(c).filter(k=>c[k]>1));};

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
// o.hulp (instellingen rijden & wassen, bijv. {p:8} plekken nodig) blijft staan als hij niet wordt meegegeven
// Met updateMask (1.54): trainingstijden (tt) en prikbord (prik) van rooster.js blijven zo staan
async function deel(team,o){
 const f=F(),id=teamId(team);if(!f||!id)return;
 const oud=info(team)||{},hulp=o.hulp||oud.hulp||{};
 const opst=o.opst?JSON.stringify(o.opst).slice(0,8000):'';
 const velden={naam:s(String(team).slice(0,40)),bericht:s(String(o.bericht||'').slice(0,1000)),opst:s(opst),door:s(naamIk().slice(0,60)),tijd:{timestampValue:new Date().toISOString()}};
 if(Object.keys(hulp).length)velden.hulp=s(JSON.stringify(hulp).slice(0,2000));
 await f.schrijf(IK,id,velden,['naam','bericht','opst','door','tijd','hulp']);
 const c=get(CK,{});c[id]=Object.assign({},c[id]||{},{bericht:String(o.bericht||''),opst:o.opst||null,hulp,door:naamIk(),tijd:new Date().toISOString(),er:true});put(CK,c);ververs();
}
// trainer: aantal plekken dat nodig is bij een uitwedstrijd (bericht en opstelling blijven zoals ze waren)
async function zetPlekken(team,p){const i=info(team)||{};await deel(team,{bericht:i.bericht||'',opst:i.opst||null,hulp:Object.assign({},i.hulp||{},{p:Math.max(1,Math.min(30,+p||0))})});}

// trainer: eigen vertrektijd vanaf De Camp per speeldag (hulp.v = {'jjjj-mm-dd':'08:30'}); leeg = de geschatte tijd tonen
async function zetVertrek(team,dag,tijd){
 const i=info(team)||{},h=Object.assign({},i.hulp||{}),v=Object.assign({},h.v||{}),vandaag=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});
 Object.keys(v).forEach(k=>{if(k<vandaag)delete v[k];});
 if(/^\d{2}:\d{2}$/.test(tijd||''))v[dag]=tijd;else delete v[dag];
 h.v=v;await deel(team,{bericht:i.bericht||'',opst:i.opst||null,hulp:h});
}
// ---------- rijden & wassen (december 2026, alleen jeugd en mini's) ----------
// teamhulp/<team-id>_<willekeurig> {team, w (speeldag jjjj-mm-dd), soort rij|was, naam, plek (0-9), uid, tijd}
// Lezen en inschrijven: trainers van het team en spelers/ouders met akkoord. Weghalen: je eigen inschrijving, of een trainer.
const HK='teamhulp';let hulpL={};
// per speeldag (bij mini's zijn er op één toernooidag meerdere wedstrijden; rijden en wassen gaat per dag)
const wKey=w=>{const d=new Date(w.t);return isNaN(d)?'':d.toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});};
const hulp=team=>hulpL[teamId(team)]||null;
const hulpDoc=d=>{const f=(d&&d.fields)||{};return {id:d.name.split('/').pop(),w:v(f.w),soort:v(f.soort),naam:v(f.naam),plek:+((f.plek&&f.plek.integerValue)||0),uid:v(f.uid),voor:v(f.voor),tijd:v(f.tijd),ruil:!!(f.ruil&&f.ruil.booleanValue)};};
async function laadHulp(team){
 const f=F(),id=teamId(team);if(!f||!f.vraag||!id)return [];
 try{const u=await f.user();const r=await f.vraag(HK,'team',id,500);hulpL[id]={l:r.map(hulpDoc).sort((a,b)=>String(a.tijd).localeCompare(String(b.tijd))),uid:u?u.uid:'',t:Date.now()};}
 catch(e){hulpL[id]={l:(hulp(team)||{}).l||[],uid:(hulp(team)||{}).uid||'',fout:e.status===403?'regels':'net',t:Date.now()};}
 ververs();return hulpL[id].l;
}
async function schrijfIn(team,w,soort,naam,plek){
 const f=F(),id=teamId(team);if(!f||!id)throw new Error('geen verbinding');
 const u=await f.user();if(!u){const e=new Error('niet ingelogd');e.status=401;throw e;}
 const r=new Uint8Array(12);crypto.getRandomValues(r);const code=Array.from(r,x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');
 const x={team:s(id),w:s(String(w).slice(0,60)),soort:s(soort==='rij'?'rij':'was'),naam:s(String(naam||'').trim().slice(0,60)),plek:{integerValue:String(soort==='rij'?Math.max(0,Math.min(9,+plek||0)):0)},uid:s(u.uid),tijd:{timestampValue:new Date().toISOString()}};
 await f.schrijf(HK,id+'_'+code,x);
 const L=hulpL[id]=hulpL[id]||{l:[],uid:u.uid};L.l.push({id:id+'_'+code,w:String(w),soort,naam:String(naam||'').trim(),plek:soort==='rij'?+plek||0:0,uid:u.uid,tijd:new Date().toISOString()});ververs();
}
async function hulpWeg(team,docId){const f=F();if(!f)return;await f.wis(HK,docId);const L=hulp(team);if(L)L.l=L.l.filter(a=>a.id!==docId);ververs();}
// ruilen (1.54, rooster.js): je eigen beurt aanbieden of het aanbod intrekken; een aangeboden beurt van een ander overnemen
async function hulpRuil(team,docId,aan){
 const f=F();if(!f)throw new Error('geen verbinding');
 await f.schrijf(HK,docId,{ruil:{booleanValue:!!aan},tijd:{timestampValue:new Date().toISOString()}},['ruil','tijd']);
 const L=hulp(team);if(L)L.l.forEach(a=>{if(a.id===docId)a.ruil=!!aan;});ververs();
}
async function hulpOver(team,docId,naam,plek){
 const f=F();if(!f)throw new Error('geen verbinding');const u=await f.user();if(!u){const e=new Error('niet ingelogd');e.status=401;throw e;}
 const L=hulp(team),a=L&&L.l.find(x=>x.id===docId),p=a&&a.soort==='rij'?Math.max(0,Math.min(9,+plek||a.plek||0)):0;
 await f.schrijf(HK,docId,{uid:s(u.uid),naam:s(String(naam||'').trim().slice(0,60)),plek:{integerValue:String(p)},ruil:{booleanValue:false},tijd:{timestampValue:new Date().toISOString()}},['uid','naam','plek','ruil','tijd']);
 // een door de trainer ingeplande beurt (voor = ouder) gaat bij overnemen naar jou: voor apart, zodat het met de regels zonder voor ook lukt
 if(a&&a.voor){try{await f.schrijf(HK,docId,{voor:s(u.uid)},['voor']);a.voor=u.uid;}catch(e){}}
 if(a){a.uid=u.uid;a.naam=String(naam||'').trim();a.plek=p;a.ruil=false;}ververs();
}

// ---------- automatisch plannen per seizoenshelft (december 2026) ----------
// De trainer legt met één knop rijden en wassen vast voor alle bekende speeldagen. Ouders met akkoord komen eerlijk om de beurt aan de beurt;
// bestaande inschrijvingen blijven staan. Het document staat op de uid van de trainer (regels) en heeft `voor` = uid van de ouder,
// zodat die zelf op "Kan niet" kan tikken (plek komt vrij). Zijn de nieuwe regels nog niet gepubliceerd, dan lukt het schrijven zonder `voor`.
const rwMiniT=n=>/^(l\d|n\d|cmv)/i.test(String(n||'').trim());
// dagen: [{k,uit,team}], ouders: [{uid,naam}], bestaand: alle bekende inschrijvingen {team,w,soort,uid,voor} van de teams van deze trainer
// o: {team,rijders,wassers,plek}. Geeft {items:[{k,soort,uid,naam}], tekort:[{k,soort}]}
function planRW(dagen,ouders,bestaand,o){
 const eig=a=>a.voor||a.uid,tid=teamId(o.team),last={},items=[],tekort=[];
 const lt=u=>last[u]||(last[u]={rij:0,was:0});
 (bestaand||[]).forEach(a=>{if(a.soort==='rij'||a.soort==='was')lt(eig(a))[a.soort]++;});
 const hash=(u,k)=>{let h=0;const t=u+k;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return Math.abs(h);};
 dagen.forEach(d=>{
  [['rij',d.uit?o.rijders:0],['was',o.wassers]].forEach(([soort,aantal])=>{
   let heeft=(bestaand||[]).filter(a=>(a.team||tid)===tid&&a.w===d.k&&a.soort===soort).length+items.filter(a=>a.k===d.k&&a.soort===soort).length;
   while(heeft<aantal){
    const bezetDag=new Set((bestaand||[]).filter(a=>a.team===tid&&a.w===d.k).map(eig).concat(items.filter(a=>a.k===d.k).map(a=>a.uid)));
    // wie rijdt die dag al bij een ander team van de trainer? Dan niet nog eens rijden (zelfde dag = botsing)
    const rijdAnders=new Set((bestaand||[]).filter(a=>a.team!==tid&&a.w===d.k&&a.soort==='rij').map(eig));
    const kand=ouders.filter(u=>!bezetDag.has(u.uid)&&!(soort==='rij'&&rijdAnders.has(u.uid)));
    if(!kand.length){tekort.push({k:d.k,soort});break;}
    kand.sort((a,b)=>lt(a.uid)[soort]-lt(b.uid)[soort]||(lt(a.uid).rij+lt(a.uid).was)-(lt(b.uid).rij+lt(b.uid).was)||hash(a.uid,d.k)-hash(b.uid,d.k));
    const w=kand[0];lt(w.uid)[soort]++;items.push({k:d.k,soort,uid:w.uid,naam:w.naam,team:tid});heeft++;
   }
  });
 });
 return {items,tekort};
}
// schrijf het voorstel weg; geeft {gelukt, zonderVoor}
async function planSchrijf(team,items,plek){
 const f=F(),id=teamId(team);if(!f||!id)throw new Error('geen verbinding');
 const u=await f.user();if(!u){const e=new Error('niet ingelogd');e.status=401;throw e;}
 let voorOk=true,gelukt=0;
 for(const it of items){
  const r=new Uint8Array(12);crypto.getRandomValues(r);const code=Array.from(r,x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');
  const x={team:s(id),w:s(it.k),soort:s(it.soort),naam:s(String(it.naam||'').trim().slice(0,60)),plek:{integerValue:String(it.soort==='rij'?Math.max(1,Math.min(9,+plek||3)):0)},uid:s(u.uid),tijd:{timestampValue:new Date().toISOString()}};
  let mv=false;
  if(voorOk){try{await f.schrijf(HK,id+'_'+code,Object.assign({voor:s(it.uid)},x));mv=true;}catch(e){if(e.status!==403)throw e;voorOk=false;}}
  if(!mv)await f.schrijf(HK,id+'_'+code,x);
  const L=hulpL[id]=hulpL[id]||{l:[],uid:u.uid};
  L.l.push({id:id+'_'+code,w:it.k,soort:it.soort,naam:String(it.naam||'').trim(),plek:it.soort==='rij'?+plek||3:0,uid:u.uid,voor:mv?it.uid:'',tijd:new Date().toISOString()});gelukt++;
 }
 ververs();return {gelukt,zonderVoor:!voorOk};
}

// ---------- trainer: andere trainer uitnodigen voor het eigen team (uitnodigingen/<code>, tools/firestore.rules) ----------
// De link (#uitnodiging=<code>) werkt 14 dagen en één keer: wie hem opent en inlogt, koppelt zichzelf aan dit team (account.js).
let uitL={};
const nieuweCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',r=new Uint8Array(20);crypto.getRandomValues(r);return Array.from(r,x=>a[x%a.length]).join('');};
// t en r in een link: team en rol, zodat de onboarding (onboard.js) ze al vóór het inloggen kan noemen
const uitLink=(c,team)=>location.origin+location.pathname+'#uitnodiging='+c+(team?'&t='+encodeURIComponent(team):'');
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
const uitTekst=(team,u)=>'Hoi'+(u.naam?' '+u.naam:'')+'! Je bent uitgenodigd als trainer van '+team+' in de app van VV Woudenberg. Open deze link en log in met Google of e-mail (de link werkt 14 dagen):\n'+uitLink(u.code,team);

// ---------- speler-links (december 2026): wie de link opent en inlogt wordt meteen speler van dat team (spelerlinks/<code>) ----------
// Sinds 1.68 ook ouder-links (veld rol 'ouder', alleen jeugd en mini's). Een link werkt LINKDAGEN dagen (ook in de Firestore-regels).
const LINKDAGEN=30;
const linkTot=tijd=>{const t=Date.parse(tijd);return isNaN(t)?0:t+LINKDAGEN*864e5;};
const linkVerlopen=tijd=>{const e=linkTot(tijd);return !!e&&Date.now()>e;};
let slL={};
const spLink=(c,team,rol)=>location.origin+location.pathname+'#speler='+c+(team?'&t='+encodeURIComponent(team):'')+(rol?'&r='+rol:'');
const spelerLinks=team=>slL[teamId(team)]||null;
async function laadSpelerLinks(team){
 const f=F(),id=teamId(team);if(!f||!f.vraag||!id)return [];
 try{const r=await f.vraag('spelerlinks','teamid',id,50);slL[id]={l:r.map(d=>{const x=d.fields||{};return {code:d.name.split('/').pop(),door:v(x.door),tijd:v(x.tijd),rol:v(x.rol)==='ouder'?'ouder':'speler'};}).sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd)))};}
 catch(e){slL[id]={l:[],fout:e.status===403?'regels':'net'};}
 ververs();return slL[id].l;
}
async function maakSpelerLink(team,rol){
 const f=F(),id=teamId(team);if(!f||!id)throw new Error('geen verbinding');const code=nieuweCode(),nu=new Date().toISOString();
 rol=rol==='ouder'&&jeugd(team)?'ouder':'speler';
 const doc={team:s(String(team).slice(0,40)),teamid:s(id),door:s(naamIk().slice(0,60)),tijd:{timestampValue:nu}};
 if(rol==='ouder')doc.rol=s('ouder'); // speler = zonder veld rol (werkt ook met de oudere regels)
 await f.schrijf('spelerlinks',code,doc);
 const u={code,door:naamIk(),tijd:nu,rol};(slL[id]=slL[id]||{l:[]}).l.unshift(u);ververs();return u;
}
async function trekSpelerLinkIn(team,code){const f=F();if(!f)return;await f.wis('spelerlinks',code);const x=slL[teamId(team)];if(x)x.l=x.l.filter(u=>u.code!==code);ververs();}
// de speler: wat is dit voor een link? {team, teamid, tijd, rol} of null (bestaat niet meer); geen internet = een fout
async function leesSpelerLink(code){
 const f=F();if(!f||!f.lees)throw new Error('geen verbinding');
 const d=await f.lees('spelerlinks',code);const x=d&&d.fields;if(!x)return null;return {team:v(x.team),teamid:v(x.teamid),tijd:v(x.tijd),rol:v(x.rol)==='ouder'?'ouder':'speler'};
}
window.vvwSpelers={laadNamen,nrSchoon,zetNr,zetNaam,zetNaamVan,dubbelNr,mijnAanm,laadMijn,jeugd,rolIk,zetRol,toonNaam,wKey,hulp,laadHulp,schrijfIn,hulpWeg,hulpOver,hulpRuil,zetPlekken,zetVertrek,planRW,planSchrijf,teamId,teamgenoten,laadGenoten,status,vernieuw,aanmelden,afmelden,info,leesInfo,lijst,laadLijst,beslis,weg,deel,uitnodigingen,laadUit,nodigUit,trekIn,uitLink,uitTekst,spLink,spelerLinks,laadSpelerLinks,maakSpelerLink,trekSpelerLinkIn,leesSpelerLink,LINKDAGEN,linkTot,linkVerlopen};
})();
