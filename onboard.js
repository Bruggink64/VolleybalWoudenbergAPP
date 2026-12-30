// onboard.js – onboarding na een uitnodigingslink (december 2026).
// Wie een link van een trainer of de beheerder opent, krijgt één doorlopend scherm met het team al ingevuld:
//   welkom > account (inloggen, zo nodig e-mailadres bevestigen) > gegevens (inschrijven bij het team) > meldingen en app
//   op het beginscherm > klaar, met de rondleiding (rondleiding.js).
// Links (gemaakt in spelers.js, mijn.js, teambeheer.js en suggestie.js):
//   #speler=<code>&t=<team>&r=<rol>   speler- of ouder-link: meteen erbij, zonder akkoord. t en r zijn alleen voor de tekst vóór het
//                                     inloggen; na het inloggen telt wat er in spelerlinks/<code> staat (de Firestore-regels ook)
//   #team=<team> en #ouders=<team>    aanmelden, de trainer geeft daarna akkoord
//                                     jeugd en mini's: een ouder opent ook wel eens de speler-link. Daarom vraagt de stap Gegevens dan eerst
//                                     'Wie ben je?' (o.wil). Kiest iemand ouder, dan vult die de naam van het kind in en geeft de trainer akkoord
//   #uitnodiging=<code>&t=<team>      trainer; het koppelen zelf doet account.js (rol)
// Op dit apparaat: vvw.onboarding {soort, code, team, rol, t, gezien, later, fase, status}. Zo gaat hij verder waar je was,
// ook als je tussendoor de app sluit om je e-mailadres te bevestigen. 'Later' = niet meer vanzelf openen, wel een kaart bij Mijn.
// Zolang er een uitnodiging loopt, blijft 'Wie ben je?' (wieben.js) weg: die vraagt hetzelfde.
(function(){
'use strict';
const esc=VVW.esc,K='vvw.onboarding',UK='vvw.uitnodiging',OUD='vvw.spelerlink',GELDIG=30*864e5;
const LS=k=>VVW.lsGet(k,''),zetLS=(k,v)=>VVW.lsSet(k,v);
const msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const A=()=>window.vvwAcc||null,S=()=>window.vvwSpelers||null,P=()=>window.vvwPush||null,I=()=>window.vvwInstall||null;
const schoon=(x,n)=>String(x||'').trim().replace(/\s+/g,' ').slice(0,n||40);
const jeugd=n=>!!(S()&&S().jeugd(n));
const club=()=>{try{return window.HM&&HM.teams?HM.teams():[];}catch(e){return [];}};
const isTrainer=()=>!!LS('vvw.rol');
const trTeams=()=>{const a=VVW.get('vvw.teams.toegewezen',[]);return Array.isArray(a)?a:[];};

let o=null;          // de lopende uitnodiging (zie hierboven)
let info=null;       // na het inloggen: {laden}|{weg}|{oud}|{fout}|{st: status van mijn aanmelding}
let v=leegV();       // wat er in de velden staat (blijft staan bij opnieuw tekenen)
let dlg=null,bezig=false,fout='',sleutel='',mailTijd=0;
function leegV(){return {nieuw:true,m:'',w:'',vn:'',n:null,k:'',nr:''};}
function lees(){
 const x=VVW.get(K,null);if(x&&x.soort&&Date.now()-(x.t||0)<GELDIG)return x;
 if(x)VVW.put(K,null);
 // een speler-link die vóór de onboarding (1.74) is geopend maar nog niet gebruikt
 const c=LS(OUD);if(c){zetLS(OUD,null);const y={soort:'speler',code:c,team:'',rol:'',t:Date.now(),later:1};VVW.put(K,y);return y;}
 return null;
}
const bewaar=()=>VVW.put(K,o);
// speler-link van een jeugd- of miniteam: eerst vragen of je zelf speelt of ouder bent
const vraagWie=()=>o.soort==='speler'&&o.rol!=='ouder'&&jeugd(o.team);
// een speler-link geeft alleen spelers meteen toegang (Firestore-regels): een ouder meldt zich daarmee aan zonder code
const code=()=>o.wil==='ouder'?'':o.code||'';
function wis(){o=null;info=null;v=leegV();VVW.put(K,null);}

// ---------- de link ----------
function vanLink(){
 const h=location.hash||'';let n=null,m;
 const wat=q=>{try{const p=new URLSearchParams(q||'');return {t:schoon(p.get('t')),r:p.get('r')==='ouder'?'ouder':p.get('r')==='speler'?'speler':''};}catch(e){return {t:'',r:''};}};
 if((m=/^#speler=([A-Za-z0-9]{16,32})(?:&(.*))?$/.exec(h))){const w=wat(m[2]);n={soort:'speler',code:m[1],team:w.t,rol:w.r};}
 else if((m=/^#uitnodiging=([A-Za-z0-9]{16,32})(?:&(.*))?$/.exec(h)))n={soort:'trainer',code:m[1],team:wat(m[2]).t,rol:'trainer'};
 else if((m=/^#(team|ouders)=(.{1,120})$/.exec(h))){let t='';try{t=schoon(decodeURIComponent(m[2]));}catch(e){}n={soort:'team',team:t,rol:m[1]==='ouders'?'ouder':jeugd(t)?'':'speler'};}
 if(!n)return false;
 try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
 if(n.soort==='team'){
  const C=club();
  if(!n.team||(C.length&&!C.includes(n.team))||(n.rol==='ouder'&&!jeugd(n.team))){msg('Deze teamlink klopt niet. Vraag je trainer om een nieuwe.');return true;}
  if(isTrainer()){msg('Dit is de link voor '+(n.rol==='ouder'?'ouders':'spelers')+' van '+n.team+'. Als trainer hoef je je niet aan te melden');return true;}
 }
 if(n.soort==='trainer'){const al=LS(UK)===n.code;zetLS(UK,n.code);if(!al&&A()&&A().aan())A().rolOpnieuw();}
 o=Object.assign(n,{t:Date.now()});info=null;v=leegV();fout='';bewaar();
 return true;
}

// ---------- welke stap ----------
function stap(){
 if(o.fase)return o.fase; // meld of klaar: ingeschreven
 if(!o.gezien)return 'welkom';
 const u=A().gebruiker();
 if(!u)return 'login';
 if(!u.bevestigd)return 'mail';
 return o.soort==='trainer'?'koppel':'naam';
}
const STAPPEN=()=>o.soort==='trainer'?['Welkom','Account','Meldingen','Klaar']:['Welkom','Account','Gegevens','Meldingen','Klaar'];
const PLEK={welkom:'Welkom',login:'Account',mail:'Account',koppel:'Account',naam:'Gegevens',meld:'Meldingen',klaar:'Klaar'};

// ---------- schermen ----------
const team=()=>o.team||'je team';
const knop=(w,t,geel)=>'<button type="button"'+(geel?' class="obgo"':'')+' data-w="'+w+'"'+(bezig?' disabled':'')+'>'+t+'</button>';
const later='<button type="button" class="oblnk" data-w="later">Later</button>';
const foutHtml=t=>t?'<p class="obfout" role="alert">'+esc(t)+'</p>':'';
const punten=L=>'<ul class="oblijst">'+L.map(([i,t])=>'<li><span aria-hidden="true">'+i+'</span><span>'+t+'</span></li>').join('')+'</ul>';
const WAT={
 speler:[['📅','Programma, uitslagen en stand van je team'],['✅','Laat weten of je bij de training bent'],['📣','Berichten en opstelling van je trainer'],['🎮','Doe mee met Net-duik en Club-Toto']],
 ouder:[['📅','Programma, uitslagen en stand van het team van je kind'],['🚗','Zie wanneer je rijdt of de shirts wast, en ruil met andere ouders'],['📣','Berichten van de trainer']],
 trainer:[['📋','Kant-en-klare trainingen met animaties van elke oefening'],['👥','Je spelers, opkomst en opstelling per set'],['📣','Berichten en meldingen naar je team']]};
// iPhone in Safari: de app op het beginscherm heeft een eigen opslag. Eerst inloggen en dan installeren = twee keer inloggen.
// Daarom: uitnodiging kopiëren, app op het beginscherm, daar plakken (alles.js) en dan pas inloggen.
const linkVan=()=>location.origin+location.pathname+(o.soort==='team'?'#'+(o.rol==='ouder'?'ouders':'team')+'='+encodeURIComponent(o.team):'#'+(o.soort==='trainer'?'uitnodiging':'speler')+'='+o.code+(o.team?'&t='+encodeURIComponent(o.team):'')+(o.soort==='speler'&&o.rol?'&r='+o.rol:''));
const eerstApp=()=>!!P()&&P().kan()==='ios-beginscherm'&&!appLos()&&!A().gebruiker();
let gekopieerd=false;
const appHtml=()=>'<section class="obvak"><b>\u{1F4F1} Zet eerst de app op je beginscherm</b><p>Dan hoef je maar één keer in te loggen en kun je meldingen krijgen.</p><ol class="obnrs"><li>'+knop('kopieer',gekopieerd?'\u2713 Uitnodiging gekopieerd':'Kopieer je uitnodiging',!gekopieerd)+'</li><li>Tik in Safari op <b>Deel</b> (vierkantje met pijl omhoog) en kies <b>Zet op beginscherm</b>.</li><li>Open de app vanaf je beginscherm en plak daar je uitnodiging.</li></ol>'+foutHtml(fout)+'</section>';
const wieHtml=()=>'<div class="obkies">'
  +'<button type="button" class="obk" data-rol="speler"><span aria-hidden="true">🏐</span><span><b>Speler</b><small>Ik speel in '+esc(o.team)+'</small></span></button>'
  +'<button type="button" class="obk" data-rol="ouder"><span aria-hidden="true">👨‍👩‍👧</span><span><b>Ouder</b><small>Mijn kind speelt in '+esc(o.team)+'</small></span></button></div>';
function welkomHtml(){
 const kies=o.soort==='team'&&!o.rol,u=A().gebruiker();
 const als=vraagWie()?'':o.rol==='trainer'?'als trainer':o.rol==='ouder'?'als ouder':o.rol==='speler'?'als speler':'';
 let h='<h2>Welkom'+(o.team?' bij '+esc(o.team):'')+'!</h2><p class="obsub">Je bent uitgenodigd'+(als?' '+als:'')+' in de app van VV Woudenberg.'+(u?'':' Je maakt een gratis account en hoort daarna bij je team. Dat duurt ongeveer een minuut.')+'</p>';
 if(kies)return h+'<h3>Wie ben je?</h3>'+wieHtml()+'<div class="obact">'+later+'</div>';
 if(eerstApp())return h+appHtml()+'<div class="obact">'+knop('start','Liever hier in Safari verder')+later+'</div>';
 return h+punten(WAT[o.rol]||WAT.speler)+'<div class="obact">'+knop('start','Aan de slag',1)+later+'</div>';
}
function loginHtml(){
 const a=A();
 if(a.bezig())return '<h2>Even inloggen</h2><p class="obsub">Een moment geduld&hellip;</p>';
 const f=a.mailFout()||a.fout();
 return '<h2>'+(v.nieuw?'Maak je account':'Inloggen')+'</h2><p class="obsub">Met je account blijf je bij '+esc(team())+' ingeschreven, ook op een andere telefoon.</p>'
  +'<button type="button" class="obgoogle" data-w="google">Doorgaan met Google</button><p class="obof">of met je e-mailadres</p>'
  +'<form class="obform" novalidate>'+(v.nieuw?'<label>Je voornaam<input name="vn" maxlength="40" autocomplete="given-name" value="'+esc(v.vn)+'"></label>':'')+'<label>E-mailadres<input type="email" name="m" autocomplete="username" maxlength="120" value="'+esc(v.m)+'"></label>'
  +'<label>'+(v.nieuw?'Kies een wachtwoord (minstens 8 tekens)':'Wachtwoord')+'<input type="password" name="w" autocomplete="'+(v.nieuw?'new-password':'current-password')+'" maxlength="100" value="'+esc(v.w)+'"></label>'
  +foutHtml(f)+'<button type="submit" class="obgo">'+(v.nieuw?'Account maken':'Inloggen')+'</button></form>'
  +'<div class="obact"><button type="button" class="oblnk" data-w="wissel">'+(v.nieuw?'Ik heb al een account':'Ik heb nog geen account')+'</button>'+(v.nieuw?'':'<button type="button" class="oblnk" data-w="reset">Wachtwoord vergeten</button>')+later+'</div>'
  +'<p class="obklein">We bewaren je naam, je e-mailadres en bij welk team je hoort.</p>';
}
function mailHtml(){
 const a=A(),e=a.gebruiker().email||'';
 return '<h2>Bevestig je e‑mailadres</h2><p class="obsub">We hebben een mail gestuurd naar <b>'+esc(e)+'</b>. Tik op de link in die mail en kom dan terug naar dit scherm. Je gaat vanzelf verder.</p>'
  +(a.mailHulp?a.mailHulp(e):'<p class="obsub">Geen mail gezien? Kijk ook in je spam.</p>')+foutHtml(fout)
  +'<div class="obact">'+knop('bevok','Ik heb bevestigd',1)+knop('bevnog','Stuur de mail opnieuw')+later+'</div>';
}
function naamHtml(){
 if(!info||info.laden)return '<h2>Even kijken&hellip;</h2><p class="obsub">We zoeken je uitnodiging op.</p>';
 if(info.fout)return '<h2>Dat lukte niet</h2><p class="obsub">Je uitnodiging ophalen lukt nu niet. Controleer je internet.</p><div class="obact">'+knop('opnieuw','Probeer opnieuw',1)+later+'</div>';
 if(info.weg||info.oud)return '<h2>Deze link werkt niet meer</h2><p class="obsub">De link is '+(info.oud?'ouder dan 30 dagen':'ingetrokken of niet helemaal gekopieerd')+'. Vraag je trainer om een nieuwe. Je account is wel klaar.</p><div class="obact">'+knop('stop','Naar de app',1)+'</div>';
 if(info.st==='nee')return '<h2>Je aanmelding is geweigerd</h2><p class="obsub">De trainer van '+esc(team())+' heeft je aanmelding eerder geweigerd. Klopt dat niet? Vraag het aan de trainer.</p><div class="obact">'+knop('stop','Naar de app',1)+'</div>';
 if(vraagWie()&&!o.wil)return '<h2>Wie ben je?</h2><p class="obsub">Zo weet de trainer van '+esc(team())+' of je zelf speelt, of van wie je de ouder bent.</p>'+wieHtml()+'<div class="obact">'+later+'</div>';
 if(v.n===null)v.n=A().eigenNaam();
 const ou=o.rol==='ouder';
 return '<h2>Schrijf je in bij '+esc(team())+'</h2><p class="obsub">'+(ou?'Vul je eigen voornaam in en die van je kind.'+(o.wil&&!code()?' De trainer geeft daarna akkoord.':''):'Zo weet je trainer wie je bent.')+'</p>'
  +'<form class="obform" novalidate><label>Je voornaam<input name="n" maxlength="40" autocomplete="given-name" value="'+esc(v.n)+'"></label>'
  +(ou?'<label>Voornaam van je kind<input name="k" maxlength="40" autocomplete="off" value="'+esc(v.k)+'"><small>Twee kinderen in dit team? Vul ze allebei in, bijvoorbeeld Anna en Bo.</small></label>'
   :'<label>Rugnummer (mag leeg blijven)<input name="nr" inputmode="numeric" maxlength="2" autocomplete="off" value="'+esc(v.nr)+'"></label>')
  +foutHtml(fout)+'<button type="submit" class="obgo"'+(bezig?' disabled':'')+'>'+(bezig?'Inschrijven&hellip;':'Schrijf me in')+'</button></form><div class="obact">'+(o.wil&&o.code?'<button type="button" class="oblnk" data-w="wie">Toch '+(ou?'speler':'ouder')+'?</button>':'')+later+'</div>';
}
// trainer: account.js koppelt; hier alleen wachten en de uitkomst tonen
function koppelStand(){
 if(A().rolBezig())return 'bezig';
 const id=S().teamId;
 if(!LS(UK))return isTrainer()&&(!o.team||trTeams().some(t=>id(t)===id(o.team)))?'ok':'weg';
 return 'fout';
}
function koppelHtml(){
 const s=koppelStand();
 if(s==='weg')return '<h2>Deze link werkt niet meer</h2><p class="obsub">Een trainerlink werkt één keer en 14 dagen. Vraag om een nieuwe. Je account is wel klaar.</p><div class="obact">'+knop('stop','Naar de app',1)+'</div>';
 if(s==='fout')return '<h2>Koppelen lukt nu niet</h2><p class="obsub">Controleer je internet en probeer het opnieuw. Is de link ouder dan 14 dagen? Vraag dan om een nieuwe.</p><div class="obact">'+knop('koppel','Probeer opnieuw',1)+later+'</div>';
 return '<h2>Even koppelen&hellip;</h2><p class="obsub">We maken je trainer van '+esc(team())+'.</p>';
}
// meldingen en beginscherm: alleen tonen wat op dit toestel kan en nog niet gedaan is
const pushAan=()=>{const p=P();return !!p&&(o.status==='nieuw'?p.akkoordStaatAan(o):o.rol==='trainer'?p.apparaatStaatAan('pushtrainer'):p.staatAan(o.team));};
const pushKan=()=>!!P()&&P().kan()==='ok';
const appLos=()=>!I()||I().los();
const meldNodig=()=>(pushKan()&&!pushAan())||!appLos();
function meldHtml(){
 const wat=o.rol==='trainer'?'de avond voor een wedstrijd, en als een speler of ouder op je akkoord wacht':o.rol==='ouder'?'de avond voor een wedstrijd, bij een bericht van de trainer en als er een rij- of wasbeurt vrijkomt':'de avond voor een wedstrijd, bij een bericht van je trainer en als je je opkomst nog moet invullen';
 const wacht=o.status==='nieuw';
 let h='<h2>'+(wacht?'Je aanmelding is verstuurd':'Je hoort bij '+esc(team())+'!')+'</h2><p class="obsub">'+(wacht?'De trainer van '+esc(team())+' geeft nog akkoord. Daar hoef je niet op te wachten: de app kun je nu al gebruiken.':(o.akkoord?(o.rol==='trainer'?'De beheerder':'Je trainer')+' heeft akkoord gegeven. ':'')+'Nog even dit, dan mis je niets.')+'</p>';
 if(pushKan())h+='<section class="obvak"><b>🔔 Meldingen</b><p>Een melding '+(wacht?'zodra er akkoord is':wat)+'.</p>'+(pushAan()?'<p class="obok">'+(wacht?'Je krijgt een melding zodra er akkoord is':'Meldingen staan aan')+'</p>':knop('push',bezig?'Even geduld&hellip;':wacht?'Stuur me een melding bij akkoord':'Zet meldingen aan',1))+foutHtml(fout)+'</section>';
 if(!appLos())h+='<section class="obvak"><b>📱 Zet de app op je beginscherm</b>'+(I().kan()?'<p>Dan opent hij als een gewone app.</p>'+knop('install','Installeer als app',!pushKan()||pushAan()):'<p>'+I().uitleg()+'</p>')
  +(P()&&P().kan()==='ios-beginscherm'?'<p>Open de app daarna vanaf je beginscherm en log daar nog één keer in. Dan kun je bij Meer ook meldingen aanzetten.</p>':'')+'</section>';
 return h+'<div class="obact">'+knop('verder','Verder',!meldNodig())+'</div>';
}
function klaarHtml(){
 const wacht=o.status==='nieuw',R=window.vvwRondleiding,al=o.akkoord&&!!R&&R.isGezien(); // rondleiding al gedaan tijdens het wachten
 return '<h2>'+(wacht?'Bijna klaar!':'Klaar!')+'</h2><p class="obsub">'+(wacht?'De trainer van '+esc(team())+' geeft nog akkoord. Daarna zie je bij Mijn alles van je team. De app kun je nu al gebruiken.'
   :o.rol==='trainer'?'Je bent trainer van '+esc(team())+'. Je team staat bij Mijn.'
   :'Je staat ingeschreven als '+(o.rol==='ouder'?'ouder':'speler')+' bij '+esc(team())+'. Je team staat bij Mijn'+(isTrainer()?'; tik daar op Als '+(o.rol==='ouder'?'ouder':'speler'):'')+'.')+'</p>'
  +(al?'':'<p class="obsub">In de rondleiding laten we je in een paar stappen zien waar alles staat.</p>')
  +'<div class="obact">'+(al?knop('mijn','Naar mijn team',1):knop('tour','Start de rondleiding',1)+knop('mijn','Sla over'))+'</div>';
}
const HTML={welkom:welkomHtml,login:loginHtml,mail:mailHtml,naam:naamHtml,koppel:koppelHtml,meld:meldHtml,klaar:klaarHtml};

function css(){
 if(document.getElementById('obCss'))return;const c=document.createElement('style');c.id='obCss';
 c.textContent='dialog.ob{border:0;padding:0;width:min(520px,100vw);max-width:100vw;max-height:100dvh;border-radius:18px;background:var(--card,#101a2c);color:var(--ink,#e8eefc)}'
 +'dialog.ob::backdrop{background:rgba(5,10,20,.8)}'
 +'@media (max-width:640px){dialog.ob{width:100vw;height:100dvh;border-radius:0!important}}'
 +'.ob .obin{padding:calc(20px + env(safe-area-inset-top)) 22px calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:16px;min-height:100%;box-sizing:border-box}'
 +'.ob .obbalk{display:flex;gap:6px;margin:0;padding:0;list-style:none}.ob .obbalk li{flex:1;height:5px;border-radius:3px;background:var(--line,#2a3650)}.ob .obbalk li.aan{background:#ffd100}'
 +'.ob .obnu{margin:-8px 0 0;font-size:14px;color:var(--mut,#94a3b8)}'
 +'.ob h2{margin:0;font-size:28px;line-height:1.15}.ob h2:focus{outline:none}.ob h3{margin:0;font-size:17px}.ob p{margin:0}.ob .obsub{font-size:16px;line-height:1.5;color:var(--mut,#94a3b8)}.ob .obsub b{color:var(--ink,#e8eefc);overflow-wrap:anywhere}'
 +'.ob .oblijst{list-style:none;margin:4px 0;padding:0;display:grid;gap:14px}.ob .oblijst li{display:flex;gap:14px;align-items:flex-start;font-size:16px;line-height:1.4}.ob .oblijst li>span:first-child{font-size:22px;line-height:1.1;flex:none}'
 +'.ob .obkies{display:grid;gap:10px}.ob .obk{display:flex;align-items:center;gap:14px;text-align:left;width:100%;padding:16px;border-radius:14px;border:2px solid var(--line,#2a3650);background:transparent;color:inherit;font:inherit;cursor:pointer}.ob .obk>span:first-child{font-size:28px;line-height:1}.ob .obk b{display:block;font-size:18px}.ob .obk small{font-size:14px;color:var(--mut,#94a3b8)}'
 +'.ob button{min-height:48px}.ob .obgo,.ob .obgoogle{background:#ffd100;color:#111;border-color:#ffd100;font-weight:700}.ob .obgoogle{width:100%;background:#fff;border-color:#bbb}'
 +'.ob .obof{text-align:center;font-size:14px;color:var(--mut,#94a3b8)}'
 +'.ob .obform{display:flex;flex-direction:column;gap:12px;margin:0}.ob .obform label{display:flex;flex-direction:column;gap:5px;font-size:14px;color:var(--mut,#94a3b8)}.ob .obform input{font-size:16px;width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid var(--line,#2a3650);background:rgba(127,127,127,.08);color:var(--ink,#e8eefc);min-height:48px}.ob .obform small{font-size:14px}.ob .obform input[name=nr]{width:110px}'
 +'.ob .obact{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:auto;padding-top:8px}.ob .obact .obgo{flex:1 1 100%}.ob .oblnk{background:none;border:0;box-shadow:none;color:var(--mut,#94a3b8);text-decoration:underline;padding:8px 4px}'
 +'.ob .obvak{border:1px solid var(--line,#2a3650);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.45}.ob .obvak>b{font-size:17px}.ob .obok{font-weight:700;color:#22c55e}'
 +'.ob .obfout{border-left:4px solid #f59e0b;padding:8px 10px;background:rgba(245,158,11,.1);border-radius:6px;font-size:15px}.ob .obnrs{margin:0;padding-left:22px;display:grid;gap:12px}.ob .obklein{font-size:14px;color:var(--mut,#94a3b8)}';
 document.head.appendChild(c);
}
function teken(){
 if(!dlg||!dlg.open||!o)return;
 const s=stap(),L=STAPPEN(),i=L.indexOf(PLEK[s]),anders=dlg.dataset.stap!==s;
 leesV();
 dlg.innerHTML='<div class="obin"><ul class="obbalk" aria-hidden="true">'+L.map((_,j)=>'<li'+(j<=i?' class="aan"':'')+'></li>').join('')+'</ul>'+(o.akkoord?'':'<p class="obnu">Stap '+(i+1)+' van '+L.length+'</p>')+HTML[s]()+'</div>';
 dlg.dataset.stap=s;sleutel=maakSleutel();koppel();
 if(anders){dlg.scrollTop=0;const h=dlg.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
}
// alleen opnieuw tekenen als er echt iets veranderd is: anders verspringt de cursor tijdens het typen
const maakSleutel=()=>{const s=stap(),a=A();return JSON.stringify([s,a.bezig(),a.mailFout(),a.fout(),s==='koppel'?koppelStand():0,s==='meld'?[pushKan(),pushAan(),appLos(),!!(I()&&I().kan())]:0]);};
function leesV(){const f=dlg.querySelector('.obform');if(f)['m','w','vn','n','k','nr'].forEach(k=>{if(f[k])v[k]=f[k].value;});}
function koppel(){
 const f=dlg.querySelector('.obform');
 if(f){f.onsubmit=e=>{e.preventDefault();leesV();if(stap()==='login')A().mail(v.nieuw?'nieuw':'in',v.m.trim(),v.w,v.vn);else schrijfIn();};
  if(f.nr)f.nr.oninput=()=>{const x=f.nr.value.replace(/\D/g,'').slice(0,2);if(x!==f.nr.value)f.nr.value=x;};}
 dlg.querySelectorAll('[data-rol]').forEach(b=>b.onclick=()=>{o.rol=b.dataset.rol;if(o.code)o.wil=o.rol;o.gezien=1;bewaar();volgende();});
 dlg.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>doe(b.dataset.w));
}
async function doe(w){
 const a=A();fout='';
 if(w==='later'){uitstel();return;}
 if(w==='stop'){wis();sluit();markeer();naar('home');return;}
 if(w==='start'){o.gezien=1;bewaar();volgende();return;}
 if(w==='kopieer'){try{await navigator.clipboard.writeText(linkVan());gekopieerd=true;}catch(e){fout='Kopiëren lukte niet. Kopieer de link uit het bericht van je trainer.';}teken();return;}
 if(w==='google'){a.login();return;}
 if(w==='wissel'){leesV();v.nieuw=!v.nieuw;a.mailWis();teken();return;}
 if(w==='reset'){leesV();a.mail('reset',v.m.trim(),'');return;}
 if(w==='wie'){leesV();o.rol='speler';delete o.wil;bewaar();volgende();return;}
 if(w==='opnieuw'){info=null;volgende();return;}
 if(w==='koppel'){a.rolOpnieuw();return;}
 if(w==='bevok'||w==='bevnog'){bezig=true;teken();
  try{if(w==='bevnog'){await window.vvwFire.bevestig();msg(a.mailWeer?a.mailWeer():'Mail opnieuw verstuurd');}else if(!await a.bevestigdNu())fout='Nog niet bevestigd. Tik eerst op de link in de mail.';}
  catch(e){fout=w==='bevnog'?(a.mailWeer?a.mailWeer(e||{}):'Versturen lukt nu niet. Wacht even en probeer het opnieuw.'):'Controleren lukt nu niet. Probeer het opnieuw.';}
  bezig=false;volgende();return;}
 if(w==='push'){bezig=true;teken();
  try{const p=P(),T=[o.team];
   if(o.status==='nieuw')await p.akkoordAan([o]); // berichten van het team pas na akkoord
   else if(o.rol==='trainer'){await p.apparaatAan('pushtrainer');await p.aan(T);}
   else{for(const s of o.rol==='ouder'?['prik','rij']:['prik','opk'])await p.zetSoort(s,true,T);await p.aan(T);}}
  catch(e){fout=e&&e.code==='geblokkeerd'?'Je hebt meldingen geweigerd. Aanzetten kan nog in de instellingen van je telefoon.':'Meldingen aanzetten lukt nu niet. Je kunt het later doen bij Meer.';}
  bezig=false;teken();return;}
 if(w==='install'){await I().vraag();teken();return;}
 if(w==='verder'){o.fase='klaar';bewaar();teken();return;}
 if(w==='tour'||w==='mijn'){wis();sluit();const R=window.vvwRondleiding;
  if(w==='tour'&&R){naar('home');R();}else{if(R&&R.gezien)R.gezien();naar('mijn');}}
}
const naar=x=>{try{setView(x);scrollTo(0,0);}catch(e){}};

// ---------- inschrijven ----------
function volgende(){
 teken();
 const s=stap();
 if(s==='naam'&&!info)haal();
 if(s==='koppel'&&koppelStand()==='ok')ingeschreven('ok');
}
async function haal(){
 const deze=o;info={laden:1};teken();
 let r;
 try{
  if(o.code){
   const l=await S().leesSpelerLink(o.code);
   if(!l)r={weg:1};
   else{if(S().linkVerlopen(l.tijd))r={oud:1};deze.team=l.team;if(l.rol==='ouder'||!jeugd(l.team))delete deze.wil;deze.rol=deze.wil||l.rol;}
  }
  if(!r){const st=await S().vernieuw(deze.team);if(st.fout)throw new Error(st.fout);r={st:st.status};if((st.status==='ok'||st.status==='nieuw')&&st.rol&&!(deze.code&&st.status==='nieuw'))deze.rol=st.rol;}
 }catch(e){r={fout:1};}
 if(o!==deze)return;
 info=r;bewaar();
 // hoort er al bij, of wacht al op akkoord (met een code hoeft dat akkoord niet meer: dan gewoon inschrijven)
 if(r.st==='ok'||(r.st==='nieuw'&&!o.code)){ingeschreven(r.st);return;}
 teken();
}
async function schrijfIn(){
 if(bezig)return;
 const n=schoon(v.n),k=schoon(v.k),ou=o.rol==='ouder',veld=!n?'n':ou&&!k?'k':'';
 if(veld){fout=veld==='n'?'Vul je voornaam in.':'Vul de voornaam van je kind in.';teken();const f=dlg.querySelector('.obform');if(f)f[veld].focus();return;}
 bezig=true;fout='';teken();
 try{
  // een aanmelding die nog op akkoord wacht: die mag je niet wijzigen, wel weghalen en met de code opnieuw doen
  if(info.st==='nieuw'){await S().afmelden(o.team);info.st='geen';}
  await S().aanmelden(o.team,n,{rol:ou?'ouder':'speler',kind:k,nr:v.nr,code:code()});
  A().zetNaam(n).catch(()=>{});
  bezig=false;ingeschreven(code()?'ok':'nieuw');
 }catch(e){bezig=false;fout=e&&e.status===403?'Inschrijven lukt niet. Misschien is de link net ingetrokken: vraag je trainer om een nieuwe.':'Inschrijven lukt nu niet. Controleer je internet en probeer het opnieuw.';teken();}
}
// 'Wie ben je?' hoeft voor dit account niet meer (wieben.js)
function markeer(){const u=A()&&A().gebruiker();if(!u)return;const w=VVW.get('vvw.wieben',{})||{};w[u.uid]=1;VVW.put('vvw.wieben',w);}
function ingeschreven(status){
 o.status=status;o.fase=meldNodig()?'meld':'klaar';bewaar();markeer();
 if(o.rol!=='trainer'){if(!isTrainer())zetLS('vvw.spelerteam',o.team);S().zetRol(o.rol);S().laadMijn();}
 try{if(VVW.rolCheck)VVW.rolCheck();if(window.vvwHomeTeken)vvwHomeTeken();if(window.mijnVerversen)mijnVerversen();}catch(e){}
 teken();
}

// ---------- openen en sluiten ----------
function open(){
 if(!o||(dlg&&dlg.open))return;
 if(!dlg){css();dlg=document.createElement('dialog');dlg.className='ob noprint';dlg.setAttribute('aria-label','Welkom bij je team');document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{e.preventDefault();if(o)uitstel();else sluit();});
  // dicht met de terugknop van de telefoon (terug.js)
  dlg.addEventListener('close',()=>{if(o)uitstel();});}
 // Firebase vast laden: dan opent het Google-venster direct na de tik en houdt de browser het niet tegen
 try{if(window.vvwFire)window.vvwFire.user().catch(()=>{});}catch(e){}
 dlg.dataset.stap='';dlg.showModal();volgende();
}
function sluit(){if(dlg&&dlg.open)dlg.close();}
function uitstel(){
 if(o.fase){wis();sluit();return;} // al ingeschreven: niets meer te doen
 if(!o.later){o.later=1;bewaar();msg('Prima. Je uitnodiging staat klaar bij Mijn');}
 sluit();try{if(window.mijnVerversen)mijnVerversen();}catch(e){}
}
function verder(){if(!o)return;delete o.later;bewaar();open();}
function akkoord(t,rol){
 const wachtte=o&&o.fase&&o.status==='nieuw'&&S().teamId(o.team)===S().teamId(t);
 if(!wachtte&&(o||document.querySelector('dialog[open],.acc-dlg,.driver-popover')))return false;
 o={soort:rol==='trainer'?'trainer':'team',team:t,rol,status:'ok',akkoord:1,t:Date.now()};fout='';
 if(dlg)dlg.dataset.stap='';ingeschreven('ok');open();return true;
}
// pas openen als het welkomstscherm weg is en de rest van de app er is
function straks(n){if(!o||o.later)return;if(window.__appKlaar&&!document.getElementById('spl')&&!document.querySelector('dialog[open]'))open();else if((n||0)<200)setTimeout(()=>straks((n||0)+1),300);}

window.vvwOnboarding={
 // account.js ui(): er is iets veranderd aan het account
 ververs:()=>setTimeout(()=>{if(dlg&&dlg.open&&o&&maakSleutel()!==sleutel)volgende();},0),
 // account.js rol(): loopt er een uitnodiging? Dan geen 'Wie ben je?'. Net ingelogd na 'Later': verder waar je was
 loopt:inloggen=>{if(!o||(dlg&&dlg.open))return !!o;if(inloggen)delete o.later;bewaar();straks();return true;},
 // mijn.js: kaart bovenaan Mijn zolang de uitnodiging nog niet is gebruikt
 kaart:()=>!o||o.fase?'':'<div class="mj-spa"><b>Uitnodiging voor '+esc(team())+'</b><p>Je bent nog niet klaar met inschrijven.</p><div class="mj-act" style="margin:0"><button type="button" class="mj-2" data-a="obverder">Ga verder</button><button type="button" class="mj-2" data-a="obweg">Weghalen</button></div></div>',
 verder,
 // akkoord.js: de trainer of beheerder heeft akkoord gegeven. true = het scherm is getoond
 akkoord,
 weg:()=>{if(o&&o.soort==='trainer')zetLS(UK,null);wis();}
};
o=lees();
if(!vanLink()&&o&&o.fase==='klaar'){wis();}
straks();
window.addEventListener('hashchange',()=>{if(vanLink()&&o){if(dlg&&dlg.open){dlg.dataset.stap='';volgende();}else straks();}});
// zolang je e-mailadres nog niet bevestigd is: elke 8 seconden (hooguit 10 minuten) kijken of de link in de mail al is gebruikt
setInterval(()=>{if(!dlg||!dlg.open||!o||document.hidden||bezig||stap()!=='mail'){mailTijd=0;return;}
 mailTijd=mailTijd||Date.now();if(Date.now()-mailTijd<6e5)A().bevestigdNu().catch(()=>{});},8000);
})();
