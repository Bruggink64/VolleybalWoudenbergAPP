// trainen2.js – het nieuwe Trainen van v2.0 (fase 5): Mini's en Jeugd & Senioren. Alleen met html.v2 (Meer > Nieuwe stijl, voorlopig alleen beheerders).
// app.js en senioren-app.js maken en tekenen de training zoals altijd (#out en #s_out). Dit bestand zet er een korte lijst voor
// en laat van de getekende training alleen de gekozen oefening zien: op de telefoon over het hele scherm, op de pc rechts ernaast.
(function(){
'use strict';
const esc=VVW.esc,aan=()=>document.documentElement.classList.contains('v2');
const q=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const PAD={rechts:'M9 5l7 7-7 7',links:'M15 5l-7 7 7 7',wiel:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',meer:'M5 12h.01M12 12h.01M19 12h.01',plus:'M12 5v14M5 12h14',
 schud:'M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 5l2 2-2 2M18 15l2 2-2 2',ster:'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700 9.600 9z',zoek:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4',
 offl:'M12 4v11M7 11l5 5 5-5M5 20h14',pen:'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',vast:'M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z',kruis:'M6 6l12 12M18 6L6 18',speel:'M7 5l12 7-12 7z'};
const ico=(n,k)=>'<svg class="h2-i'+(k?' '+k:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PAD[n]+'"/></svg>';
const BR=window.matchMedia('(min-width:1000px)'),breed=()=>BR.matches;
const mv=(n,een,meer)=>n+' '+(n===1?een:meer);
const DEEL={gen:{v:'v_gen',o:'out',b:'#sbron .note b'},sen:{v:'v_sen',o:'s_out',b:'#s_bron .note b'}};
const nu=()=>aan()?Object.keys(DEEL).find(k=>{const e=$(DEEL[k].v);return e&&e.style.display!=='none';}):null;
const zet=(e,h)=>{if(e._h===h)return false;e._h=h;e.innerHTML=h;return true;};
const vak=(ouder,k,na,tag)=>{let e=q(':scope>.'+k,ouder);if(!e){e=document.createElement(tag||'div');e.className=k+' noprint';na?na.after(e):ouder.prepend(e);}return e;};

// ---------- de training uit de getekende lijst lezen ----------
function lees(k){const uit=[],L=qa(':scope>.blk',$(DEEL[k].o));
 L.forEach((b,i)=>{let t=parseInt(q('.tm',b).textContent,10)||0;const naam=q('.bh h2',b).textContent.replace(/^\d+\.\s*/,''),D=qa('.dr',b),w=q('.bhw',b);
  D.forEach(d=>{const c=qa('.meta .chip',d).map(x=>x.textContent),min=k==='sen'?+b.dataset.len:parseInt((c.find(x=>/^±/.test(x))||'').replace(/\D+/,''),10)||0;
   uit.push({d,b,i,t,min,naam:q('h3',d).textContent.trim(),deel:k==='gen'&&i?c[c.length-1]:naam,pin:d.classList.contains('pin')});t+=min;});
  if(!D.length)uit.push({b,i,t,leeg:naam});
  if(w)uit.push({i,let:naam+': '+w.textContent});});
 return uit;}

// ---------- gekozen oefening ----------
const kies={gen:{n:'',i:0},sen:{n:'',i:0}};let open='',terug=null;
function merk(k,R){const o=$(DEEL[k].o),D=R.filter(r=>r.d),s=kies[k],r=D.find(x=>x.naam===s.n)||D[Math.min(s.i,D.length-1)];
 qa('.t2-nu',o).forEach(e=>{if(!r||(e!==r.d&&e!==r.b))e.classList.remove('t2-nu');});
 if(!r){if(open)dicht();return null;}
 s.n=r.naam;s.i=D.indexOf(r);r.d.classList.add('t2-nu');r.b.classList.add('t2-nu');return r;}
function opent(k,i){const D=lees(k).filter(r=>r.d);if(!D[i])return;kies[k]={n:D[i].naam,i};
 if(!breed()&&open!==k){terug=document.activeElement;open=k;$(DEEL[k].o).classList.add('t2-open');document.body.classList.add('t2-vol');}
 teken();if(open){const o=$(DEEL[k].o);o.scrollTop=0;const b=q('#t2Bar button');if(b)b.focus();VVW.sein('venster');}else $(DEEL[k].o).scrollTop=0;
 VVW.sein('training');}
function dicht(){if(!open)return;const k=open;open='';$(DEEL[k].o).classList.remove('t2-open');document.body.classList.remove('t2-vol');balk(k);VVW.sein('venster');
 const s=kies[k],e=q('#'+DEEL[k].v+' .t2-les [data-t2="open"][data-i="'+s.i+'"]')||terug;if(e&&e.isConnected)e.focus();terug=null;}
// kop boven de geopende oefening; de rest van de pagina doet dan niet mee (ook niet voor een schermlezer)
function balk(k){let b=$('t2Bar');if(!b){b=document.createElement('div');b.id='t2Bar';b.className='noprint';document.body.appendChild(b);}
 b.hidden=!open;const o=$(DEEL[k].o),vol=!!open;
 zet(b,vol?'<button type="button" class="t2-ik" data-t2="dicht" aria-label="Terug naar de training">'+ico('links')+'</button><b>'+esc(kies[k].n)+'</b>':'');
 if(vol){o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',kies[k].n);}else['role','aria-modal','aria-label'].forEach(a=>o.removeAttribute(a));
 const mag=[o,b,$('toast'),$('hall')];for(let e=o;e&&e!==document.body;e=e.parentElement)[...e.parentElement.children].forEach(x=>{if(x===e||mag.includes(x)||/^(SCRIPT|STYLE|DIALOG|LINK)$/.test(x.tagName)||x.id==='stpFull')return;
  if(vol){if(!x.inert){x.inert=true;x._t2=1;}}else if(x._t2){x.inert=false;delete x._t2;}});}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&!q('dialog[open]')&&!q('.owmenu[open]'))dicht();});

// ---------- de kaart met de training ----------
const KL=['var(--k-grijs)','var(--k-blauw)','var(--k-lucht)','var(--k-geel)'];
function plaatjes(e,R){qa('.t2-pl',e).forEach(p=>{const r=R[+p.dataset.i],s=r&&(q(':scope>.thumb>svg',r.d)||q('.body svg',r.d));if(!s)return;const c=s.cloneNode(true);c.removeAttribute('id');qa('[id]',c).forEach(x=>x.removeAttribute('id'));
  c.setAttribute('preserveAspectRatio','xMidYMid slice');p.replaceChildren(c);stil(c);});}
const stil=s=>{try{s.pauseAnimations();s.setCurrentTime(1.2);}catch(e){}};
function les(k,R,kop,wijzig){const w=q('main',$(DEEL[k].v)),D=R.filter(r=>r.d),blok=qa(':scope>.blk',$(DEEL[k].o));
 const tot=k==='gen'?60:blok.reduce((t,b)=>t+ +b.dataset.len,0),br=q(DEEL[k].b),mis=k==='sen'?90-tot:0;
 zet(vak(w,'t2-kop'),kop+'<button type="button" class="t2-wijzig" data-t2="wijzig" aria-haspopup="dialog">'+ico('wiel')+'<span>'+wijzig+'</span><em>Wijzig</em></button>');
 let n=-1;const e=vak(w,'t2-les',q(':scope>.t2-kop',w),'section');e.setAttribute('aria-label','Jouw training');
 const h='<div class="t2-hd"><div class="t2-tt"><div><span class="v-bij">'+(br?esc(br.textContent):'Jouw training')+'</span><h2>'+tot+' minuten'+(k==='gen'?', level '+S.lvl:'')+'</h2></div><button type="button" class="t2-ik" data-t2="meer" aria-haspopup="dialog" aria-label="Bewaren, delen, printen'+(k==='gen'?' of nieuwe training':'')+'">'+ico('meer','dik')+'</button></div>'
  +'<div class="t2-tb" aria-hidden="true">'+blok.map((b,i)=>'<i style="flex:'+b.dataset.len+';background:'+KL[i===blok.length-1?3:i?1+(i+1)%2:0]+'"></i>').join('')+'</div>'
  +(mis?'<p class="t2-let">'+(mis>0?'Nog '+mis+' minuten over':-mis+' minuten te veel')+'</p>':'')
  +'<button type="button" class="v-knop geel" data-t2="zaal"'+(D.length?'':' disabled')+'>Start in zaal</button></div>'
  +R.map(r=>{if(r.let)return '<p class="t2-let">'+esc(r.let)+'</p>';
   if(!r.d)return '<button type="button" class="t2-leeg" data-t2="vul" data-b="'+r.i+'">'+ico('plus')+'Kies een oefening voor '+esc(r.leeg.toLowerCase())+'</button>';n++;
   return '<div class="t2-r'+(r.d.classList.contains('t2-nu')?' nu':'')+'"><span class="t2-t">'+r.t+'</span><button type="button" class="t2-o" data-t2="open" data-i="'+n+'"'+(r.d.classList.contains('t2-nu')&&breed()?' aria-current="true"':'')+'><span class="t2-pl" data-i="'+n+'"></span><span class="t2-n"><b>'+esc(r.naam)+'</b><small>'+(r.pin?ico('vast'):'')+esc(r.deel)+', '+r.min+'\u00a0min'+(r.pin?', staat vast':'')+'</small></span></button>'
    +'<button type="button" class="t2-ik" data-t2="ander" data-i="'+n+'" aria-label="Andere oefening voor '+esc(r.naam)+'">'+ico('schud')+'</button></div>';}).join('')
  +'<button type="button" class="t2-bij" data-t2="bij">'+ico('plus')+'Oefening toevoegen</button>';
 // de plaatjes veranderen ook met het aantal spelers en velden
 const nw=h+(k==='gen'?S.n+'-'+S.courts:__sen.T.n);if(e._k!==nw){const f=document.activeElement,a=f&&e.contains(f)?[f.dataset.t2,f.dataset.i]:null;e._k=nw;e.innerHTML=h;plaatjes(e,D);
  if(a){const x=q('[data-t2="'+a[0]+'"]'+(a[1]?'[data-i="'+a[1]+'"]':''),e);if(x)x.focus({preventScroll:true});}}}

// ---------- instellingen: het bestaande paneel, in twee delen (Wijzig en de puntjes) ----------
function deelPaneel(k){const a=q('aside.card',$(DEEL[k].v));if(!a||a._t2)return a;a._t2=1;
 if(k==='gen'){const L=[...a.children],e=L.indexOf($('cv'));L.forEach((x,i)=>{if(!x.classList.contains('sheetx')&&i<=e)x.classList.add('t2-g1');});q('#lv',a).classList.add('t2-uit');q('#lv',a).previousElementSibling.classList.add('t2-uit');}
 else qa(':scope>.sgrp',a).slice(0,2).forEach(x=>x.classList.add('t2-g1'));
 return a;}
function paneel(k,deel){const a=deelPaneel(k);a.classList.toggle('t2-p1',deel===1);a.classList.toggle('t2-p2',deel===2);window.vvwBlad.open(a,deel===1?'Training instellen':'Bewaren en delen');}

// ---------- venster met een lijst of een oefening ----------
function venster(titel,h,na){let d=$('t2Dlg');if(!d){d=document.createElement('dialog');d.id='t2Dlg';d.className='noprint';d.addEventListener('click',e=>{if(e.target===d)d.close();else tik(e);});document.body.appendChild(d);d.addEventListener('close',()=>{if(!d.open)d.innerHTML='';});}
 d.setAttribute('aria-label',titel);d.innerHTML='<div class="t2-dk"><h2>'+esc(titel)+'</h2><button type="button" class="t2-ik" data-t2="sluit" aria-label="Sluiten">'+ico('kruis')+'</button></div><div class="t2-di">'+h+'</div>';
 if(!d.open)d.showModal();q('.t2-di',d).scrollTop=0;if(na)na(d);}
const regel=(attr,t,s)=>'<button type="button" class="v-regel" '+attr+'><span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span>'+ico('rechts')+'</button>';
const sluitV=()=>{const d=$('t2Dlg');if(d&&d.open)d.close();};

// ---------- Jeugd & Senioren: het begin ----------
let begin=true,bezig=false,alles=false,thMeer=false,meer=20;const zk={q:'',th:''};
const TH8=['pass','serve','aanval','blok','vral','sideout','rally','cond'];
let plN=0;
const plaatje=d=>{if(!d||!d.p||!d.p.length)return '';const k='t'+(++plN);return senAPI.anim(d).replace(/\bid="([^"]+)"/g,'id="$1_'+k+'"').replace(/url\(#([^)]+)\)/g,'url(#$1_'+k+')').replace('class="senv"','preserveAspectRatio="xMidYMid slice"');};
const groot=(a,i,t,s,geel)=>'<button type="button" class="t2-gr'+(geel?' geel':'')+'" data-t2="'+a+'">'+ico(i)+'<span><b>'+t+'</b><small>'+s+'</small></span>'+ico('rechts')+'</button>';
function start(){const A=senAPI,w=q('main',$('v_sen')),L=LS.get('vvw.senioren.bewaard',[]),off=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
 const e=vak(w,'t2-start');if(!e.firstChild)e.innerHTML='<div class="t2-s1"></div><section class="t2-s2" aria-label="Oefeningen"><h2 class="t2-h">Oefeningen</h2><label class="t2-zoek">'+ico('zoek')+'<input type="search" id="t2Zoek" autocomplete="off" aria-label="Zoek een oefening"></label><div class="t2-th" role="group" aria-label="Thema"></div><div class="t2-vind" role="status"></div></section>';
 const T=A.T.items.filter(x=>x.d).length;
 const h=groot('stap','plus','Training maken','Drie voorstellen per deel',1)+groot('klaar','ster','Kant-en-klaar',(window.SENKLAAR||[]).length+' trainingen van 90 minuten')
  +'<div class="v-kaart">'+(bezig?regel('data-t2="verder"','Verder met je training',mv(T,'oefening','oefeningen')):regel('data-t2="verder"','Zelf samenstellen',''))+'</div>'
  +(L.length?'<section aria-label="Bewaard"><h2 class="t2-h">Bewaard</h2><div class="v-kaart">'+(alles?L:L.slice(0,3)).map((s,i)=>{const n=(Array.isArray(s.items)?s.items.filter(x=>x.id):(s.slots||[]).flat()).length;
   return '<button type="button" class="v-regel t2-bw" data-t2="laad" data-i="'+i+'"><span class="t2-pl" data-s="'+i+'"></span><span><b>'+esc(s.name)+'</b><small>'+(off?ico('offl','v-goed'):'')+mv(n,'oefening','oefeningen')+(off?', werkt offline':'')+'</small></span>'+ico('rechts')+'</button>';}).join('')
   +(L.length>3&&!alles?'<button type="button" class="h2-alles" data-t2="alles">Alle '+L.length+' tonen</button>':'')+'</div></section>':'');
 const s1=q('.t2-s1',e);if(zet(s1,h))qa('.t2-pl',s1).forEach(p=>{const s=L[+p.dataset.s],id=(Array.isArray(s.items)?s.items.map(x=>x.id):(s.slots||[]).flat()).filter(x=>{const d=A.byId.get(x);return d&&d.p&&d.p.length;}).slice(0,3).pop();p.innerHTML=plaatje(A.byId.get(id));qa('svg',p).forEach(stil);});
 $('t2Zoek').placeholder='Zoek in '+(window.SEN||[]).length+' oefeningen';
 const K=A.TK,V=K.filter(x=>TH8.includes(x)||x===zk.th);
 zet(q('.t2-th',e),(thMeer?K:V).map(x=>'<button type="button" data-t2="thema" data-k="'+x+'" aria-pressed="'+(x===zk.th)+'">'+esc(A.TN[x])+'</button>').join('')+(thMeer?'':'<button type="button" class="stil" data-t2="themas">Meer</button>'));
 vind();}
function vind(){const e=q('#v_sen .t2-vind'),A=senAPI;if(!e)return;if(!zk.q&&!zk.th){zet(e,'');return;}
 const L=A.zoek(zk.q,zk.th);
 zet(e,'<p class="v-bij">'+(L.length?mv(L.length,'oefening','oefeningen'):'Niets gevonden. Probeer een ander woord.')+'</p>'+(L.length?'<div class="v-kaart">'+L.slice(0,meer).map(d=>regel('data-t2="toon" data-k="'+esc(d.id)+'"',esc(d.t),esc(A.TN[A.thOf(d)[0]]||'')+(d.geenTek?'':', '+mv(d.need,'speler','spelers'))+', '+d.min+' min')).join('')+(L.length>meer?'<button type="button" class="h2-alles" data-t2="vmeer">Meer tonen</button>':'')+'</div>':''));}
function toon(d){const A=senAPI;venster(d.t,'<div class="body">'+(d.p.length?A.stpWrap(d,A.anim(d)):'')+(d.geenTek?'':'<p class="v-bij">'+esc(A.plan(d))+'</p>')+A.detail(d,false)+(d.geenTek?'':'<details class="t2-kl"><summary>Wat betekenen de kleuren?</summary>'+A.LEGS+'</details>')+'</div>');}
// een training geopend, gekozen of gemaakt (senioren-app.js): van het begin naar de training zelf
function naarLes(){bezig=true;begin=false;kies.sen={n:'',i:0};if(aan())VVW.sein('training');}
function naarBegin(){dicht();begin=true;teken();scrollTo(0,0);}

// ---------- tekenen ----------
function kop(){const h=q('header'),v=VVW.scherm.nu(),tr=aan()&&['gen','sen','rot','def','aanval','gf'].includes(v);h.classList.toggle('kop-trn',tr||(aan()&&['meer','privacy','historie','leerlijn','mijntr','mijnoef'].includes(v)));if(tr){const t=q('h1',h),n=VVW.speler&&VVW.speler()?'Tactiek':'Trainen';if(t.textContent!==n)t.textContent=n;}else if(aan()&&/^mijn(tr|oef)$/.test(v)){const t=q('h1',h);if(t.textContent!=='Mijn')t.textContent='Mijn';}}
// nieuwe stijl uitgezet zonder te herladen: alles weer zoals het was
function ruim(){if(open)dicht();qa('.t2-kop,.t2-les,.t2-start,#t2Bron,#t2Bar').forEach(e=>e.remove());qa('#v_gen>aside,#v_sen>aside').forEach(a=>a.classList.remove('t2-p1','t2-p2'));}
function teken(){kop();if(!aan()){ruim();return;}const k=nu();if(!k){if(open)dicht();return;}
 const v=$(DEEL[k].v),o=$(DEEL[k].o);if(!o||!o.firstChild||!window.vvwBlad)return;if(k==='sen'&&!window.senAPI)return;deelPaneel(k);
 if(k==='sen'){v.classList.toggle('t2-begin',begin);if(begin){start();return;}}
 if(open&&breed())dicht();
 const R=lees(k);merk(k,R);
 if(k==='gen')les(k,R,'<div class="t2-lv" role="group" aria-label="Level">'+[1,2,3,4,5].map(l=>'<button type="button" data-t2="level" data-k="'+l+'" aria-label="Level '+l+'" aria-pressed="'+(l===S.lvl)+'">'+l+'</button>').join('')+'</div>',
  mv(S.n,'speler','spelers')+', '+mv(S.courts,'veld','velden')+(S.ll!=='all'?', '+esc(($('ll').selectedOptions[0]||{textContent:''}).textContent.replace(/\s*\(\d+\)$/,'').toLowerCase()):''));
 else{const T=senAPI.T;les(k,R,'<button type="button" class="t2-weg" data-t2="begin">'+ico('links')+'Andere training</button>',mv(T.n,'speler','spelers')+(T.pm?', met posities':''));}
 if(k==='gen'&&!$('t2Bron'))$('lib').insertAdjacentHTML('afterend','<p class="note noprint" id="t2Bron">Oefeningen en leerlijnen komen van VolleyWijzer (Nevobo).</p>');
 balk(k);}

function tik(e){const b=e.target.closest('[data-t2]');if(!b)return;const k=nu(),a=b.dataset.t2,i=+b.dataset.i;if(a==='sluit'){sluitV();return;}if(!k)return;
 const dr=()=>lees(k).filter(r=>r.d)[i];
 if(a==='open')opent(k,i);
 else if(a==='dicht')dicht();
 else if(a==='ander'){const r=dr();kies[k]={n:'',i};if(r){const s=q('.owsw',r.d)||qa('.tools button',r.d).find(x=>/swap\(/i.test(x.getAttribute('onclick')||''));if(s)s.click();}}
 else if(a==='level'){kies.gen={n:'',i:0};q('#lv button:nth-child('+b.dataset.k+')').click();}
 else if(a==='wijzig')paneel(k,1);
 else if(a==='meer')paneel(k,2);
 else if(a==='zaal')window.vvwZaal&&vvwZaal.open({s:k==='gen'?'m':'s'});
 else if(a==='bij'){if(k==='sen')senPick(0,-1);else venster('Waar komt de oefening?','<div class="v-kaart">'+qa('#out>.blk .bh h2').map((h,j)=>regel('data-t2="plek" data-i="'+j+'"',esc(h.textContent),'')).join('')+'</div>');}
 else if(a==='plek'){sluitV();openPick(i,-1);}
 else if(a==='vul'){if(k==='sen')senPick(+b.dataset.b);else openPick(+b.dataset.b,-1);}
 else if(a==='begin')naarBegin();
 else if(a==='stap')stapOpen();
 else if(a==='verder'){naarLes();scrollTo(0,0);}
 else if(a==='klaar')venster('Kant-en-klaar','<div class="v-kaart">'+(window.SENKLAAR||[]).map((s,j)=>regel('data-t2="kk" data-i="'+j+'"',esc(s.t),esc(s.doel)+' Vanaf '+s.n+' spelers.')).join('')+'</div>');
 else if(a==='kk'){sluitV();senKlaar(i);}
 else if(a==='laad'){senLoad(i);scrollTo(0,0);}
 else if(a==='alles'){alles=true;start();}
 else if(a==='themas'){thMeer=true;start();}
 else if(a==='thema'){zk.th=zk.th===b.dataset.k?'':b.dataset.k;meer=20;start();const x=q('.t2-th [data-k="'+b.dataset.k+'"]');if(x)x.focus({preventScroll:true});}
 else if(a==='vmeer'){meer+=20;vind();}
 else if(a==='toon'){const d=senAPI.byId.get(b.dataset.k);if(d)toon(d);}}
document.addEventListener('click',e=>{if(!aan()||e.target.closest('#t2Dlg'))return;
 // nog een tik op Jeugd & Sen: terug naar het begin
 const n=e.target.closest('#nlTrn [data-v="sen"]');if(n&&nu()==='sen'&&!begin){naarBegin();return;}
 tik(e);});
let zt;document.addEventListener('input',e=>{if(e.target.id!=='t2Zoek')return;clearTimeout(zt);zt=setTimeout(()=>{zk.q=e.target.value.trim();meer=20;vind();},150);});

// na ontwerp.js (dat ook een tel wacht): dan staan de knoppen op hun plek
let t;const straks=()=>{clearTimeout(t);t=setTimeout(teken,0);};
['training','scherm','geladen'].forEach(x=>VVW.bij(x,straks));
if(BR.addEventListener)BR.addEventListener('change',straks);
// ander aantal spelers of velden: de lijst zelf verandert niet altijd, de kop wel
document.addEventListener('change',e=>{if(e.target.closest('#v_gen aside,#v_sen aside'))straks();});
window.vvwTrain2={les:naarLes,dicht,teken,venster,ico};
straks();
})();
