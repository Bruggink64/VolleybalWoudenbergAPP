// meer.js – tabblad Meer en de Privacyverklaring (1.54, december 2026).
// Meer vervangt het menu achter het rondje rechtsboven. Twee kaarten:
// - Weergave & meldingen: schakelaar Donker (thema, zie nl.js) en één regel Meldingen; daarachter de schakelaars per soort.
//   Van buitenaf openen: vvwMeer.toonMeldingen()
// - Club & App: Suggestie insturen, Clubbeheer (alleen beheerder, met aantal open punten), Teambeheer (trainers),
//   Rondleiding, Hulp, Privacyverklaring, versie + Wat is nieuw, Inloggen/uitloggen
// setView('meer') en setView('privacy') (app.js) roepen meerView/privacyView aan. Link naar de privacyverklaring: #privacy.
//
// ---------- Meldingen toevoegen vanuit een ander script ----------
// window.vvwMeer bestaat al zodra nl.js geladen is (vroeg), dus de laadvolgorde maakt niet uit:
//
//   (window.vvwMeer=window.vvwMeer||{meldingen:[]}).meldingen.push({
//     id:'rijwas',                                   // uniek, geen spaties
//     titel:'Rij- & wasbeurt',                       // vetgedrukte regel
//     uitleg:'Melding bij eigen beurt of ruilverzoek', // tekst eronder; mag ook een functie zijn die tekst geeft
//     aan:()=>true,                                  // staat hij nu aan? (snel, zonder internet)
//     zet:async aan=>{...},                          // aan- of uitzetten; mag een Promise geven. Een fout met .melding toont die tekst
//     zichtbaar:()=>true,                            // optioneel: false = niet tonen (bijv. alleen ouders)
//     kan:()=>true                                   // optioneel: false = schakelaar grijs (bijv. browser kan geen meldingen)
//   });
//   window.vvwMeer.ververs&&window.vvwMeer.ververs(); // na een verandering van buitenaf (de pagina tekent opnieuw als hij open is)
//
// De volgorde op de pagina is de volgorde van push. Tekst: Nederlands, B1, geen HTML (wordt veilig ingevoegd).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>window.VVW&&VVW.esc?VVW.esc(s):String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k){try{return localStorage.getItem(k);}catch(e){return null;}}};
const melding=t=>{try{if(typeof window.toast==='function')window.toast(t);}catch(e){}};
const naar=v=>{if(typeof window.setView==='function')window.setView(v);scrollTo(0,0);};
const isTrainer=()=>{if(LS.get('vvw.rol')!=='trainer')return false;try{const a=JSON.parse(LS.get('vvw.teams.toegewezen')||'[]');return Array.isArray(a)&&a.length>0;}catch(e){return false;}};
const isBeheerder=()=>LS.get('sgAdmin')==='1'||LS.get('vvw.rol')==='beheerder';

// ---------- register voor meldingen ----------
const M=window.vvwMeer=window.vvwMeer||{meldingen:[]};
if(!Array.isArray(M.meldingen))M.meldingen=[];
const bezig=new Set();
function ververs(){if(open())teken();}
M.ververs=ververs;
// push op de lijst tekent de pagina meteen opnieuw (als hij open is)
M.meldingen.push=function(){const r=Array.prototype.push.apply(this,arguments);ververs();return r;};

