// Knop "Idee?" (december 2026): op elk scherm zichtbaar, zodat iedereen meteen een suggestie kan sturen.
// Telefoon en tablet: zwevend rechtsonder, boven de onderbalk. Naar beneden scrollen maakt hem klein (alleen het lampje).
// Computer: vast in de zijbalk (in een laag venster zwevend). Opent de meedenker (meedenk.js; anders het formulier uit suggestie.js) en geeft mee op welk scherm je was.
// Vensters, de zaalmodus en het clubscherm liggen er vanzelf overheen.
(function(){
'use strict';
const kop=document.querySelector('header');
if(!kop||!window.vvwSuggestie||document.getElementById('ideeKnop'))return;
const SCHERM={home:'Home',gen:'Mini’s',sen:'Jeugd & Senioren',rot:'5-1 rotaties',def:'Verdediging',aanval:'Aanval',gf:'Goed/fout',leerlijn:'Leerlijn',
 mijn:'Mijn team',mijntr:'Mijn trainingen',mijnoef:'Mijn oefeningen',meer:'Meer',privacy:'Privacyverklaring',toto:'Club-Toto',historie:'Clubhistorie'};
const scherm=()=>Object.keys(SCHERM).find(k=>{const e=document.getElementById('v_'+k);return e&&e.style.display!=='none';});
const b=document.createElement('button');
b.type='button';b.id='ideeKnop';b.className='noprint';b.setAttribute('aria-label','Idee of suggestie sturen');
b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.1 1.2 1.3 2.4h5c.2-1.2.6-1.8 1.3-2.4A6 6 0 0 0 12 3z"/></svg><span>Idee?</span>';
b.onclick=()=>{const s=scherm();(window.vvwMeedenk||window.vvwSuggestie)(s?'App: '+SCHERM[s]:'Algemeen');};
kop.appendChild(b);
let y=scrollY;
addEventListener('scroll',()=>{const n=scrollY;if(Math.abs(n-y)<12)return;b.classList.toggle('klein',n>y&&n>80);y=n;},{passive:true});
})();
