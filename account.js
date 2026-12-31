// Trainingen online bewaren met een Google-account (optioneel, voor alle trainers).
// Zonder inloggen blijft alles op het apparaat, zoals altijd. Na inloggen staan de bewaarde trainingen
// (Mini's: vvw.trainingen, Jeugd & Senioren: vvw.senioren.bewaard), de eigen oefeningen (vvw.eigen, eigen.js) en de favoriete teams van de homepagina (vvw.favteams) ook online in Firestore, in één document
// per trainer: trainersopslag/<uid>. Alleen die trainer zelf kan het lezen of wijzigen (zie tools/firestore.rules).
// De lijst op het apparaat blijft een kopie, zodat bewaarde trainingen ook zonder internet te openen zijn.
// Gebruikt window.vvwFire uit suggestie.js (Google-inlog via Firebase). Laadt na app.js en senioren-app.js.
(function(){
const COL='trainersopslag',VLAG='vvw.account',VUIL='vvw.account.nietbewaard';
const NAAMK='vvw.account.naam'; // voornaam voor de welkomsttitel op Home
// rol voor de Leerlijn (leerlijn.js, home.js): 'beheerder', 'trainer' (officiële trainer, aangewezen door de beheerder) of leeg.
// Alleen een weergave-vlag: wat online staat (spelervolgkaarten) wordt beschermd door de Firestore-regels.
const ROLK='vvw.rol',AANK='vvw.aanmelding',TEAMK='vvw.teams.toegewezen';
const LIJST={minis:{k:'vvw.trainingen',max:50},senioren:{k:'vvw.senioren.bewaard',max:20},teams:{k:'vvw.favteams',max:10},eigen:{k:'vvw.eigen',max:100},opbouw:{k:'vvw.senioren.opbouw',max:10},mijnteam:{k:'vvw.mijnteam',max:5}};
// velden die later zijn bijgekomen: staat er online (nog) niets, dan blijft wat op dit apparaat staat
const LATER=['eigen','opbouw','mijnteam'];
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
const vlag=k=>({get(){try{return localStorage.getItem(k)==='1';}catch(e){return false;}},set(v){try{if(v)localStorage.setItem(k,'1');else localStorage.removeItem(k);}catch(e){}}});
const aan=vlag(VLAG),vuil=vlag(VUIL);
const esc=VVW.esc; // util.js
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
let bewaarT=null;
let user=null,bezig=false,fout='',open=false,mailOpen=true,mailMsg='',mailAdres='',mailWw='',mailNaam='',mailNieuw=false;

// voornaam: eerste woord van de Google-naam, anders het begin van het e-mailadres (jan.jansen@... -> Jan)
// Bij een account met e-mail is dat laatste maar een gok (irisvanewijk@... -> Irisvanewijk). Daarom vraagt de app sinds december 2026
// de voornaam bij het maken van het account, en laat zij het naamveld leeg (eigenNaam) als er nog geen echte naam is.
const schoonNaam=n=>String(n||'').replace(/\|/g,' ').trim().replace(/\s+/g,' ').slice(0,40);
const eigenNaam=()=>user&&(user.naam||'').trim()?voornaam(user):'';
// nieuwe voornaam, met de achternaam die er al stond
function metAchternaam(n,oud){
 oud=String(oud||'').trim();if((oud+' ').startsWith(n+' '))return oud;
 const rest=oud.split(/\s+/).slice(1).join(' ');
 return ((oud+' ').toLowerCase().startsWith(n.toLowerCase()+' ')?n+oud.slice(n.length):n+(rest?' '+rest:'')).slice(0,80);
}
// je eigen naam bij je account zetten; een achternaam (Google) blijft erachter staan
async function zetNaam(n){
 const F=window.vvwFire,u=user;n=schoonNaam(n);if(!F||!u||!n)return false;
 const vol=metAchternaam(n,u.naam);if(vol===(u.naam||'').trim())return false;
 await F.zetNaam(vol);if(u!==user)return false;
 u.naam=vol;try{localStorage.setItem(NAAMK,voornaam(u));}catch(e){}
 try{await schrijfAanmelding(u);}catch(e){} // de lijst van de beheerder; anders bij de volgende keer inloggen
 ui();return true;
}
// je voornaam overal verbeteren (Mijn rollen, en de vraag bij Mijn): account, trainersrol, je teams en de ranglijsten van Net-duik.
// Geeft true als alles gelukt is. De app van de trainer zet de nieuwe naam in de spelerslijst en de opstelling (mijn.js autoSpelers).
async function naamOveral(n){
 const F=window.vvwFire,u=user;n=schoonNaam(n);if(!F||!u||!n)throw new Error('geen naam');
 await zetNaam(n);let goed=true;
 try{const d=await F.lees('rollen',u.uid),oud=d&&d.fields&&d.fields.naam&&d.fields.naam.stringValue;
  if(d){const nw=metAchternaam(n,oud);if(nw!==oud)await F.schrijf('rollen',u.uid,{naam:{stringValue:nw}},['naam']);}}catch(e){goed=false;}
 try{if(!await window.vvwSpelers.zetNaam(n))goed=false;}catch(e){goed=false;}
 try{localStorage.setItem(NAAMK,voornaam(u));if(window.vvwSpelNaam)await vvwSpelNaam();}catch(e){}
 ui();try{if(window.mijnVerversen)mijnVerversen();if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}
 return goed;
}
function voornaam(u){let n=(u.naam||'').trim().split(/\s+/)[0]||(u.email||'').split('@')[0].split(/[._\-+0-9]/)[0]||'';n=n.slice(0,30);return n?n.charAt(0).toUpperCase()+n.slice(1):'';}
// ---------- samenvoegen tussen apparaten (december 2026) ----------
// Per lijst een drieweg-vergelijking: b = wat dit apparaat de vorige keer online zag (vvw.account.basis),
// l = dit apparaat, r = online. Wat alleen aan één kant veranderd is, wint; zo komen trainingen die op een ander
// apparaat zijn bewaard erbij, en blijven trainingen die je hier hebt weggegooid ook weg. Veranderd aan beide kanten:
// dit apparaat wint. Staat er online nog niets (nieuw account, of net gewist), dan blijft alles van dit apparaat staan.
const BASISK='vvw.account.basis';
const SLEUTEL={minis:x=>x.name+'|'+x.t,senioren:x=>x.name+'|'+x.t,teams:x=>JSON.stringify(x),eigen:x=>x.id,opbouw:x=>x.name,mijnteam:x=>x.team};
function alsMap(L,s){const m=new Map();(Array.isArray(L)?L:[]).forEach(x=>{if(x==null)return;let k;try{k=String(SLEUTEL[s](x));}catch(e){return;}if(!m.has(k))m.set(k,x);});return m;}
function drieweg(s,b,l,r,max){
 const L=alsMap(l,s),R=alsMap(r,s),B=b||{},J=x=>x===undefined?undefined:JSON.stringify(x),uit=[];
 const kies=k=>{const lj=J(L.get(k)),rj=J(R.get(k)),bj=B[k];
  if(lj===rj)return L.get(k);
  if(lj===bj)return R.get(k); // alleen online veranderd (of daar weggegooid)
  if(rj===bj)return L.get(k); // alleen hier veranderd (of hier weggegooid)
  if(s==='eigen'&&L.has(k)&&R.has(k))return (R.get(k).tijd||0)>(L.get(k).tijd||0)?R.get(k):L.get(k);
  return L.has(k)?L.get(k):R.get(k);}; // aan beide kanten veranderd: dit apparaat wint, maar weggooien wint nooit van een wijziging
 const gezien=new Set();
 [...L.keys(),...R.keys()].forEach(k=>{if(gezien.has(k))return;gezien.add(k);const x=kies(k);if(x!==undefined)uit.push(x);});
 if(s==='eigen')uit.sort((a,b)=>(b.tijd||0)-(a.tijd||0));
 return uit.slice(0,max);}
function basisVan(uid){const b=get(BASISK,null);return b&&b.uid===uid&&b.l?b.l:{};}
function zetBasis(uid,lijsten){const l={};for(const s in lijsten){const m=alsMap(lijsten[s],s),o={};m.forEach((x,k)=>{o[k]=JSON.stringify(x);});l[s]=o;}put(BASISK,{uid,l});}
// doc = het online document (of null). Geeft de samengevoegde lijsten, of ze afwijken van online, en hoeveel er van dit apparaat bij kwamen.
function meng(doc,uid){
 const fl=(doc&&doc.fields)||{},basis=basisVan(uid),lijsten={};let anders=false,extra=0,hier=false;
 for(const s in LIJST){
  let on=null;if(fl[s]){try{on=JSON.parse(fl[s].stringValue);}catch(e){on=null;}if(!Array.isArray(on))on=null;}
  const lok=get(LIJST[s].k,[]);
  // online (nog) niets voor deze lijst: alles van dit apparaat blijft staan en gaat online
  const L=on?drieweg(s,basis[s],lok,on,LIJST[s].max):(Array.isArray(lok)?lok.slice(0,LIJST[s].max):[]);
  if(JSON.stringify(L)!==JSON.stringify(on||[]))anders=true;
  if(s!=='teams'){const O=alsMap(on,s);alsMap(L,s).forEach((x,k)=>{if(!O.has(k))extra++;});}
  if(JSON.stringify(L)!==JSON.stringify(lok)){if(s==='mijnteam'&&window.vvwTeamKeuze)vvwTeamKeuze(L);put(LIJST[s].k,L);hier=true;}
  lijsten[s]=L;}
 return {lijsten,anders,extra,hier};}
function herteken(){
 try{if(window.eigenSync)window.eigenSync();}catch(e){}
 try{if(typeof savedUI==='function')savedUI();}catch(e){}
 try{if(window.senSavedUI)window.senSavedUI();}catch(e){}
 try{if(window.senSjabUI)window.senSjabUI();}catch(e){}
 try{if(window.vvwHomeTeken)window.vvwHomeTeken();}catch(e){}
 ui();
}
// Elke stap kan blijven hangen (trage verbinding, geblokkeerde opslag in de browser). Daarom: per poging een nummer,
// een vangnet van 30 s na de inlog zelf, en altijd een eindtoestand met een melding en de knop Opnieuw proberen.
// stap = waar het ophalen nu is, zodat de melding zegt waar het bleef hangen.
let poging=0,stap='',opnieuw=false;
const STAPFOUT=s=>'Je online gegevens ophalen duurt te lang'+(s?' (bij: '+s+')':'')+'. Controleer je internet en tik op Opnieuw proberen. De trainingen op dit apparaat werken gewoon.';
async function start(inloggen){
 const F=window.vvwFire;if(!F||bezig)return;bezig=true;fout='';opnieuw=false;stap='';ui();
 const nr=++poging;let klok=null;
 const huidig=()=>nr===poging;
 const vangnet=()=>{clearTimeout(klok);klok=setTimeout(()=>{if(!huidig()||!bezig)return;poging++;bezig=false;fout=STAPFOUT(stap);opnieuw=true;ui();},30000);};
 try{
  if(inloggen){stap='inloggen';await (typeof inloggen==='function'?inloggen():F.login());}
  vangnet(); // pas na de inlog zelf: het inlogvenster mag zo lang open blijven als nodig
  stap='inlog controleren';
  const u=await F.user();
  if(!huidig())return;
  if(!u){user=null;aan.set(false);return;}
  // e-mailadres intussen bevestigd (link in de mail, vaak in een andere app geklikt)? Dan meteen een nieuw token, anders weigeren de regels je teams
  if(!u.bevestigd)await bevestigdCheck(u);
  if(!huidig())return;
  // online en dit apparaat samenvoegen (drieweg, zie meng): niets gaat verloren als je op twee apparaten werkt
  stap='trainingen ophalen';
  const doc=await F.lees(COL,u.uid);
  if(!huidig())return;
  const r=meng(doc,u.uid);
  const extra=r.extra;
  user=u;
  stap='trainingen bewaren';
  if(r.anders||vuil.get())await schrijf(true);else zetBasis(u.uid,r.lijsten);
  try{if(window.mijnVerversen)window.mijnVerversen();}catch(e){}
  aan.set(true);
  try{localStorage.setItem(NAAMK,voornaam(u));}catch(e){}
  // ingelogd en de trainingen staan klaar: het blok mag nu al de eindtoestand tonen; de rol (Leerlijn, teams) volgt erachteraan
  if(huidig()){bezig=false;clearTimeout(klok);ui();}
  stap='rol ophalen';
  await opTijd(rol(u,inloggen),30000).catch(()=>{});
  herteken();
  if(inloggen)melding(extra?'Ingelogd. '+extra+(extra===1?' training van dit apparaat staat':' trainingen van dit apparaat staan')+' nu ook in je account':'Ingelogd: je trainingen staan nu online');
 }catch(e){
  if(!huidig())return;
  user=null;
  if(e&&(e.status===401||e.status===403)){aan.set(false);if(e.status===403)fout='Online bewaren lukt niet met dit account.';}
  else if(e&&e.tijd){fout=STAPFOUT(e.stap||stap);opnieuw=true;}
  else if(!/popup|cancel/i.test(String(e&&(e.code||e.message)))){fout='Je online trainingen ophalen lukt nu niet (geen internet?). De trainingen op dit apparaat werken gewoon.';opnieuw=true;}
 }finally{clearTimeout(klok);if(huidig()){bezig=false;ui();}}
}
function opTijd(p,ms){let t;return Promise.race([p,new Promise((_,nee)=>{t=setTimeout(()=>nee(new Error('te lang')),ms);})]).finally(()=>clearTimeout(t));}
// aanmelding als trainer (aanmeldingen/<uid>: naam, e-mail, laatste keer) zodat de beheerder je als officiële trainer
// kan aanwijzen. Sinds december 2026 alleen via een uitnodiging: de beheerder maakt in #beheer > Trainers een link
// (#uitnodiging=<code>, uitnodigingen/<code> met het team). Wie die link opent en inlogt, komt met de code in de lijst;
// wie zonder uitnodiging inlogt is speler (of ouder): staat sinds 13-12 in de lijst onder Spelers en andere accounts. Wie al een aanmelding
// heeft of officieel is, wordt gewoon bijgewerkt (eens per 12 uur, of direct bij inloggen).
const UK='vvw.uitnodiging';
const uitCode=()=>{try{return localStorage.getItem(UK)||'';}catch(e){return '';}};
// uitnodigingslink geopend: code nu al onthouden, want start() onderaan kan hem meteen nodig hebben; onboard.js leest de link daarna ook en toont de onboarding
(function(){const m=/^#uitnodiging=([A-Za-z0-9]{16,32})(?:&|$)/.exec(location.hash||'');if(m)try{localStorage.setItem(UK,m[1]);}catch(e){}})();
async function schrijfAanmelding(u){
 const F=window.vvwFire,code=uitCode();
 const velden={naam:{stringValue:String(u.naam||voornaam(u)).slice(0,80)},email:{stringValue:String(u.email||'').slice(0,200)},tijd:{timestampValue:new Date().toISOString()}};
 if(code)velden.code={stringValue:code};
 // bevestigd: is het e-mailadres gecontroleerd (Google altijd; e-mail pas na de link in de bevestigingsmail). Kent de regel dit veld nog niet: zonder.
 // met updateMask: alleen deze velden; een trainer-verzoek (veld trainer, wieben.js) blijft zo staan. code staat altijd in de mask: geen code = weg.
 const M=['naam','email','tijd','code'];
 try{await F.schrijf('aanmeldingen',u.uid,Object.assign({bevestigd:{booleanValue:!!u.bevestigd}},velden),M.concat('bevestigd'));}catch(e){if(e&&(e.status===400||e.status===403))await F.schrijf('aanmeldingen',u.uid,velden,M);else throw e;}
 localStorage.setItem(AANK,JSON.stringify({uid:u.uid,t:Date.now(),ja:1}));
}
// trainer-verzoek (december 2026, wieben.js 'Wie ben je?'): wie trainer wil worden van een of meer teams, zet die teams
// (JSON-lijst met teamnamen) in het veld trainer van zijn eigen aanmeldingen/<uid>. De beheerder ziet het verzoek bij Beheer en
// geeft toegang (rollen) of weigert (veld weg). Op dit apparaat: vvw.trainerverzoek {uid, teams} voor de weergave.
const TVK='vvw.trainerverzoek';
const tvLees=()=>{const o=get(TVK,null);return o&&user&&o.uid===user.uid&&Array.isArray(o.teams)?o.teams:[];};
async function trainerVerzoek(teams){
 const F=window.vvwFire;if(!F||!user){const e=new Error('niet ingelogd');e.status=401;throw e;}
 teams=[...new Set((teams||[]).filter(x=>typeof x==='string'&&x).map(x=>x.slice(0,40)))].slice(0,10);
 const velden={naam:{stringValue:String(user.naam||voornaam(user)).slice(0,80)},email:{stringValue:String(user.email||'').slice(0,200)},tijd:{timestampValue:new Date().toISOString()}};
 if(teams.length)velden.trainer={stringValue:JSON.stringify(teams)};
 await F.schrijf('aanmeldingen',user.uid,velden,['naam','email','tijd','trainer']);
 put(TVK,{uid:user.uid,teams});
 return teams;
}
// verwijderd door de beheerder (#beheer > Mensen > Verwijderen, december 2026): de beheerder zet verwijderd/<uid>.
// De app kijkt bij het openen, bij terugkomen in de app en elke 5 minuten; staat het er, dan wordt je meteen uitgelogd,
// worden je team-gegevens op dit apparaat gewist en het signaal opgeruimd. Opnieuw inloggen kan: dan begin je zonder rol.
// bij elk uitloggen: wat bij het account hoort (aanmeldingen met namen van kinderen, berichten van de trainer) van dit apparaat halen,
// zodat iemand anders die op dit apparaat inlogt het niet ziet (ook het gekozen team en de rol speler/ouder: Mijn zoekt ze na inloggen opnieuw).
const UITK=['vvw.spelerteam','vvw.spelerrol','vvw.spelerstatus','vvw.spelersinfo','vvw.mijnaanm','vvw.trainerverzoek','vvw.home.mij','vvw.home.n',AANK];
const WEGK=['vvw.spelerteam','vvw.spelerrol','vvw.spelerstatus','vvw.spelersinfo','vvw.mijnaanm','vvw.trainerverzoek','vvw.home.mij','vvw.home.n',AANK];
async function verwijderdCheck(u){
 const F=window.vvwFire;if(!F||!u)return false;
 let d=null;try{d=await F.lees('verwijderd',u.uid);}catch(e){return false;}
 if(!d)return false;
 try{await F.wis('verwijderd',u.uid);}catch(e){}
 try{WEGK.forEach(k=>localStorage.removeItem(k));}catch(e){}
 await uitloggen(true);
 setTimeout(()=>{try{if(typeof toast==='function')toast('Je bent uitgelogd: de beheerder heeft je uit de app gehaald.');}catch(e){}},300);
 try{if(window.mijnVerversen)mijnVerversen();if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}
 return true;
}
// bevestigd-controle (december 2026): wie met e-mail en wachtwoord inlogt en daarna op de link in de bevestigingsmail klikt,
// hield in de app een oud token (e-mail niet bevestigd) tot hij zelf op 'Ik heb bevestigd' tikte. Dan weigerden de regels
// zijn teams (teamdata) en zag Beheer 'nog niet bevestigd'. Nu kijkt de app dit zelf na: bij het openen en bij terugkomen in de app.
async function bevestigdCheck(u){
 const F=window.vvwFire;if(!F||!F.ververs||!u||u.bevestigd)return false;
 let ok=false;try{ok=await opTijd(F.ververs(),10000);}catch(e){}
 if(ok){u.bevestigd=true;if(dlgBev)dlgDicht();try{localStorage.removeItem(AANK);}catch(e){}}
 return ok;
}
let bevBezig=false;
const wegKijk=()=>{if(!user||document.hidden)return;verwijderdCheck(user);
 if(!user.bevestigd&&!bevBezig){bevBezig=true;const u=user;bevestigdCheck(u).then(ok=>{if(ok&&u===user){rol(u,false).then(()=>{herteken();try{if(window.mijnVerversen)mijnVerversen();}catch(e){}});ui();melding('E-mailadres bevestigd');}}).finally(()=>{bevBezig=false;});}};
setInterval(wegKijk,5*60e3);document.addEventListener('visibilitychange',wegKijk);
// rolN: hoe vaak rol() nu loopt (onboard.js wacht daarop bij een uitnodiging als trainer)
let rolN=0;
// geen tweede beheerder meer (weggehaald of uitgelogd): de knop Beheer weg
// geen beheerder (meer) op dit toestel: uitgelogd of een ander account
const resUit=()=>{try{localStorage.removeItem('sgReserve');localStorage.removeItem('sgAdmin');}catch(e){}};
async function rol(u,inloggen){rolN++;try{return await rolHaal(u,inloggen);}finally{rolN--;try{if(window.vvwOnboarding)vvwOnboarding.ververs();}catch(e){}try{if(window.vvwPush)vvwPush.bijwerk();}catch(e){}}}
async function rolHaal(u,inloggen){
 const F=window.vvwFire;if(!F)return;
 if(await verwijderdCheck(u))return;
 // eigen rol en de teams die de beheerder aan je heeft gekoppeld (team.js deelt Mijn team met de andere trainers van dat team)
 let off=false,teams=null,heeft=false,ids=[],rn='';
 try{const d=await F.lees('rollen',u.uid),f=(d&&d.fields)||{};rn=(f.naam&&f.naam.stringValue)||'';off=!!(f.officieel&&f.officieel.booleanValue===true);
  ids=((f.teams&&f.teams.arrayValue&&f.teams.arrayValue.values)||[]).map(x=>x.stringValue).filter(Boolean);
  teams=[];try{const a=JSON.parse((f.teamnamen&&f.teamnamen.stringValue)||'[]');if(Array.isArray(a))teams=a.filter(x=>typeof x==='string');}catch(e){}}catch(e){}
 // door de beheerder gewijzigde naam (Beheer > Mensen) wint: die gebruiken we overal in de app
 if(rn){const vn=voornaam({naam:rn});if(vn)try{localStorage.setItem(NAAMK,vn);}catch(e){}}
 // uitnodiging als trainer (link van de beheerder of van een trainer van het team): jezelf aan dat team koppelen.
 // De Firestore-regel (rollen) staat dat alleen toe met een geldige uitnodiging, voor precies dat ene team.
 const code=uitCode();
 if(code&&u.bevestigd&&teams){
  let inv=null;try{inv=await F.lees('uitnodigingen',code);}catch(e){}
  if(!inv)localStorage.removeItem(UK); // ingetrokken of al gebruikt
  else{const g=inv.fields||{},tid=(g.teamid&&g.teamid.stringValue)||'',tn=(g.team&&g.team.stringValue)||'';
   if(tid&&!ids.includes(tid)){
    const nIds=ids.concat(tid).slice(0,10),nT=teams.concat(tn).slice(0,10);
    const rv={officieel:{booleanValue:true},naam:{stringValue:String(u.naam||voornaam(u)).slice(0,80)},teams:{arrayValue:{values:nIds.map(x=>({stringValue:x}))}},
      teamnamen:{stringValue:JSON.stringify(nT)},code:{stringValue:code},tijd:{timestampValue:new Date().toISOString()}};
    // rol zetten en uitnodiging wissen in één schrijfactie (regels: een uitnodiging werkt maar één keer);
    // lukt dat niet (oudere regels in de console), dan zoals vroeger in twee stappen
    try{let een=false;if(F.commit)try{await F.commit([{update:{name:F.pad('rollen',u.uid),fields:rv}},{delete:F.pad('uitnodigingen',code)}]);een=true;}catch(e){}
     if(!een){await F.schrijf('rollen',u.uid,rv);try{await F.wis('uitnodigingen',code);}catch(e){}}
     off=true;ids=nIds;teams=nT;localStorage.removeItem(UK);
     setTimeout(()=>{try{if(typeof toast==='function')toast('Welkom! Je bent nu trainer van '+tn+'. Je vindt je team bij Mijn team.');}catch(e){}},300);
    }catch(e){} // lukt het niet (bijv. te oud), dan blijft de uitnodiging staan en ziet de beheerder je met de code
   }else if(tid){try{await F.wis('uitnodigingen',code);}catch(e){}localStorage.removeItem(UK);}
  }
 }
 let aDoc=null;try{aDoc=await F.lees('aanmeldingen',u.uid);heeft=!!aDoc;}catch(e){aDoc=undefined;}
 // trainer-verzoek bijhouden: teams waar je al trainer van bent, zijn afgehandeld en gaan uit het verzoek
 if(aDoc!==undefined){let tv=[];try{const x=JSON.parse((aDoc&&aDoc.fields&&aDoc.fields.trainer&&aDoc.fields.trainer.stringValue)||'[]');if(Array.isArray(x))tv=x.filter(y=>typeof y==='string');}catch(e){}
  const nog=tv.filter(n=>!ids.includes(String(n).toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30)));
  put(TVK,{uid:u.uid,teams:nog});
  if(nog.length!==tv.length){try{await trainerVerzoek(nog);}catch(e){}}}
 try{const st=JSON.parse(localStorage.getItem(AANK)||'{}');
  // iedereen die inlogt staat in de lijst van de beheerder (#beheer > Trainers), spelers onder "Spelers en andere accounts",
  // zodat de beheerder een speler die ook een team traint trainer kan maken (december 2026)
  if(inloggen||st.uid!==u.uid||!st.ja||Date.now()-(st.t||0)>12*3600e3){
   try{await schrijfAanmelding(u);}catch(e){if(e&&e.status===403&&uitCode()){localStorage.removeItem(UK);await schrijfAanmelding(u);}else throw e;} // ongeldige of ingetrokken uitnodiging
  }
 }catch(e){}
 let r='';if(off)r='trainer';
 // alleen de beheerder en een tweede beheerder (beheerders/<uid>, suggestie.js) mogen de lijst lezen. De tweede houdt buiten Beheer
 // zijn gewone rol: hij ziet niet, zoals de beheerder, de gegevens van elk team. sgReserve zet alleen de knop Beheer aan.
 try{if(F.lijst){await F.lijst('aanmeldingen',1);let b=null;try{b=await F.lees('beheerders',u.uid);}catch(e){}
  const nieuw=localStorage.getItem('sgAdmin')!=='1';localStorage.setItem('sgAdmin','1');
  if(b)localStorage.setItem('sgReserve','1');else{localStorage.removeItem('sgReserve');r='beheerder';}
  if(nieuw&&window.vvwBeheerBadge)vvwBeheerBadge();}} // nieuw toestel: 'Wacht op jou' op Home meteen vullen, niet pas na het openen van Beheer
 catch(e){if(e&&e.status===403)resUit();}
 try{if(!r&&localStorage.getItem('sgAdmin')==='1'&&localStorage.getItem('sgReserve')!=='1')r='beheerder';}catch(e){}
 try{if(r)localStorage.setItem(ROLK,r);else localStorage.removeItem(ROLK);}catch(e){}
 // lukt het lezen niet (geen internet), dan de vorige lijst houden
 try{if(!r)localStorage.removeItem(TEAMK);else if(teams)localStorage.setItem(TEAMK,JSON.stringify(teams.slice(0,10)));}catch(e){}
 try{if(window.vvwTeam)vvwTeam.sync();}catch(e){}
 try{if(!r&&window.leerlijnWis)window.leerlijnWis();}catch(e){}
 try{if(window.leerlijnRol)window.leerlijnRol();}catch(e){}
 try{if(!(window.vvwOnboarding&&vvwOnboarding.loopt(!!inloggen))&&window.vvwWieBen)vvwWieBen.misschien();}catch(e){} // eerste keer ingelogd en nog geen rol: 'Wie ben je?' (wieben.js)
}
async function schrijf(netGelezen){
 const F=window.vvwFire;if(!F||!user)return false;
 // eerst online ophalen en samenvoegen, zodat wat je op een ander apparaat bewaarde niet overschreven wordt
 let lijsten=null;
 if(!netGelezen){try{const r=meng(await F.lees(COL,user.uid),user.uid);lijsten=r.lijsten;if(r.hier)herteken();}catch(e){vuil.set(true);melding('Online bewaren lukt nu niet; de training staat wel op dit apparaat');return false;}}
 if(!lijsten){lijsten={};for(const s in LIJST)lijsten[s]=get(LIJST[s].k,[]);}
 const fields={tijd:{timestampValue:new Date().toISOString()}};
 for(const s in LIJST)fields[s]={stringValue:JSON.stringify(lijsten[s]||[])};
 // mijnteam alleen meesturen als er een team gekoppeld is (veld is later bijgekomen in de Firestore-regel)
 if(fields.mijnteam&&fields.mijnteam.stringValue==='[]')delete fields.mijnteam;
 try{await F.schrijf(COL,user.uid,fields);vuil.set(false);zetBasis(user.uid,lijsten);return true;}
 catch(e){
  // kent de regel mijnteam nog niet: eerst alleen dat veld weglaten, de rest gewoon bewaren
  if(e&&(e.status===400||e.status===403)&&fields.mijnteam){delete fields.mijnteam;try{await F.schrijf(COL,user.uid,fields);vuil.set(true);return true;}catch(e2){}}
  // zolang de Firestore-regel een later bijgekomen veld (eigen, opbouw) nog niet kent: de rest toch online bewaren
  if(e&&(e.status===400||e.status===403)&&LATER.some(k=>fields[k])){LATER.forEach(k=>delete fields[k]);try{await F.schrijf(COL,user.uid,fields);vuil.set(true);return true;}catch(e2){}}
  vuil.set(true);melding('Online bewaren lukt nu niet; de training staat wel op dit apparaat');return false;}
}
async function uitloggen(stil){
 try{if(window.vvwPush&&vvwPush.wisInbox)vvwPush.wisInbox();}catch(e){} // ontvangen meldingen kunnen namen bevatten
 try{await window.vvwFire.logout();}catch(e){}
 resUit();user=null;aan.set(false);try{if(window.vvwPush)vvwPush.bijwerk();}catch(e){} /* dan geen berichten van je team meer op dit toestel */ vuil.set(false);open=false;try{localStorage.removeItem(NAAMK);localStorage.removeItem(ROLK);localStorage.removeItem(TEAMK);localStorage.removeItem(BASISK);localStorage.removeItem(TVK);UITK.forEach(k=>localStorage.removeItem(k));}catch(e){}try{if(window.vvwTeam)vvwTeam.sync();}catch(e){}try{if(window.leerlijnWis)window.leerlijnWis();}catch(e){}herteken();try{if(window.leerlijnRol)window.leerlijnRol();}catch(e){}
 if(!stil)melding('Uitgelogd. De trainingen blijven op dit apparaat staan');
}
async function wissen(btn){
 if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Zeker weten? Wis online';return;}
 const F=window.vvwFire;if(!F||!user)return;
 try{await F.wis(COL,user.uid);}catch(e){if(!e||e.status!==404){melding('Wissen lukt nu niet, probeer het later opnieuw');return;}}
 try{await F.wis('spelervolg',user.uid);}catch(e){} // ook de online spelervolgkaarten (leerlijn.js)
 try{await F.wis('aanmeldingen',user.uid);}catch(e){} // en je naam in de trainerslijst van de beheerder
 await uitloggen();melding('Je online gegevens zijn gewist. Ze staan nog wel op dit apparaat');
}

// inloggen met e-mail en wachtwoord: foutmeldingen van Firebase in gewone woorden
const MAILFOUT={'auth/invalid-email':'Dat e-mailadres klopt niet.','auth/missing-password':'Vul een wachtwoord in.',
 'auth/password-does-not-meet-requirements':'Kies een wachtwoord van minstens 8 tekens.','auth/weak-password':'Kies een wachtwoord van minstens 8 tekens.','auth/email-already-in-use':'Er bestaat al een account met dit e-mailadres. Kies Inloggen (of Inloggen met Google als je zo begonnen bent).',
 'auth/invalid-credential':'E-mailadres of wachtwoord klopt niet.','auth/wrong-password':'E-mailadres of wachtwoord klopt niet.','auth/user-not-found':'E-mailadres of wachtwoord klopt niet.',
 'auth/too-many-requests':'Te vaak geprobeerd. Wacht even en probeer het opnieuw.','auth/operation-not-allowed':'Inloggen met e-mail staat nog niet aan. Gebruik voorlopig Google.',
 'auth/network-request-failed':'Geen internet. Probeer het opnieuw als je verbinding hebt.'};
// bevestigingsmail niet gezien? Die belandt vaak in de spam (standaardafzender van Firebase). Ook gebruikt in wieben.js en mijn.js.
// De bevestigingsmail kan ook uit de postbus van de vereniging komen (suggestie.js, mailVan); bij een nieuw wachtwoord geeft F.reset het adres van de afzender terug.
const MAILVAN='noreply@vv-woudenberg-trainersapp.firebaseapp.com';
function mailHulp(){return '<div class="mailhulp"><b>&#128233; Geen mail gezien?</b> Kijk in je map Spam of Ongewenste e-mail.<ol><li>Zoek de mail van <span class="mailvan">'+esc(window.vvwFire&&vvwFire.mailVan?vvwFire.mailVan():MAILVAN)+'</span>.</li><li>Open hem en kies <b>Geen spam</b> (of <b>Geen ongewenste e-mail</b>). In de spammap werkt de link vaak niet.</li><li>Tik op de link in de mail en kom hier terug.</li></ol></div>';}
// uitkomst van 'Stuur de mail opnieuw' in gewone woorden
const mailWeer=e=>!e?'Bevestigingsmail opnieuw verstuurd. Kijk ook in je spam':e.code==='auth/too-many-requests'?'Er is net al een mail verstuurd. Kijk in je spam, of probeer het over een paar minuten opnieuw':'Versturen lukt nu niet, probeer het later opnieuw';
async function mailActie(m,adres,ww,naam){
 const F=window.vvwFire;if(!F||bezig)return;mailMsg='';naam=schoonNaam(naam);
 if(m==='nieuw'&&!naam){mailNieuw=true;mailMsg='Vul ook je voornaam in, dan weten je trainer en je team wie je bent.';ui();return;}
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adres)){mailMsg='Vul eerst je e-mailadres in.';ui();return;}
 if(m==='reset'){
  try{const van=await F.reset(adres);mailMsg='Als er een account met dit adres is, staat er nu een mail klaar om een nieuw wachtwoord te kiezen. Niet gezien? Kijk in je map Spam of Ongewenste e-mail, bij afzender '+(van||MAILVAN)+'.';}
  catch(e){mailMsg=MAILFOUT[e&&e.code]||'Versturen lukt nu niet, probeer het later opnieuw.';}
  ui();return;
 }
 if(m==='nieuw'&&ww.length<8){mailMsg='Kies een wachtwoord van minstens 8 tekens.';ui();return;}
 let mis='';
 await start(async()=>{try{await F.mail(adres,ww,m==='nieuw',naam);}catch(e){mis=MAILFOUT[e&&e.code]||'Inloggen lukt nu niet, probeer het opnieuw.';throw Object.assign(new Error('popup'),{code:'auth/popup-mail'});}});
 if(mis)mailMsg=mis;else{mailMsg='';mailWw='';mailNaam='';mailNieuw=false;}
 ui();
 // nieuw account met e-mail: meteen laten zien dat er een bevestigingsmail is en waar die staat
 if(m==='nieuw'&&!mis&&user&&!user.bevestigd&&!document.querySelector('dialog[open]')){dlgOpen();dlgBev=!!dlgEl;}
}

// het blokje onder de bewaarde trainingen (bij Mini's en bij Jeugd & Senioren)
function html(home){
 const kop=home?'<h3>Mijn account</h3>':'';
 if(bezig)return kop+'<p class="note">Je online gegevens ophalen&hellip;</p>';
 let h=kop;
 // je was ingelogd, maar het ophalen hing of mislukte: niet de inlogknoppen tonen (je bent niet uitgelogd), alleen de melding en Opnieuw proberen
 if(!user&&opnieuw&&aan.get())return h+'<p class="note acc-warn">'+esc(fout)+'</p><div class="row"><button type="button" data-a="opnieuw">Opnieuw proberen</button></div>';
 const rolNu=(()=>{try{return localStorage.getItem(ROLK)||'';}catch(e){return '';}})();
 // op Home is het één regel; alleen als je nog iets moet doen (uitnodiging, e-mail bevestigen, fout) staat alles er meteen
 if(home&&!fout&&!mailMsg&&!(uitCode()&&!rolNu)&&(!user||user.bevestigd))return '<div class="acc-r"><p>'+(user?'<b>Mijn account</b>Ingelogd als '+esc(user.email):'<b>Al een account, of wil je er een?</b>Dan staat je eigen team altijd bovenaan, op elk toestel.')+'</p><div class="row"><button type="button" data-a="open">'+(user?'Account bekijken':'Inloggen')+'</button></div></div>';
 if(uitCode()&&!rolNu)h+='<p class="note acc-uit" style="border-left:4px solid var(--acc,#facc15);padding-left:8px">'+(user?'&#9203; Je uitnodiging als trainer is ontvangen. Zodra de beheerder je toegang geeft, zie je bij Mijn team je spelers, kaarten en de Leerlijn.':'Je bent uitgenodigd als trainer. Log hieronder in met Google of e-mail om de uitnodiging aan te nemen.')+'</p>';
 if(user){
  h+='<p class="note acc-on">&#9729; Ingelogd als '+esc(user.email)+'. Je favoriete teams en bewaarde trainingen staan in je account; je ziet ze op elk apparaat waar je inlogt.</p>'
   +(user.bevestigd?'':'<p class="note acc-bev" style="border-left:4px solid #f59e0b;padding-left:8px">Bevestig nog je e-mailadres: klik op de link in de mail die we naar '+esc(user.email)+' stuurden. Pas daarna kun je je aanmelden bij je team, of als trainer toegang krijgen.</p>'+mailHulp()+'<div class="row"><button type="button" data-a="bevok">Ik heb bevestigd</button><button type="button" data-a="bevnog">Stuur de mail opnieuw</button></div>')
   +'<div class="row">'+(window.vvwWieBen?'<button type="button" data-a="rollen">Mijn rollen</button>':'')+'<button type="button" data-a="uit">Uitloggen</button><button type="button" data-a="info">'+(open?'Minder':'Wat wordt er bewaard?')+'</button></div>';
  if(open)h+='<div class="note acc-info"><p>Online staan alleen de namen en de inhoud van je bewaarde trainingen, je favoriete teams, je opbouw-sjablonen, de koppeling met je eigen team (teamnaam en voornamen van je spelers; bij een team dat de beheerder aan je koppelt ook gedeeld met de andere trainers van dat team) en je spelervolgkaarten (voornaam, team, datum en beoordelingen), in een eigen opslag die alleen jij met je Google-account kunt openen. Andere trainers zien ze niet. De beheerder van de app ziet alleen je naam, e-mailadres en wanneer je laatst inlogde, zodat hij je toegang tot de Leerlijn kan geven. De opslag staat bij Google Firebase in Nederland.</p>'
   +'<div class="row"><button type="button" data-a="wis">Mijn online gegevens wissen</button></div></div>';
 }else{
  h+='<p class="acc-kies"><b>Inloggen of account maken</b><br><span>Kies hoe je wilt inloggen. Heb je geen Google-account? Maak gewoon een account met je e-mailadres en een wachtwoord.</span></p>'+(home?'':waarom())
   +'<div class="row"><button type="button" class="acc-g" data-a="in">Doorgaan met Google</button></div><p class="acc-of">of met e-mail</p>'
   +('<form class="acc-mail" novalidate>'+(mailNieuw?'<input type="text" name="n" autocomplete="given-name" placeholder="Je voornaam" aria-label="Je voornaam" maxlength="40" value="'+esc(mailNaam)+'">':'')+'<input type="email" name="m" autocomplete="username" placeholder="E-mailadres" aria-label="E-mailadres" maxlength="120" value="'+esc(mailAdres)+'">'
    +'<input type="password" name="w" autocomplete="current-password" placeholder="Wachtwoord (nieuw: minstens 8 tekens)" aria-label="Wachtwoord" maxlength="100" value="'+esc(mailWw)+'">'
    +'<div class="row"><button type="submit" data-m="in">Inloggen</button><button type="button" data-m="nieuw">Account maken</button><button type="button" class="lnk" data-m="reset">Wachtwoord vergeten</button></div>'
    +(mailMsg?'<p class="note">'+esc(mailMsg)+'</p>':'')+'<p class="note acc-hint">Nieuw hier? Vul je e-mailadres en een wachtwoord in en tik op Account maken. Daarna kun je altijd Inloggen.</p></form>')
   +'<p class="note">'+(home?(window.VVW&&VVW.speler&&VVW.speler()?'Trainer? Log in om de trainingen en oefeningen te zien. ':'')+'Log in om je favoriete teams en bewaarde trainingen op je telefoon, tablet en computer te hebben. Zonder inloggen blijft alles op dit apparaat.':'Zonder inloggen staan je bewaarde trainingen alleen op dit apparaat. Met inloggen heb je ze op je telefoon, tablet en computer.')+'</p>';
 }
 return h+(fout?'<p class="note acc-warn">'+esc(fout)+'</p>'+(opnieuw&&!user?'<div class="row"><button type="button" data-a="opnieuw">Opnieuw proberen</button></div>':''):'');
}
function ui(){
 if(!window.vvwFire)return;
 try{kopKnop();}catch(e){}
 try{uitn();}catch(e){}
 try{if(window.vvwOnboarding)vvwOnboarding.ververs();}catch(e){}
 ['saved','s_saved'].forEach(id=>{
  const lijst=document.getElementById(id);
  if(lijst&&!document.getElementById(id+'_acc')){const el=document.createElement('div');el.id=id+'_acc';el.className='acc noprint';lijst.insertAdjacentElement('afterend',el);}
 });
 ['hm_acc','saved_acc','s_saved_acc','dlg_acc'].forEach(id=>{
  const el=document.getElementById(id);if(!el)return;
  el.innerHTML=html(id==='hm_acc');
  // nieuwe Home (home2.js): inloggen staat al bovenin; de kaart alleen als je nog iets moet doen
  if(id==='hm_acc')el.style.display=nieuweHome()&&(bezig||el.querySelector('.acc-r'))?'none':'';
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
   if(a==='open')dlgOpen();else if(a==='in')start(true);else if(a==='opnieuw')start(false);else if(a==='mail'){mailOpen=!mailOpen;mailMsg='';ui();}else if(a==='uit')uitloggen();else if(a==='rollen'){if(window.vvwWieBen)vvwWieBen.open();}else if(a==='info'){open=!open;ui();}else if(a==='wis')wissen(b);
   else if(a==='bevnog'){window.vvwFire.bevestig().then(()=>melding(mailWeer()),e=>melding(mailWeer(e||{})));}
   else if(a==='bevok'){window.vvwFire.ververs().then(ok=>{if(ok&&user){user.bevestigd=true;if(dlgBev)dlgDicht();try{localStorage.removeItem(AANK);}catch(e){}rol(user,false);ui();melding('E-mailadres bevestigd');}else melding('Nog niet bevestigd: klik eerst op de link in de mail');},()=>melding('Controleren lukt nu niet, probeer het opnieuw'));}});
  const f=el.querySelector('.acc-mail');
  if(f){const doe=m=>{mailAdres=f.m.value.trim();mailWw=f.w.value;if(f.n)mailNaam=f.n.value;mailActie(m,mailAdres,mailWw,mailNaam);if(m==='nieuw'&&mailNieuw&&!mailNaam.trim()){const i=el.querySelector('.acc-mail [name=n]');if(i)i.focus();}};f.onsubmit=e=>{e.preventDefault();doe('in');};f.querySelectorAll('button[type=button][data-m]').forEach(b=>b.onclick=()=>doe(b.dataset.m));}
 });
}
// ---------- uitnodiging om een account te maken (1.66) ----------
const UITNK='vvw.uitn';
const WAAROM=[['\u{1F3D0}','Meld je aan bij je team (speler of ouder): programma, opkomst invullen, rijden &amp; wassen en berichten van je trainer.'],
 ['\u2B50','Je favoriete teams en bewaarde trainingen staan op je telefoon, tablet en computer.'],
 ['\u{1F3C6}','Doe mee met Net-duik, Club-Toto, de stem op de speler van de wedstrijd en de thuis-challenge.'],
 ['\u{1F393}','Trainer? Zie de trainingen en oefeningen zodra de beheerder je toegang geeft.']];
