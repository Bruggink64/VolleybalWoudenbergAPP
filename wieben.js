// wieben.js – 'Wie ben je?' na de eerste keer inloggen, en Mijn rollen (december 2026).
// Wie voor het eerst inlogt en nog geen rol heeft (geen trainer of beheerder, nergens aangemeld, geen uitnodiging),
// krijgt één keer deze pagina. Meerdere rollen tegelijk kan: speler in een of meer teams, ouder van een of meer kinderen
// (alleen jeugd en mini's) en trainer van een of meer teams. Later invullen mag altijd; je opent hem opnieuw via
// Mijn account (Home) of Mijn > Mijn rollen.
// Wat er gebeurt:
// - speler en ouder: de bestaande aanmelding bij het team (spelers.js, teamspeler/<team>_<uid>), akkoord door de trainer of beheerder;
// - trainer: een verzoek aan de beheerder (account.js trainerVerzoek, veld trainer in aanmeldingen/<uid>). Niemand wordt zelf
//   trainer; de beheerder geeft toegang bij Beheer. Een uitnodigingslink van een trainer of de beheerder blijft ook werken.
// Op dit apparaat: vvw.wieben {<uid>:1} = de pagina is voor dit account al eens vanzelf getoond.
(function(){
'use strict';
const esc=VVW.esc;
const K='vvw.wieben';
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const LS=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}};
const msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const A=()=>window.vvwAcc||null,S=()=>window.vvwSpelers||null,F=()=>window.vvwFire||null;
const tid=n=>S()?S().teamId(n):String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const jeugd=n=>!!(S()&&S().jeugd(n));
const club=()=>{try{const H=window.HM;return H&&H.teams?H.teams().filter(t=>!(H.extraTeam&&H.extraTeam(t))):[];}catch(e){return [];}};
const trTeams=()=>{if(!LS('vvw.rol'))return [];try{const a=JSON.parse(LS('vvw.teams.toegewezen')||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[];}catch(e){return [];}};
const verzoek=()=>{try{return (A()&&A().trainerGevraagdTeams())||[];}catch(e){return [];}};
const aanm=()=>(S()&&S().mijnAanm()||[]);

let dlg=null,st=null,bezig=false,zeker='';
function nieuwSt(stap){
 const r=LS('vvw.spelerrol'),t=LS('vvw.spelerteam'),vn=(A()&&A().eigenNaam())||'';
 const o={stap,rol:{speler:false,ouder:false,trainer:false},naam:vn,spT:[],kids:[{k:'',t:''}],trT:[],nr:{},fout:'',weg:[]};
 // al een team gekozen op dit apparaat (bijv. via de ouders-link): alvast invullen
 if(stap==='wie'&&t&&club().includes(t)&&!aanm().some(a=>a.team===t)){if(r==='ouder'&&jeugd(t)){o.rol.ouder=true;o.kids[0].t=t;}
  else if(jeugd(t))o.voor=t; // jeugd of mini's: speler of ouder? Dat kiest iemand zelf, het team staat daarna klaar
  else{o.rol.speler=true;o.spT=[t];}}
 return o;
}
function css(){
 if(document.getElementById('wbCss'))return;const c=document.createElement('style');c.id='wbCss';
 c.textContent='dialog.wb{border:0;padding:0;width:min(640px,100vw);max-width:100vw;max-height:100dvh;border-radius:18px;background:var(--card,#101a2c);color:var(--ink,#e8eefc);box-shadow:0 20px 60px rgba(0,0,0,.5)}'
 +'dialog.wb::backdrop{background:rgba(5,10,20,.7)}'
 +'@media (max-width:640px){dialog.wb{width:100vw;height:100dvh;border-radius:0}}'
 +'.wb .wbin{padding:22px 22px 18px;display:flex;flex-direction:column;gap:14px;min-height:100%;box-sizing:border-box}'
 +'.wb h2{margin:0;font-size:24px;line-height:1.2}.wb h3{margin:6px 0 0;font-size:16px;display:flex;align-items:center;gap:8px}.wb p{margin:0}.wb .wbsub{color:var(--mut,#94a3b8);font-size:14px}'
 +'.wb .wbrol{display:grid;gap:10px}.wb .wbk{display:flex;align-items:center;gap:14px;text-align:left;width:100%;padding:14px 16px;border-radius:14px;border:2px solid var(--line,#2a3650);background:transparent;color:inherit;cursor:pointer;font:inherit}'
 +'.wb .wbk[aria-pressed="true"]{border-color:#ffd100;background:rgba(255,209,0,.1)}.wb .wbk .wbi{font-size:28px;line-height:1}.wb .wbk b{display:block;font-size:17px}.wb .wbk small{color:var(--mut,#94a3b8);font-size:14px}'
 +'.wb .wbk .wbv{margin-left:auto;width:24px;height:24px;border-radius:7px;border:2px solid var(--line,#2a3650);display:grid;place-items:center;font-weight:800;color:#111;flex:none}.wb .wbk[aria-pressed="true"] .wbv{background:#ffd100;border-color:#ffd100}'
 +'.wb .wbvak{border:1px solid var(--line,#2a3650);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}'
 +'.wb .wbchips{display:flex;flex-wrap:wrap;gap:6px}.wb .wbchips button{border-radius:999px;padding:6px 12px;font-size:14px;min-height:0}.wb .wbchips button[aria-pressed="true"]{background:#ffd100;color:#111;border-color:#ffd100;font-weight:700}'
 +'.wb label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--mut,#94a3b8)}.wb input,.wb select{font-size:16px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--line,#2a3650);background:rgba(127,127,127,.08);color:inherit;min-height:44px}.wb select option{color:#111}'
 +'.wb .wbkind{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 44px;gap:8px;align-items:end}.wb .wbkind>button{min-height:44px;padding:0;font-size:18px}'
 +'.wb .wbact{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:6px}.wb .wbact .wbgo{background:#ffd100;color:#111;border-color:#ffd100;font-weight:700}.wb .wblnk{background:none;border:0;box-shadow:none;color:var(--mut,#94a3b8);text-decoration:underline;padding:8px 4px}'
 +'.wb .wbfout{border-left:4px solid #f59e0b;padding:6px 10px;background:rgba(245,158,11,.1);border-radius:6px;font-size:14px}'
 +'.wb .wbrij{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 0;border-top:1px solid var(--line,#2a3650)}.wb .wbrij:first-of-type{border-top:0}.wb .wbrij>span:first-child{flex:1 1 200px;min-width:0}.wb .wbrij small{display:block;color:var(--mut,#94a3b8)}'
 +'.wb .wbpil{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap}.wb .wbpil.wacht{background:rgba(245,158,11,.18);color:#f59e0b}.wb .wbpil.ok{background:rgba(34,197,94,.18);color:#22c55e}.wb .wbpil.nee{background:rgba(239,68,68,.18);color:#ef4444}'
 +'.wb .wbnu{list-style:none;counter-reset:n;margin:0;padding:0;display:grid;gap:12px}.wb .wbnu li{counter-increment:n;position:relative;padding-left:40px}.wb .wbnu li:before{content:counter(n);position:absolute;left:0;top:0;width:28px;height:28px;box-sizing:border-box;border-radius:50%;border:2px solid var(--line,#2a3650);display:grid;place-items:center;font-weight:700;font-size:14px}.wb .wbnu li.ok:before{content:"\\2713";background:#22c55e;border-color:#22c55e;color:#06210f}.wb .wbnu small{display:block;color:var(--mut,#94a3b8);font-size:14px;line-height:1.4}'
 +'.wb .wbrij button{font-size:14px;padding:5px 10px;min-height:0}'
 +'.wb .wbnr{display:grid;gap:8px}.wb .wbnr input{max-width:140px}.wb .wbnrr{display:flex;align-items:flex-end;gap:8px;flex:1 1 100%}.wb .wbnrr label{flex:0 0 auto}.wb .wbnrr input{width:90px;min-height:38px}';
 document.head.appendChild(c);
}
function box(){
 if(!dlg){css();dlg=document.createElement('dialog');dlg.className='wb noprint';dlg.setAttribute('aria-label','Wie ben je?');document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>{if(st&&st.stap==='wie'&&!st.handmatig){e.preventDefault();sluit(true);}});}
 return dlg;
}
function sluit(later){if(dlg&&dlg.open)dlg.close();if(later)msg('Prima! Je vult het later in via Mijn account op Home of Mijn > Mijn rollen.');}

