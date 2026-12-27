// Hulp bij "Eigen oefening maken" (december 2026).
// Bovenaan het eenvoudige scherm (eigen.js) beschrijft de trainer zijn idee in een paar woorden. Daarna:
// - AI-voorstel (alleen officiële trainers en de beheerder, vvw.rol): gratis AI van Cloudflare, dezelfde Worker als de meedenker
//   (tools/meedenker/worker.js). Gemini mag niet: Google verbiedt dat in apps die ook jongeren onder de 18 gebruiken.
//   De AI kiest een naam, schrijft "wat doen de spelers" en kiest een tekening uit de sjablonen of een bestaande oefening.
//   Zelf coördinaten verzinnen doet hij niet (daar zijn taalmodellen onbetrouwbaar in).
// - Zonder AI (geen trainer, daglimiet op, geen internet): de app zoekt zelf de best passende
//   bestaande oefeningen; tik op Gebruik om tekst en tekening over te nemen.
// Alles komt in de gewone velden, zichtbaar voor de trainer, met "Ongedaan maken".
(function(){
'use strict';
const URL_='https://volleybalapp-meedenker.yannick-bruggink.workers.dev';
const magAI=()=>{try{const r=localStorage.getItem('vvw.rol');return r==='trainer'||r==='beheerder';}catch(e){return false;}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const toast_=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};

// ---- toestand (blijft bewaard als eigen.js het scherm opnieuw tekent) ----
let idee='',bezig=false,melding='',treffers=null,isAI=false;

// ---- zoeken in bestaande oefeningen ----
const STOP=new Set('de het een en van op in met te voor naar aan of bij is die dat om je ze er zo als dan wordt worden elke na tot door dit uit over onder ook nog maar wel niet weer'.split(' '));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const stam=w=>{for(const e of ['tjes','jes','ers','en','es','er','je','s','e'])if(w.length-e.length>=4&&w.endsWith(e))return w.slice(0,-e.length);return w;};
const SYN={onderhand:'onderarm',bagger:'onderarm',toets:'bovenhand',vingerpas:'bovenhand',smash:'aanval',slaan:'aanval',opslag:'serv',service:'serv',serveer:'serv'};
const woorden=s=>(norm(s).match(/[a-z0-9]+/g)||[]).filter(w=>w.length>1&&!STOP.has(w)).map(stam).map(w=>SYN[w]||w);
function pool(mini){
 if(mini){const X=window.VWX||{};return Object.entries(X).filter(([,x])=>x&&x.t).map(([id,x])=>({id,mini:1,t:x.t,tekst:[x.i||''].concat(x.u||[]).join(' '),stappen:[x.i].concat(x.u||[]).filter(Boolean).map(String),min:x.min}));}
 return (window.SEN||[]).filter(d=>d&&d.id&&!d.eigen&&Array.isArray(d.p)&&d.p.length).map(d=>({id:d.id,t:d.t,tekst:[d.opzet||''].concat(d.stappen||[]).join(' '),stappen:[d.opzet].concat(d.stappen||[]).filter(Boolean),min:d.min,p:d.p,bal:d.bal}));
}
function zoek(vraag,mini,n){
 const q=[...new Set(woorden(vraag))];if(!q.length)return [];
 const lijst=pool(mini).map(d=>({d,ti:new Set(woorden(d.t)),tx:new Set(woorden(d.tekst))}));
 // zeldzame woorden tellen zwaarder (muur, onderhands) dan woorden die overal in staan (bal, spelers)
 const idf=w=>{const df=lijst.filter(r=>r.ti.has(w)||r.tx.has(w)).length;return Math.log((lijst.length+1)/(df+1))+0.2;};
 const g=Object.fromEntries(q.map(w=>[w,idf(w)]));
 return lijst.map(r=>{let s=0;
   q.forEach(w=>{if(r.ti.has(w))s+=3*g[w];else if(r.tx.has(w))s+=g[w];else if(w.length>=5&&[...r.ti,...r.tx].some(x=>x.startsWith(w.slice(0,5))))s+=0.5*g[w];});return [s,r.d];})
  .filter(r=>r[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,n).map(r=>r[1]);
}
// ---- AI bij Cloudflare ----
async function vraagAI(vraag,mini,kand){
 const kort=d=>d.t+' ('+String(d.tekst).slice(0,140).replace(/\s+/g,' ')+')';
 const tekeningen=(window.eigen&&window.eigen.sjLijst?window.eigen.sjLijst():[]).map(([k,n])=>'sj:'+k+' = '+n).concat(mini?[]:kand.slice(0,10).map(d=>'oef:'+d.id+' = '+kort(d)));
 const klok=new AbortController(),tm=setTimeout(()=>klok.abort(),30000); // hangt het, dan de terugval
 try{
  const s=await window.vvwAnoniem.sessie();
  const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'application/json'},signal:klok.signal,
   body:JSON.stringify({idToken:s.tok,oefening:{idee:vraag.slice(0,1000),mini:!!mini,tekeningen,voorbeelden:mini?kand.slice(0,6).map(kort):[]}})});
  if(!r.ok)throw Object.assign(new Error('AI'),{status:r.status});
  const j=await r.json(),tk=String(j.tekening||'');
  const v={t:String(j.naam||'').slice(0,80),stappen:(Array.isArray(j.stappen)?j.stappen:[]).map(x=>String(x).trim()).filter(Boolean).slice(0,8),min:+j.minuten||undefined};
  if(tk.startsWith('sj:'))v.sj=tk.slice(3);else if(tk.startsWith('oef:')&&!mini&&kand.some(d=>d.id===tk.slice(4)))v.van=tk.slice(4);
  if(!v.stappen.length)throw new Error('onbekend antwoord');
  return v;
 }finally{clearTimeout(tm);}
}

