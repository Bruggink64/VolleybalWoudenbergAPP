// Nieuw ontwerp (november 2026). Werkt bovenop de bestaande app, zonder de trainingslogica te veranderen:
// - tabbladen met iconen (op de telefoon een onderbalk)
// - op de telefoon de instellingen ingeklapt tot één regel, die een paneel opent
// - per oefening één hoofdknop "Andere oefening", vastzetten als icoon en de rest in een menu
// - oefeningen ingeklapt (telefoon) of open (pc), met een klein veldje als voorbeeld
// - tijdbalk met de opbouw van de training en een voortgangsbalk in de zaalmodus
// De app tekent de training telkens opnieuw; een MutationObserver past het ontwerp daarna weer toe.
(function(){
const q=(s,r)=>(r||document).querySelector(s), qa=(s,r)=>Array.from((r||document).querySelectorAll(s));
const ic=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const I={
 home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
 mijn:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
 mini:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 10c5 0 9 3 10 10M20.5 10c-5 0-9 3-10 10M7 4.5c3 3 5 4 10 4',
 sen:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M17 11a3 3 0 1 0 0-6M22 21v-1a5 5 0 0 0-4-4.9',
 rot:'M21 12a9 9 0 1 1-3-6.7M21 4v5h-5',
 def:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
 aanval:'M3 20c2-7 6-12 11-13M18 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 20h7',
 gf:'M3 12l4 4 6-8M15 9l6 6M21 9l-6 6',
 swap:'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
 pin:'M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z',
 more:'M5 12h.01M12 12h.01M19 12h.01',
 edit:'M4 20h4L19 9l-4-4L4 16z',
 x:'M6 6l12 12M18 6 6 18',
 down:'M6 9l6 6 6-6',
 sug:'M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12zM12 8v4M12 16h.01'
};
const phone=()=>window.matchMedia('(max-width:700px)').matches;
// brede schermen (pc, laptop, tablet liggend): drie kolommen, instellingen | lijst | gekozen oefening
const WIDEQ=window.matchMedia('(min-width:1280px)');
const wide=()=>WIDEQ.matches;
let busy=false;

// ---------- tabbladen ----------
function tabs(){
 const set=[['t_home','home','Home','Home'],['t_gen','mini','Mini’s','Mini’s'],['t_sen','sen','Jeugd & Senioren','Jeugd/Sen.'],['t_rot','rot','5-1 rotaties','5-1'],['t_def','def','Verdediging','Verdedig.'],['t_aanval','aanval','Aanval','Aanval'],['t_gf','gf','Goed of fout','Goed/fout'],['t_mijn','mijn','Mijn','Mijn']];
 set.forEach(([id,k,l,s])=>{const b=document.getElementById(id);if(!b||b.dataset.ow)return;b.dataset.ow=1;
  b.innerHTML='<span class="ic">'+ic(I[k])+'</span><span class="long">'+l+'</span><span class="short">'+s+'</span>';
  b.removeAttribute('aria-label');b.title=l;}); // naam = de zichtbare tekst (lang of kort), voor schermlezers
}

// ---------- instellingen: samenvatting en paneel (telefoon) ----------
function txt(s){const e=q(s);return e?e.textContent.trim():'';}
function selTxt(s){const e=q(s);return e&&e.selectedOptions&&e.selectedOptions[0]?e.selectedOptions[0].textContent.replace(/\s*\(\d+\)$/,''):'';}
function summary(view){
 if(view==='v_gen')return ['Level '+(txt('#lv .on')||'1'),(txt('#nv')||'8')+' spelers · '+(txt('#cv .on')||'')+' · '+selTxt('#ll').toLowerCase()];
 return [(window.__sen&&__sen.T.items?__sen.T.items.reduce((a,it)=>a+it.min,0):90)+' min',(txt('#s_nv')||'12')+' spelers · '+(window.__sen&&__sen.T.items?__sen.T.items.length:7)+' oefeningen · opbouw: '+(selTxt('#s_sj')||'standaard').replace(/:.*/,'').toLowerCase()];
}
function sheets(){
 ['v_gen','v_sen'].forEach(v=>{const w=document.getElementById(v);if(!w)return;
  const aside=q('aside.card',w),main=q('main',w);if(!aside||!main)return;
  let s=q(':scope>.setsum',main);
  if(!s){s=document.createElement('button');s.type='button';s.className='setsum noprint';s.setAttribute('aria-label','Training instellen');
   s.onclick=()=>openSheet(aside);main.insertBefore(s,main.firstChild);}
  const [a,b]=summary(v),h='<b>'+a+'</b><span>'+b+'</span>'+ic(I.edit);
  if(s._h!==h){s._h=h;s.innerHTML=h;}
  if(!q(':scope>.sheetx',aside)){const x=document.createElement('div');x.className='sheetx';
   x.innerHTML='<b>Training instellen</b><button type="button" aria-label="Sluiten">'+ic(I.x)+'</button>';
   q('button',x).onclick=closeSheet;aside.insertBefore(x,aside.firstChild);
   qa('.go',aside).forEach(g=>g.addEventListener('click',()=>setTimeout(closeSheet,50)));}
 });
}
function openSheet(a){closeSheet();a.classList.add('sheet');const bk=document.createElement('div');bk.className='owback';bk.onclick=closeSheet;document.body.appendChild(bk);
 const f=q('.sheetx button',a);if(f)f.focus();}
function closeSheet(){qa('aside.sheet').forEach(a=>a.classList.remove('sheet'));qa('.owback').forEach(b=>b.remove());}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&q('aside.sheet'))closeSheet();});

