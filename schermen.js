// Schermen en seintjes (v2.0): één plek die weet welk scherm openstaat en die de rest van de app een seintje geeft.
// Vervangt de bestanden die om setView heen zaten (terug.js, beweging.js, leerlijn.js) en de MutationObservers op de hele pagina.
//
//   VVW.scherm.nu()             welk scherm staat open: 'home', 'mijn', ...
//   VVW.scherm.voor.push(f)     f(nieuw,vorig) vlak vóór een ander scherm verschijnt
//   VVW.scherm.na.push(f)       f(nieuw,vorig) meteen daarna, elke keer dat setView loopt
//   VVW.scherm.overgang=f       f(nieuw,vorig,doe) mag de wissel animeren en roept zelf doe() aan
//
//   VVW.bij('scherm',f)         na elke schermwissel            VVW.bij('venster',f)   venster of zijpaneel open of dicht
//   VVW.bij('geladen',f)        nieuw deel van de app geladen   VVW.bij('keuze',f)     andere keuze in een keuzebalk
//   VVW.bij('tactiek',f)        andere rotatie, verdediging of aanvalscode gekozen (app.js, aanval.js)
//   VVW.bij('training',f)       de training (Mini's, Jeugd & Senioren) is opnieuw getekend
//   VVW.sein(naam)              zelf een seintje geven; tien tegelijk worden er één (aan het eind van deze taak)
(function(){
'use strict';
const VIEWS=['home','gen','sen','rot','def','aanval','gf','leerlijn','mijn','mijntr','mijnoef','meer','privacy','toto','historie'];
const fout=e=>{if(window.console)console.error(e);if(window.vvwFout)try{vvwFout(e);}catch(x){}};
const veilig=(f,...a)=>{try{f(...a);}catch(e){fout(e);}};

// ---------- seintjes ----------
const wie={},klaar=new Set();
VVW.bij=(naam,f)=>{(wie[naam]=wie[naam]||[]).push(f);if(naam==='training')volgTraining();};
VVW.sein=naam=>{if(klaar.has(naam))return;klaar.add(naam);Promise.resolve().then(()=>{klaar.delete(naam);(wie[naam]||[]).forEach(f=>veilig(f));});};

// ---------- schermen ----------
const S=VVW.scherm={voor:[],na:[],overgang:null,
 lijst:VIEWS,
 nu:()=>VIEWS.find(k=>{const e=document.getElementById('v_'+k);return e&&e.style.display!=='none';})||'home',
 // app.js (setView) roept dit aan; toon() zet het scherm echt neer. direct = zonder animatie (terugknop)
 wissel(v,toon,direct){
  const was=S.nu();
  const doe=()=>{if(v!==was)S.voor.forEach(f=>veilig(f,v,was));toon();S.na.forEach(f=>veilig(f,v,was));VVW.sein('scherm');};
  if(!direct&&v!==was&&S.overgang)S.overgang(v,was,doe);else doe();}};

// ---------- vensters ----------
const D=window.HTMLDialogElement&&HTMLDialogElement.prototype;
if(D&&D.showModal)['show','showModal','close'].forEach(k=>{const o=D[k];D[k]=function(){const r=o.apply(this,arguments);VVW.sein('venster');return r;};});
document.addEventListener('close',()=>VVW.sein('venster'),true); // ook met Esc of een formulier gesloten

// ---------- training opnieuw getekend ----------
// alleen de twee trainingsschermen, en niet de animaties daarin
let volgt=false;
function volgTraining(){if(volgt)return;const L=['v_gen','v_sen'].map(k=>document.getElementById(k)).filter(Boolean);if(!L.length)return;volgt=true;
 const mo=new MutationObserver(ms=>{if(!VVW.alleenAnim(ms))VVW.sein('training');});
 L.forEach(e=>mo.observe(e,{childList:true,subtree:true,characterData:true}));}

// ---------- rol of team veranderd ----------
// een van deze sleutels wijzigt (inloggen, uitloggen, 'Wie ben je?', eerste eigen training): meteen kijken of iemand nog trainer is
const ROL=/^(vvw\.(rol|trainingen|senioren\.bewaard|eigen|mijnteam)|sgAdmin)$/;
const rol=()=>{if(VVW.rolCheck)VVW.rolCheck();};
VVW.bij('rol',rol);
try{const P=Storage.prototype;['setItem','removeItem','clear'].forEach(k=>{const o=P[k];
 P[k]=function(s){const r=o.apply(this,arguments);if(this===window.localStorage&&(k==='clear'||ROL.test(s)))VVW.sein('rol');return r;};});
}catch(e){setInterval(rol,1500);} // kan de browser dit niet: af en toe kijken, zoals voorheen
})();