// ---------- ingebouwde melding: wedstrijd de dag vooraf (push.js, dezelfde als bij Mijn team) ----------
// welk team? je eigen team bij Mijn (speler/ouder), anders je eerste team als trainer, anders je team op Home
function mijnTeam(){
 const t=LS.get('vvw.spelerteam');if(t)return t;
 try{const a=JSON.parse(LS.get('vvw.teams.toegewezen')||'[]');if(Array.isArray(a)&&a[0])return String(a[0]);}catch(e){}
 try{const h=JSON.parse(LS.get('vvw_home_team')||'""');if(typeof h==='string'&&h)return h;}catch(e){}
 return '';
}
const P=()=>window.vvwPush;
M.meldingen.unshift({
 id:'wedstrijd',titel:'Wedstrijd dag vooraf',
 zichtbaar:()=>!!P()&&P().kan()!=='uit',
 aan:()=>!!P()&&P().wedTeams().length>0,
 kan:()=>!!P()&&P().kan()==='ok',
 uitleg:()=>{const k=P()?P().kan():'nee',aan=P()?P().wedTeams():[];
  if(k==='ios-beginscherm')return 'Op een iPhone kan dit alleen als de app op je beginscherm staat (Safari: Deel, Zet op beginscherm).';
  if(k==='nee')return 'Deze browser kan geen meldingen ontvangen. Probeer Chrome op Android of zet de app op je beginscherm.';
  if(k==='geblokkeerd')return 'Meldingen staan uit voor deze app. Zet ze aan in de instellingen van je telefoon.';
  if(aan.length)return 'Aan voor '+aan.join(', ')+'. De avond ervoor, met tijd en zaal.';
  const t=mijneTeams();
  return t.length?'De avond voor een wedstrijd van '+t.join(', ')+' een melding met tijd en zaal.':'Kies eerst je team bij Mijn. Daarna krijg je de avond ervoor een melding.';},
 zet:async aan=>{const p=P();if(!p)return;
  if(!aan){await p.uit();melding('Melding de dag vooraf staat uit');return;}
  const t=mijneTeams();if(!t.length){naar('mijn');melding('Kies eerst je team bij Mijn');return;}
  await zetPush(()=>p.aan(t));
  melding('Melding staat aan: de avond voor elke wedstrijd van '+t.join(', '));}
});
M.meldingen.splice(M.meldingen.length,0,{
 id:'nieuws',titel:'Clubnieuws op maandag',uitleg:'Eén berichtje per week over het weekend, alleen als er gespeeld is.',
 zichtbaar:()=>!!P()&&P().kan()!=='uit',aan:()=>!!P()&&P().nieuwsAan(),kan:()=>!!P()&&P().kan()==='ok',
 zet:async aan=>{await zetPush(()=>P().zetNieuws(aan));melding('Clubnieuws op maandag staat '+(aan?'aan':'uit'));}
});
M.meldingen.splice(M.meldingen.length,0,{
 id:'kans',titel:'De kans van je team',uitleg:'Een berichtje in de ochtend als een uitslag jullie kans op de titel of op een betere plek flink verandert.',
 zichtbaar:()=>!!P()&&P().kan()!=='uit'&&kansTeams().length>0,aan:()=>!!P()&&P().kansAan(),kan:()=>!!P()&&P().kan()==='ok',
 zet:async aan=>{await zetPush(()=>P().zetKans(aan,kansTeams()));melding(aan?'Je krijgt bericht als de kans van je team verandert':'Bericht over de kans van je team staat uit');}
});
const kansTeams=()=>mijneTeams().filter(t=>!/^(L|N|CMV)\s?\d/i.test(t)); // mini's niet (kans.js)
// alle teams waar je bij hoort (rooster.js), anders het ene team van hierboven
function mijneTeams(){let L=[];try{L=window.vvwRooster?vvwRooster.mijnTeams():[];}catch(e){}if(L.length)return L.slice(0,5);const t=mijnTeam();return t?[t]:[];}
async function zetPush(f){try{await f();}catch(e){const c=e&&e.code,x=new Error('push');
 x.melding=c==='geblokkeerd'?'Meldingen zijn geweigerd. Zet ze aan in de instellingen van je telefoon.':c==='ios-beginscherm'?'Zet de app eerst op je beginscherm (Deel > Zet op beginscherm)':e&&e.status===401?'Log eerst in':c==='vol'?'Je volgt al vijf teams, meer past er niet bij.':'Dat lukte niet. Controleer je internet en probeer het opnieuw.';throw x;}}
// dezelfde schakelaars als bij Teambeheer en Clubbeheer, zodat alle meldingen op één plek staan
M.meldingen.splice(1,0,...[['pushtrainer','Aanmeldingen voor je team','Melding als een speler of ouder op jouw akkoord wacht.',isTrainer],
 ['pushbeheer','Clubbeheer','Melding bij een nieuwe suggestie, aanmelding, trainer-verzoek, nieuw account of klaar voorstel.',isBeheerder]].map(([c,titel,uitleg,wie])=>({
 id:c,titel,uitleg,zichtbaar:()=>wie()&&!!P()&&P().kan()!=='uit',aan:()=>!!P()&&P().apparaatStaatAan(c),kan:()=>!!P()&&P().kan()==='ok',
 zet:async aan=>{await zetPush(()=>aan?P().apparaatAan(c):P().apparaatUit(c));melding(titel+(aan?' staat aan':' staat uit'));}})));