// ---------- oefeningen ----------
const OPEN=new Map(); // per oefening (naam) ingeklapt of open, zolang de pagina open is
let allOpen=null;     // null = standaard: telefoon dicht, pc open
function keyOf(dr){const h=q('h3',dr);return h?h.textContent.trim():'';}
function isOpen(dr){if(wide())return false;const k=keyOf(dr);if(OPEN.has(k))return OPEN.get(k);return allOpen!==null?allOpen:!phone();}
function setOpen(dr,o){dr.classList.toggle('open',o);dr.classList.toggle('closed',!o);const b=q('.owexp',dr);
 if(b){if(wide()){b.removeAttribute('aria-expanded');q('span',b).textContent='Bekijk uitleg';}else{b.setAttribute('aria-expanded',o);q('span',b).textContent=o?'Minder tonen':'Uitleg en animatie';}}}
function card(dr){
 if(dr.dataset.ow)return;dr.dataset.ow=1;
 const tl=q('.tools',dr),sv=q('.body svg',dr);
 if(sv&&!q(':scope>.thumb',dr)){const t=document.createElement('div');t.className='thumb';t.setAttribute('aria-hidden','true');
  const c=sv.cloneNode(true);c.removeAttribute('id');qa('[id]',c).forEach(e=>e.removeAttribute('id'));t.appendChild(c);dr.insertBefore(t,dr.firstChild);}
 if(tl&&!q('.owsw',tl)){
  const bs=qa(':scope>button',tl),on=b=>b.getAttribute('onclick')||'';
  const pin=bs.find(b=>/pin\(/i.test(on(b))),sw=bs.find(b=>/swap\(/i.test(on(b)));
  const menu=document.createElement('details');menu.className='owmenu';
  menu.innerHTML='<summary class="owb" aria-label="Meer: zelf kiezen, vastzetten, verplaatsen, verwijderen">'+ic(I.more)+'</summary><div class="owlist"></div>';
  const list=q('.owlist',menu);
  // rustige kaart (december 2026): één knop met tekst (Andere), al het andere met tekst in het menu ⋯
  if(sw){sw.classList.add('owsw');sw.title='Willekeurige andere oefening';sw.innerHTML=ic(I.swap)+'<span>Andere</span>';sw.setAttribute('aria-label','Andere oefening');tl.appendChild(sw);}
  if(pin){const p=pin.classList.contains('on');pin.classList.add('owpin');pin.removeAttribute('title');pin.removeAttribute('aria-label');
   pin.innerHTML=p?'Losmaken <small>staat nu vast</small>':'Vastzetten <small>blijft bij nieuwe training</small>';}
  bs.filter(b=>b!==sw).forEach(b=>{const o=on(b);
   if(/mv\(.*-1\)/.test(o))b.textContent='Eerder in de training';else if(/mv\(/.test(o))b.textContent='Later in de training';
   else if(/del\(/i.test(o)){b.textContent='Verwijderen';b.classList.add('owdel');}
   list.appendChild(b);});
  tl.appendChild(menu);
  if(pin){const kz=qa('button',list).find(b=>/pick\(/i.test(on(b)));if(kz)kz.after(pin);}
  // open menu: kaart en blok een klasse geven, zodat het menu bovenop de volgende oefening ligt (ook in browsers zonder :has)
  menu.addEventListener('toggle',()=>{dr.classList.toggle('owopen',menu.open);const bl=dr.closest('.blk');if(bl)bl.classList.toggle('owopen',!!q('.owmenu[open]',bl));});
 }
 if(!q(':scope>.owexp',dr)){const e=document.createElement('button');e.type='button';e.className='owexp noprint';e.innerHTML='<span></span>'+ic(I.down);
  e.onclick=ev=>{ev.stopPropagation();if(wide()){select(dr);return;}const o=!dr.classList.contains('open');OPEN.set(keyOf(dr),o);setOpen(dr,o);};dr.appendChild(e);}
 // knoppen op een kaart (Andere oefening, vastzetten, menu): op de pc wordt die kaart meteen de gekozen oefening,
 // zodat rechts de nieuwe oefening (en het 3D-beeld) verschijnt in plaats van de eerder gekozen kaart
 dr.addEventListener('click',ev=>{if(!wide()||!ev.target.closest('.tools button'))return;const l=listOf(dr);if(l)SEL[l.id]={key:'',idx:qa('.dr',l).indexOf(dr)};},true);
 dr.addEventListener('click',ev=>{if(ev.target.closest('button,a,select,input,details,summary'))return;if(wide()){select(dr);return;}if(!dr.classList.contains('closed'))return;OPEN.set(keyOf(dr),true);setOpen(dr,true);});
 setOpen(dr,isOpen(dr));
}
// de Suggestie-knop (suggestie.js) komt later bij; verplaats hem naar het menu
// de Suggestie-knop blijft zichtbaar naast de andere knoppen (als icoon), zodat de suggestie direct bij deze oefening hoort
function late(){qa('.dr .tools').forEach(tl=>{const list=q('.owlist',tl);if(!list)return;
 qa(':scope>button,.owlist>.sug',tl).forEach(b=>{if(b.classList.contains('sug')){if(!b.dataset.ow){b.dataset.ow=1;b.classList.remove('owb');b.textContent='Opmerking over deze oefening';b.removeAttribute('aria-label');}const del=list.querySelector('.owdel');if(b.parentElement!==list||(del&&b.nextElementSibling!==del))list.insertBefore(b,del);return;}
  if(!b.classList.contains('owsw')&&!b.classList.contains('owb'))list.insertBefore(b,list.querySelector('.owdel'));});});}
// sluit een open menu als je ergens anders tikt
document.addEventListener('click',e=>{qa('details.owmenu[open]').forEach(d=>{if(!d.contains(e.target))d.removeAttribute('open');});});

// ---------- tijdbalk ----------
const COL=['#1d1d1b','#0089fe','#5fb0ff','#ffd100','#8fc3ad','#c084fc'];
function timebar(outId){
 const out=document.getElementById(outId);if(!out)return;
 const blks=qa(':scope>.blk',out);let tb=out.previousElementSibling;
 if(!tb||!tb.classList.contains('timebar')){tb=document.createElement('div');tb.className='timebar pr-toon';out.parentNode.insertBefore(tb,out);}
 if(!blks.length){tb.innerHTML='';return;}
 let tot=0;const segs=blks.map((b,i)=>{const len=parseInt(b.dataset.len,10)||parseInt((q('.bh span',b)||{}).textContent,10)||10;tot+=len;
  if(!b.id)b.id=outId+'_blk'+i;return {id:b.id,len,name:(q('.bh h2',b)||{}).textContent||''};});
 const h='<div class="tbh"><span>Opbouw van de training</span><span>'+tot+' min · <button type="button" class="owpr noprint" title="Print of bewaar als 1-A4 PDF">Print / PDF</button>'+(wide()?'':' · <button type="button" class="owall noprint">'+(isAllOpen(out)?'Alles inklappen':'Alles uitklappen')+'</button>')+'</span></div><div class="tbs">'
  +segs.map((s,i)=>'<a href="#'+s.id+'" style="flex:'+s.len+'" title="'+s.name+', '+s.len+' minuten"><i style="background:'+COL[i%COL.length]+'"></i><span>'+s.name.replace(/^\d+\.\s*/,'')+'</span></a>').join('')+'</div>';
 const nieuw=tb._h!==h;
 if(nieuw){tb._h=h;tb.innerHTML=h;const ab=q('.owall',tb);if(ab)ab.onclick=()=>{allOpen=!isAllOpen(out);OPEN.clear();qa('.dr',out).forEach(d=>setOpen(d,allOpen));timebar(outId);};const pb=q('.owpr',tb);if(pb)pb.onclick=()=>window.print();}
 // namen die niet passen worden afgekort of weggelaten (volledige naam staat in de tooltip en boven elk deel)
 const w=tb.clientWidth;if(w&&(nieuw||tb._w!==w)){tb._w=w;qa('.tbs span',tb).forEach((sp,i)=>{const naam=segs[i].name.replace(/^\d+\.\s*/,'');if(sp.textContent!==naam)sp.textContent=naam;
   // past de naam niet: eerst een afkorting (Warm., Insp.), anders niets (de naam staat in de tooltip en boven elk deel)
   if(sp.scrollWidth>sp.clientWidth+1){sp.textContent=naam.length>5?naam.slice(0,4).replace(/[-\s]+$/,'')+'.':naam;if(sp.scrollWidth>sp.clientWidth+1)sp.textContent='';}});}
}
function isAllOpen(out){const d=qa('.dr',out);return d.length>0&&d.every(x=>x.classList.contains('open'));}


// ---------- gekozen oefening (drie kolommen) ----------
const SEL={};   // per lijst: welke oefening is gekozen (naam en plek)
function listOf(dr){return dr.closest('#out,#s_out');}
function select(dr){const l=listOf(dr);if(!l)return;SEL[l.id]={key:keyOf(dr),idx:qa('.dr',l).indexOf(dr)};detail();}
function stripIds(html){return html.replace(/\bid="([^"]+)"/g,'id="$1_d"').replace(/url\(#([^)]+)\)/g,'url(#$1_d)');}
function detail(){
 ['out','s_out'].forEach(id=>{const out=document.getElementById(id);if(!out)return;const wrap=out.closest('.wrap');if(!wrap)return;
  let d=q(':scope>.owdetail',wrap);
  if(!wide()){if(d)d.remove();qa('.dr.sel',out).forEach(x=>x.classList.remove('sel'));return;}
  if(!d){d=document.createElement('section');d.className='owdetail card noprint';d.setAttribute('aria-label','Gekozen oefening');wrap.appendChild(d);}
  const list=qa('.dr',out);let h='';let sel=null;
  if(list.length){const s0=SEL[id]||{key:'',idx:0};sel=list.find(x=>keyOf(x)===s0.key)||list[Math.min(s0.idx,list.length-1)];
   SEL[id]={key:keyOf(sel),idx:list.indexOf(sel)};
   const body=q('.body',sel),meta=q('.meta',sel),blk=sel.closest('.blk'),bn=blk?(q('.bh h2',blk)||{}).textContent:'';
   h='<div class="owd-head"><div class="owd-blk">'+(bn||'')+'</div><h2>'+keyOf(sel).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</h2>'+(meta?'<div class="meta">'+meta.innerHTML+'</div>':'')+'</div>'
    +'<div class="body owd-body">'+(body?stripIds(body.innerHTML):'')+'</div>';}
  else h='<p class="note">Zet eerst een oefening in de training.</p>';
  list.forEach(x=>x.classList.toggle('sel',x===sel));
  if(d._h!==h){const top=d.scrollTop;d._h=h;d.innerHTML=h;d.scrollTop=SELKEEP[id]===(SEL[id]||{}).key?top:0;SELKEEP[id]=(SEL[id]||{}).key;}
 });
}
const SELKEEP={};
WIDEQ.addEventListener&&WIDEQ.addEventListener('change',()=>{document.body.classList.toggle('ow-wide',wide());qa('.dr').forEach(dr=>setOpen(dr,isOpen(dr)));apply();});

// ---------- zaalmodus ----------
function hall(){const top=document.getElementById('hallTop'),bar=q('#hall .hbar');if(!top||!bar)return;
 const m=/(\d+) van (\d+)/.exec(top.textContent);let p=q('.hprog',bar);
 if(!p){p=document.createElement('div');p.className='hprog';p.setAttribute('aria-hidden','true');bar.appendChild(p);}
 const h=m?Array.from({length:+m[2]},(_,i)=>'<i'+(i<+m[1]?' class="on"':'')+'></i>').join(''):'';if(p._h!==h){p._h=h;p.innerHTML=h;}}

function apply(){if(busy)return;busy=true;
 try{document.body.classList.toggle('ow-wide',wide());tabs();sheets();qa('.dr').forEach(card);late();timebar('out');timebar('s_out');detail();hall();}
 finally{busy=false;}
}
apply();
let t;new MutationObserver(ms=>{if(busy||VVW.alleenAnim(ms))return;clearTimeout(t);t=setTimeout(apply,0);}).observe(document.body,{childList:true,subtree:true,characterData:true});
window.addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(apply,120);});
document.addEventListener('input',()=>setTimeout(sheets,0));
document.addEventListener('change',()=>setTimeout(sheets,0));
})();