// ---------- schermen ----------
const ROL=[['speler','🏐','Speler','Ik speel zelf in een team'],['ouder','👨‍👩‍👧','Ouder','Mijn kind speelt bij de jeugd of de mini’s'],['trainer','📋','Trainer','Ik train een of meer teams']];
function wieHtml(){
 const n=Object.values(st.rol).filter(Boolean).length;
 return '<h2>'+(st.handmatig?'Rol of team toevoegen':'Welkom'+(st.naam?', '+esc(st.naam):'')+'! Wie ben je?')+'</h2>'
  +'<p class="wbsub">Kies alles wat bij je past: je kunt bijvoorbeeld zelf spelen, ouder zijn van een kind in de jeugd én een team trainen. Dan zie je in de app precies wat bij jou hoort.</p>'
  +'<div class="wbrol" role="group" aria-label="Wie ben je">'+ROL.map(([k,i,b,s])=>'<button type="button" class="wbk" data-rol="'+k+'" aria-pressed="'+!!st.rol[k]+'"><span class="wbi" aria-hidden="true">'+i+'</span><span><b>'+b+'</b><small>'+s+'</small></span><span class="wbv" aria-hidden="true">'+(st.rol[k]?'&#10003;':'')+'</span></button>').join('')+'</div>'
  +(st.fout?'<p class="wbfout">'+esc(st.fout)+'</p>':'')
  +'<div class="wbact"><button type="button" class="wbgo" data-w="verder"'+(n?'':' disabled')+'>Verder</button>'
  +(st.handmatig?'<button type="button" data-w="rollen">Terug</button>':'<button type="button" class="wblnk" data-w="later">Later invullen</button>')+'</div>';
}
const chip=(t,aan,attr)=>'<button type="button" '+attr+'="'+esc(t)+'" aria-pressed="'+aan+'">'+esc(t)+'</button>';
function teamsHtml(){
 const C=club(),CJ=C.filter(jeugd),u=A()&&A().gebruiker();
 const al=aanm().map(a=>a.team),trAl=trTeams().concat(verzoek());
 let h='<h2>Van welk team?</h2><p class="wbsub">Tik de teams aan. Je aanmelding gaat naar de trainer'+(st.rol.trainer?' (en je trainer-verzoek naar de beheerder)':'')+'; na akkoord zie je alles bij Mijn.</p>';
 if(!C.length)return h+'<p class="wbsub">De teams van de club worden geladen&hellip;</p><div class="wbact"><button type="button" data-w="terug">Terug</button></div>';
 h+='<label>Je voornaam<input data-naam maxlength="40" autocomplete="given-name" value="'+esc(st.naam)+'" placeholder="Bijv. Sanne"></label>';
 if(st.rol.speler)h+='<section class="wbvak"><h3>🏐 Ik speel in</h3><div class="wbchips">'+C.filter(t=>!al.includes(t)).map(t=>chip(t,st.spT.includes(t),'data-sp')).join('')+'</div>'
  +(st.spT.length?'<div class="wbnr">'+st.spT.map(t=>'<label>Rugnummer '+esc(t)+' (mag leeg)<input data-nr="'+esc(t)+'" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="'+esc(st.nr[t]||'')+'" placeholder="Bijv. 7"></label>').join('')+'<p class="wbsub">Je trainer ziet je nummer. Je kunt het later altijd aanpassen bij Mijn rollen; niemand anders dan je team ziet het.</p></div>':'')
  +(al.length?'<p class="wbsub">Al aangemeld bij: '+esc(al.join(', '))+'</p>':'')+'</section>';
 if(st.rol.ouder)h+='<section class="wbvak"><h3>👨‍👩‍👧 Ouder van</h3><p class="wbsub">Alleen jeugd en mini’s. Twee kinderen in hetzelfde team? Zet ze allebei met hetzelfde team erbij.</p>'
  +st.kids.map((x,i)=>'<div class="wbkind"><label>Voornaam kind<input data-kk="'+i+'" maxlength="40" autocomplete="off" value="'+esc(x.k)+'" placeholder="Bijv. Anna"></label>'
   +'<label>Team<select data-kt="'+i+'"><option value="">Kies het team</option>'+CJ.filter(t=>!al.includes(t)).map(t=>'<option'+(t===x.t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
   +(st.kids.length>1?'<button type="button" data-kx="'+i+'" aria-label="Kind weghalen" title="Weghalen">&times;</button>':'<span></span>')+'</div>').join('')
  +(st.kids.length<6?'<div><button type="button" data-w="kind">+ Nog een kind</button></div>':'')+'</section>';
 if(st.rol.trainer)h+='<section class="wbvak"><h3>📋 Ik train</h3><p class="wbsub">Je verzoek gaat naar de beheerder. Na akkoord zie je bij Mijn je spelers, kaarten en de Leerlijn. Heb je een uitnodigingslink van een trainer gekregen? Open die link, dan ben je meteen trainer.</p><div class="wbchips">'
  +C.filter(t=>!trAl.includes(t)).map(t=>chip(t,st.trT.includes(t),'data-tr')).join('')+'</div>'+(trAl.length?'<p class="wbsub">Al trainer of gevraagd: '+esc(trAl.join(', '))+'</p>':'')+'</section>';
 if(u&&!u.bevestigd&&(st.rol.speler||st.rol.ouder||st.rol.trainer))h+='<div class="wbfout">Bevestig eerst je e-mailadres met de link in de mail die we naar '+esc(u.email||'je')+' stuurden. Daarna kun je je aanmelden bij een team.'+A().mailHulp()+'<div class="wbact" style="padding-top:8px"><button type="button" data-w="bevok">Ik heb bevestigd</button><button type="button" data-w="bevnog">Stuur de mail opnieuw</button></div></div>';
 if(st.fout)h+='<p class="wbfout">'+esc(st.fout)+'</p>';
 return h+'<div class="wbact"><button type="button" class="wbgo" data-w="stuur"'+(bezig?' disabled':'')+'>'+(bezig?'Versturen&hellip;':'Versturen')+'</button><button type="button" data-w="terug">Terug</button>'+(st.handmatig?'':'<button type="button" class="wblnk" data-w="later">Later invullen</button>')+'</div>';
}
function rollenHtml(){
 const L=aanm(),T=trTeams(),V=verzoek(),isB=LS('vvw.rol')==='beheerder';
 const pil=s=>s==='ok'?'<span class="wbpil ok">Akkoord</span>':s==='nee'?'<span class="wbpil nee">Geweigerd</span>':'<span class="wbpil wacht">Wacht op akkoord</span>';
 const weg=(id,tekst)=>'<button type="button" data-weg="'+esc(id)+'">'+(zeker===id?'Zeker weten?':tekst)+'</button>';
 let r=[];
 if(isB)r.push('<div class="wbrij"><span><b>Beheerder</b><small>Je ziet en beheert alles</small></span><span class="wbpil ok">Actief</span></div>');
 T.forEach(t=>r.push('<div class="wbrij"><span><b>📋 Trainer van '+esc(t)+'</b><small>Gekoppeld door de beheerder</small></span><span class="wbpil ok">Akkoord</span></div>'));
 V.forEach(t=>r.push('<div class="wbrij"><span><b>📋 Trainer van '+esc(t)+'</b><small>Verzoek aan de beheerder</small></span>'+pil('nieuw')+weg('tv:'+t,'Intrekken')+'</div>'));
 L.filter(a=>a.rol!=='ouder').forEach(a=>r.push('<div class="wbrij"><span><b>🏐 Speler in '+esc(a.team)+'</b><small>'+esc(a.naam||'')+(a.status==='nieuw'?' · de trainer geeft akkoord':'')+'</small></span>'+pil(a.status)+weg('sp:'+a.team,a.status==='ok'?'Afmelden':'Intrekken')
  +(a.docId?'<span class="wbnrr"><label>Rugnummer<input data-nrid="'+esc(a.docId)+'" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="'+esc(a.nr||'')+'" placeholder="-"></label><button type="button" data-nrok="'+esc(a.docId)+'">Opslaan</button></span>':'')+'</div>'));
 L.filter(a=>a.rol==='ouder').forEach(a=>r.push('<div class="wbrij"><span><b>👨‍👩‍👧 Ouder'+(a.kind?' van '+esc(a.kind):'')+' ('+esc(a.team)+')</b><small>'+esc(a.naam||'')+(a.status==='nieuw'?' · de trainer geeft akkoord':'')+'</small></span>'+pil(a.status)+weg('sp:'+a.team,a.status==='ok'?'Afmelden':'Intrekken')+'</div>'));
 const wacht=V.length+L.filter(a=>a.status==='nieuw').length,R=window.vvwRondleiding,tour=st.stap==='klaar'&&!!R&&!R.isGezien();
 return '<h2>'+(st.stap==='klaar'?'Verstuurd!':'Mijn rollen')+'</h2>'
  +(st.stap==='klaar'?(wacht?'<ol class="wbnu"><li class="ok"><b>Je aanmelding is binnen</b><small>'+(V.length?L.some(a=>a.status==='nieuw')?'De trainer beoordeelt je aanmelding, de beheerder je trainer-verzoek.':'De beheerder ziet je verzoek in de app.':'De trainer van '+esc(L.filter(a=>a.status==='nieuw').map(a=>a.team).join(' en '))+' ziet hem in de app.')+'</small></li><li><b>Even wachten op akkoord</b><small>Jij hoeft niets te doen. Duurt het lang? Vraag '+(L.some(a=>a.status==='nieuw')?'je trainer':'de beheerder')+' om in de app te kijken.</small></li><li><b>Daarna hoor je bij je team</b><small>Je ziet dan alles van je team bij Mijn.</small></li></ol>':'<p class="wbsub">Alles staat klaar.</p>')
   :'<p class="wbsub">Wie je bent in de app en bij welke teams. Heb je meerdere rollen, dan wissel je bij Mijn met de knoppen bovenaan.</p>')
  +(st.fout?'<p class="wbfout">'+esc(st.fout)+'</p>':'')
  +(st.stap==='rollen'?'<section class="wbvak"><span class="wbnrr"><label style="flex:1 1 auto">Je voornaam<input data-mijnnaam maxlength="40" autocomplete="given-name" style="width:100%" value="'+esc((L.find(a=>a.naam)||{}).naam||(A()&&A().eigenNaam())||'')+'"></label><button type="button" data-w="naam">Opslaan</button></span><p class="wbsub">Zo zien je trainer en je team je.</p></section>':'')
  +(wacht&&window.vvwAkkoord?vvwAkkoord.html():'')
  +(tour?'<p class="wbsub">Terwijl je wacht kun je de app al gebruiken. We laten je in een paar stappen zien waar alles staat.</p>':'')
  +'<section class="wbvak">'+(r.length?r.join(''):'<p class="wbsub">'+(st.laden?'Laden&hellip;':'Nog geen rol. Tik op Rol of team toevoegen.')+'</p>')+'</section>'
  +'<div class="wbact">'+(tour?'<button type="button" class="wbgo" data-w="tour">Start de rondleiding</button>':'')+(st.stap==='klaar'?'<button type="button"'+(tour?'':' class="wbgo"')+' data-w="mijn">Naar Mijn</button>':'')+'<button type="button"'+(st.stap==='klaar'?'':' class="wbgo"')+' data-w="toevoegen">Rol of team toevoegen</button><button type="button" data-w="sluit">Sluiten</button></div>';
}
function teken(){
 if(!dlg||!dlg.open||!st)return;
 const sc=dlg.scrollTop;
 dlg.innerHTML='<div class="wbin">'+(st.stap==='wie'?wieHtml():st.stap==='teams'?teamsHtml():rollenHtml())+'</div>';
 dlg.scrollTop=sc;koppel();
}
function koppel(){
 const d=dlg,on=(q,fn)=>d.querySelectorAll(q).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 const lees=()=>{const n=d.querySelector('[data-naam]');if(n)st.naam=n.value.trim().replace(/\s+/g,' ').slice(0,40);
  d.querySelectorAll('[data-kk]').forEach(i=>{st.kids[+i.dataset.kk].k=i.value.trim().replace(/\s+/g,' ').slice(0,40);});
  d.querySelectorAll('[data-kt]').forEach(s=>{st.kids[+s.dataset.kt].t=s.value;});
  d.querySelectorAll('[data-nr]').forEach(i=>{st.nr[i.dataset.nr]=(S()?S().nrSchoon(i.value):i.value.replace(/\D/g,'').slice(0,2));});};
 on('[data-rol]',b=>{const k=b.dataset.rol;st.rol[k]=!st.rol[k];st.fout='';teken();});
 on('[data-sp]',b=>{lees();const t=b.dataset.sp,i=st.spT.indexOf(t);if(i>=0)st.spT.splice(i,1);else if(st.spT.length<3)st.spT.push(t);else{st.fout='Je kunt in maximaal 3 teams als speler staan.';}teken();});
 on('[data-tr]',b=>{lees();const t=b.dataset.tr,i=st.trT.indexOf(t);if(i>=0)st.trT.splice(i,1);else st.trT.push(t);teken();});
 on('[data-kx]',b=>{lees();st.kids.splice(+b.dataset.kx,1);teken();});
 on('[data-weg]',b=>trekIn(b.dataset.weg));
 on('[data-nrok]',async b=>{const id=b.dataset.nrok,i=d.querySelector('[data-nrid="'+id+'"]');if(!i||!S())return;st.fout='';try{const n=await VVW.opslaan('[data-nrok="'+VVW.attr(id)+'"]',()=>S().zetNr(id,i.value));msg(n?'Rugnummer '+n+' opgeslagen':'Rugnummer gewist');}catch(e){if(st)st.fout=e&&e.status===403?'Rugnummer opslaan kan nog niet (regels worden bijgewerkt)':'Rugnummer opslaan lukte niet. Probeer het opnieuw.';}teken();});
 on('[data-w="naam"]',async()=>{const i=d.querySelector('[data-mijnnaam]'),n=i.value.trim();st.fout='';if(!n){i.focus();return;}
  try{let ok=false;await VVW.opslaan('[data-w="naam"]',async()=>{ok=await A().naamOveral(n);});if(ok)msg('Je naam is opgeslagen');else if(st)st.fout='Je naam is opgeslagen, maar nog niet bij elk team. Probeer het later opnieuw.';}catch(e){if(st)st.fout='Je naam opslaan lukte niet. Probeer het opnieuw.';}teken();});
 on('[data-w]:not([data-w="naam"])',b=>{const w=b.dataset.w;
  if(w==='later'){sluit(true);return;}
  if(w==='sluit'){sluit(false);return;}
  if(w==='verder'){st.fout='';if(st.voor){if(st.rol.ouder)st.kids[0].t=st.voor;else if(st.rol.speler)st.spT=[st.voor];st.voor='';}st.stap='teams';teken();d.scrollTop=0;return;}
  if(w==='terug'){lees();st.fout='';st.stap='wie';teken();return;}
  if(w==='kind'){lees();st.kids.push({k:'',t:''});teken();return;}
  if(w==='stuur'){lees();stuur();return;}
  if(w==='toevoegen'){const h=nieuwSt('wie');h.handmatig=true;st=h;teken();d.scrollTop=0;return;}
  if(w==='rollen'){st={stap:'rollen',handmatig:true,fout:''};teken();return;}
  if(w==='tour'){sluit(false);window.vvwRondleiding();return;}
  if(w==='mijn'){sluit(false);try{if(typeof setView==='function')setView('mijn');scrollTo(0,0);}catch(e){}return;}
  if(w==='bevnog'){const f=F();if(f)f.bevestig().then(()=>msg(A().mailWeer()),e=>msg(A().mailWeer(e||{})));return;}
  if(w==='bevok'){lees();const f=F();if(f)f.ververs().then(ok=>{const u=A()&&A().gebruiker();if(ok&&u){u.bevestigd=true;msg('E-mailadres bevestigd');try{A().rolOpnieuw();}catch(e){}teken();}else msg('Nog niet bevestigd: klik eerst op de link in de mail');},()=>msg('Controleren lukt nu niet, probeer het opnieuw'));return;}
 });
 d.querySelectorAll('[data-kt]').forEach(s=>s.onchange=()=>lees());
 d.querySelectorAll('[data-nr],[data-nrid]').forEach(i=>i.oninput=()=>{const n=i.value.replace(/\D/g,'').slice(0,2);if(n!==i.value)i.value=n;});
}
// ---------- versturen ----------
async function stuur(){
 const s=S(),a=A(),u=a&&a.gebruiker();st.fout='';
 if(!s||!u){st.fout='Log eerst in bij Mijn account op Home.';teken();return;}
 const kids=st.rol.ouder?st.kids.filter(x=>x.k||x.t):[];
 if(!st.naam){st.fout='Vul je voornaam in.';teken();const n=dlg.querySelector('[data-naam]');if(n)n.focus();return;}
 if(st.rol.speler&&!st.spT.length){st.fout='Tik het team aan waarin je speelt.';teken();return;}
 if(st.rol.ouder&&!kids.length){st.fout='Vul de voornaam en het team van je kind in.';teken();return;}
 if(kids.some(x=>!x.k||!x.t)){st.fout='Vul bij elk kind de voornaam én het team in.';teken();return;}
 if(st.rol.trainer&&!st.trT.length){st.fout='Tik het team aan dat je traint.';teken();return;}
 // kinderen per team samenvoegen: één aanmelding per team ("Anna en Bo")
 const ouder=new Map();kids.forEach(x=>{const l=ouder.get(x.t)||[];if(!l.includes(x.k))l.push(x.k);ouder.set(x.t,l);});
 const dubbel=(st.rol.speler?st.spT:[]).filter(t=>ouder.has(t));
 if(dubbel.length){st.fout='Je kunt in '+dubbel.join(', ')+' niet tegelijk speler en ouder zijn. Kies er één.';teken();return;}
 if(!u.bevestigd&&(st.rol.speler||ouder.size)){st.fout='Bevestig eerst je e-mailadres (zie hierboven).';teken();return;}
 bezig=true;teken();
 try{await a.zetNaam(st.naam);}catch(e){} // ook bij je account, zodat de beheerder bij een trainer-verzoek een echte naam ziet
 const mis=[];let eerste=null;
 for(const t of (st.rol.speler?st.spT:[])){try{await s.aanmelden(t,st.naam,{rol:'speler',nr:st.nr[t]});eerste=eerste||{t,r:'speler'};}catch(e){mis.push(t);}}
 for(const [t,l] of ouder){const k=l.length>1?l.slice(0,-1).join(', ')+' en '+l[l.length-1]:l[0];try{await s.aanmelden(t,st.naam,{rol:'ouder',kind:k.slice(0,40)});eerste=eerste||{t,r:'ouder'};}catch(e){mis.push(t);}}
 let trMis=false;
 if(st.rol.trainer){try{await a.trainerVerzoek(verzoek().concat(st.trT));}catch(e){trMis=true;}}
 bezig=false;
 // eerste team meteen tonen bij Mijn (als je nog geen team als speler of ouder had gekozen)
 if(eerste&&(!LS('vvw.spelerteam')||!aanm().length)){try{localStorage.setItem('vvw.spelerteam',eerste.t);}catch(e){}s.zetRol(eerste.r);}
 try{await s.laadMijn();}catch(e){}
 const fout=[];if(mis.length)fout.push('Aanmelden bij '+mis.join(', ')+' lukte niet. Probeer het later opnieuw.');
 if(trMis)fout.push('Je trainer-verzoek kon nog niet worden verstuurd. Probeer het later opnieuw, of vraag de beheerder of een trainer van je team om een uitnodigingslink.');
 st={stap:'klaar',fout:fout.join(' ')};
 try{if(window.vvwHomeTeken)vvwHomeTeken();if(window.mijnVerversen)mijnVerversen();}catch(e){}
 teken();dlg.scrollTop=0;
}
async function trekIn(sl){
 if(zeker!==sl){zeker=sl;teken();return;}zeker='';
 const s=S(),a=A();
 try{
  if(sl.startsWith('tv:')){const t=sl.slice(3);await a.trainerVerzoek(verzoek().filter(x=>x!==t));msg('Trainer-verzoek voor '+t+' ingetrokken');}
  else{const t=sl.slice(3);await s.afmelden(t);if(LS('vvw.spelerteam')===t){try{localStorage.removeItem('vvw.spelerteam');}catch(e){}}await s.laadMijn();msg('Afgemeld bij '+t);}
 }catch(e){msg('Dat lukte niet, probeer het opnieuw');}
 try{if(window.vvwHomeTeken)vvwHomeTeken();if(window.mijnVerversen)mijnVerversen();}catch(e){}
 teken();
}
// ---------- openen ----------
function toon(o){const d=box();st=o;zeker='';if(!d.open){d.showModal?d.showModal():d.setAttribute('open','');}teken();d.scrollTop=0;}
// Mijn rollen (Mijn account op Home, Mijn > Mijn rollen)
async function open(){
 const a=A();if(!a||!a.aan()){msg('Log eerst in bij Mijn account op Home');try{if(typeof setView==='function')setView('home');}catch(e){}return;}
 toon({stap:'rollen',handmatig:true,fout:'',laden:true});
 try{await S().laadMijn();}catch(e){}
 if(st&&st.stap==='rollen'){st.laden=false;teken();}
}
// na het inloggen (account.js rol()): één keer vanzelf voor wie nog geen rol heeft
let poging=0;
async function misschien(){
 const a=A(),s=S(),u=a&&a.gebruiker();if(!a||!s||!u||navigator.webdriver)return;
 const o=get(K,{});if(o[u.uid])return;
 if(LS('vvw.rol')||LS('sgAdmin')==='1'||a.uitnodiging()||verzoek().length)return;
 const L=await s.laadMijn();
 if(L===null){if(poging++<3)setTimeout(misschien,4000);return;}
 if(L.length){o[u.uid]=1;put(K,o);return;}
 if(document.querySelector('dialog[open],.acc-dlg')||document.querySelector('.driver-popover')){if(poging++<20)setTimeout(misschien,3000);return;}
 if(dlg&&dlg.open)return;
 o[u.uid]=1;put(K,o);
 toon(nieuwSt('wie'));
}
window.vvwWieBen={open,misschien,
 // akkoord.js: het wachtscherm opnieuw tekenen, en dicht zodra er akkoord is
 ververs:()=>{if(st&&st.stap==='klaar')teken();},wachtDicht:()=>{if(dlg&&dlg.open&&st&&st.stap==='klaar')sluit(false);},
 toevoegen:()=>{const h=nieuwSt('wie');h.handmatig=true;toon(h);}};
// account.js tekent zijn blok al voordat dit bestand er is: opnieuw tekenen voor de knop Mijn rollen
try{if(window.vvwAcc)vvwAcc.ui();}catch(e){}
})();