// ---- schermdeel ----
function html(mini){
 const ai=magAI();
 let h='<div class="hulp" id="hp_box"><label class="t" for="hp_v" style="margin-top:0">&#10024; Hulp bij maken</label>'
  +'<p class="note hp_u">'+(ai?'Beschrijf je idee, dan vult de AI hieronder een voorstel in.':'Beschrijf je idee, dan zoek ik vergelijkbare oefeningen.')+'</p>'
  +'<textarea id="hp_v" rows="2" maxlength="400" placeholder="Bijv. 3 tegen 3 over het net, na elke aanval doordraaien" oninput="vvwHulp.typ(this.value)">'+esc(idee)+'</textarea>'
  +'<div class="hp_k">'+(ai?'<button type="button" class="hp_ai" onclick="vvwHulp.ai()"'+(bezig?' disabled':'')+'>'+(bezig&&isAI?'Even denken...':'Maak voorstel')+'</button>':'')
  +'<button type="button" onclick="vvwHulp.zoek()"'+(bezig?' disabled':'')+'>'+(ai?'Zoek vergelijkbare':'Zoek vergelijkbare oefeningen')+'</button>'
  +(window.eigen&&window.eigen.hulpKan&&window.eigen.hulpKan()?'<button type="button" onclick="vvwHulp.terug()">Ongedaan maken</button>':'')+'</div>';
 if(melding)h+='<p class="note hp_m">'+esc(melding)+'</p>';
 if(treffers&&treffers.length){
  h+='<div class="hp_l">'+treffers.map((d,i)=>'<div class="hp_t">'+(d.p&&window.eigen&&window.eigen.svg?'<div class="hp_s">'+window.eigen.svg({t:d.t,p:d.p,bal:d.bal})+'</div>':'')
   +'<div><b>'+esc(d.t)+'</b><span class="note">'+esc(String(d.tekst).slice(0,110))+(String(d.tekst).length>110?'...':'')+'</span>'
   +'<button type="button" onclick="vvwHulp.gebruik('+i+')">Gebruik</button></div></div>').join('')+'</div>';
 }
 if(ai)h+='<p class="note hp_p">Je idee gaat naar een AI bij Cloudflare en wordt daar niet bewaard. Zet er geen namen van spelers in.</p>';
 return h+'</div>';
}
function ververs(){const b=$('hp_box');const info=window.eigen&&window.eigen.hulpInfo&&window.eigen.hulpInfo();if(!b||!info)return;
 const t=document.createElement('div');t.innerHTML=html(info.mini);b.replaceWith(t.firstChild);}