function waarom(){return '<ul class="acc-waarom">'+WAAROM.map(r=>'<li><span aria-hidden="true">'+r[0]+'</span><span>'+r[1]+'</span></li>').join('')+'</ul>';}
function uitnWeg(){try{const t=+localStorage.getItem(UITNK)||0;return Date.now()-t<7*864e5;}catch(e){return false;}}
const nieuweHome=()=>!!(window.vvwHome2&&vvwHome2.aan());
function uitn(){
 const el=document.getElementById('hm_uitn');if(!el)return;
 if(user||bezig||aan.get()||(uitnWeg()&&!nieuweHome())){el.style.display='none';el.innerHTML='';return;}
 el.style.display='';
 el.innerHTML=nieuweHome()?'<div class="v-kaart"><button type="button" class="v-regel" data-u="m"><span><b>Speel je bij ons, of je kind?</b><small>Maak gratis een account</small></span><svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>':'<div class="acc-r"><p><b>Speel je bij ons, of je kind?</b>Maak gratis een account en zie meteen je eigen team.</p><div class="row"><button type="button" class="acc-g" data-u="m">Account maken</button><button type="button" data-u="n">Niet nu</button></div></div>';
 el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=b.dataset.u;
  if(u==='m'){mailOpen=true;dlgOpen();}
  else{try{localStorage.setItem(UITNK,String(Date.now()));}catch(e){}uitn();}});
}
// ---------- inlogknop in de kop + keuzescherm (december 2026) ----------
let dlgEl=null,dlgBegin=false,dlgBev=false,kopB=null; // dlgBev: scherm staat open om op de bevestigingsmail te wijzen
function dlgDicht(){dlgBev=false;if(dlgEl){dlgEl.remove();dlgEl=null;document.removeEventListener('keydown',dlgKey);}}
function dlgKey(e){if(e.key==='Escape')dlgDicht();}
function dlgOpen(){
 if(dlgEl)return;dlgBegin=!!user;
 dlgEl=document.createElement('div');dlgEl.className='acc-dlg noprint';dlgEl.setAttribute('role','dialog');dlgEl.setAttribute('aria-modal','true');dlgEl.setAttribute('aria-label',user?'Mijn account':'Inloggen');
 dlgEl.innerHTML='<div class="acc-box"><button type="button" class="acc-x" aria-label="Sluiten">&times;</button><div id="dlg_acc" class="acc"></div></div>';
 dlgEl.onclick=e=>{if(e.target===dlgEl)dlgDicht();};
 dlgEl.querySelector('.acc-x').onclick=dlgDicht;
 document.body.appendChild(dlgEl);document.addEventListener('keydown',dlgKey);
 ui();
}
function kopKnop(){
 const hd=document.querySelector('header');if(!hd)return;
 if(!kopB){kopB=document.createElement('button');kopB.type='button';kopB.className='acc-kop noprint';kopB.onclick=dlgOpen;
  const t=hd.querySelector('.thm');if(t)hd.insertBefore(kopB,t);else hd.appendChild(kopB);}
 if(user){const n=voornaam(user)||'?';kopB.className='acc-kop noprint ingelogd';
  kopB.innerHTML='<span class="acc-av" aria-hidden="true">'+esc(n.charAt(0).toUpperCase())+'</span><span class="acc-tx"><b>'+esc(n)+'</b><small>'+esc(user.email||'Mijn account')+'</small></span><span class="acc-chev" aria-hidden="true"></span>';
  kopB.title='Mijn account ('+(user.email||'')+')';kopB.setAttribute('aria-label','Mijn account');}
 else{kopB.className='acc-kop noprint';
  kopB.innerHTML='<span class="acc-av" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/></svg></span><span class="acc-tx"><b>Inloggen</b><small>Online bewaren</small></span><span class="acc-chev" aria-hidden="true"></span>';
  kopB.title='Inloggen of account maken';kopB.setAttribute('aria-label','Inloggen of account maken');}
 if(dlgEl&&!dlgBegin&&user)dlgDicht(); // net ingelogd: scherm sluiten
}

