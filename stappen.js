// Stap voor stap een training maken (Jeugd & Senioren, december 2026).
// Eén vraag tegelijk: eerst voor wie, daarna per deel van de training drie voorstellen met plaatje. Tik er één aan en je gaat
// door naar het volgende deel. Aan het eind het overzicht met Bewaar en Klaar, naar de training (het gewone scherm).
// Gebruikt window.senAPI uit senioren-app.js en $, esc, toast en LS uit app.js.
(function(){
const A=()=>window.senAPI;
const W={stap:0,team:'',n:12,focus:[],opb:'std',items:[],toon:[],vb:'',thKies:false,naam:''};
const DAG=()=>new Date().toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'});
const kort=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s;};
const mijnTeams=()=>{const a=LS.get('vvw.mijnteam',[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.team==='string'&&x.team).slice(0,5):[];};
const FOC=()=>['pass','serve','aanval','blok','blokv','vral','vsrv','sideout','sv','trans','rally','cond'].filter(k=>A().TN[k]);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
let plN=0;
// klein stilstaand plaatje (zonder 3D en zonder dubbele id's)
function plaatje(d){if(!d.p||!d.p.length)return '<span class="stnt">geen tekening nodig</span>';const k='w'+(++plN);
 return A().anim(d).replace('class="senv"','class="senv tmsv" preserveAspectRatio="xMidYMid slice"').replace(/\bid="([^"]+)"/g,'id="$1_'+k+'"').replace(/url\(#([^)]+)\)/g,'url(#$1_'+k+')');}
function pauze(root){root.querySelectorAll('svg.tmsv').forEach(sv=>{try{sv.pauseAnimations();sv.setCurrentTime(1.2);}catch(e){}});}
// opbouw: standaard of een vaste opbouw; de kern krijgt de gekozen thema's
function opbouwL(){const a=A();let L;
 if(W.opb==='std'){L=a.OPB.map(x=>[x[0],x[1]]);if(W.focus.length)[2,3,4].forEach((j,i)=>{L[j][0]=W.focus[i%W.focus.length];});}
 else{const s=a.sjablonen()[+W.opb];L=s?s.items.map(x=>[a.TN[x.th]?x.th:'tech',x.min]):a.OPB.map(x=>[x[0],x[1]]);}
 return L.map(([th,min])=>({th,min,d:null}));}
const gekozen=()=>new Set(W.items.filter(x=>x.d).map(x=>x.d.id));
// drie voorstellen voor deel i, zonder wat al gekozen of al getoond is
function voorstellen(i,opnieuw){const a=A(),it=W.items[i];a.T.n=W.n;a.T.pm=false;
 const weg=gekozen();if(it.d)weg.delete(it.d.id);
 let p=a.pool(it.th).filter(d=>!weg.has(d.id));
 const al=new Set(opnieuw?W.toon.map(d=>d.id):[]);let q=p.filter(d=>!al.has(d.id));if(q.length<3)q=p;
 const uit=[];if(it.d&&!opnieuw)uit.push(it.d);
 while(uit.length<3&&q.length){const d=rnd(q);q=q.filter(x=>x!==d);if(!uit.includes(d))uit.push(d);}
 W.toon=uit;}
const kaart=(d,it)=>'<div class="stc'+(it.d&&it.d.id===d.id?' gek':'')+'"><button class="stcb" data-kies="'+esc(d.id)+'"><span class="stthb">'+plaatje(d)+'</span><span class="sttx"><b>'+esc(d.t)+'</b><span>'+esc(kort(d.opzet||(d.stappen||[])[0],120))+'</span><small>± '+d.min+' min'+(d.eigen?' · mijn oefening':d.club?' · cluboefening':'')+'</small></span></button><button class="stvbk" data-vb="'+esc(d.id)+'">'+(d.p&&d.p.length?'Bekijk animatie':'Bekijk uitleg')+'</button></div>';
const dl=()=>document.getElementById('stDlg');
function teken(){const el=dl();if(!el)return;const a=A(),N=W.items.length;
 const dots='<div class="stdots" aria-hidden="true">'+(N?W.items.map((x,i)=>'<i class="'+(W.stap>i?'on':'')+(W.stap===i+1?' nu':'')+'"></i>').join(''):'')+'</div>';
 let h='';
 if(W.stap===0){const teams=mijnTeams(),SJ=a.sjablonen();
  h='<div class="sthd"><h2>Training maken</h2><button class="stx" data-st="dicht" aria-label="Sluiten">✕</button></div>'
   +'<p class="stsub">Jeugd &amp; Senioren · '+a.TOT+' minuten · 1 veld. Je kiest straks per deel uit drie oefeningen.</p>'
   +(teams.length?'<div class="stl">Voor welk team?</div><div class="stchips">'+teams.map((t,i)=>'<button class="'+(W.team===t.team?'on':'')+'" data-team="'+i+'">'+esc(t.team)+'</button>').join('')+'<button class="'+(W.team?'':'on')+'" data-team="-1">Ander team</button></div>':'')
   +'<div class="ststep"><span>Aantal spelers</span><button data-n="-1" aria-label="Een speler minder"'+(W.n<=a.NMIN?' disabled':'')+'>−</button><b>'+W.n+'</b><button data-n="1" aria-label="Een speler meer"'+(W.n>=a.NMAX?' disabled':'')+'>+</button></div>'
   +'<div class="stl">Opbouw</div><div class="stchips"><button class="'+(W.opb==='std'?'on':'')+'" data-opb="std">Standaard: 7 oefeningen</button>'+SJ.map((s,i)=>'<button class="'+(W.opb===String(i)?'on':'')+'" data-opb="'+i+'">'+esc(s.name)+'</button>').join('')+'</div>'
   +(W.opb==='std'?'<div class="stl">Waar wil je vooral op trainen? <span>(hoeft niet, hooguit 3)</span></div><div class="stchips">'+FOC().map(k=>'<button class="'+(W.focus.includes(k)?'on':'')+'" data-foc="'+k+'">'+esc(a.TN[k])+'</button>').join('')+'</div>':'')
   +'<div class="stbtm"><button class="stp1" data-st="begin">Begin</button></div>';}
 else if(W.stap<=N){const i=W.stap-1,it=W.items[i],s0=W.items.slice(0,i).reduce((t,x)=>t+x.min,0);
  if(W.vb){const d=a.byId.get(W.vb)||(window.SEN||[]).find(x=>x.id===W.vb);
   h='<div class="sthd"><button class="stx" data-st="vbterug" aria-label="Terug">←</button><h2>'+esc(d.t)+'</h2></div>'
    +'<div class="stvb"><div class="meta">'+a.chips(d)+'</div><div class="body">'+a.badge(d)+(d.p.length?a.stpWrap(d,a.anim(d)):'')+(d.geenTek?'':a.LEGS)+(d.geenTek?'':'<p class="plan">'+esc(a.plan(d))+'</p>')+a.detail(d,false)+'</div></div>'
    +'<div class="stbtm"><button data-st="vbterug">Terug</button><button class="stp1" data-kies="'+esc(d.id)+'">Kies deze</button></div>';}
  else if(W.thKies){
   h='<div class="sthd"><button class="stx" data-st="thterug" aria-label="Terug">←</button><h2>Ander thema voor deel '+W.stap+'</h2></div>'
    +'<div class="stchips stth">'+a.TK.map(k=>'<button class="'+(it.th===k?'on':'')+'" data-th="'+k+'">'+esc(a.TN[k])+'</button>').join('')+'</div>';}
  else{const mijn=(window.SEN||[]).filter(d=>d.eigen||d.club),L=W.mijn?mijn:W.toon;
   h='<div class="sthd"><button class="stx" data-st="terug" aria-label="Vorige stap">←</button><div class="stt">'+dots+'</div><button class="stx" data-st="dicht" aria-label="Sluiten">✕</button></div>'
    +'<div class="stq">Deel '+W.stap+' van '+N+': '+esc(a.TN[it.th]||'')+'</div>'
    +'<div class="stsub stmin"><span>Minuut '+s0+' tot '+(s0+it.min)+' · '+W.n+' spelers · kies er één</span><span class="stdur"><button data-min="-5" aria-label="5 minuten korter"'+(it.min<=5?' disabled':'')+'>−</button><b>'+it.min+' min</b><button data-min="5" aria-label="5 minuten langer"'+(it.min>=60?' disabled':'')+'>+</button></span></div>'
    +(W.mijn?'<div class="stl">Mijn eigen oefeningen <button class="stlk" data-st="mijnuit">terug naar de voorstellen</button></div>':'')
    +'<div class="stkaart">'+(L.length?L.map(d=>kaart(d,it)).join(''):'<p class="note">Geen oefening gevonden in dit thema. Kies een ander thema.</p>')+'</div>'
    +'<div class="steig"><button data-st="eigen">+ Eigen oefening maken</button>'+(mijn.length&&!W.mijn?'<button data-st="mijn">Mijn eigen oefeningen ('+mijn.length+')</button>':'')+'</div>'
    +'<div class="stlinks"><button data-st="meer">Andere 3 laten zien</button><button data-st="thema">Ander thema</button><button data-st="over">Dit deel overslaan</button></div>';}}
 else{const tot=W.items.reduce((t,x)=>t+x.min,0);let t0=0;
  h='<div class="sthd"><button class="stx" data-st="terug" aria-label="Vorige stap">←</button><div class="stt">'+dots+'</div><button class="stx" data-st="dicht" aria-label="Sluiten">✕</button></div>'
   +'<div class="stq">Klaar!'+(W.team?' '+esc(W.team):'')+'</div><div class="stsub">'+W.n+' spelers · '+tot+' van '+a.TOT+' minuten'+(tot!==a.TOT?' <b class="stwarn">('+(tot<a.TOT?'nog '+(a.TOT-tot)+' min over':(tot-a.TOT)+' min te veel')+')</b>':'')+'</div>'
   +'<div class="stov">'+W.items.map((x,i)=>{const s=t0;t0+=x.min;return '<button class="stol" data-naar="'+(i+1)+'"><span class="stm">'+s+'\'</span><span><small>'+esc(a.TN[x.th]||'')+' · '+x.min+' min</small><b>'+(x.d?esc(x.d.t):'nog niets gekozen')+'</b></span></button>';}).join('')+'</div>'
   +'<p class="stsub" style="margin-top:6px">Tik op een deel om het te wisselen.</p>'
   +'<div class="stbew"><input type="text" id="stNaam" maxlength="40" aria-label="Naam van de training" value="'+esc(W.naam||((W.team||'Training')+', '+DAG()))+'"><button data-st="bewaar">Bewaar</button></div>'
   +'<div class="stbtm"><button class="stp1" data-st="aanpassen">Klaar, naar de training</button></div>';}
 el.innerHTML='<div class="stin">'+h+'</div>';pauze(el);el.scrollTop=0;const ib=el.querySelector('.stin');if(ib)ib.scrollTop=0;}
// training overzetten naar het gewone scherm
function zetOver(){const a=A();W.over=true;a.zet(W.items.filter(x=>x.d),W.n);}
function klik(e){const b=e.target.closest('button');if(!b||!dl().contains(b))return;const a=A(),it=W.items[W.stap-1],st=b.dataset.st;
 if(b.dataset.team!=null){const t=mijnTeams()[+b.dataset.team];W.team=t?t.team:'';if(t&&Array.isArray(t.spelers)&&t.spelers.length)W.n=Math.max(a.NMIN,Math.min(a.NMAX,t.spelers.length));return teken();}
 if(b.dataset.n){W.n=Math.max(a.NMIN,Math.min(a.NMAX,W.n+(+b.dataset.n)));return teken();}
 if(b.dataset.opb){W.opb=b.dataset.opb;return teken();}
 if(b.dataset.foc){const k=b.dataset.foc,i=W.focus.indexOf(k);if(i>=0)W.focus.splice(i,1);else{W.focus.push(k);if(W.focus.length>3)W.focus.shift();}return teken();}
 if(b.dataset.min){it.min=Math.max(5,Math.min(60,it.min+(+b.dataset.min)));return teken();}
 if(b.dataset.vb){W.vb=b.dataset.vb;return teken();}
 if(b.dataset.th){it.th=b.dataset.th;it.d=null;W.thKies=false;voorstellen(W.stap-1);return teken();}
 if(b.dataset.naar){W.terug=true;W.stap=+b.dataset.naar;W.vb='';voorstellen(W.stap-1);return teken();}
 if(b.dataset.kies){const d=a.byId.get(b.dataset.kies)||(window.SEN||[]).find(x=>x.id===b.dataset.kies);if(!d)return;it.d=d;W.vb='';W.mijn=false;volgende();return;}
 if(st==='dicht')return sluit();
 if(st==='begin'){W.terug=false;W.items=opbouwL();W.stap=1;voorstellen(0);return teken();}
 if(st==='terug'){if(W.stap>W.items.length){W.stap=W.items.length;}else W.stap--;W.vb='';if(W.stap>0)voorstellen(W.stap-1);return teken();}
 if(st==='vbterug'){W.vb='';return teken();}
 if(st==='thema'){W.thKies=true;return teken();}
 if(st==='thterug'){W.thKies=false;return teken();}
 if(st==='eigen'){W.wacht=W.stap-1;if(window.eigen)eigen.open({soort:'sen',th:it.th,b:2,i:W.wacht});return;}
 if(st==='mijn'){W.mijn=true;return teken();}
 if(st==='mijnuit'){W.mijn=false;return teken();}
 if(st==='meer'){W.mijn=false;voorstellen(W.stap-1,true);return teken();}
 if(st==='over'){W.items.splice(W.stap-1,1);W.stap--;volgende();return;}
 if(st==='bewaar'){zetOver();const n=$('stNaam'),s=$('s_name');W.naam=n?n.value.trim():'';if(s)s.value=W.naam||((W.team||'Training')+', '+DAG());try{if(window.vvwTeam)vvwTeam.kies('s',W.team);}catch(e){}if(window.senSave)senSave();return;}
 if(st==='aanpassen'){zetOver();sluit();toast('Pas de training hier verder aan');return;}
 if(st==='zaal'){zetOver();sluit();zaal();return;}
}
function volgende(){W.thKies=false;
 // vanuit het overzicht een deel gewisseld: terug naar het overzicht
 if(W.terug){W.terug=false;W.stap=W.items.length+1;}else W.stap++;
 if(W.stap<=W.items.length)voorstellen(W.stap-1);teken();}
function open(){if(typeof setView==='function'&&$('v_sen').style.display==='none')setView('sen');
 const a=A();if(!a)return;let el=dl();
 if(!el){el=document.createElement('dialog');el.id='stDlg';el.className='noprint';el.setAttribute('aria-label','Training maken, stap voor stap');document.body.appendChild(el);el.addEventListener('click',klik);
  el.addEventListener('close',()=>{document.body.classList.remove('st-open');if(!W.over)A().T.n=W.n0;});}
 if(window.senBronWeg)senBronWeg();W.stap=0;W.vb='';W.thKies=false;W.mijn=false;W.wacht=null;W.n=a.T.n||12;W.n0=a.T.n;W.over=false;W.naam='';W.terug=false;
 teken();if(!el.open)try{el.showModal();}catch(e){el.setAttribute('open','');}document.body.classList.add('st-open');}
function sluit(){const el=dl();if(el&&el.open)el.close();}
window.stapOpen=open;
// eigen oefening gemaakt terwijl stap voor stap open staat: die oefening kiezen voor dit deel
(function(){const se=window.senEigen;if(!se||!se.plaats)return;const o=se.plaats;
 se.plaats=function(b,i,d){const el=dl();if(el&&el.open&&W.wacht!=null&&W.items[W.wacht]){const it=W.items[W.wacht];W.wacht=null;it.d=d;W.mijn=false;W.stap=W.items.indexOf(it)+1;volgende();return;}return o.apply(this,arguments);};})();
// ---------- zaal: één oefening tegelijk groot in beeld, met een klok (zelfde scherm als bij de mini's) ----------
const HZ={on:false,i:0};
const zaalL=()=>A().T.items.filter(it=>it.d);
function zaalToon(){const a=A(),L=zaalL();HZ.i=Math.max(0,Math.min(L.length-1,HZ.i));const it=L[HZ.i],d=it.d;let s=0;for(const x of a.T.items){if(x===it)break;s+=x.min;}
 $('hallTop').textContent=(a.TN[it.th]||'')+', oefening '+(HZ.i+1)+' van '+L.length;
 $('hallBody').innerHTML='<h2>'+esc(d.t)+'</h2><p class="note">Vanaf minuut '+s+', '+it.min+' minuten</p><div class="hanim">'+(d.p.length?a.stpWrap(d,a.anim(d)):'')+'</div>'+(d.geenTek?'':'<p class="plan">'+esc(a.plan(d))+'</p>')+a.detail(d,false);
 $('hallPrev').disabled=HZ.i===0;$('hallNext').textContent=HZ.i===L.length-1?'Klaar':'Volgende';$('hall').scrollTop=0;try{hallClock();}catch(e){}}
function zaal(){if(!zaalL().length){toast('Zet eerst een oefening in de training');return;}HZ.on=true;HZ.i=0;
 try{if(!H.t0)H.t0=Date.now();clearInterval(H.tick);H.tick=setInterval(hallClock,1000);if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{H.w=w;},()=>{});}catch(e){}
 $('hall').style.display='block';document.body.style.overflow='hidden';zaalToon();}
window.senZaal=zaal;
window.senKlaarOpen=()=>{const k=$('s_klaar'),b=$('s_klk');if(!k)return;const o=!k.classList.contains('open');k.classList.toggle('open',o);if(b)b.setAttribute('aria-expanded',String(o));if(o)setTimeout(()=>k.scrollIntoView({behavior:'smooth',block:'start'}),30);};
window.senZelf=()=>{const o=$('s_out');if(o)o.scrollIntoView({behavior:'smooth',block:'start'});};
(function(){const oStep=window.hallStep,oClose=window.hallClose;if(typeof oStep!=='function'||typeof oClose!=='function')return;
 window.hallStep=n=>{if(!HZ.on)return oStep(n);const L=zaalL();if(n>0&&HZ.i>=L.length-1){window.hallClose();return;}HZ.i+=n;zaalToon();};
 window.hallClose=()=>{HZ.on=false;oClose();};})();
// ---------- knop bovenaan het gewone scherm, en de eerste keer vanzelf openen ----------
// alGezien wordt onthouden op dit apparaat (vvw.stapGezien), zodat het venster alleen de allereerste keer vanzelf opengaat
let geladen=false,alGezien=(()=>{try{return localStorage.getItem('vvw.stapGezien')==='1';}catch(e){return false;}})();
['senLoad','senAantal','senPick'].forEach(f=>{const o=window[f];if(typeof o==='function')window[f]=function(){geladen=true;return o.apply(this,arguments);};});
window.stapBanner=()=>{const el=$('s_stap');if(!el)return;
 // één start met drie routes (december 2026): stap voor stap, kant-en-klaar (klapt de rij open) of zelf samenstellen
 const kl=(window.SENKLAAR||[]).length;
 el.innerHTML='<div class="stban"><b class="stbt">Nieuwe training</b><div class="stbr">'
  +'<button type="button" class="stbk rec" onclick="stapOpen()"><span class="stbi">1·2·3</span><span><b>Stap voor stap <em>aanbevolen</em></b><small>Per deel kies je uit drie voorstellen</small></span></button>'
  +(kl?'<button type="button" class="stbk" id="s_klk" aria-expanded="false" aria-controls="s_klaar" onclick="senKlaarOpen()"><span class="stbi">&#9733;</span><span><b>Kant-en-klaar</b><small>'+kl+' trainingen, één tik en klaar</small></span></button>':'')
  +'<button type="button" class="stbk" onclick="senZelf()"><span class="stbi">&#9998;</span><span><b>Zelf samenstellen</b><small>Kies per deel een thema en oefening</small></span></button>'
  +'</div></div>';
 // eerste keer Jeugd & Senioren openen: meteen stap voor stap (niet als er net een bewaarde training of oefening geopend wordt)
 setTimeout(()=>{if(!geladen&&!alGezien&&$('v_sen').style.display!=='none'){alGezien=true;try{localStorage.setItem('vvw.stapGezien','1');}catch(e){}open();}},60);};
const CSS='.stban{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--card);border-radius:var(--r,16px);box-shadow:var(--shadow);padding:12px 14px;margin:0 0 14px;border-left:5px solid var(--acc)}'
 +'.stban>div{flex:1 1 100%;min-width:0}.stban button{flex:1 1 140px}.stban b{display:block;font:800 16px var(--disp)}.stban span{display:block;font-size:13.5px;color:var(--mut)}.stban button{min-height:42px;border-radius:12px;font-weight:700;padding:8px 14px}'
 +'.stp1{background:var(--blue)!important;color:#fff!important;border-color:var(--blue)!important}'
 +'#stDlg{border:0;padding:0;width:min(760px,calc(100vw - 24px));max-height:92vh;border-radius:22px;background:var(--bg,#eef1f6);color:var(--ink);overflow:hidden}#stDlg::backdrop{background:rgba(0,0,0,.5)}'
 +'.stin{padding:0 18px 18px;max-height:92vh;overflow:auto;box-sizing:border-box}'
 +'.sthd{display:flex;align-items:center;gap:10px;position:sticky;top:0;background:var(--bg,#eef1f6);padding:14px 0 8px;z-index:3}.sthd h2{flex:1;margin:0;font:800 21px/1.2 var(--disp)}.stt{flex:1}'
 +'.stx{flex:none;width:42px;height:42px;min-height:42px;padding:0;border-radius:12px;font-size:17px;background:var(--card)}'
 +'.stdots{display:flex;gap:5px;justify-content:center}.stdots i{flex:1;max-width:34px;height:6px;border-radius:9px;background:var(--line)}.stdots i.on{background:var(--ink)}.stdots i.nu{background:var(--acc)}'
 +'.stq{font:800 22px/1.2 var(--disp);margin:6px 0 2px}.stsub{color:var(--mut);margin:0 0 12px;font-size:14px}.stwarn{color:#c2410c}'
 +'.stmin{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;justify-content:space-between}.stdur{display:inline-flex;align-items:center;gap:6px}.stmin button{width:32px;min-height:32px;padding:0;border-radius:9px;font-size:16px}.stmin b{color:var(--ink)}'
 +'.stl{font-weight:700;font-size:14px;margin:16px 0 8px}.stl span{font-weight:400;color:var(--mut)}'
 +'.stchips{display:flex;flex-wrap:wrap;gap:6px}.stchips button{border-radius:999px;padding:7px 13px;font-size:14px;min-height:38px;background:var(--card)}.stchips button.on{background:#1d1d1b;color:var(--acc);border-color:#1d1d1b;font-weight:700}'
 +'.ststep{display:flex;align-items:center;gap:10px;margin-top:16px;font-weight:700}.ststep span{flex:1}.ststep button{width:46px;min-height:46px;padding:0;font-size:20px;border-radius:12px;background:var(--card)}.ststep b{min-width:2ch;text-align:center;font-size:21px}'
 +'.stbtm{display:flex;gap:8px;margin-top:18px;position:sticky;bottom:0;background:var(--bg,#eef1f6);padding:10px 0 4px}.stbtm button{flex:1;min-height:50px;border-radius:14px;font-weight:800;font-size:16px;background:var(--card)}'
 +'.stkaart{display:grid;gap:10px}.stc{background:var(--card);border-radius:16px;box-shadow:var(--shadow);overflow:hidden;border:2px solid transparent}.stc.gek{border-color:var(--acc)}'
 +'.stcb{display:flex;gap:12px;width:100%;text-align:left;border:0;background:none;padding:10px;border-radius:0;align-items:flex-start;color:var(--ink)}.stcb:hover{background:var(--chip)}'
 +'.stthb{flex:none;width:120px;height:96px;border-radius:10px;overflow:hidden;background:#2a3446;display:block}.stthb svg{width:100%;height:100%;max-height:none;display:block}.stnt{display:grid;place-items:center;height:100%;color:#cbd5e1;font-size:12px;text-align:center;padding:4px}'
 +'.sttx{flex:1;min-width:0}.sttx b{display:block;font:700 16px/1.25 var(--disp);margin-bottom:3px}.sttx span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;line-height:1.35;color:var(--mut)}.sttx small{display:block;margin-top:4px;font-size:12.5px;color:var(--mut);font-weight:600}'
 +'.stvbk{display:block;width:100%;border:0;border-top:1px solid var(--line);border-radius:0;background:none;color:var(--link);font-weight:600;font-size:13.5px;padding:8px;min-height:0}'
 +'.steig{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.steig button{flex:1 1 200px;min-height:46px;border-radius:14px;font-weight:700;background:var(--card);border:2px dashed var(--line)}.stlk{border:0;background:none;color:var(--link);font-weight:600;padding:0 0 0 8px;min-height:0;font-size:13.5px}.stlinks{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;margin:14px 0 4px}.stlinks button{border:0;background:none;color:var(--link);font-weight:700;padding:6px 2px;min-height:0}'
 +'.stov{background:var(--card);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}.stol{display:flex;gap:12px;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);border-radius:0;background:none;padding:10px 12px;color:var(--ink);align-items:flex-start}.stol:last-child{border-bottom:0}.stol:hover{background:var(--chip)}'
 +'.stm{width:30px;flex:none;font:800 16px var(--disp);text-align:right}.stol small{display:block;font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}.stol b{display:block;font:700 15px/1.3 var(--disp)}'
 +'.stbew{display:flex;gap:8px;margin-top:10px}.stbew input{flex:1;min-width:0;font-size:16px;padding:10px 12px;border-radius:12px}.stbew button{min-height:46px;border-radius:12px;font-weight:700;padding:0 16px}'
 +'.stvb .body{display:block}.stvb .meta{margin-bottom:8px}.stth button{flex:1 1 40%}'
 +'@media (min-width:760px){.stkaart{grid-template-columns:repeat(3,minmax(0,1fr))}.stcb{flex-direction:column}.stthb{width:100%;height:150px}}'
 +'@media (max-width:700px){#stDlg{width:100vw;max-width:100vw;height:100%;max-height:100%;margin:0;border-radius:0}.stin{max-height:100%;height:100%;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}.stthb{width:104px;height:88px}}';
if(!document.getElementById('st_css')){const s=document.createElement('style');s.id='st_css';s.textContent=CSS;document.head.appendChild(s);}
})();
