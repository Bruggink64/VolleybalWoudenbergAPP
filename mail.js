// mail.js – uitnodigingen mailen vanuit de postbus van de vereniging (december 2026).
// Een knop <button data-vmail="speler|trainer" data-c="<code>" data-t="<team>" data-r="speler|ouder|trainer"> opent een venster met een e-mailadres.
// De mail zelf (tekst en link) maakt de Cloudflare Worker (tools/mail/worker.js, /uitnodig): die controleert dat de link bestaat en dat
// de afzender trainer van dat team (of beheerder) is. Gebruikt in mijn.js, teambeheer.js en suggestie.js.
(function(){
'use strict';
const esc=VVW.esc;let dlg=null,u=null,klaar=[],bezig=false;
const knop=(soort,code,team,rol,cls)=>'<button type="button"'+(cls?' class="'+cls+'"':'')+' data-vmail="'+esc(soort)+'" data-c="'+esc(code)+'" data-t="'+esc(team||'')+'" data-r="'+esc(rol||soort)+'">Mailen</button>';
const FOUT={400:'Dat e-mailadres klopt niet.',401:'Je bent niet meer ingelogd. Log opnieuw in.',403:'Alleen een trainer van dit team kan deze uitnodiging mailen.',410:'Deze link werkt niet meer. Maak een nieuwe link.',
 429:'Deze uitnodiging is al naar dit adres gemaild, of je hebt vandaag het maximum bereikt.'};
function teken(fout,waarde){
 if(!dlg){dlg=document.createElement('dialog');dlg.className='rs-dlg noprint';dlg.setAttribute('aria-labelledby','vmT');document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-vmx]'))dlg.close();});
  dlg.addEventListener('submit',e=>{e.preventDefault();stuur(dlg.querySelector('input'));});}
 const wie=u.rol==='trainer'?'trainer':u.rol==='ouder'?'ouder':'speler';
 dlg.innerHTML='<div class="rs"><div><div class="rs-eb">'+esc(u.team)+'</div><h3 id="vmT" class="rs-groot">Uitnodiging mailen</h3><p class="rs-mut">De '+wie+' krijgt een mail van Volleybal Woudenberg met deze link.</p></div>'
  +(klaar.length?'<p class="rs-mut" role="status">Gemaild naar '+esc(klaar.join(', '))+'.</p>':'')
  +'<form novalidate><label class="rs-mut" for="vmE">'+(klaar.length?'Nog iemand uitnodigen? Vul het e-mailadres in':'E-mailadres')+'</label><input id="vmE" type="email" inputmode="email" autocomplete="off" maxlength="120" value="'+esc(waarde||'')+'">'
  +(fout?'<p class="rs-mut rs-rood" role="alert">'+esc(fout)+'</p>':'')+'<div class="rs-act"><button type="submit">Verstuur</button><button type="button" class="rs-2" data-vmx>'+(klaar.length?'Klaar':'Annuleren')+'</button></div></form></div>';
 if(!dlg.open){try{dlg.showModal();}catch(e){dlg.setAttribute('open','');}}
 dlg.querySelector('input').focus();
}
async function stuur(i){
 const a=i.value.trim(),F=window.vvwFire;if(bezig)return;
 if(!/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(a))return teken('Vul één geldig e-mailadres in.',a);
 bezig=true;const b=dlg.querySelector('[type=submit]');b.disabled=true;b.textContent='Versturen…';
 try{await F.mailhulp('/uitnodig',{soort:u.soort,code:u.code,email:a});
  // een traineruitnodiging werkt één keer: na versturen dus klaar
  if(u.soort==='trainer'){dlg.close();if(typeof toast==='function')toast('Uitnodiging gemaild naar '+a);}else{klaar.push(a);teken();}}
 catch(e){teken(FOUT[e&&e.status]||'Versturen lukt nu niet. Probeer het later opnieuw, of deel de link via WhatsApp.',a);}
 finally{bezig=false;}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vmail]');if(!b||bezig)return;
 u={soort:b.dataset.vmail,code:b.dataset.c,team:b.dataset.t,rol:b.dataset.r};klaar=[];teken();});
window.vvwMail={knop};
})();