window.vvwAcc={
 dlg:dlgOpen,
 ui,mailHulp,mailWeer,
 aan:()=>!!user,
 // ingelogde gebruiker {uid, email, naam, bevestigd} of null (wieben.js)
 gebruiker:()=>user,
 trainerVerzoek,trainerGevraagdTeams:tvLees,
 rolOpnieuw:()=>user?rol(user,false):Promise.resolve(),
 voornaam:()=>user?voornaam(user):'',
 eigenNaam,zetNaam,naamOveral,
 // voor de onboarding (onboard.js): inloggen, account maken en e-mailadres bevestigen in een eigen scherm
 login:()=>start(true),mail:mailActie,mailFout:()=>mailMsg,mailWis:()=>{mailMsg='';},fout:()=>fout,bezig:()=>bezig,rolBezig:()=>rolN>0,
 async bevestigdNu(){const u=user;if(!u)return false;if(!u.bevestigd){if(!await bevestigdCheck(u)||u!==user)return false;ui();await rol(u,false);herteken();}return true;},
 // uitnodiging als trainer ontvangen (link van de beheerder)? trainerGevraagd: staat er een aanmelding als trainer?
 uitnodiging:()=>!!uitCode(),
 trainerGevraagd:()=>{if(!user)return false;try{const st=JSON.parse(localStorage.getItem(AANK)||'{}');return st.uid===user.uid&&!!st.ja;}catch(e){return false;}},
 // aanroepen na bewaren of verwijderen van een training
 // geeft (als belofte) true = staat online, false = alleen op dit apparaat, null = niet ingelogd
 // meerdere aanroepen in dezelfde tik (training bewaren + delen met het team) worden één keer schrijven
 bewaard(){if(user)return bewaarT||(bewaarT=Promise.resolve().then(()=>{bewaarT=null;return schrijf();}));if(aan.get()){vuil.set(true);return Promise.resolve(false);}return Promise.resolve(null);}
};
if(aan.get())start(false);else ui();
})();
