// Meedenker (december 2026): een kort gesprek met een AI die helpt om van een idee een duidelijke suggestie te maken.
// Opent via de knop Idee? (ideeknop.js) en via Denk met me mee in het formulier (suggestie.js). De AI draait gratis bij Cloudflare
// (tools/meedenker/worker.js); berichten worden daar niet bewaard. Het lid leest de suggestie na in het gewone formulier en verstuurt hem
// zelf; goedkeuren blijft bij de beheerder. Doet de meedenker het niet (geen internet, daglimiet op), dan opent het gewone formulier met de tekst.
(function(){
'use strict';
const URL_='https://volleybalapp-meedenker.yannick-bruggink.workers.dev';
const S=window.vvwSugVenster;if(!S)return;
const esc=VVW.esc,MAX=600,MEE=11; // zelfde grenzen als de Worker: alleen de laatste 11 berichten gaan mee, het gesprek mag langer duren
const css=document.createElement('style');
css.textContent='.sgd .mdl{display:flex;flex-direction:column;gap:8px;max-height:min(46vh,420px);overflow:auto;margin:0 0 10px;overscroll-behavior:contain}'
+'.sgd .mdb{max-width:86%;padding:9px 12px;border-radius:14px;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;margin:0}'
+'.sgd .mdb.ai{align-self:flex-start;background:var(--chip);border-bottom-left-radius:4px}.sgd .mdb.lid{align-self:flex-end;background:var(--acc);color:#1d1d1b;border-bottom-right-radius:4px}'
+'.sgd .mdv{border:1px solid var(--acc);border-radius:12px;padding:10px 12px;font-size:15px}.sgd .mdv b{display:block;margin-bottom:4px}.sgd .mdv p{margin:0 0 10px;white-space:pre-wrap;overflow-wrap:anywhere}'
+'.sgd form.mdin{padding:0}.sgd #mdk .err{margin:6px 0 0;min-height:0}.sgd .mdin{display:flex;gap:8px;align-items:flex-end}.sgd .mdin textarea{flex:1;min-height:48px;height:48px;max-height:140px;font-size:16px}.sgd .mdin button{flex:none;min-height:48px}'
+'.sgd .mdo{align-self:flex-start;min-height:44px}.sgd .mdp{color:var(--mut);font-size:14px;margin:10px 0 0}';
document.head.appendChild(css);
let over='',B=[],voorstel=null,bezig=false,stop=false,fout='',beurt=0;
// wie vraagt het: alleen de rol gaat mee, geen naam of team
const LS=k=>VVW.lsGet(k,'')||'';
function rol(){
 if(LS('vvw.rol')==='beheerder'||LS('sgAdmin')==='1')return 'beheerder';
 if(!(window.vvwAcc&&vvwAcc.aan&&vvwAcc.aan()))return 'gast';
 if(LS('vvw.rol')==='trainer')return 'trainer';
 const A=(window.vvwSpelers&&vvwSpelers.mijnAanm&&vvwSpelers.mijnAanm())||[],ok=A.filter(a=>a.status==='ok');
 return ok.length?(ok.some(a=>a.rol!=='ouder')?'speler':'ouder'):A.some(a=>a.status==='nieuw')?'wacht':'los';
}
// knop onder het antwoord: open = naam uit SCHERMEN in worker.js -> [tekst, openen, mag het]
const tr=()=>!(VVW.speler&&VVW.speler()),inl=()=>rol()!=='gast',sc=v=>()=>{setView(v);scrollTo(0,0);},ja=()=>true;
const OPEN={account:['Inloggen of account',()=>vvwAcc.dlg(),()=>!!(window.vvwAcc&&vvwAcc.dlg)],rollen:['Open Mijn rollen',()=>vvwWieBen.open(),()=>inl()&&!!window.vvwWieBen],
 home:['Naar Home',sc('home'),ja],mijn:['Naar Mijn',sc('mijn'),ja],meer:['Naar Meer',sc('meer'),ja],mini:['Naar Mini’s',sc('gen'),tr],jeugdsenioren:['Naar Jeugd & Senioren',sc('sen'),tr],
 mijntrainingen:['Naar Mijn trainingen',sc('mijntr'),tr],mijnoefeningen:['Naar Mijn oefeningen',sc('mijnoef'),tr],leerlijn:['Naar de Leerlijn',sc('leerlijn'),tr],
 rotaties:['Naar 5-1 rotaties',sc('rot'),ja],verdediging:['Naar Verdediging',sc('def'),ja],aanval:['Naar Aanval',sc('aanval'),ja],goedfout:['Naar Goed naast fout',sc('gf'),ja],
 toto:['Naar Club-Toto',sc('toto'),inl],historie:['Naar Clubhistorie',sc('historie'),ja],netduik:['Speel Net-duik',()=>vvwSpel.naar(),()=>!!(window.vvwSpel&&vvwSpel.plek())]};
const mag=o=>{try{return Object.hasOwn(OPEN,o)&&OPEN[o][2]();}catch(e){return false;}};
let open='';
// korte antwoorden op een suggestie: ja = meteen naar nalezen en versturen, nee = suggestie weg
const kort=t=>t.toLowerCase().replace(/[^a-zà-ÿ ]/g,' ').replace(/\s+/g,' ').trim();
const isJa=t=>/^(ja|jaa+|jep|yes|ok|oke|oké|okay|prima|top|goed|klopt|akkoord|graag|perfect|doe maar|stuur maar|verstuur|versturen|verstuur maar)( (ja|is|dat|dit|hij|het|zo|klopt|goed|prima|top|graag|hoor|doe|maar|stuur|verstuur|versturen|wel|helemaal|perfect|dank|je|dankjewel|bedankt))*$/.test(kort(t));
const isNee=t=>/^(nee|neen|nee dank ?je( ?wel)?|nee bedankt|(nee )?(laat|hoeft) (maar|niet)( meer)?( hoor)?|(nee )?stop maar)$/.test(kort(t));
const nalezen=()=>window.vvwSuggestie(over,{tekst:voorstel.suggestie,soort:voorstel.soort});
const start=()=>over&&!/^(App: |Algemeen$)/.test(over)?'Hoi! Wat kan er beter aan deze oefening? Ik denk met je mee en maak er een duidelijke suggestie van.'
 :'Hoi! Zoek je iets in de app, werkt er iets niet of heb je een idee? Ik leg uit hoe het werkt, of maak er samen met jou een suggestie van.';
const eigenTekst=()=>B.filter(b=>b.r==='lid').map(b=>b.t).join('\n');
function teken(tekst){
 const vol=stop;
 const d=S.show('<div class="sgb" id="mdk"><h2>Idee of vraag? <button type="button" data-x>Sluiten</button></h2>'
  +'<div class="mdl" role="log" aria-live="polite"><p class="mdb ai">'+esc(start())+'</p>'+B.map(b=>'<p class="mdb '+b.r+'">'+esc(b.t)+'</p>').join('')
  +(bezig?'<p class="mdb ai">Even denken…</p>':'')
  +(!bezig&&open&&!voorstel?'<button type="button" class="sgo mdo" data-open>'+esc(OPEN[open][0])+'</button>':'')
  +(voorstel?'<div class="mdv"><b>Jouw suggestie</b><p>'+esc(voorstel.suggestie)+'</p><button type="button" class="sgo" data-klaar>Nalezen en versturen</button></div>':'')+'</div>'
  +(vol?'':'<form class="mdin" novalidate><textarea id="md_t" maxlength="'+MAX+'" rows="1" aria-label="Je bericht" placeholder="'+(voorstel?'Iets aanpassen?':'Typ je idee of vraag')+'"></textarea><button type="submit" class="sgo"'+(bezig?' disabled':'')+'>Stuur</button></form>')
  +'<p class="err" role="alert">'+esc(fout)+'</p>'
  +'<p class="mdp">Je praat met een AI, geen mens. Noem geen namen of telefoonnummers.'+(B.length?'':' Je berichten en je rol (zoals speler of ouder) gaan naar Cloudflare en worden daar niet bewaard.')+'</p>'
  +'<div class="sgf"><button type="button" class="lnk" data-zelf>Liever zelf invullen</button></div></div>');
 d.querySelector('[data-x]').onclick=S.close;
 d.querySelector('[data-zelf]').onclick=()=>{const t=d.querySelector('#md_t');window.vvwSuggestie(over,{tekst:[eigenTekst(),t?t.value.trim():''].filter(Boolean).join('\n')});};
 const g=d.querySelector('[data-open]');if(g)g.onclick=()=>{const f=OPEN[open][1];S.close();f();};
 const k=d.querySelector('[data-klaar]');if(k)k.onclick=nalezen;
 const f=d.querySelector('form'),t=d.querySelector('#md_t');
 if(f){t.value=tekst||'';f.onsubmit=e=>{e.preventDefault();stuur(t.value);};
  t.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();stuur(t.value);}};
  // op een telefoon niet vanzelf in het vak: het toetsenbord zou over het antwoord heen schuiven
  if(matchMedia('(pointer:fine)').matches)setTimeout(()=>{if(t.isConnected)t.focus();},30);}
 // het nieuwste bericht in beeld houden, ook als het venster daarna nog van hoogte verandert (toetsenbord, lettertype)
 const l=d.querySelector('.mdl'),onder=()=>{l.scrollTop=l.scrollHeight;};onder();
 if(window.ResizeObserver){const w=new ResizeObserver(onder);w.observe(l);setTimeout(()=>w.disconnect(),1500);}
}
const zichtbaar=()=>{const e=document.getElementById('mdk');return !!e&&!!e.closest('dialog[open]');};
async function stuur(x){
 const t=x.trim();if(!t||bezig)return;
 if(voorstel&&isJa(t)){nalezen();return;}
 if(isNee(t))voorstel=null;
 B.push({r:'lid',t});open='';bezig=true;fout='';const nr=++beurt;teken();
 const klok=new AbortController(),tm=setTimeout(()=>klok.abort(),25000);
 let j=null,st=0;
 try{const s=await window.vvwAnoniem.sessie();
  const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:s.tok,over,rol:rol(),berichten:B.slice(-MEE)}),signal:klok.signal});
  st=r.status;if(r.ok)j=await r.json();}catch(e){}
 clearTimeout(tm);if(nr!==beurt)return; // intussen een nieuw gesprek begonnen
 bezig=false;
 if(!j||!j.antwoord){B.pop();fout=st===429?'De meedenker heeft het even druk. Probeer het later nog eens, of vul je idee zelf in.':'De meedenker is er nu even niet. Tik op Liever zelf invullen, dan komt je idee gewoon aan.';if(zichtbaar())teken(t);return;}
 B.push({r:'ai',t:String(j.antwoord),...(j.suggestie?{s:String(j.suggestie)}:{})});stop=!!j.stop;open=mag(j.open)?j.open:'';if(j.suggestie)voorstel={suggestie:String(j.suggestie),soort:String(j.soort||'')}; // anders blijft de vorige suggestie staan
 if(zichtbaar())teken();
}
// zelfde plek en nog niet verstuurd: het gesprek gaat verder waar het was (binnen deze keer dat de app open is)
window.vvwMeedenk=o=>{o=o||'Algemeen';if(o!==over){over=o;B=[];voorstel=null;open='';bezig=false;stop=false;beurt++;}fout='';teken();};
window.vvwMeedenk.klaar=()=>{over='';}; // verstuurd: de volgende keer een nieuw gesprek
})();
