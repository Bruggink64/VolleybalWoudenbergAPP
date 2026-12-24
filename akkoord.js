// akkoord.js – wachten op akkoord van de trainer of beheerder (december 2026).
// Wie zich aanmeldt zonder persoonlijke link (wieben.js, #team= of Mijn) hoort pas bij het team na akkoord. Dit bestand regelt:
// - de knop "Stuur me een melding bij akkoord" (push.js akkoordAan, verstuurd door tools/push-beheer.mjs), overal waar je wacht;
// - zien dat het akkoord er is, ook zonder melding: dan opent de onboarding (onboard.js) met "Je hoort bij HS 3!".
// Op dit apparaat: vvw.akkoord {uid, w:[{team,rol}] wacht nog, k:[{team,rol}] akkoord, nog te tonen}.
(function(){
'use strict';
const esc=VVW.esc,K='vvw.akkoord';
const A=()=>window.vvwAcc||null,S=()=>window.vvwSpelers||null,P=()=>window.vvwPush||null;
const tid=n=>S().teamId(n),zelfde=(a,b)=>tid(a.team)===tid(b.team)&&(a.rol==='trainer')===(b.rol==='trainer');
const trTeams=()=>{const a=VVW.lsGet('vvw.rol','')?VVW.get('vvw.teams.toegewezen',[]):[];return Array.isArray(a)?a:[];};
const verzoek=()=>{try{return A().trainerGevraagdTeams()||[];}catch(e){return [];}};
// alles waar je nu op wacht, volgens de laatst geladen gegevens
const wachtend=()=>S()&&A()?(S().mijnAanm()||[]).filter(a=>a.status==='nieuw').map(a=>({team:a.team,rol:a.rol==='ouder'?'ouder':'speler'})).concat(verzoek().map(t=>({team:t,rol:'trainer'}))):[];

// ---------- de knop ----------
let bezig=false,fout='';
const staatAan=L=>!!P()&&L.length>0&&L.every(x=>P().akkoordStaatAan(x));
function binnen(){
 const L=wachtend(),p=P();if(!L.length||!p)return '';
 const k=p.kan();
 if(k==='uit')return '';
 if(k==='ios-beginscherm')return '<b>🔔 Melding bij akkoord</b><p>Op een iPhone of iPad kan dat als de app op je beginscherm staat. '+(window.vvwInstall?vvwInstall.uitleg():'')+'</p><p>Open de app daarna vanaf je beginscherm en log daar nog één keer in. Bij Mijn staat dan de knop voor de melding.</p>';
 if(k==='geblokkeerd')return '<b>🔔 Melding bij akkoord</b><p>Meldingen zijn geblokkeerd op dit toestel. Zet ze aan in de instellingen, of kijk later zelf in de app.</p>';
 if(k!=='ok')return '<p>Deze browser kan geen melding sturen. Kijk later nog eens in de app: zodra er akkoord is, zie je dat meteen.</p>';
 if(staatAan(L))return '<p class="akkok">🔔 Je krijgt een melding zodra er akkoord is. Je hoeft nu niets te doen.</p>';
 return '<button type="button" class="akkgo" data-akk="aan"'+(bezig?' disabled':'')+'>'+(bezig?'Even geduld&hellip;':'🔔 Stuur me een melding bij akkoord')+'</button>'+(fout?'<p role="alert">'+esc(fout)+'</p>':'');
}
function css(){
 if(document.getElementById('akkCss'))return;const c=document.createElement('style');c.id='akkCss';
 c.textContent='.akk{display:flex;flex-direction:column;gap:8px;margin:10px 0;font-size:15px;line-height:1.45}.akk:empty{display:none}.akk p{margin:0}.akk .akkgo{background:#ffd100;color:#111;border-color:#ffd100;font-weight:700;min-height:48px;width:100%}.akk .akkok{font-weight:700}';
 document.head.appendChild(c);
}
function html(){css();return '<div class="akk">'+binnen()+'</div>';}
const teken=()=>document.querySelectorAll('.akk').forEach(e=>{const h=binnen();if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h;}});
async function aan(){
 if(bezig)return;bezig=true;fout='';teken();
 try{await P().akkoordAan(wachtend());}
 catch(e){fout=e&&e.code==='geblokkeerd'?'Je hebt meldingen geweigerd. Aanzetten kan nog in de instellingen van je telefoon.':'Aanzetten lukt nu niet. Probeer het later opnieuw bij Mijn.';}
 bezig=false;teken();
 try{if(window.vvwOnboarding)vvwOnboarding.ververs();if(window.vvwWieBen)vvwWieBen.ververs();}catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-akk="aan"]');if(b){e.preventDefault();aan();}});

// ---------- is er akkoord? ----------
const lees=u=>{const x=VVW.get(K,null);return x&&x.uid===u.uid&&Array.isArray(x.w)&&Array.isArray(x.k)?x:{uid:u.uid,w:[],k:[]};};
function kijk(){
 const a=A(),s=S(),u=a&&a.gebruiker&&a.gebruiker();if(!u||!s||a.rolBezig())return;
 const st=lees(u),voor=JSON.stringify(st),M=s.mijnAanm(),nu=wachtend(),klaar=[];if(!M)return;
 st.w.forEach(x=>{
  if(nu.some(y=>zelfde(x,y)))return;
  const ok=x.rol==='trainer'?trTeams().some(t=>tid(t)===tid(x.team)):M.some(y=>y.status==='ok'&&tid(y.team)===tid(x.team));
  klaar.push(x);if(ok)st.k.push(x); // anders: ingetrokken of geweigerd, Mijn laat dat zien
 });
 st.w=nu;
 if(JSON.stringify(st)!==voor)VVW.put(K,st);
 if(klaar.length&&P())P().akkoordWeg(klaar).catch(()=>{});
 if(!st.k.length||document.hidden||!window.__appKlaar||document.getElementById('spl')||window.vvwRondleidingBezig||!window.vvwOnboarding)return;
 if(window.vvwWieBen)vvwWieBen.wachtDicht(); // stond het wachtscherm nog open, dan maakt dat plaats
 if(vvwOnboarding.akkoord(st.k[0].team,st.k[0].rol)){st.k.shift();VVW.put(K,st);}
}
// Opnieuw ophalen zolang je wacht: bij het openen, bij terugkomen in de app (ook na een tik op de melding) en, met de app
// open, elke 30 seconden, hooguit 10 minuten lang.
let laatst=0,keer=0;
async function haal(){
 const a=A(),u=a&&a.gebruiker&&a.gebruiker();if(!u||document.hidden||Date.now()-laatst<5000)return;
 const w=lees(u).w;if(!w.length)return;laatst=Date.now();
 try{if(w.some(x=>x.rol==='trainer'))await a.rolOpnieuw();if(w.some(x=>x.rol!=='trainer'))await S().laadMijn();}catch(e){}
 kijk();
}
const terug=()=>{if(!document.hidden){keer=0;haal();}};
document.addEventListener('visibilitychange',terug);window.addEventListener('hashchange',terug);
setInterval(()=>{if(document.hidden)return;kijk();teken();if(keer<20&&Date.now()-laatst>=30000){if(laatst)keer++;haal();}},2000);
window.vvwAkkoord={html,wachtend,staatAan:()=>staatAan(wachtend())};
})();
