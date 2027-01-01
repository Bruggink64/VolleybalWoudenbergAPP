// supporters.js – "Deel met supporters" (januari 2027): een link per team naar supporter.html, voor opa's, oma's en anderen zonder account.
// De link bevat alleen de teamcode (#mb-1). Op Home bij een gekozen team en op Mijn (home2.js en mijn2.js zetten de regel neer).
// Volg je een team met de ster op Home, dan staat daar ook de schakelaar voor meldingen: de avond ervoor en bij de uitslag (push.js volg). Zonder account.
(function(){
'use strict';
const esc=VVW.esc,SITE='https://bruggink64.github.io/VolleybalWoudenbergAPP/supporter.html#';
// dezelfde teams die supporter.html kent; teams van andere clubs en eigen teamnamen niet
const code=t=>{const m=/^([DH]S|[MJX][ABC]|[NL][1-6])(?: (\d{1,2}))?$/.exec(String(t||'').trim());return m?m[1].toLowerCase()+(m[2]?'-'+m[2]:''):'';};
const link=t=>code(t)?SITE+code(t):'';
const tekst=t=>'Hoi! Hier zie je wanneer '+t+' van Volleybal Woudenberg speelt, waar het is en hoe het gaat. Je hoeft niets in te vullen, tik op de link:\n'+link(t);
// kort: zonder uitleg eronder, voor Mijn (daar staat zo min mogelijk tekst)
const regel=(t,kort)=>code(t)?'<button type="button" class="v-regel" data-supp="'+esc(t)+'"><svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 7.500L12 3.500l4 4M6 11H5v9.500h14V11h-1"/></svg><span><b>Deel met supporters</b>'+(kort?'':'<small>'+esc(t)+' volgen zonder account</small>')+'</span><svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>':'';
const P=()=>window.vvwPush;let bezig=false;
const melding=(t,ster)=>{const p=P();if(!p||!p.volg||p.kan()==='uit'||!(ster||p.volgtAan(t))||!code(t))return '';const a=p.volgtAan(t);
 return '<button type="button" class="v-regel" data-volg="'+esc(t)+'" aria-pressed="'+a+'"><svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/></svg><span><b>Meldingen van '+esc(t)+'</b><small>De avond ervoor en bij de uitslag</small></span><b>'+(a?'Aan':'Uit')+'</b></button>';};
async function zetVolg(t){
 if(bezig)return;bezig=true;const a=P().volgtAan(t);
 try{await (a?P().uit(t):P().volg(t));toast('Meldingen van '+t+' staan '+(a?'uit':'aan'));}
 catch(e){const c=e&&e.code;toast(c==='geblokkeerd'?'Meldingen zijn geweigerd. Zet ze aan in de instellingen van je telefoon.':c==='ios-beginscherm'?'Zet de app eerst op je beginscherm (Deel > Zet op beginscherm)':c==='nee'?'Deze browser kan geen meldingen ontvangen.':'Dat lukte niet. Controleer je internet en probeer het opnieuw.');}
 finally{bezig=false;if(window.vvwHomeTeken)vvwHomeTeken();}
}
document.addEventListener('click',e=>{const v=e.target.closest&&e.target.closest('[data-volg]');if(v)return zetVolg(v.dataset.volg);const b=e.target.closest&&e.target.closest('[data-supp]');if(b&&window.vvwWhatsApp)vvwWhatsApp(tekst(b.dataset.supp));});
window.vvwSupporters={link,tekst,regel,melding};
})();
