// alles.js – wat kan de app, en meldingen in één tik (december 2026, totaallijst punt 14 en 15).
// - Alles in de app: overzicht op de pagina Meer (meer.js) met alleen wat bij jouw rol hoort. Nieuw onderdeel in de app? Zet het in lijst().
// - Kaart op Home (home.js vulActies): meldingen aanzetten zolang er op dit toestel nog niets aanstaat. "Niet nu" = 30 dagen weg.
// - Uitnodiging plakken: op een iPhone heeft de app op het beginscherm een eigen opslag. Wie eerst in Safari inlogt, moet dat in de app
//   nog een keer doen. Daarom kopieert onboard.js daar eerst de uitnodiging, en plak je hem hier in de app (Home of Meer).
(function(){
'use strict';
const esc=VVW.esc,LATER='vvw.meldkaart',WEG=30*864e5;
const LS=k=>VVW.lsGet(k,'')||'';
const msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const P=()=>window.vvwPush||null;
const inl=()=>!!(window.vvwAcc&&vvwAcc.aan&&vvwAcc.aan());
const aanm=()=>((window.vvwSpelers&&vvwSpelers.mijnAanm&&vvwSpelers.mijnAanm())||[]).filter(a=>a.status==='ok');
const jeugd=n=>!!(window.vvwSpelers&&vvwSpelers.jeugd(n));
const trainer=()=>{const t=VVW.get('vvw.teams.toegewezen',[]);return LS('vvw.rol')==='trainer'&&Array.isArray(t)&&t.length>0;};
const beheer=()=>LS('sgAdmin')==='1'||LS('vvw.rol')==='beheerder';

// ---------- Alles in de app ----------
// [titel, uitleg, naar]; naar = scherm, 'mijn:<onderdeel>:<sp|tr>', 'spel' (Net-duik) of 'a:<knop van meer.js>'
function lijst(){
 const A=inl()?aanm():[],sp=A.some(a=>a.rol!=='ouder'),ou=A.some(a=>a.rol==='ouder'),rij=A.some(a=>jeugd(a.team)),tr=trainer(),L=[];
 if(sp||ou)L.push(['Mijn team',[
  sp?['Aanwezig of afwezig','Laat weten of je er bent en zie wie er komen.','mijn:over:sp']:null,
  ou?['Wedstrijdpas','Hoe laat, waar en wat er mee moet. Te delen met opa en oma.','mijn:over:sp']:null,
  ['Programma en uitslagen','Van je team, ook voor in je eigen agenda.','mijn:prog:sp'],
  ['Stand','De ranglijst van je poule.','mijn:stand:sp'],
  ['Worden we kampioen?','De kans van je team, na elke uitslag opnieuw berekend.','mijn:over:sp'],
  rij?['Rijden & wassen','Wie rijdt en wie wast de shirts. Kun je niet, bied je beurt dan aan.','mijn:rw:sp']:null,
  sp&&window.vvwDagvraag?['Wie van ons?','Elke dag een leuke vraag over je team.','mijn:over:sp']:null,sp&&window.vvwDuel?['Net-duik-duel','Daag een teamgenoot uit, of speel live tegen iemand van de club.','mijn:over:sp']:null,
  ['Van de trainer','Prikbord, opstelling en teamgenoten.','mijn:trn:sp'],
  sp?['Tegenstander','Hoe doet de volgende tegenstander het?','mijn:teg:sp']:null,
  sp?['Thuis oefenen','Korte oefeningen en jouw eigen doelen.','mijn:oefen:sp']:null]]);
 if(tr)L.push(['Trainen',[['Mini’s','Trainingen van 60 minuten, level 1 tot en met 5.','gen'],['Jeugd & Senioren','Trainingen van 90 minuten op één veld.','sen'],
  ['Mijn trainingen','Wat je bewaarde of met je team deelt.','mijntr'],['Mijn oefeningen','Zelf een oefening maken of tekenen.','mijnoef'],['Leerlijn','Wat leer je kinderen op welk niveau?','leerlijn']]],
  ['Mijn team als trainer',[['Opkomst en prikbord','Wie komt er, en een bericht aan je team.','mijn:over:tr'],['Spelers','Akkoord geven, uitnodigen en rugnummers.','mijn:spl:tr'],['Spelerkaarten','Hoe staat elke speler ervoor?','mijn:kaar:tr'],
  ['Opstelling per set','Maak hem en deel hem met je spelers.','mijn:opst:tr'],['Tegenstander','Aantekeningen voor de volgende wedstrijd.','mijn:teg:tr'],['Rijden & wassen','Verdeel de beurten.','mijn:rw:tr']]]);
 L.push(['Tactiek',[['5-1 rotaties','Waar staat iedereen? In 2D en 3D.','rot'],['Verdediging','Blok en veld bij elke aanval.','def'],['Aanval','Onze aanvalscodes, met animatie.','aanval'],['Goed naast fout','Veelgemaakte fouten naast hoe het hoort.','gf']]]);
 L.push(['Club',[['Wedstrijden van de club','Programma, uitslagen en standen.','home'],inl()?['Club-Toto','Voorspel de uitslagen. Alleen voor de lol.','toto']:null,
  ['Clubhistorie','Eindstanden en kampioenen van eerdere seizoenen.','historie'],['Clubscherm voor de tv','Wedstrijden en standen op de tv in de kantine.','a:clubtv'],
  window.vvwSpel&&vvwSpel.plek()?['Net-duik','Het volleybalspel, met een ranglijst van je team.','spel']:null]]);
 if(!inl())L.push(['Met een account',[['Inloggen','Dan zie je ook je team, je trainingen en berichten van je trainer.','a:acc']]]);
 return L.map(([n,R])=>[n,R.filter(Boolean)]);
}
function html(){
 return '<section class="nl-mkaart al" aria-labelledby="nlMeerA"><h2 id="nlMeerA">Alles in de app</h2><p class="al-in">Tik op een onderdeel om het te openen.</p>'
  +lijst().map(([n,R],i)=>'<details'+(i?'':' open')+'><summary>'+esc(n)+' <small>'+R.length+'</small></summary><ul>'
   +R.map(([t,u,d])=>'<li><button type="button" data-al="'+esc(d)+'"><span><b>'+esc(t)+'</b><small>'+esc(u)+'</small></span><i aria-hidden="true">&#8250;</i></button></li>').join('')+'</ul></details>').join('')+'</section>';
}
function naar(d){
 if(d.startsWith('mijn:')){const [,tab,rol]=d.split(':');if(window.vvwMijnNaar)vvwMijnNaar(tab,rol);else setView('mijn');}
 else if(d==='spel')vvwSpel.naar(); // spel.js kiest zelf het goede team
 else setView(d);
 scrollTo(0,0);
}

// ---------- meldingen in één tik ----------
const soorten=()=>((window.vvwMeer&&vvwMeer.meldingen)||[]).filter(m=>{if(!m||!['wedstrijd','rij','opk','prik','cmp','nieuws','kans','wvo','duel','pushtrainer'].includes(m.id))return false;try{return !m.zichtbaar||m.zichtbaar()!==false;}catch(e){return false;}});
const ietsAan=()=>soorten().some(m=>{try{return m.aan();}catch(e){return false;}});
const team=()=>inl()&&(aanm().length>0||trainer());
// '' = niets te vragen; 'aan' = kan nu; 'ios' = eerst de app op het beginscherm
function stand(){const k=P()?P().kan():'uit';if(!team()||!soorten().length||ietsAan())return '';return k==='ok'?'aan':k==='ios-beginscherm'?'ios':'';}
const watKrijgJe=()=>trainer()?'De avond voor een wedstrijd, en als iemand op jouw akkoord wacht.':aanm().some(a=>a.rol!=='ouder')?'De avond voor een wedstrijd, als je je opkomst nog moet invullen, bij een bericht van je trainer en als je een compliment krijgt.':'De avond voor een wedstrijd, bij een bericht van de trainer en als er een rij- of wasbeurt vrijkomt.';
let bezig=false,fout='';
function kaart(opMeer){
 const s=stand();if(!s||(!opMeer&&Date.now()-(+LS(LATER)||0)<WEG))return '';
 return '<section class="card al-meld" aria-label="Meldingen"><h3>&#128276; Mis niets van je team</h3><p>'+(s==='ios'?'Op een iPhone krijg je alleen meldingen als de app op je beginscherm staat. '+(window.vvwInstall?vvwInstall.uitleg():'')+' Open de app daarna vanaf je beginscherm en log daar één keer in.':watKrijgJe()+' Op maandag krijg je het clubnieuws, en je hoort het als de kans van je team flink verandert. Je kunt elke melding later los uitzetten bij Meer.')+'</p>'
  +(fout?'<p class="al-fout" role="alert">'+esc(fout)+'</p>':'')
  +'<div class="al-kn">'+(s==='aan'?'<button type="button" class="al-ja" data-alm="aan"'+(bezig?' disabled':'')+'>'+(bezig?'Even geduld&hellip;':'Zet meldingen aan')+'</button>':'')+(opMeer?'':'<button type="button" data-alm="later">Niet nu</button>')+'</div></section>';
}
// Direct na Aanwezig of Afwezig (rooster.js), of onder de wedstrijdpas en het prikbord van ouders (mijn.js): dan weet je waarvoor het is.
// Nee = 30 dagen niet vragen, ook niet op Home. Staat er al iets aan, dan vraagt de app niets.
function vraag(kop){
 const s=stand();if(!s||Date.now()-(+LS(LATER)||0)<WEG)return '';
 return '<div class="al-vr" role="group" aria-label="Meldingen"><p><b>'+esc(kop)+'</b>'+(s==='ios'?'Op een iPhone kan dat alleen als de app op je beginscherm staat. '+(window.vvwInstall?vvwInstall.uitleg():'')+' Open de app daarna vanaf je beginscherm en log daar één keer in.':'Dan krijg je een melding: '+watKrijgJe().replace(/^D/,'d')+' Op maandag krijg je het clubnieuws.')+'</p>'
  +(fout?'<p class="al-fout" role="alert">'+esc(fout)+'</p>':'')
  +'<div class="al-kn">'+(s==='aan'?'<button type="button" class="al-ja" data-alm="aan"'+(bezig?' disabled':'')+'>'+(bezig?'Even geduld&hellip;':'Ja, graag')+'</button>':'')+'<button type="button" data-alm="later">'+(s==='ios'?'Niet nu':'Nee')+'</button></div></div>';
}
async function zetAan(){
 if(bezig)return;bezig=true;fout='';ververs();
 for(const m of soorten()){try{await m.zet(true);}catch(e){if(m.id==='nieuws'||m.id==='kans')continue; // extraatje: past het niet (vijf teams), dan is de rest gewoon gelukt
  fout=e&&e.melding||(e&&e.code==='geblokkeerd'?'Meldingen zijn geweigerd. Zet ze aan in de instellingen van je telefoon.':'Dat lukte niet. Controleer je internet en probeer het opnieuw.');break;}}
 bezig=false;if(!fout)msg('Meldingen staan aan');ververs();
}

// ---------- uitnodiging plakken (iPhone, app op het beginscherm) ----------
const magPlak=()=>!!(P()&&P().ios&&(typeof P().ios==='function'?P().ios():P().ios)&&window.vvwInstall&&vvwInstall.los()&&!inl()&&window.vvwOnboarding&&!vvwOnboarding.kaart());
let plakFout='';
function plakKaart(){
 if(!magPlak())return '';
 return '<section class="card al-meld" aria-label="Uitnodiging"><h3>Heb je een uitnodiging gekopieerd?</h3><p>Plak hem hier, dan sta je zo bij je team.</p><form class="al-plak"><input type="text" name="u" autocomplete="off" autocapitalize="off" aria-label="Link van je uitnodiging" placeholder="Plak hier de link"><button type="submit" class="al-ja">Ga verder</button></form>'
  +(plakFout?'<p class="al-fout" role="alert">'+esc(plakFout)+'</p>':'')+'</section>';
}
function plak(t){
 const m=/#(?:speler|uitnodiging|team|ouders)=[^\s]+/.exec(String(t||''));
 if(!m){plakFout='Dit is geen uitnodiging. Kopieer de hele link uit het bericht van je trainer.';ververs();return;}
 plakFout='';location.hash=m[0].slice(1); // onboard.js luistert naar de link en opent de onboarding
}

function home(){const el=document.getElementById('hm_meld');if(!el)return;if(el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'&&!plakFout)return;const h=plakKaart()+kaart(false);if(el._h!==h){el._h=h;el.innerHTML=h;}}
function ververs(){home();if(window.vvwMijnTeken)try{vvwMijnTeken();}catch(e){}if(window.vvwMeer&&vvwMeer.ververs)vvwMeer.ververs();}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-al]');if(a&&!a.dataset.al.startsWith('a:')){naar(a.dataset.al);return;}
 const m=e.target.closest('[data-alm]');if(!m)return;
 if(m.dataset.alm==='later'){VVW.lsSet(LATER,String(Date.now()));fout='';ververs();}else zetAan();
});
document.addEventListener('submit',e=>{if(!e.target.matches('.al-plak'))return;e.preventDefault();plak(e.target.u.value);});
window.vvwAlles={html,kaart,vraag,plakKaart,home,plak,lijst,stand};
home();
})();