// ---------- ontvangen meldingen (push.js inbox) en het getal op de knop Meer ----------
const wanneer=t=>{const d=new Date(t),n=new Date(),u=d.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});return d.toDateString()===n.toDateString()?'Vandaag '+u:d.toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'})+' '+u;};
const KORT=2;let alles=false; // de lijst toont de nieuwste 2; de knop eronder klapt de rest uit
function inboxHtml(){
 const L=P()&&P().inbox?P().inbox():[];if(!L.length)return '';
 return '<section class="nl-mkaart" aria-labelledby="nlMeerO"><h2 id="nlMeerO">Ontvangen meldingen</h2>'
  +(alles?L:L.slice(0,KORT)).map((x,i)=>rij(x.titel,(x.tekst?x.tekst+' · ':'')+wanneer(x.t),(x.g&&!vers.has(x.i)?'':'<span class="nl-mbadge">nieuw</span>')+(/#/.test(x.url||'')?'<button type="button" class="nl-mk" data-a="open" data-i="'+i+'">Open</button>':''))).join('')+meerKnop(L)+'</section>';
}
function meerKnop(L){
 const rest=L.slice(KORT);if(!rest.length)return '';
 const n=alles?0:rest.filter(x=>!x.g||vers.has(x.i)).length;
 return '<div class="nl-mr nl-malles"><button type="button" class="nl-mk" data-a="alles" aria-expanded="'+alles+'">'+(alles?'Minder tonen':'Toon alle '+L.length+' meldingen')+'</button>'+(n?'<span class="nl-mbadge">nog '+n+' nieuw</span>':'')+'</div>';
}
const vers=new Set(); // net gelezen: blijft "nieuw" heten zolang je op de pagina bent
function teller(){
 const b=$('t_meer');if(!b)return;const n=P()&&P().ongelezen?P().ongelezen():0;let e=b.querySelector('.nl-tel');
 if(!n){if(e)e.remove();return;}
 if(!e){e=document.createElement('i');e.className='nl-tel';b.appendChild(e);}
 e.textContent=n>9?'9+':n;e.setAttribute('aria-label',n+(n===1?' ongelezen melding':' ongelezen meldingen'));
}
function lijstGezien(){if(document.hidden||!open()||!P()||!P().ongelezen||!P().ongelezen())return;P().inbox().forEach(x=>{if(!x.g)vers.add(x.i);});P().gelezen();}

// ---------- hoe staat het ervoor op dit toestel, en de testmelding (push.js status en test) ----------
let ST=null,stBezig=false,testT='',testBezig=false;
async function haalStatus(){if(stBezig||!P()||!P().status)return;stBezig=true;try{ST=await P().status();}catch(e){}stBezig=false;ververs();}
const toen=t=>{const m=Math.round((Date.now()-t)/6e4);return m<2?'zojuist':m<60?m+' minuten geleden':wanneer(t);};
function statusHtml(){
 const p=P();if(!p||!p.status||p.kan()==='uit')return '';const k=p.kan(),s=ST&&ST.kan===k?ST:null,v=s&&s.verzender;
 const R=[],r=(goed,titel,tekst)=>R.push('<li class="'+(goed===null?'':goed?'ok':'mis')+'"><span aria-hidden="true">'+(goed===null?'…':goed?'✓':'!')+'</span><div><b>'+titel+'</b><small>'+esc(tekst)+'</small></div></li>');
 if(typeof p.ios==='function'?p.ios():p.ios)r(p.losseApp(),'Beginscherm',p.losseApp()?'De app staat op je beginscherm.':'Tik in Safari op Deel en kies Zet op beginscherm.');
 if(k==='nee')r(false,'Browser','Deze browser kan geen meldingen ontvangen.');
 else if(k!=='ios-beginscherm'){
  const g=k!=='geblokkeerd'&&Notification.permission==='granted';
  r(g||(k==='geblokkeerd'?false:null),'Toestemming',g?'Gegeven.':k==='geblokkeerd'?'Geweigerd. Zet meldingen aan in de instellingen van je telefoon.':'Vraagt de app als je iets aanzet.');
  if(g){
   const ok=!!(v&&v.bekend);
   if(!s)r(null,'Verbinding','Even kijken...');
   else if(!s.iets)r(null,'Verbinding','Alles staat uit.');
   else r(ok,'Verbinding',ok?'Dit toestel is aangemeld.':s.fout==='internet'?'Geen internet. De meldingen zelf blijven aan staan.':s.fout?'De verzender antwoordt nu niet.':'Dit toestel is niet aangemeld. Een testmelding herstelt dat.');
   if(s&&s.iets&&s.laatst)r(true,'Laatst gecontroleerd',(x=>x[0].toUpperCase()+x.slice(1))(toen(s.laatst))+(v&&v.laatst?'. Laatste melding '+toen(v.laatst)+'.':'.'));}}
 const kan=k==='ok'&&(!s||s.iets);
 return '<div class="nl-mstat"><ul>'+R.join('')+'</ul>'+(kan&&p.mag()?'<button type="button" class="nl-mk" data-a="test"'+(testBezig?' disabled':'')+'>'+(testBezig?'Even geduld...':'Stuur testmelding naar dit toestel')+'</button>':'')+'<p role="status">'+esc(testT)+'</p></div>';
}
async function testStuur(){
 if(testBezig)return;testBezig=true;testT='';teken();
 try{await P().test();testT='Verstuurd. Hij hoort er binnen een paar seconden te zijn. Zie je niets? Kijk of Niet storen aan staat.';}
 catch(e){testT=e&&e.code==='uit'?'Zet eerst een melding aan.':!navigator.onLine?'Geen internet. Probeer het straks opnieuw.':'Dat lukte niet. Probeer het over een minuut opnieuw.';}
 testBezig=false;ST=null;teken();haalStatus();const b=$('v_meer').querySelector('[data-a="test"]');if(b)b.focus({preventScroll:true});
}

// ---------- tekenen ----------
let soortenOpen=false; // staan de schakelaars per soort open? Blijft zo na een tik op een schakelaar, dicht na weggaan
M.toonMeldingen=()=>{soortenOpen=true;naar('meer');const k=$('nlMeerW');if(k)k.scrollIntoView({block:'start'});};
const open=()=>{const v=$('v_meer');return !!v&&v.style.display!=='none';};
const tekst=x=>{try{return typeof x==='function'?x():(x||'');}catch(e){return '';}};
const isDonker=()=>{const t=LS.get('vvw.thema');if(t==='light')return false;if(t==='auto')return !(window.matchMedia&&matchMedia('(prefers-color-scheme:light)').matches);return true;};
const schakel=(id,titel,aan,uit)=>'<button type="button" class="nl-sw" role="switch" data-sw="'+esc(id)+'" aria-checked="'+(!!aan)+'" aria-label="'+esc(titel)+'"'+(uit?' disabled':'')+'><span aria-hidden="true"></span></button>';
const rij=(titel,uitleg,rechts,extra)=>'<div class="nl-mr'+(extra?' '+extra:'')+'"><div class="nl-mt"><b>'+esc(titel)+'</b>'+(uitleg?'<small>'+esc(uitleg)+'</small>':'')+'</div>'+(rechts||'')+'</div>';
const knop=(a,t,geel)=>'<button type="button" class="nl-mk'+(geel?' geel':'')+'" data-a="'+a+'">'+t+'</button>';
const HULP=[
 ['Waar maak ik een training?','Tik onderin op Trainen. Kies bovenin Mini’s of Jeugd & Sen en tik op Nieuwe training. Bewaarde trainingen staan bij Mijn.'],
 ['Waar staan de rotaties en de aanval?','Bij Trainen onder Tactiek: 5-1 rotaties, Verdediging, Aanval en Goed/fout (twee animaties naast elkaar).'],
 ['Ik zie geen trainingen','Trainingen zijn alleen voor trainers. Log in en vraag de beheerder of je trainer van een team bent.'],
 ['Werkt de app zonder internet?','Ja, nadat je hem één keer hebt geopend. Zet hem op je beginscherm, dan opent hij als een gewone app.'],
 ['Iets werkt niet of je hebt een idee?','Stuur het in met de knop Idee. We kijken er altijd naar.']];
// ---------- nieuwe stijl (html.v2, v2.0 fase 5): groepen met korte regels, zonder uitleg onder elke knop ----------
const stijl3d=()=>{try{return localStorage.getItem('vw3dstijl')==='nieuw';}catch(e){return false;}};
const v2=()=>document.documentElement.classList.contains('v2');
const PAD={vink:'M5 12.5l4.5 4.5L19 7.5',groep:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19a6 6 0 0 1 12 0M16 5.500a3 3 0 0 1 0 5M18 14a6 6 0 0 1 3 5',bel:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',maan:'M20 14.500A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.500z',kwast:'M4 20c3 0 5-1 5-4a2.5 2.5 0 0 0-5 0c0 2-1 3 0 4zM9 14L19 4l1 1-9 11',
 wiel:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',tel:'M7 3h10v18H7zM11 18h2',boek:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',tv:'M3 5h18v12H3zM8 21h8',lamp:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.7.7 1 1.5 1 2.500h6c0-1 .3-1.8 1-2.500A6 6 0 0 0 12 3z',ster:'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.500L4 9.7 9.6 9z',
 alles:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',vlag:'M6 21V4h12l-3 4 3 4H6',slot:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',krant:'M4 5h16v14H4zM8 9h8M8 13h5',rechts:'M9 5l7 7-7 7'};
const ico=n=>'<svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PAD[n]+'"/></svg>';
const R2=(a,i,t,rechts)=>'<button type="button" class="v-regel" data-a="'+a+'">'+ico(i)+'<span><b>'+t+'</b></span>'+(rechts||'')+ico('rechts')+'</button>';
const Z2=(id,i,t,aan)=>'<div class="v-regel m3-z">'+ico(i)+'<span><b>'+t+'</b></span>'+schakel(id,t,aan)+'</div>';
const D2=(kl,i,t,rechts,h,op)=>'<details class="m3-d '+kl+'"'+(op?' open':'')+'><summary class="v-regel">'+ico(i)+'<span><b>'+t+'</b></span>'+(rechts?'<em>'+rechts+'</em>':'')+ico('rechts')+'</summary><div class="m3-in">'+h+'</div></details>';
const G2=(t,...r)=>{r=r.filter(Boolean);return r.length?'<section class="m3-g"><h2>'+t+'</h2><div class="v-kaart">'+r.join('')+'</div></section>':'';};
function wieBen(){
 const acc=window.vvwAcc,inl=!!(acc&&acc.aan&&acc.aan());
 if(!inl)return '<button type="button" class="m3-wie geel" data-a="acc"><i aria-hidden="true">'+ico('groep')+'</i><span><b>Inloggen</b><small>Voor je team en je trainingen</small></span>'+ico('rechts')+'</button>';
 const n=acc.voornaam&&acc.voornaam()||'Account';let T=[];try{T=JSON.parse(LS.get('vvw.teams.toegewezen')||'[]')||[];}catch(e){}
 const rol=isBeheerder()?'Beheerder':isTrainer()?'Trainer van '+T.slice(0,2).join(' en ')+(T.length>2?' en meer':''):mijnTeam();
 return '<button type="button" class="m3-wie" data-a="acc" aria-label="Account van '+esc(n)+'"><i aria-hidden="true">'+esc(n[0].toUpperCase())+'</i><span><b>'+esc(n)+'</b>'+(rol?'<small>'+esc(rol)+'</small>':'')+'</span>'+ico('rechts')+'</button>';}
function nieuw(lijst){
 const n=window.vvwBeheerOpen,A=window.vvwAlles,I=window.vvwInstall,H2=window.vvwHome2&&vvwHome2.aan(),Vs=window.vvwAppVersie&&vvwAppVersie(),inl=!!(window.vvwAcc&&vvwAcc.aan&&vvwAcc.aan());
 let nAan=0,nKan=0,soorten='';
 lijst.forEach(m=>{let aan=false,kan=true;try{aan=!!m.aan();}catch(e){}try{if(m.kan)kan=m.kan()!==false;}catch(e){}if(aan)nAan++;if(kan)nKan++;
  soorten+=rij(tekst(m.titel),tekst(m.uitleg),schakel(m.id,tekst(m.titel),aan,!kan||bezig.has(m.id)));});
 return '<div class="nl-meer m3">'+wieBen()+(A?A.plakKaart()+A.kaart(true):'')+inboxHtml()
  +G2('Beheer',isBeheerder()&&R2('beheer','vink','Clubbeheer',n>0?'<em class="m3-n">'+n+' open</em>':''),isTrainer()&&R2('team','groep','Teambeheer'))
  +G2('Meldingen en weergave',lijst.length&&D2('nl-msoort','bel','Meldingen',!nKan?'Kan hier niet':nAan===lijst.length?'Aan':nAan?nAan+' van '+lijst.length+' aan':'Uit',statusHtml()+soorten,soortenOpen),
   Z2('thema','maan','Donker',isDonker()),isBeheerder()&&Z2('stijl2','kwast','Nieuwe stijl',true),isBeheerder()&&Z2('stijl3d','kwast','Nieuwe 3D-animaties (proef)',stijl3d()),H2&&R2('indelen','wiel','Home indelen'),H2&&R2('indelenm','wiel','Mijn indelen'),
   I&&!I.los()&&D2('','tel','Zet de app op je beginscherm','','<p>'+I.uitleg()+'</p>'+(I.kan()?'<p>'+knop('installeer','Installeer',true)+'</p>':'')))
  +G2('Club',R2('historie','boek','Clubhistorie'),inl&&R2('toto','ster','Club-Toto'),R2('clubtv','tv','Clubscherm voor de tv'),R2('idee','lamp','Idee doorgeven'))
  +G2('Over de app',A&&window.vvwTrain2&&R2('allesapp','alles','Alles in de app'),R2('tour','vlag','Rondleiding'),D2('','info','Hulp','',HULP.map(([q,a])=>'<p><b>'+esc(q)+'</b><br>'+esc(a)+'</p>').join('')),
   R2('privacy','slot','Privacy'),R2('nieuw','krant','Wat is nieuw','<em>'+esc(Vs&&Vs.versie||'')+'</em>'))+'</div>';}
function teken(){
 const v=$('v_meer');if(!v)return;
 const lijst=M.meldingen.filter(m=>{if(!m||!m.id)return false;if(!m.zichtbaar)return true;try{return m.zichtbaar()!==false;}catch(e){return false;}});
 if(v2()){VVW.zet(v,nieuw(lijst));return;}
 let h='<div class="nl-meer">'+inboxHtml();
 // eerst: meldingen in één tik, een gekopieerde uitnodiging en alles wat de app kan (alles.js)
 if(window.vvwAlles)h+=vvwAlles.plakKaart()+vvwAlles.kaart(true)+vvwAlles.html();
 // kaart 1: weergave en meldingen
 h+='<section class="nl-mkaart" aria-labelledby="nlMeerW"><h2 id="nlMeerW">Weergave &amp; meldingen</h2>'
  +rij('Donker','Zaalvriendelijk. Uit is licht. Rechtsboven kun je ook Automatisch kiezen.',schakel('thema','Donker',isDonker()));
 if(isBeheerder())h+=rij('Nieuwe stijl','Alleen voor beheerders, op dit toestel.',schakel('stijl2','Nieuwe stijl',v2()))
  +rij('Nieuwe 3D-animaties (proef)','Alleen voor beheerders, op dit toestel. De app opent daarna opnieuw.',schakel('stijl3d','Nieuwe 3D-animaties',stijl3d()));
 // stond eerst op Home; de nieuwe Home (home2.js) is daar te vol voor
 if(window.vvwHome2&&vvwHome2.aan()){const I=window.vvwInstall;h+=rij('Home indelen','Zet onderdelen uit of op een andere plek.',knop('indelen','Open'))+rij('Mijn indelen','Hetzelfde, voor de rol die daar open staat.',knop('indelenm','Open'));
  if(I&&!I.los())h+='<details class="nl-mr nl-hulp"><summary><span class="nl-mt"><b>Zet de app op je beginscherm</b><small>Dan werkt hij ook zonder internet.</small></span></summary><p>'+I.uitleg()+'</p>'+(I.kan()?'<p>'+knop('installeer','Installeer',true)+'</p>':'')+'</details>';}
 let nAan=0,nKan=0,soorten='';
 lijst.forEach(m=>{let aan=false,kan=true;try{aan=!!m.aan();}catch(e){}try{if(m.kan)kan=m.kan()!==false;}catch(e){}
  if(aan)nAan++;if(kan)nKan++;
  soorten+=rij(tekst(m.titel),tekst(m.uitleg),schakel(m.id,tekst(m.titel),aan,!kan||bezig.has(m.id)));});
 if(lijst.length)h+='<details class="nl-mr nl-hulp nl-msoort"'+(soortenOpen?' open':'')+'><summary><span class="nl-mt"><b>Meldingen</b><small>'
  +(!nKan?'Kan nu niet op dit toestel. Tik om te zien waarom.':(nAan===lijst.length?'Alles staat aan.':nAan?nAan+' van de '+lijst.length+' staan aan.':'Alles staat uit.')+' Tik om per soort te kiezen.')
  +'</small></span></summary>'+statusHtml()+soorten+'</details>';
 h+='</section>';
 // kaart 2: club en app
 const acc=window.vvwAcc,inl=!!(acc&&acc.aan&&acc.aan()),Vs=window.vvwAppVersie&&vvwAppVersie(),n=window.vvwBeheerOpen;
 h+='<section class="nl-mkaart" aria-labelledby="nlMeerC"><h2 id="nlMeerC">Club &amp; App</h2>'
  +rij('Suggestie insturen','Idee voor een oefening of iets dat beter kan?',knop('idee','Stuur in'));
 if(isBeheerder())h+=rij('Clubbeheer (TC)','Suggesties, mensen, teams en oefeningen van de club goedkeuren.',(n>0?'<span class="nl-mbadge">'+n+' open</span>':'')+knop('beheer','Open'));
 if(isTrainer())h+=rij('Teambeheer','Spelers akkoord geven en trainers uitnodigen voor je team.',knop('team','Open'));
 h+=rij('Rondleiding','Een rondleiding door alles wat de app kan, passend bij jouw rol.',knop('tour','Start'))
  +'<details class="nl-mr nl-hulp"><summary><span class="nl-mt"><b>Hulp</b><small>Antwoord op de meest gestelde vragen.</small></span></summary>'
  +HULP.map(([q,a])=>'<p><b>'+esc(q)+'</b><br>'+esc(a)+'</p>').join('')+'</details>'
  +rij('Privacyverklaring','Welke gegevens de app bewaart en wie ze ziet.',knop('privacy','Lees'))
  +rij('Volleybalvereniging Woudenberg App','Versie '+(Vs&&Vs.versie?Vs.versie:'onbekend'),knop('nieuw','Wat is nieuw'))
  +rij(inl?'Account':'Inloggen',inl?'Ingelogd'+(acc.voornaam&&acc.voornaam()?' als '+acc.voornaam():'')+'. Hier log je ook uit.':'Log in of maak een account. Nodig voor je team en om trainingen te bewaren op al je apparaten.',knop('acc',inl?'Account':'Inloggen',!inl))
  +'</section></div>';
 VVW.zet(v,h);
}
// klikken (één luisteraar op de pagina)
function klik(e){
 const s=e.target.closest('[data-sw]');
 if(s){if(s.disabled)return;const id=s.dataset.sw,nu=s.getAttribute('aria-checked')!=='true';
  if(id==='thema'){const t=nu?'dark':'light',f=()=>{if(window.vvwMenu&&vvwMenu.zetThema)vvwMenu.zetThema(t);teken();};
   if(window.vvwWissel)vvwWissel(f,e.clientX,e.clientY);else f();return;}
  if(id==='stijl3d'){VVW.stijl3d(nu?'nieuw':'oud');location.reload();return;}
  if(id==='stijl2'){try{localStorage.setItem('vvw.stijl2',nu?'1':'0');}catch(e){}document.documentElement.classList.toggle('v2',nu);if(window.vvwHomeTeken)vvwHomeTeken();teken();return;}
  const m=M.meldingen.find(x=>x&&x.id===id);if(!m||typeof m.zet!=='function')return;
  bezig.add(id);s.setAttribute('aria-checked',String(nu));s.disabled=true;
  Promise.resolve().then(()=>m.zet(nu)).catch(err=>{melding(err&&err.melding||'Dat lukte niet. Probeer het opnieuw.');}).then(()=>{bezig.delete(id);ST=null;testT='';ververs();if(id!=='thema')haalStatus();});
  return;}
 const al=e.target.closest('[data-al^="a:"]'),a=e.target.closest('[data-a]')||al;if(!a)return;const w=al?al.dataset.al.slice(2):a.dataset.a;
 if(w==='idee'){const g=[...document.querySelectorAll('header .sugg')].find(b=>/idee/i.test(b.textContent));if(g)g.click();else melding('Even geduld, de app is nog aan het laden');}
 else if(w==='indelen'){if(VVW.indeling)VVW.indeling.open('home');}
 else if(w==='indelenm'){if(window.vvwMijnIndelen)vvwMijnIndelen();}
 else if(w==='installeer'){if(window.vvwInstall)vvwInstall.vraag();}
 else if(w==='beheer'){if(window.vvwBeheer)vvwBeheer();}
 else if(w==='team'){if(window.vvwTeamBeheer)vvwTeamBeheer();}
 else if(w==='tour'){if(window.vvwRondleiding)vvwRondleiding();}
 else if(w==='privacy')naar('privacy');
 else if(w==='allesapp')vvwTrain2.venster('Alles in de app',vvwAlles.html());
 else if(w==='toto')naar('toto');
 else if(w==='historie')naar('historie');
 else if(w==='clubtv')clubTv(true);
 else if(w==='open'){const x=P().inbox()[+a.dataset.i];if(x){const u=new URL(x.url,document.baseURI);if(u.origin===location.origin){if(location.hash===u.hash)history.replaceState(null,'',location.pathname+location.search);location.hash=u.hash;}}}
 else if(w==='alles'){alles=!alles;teken();const k=$('v_meer').querySelector('[data-a="alles"]');if(k){k.focus({preventScroll:true});if(!alles)k.scrollIntoView({block:'nearest'});}}
 else if(w==='test')testStuur();
 else if(w==='nieuw'){if(window.vvwWatNieuw)vvwWatNieuw();}
 else if(w==='acc'){if(window.vvwAcc&&vvwAcc.dlg)vvwAcc.dlg();}
 else if(w==='terug')naar('meer');
 else if(w==='idee2'){const g=[...document.querySelectorAll('header .sugg')].find(b=>/idee/i.test(b.textContent));if(g)g.click();}
}
['v_meer','v_privacy'].forEach(id=>{const v=$(id);if(v)v.addEventListener('click',klik);});
// het overzicht Alles in de app staat in de nieuwe stijl in een venster (#t2Dlg): eerst dicht, dan de knop zelf
document.addEventListener('click',e=>{const a=e.target.closest('#t2Dlg [data-al^="a:"]');if(!a)return;a.closest('dialog').close();klik({target:{closest:s=>s==='[data-sw]'?null:a}});});
// toggle borrelt niet omhoog, dus meeluisteren op de heenweg
$('v_meer')&&$('v_meer').addEventListener('toggle',e=>{if(e.target.isConnected&&e.target.matches('.nl-msoort')){soortenOpen=e.target.open;if(soortenOpen&&!ST)haalStatus();}},true);
window.meerView=on=>{if(on){lijstGezien();teken();}else{vers.clear();alles=false;soortenOpen=false;ST=null;testT='';}};
window.addEventListener('vvwmeldingen',()=>{lijstGezien();teller();ververs();});teller();
// opnieuw tekenen als er iets verandert dat op de pagina staat
['vvwthema','vvwbeheeropen','vvwversie','storage'].forEach(n=>window.addEventListener(n,ververs));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ververs();});

// ---------- Privacyverklaring ----------
// Korte tekst op B1-niveau. Bij een wijziging: datum onderaan bijwerken.
const PRIV=[
 ['Welke gegevens?',
  '<ul><li><b>Account:</b> je naam (of voornaam) en je e-mailadres, als je een account maakt.</li>'
  +'<li><b>Team en rol:</b> bij welk team je hoort en of je trainer, speler of ouder bent.</li>'
  +'<li><b>Spelersgegevens:</b> rugnummer en positie, als de trainer die invult.</li>'
  +'<li><b>Aanwezigheid:</b> of je er bent bij een training of wedstrijd, en bij een afmelding de reden.</li>'
  +'<li><b>Complimenten:</b> wie een teamgenoot welk compliment gaf na een training.</li>'
  +'<li><b>Spelervolgkaarten:</b> notities van de trainer over hoe een speler groeit. Alleen trainers van dat team zien ze.</li>'
  +'<li><b>Meldingen:</b> zet je ze aan, dan bewaren we een code van je toestel, wat je aanzette, teams die je volgt en, als je bent ingelogd, je accountnummer. Geen naam. De laatste 20 ontvangen meldingen staan alleen op je eigen apparaat.</li>'
  +'<li><b>Fouten in de app:</b> loopt de app vast op een fout, dan meldt hij dat zelf: welke fout, welke versie, welk scherm en welk soort toestel en browser. Zonder je naam, account of team. De beheerder ziet dit. Komt een fout 90 dagen niet meer voor, dan halen we hem weg.</li>'
  +'<li><b>Gebruik van de app:</b> we tellen per week hoe vaak elk scherm wordt geopend, door gasten, spelers, ouders en trainers. Dat zijn alleen aantallen, zonder je naam, account, team of toestel. Na een jaar halen we ze weg.</li></ul>'
  +'<p>Zonder account blijft alles op je eigen apparaat, zoals bewaarde trainingen en je favoriete teams. Dat sturen we nergens heen.</p>'],
 ['Waar staan ze?',
  '<p>In Google Firebase, in een datacentrum in Nederland (europe-west4). De verbinding is altijd versleuteld.</p>'
  +'<p>Speel je een live duel in Net-duik, dan lopen je tikken, je score en je accountnummer (geen naam) via Google Firebase in België. Dat halen we weg als het duel klaar is.</p>'],
 ['Wie ziet wat?',
  '<ul><li><b>Trainers</b> zien de spelers, aanwezigheid en spelervolgkaarten van hun eigen team.</li>'
  +'<li><b>Spelers en ouders</b> zien hun eigen gegevens en wat de trainer met het team deelt.</li>'
  +'<li><b>Teamgenoten</b> zien de voornamen van spelers die komen. Een afmelding en de reden zien alleen jij en je trainers. Een compliment zien alleen de gever en de ontvanger.</li>'
  +'<li><b>Net-duik:</b> doe je mee met het spel, dan ziet iedereen met een bevestigd account je voornaam, team, rol (speler, trainer of ouder) en beste score.</li>'
  +'<li><b>De beheerder</b> (technische commissie) en een eventuele tweede beheerder zien accounts en teams, om rollen te geven. Wat zij wijzigen, staat met naam en tijd in een logboek dat alleen zij zien.</li>'
  +'<li>Verder niemand. We verkopen niets en er staat geen reclame in de app.</li></ul>'],
 ['Andere diensten',
  '<ul><li>Wedstrijden en standen komen van de Nevobo. Daarvoor sturen we geen gegevens van jou.</li>'
  +'<li>Mail van de app (je e-mailadres bevestigen, een nieuw wachtwoord, een uitnodiging en, voor ouders, een training die niet doorgaat) gaat via de mailbox van de vereniging (Microsoft 365) en Cloudflare. Die krijgen daarvoor je e-mailadres. Een trainer ziet het e-mailadres van ouders niet.</li>'
  +'<li>Meldingen verstuurt Cloudflare voor ons. Die bewaart daarvoor een kopie van de code van je toestel, je keuzes en je accountnummer. De melding zelf gaat versleuteld via de maker van je browser of telefoon (Google, Apple, Mozilla of Microsoft); die kan hem niet lezen.</li>'
  +'<li>Een suggestie gaat ook als e-mail naar de beheerder (via Web3Forms).</li>'
  +'<li>Praat je met de meedenker (knop Idee?), dan gaan je berichten en je rol (zoals speler of ouder) naar een AI bij Cloudflare. Die geeft antwoord of maakt er een suggestie van. Cloudflare bewaart de berichten niet en gebruikt ze niet om AI te trainen. Zet er geen namen in.</li>'
  +'<li>Vraagt een trainer zelf een AI-voorstel voor een oefening, dan gaat alleen de tekst van dat idee naar dezelfde AI bij Cloudflare. Ook die tekst wordt daar niet bewaard.</li>'
  +'<li>Haalt de app gegevens op, dan controleert Google (reCAPTCHA) af en toe of het verzoek echt uit deze app komt. Dat is tegen misbruik. Google ziet daarbij technische gegevens, zoals je internetadres en browser, en kan er een cookie voor plaatsen.</li></ul>'],
 ['Hoe lang?',
  '<ul><li>Spelervolgkaarten: dit seizoen en het vorige seizoen. Daarna halen we ze weg.</li>'
  +'<li>Complimenten: de app laat ze een seizoen zien. Wie er een kreeg, kan hem zelf weghalen.</li>'
  +'<li>Logboek van het beheer: een jaar. Daarna gaat het vanzelf weg.</li>'
  +'<li>Je account: zolang je de app gebruikt. Stop je, dan halen we het op verzoek weg.</li>'
  +'<li>Elke nacht maken we een reservekopie in de afgeschermde Google Drive van de beheerder, voor als er iets misgaat. Zo\'n kopie gaat na 30 dagen weg. Wat jij laat weghalen, kan er dus nog 30 dagen in staan. Trainingen en spelervolgkaarten zitten er niet in als een trainer ze alleen voor zichzelf bewaart.</li></ul>'],
 ['Inzien of verwijderen',
  '<p>Wil je weten wat er over jou of je kind bewaard is, of wil je iets laten weghalen? Vraag het aan de trainer (voor teamgegevens) of aan de beheerder van de app. Dat kan via Suggestie insturen.</p>'],
 ['Cookies',
  '<p>De app gebruikt geen cookies om je te volgen. Wel bewaart je apparaat je keuzes (zoals licht of donker), zodat de app ze onthoudt.</p>']];
function privTeken(){
 const v=$('v_privacy');if(!v||v.dataset.ok)return;v.dataset.ok='1';
 v.innerHTML='<div class="nl-meer nl-priv"><button type="button" class="nl-mterug" data-a="terug">&larr; Meer</button>'
  +'<section class="nl-mkaart"><h2>Privacyverklaring</h2><p class="nl-plead">In deze app bewaren we zo weinig mogelijk over jou. Hier lees je welke gegevens dat zijn, waar ze staan en wie ze ziet.</p>'
  +PRIV.map(([k,t])=>'<h3>'+k+'</h3>'+t).join('')
  +'<div class="nl-pknop">'+knop('idee2','Vraag of verzoek insturen',true)+'</div>'
  +'<p class="nl-pdat">Bijgewerkt op 30 december 2026.</p></section></div>';
}
window.privacyView=on=>{if(on)privTeken();};
// link naar de privacyverklaring, Meer of Clubhistorie: #privacy, #meer, #historie
function vanLink(){const h=location.hash;if(h!=='#privacy'&&h!=='#meer'&&h!=='#historie')return;
 history.replaceState(null,'',location.pathname+location.search);naar(h.slice(1));}
window.addEventListener('hashchange',vanLink);setTimeout(vanLink,0);
// clubscherm voor de kantine-tv (clubtv.js, laadt pas als het nodig is). #clubscherm blijft in het adres staan: na herladen of
// opnieuw aanzetten van de tv start het scherm dan vanzelf weer
function clubTv(groot){VVW.laad('tv').then(()=>window.vvwClubscherm.open(groot)).catch(()=>{});}
const tvLink=()=>{if(location.hash==='#clubscherm')clubTv(false);};
window.addEventListener('hashchange',tvLink);setTimeout(tvLink,0);
if(open())teken();
})();