function vraagTekst(){const info=window.eigen.hulpInfo()||{};return (idee.trim()||[info.t,info.tekst].filter(Boolean).join('. ')).trim();}

// (1.56) de oefeningen (data.js of senioren.js) laden pas als ze nodig zijn: eerst laden, dan fn opnieuw
function eerst(info,fn){const g=info.mini?'mini':'sen';if(!window.VVW||!VVW.laad||VVW.geladen(g))return false;VVW.laad(g).then(fn,()=>{});return true;}
async function doeAI(){
 const info=window.eigen&&window.eigen.hulpInfo();if(!info||bezig)return;if(eerst(info,doeAI))return;
 const vraag=vraagTekst();if(vraag.length<4){melding='Schrijf eerst kort je idee op.';ververs();return;}
 bezig=true;isAI=true;melding='';treffers=null;ververs();
 const kand=zoek(vraag,info.mini,10);
 try{
  const v=await vraagAI(vraag,info.mini,kand);
  bezig=false;melding='Voorstel ingevuld. Pas aan wat je wilt, of tik op Ongedaan maken.';
  v.stil=true;window.eigen.hulpZet(v);
 }catch(e){
  bezig=false;
  melding=(!navigator.onLine?'Geen internet, dus geen AI.':e&&e.status===429?'De AI is nu te druk of heeft zijn gratis limiet voor vandaag bereikt.':'De AI lukt nu niet.')+' Hieronder vergelijkbare oefeningen.';
  treffers=kand.slice(0,3);if(!treffers.length)melding=melding.replace(' Hieronder vergelijkbare oefeningen.','');
  ververs();
 }
}
function doeZoek(){
 const info=window.eigen&&window.eigen.hulpInfo();if(!info)return;if(eerst(info,doeZoek))return;
 const vraag=vraagTekst();if(vraag.length<3){melding='Schrijf eerst kort je idee op.';treffers=null;ververs();return;}
 treffers=zoek(vraag,info.mini,3);isAI=false;
 melding=treffers.length?'Tik op Gebruik om tekst'+(info.mini?'':' en tekening')+' over te nemen.':'Niets gevonden dat erop lijkt. Probeer andere woorden.';
 ververs();
}
function gebruik(i){const d=treffers&&treffers[i];if(!d)return;
 treffers=null;melding='Overgenomen van "'+d.t+'". Pas aan wat je wilt, of tik op Ongedaan maken.';
 window.eigen.hulpZet({t:d.t+' (eigen versie)',stappen:d.stappen,min:[5,10,15,20].includes(d.min)?d.min:undefined,van:d.mini?undefined:d.id});
}
function css(){if($('hp_css'))return;const s=document.createElement('style');s.id='hp_css';s.textContent=
 '#eigDlg .hulp{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 14px;background:var(--card)}'
 +'#eigDlg .hulp textarea{width:100%;box-sizing:border-box}'
 +'#eigDlg .hp_k{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}'
 +'#eigDlg .hp_u{margin:0 0 6px}#eigDlg .hp_ai{background:var(--acc);color:#1d1d1b;border:0;font-weight:800}#eigDlg .hp_ai:disabled{opacity:.7}'
 +'#eigDlg .hp_m{margin:8px 0 0}#eigDlg .hp_p{margin:8px 0 0;font-size:11.5px;opacity:.8}'
 +'#eigDlg .hp_l{display:grid;gap:8px;margin-top:8px}'
 +'#eigDlg .hp_t{display:flex;gap:10px;align-items:flex-start;border-top:1px solid var(--line);padding-top:8px}'
 +'#eigDlg .hp_t>div:last-child{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}'
 +'#eigDlg .hp_t button{align-self:flex-start;margin-top:4px}'
 +'#eigDlg .hp_s{width:72px;flex:none}#eigDlg .hp_s svg{width:100%;height:auto;display:block}';
 document.head.appendChild(s);}
css();
window.vvwHulp={html,typ:v=>{idee=v;},ai:doeAI,zoek:doeZoek,gebruik,
 terug(){if(window.eigen&&window.eigen.hulpTerug){melding='';window.eigen.hulpTerug();}},
 // eigen.js roept dit aan bij het openen van een oefening: vorige idee/treffers weg
 reset(){idee='';melding='';treffers=null;bezig=false;}};
})();
