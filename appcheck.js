// App Check meten (december 2026): bewijs meesturen dat een verzoek aan de database uit deze app komt.
// Alleen meten: zolang App Check voor Firestore in de Firebase-console niet op "Enforce" staat, wordt er niets geweigerd.
// De app praat zonder Firebase-bibliotheek met Firestore (gewoon fetch). Daarom zit hier een dun laagje om fetch, dat alleen
// bij firestore.googleapis.com de header X-Firebase-AppCheck toevoegt als er een geldig bewijs is.
// - Nooit wachten: is er nog geen bewijs, dan gaat het verzoek zonder en wordt het bewijs op de achtergrond opgehaald.
// - Pas laden als de app echt iets uit de database vraagt.
// - Hooguit één nieuwe controle per 24 uur per apparaat, ook na een fout: gratis tot 10.000 per maand, gedeeld met de AI-hulp.
// Let op vóór het afdwingen: dan moet een verzoek wél op het bewijs wachten, en hebben de GitHub-taken (tools/*.mjs) een eigen bewijs nodig.
(function(){
'use strict';
// zelfde sleutels, app-naam en SDK-versie als hulp.js: dan delen ze één bewijs
const FB={apiKey:'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY',projectId:'vv-woudenberg-trainersapp',
 appId:'1:789192692876:web:8a9449912b003a2af517a9',authDomain:'vv-woudenberg-trainersapp.firebaseapp.com'};
const SITE='6LfCrkIuAAAAAJvbtCbt4aX5Cv3kyNx_kLjOFwqF',SDK='https://www.gstatic.com/firebasejs/13.4.0/';
const DOEL='https://firestore.googleapis.com/',LSK='vvw.appcheck',DAG=864e5;
// alleen op de echte site: lokaal en in de proefversie (afgeschermd iframe) geeft reCAPTCHA geen bewijs
if(location.hostname!=='bruggink64.github.io'&&!window.__appcheckTest)return;
if(location.origin==='null'||typeof window.fetch!=='function')return;
const lees=()=>{try{return JSON.parse(localStorage.getItem(LSK)||'null')||{};}catch(e){return {};}};
const bewaar=v=>{try{localStorage.setItem(LSK,JSON.stringify(v));return true;}catch(e){return false;}};
const einde=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp*1000||0;}catch(e){return 0;}};
let S=lees(),bezig=false;
const geldig=()=>typeof S.t==='string'&&S.e>Date.now()+60e3;
const bron=window.__appcheckTest||(async()=>{
 const [A,C]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-app-check.js')]);
 const ac=C.initializeAppCheck(A.initializeApp(FB,'hulp'),{provider:new C.ReCaptchaEnterpriseProvider(SITE),isTokenAutoRefreshEnabled:false});
 return (await C.getToken(ac,false)).token;});
async function haal(){
 S=lees(); // een ander tabblad kan het al gedaan hebben
 if(geldig()||Date.now()-(S.v||0)<DAG)return;
 // eerst de poging opschrijven; lukt opslaan niet (privémodus), dan niet controleren: anders bij elke start opnieuw
 S={v:Date.now()};if(!bewaar(S))return;
 try{const t=await bron(),e=einde(t);if(e){S={t,e,v:S.v};bewaar(S);}}catch(e){}
}
function plan(){
 if(bezig||geldig()||Date.now()-(S.v||0)<DAG)return;bezig=true;
 setTimeout(()=>haal().finally(()=>{bezig=false;}),window.__appcheckTest?0:4000);
}
const echt=window.fetch;
window.fetch=function(url,opt){
 try{if(typeof url==='string'&&url.startsWith(DOEL)){
  if(geldig()){const h=new Headers((opt&&opt.headers)||{});h.set('X-Firebase-AppCheck',S.t);opt=Object.assign({},opt,{headers:h});}
  else plan();
 }}catch(e){}
 return echt.call(this===undefined?window:this,url,opt);
};
})();
