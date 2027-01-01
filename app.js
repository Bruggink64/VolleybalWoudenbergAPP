// App: mini's, 5-1 rotaties en verdediging (stond eerst in index.html). Laadt na data.js, scenes.js en minis-extra.js.
// D = lijst [level, titel, minuten, id, slug, leerlijn], opgebouwd uit data.js (window.VWX); stond hier eerst als dubbele kopie.
// Sinds 1.56 laden data.js en de mini-bestanden pas als Mini's nodig zijn (VVW.laad('mini') in index.html): D en IDX zijn dan
// nog leeg en worden gevuld door miniData (window.vvwMiniData, na het laden). miniOk() zegt of de oefeningen er zijn.
let X=window.VWX||{};
const D=[];
const miniOk=()=>!!window.VWX;
// eerst de mini-bestanden laden en daarna fn; true als dat nodig was (de aanroeper stopt dan)
const miniEerst=fn=>{if(miniOk()||!window.VVW||!VVW.laad)return false;VVW.laad(['mini','teken']).then(fn,()=>{});return true;};
const li=a=>'<ul>'+a.map(x=>'<li>'+(Array.isArray(x)?'<b>'+esc(x[0])+':</b> '+esc(x[1]):esc(x))+'</li>').join('')+'</ul>';
// eigen aanvulling van de club bij een VolleyWijzer-oefening (minis-aanvulling.js): veiligheid, extra spullen, extra uitleg
const aanv=id=>(window.MINI_AANVULLING||{})[id]||null;
const aanvHtml=q=>q?'<div class="dt-club"><h4>Aanvulling VV Woudenberg</h4>'+li([q.v&&['Veiligheid',q.v],q.s&&['Ook nodig',q.s.map(x=>x.join(': ')).join(', ')],q.u&&['Uitleg',q.u]].filter(Boolean))+'</div>':'';
function detail(d,full){
 const x=X[d[3]]||(d.eigen&&window.eigenMiniX?window.eigenMiniX(d):null);if(!x)return '';
 let o='<div class="dt">';
 if(x.i)o+='<p>'+esc(x.i)+'</p>';
 if(x.b.length)o+='<h4>Benodigdheden</h4>'+li(x.b);
 if(x.u.length)o+='<h4>Uitvoering</h4>'+li(x.u);
 if(x.a.length)o+='<h4>Aandachtspunten</h4>'+li(x.a);
 o+=aanvHtml(aanv(d[3]));
 if(x.m.length)o+='<details'+(full?' open':'')+'><summary>Makkelijker maken</summary>'+li(x.m)+'</details>';
 if(x.h.length)o+='<details'+(full?' open':'')+'><summary>Moeilijker maken</summary>'+li(x.h)+'</details>';
 o+='</div>';
 return o;
}
const LEG='<p class="leg"><span><i class="s2-bal"></i>bal</span><span><i style="background:#ffd100"></i>eigen team</span><span><i style="background:#14b8a6"></i>trainer</span><span><i style="background:#a78bfa"></i>spelverdeler</span><span><i style="background:#ef4444"></i>tegenstander of tikker</span><span><i style="background:#fb923c"></i>wissel</span><span><i class="ln"></i>looplijn</span></p>';
const anim=d=>{if(d.eigen&&window.eigenSvg)return window.eigenSvg(d.eigen,true,true)+LEG;const s=window.scene&&window.scene(d,S.n,S.courts);return s?s+LEG:svg(d[5]);};
const LL={aanvallen:'Aanvallen',blokkeren:'Blokkeren',bovenhands:'Bovenhands spelen',onderarms:'Onderarms spelen',serveren:'Serveren',verdedigen:'Verdedigen',tactiek_ind:'Tactiek individueel',tactiek_team:'Tactiek team',warming:'Warming-up / fysiek'};
const GS={warming:0,aanvallen:2,blokkeren:2,bovenhands:2,onderarms:2,serveren:2,verdedigen:2,tactiek_ind:2,tactiek_team:4};
const SPL={60:[10,15,20,15],75:[12,20,23,20],90:[15,25,25,25],120:[20,35,35,30]};
const NAMES=['Warming-up','Kern 1','Kern 2','Eindspel'];
const S={lvl:1,ll:'all',dur:60,n:8,courts:2,slots:[],pins:new Set()};
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const url=d=>'https://www.volleywijzer.nl/oefeningen/'+d[3]+'--'+d[4];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const TACT=['tactiek_team','tactiek_ind'], TECH=c=>!['warming',...TACT].includes(c);
function pool(b){
 const p=D.filter(d=>d[0]===S.lvl);
 let q;
 if(S.ll!=='all') q=p.filter(d=>d[5]===S.ll);
 else q=[p.filter(d=>d[5]==='warming'),p.filter(d=>TECH(d[5])),p.filter(d=>TECH(d[5])),p.filter(d=>TACT.includes(d[5]))][b];
 return q.length?q:p;
}
// bijna dezelfde oefeningen (MINI_DUBBEL): staat er al één in de training, dan vallen de andere uit dat groepje af
const dubbelVrij=(p,used)=>{const weg=new Set((window.MINI_DUBBEL||[]).filter(g=>g.some(id=>used.has(id))).flat());return p.filter(d=>!weg.has(d[3]));};
function fill(b,used,pre){
 const need=SPL[S.dur][b],items=(pre||[]).slice();let sum=items.reduce((a,d)=>a+d[2],0);
 let p=dubbelVrij(pool(b).filter(d=>!used.has(d[3])),used);
 if(!p.length)p=pool(b);
 while(p.length&&sum<need-2&&items.length<4){
  const d=rnd(p);items.push(d);used.add(d[3]);sum+=d[2];p=dubbelVrij(p.filter(x=>x!==d),used);
 }
 return items;
}
function gen(){if(miniEerst(gen)){S.later=false;return;}S.later=false; // vastgezette oefeningen blijven staan, de rest wordt opnieuw gekozen
 const u=new Set(),keep=[0,1,2,3].map(b=>(S.slots[b]||[]).filter(d=>S.pins.has(d[3])&&(d[0]===S.lvl||d.eigen)));
 S.pins=new Set(keep.flat().map(d=>d[3]));keep.flat().forEach(d=>u.add(d[3]));
 S.slots=[0,1,2,3].map(b=>fill(b,u,keep[b]));render();
}
function swap(b,i){
 const u=new Set(S.slots.flat().map(d=>d[3]));
 const p=dubbelVrij(pool(b).filter(d=>!u.has(d[3])),u);
 if(!p.length){toast('Geen andere oefening beschikbaar in deze selectie');return;}
 S.pins.delete(S.slots[b][i][3]);S.slots[b][i]=rnd(p);render();
}
function plan(cat){
 const n=S.n,gs=GS[cat]??2;
 if(!gs)return{gs:0,g:1,left:0,f:S.courts,txt:'Alle '+n+' spelers zijn tegelijk in beweging, verdeeld over '+S.courts+(S.courts>1?' minivelden':' miniveld')+'.'};
 let g=Math.floor(n/gs),left=n-g*gs;
 if(g<1){g=1;left=0;}
 const f=Math.min(S.courts,g);
 const nm=gs===2?(g>1?'tweetallen':'tweetal'):(g>1?'viertallen (2 tegen 2)':'viertal (2 tegen 2)');
 return{gs,g,left,f,txt:n+' spelers → '+g+' '+nm+' op '+f+(f>1?' minivelden':' miniveld')+(left?'; '+left+' speler'+(left>1?'s':'')+' wisselt of coacht en draait na elke ronde in.':'.')};
}
function svg(cat){
 const p=plan(cat),f=p.f,fw=(304-(f-1)*8)/f;let o='';
 for(let i=0;i<f;i++){
  const x0=8+i*(fw+8),mx=x0+fw/2,k=Math.floor(p.g/f)+(i<p.g%f?1:0);
  o+='<rect x="'+x0+'" y="10" width="'+fw+'" height="190" rx="6" fill="none" stroke="#fff" stroke-width="2"/>'
   +'<line x1="'+(x0-3)+'" y1="105" x2="'+(x0+fw+3)+'" y2="105" stroke="#ffd100" stroke-width="'+(p.gs?4:1.5)+'"'+(p.gs?'':' stroke-dasharray="5 4"')+'/>';
  if(p.gs===2){
   for(let j=0;j<k;j++){
    const x=x0+fw*(j+1)/(k+1);
    o+='<circle cx="'+x+'" cy="55" r="9" fill="#ef4444" stroke="#1d1d1b" stroke-width="2"/><circle cx="'+x+'" cy="155" r="9" fill="#10b981" stroke="#1d1d1b" stroke-width="2"/>'
     +'<circle cx="'+x+'" cy="55" r="5" fill="#fde047" stroke="#b45309"><animate attributeName="cy" values="55;155;55" dur="1.8s" begin="'+(j*.35)+'s" repeatCount="indefinite"/></circle>';
   }
  }else if(p.gs===4){
   for(let j=0;j<k;j++){
    const w=fw/k,c=x0+w*(j+.5),dx=Math.min(w*.24,28);
    o+=[[c-dx,55,'#ef4444'],[c+dx,55,'#ef4444'],[c-dx,155,'#10b981'],[c+dx,155,'#10b981']].map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="9" fill="'+q[2]+'" stroke="#1d1d1b" stroke-width="2"/>').join('')
     +'<circle cx="'+(c-dx)+'" cy="55" r="5" fill="#fde047" stroke="#b45309"><animate attributeName="cy" values="55;155;55" dur="2.4s" repeatCount="indefinite"/><animate attributeName="cx" values="'+(c-dx)+';'+(c+dx)+';'+(c-dx)+'" dur="2.4s" repeatCount="indefinite"/></circle>';
   }
  }else{
   const c=Math.ceil(S.n/f)-(i<S.n%f||S.n%f===0?0:1);
   for(let j=0;j<c;j++){
    const a=j/c*6.283,x=mx+Math.cos(a)*fw*.32,y=105+Math.sin(a)*68;
    o+='<circle cx="'+x+'" cy="'+y+'" r="8" fill="#a3e635" stroke="#1d1d1b" stroke-width="2"><animateTransform attributeName="transform" type="translate" values="0 0;'+(6-j%3*6)+' '+(j%2?-8:8)+';0 0" dur="'+(1.4+j%4*.3)+'s" repeatCount="indefinite"/></circle>';
   }
  }
 }
 for(let l=0;l<p.left;l++)o+='<circle cx="'+(20+l*24)+'" cy="216" r="8" fill="#fbbf24" stroke="#1d1d1b" stroke-width="2"/>';
 return '<svg viewBox="0 0 320 230" role="img" aria-label="Opstelling voor '+S.n+' spelers">'+o+'</svg>';
}
function render(){
 let t0=0;
 $('out').innerHTML=S.slots.map((items,b)=>{const start=t0,len=SPL[S.dur][b],sum=items.reduce((a,d)=>a+d[2],0);t0+=len;
  const v0=sum-len,ver=Math.abs(v0)>5?v0:0; // kop: van wanneer tot wanneer; pas bij meer dan 5 minuten verschil een waarschuwing (de minuten zijn ongeveer)
  return '<section class="blk" data-len="'+len+'"><div class="tm" title="Start na '+start+' minuten"><div>'+start+'<small>min</small></div></div><div class="bc"><div class="bh"><h2>'+NAMES[b]+'</h2><span'+(items.length&&ver?' class="bhw"':'')+'>'+(items.length&&ver>0?ver+' min te veel':items.length&&ver<0?(-ver)+' min te weinig':start+'–'+(start+len)+' min')+'</span></div>'
  +items.map((d,i)=>{const p=plan(d[5]),id=d[3],pinned=S.pins.has(id);return '<div class="dr'+(pinned?' pin':'')+'" data-oid="'+esc(id)+'"><div class="dh"><h3>'+esc(d[1])+'</h3><div class="tools noprint">'
   +'<button class="'+(pinned?'on':'')+'" aria-pressed="'+pinned+'" title="Blijft staan bij een nieuwe training" onclick="pin(\''+id+'\')">'+(pinned?'Vastgezet':'Vastzetten')+'</button>'
   +'<button title="Willekeurige andere oefening" onclick="swap('+b+','+i+')">Wissel</button><button onclick="openPick('+b+','+i+')">Kies zelf</button>'
   +(d.eigen&&!d.club?'<button onclick="eigen.open({soort:\'mini\',id:\''+id+'\'})">Bewerk</button>':'<button title="Maak een eigen oefening op basis van deze" onclick="eigen.open({soort:\'mini\',b:'+b+',i:'+i+',van:\''+id+'\'})">Eigen versie</button>')
   +'<button aria-label="Eerder in de training" title="Eerder" onclick="mv('+b+','+i+',-1)">↑</button><button aria-label="Later in de training" title="Later" onclick="mv('+b+','+i+',1)">↓</button>'
   +'<button aria-label="Verwijder '+esc(d[1])+'" onclick="del('+b+','+i+')">Verwijder</button></div></div>'
   +'<div class="meta">'+(d.club?'<span class="chip clb">cluboefening'+(d.eigen.door_naam?' van '+esc(d.eigen.door_naam):'')+'</span>':d.eigen?'<span class="chip eig">eigen oefening</span>':'')+'<span class="chip">± '+d[2]+' min</span><span class="chip">'+esc(LL[d[5]]||'')+'</span></div>'
   +'<div class="body"><div>'+anim(d)+(d.eigen?'':'<button class="flag noprint'+(FLAGS[id]?' on':'')+'" aria-pressed="'+!!FLAGS[id]+'" onclick="flag(\''+id+'\')">'+(FLAGS[id]?'Gemeld: animatie klopt niet':'Animatie klopt niet?')+'</button>')+'</div><div><p class="plan">'+esc(p.txt)+'</p>'+detail(d,false)+'</div></div></div>';}).join('')
  +'<button class="noprint add" onclick="openPick('+b+',-1)">Oefening toevoegen aan '+NAMES[b].toLowerCase()+'</button></div></section>';}).join('');
}
// eigen oefeningen (eigen.js): in een blok zetten, bijwerken en weghalen
window.miniEigen={
 plaats(b,i,a){if(!S.slots[b])return;if(i==null||i<0||!S.slots[b][i])S.slots[b].push(a);else{S.pins.delete(S.slots[b][i][3]);S.slots[b][i]=a;}render();},
 ververs(){if(S.slots.length)render();},
 weg(id){S.pins.delete(id);S.slots=S.slots.map(a=>a.filter(d=>d[3]!==id));if(S.slots.length)render();}
};
// ---------- opslag (alleen in deze browser) ----------
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}};
let FLAGS=LS.get('vvw.animatiemeldingen',{});
const IDX=new Map();
function miniData(){X=window.VWX||{};D.length=0;IDX.clear();
 Object.keys(X).forEach(id=>{const x=X[id];D.push([x.l,x.t,x.min,id,x.t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),x.c]);});
 D.forEach((d,i)=>IDX.set(d[3],i));}
miniData();
window.vvwMiniData=()=>{miniData();try{controls();}catch(e){}};
function toast(t){const e=$('toast');e.textContent=t;e.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2800);}
// ---------- zelf samenstellen ----------
function pin(id){S.pins.has(id)?S.pins.delete(id):S.pins.add(id);render();}
function mv(b,i,dir){const a=S.slots[b],j=i+dir;
 if(j<0){if(b===0)return;S.slots[b-1].push(a.splice(i,1)[0]);}
 else if(j>=a.length){if(b===3)return;S.slots[b+1].unshift(a.splice(i,1)[0]);}
 else{const t=a[i];a[i]=a[j];a[j]=t;}
 render();}
function del(b,i){const d=S.slots[b].splice(i,1)[0];S.pins.delete(d[3]);render();toast('Oefening verwijderd');}
function flag(id){if(FLAGS[id])delete FLAGS[id];else FLAGS[id]=1;if(!LS.set('vvw.animatiemeldingen',FLAGS))toast('Melding kan niet bewaard worden in deze browser');render();flagsUI();}
function flagNames(){return Object.keys(FLAGS).map(id=>D[IDX.get(id)]).filter(Boolean);}
function flagsUI(){const a=flagNames();$('flagN').textContent=a.length;$('flagList').innerHTML=a.length?'<ul style="margin:0 0 0 18px;padding:0">'+a.map(d=>'<li>'+esc(d[1])+' (level '+d[0]+')</li>').join('')+'</ul>':'<p class="note">Nog niets gemeld. Gebruik de knop onder een animatie.</p>';}
function copyFlags(){const a=flagNames();if(!a.length){toast('Er is nog niets gemeld');return;}copyOut('Animaties die niet kloppen:\n'+a.map(d=>'- '+d[1]+' (level '+d[0]+')').join('\n'),'Lijst gekopieerd');}
let PK=null;
function openPick(b,i){PK={b,i};$('pq').value='';const cnt={};D.filter(d=>d[0]===S.lvl).forEach(d=>cnt[d[5]]=1);
 $('pl').innerHTML='<option value="all">Alle leerlijnen</option>'+Object.keys(LL).filter(k=>cnt[k]).map(k=>'<option value="'+k+'">'+LL[k]+'</option>').join('');
 pickList();const dg=$('pick');if(dg.showModal)dg.showModal();else dg.setAttribute('open','');}
function pickClose(){const dg=$('pick');if(dg.close)dg.close();else dg.removeAttribute('open');}
// zoekvelden van een mini-oefening (titel weegt het zwaarst)
const miniVelden=d=>{const x=d.eigen||X[d[3]]||{},q=aanv(d[3])||{},lijst=a=>(Array.isArray(a)?a:a?[a]:[]).map(v=>Array.isArray(v)?v.join(': '):v).join('. ');
 return [[5,d[1]],[3,LL[d[5]]||''],[1.5,lijst([].concat(x.opzet||[],x.i||[]))],[1,lijst([].concat(x.u||[],x.stappen||[]))],[1,lijst([].concat(x.a||[],x.aandacht||[],q.v||[],q.u||[]))],[.8,lijst([].concat(x.m||[],x.h||[],x.variatie||[]))],[.8,(x.b||[]).concat(q.s||[]).map(b=>Array.isArray(b)?b[0]:b).join(', ')]];};
function pickList(){const q=$('pq').value.trim(),ll=$('pl').value,inT=new Set(S.slots.flat().map(d=>d[3]));
 const eig=window.eigenMinis?window.eigenMinis(S.lvl):[];
 const basis=eig.concat(D.filter(d=>d[0]===S.lvl)).filter(d=>ll==='all'||d[5]===ll);
 const res=window.Zoek?Zoek.run(q,basis,miniVelden):null;
 const list=res?res.map(r=>r.d):q?basis.filter(d=>d[1].toLowerCase().includes(q.toLowerCase())):basis,HT=new Map((res||[]).map(r=>[r.d,r]));
 $('plist').innerHTML=(q?'<p class="note zkn">'+(list.length?list.length+(list.length===1?' oefening':' oefeningen')+' gevonden, beste treffers bovenaan':'')+'</p>':'')+'<button class="pkeig" onclick="pickClose();eigen.open({soort:\'mini\',b:'+PK.b+',i:'+PK.i+'})">+ Eigen oefening maken voor '+NAMES[PK.b].toLowerCase()+'</button>'+(list.length?list.map(d=>{const h=HT.get(d);return '<button '+(inT.has(d[3])?'disabled ':'')+'onclick="choose(\''+d[3]+'\')"><b>'+(h?h.titel:esc(d[1]))+'</b>'+(h&&h.stukje?'<i class="zk">'+h.stukje+'</i>':'')+'<span>'+(d.club?'Club, ':d.eigen?'Mijn oefening, ':'')+esc(LL[d[5]]||'')+', ± '+d[2]+' min'+(inT.has(d[3])?', staat al in de training':'')+'</span></button>';}).join(''):'<p class="note">Geen oefening gevonden'+(q?' met alle woorden \u201c'+esc(q)+'\u201d':'')+'. Probeer minder of andere woorden'+(ll!=='all'?', of kies Alle leerlijnen':'')+'.</p>');}
function choose(id){const d=D[IDX.get(id)]||(window.eigenMini?window.eigenMini(id):null);if(!d||!PK)return;if(PK.i<0)S.slots[PK.b].push(d);else{S.pins.delete(S.slots[PK.b][PK.i][3]);S.slots[PK.b][PK.i]=d;}pickClose();render();}
// ---------- bewaren en delen ----------
// code = t<level>-<duur>-<spelers>-<velden>-<blok1>-<blok2>-<blok3>-<blok4>; per blok 2 tekens per oefening (index in D, base36), x = leeg
function encode(){return 't'+S.lvl+'-'+S.dur+'-'+S.n+'-'+S.courts+'-'+S.slots.map(b=>b.length?b.map(d=>d.eigen?'_'+d[3]:IDX.get(d[3]).toString(36).padStart(2,'0')).join(''):'x').join('-');}
function decode(code){const m=/^t([1-5])-(\d{2,3})-(\d{1,2})-([1-3])-([0-9a-z_-]+)$/.exec(code||'');if(!m)return false;
 if(miniEerst(()=>decode(code)))return true;
 const bl=m[5].split('-');if(bl.length!==4)return false;
 S.slots=bl.map(s=>s==='x'?[]:(s.match(/_[ec][0-9a-z]{5}|[0-9a-z]{2}/g)||[]).map(c=>c[0]==='_'?(window.eigenMini?window.eigenMini(c.slice(1)):null):D[parseInt(c,36)]).filter(Boolean));
 S.lvl=+m[1];S.dur=60; // mini's trainen altijd 60 minuten (oude links met een andere duur worden omgezet)S.n=Math.max(2,Math.min(18,+m[3]));S.courts=+m[4];S.ll='all';S.pins=new Set();
 $('n').value=S.n;$('nv').textContent=S.n;S.later=false;controls();render();return true;}
function savedUI(){const a=LS.get('vvw.trainingen',[]);$('saved').innerHTML=a.length?a.map((t,i)=>'<div class="sv"><button class="lnk" title="Open deze training" onclick="loadSaved('+i+')">'+esc(t.name)+'</button><button onclick="delSaved('+i+',this)">Verwijder</button></div>').join(''):'<p class="note" style="margin:8px 0 0">Nog geen bewaarde trainingen.</p>';bronUI();if(window.vvwAcc)vvwAcc.ui();}
// geopende bewaarde training (BRON): bij Bewaar kiezen tussen overschrijven en opslaan als nieuwe
let BRON=null;
const bronIdx=a=>BRON?a.findIndex(x=>x&&(BRON.t?x.t===BRON.t:x.name===BRON.name)):-1;
function bronUI(){const row=$('sname').parentElement,bt=row.querySelector('button');let el=$('sbron');
 if(!el){el=document.createElement('div');el.id='sbron';el.className='sbron noprint';row.after(el);}
 if(BRON){const L0=LS.get('vvw.trainingen',[]),j0=bronIdx(L0);if(j0<0)BRON=null;else BRON.name=L0[j0].name;}
 if(!BRON){el.innerHTML='';el.style.display='none';bt.style.display='';return;}
 bt.style.display='none';el.style.display='';
 el.innerHTML='<p class="note">Geopend: <b>'+esc(BRON.name)+'</b>. Hoe wil je bewaren?</p><div class="row"><button class="go" onclick="saveCur(\'over\')">Wijzigingen opslaan</button><button class="alsnw" onclick="saveCur()">Als nieuwe training</button></div><button class="linkb" onclick="bronWeg()">Niet meer aan deze training werken</button>';}
window.bronWeg=()=>{BRON=null;$('sname').value='';bronUI();};
function saveCur(mode){const plek='#sbron '+(BRON&&mode!=='over'?'.alsnw':'.go');if(!S.slots.flat().length){toast('Deze training is nog leeg');return;}
 const name=$('sname').value.trim()||(mode==='over'&&BRON?BRON.name:'')||('Level '+S.lvl+', '+new Date().toLocaleDateString('nl-NL'));const a=LS.get('vvw.trainingen',[]);
 const nw={name,code:encode(),t:Date.now()};let over=false;
 if(mode==='over'){const j=bronIdx(a);if(j>=0){const o=a.splice(j,1)[0];if(o.tid){nw.tid=o.tid;nw.tteam=o.tteam;}over=true;}}
 a.unshift(nw);
 if(LS.set('vvw.trainingen',a.slice(0,50))){BRON={t:nw.t,name};$('sname').value=name;toast((over?'Wijzigingen opgeslagen':'Training bewaard')+(window.vvwAcc&&vvwAcc.aan()?' (ook online)':' op dit apparaat'));try{if(window.vvwTeam)vvwTeam.naBewaren('m');}catch(e){}savedUI();VVW.opslaan(plek,VVW.online);}else{toast('Bewaren lukt niet in deze browser');VVW.knopStand(BRON?plek:'#sname~button','fout');}}
function loadSaved(i){if(miniEerst(()=>loadSaved(i)))return;const t=LS.get('vvw.trainingen',[])[i];if(t&&decode(t.code)){BRON={t:t.t,name:t.name};$('sname').value=t.name;bronUI();toast('Training geopend: '+t.name);}else toast('Deze training kan niet meer geopend worden');}
function delSaved(i,btn){if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Zeker weten?';return;}const a=LS.get('vvw.trainingen',[]);a.splice(i,1);LS.set('vvw.trainingen',a);savedUI();toast('Training verwijderd');if(window.vvwAcc)vvwAcc.bewaard();}
function asText(){let t0=0;return 'Training mini\'s level '+S.lvl+' ('+S.dur+' minuten, '+S.n+' spelers)\n\n'+S.slots.map((b,k)=>{const s=t0;t0+=SPL[S.dur][k];return 'Minuut '+s+': '+NAMES[k]+' ('+SPL[S.dur][k]+' min)\n'+(b.length?b.map(d=>'- '+d[1]+' (± '+d[2]+' min)').join('\n'):'- nog geen oefening');}).join('\n\n');}
function copyOut(text,msg){const box=$('shareBox');box.value=text;box.style.display='block';const fail=()=>{box.focus();box.select();toast('Kopiëren lukt hier niet automatisch. De tekst staat geselecteerd in het vak.');};
 try{navigator.clipboard.writeText(text).then(()=>toast(msg),fail);}catch(e){fail();}}
// Mijn team (mijn.js): training op het aantal aanwezigen (2-18), en tekst + link om te delen
window.miniAantal=(n,lvl)=>{if(lvl>=1&&lvl<=5)S.lvl=lvl;S.n=Math.max(2,Math.min(18,n|0));$('n').value=S.n;$('nv').textContent=S.n;S.ll='all';controls();gen();};
window.miniText=()=>asText();
// leerlijnen (met minuten) van een bewaarde mini-training, voor de seizoensplanning in Mijn team
window.miniThemas=code=>{const m=/^t[1-5]-\d+-\d+-\d-([0-9a-z_-]+)$/.exec(code||'');const o={};if(!m)return o;m[1].split('-').forEach(b=>{if(b==='x')return;(b.match(/_[ec][0-9a-z]{5}|[0-9a-z]{2}/g)||[]).forEach(c=>{if(c[0]==='_')return;const d=D[parseInt(c,36)];if(d&&d[5])o[d[5]]=(o[d[5]]||0)+(+d[2]||0);});});return o;};
window.miniLLNamen=()=>Object.assign({},LL);
window.miniLink=()=>location.href.split('#')[0]+'#'+encode();
function shareText(){$('shareNote').textContent='';copyOut(asText(),'Training gekopieerd als tekst');}
function shareLink(){const code=encode();try{location.hash=code;}catch(e){}
 const local=location.protocol==='file:',preview=/claude/.test(location.hostname);
 $('shareNote').textContent=local?'Deze link werkt alleen op deze pc. Voor andere trainers moet de app online staan; gebruik tot die tijd "Kopieer als tekst".':preview?'In deze voorbeeldpagina werkt de link niet voor anderen; gebruik "Kopieer als tekst".':'';
 copyOut(location.href.split('#')[0]+'#'+code,'Link gekopieerd');}
window.addEventListener('hashchange',()=>{const c=location.hash.slice(1);if(c&&c!==encode()){BRON=null;decode(c);bronUI();}});
// ---------- zaalweergave (zaal.js) ----------
// Oefeningen van een mini-training voor de zaalweergave: zonder code de open training, met code een bewaarde training.
// Plaatje en uitleg passen bij het aantal spelers en velden van die training (even S.n en S.courts omzetten, daarna terug).
window.miniZaal=code=>{let lvl=S.lvl,n=S.n,c=S.courts,slots=S.slots;
 if(code){const m=/^t([1-5])-(\d{2,3})-(\d{1,2})-([1-3])-([0-9a-z_-]+)$/.exec(code);if(!m)return null;const bl=m[5].split('-');if(bl.length!==4)return null;
  lvl=+m[1];n=Math.max(2,Math.min(18,+m[3]));c=+m[4];
  slots=bl.map(x=>x==='x'?[]:(x.match(/_[ec][0-9a-z]{5}|[0-9a-z]{2}/g)||[]).map(k=>k[0]==='_'?(window.eigenMini?window.eigenMini(k.slice(1)):null):D[parseInt(k,36)]).filter(Boolean));}
 const n0=S.n,c0=S.courts;S.n=n;S.courts=c;const L=[];
 try{slots.forEach((b,k)=>b.forEach(d=>{const x=X[d[3]]||(d.eigen&&window.eigenMiniX?window.eigenMiniX(d):null)||{};
  L.push({naam:d[1],min:+d[2]||5,thema:LL[d[5]]||'',deel:NAMES[k],uitleg:Array.isArray(x.u)&&x.u.length?x.u.slice(0,2).map(String).join(' '):(x.i||''),anim:anim(d),plan:plan(d[5]).txt,detail:detail(d,false)});}));}
 finally{S.n=n0;S.courts=c0;}
 return {soort:'m',lvl,n,items:L};};
// oude namen (zaalknop van vroeger, Terug-knop in terug.js): doorsturen naar de zaalweergave
window.hallOpen=()=>{if(window.vvwZaal)vvwZaal.open({s:'m'});};
function controls(){
 $('lv').innerHTML=[1,2,3,4,5].map(l=>'<button class="'+(l===S.lvl?'on':'')+'" onclick="S.lvl='+l+';S.ll=\'all\';controls();gen()" aria-label="Level '+l+'">'+l+'</button>').join('');
 const cnt={};D.filter(d=>d[0]===S.lvl).forEach(d=>cnt[d[5]]=(cnt[d[5]]||0)+1);
 $('ll').innerHTML='<option value="all">Alle leerlijnen ('+D.filter(d=>d[0]===S.lvl).length+')</option>'+Object.keys(LL).filter(k=>cnt[k]).map(k=>'<option value="'+k+'"'+(S.ll===k?' selected':'')+'>'+LL[k]+' ('+cnt[k]+')</option>').join('');
 $('cv').innerHTML=[1,2,3].map(c=>'<button class="'+(c===S.courts?'on':'')+'" onclick="S.courts='+c+';controls();render()">'+c+' veld'+(c>1?'en':'')+'</button>').join('');
 // bibliotheek: alleen de koppen; animatie en uitleg pas bij openklappen (scheelde bij het starten ~8.500 elementen en 80 3D-vakken)
 $('lib').innerHTML=D.filter(d=>d[0]===S.lvl).map(d=>'<details data-li="'+D.indexOf(d)+'"><summary><b>'+esc(d[1])+'</b> <span class="note">'+esc(LL[d[5]])+', ± '+d[2]+' min</span></summary></details>').join('');
 $('info').textContent=D.filter(d=>d[0]===S.lvl).length+' oefeningen op level '+S.lvl+'.';
}
$('lib').addEventListener('toggle',e=>{const dt=e.target;if(!dt.open||dt.dataset.li==null||dt._vol)return;const d=D[+dt.dataset.li];if(!d)return;dt._vol=1;
 dt.insertAdjacentHTML('beforeend','<div style="max-width:480px">'+anim(d)+'</div>'+detail(d,true));},true);
$('n').oninput=e=>{S.n=+e.target.value;$('nv').textContent=S.n;render();};
$('ll').onchange=e=>{S.ll=e.target.value;gen();};
$('gen').onclick=()=>{if(BRON)bronWeg();gen();};
const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const mapY=y=>y<=170?Math.round(40+((y-30)/140)*300):Math.round(340+((y-170)/140)*300);
const P=(c,kf,role,arc0)=>({c,kf,role,arc0}),T=(label,x,y,col)=>({label,to:[x,y],col});
const SVK=[[336,188],[336,188],[336,188]];
const ROT={
1:{title:"Rotatie 1: Spelverdeler op Positie 1 (Rechtsachter)",summary:"DIA staat Linksvoor (Pos 4) en valt daar ook op Linksvoor aan! In de passlijn staat PL2 Linksachter (loopt na zijn pass naar Midachter voor de Pijp), LIB Midachter (loopt na zijn pass naar zijn 1e uitgangspositie op Linksachter) en PL1 Rechtsvoor ingetrokken vóór SV (valt aan op Pos 2). SV loopt met een boog rechtsom langs PL1 naar het net.",recv:'LIB',
 players:{SV:P('#38bdf8',[[396,292],...SVK],"Pos 1 (Rechtsachter): staat achter PL1 en loopt op de service rechtsom langs PL1 naar Zone 2/3.",54),
 PL1:P('#ffd100',[[386,252],[386,252],[446,220],[428,182]],"Pos 2 (Rechtsvoor): trekt terug in de passlijn vóór SV, haalt na de pass buiten de rechter antenne uit en loopt aan op Pos 2!"),
 MID1:P('#c084fc',[[276,186],[276,216],[276,216],[276,180]],"Pos 3 (Middenvoor): komt op de service los naar de 3m-lijn en loopt op de set-up explosief aan voor het 1e-tempo!"),
 DIA:P('#fb7185',[[138,188],[112,218],[112,218],[130,182]],"Pos 4 (Linksvoor): staat linksvoor aan het net, opent buiten de antenne en loopt aan op Linksvoor (Pos 4)!"),
 PL2:P('#fbbf24',[[166,256],[166,256],[280,272],[280,224]],"Pos 5 (Linksachter): passt linksachter, komt naar Midachter en loopt aan voor de Pijp-aanval achter de 3-meterlijn!"),
 LIB:P('#34d399',[[276,268],[276,268],[136,246],[136,246]],"Pos 6 (Midachter): passt midachter en verplaatst direct naar zijn 1e uitgangspositie op Linksachter (Pos 5).")},
 tg:[T('POS 4 (DIA)',130,182,'#fb7185'),T('1e-TEMPO (MID)',276,180,'#c084fc'),T('PIJP (PL2)',280,224,'#fbbf24'),T('POS 2 (PL1)',428,182,'#ffd100')]},
2:{title:"Rotatie 2: Spelverdeler op Positie 6 (Midachter)",summary:"MID1 (Pos 2) start rechts op de 3-meterlijn aan de zijlijn. In de passlijn staat PL2 Linksachter (en valt daarna aan op Linksvoor Pos 4), LIB Midachter (verplaatst na de pass naar zijn 1e uitgangspositie Linksachter) en PL1 Rechtsachter (valt aan op de Pijp). DIA staat Middenvoor (Pos 3) en loopt na de service naar Rechtsvoor (Pos 2).",recv:'LIB',
 players:{SV:P('#38bdf8',[[284,218],...SVK],"Pos 6 (Midachter): start opgedoken achter DIA en loopt op de service naar Zone 2/3."),
 PL2:P('#fbbf24',[[164,252],[164,252],[112,218],[130,182]],"Pos 4 (Linksvoor in passlijn): passt linksachter, haalt buiten de antenne uit en loopt aan op Pos 4!"),
 LIB:P('#34d399',[[276,268],[276,268],[136,246],[136,246]],"Pos 5 (Midachter in passlijn): passt in het midden en stapt direct naar zijn 1e uitgangspositie op Linksachter."),
 PL1:P('#ffd100',[[386,256],[386,256],[280,272],[280,224]],"Pos 1 (Rechtsachter): passt rechtsachter, schuift naar Midachter en loopt aan voor de Pijp-aanval!"),
 DIA:P('#fb7185',[[274,186],[446,218],[446,218],[428,182]],"Pos 3 (Middenvoor): sprint op de service naar Rechtsvoor en loopt daar aan voor de aanval op Pos 2!"),
 MID1:P('#c084fc',[[442,221],[276,216],[276,216],[276,180]],"Pos 2 (Rechts op 3m-lijn aan zijlijn): komt op de service naar het midden en loopt aan op 1e-tempo!")},
 tg:[T('POS 4 (PL2)',130,182,'#fbbf24'),T('1e-TEMPO (MID)',276,180,'#c084fc'),T('PIJP (PL1)',280,224,'#ffd100'),T('DIA (POS 2)',428,182,'#fb7185')]},
3:{title:"Rotatie 3: Spelverdeler op Positie 5 (Linksachter)",summary:"MID1 (Pos 4) start linksvoor aan het net, vóór SV (Pos 5). In de passlijn staat PL2 (Pos 3) links, rechts van MID1 (valt aan op Pos 4), PL1 Midachter (valt aan op de Pijp) en LIB Rechtsachter (gaat na de pass naar zijn 1e uitgangspositie op Linksachter). DIA staat Rechtsvoor (Pos 2) en valt daar aan.",recv:'PL1',
 players:{SV:P('#38bdf8',[[204,206],...SVK],"Pos 5 (Linksachter): start achter MID1 en sprint op de service naar Zone 2/3."),
 MID1:P('#c084fc',[[134,184],[276,216],[276,216],[276,180]],"Pos 4 (Linksvoor): start links aan het net, vóór SV en links van PL2, haalt uit naar de 3m-lijn en loopt aan op 1e-tempo!"),
 DIA:P('#fb7185',[[416,186],[446,218],[446,218],[428,182]],"Pos 2 (Rechtsvoor): staat rechtsvoor, haalt buiten de antenne uit en valt aan op Pos 2!"),
 PL2:P('#fbbf24',[[168,250],[168,250],[112,218],[130,182]],"Pos 3 (Middenvoor in passlijn): staat rechts van MID1, passt links, haalt buiten de antenne uit en loopt aan op Pos 4!"),
 PL1:P('#ffd100',[[276,268],[276,268],[280,272],[280,224]],"Pos 6 (Midachter): passt midachter en loopt daarna vol aan voor de Pijp-aanval!"),
 LIB:P('#34d399',[[390,258],[390,258],[136,246],[136,246]],"Pos 1 (Rechtsachter): passt rechtsachter en steekt na zijn pass direct over naar zijn 1e uitgangspositie op Linksachter.")},
 tg:[T('POS 4 (PL2)',130,182,'#fbbf24'),T('1e-TEMPO (MID)',276,180,'#c084fc'),T('PIJP (PL1)',280,224,'#ffd100'),T('DIA (POS 2)',428,182,'#fb7185')]},
4:{title:"Rotatie 4: Spelverdeler op Positie 4 (Linksvoor)",summary:"SV staat links aan het net en MID1 (Pos 3) staat aan het net direct rechts naast SV. In de passlijn staat PL2 (Pos 2) links (valt aan op Pos 4), PL1 Midachter (valt aan op de Pijp) en LIB Rechtsachter (gaat na de pass naar zijn 1e uitgangspositie op Linksachter). DIA staat Rechtsachter achter de passers voor de 3-meter aanval.",recv:'PL1',
 players:{SV:P('#38bdf8',[[132,182],...SVK],"Pos 4 (Linksvoor): staat links aan het net en sprint op de service direct naar Zone 2/3."),
 MID1:P('#c084fc',[[168,190],[276,216],[276,216],[276,180]],"Pos 3 (Middenvoor, direct rechts naast SV aan het net): haalt op de service uit naar de 3m-lijn en loopt aan op 1e-tempo!"),
 PL2:P('#fbbf24',[[200,252],[200,252],[112,218],[130,182]],"Pos 2 (Rechtsvoor, teruggezakt links in de passlijn): passt links, haalt buiten de antenne uit en loopt aan op Pos 4!"),
 PL1:P('#ffd100',[[276,268],[276,268],[280,272],[280,224]],"Pos 5 (Midachter in passlijn): passt midachter en loopt aan voor de Pijp-aanval!"),
 LIB:P('#34d399',[[384,256],[384,256],[136,246],[136,246]],"Pos 6 (Rechtsachter in passlijn): passt rechts en verplaatst direct naar zijn 1e uitgangspositie op Linksachter."),
 DIA:P('#fb7185',[[428,294],[434,276],[434,276],[418,224]],"Pos 1 (Rechtsachter): staat rechtsachter achter de passers en loopt op de set vol aan achter de 3-meterlijn!")},
 tg:[T('POS 4 (PL2)',130,182,'#fbbf24'),T('1e-TEMPO (MID)',276,180,'#c084fc'),T('PIJP (PL1)',280,224,'#ffd100'),T('DIA (3M POS 1)',418,224,'#fb7185')]},
5:{title:"Rotatie 5: Spelverdeler op Positie 3 (Middenvoor)",summary:"MID1 (Pos 2) start rechts aan de zijlijn op de 3-meterlijn. DIA (Pos 6) staat diep linksachter PL2 (Pos 1), loopt op de service achter de passers langs naar rechtsachter en valt aan achter de 3m-lijn. PL1 staat links in de passlijn (valt aan op Pos 4), LIB staat midden en PL2 staat rechts (valt aan op de Pijp).",recv:'LIB',
 players:{SV:P('#38bdf8',[[276,182],...SVK],"Pos 3 (Middenvoor): stapt op de service direct naar Zone 2/3."),
 MID1:P('#c084fc',[[442,221],[276,216],[276,216],[276,180]],"Pos 2 (Rechts aan de lijn op 3 meter): schuift op de service naar het midden en loopt aan op 1e-tempo!"),
 PL1:P('#ffd100',[[164,252],[164,252],[112,218],[130,182]],"Pos 4 (Linksvoor in passlijn): passt links, haalt buiten de antenne uit en loopt aan op Pos 4!"),
 LIB:P('#34d399',[[268,266],[268,266],[136,246],[136,246]],"Pos 5 (Midachter in passlijn): passt in het midden en gaat direct naar zijn 1e uitgangspositie op Linksachter."),
 PL2:P('#fbbf24',[[388,254],[388,254],[280,272],[280,224]],"Pos 1 (Rechtsachter): passt rechts in de passlijn, komt naar Midachter en loopt aan voor de Pijp!"),
 DIA:P('#fb7185',[[336,298],[434,298],[434,274],[418,224]],"Pos 6 (Linksachter PL2): loopt achter de passers langs naar Rechtsachter en loopt vol aan achter de 3-meterlijn!")},
 tg:[T('POS 4 (PL1)',130,182,'#ffd100'),T('1e-TEMPO (MID)',276,180,'#c084fc'),T('PIJP (PL2)',280,224,'#fbbf24'),T('DIA (3M POS 1)',418,224,'#fb7185')]},
6:{title:"Rotatie 6: Spelverdeler op Positie 2 (Rechtsvoor)",summary:"MID1 (Pos 4) start linksvoor aan het net. DIA (Pos 5) staat diep linksachter PL2 (Pos 6), loopt op de service helemaal achter de passlijn langs naar Rechtsachter en valt achter de 3-meterlijn aan. PL1 (Pos 3) staat links in de passlijn, rechts van MID1 (valt aan op Pos 4), PL2 staat midachter (valt aan op de Pijp) en LIB staat rechtsachter (gaat na de pass naar Linksachter).",recv:'PL2',
 players:{SV:P('#38bdf8',[[412,184],...SVK],"Pos 2 (Rechtsvoor): staat aan het net en schuift op de service naar Zone 2/3."),
 MID1:P('#c084fc',[[134,184],[276,216],[276,216],[276,180]],"Pos 4 (Linksvoor): start links aan het net en links van PL1, komt los naar de 3m-lijn en loopt op de set-up aan voor het 1e-tempo!"),
 PL1:P('#ffd100',[[168,250],[168,250],[112,218],[130,182]],"Pos 3 (Middenvoor in passlijn): staat rechts van MID1, passt links, haalt buiten de antenne uit en loopt aan op Pos 4!"),
 LIB:P('#34d399',[[388,254],[388,254],[136,246],[136,246]],"Pos 1 (Rechtsachter): passt rechtsachter en steekt na zijn pass over naar zijn 1e uitgangspositie op Linksachter."),
 PL2:P('#fbbf24',[[276,266],[276,266],[280,272],[280,224]],"Pos 6 (Midachter): passt midachter en loopt aan voor de Pijp!"),
 DIA:P('#fb7185',[[204,298],[434,298],[434,274],[418,224]],"Pos 5 (Linksachter PL2): loopt helemaal achter de passers langs naar Rechtsachter en loopt aan achter de 3-meterlijn!")},
 tg:[T('POS 4 (PL1)',130,182,'#ffd100'),T('1e-TEMPO (MID)',276,180,'#c084fc'),T('PIJP (PL2)',280,224,'#fbbf24'),T('DIA (3M POS 1)',418,224,'#fb7185')]}
};
// De libero loopt bij de wissel met de pass achterlangs (achter de passer-loper), niet voorlangs: een boog via een punt diep in het veld.
Object.values(ROT).forEach(R=>{const l=R.players.LIB;if(l)l.via=[(l.kf[1][0]+l.kf[2][0])/2,330];});
// Fase 4: na een punt draait het team een positie door (kloksgewijs). De speler op Pos 2 loopt naar Pos 1 en serveert.
const RPOS={1:[396,266],2:[404,186],3:[276,186],4:[150,186],5:[164,266],6:[276,266]},RNEXT={1:6,6:5,5:4,4:3,3:2,2:1};
function rotPos(n){const o={};Object.entries(ROT[n].players).forEach(([k,p])=>{const m=/^Pos (\d)/.exec(p.role);if(m)o[k]=+m[1];});return o;}
function rotSrv(n){const o=rotPos(n);return Object.keys(o).find(k=>o[k]===2);}
function rotP4(n,k,lt){
 const p=ROT[n].players[k],pos=rotPos(n)[k],a=p.kf[p.kf.length-1],b=RPOS[pos],c=RPOS[RNEXT[pos]],e=t=>ease(Math.max(0,Math.min(1,t)));
 if(lt<.3){const s=e(lt/.3);return [lerp(a[0],b[0],s),lerp(a[1],b[1],s)];}
 if(lt<.4)return b;
 const s=e((lt-.4)/.45);return [lerp(b[0],c[0],s),lerp(b[1],c[1],s)];
}
const rotCap4=n=>'Fase 4: punt gescoord! Volgende serveerder: '+rotSrv(n)+'. Het team draait een positie door: '+rotSrv(n)+' (Pos 2) loopt naar Pos 1 en serveert';
// posities voluit (Tactiek): de letters op het veld, de naam en in één zin wat diegene doet. P1 = de diagonaal bij Verdediging
const POSU={SV:['Spelverdeler','Raakt de tweede bal en kiest wie er aanvalt.'],PL:['Passer-loper','Past de service en valt links aan. Er staan er twee.'],MID:['Midden','Blokt in het midden en valt daar snel aan. Er staan er twee.'],DIA:['Diagonaal','Valt rechts aan en staat altijd tegenover de spelverdeler.'],LIB:['Libero','Past en verdedigt achterin, in een ander shirt. Valt niet aan.']};
const posNaam=k=>{const m=/^(SV|PL|MID|DIA|LIB|P(?=1$))(\d?)$/.exec(k);if(!m)return k;return m[1]==='P'?'Diagonaal':POSU[m[1]][0]+(m[2]?' '+m[2]:'');};
// de eerste keer dat een afkorting in een tekst staat, komt de naam erachter (niet binnen haakjes)
function posTekst(t){const al={};let d=0;return String(t).replace(/[()]|\b(?:(?:SV|PL|MID|DIA|LIB)\d?|P1)\b(?! \()/g,m=>{if(m==='('){d++;return m;}if(m===')'){d--;return m;}
 const n=posNaam(m).replace(/ \d$/,'').toLowerCase();if(d||n===m.toLowerCase()||al[n])return m;al[n]=1;return m+' ('+n+')';});}
const posUitleg=()=>'<details class="posu"><summary>Wat betekenen de letters?</summary><dl>'+Object.entries(POSU).map(([k,[n,u]])=>'<div><dt><span class="tag">'+k+'</span> '+n+'</dt><dd>'+u+'</dd></div>').join('')+'</dl><p>Een cijfer erachter, zoals PL1 en PL2, is de eerste of tweede speler op die plek. Pos 1 tot en met 6 zijn de plekken op het veld: 1 is rechtsachter (daar serveer je), daarna tegen de klok in.</p></details>';
let rotN=1,rotF=0,rotPlay=true;
function setView(v,direct){const weg=window.VVW&&VVW.trainingWeg?VVW.trainingWeg(v):'';if(weg){v=weg;if(!/^#(mijn$|(opkomst|speler|team|ouders|uitnodiging)=)/.test(location.hash))toast('Trainingen en oefeningen zijn alleen voor trainers.');}
 VVW.scherm.wissel(v,()=>toonScherm(v),direct===true);} // schermen.js: vensters sluiten, animatie, seintjes
function toonScherm(v){
 // (1.56) nog niet geladen wat dit tabblad nodig heeft (index.html VVW.laadVoor): tabblad al tonen met "Even laden...", daarna opnieuw
 S.view=v;const lz=window.VVW&&VVW.laadVoor?VVW.laadVoor(v):null;
 if(lz){const e=$('v_'+v);if(e&&!e.children.length)e.innerHTML='<p class="note" style="padding:32px 16px;text-align:center">Even laden...</p>';
  lz.then(()=>{if(S.view===v)setView(v);},()=>{});}kopNaam(v==='home');if(v!=='home')document.querySelector('header h1').innerHTML=v==='sen'?'Jeugd &amp; Senioren':v==='aanval'?'Aanval':v==='gf'?'Goed of fout':v==='leerlijn'?'Leerlijn':v==='mijn'?'Mijn team':v==='mijntr'?'Mijn trainingen':v==='mijnoef'?'Mijn oefeningen':v==='meer'?'Meer':v==='privacy'?'Privacy':v==='toto'?'Club-Toto':v==='historie'?'Clubhistorie':v==='rot'?'5-1 rotaties':v==='def'?'Verdediging':'Mini’s';document.title=v==='home'?'Volleybalvereniging Woudenberg':'Volleybalvereniging Woudenberg: '+({gen:'Mini’s',sen:'Jeugd & Senioren',rot:'5-1 rotaties',def:'Verdediging',aanval:'Aanval',gf:'Goed of fout',leerlijn:'Leerlijn',mijn:'Mijn team',mijntr:'Mijn trainingen',mijnoef:'Mijn oefeningen',meer:'Meer',privacy:'Privacyverklaring',toto:'Club-Toto',historie:'Clubhistorie'}[v]||'Trainers');['home','gen','sen','rot','def','aanval','gf','leerlijn','mijn','mijntr','mijnoef','meer','privacy','toto','historie'].forEach(k=>{const e=$('v_'+k),t=$('t_'+k);if(e)e.style.display=k===v?'':'none';if(t)t.className=k===v||(k==='meer'&&v==='historie')?'on':'';});if(v==='gen'&&S.later&&!lz){S.later=false;gen();}if(v==='sen'&&!lz&&window.senView)senView();if(v==='rot')rotView();if(v==='def')defView();if(window.aanvalView)aanvalView(v==='aanval');if(window.vergelijkView)vergelijkView(v==='gf');if(window.leerlijnView)leerlijnView(v==='leerlijn');if(window.mijnView)mijnView(v==='mijn');if(window.mijnTrView)mijnTrView(v==='mijntr');if(window.mijnOefView)mijnOefView(v==='mijnoef'&&!lz);if(window.meerView)meerView(v==='meer');if(window.privacyView)privacyView(v==='privacy');if(window.totoView)totoView(v==='toto');if(window.histView)histView(v==='historie');if(v==='home'&&window.vvwHomeTeken)vvwHomeTeken();}
// namen van de eigen basisopstelling (Mijn team, mijn.js): window.vvwRotNamen={team, n:{SV:'Sanne',...}}
const rotNaam=k=>{const R=window.vvwRotNamen;return R&&R.n&&R.n[k]?String(R.n[k]).slice(0,10):'';};
const rotNaamTxt=(x,y,k)=>{const n=rotNaam(k);return n?'<text x="'+x+'" y="'+(y+29)+'" fill="#fff" font-size="11" font-weight="800" text-anchor="middle" paint-order="stroke" stroke="#0b1220" stroke-width="3.5">'+esc(n)+'</text>':'';};
function rotView(){
 $('rotBtns').innerHTML=[1,2,3,4,5,6].map(r=>'<button class="'+(r===rotN?'on':'')+'" onclick="rotN='+r+';rotF=0;rotView()" aria-label="Rotatie '+r+', spelverdeler op positie '+[1,6,5,4,3,2][r-1]+'"><small>Rotatie</small><b>'+r+'</b><span>SV op '+[1,6,5,4,3,2][r-1]+'</span></button>').join('');
 const R=ROT[rotN];
 $('rotTitle').textContent=R.title;$('rotSummary').textContent=posTekst(R.summary)+' Na een gescoord punt (fase 4) draait het team door: '+rotSrv(rotN)+' staat dan op Pos 2, loopt naar Pos 1 en serveert. Scoort het team op eigen service, dan serveert dezelfde speler gewoon opnieuw.';
 const RN=window.vvwRotNamen;
 $('rotRoles').innerHTML=(RN&&RN.n?'<div class="plan rotnm">Met de namen van <b>'+esc(RN.team||'je team')+'</b> <button type="button" onclick="window.vvwRotNamen=null;rotView()">Zonder namen</button></div>':'')+Object.entries(R.players).map(([k,o])=>'<div class="rl"><span class="tag" style="background:'+o.c+'">'+k+'</span><span>'+(rotNaam(k)?'<b>'+esc(rotNaam(k))+'</b> &middot; ':'')+'<b>'+esc(posNaam(k))+'</b><br>'+esc(o.role)+'</span></div>').join('');
 rotDraw();VVW.sein('tactiek');
}
// staat de 3D-weergave over de 2D-tekening heen, dan hoeft de (verborgen) 2D-tekening niet elk beeldje opnieuw: dat maakt 3D vloeiender
function skip2d(id){const e=$(id),w=e&&e.parentNode;return !!(w&&w.classList&&w.classList.contains('a3on')&&e.firstChild);}
function rotDraw(){
 const R=ROT[rotN],seg=Math.min(3,Math.floor(rotF)),lt=rotF-seg,st=ease(lt);
 faseZet('rotPhase','rotSt',['Fase 1: Service onderweg: SV, MID1 en DIA maken direct ruimte','Fase 2: Pass naar SV: alle 4 de aanvallers halen uit om aan te lopen','Fase 3: 4 set-up opties vanuit SV: iedereen loopt tegelijk aan!',rotCap4(rotN)][seg],seg);
 const sl=$('rotSlider');if(document.activeElement!==sl)sl.value=rotF.toFixed(2);
 if(skip2d('rotSvg'))return;
 let ps='';
 Object.entries(R.players).forEach(([k,o])=>{
  if(seg===3){
   const q=rotP4(rotN,k,lt),px=q[0],py=mapY(q[1]),pos=rotPos(rotN)[k],b0=RPOS[pos],c0=RPOS[RNEXT[pos]],isS=k===rotSrv(rotN);
   if(lt>=.3&&lt<.9)ps+='<line x1="'+b0[0]+'" y1="'+mapY(b0[1])+'" x2="'+c0[0]+'" y2="'+mapY(c0[1])+'" stroke="'+o.c+'" stroke-width="2.4" stroke-dasharray="5,4" opacity=".7"/>';
   ps+=S2D.tok(px,py,k,o.c,16,{fs:10.5})+rotNaamTxt(px,py,k);
   if(isS&&lt>=.4)ps+='<circle cx="'+px+'" cy="'+py+'" r="22" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/>'+S2D.ball(px+21,py-14);
   if(isS){const tw=lt>=.85?72:112;ps+='<rect x="'+(px-tw/2)+'" y="'+(py+25)+'" width="'+tw+'" height="15" rx="3" fill="#1d1d1b" fill-opacity=".9" stroke="#fde047"/><text x="'+px+'" y="'+(py+36)+'" fill="#fde047" font-size="8.5" font-weight="900" text-anchor="middle">'+(lt>=.85?'SERVEERT':'SERVEERT ALS VOLGENDE')+'</text>';}
   return;}
  const a=o.kf[seg],b=o.kf[seg+1]||a,ax=a[0],ay=mapY(a[1]),bx=b[0],by=mapY(b[1]);
  let x=lerp(ax,bx,st),y=lerp(ay,by,st),g='';
  if(seg===1&&o.via){const cx=o.via[0],cy=mapY(o.via[1]),u=1-st;x=u*u*ax+2*u*st*cx+st*st*bx;y=u*u*ay+2*u*st*cy+st*st*by;g='<path d="M '+ax+' '+ay+' Q '+cx+' '+cy+' '+bx+' '+by+'" fill="none" stroke="'+o.c+'" stroke-width="2.4" stroke-dasharray="5,4" opacity=".75"/>';}
  else
  if(seg===0&&o.arc0){x+=Math.sin(st*Math.PI)*o.arc0;g='<path d="M '+ax+' '+ay+' Q '+((ax+bx)/2+o.arc0*1.35)+' '+((ay+by)/2)+' '+bx+' '+by+'" fill="none" stroke="'+o.c+'" stroke-width="2.4" stroke-dasharray="5,4" opacity=".8"/>';}
  else if(Math.hypot(bx-ax,by-ay)>5)g='<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'" stroke="'+o.c+'" stroke-width="2.4" stroke-dasharray="5,4" opacity=".75"/>';
  ps+=g+S2D.tok(x,y,k,o.c,16,{fs:10.5})+rotNaamTxt(x,y,k);
 });
 const rv=R.players[R.recv].kf[0],pass=[rv[0],mapY(rv[1])],sv=[336,mapY(188)],srv=[296,26];
 let bs='';
 if(seg===3){if(lt<.4)bs='<rect x="140" y="312" width="280" height="34" rx="4" fill="#1d1d1b" fill-opacity=".9" stroke="#fde047"/><text x="280" y="326" fill="#fde047" font-size="10.5" font-weight="900" text-anchor="middle">PUNT GESCOORD!</text><text x="280" y="340" fill="#fff" font-size="9.5" font-weight="900" text-anchor="middle">VOLGENDE SERVEERDER: '+rotSrv(rotN)+'</text>';}
 else if(seg===0)bs='<line x1="'+srv[0]+'" y1="'+srv[1]+'" x2="'+pass[0]+'" y2="'+pass[1]+'" stroke="#fde047" stroke-width="2" stroke-dasharray="5,4" opacity=".75"/>'+S2D.ball(lerp(srv[0],pass[0],lt),lerp(srv[1],pass[1],lt));
 else if(seg===1)bs='<line x1="'+pass[0]+'" y1="'+pass[1]+'" x2="'+sv[0]+'" y2="'+sv[1]+'" stroke="#34d399" stroke-width="2.2" stroke-dasharray="5,4" opacity=".8"/>'+S2D.ball(lerp(pass[0],sv[0],lt),lerp(pass[1],sv[1],lt)-Math.sin(lt*Math.PI)*24);
 else if(seg===2)bs=R.tg.map(t=>{const tx=t.to[0],ty=mapY(t.to[1]);return '<line x1="'+sv[0]+'" y1="'+sv[1]+'" x2="'+tx+'" y2="'+ty+'" stroke="'+t.col+'" stroke-width="2.2" stroke-dasharray="4,3" opacity=".85"/>'+S2D.ball(lerp(sv[0],tx,lt),lerp(sv[1],ty,lt)-Math.sin(lt*Math.PI)*18,8.5)+'<rect x="'+(tx-32)+'" y="'+(ty-30)+'" width="64" height="14" rx="3" fill="#1d1d1b" fill-opacity=".88" stroke="'+t.col+'"/><text x="'+tx+'" y="'+(ty-20)+'" fill="#fff" font-size="7.5" font-weight="900" text-anchor="middle">'+t.label+'</text>';}).join('');
 // de serveerder van de tegenstander staat achter de achterlijn; in fase 1 komt de bal bij hem vandaan
 const tg=S2D.tok(280,20,'TEG','#ef4444',15,{fs:9})+(seg===0&&lt<.15?'<text x="318" y="24" fill="#fca5a5" font-size="9" font-weight="900">SERVEERT</text>':'');
 $('rotSvg').innerHTML='<svg viewBox="0 0 560 680" class="tac" style="max-height:560px" role="img" aria-label="5-1 rotatie '+rotN+'">'+S2D.court560()+tg+ps+bs+'</svg>';
}
// fasetekst met label ("Fase 2") en de actieve stapknop; alleen schrijven als er iets verandert
function faseZet(id,st,t,seg){const e=$(id);if(!e||e._t===t)return;e._t=t;const m=/^Fase (\d+):\s*(.*)$/.exec(t);
 e.innerHTML='<i>'+(m?'Fase '+m[1]:'Na het punt')+'</i>'+esc(m?m[2].charAt(0).toUpperCase()+m[2].slice(1):t);const b=$(st);if(b)[...b.children].forEach((x,k)=>x.classList.toggle('on',k===seg));}
function speelKnop(id,aan){const b=$(id);b.textContent=aan?'Pauzeer':'Afspelen';b.classList.toggle('af',!aan);}
function scrubRot(v){rotPlay=false;rotF=parseFloat(v);speelKnop('rotPlay',false);rotDraw();}
function toggleRot(){rotPlay=!rotPlay;speelKnop('rotPlay',rotPlay);}
function restartRot(){rotF=0;rotPlay=true;speelKnop('rotPlay',true);rotDraw();}
$('rotSlider').oninput=e=>scrubRot(e.target.value);
let rotLast=0;
function rotLoop(ts){
 const dt=Math.min(.05,(ts-rotLast)/1000);rotLast=ts;
 if(rotPlay&&$('v_rot').style.display!=='none'){rotF+=dt*.48;if(rotF>=4)rotF=0;rotDraw();}
 // tabblad dicht: niet 60 keer per seconde wakker worden, 5 keer is genoeg om te zien of het weer open is
 else if($('v_rot').style.display==='none'){setTimeout(()=>requestAnimationFrame(rotLoop),200);return;}
 requestAnimationFrame(rotLoop);
}
requestAnimationFrame(rotLoop);
document.querySelectorAll('[data-posu]').forEach(e=>{e.outerHTML=posUitleg();});
window.vvwPosUitleg=posUitleg;
const Z=(poly,fill,stroke,lx,ly,label)=>({poly,fill,stroke,lx,ly,label});
const OA=(a,m,d,act)=>({B_P4:{label:'BUIT',kf:a,active:act==='P4'},B_MID:{label:'MID',kf:m,active:act==='M'},B_DIA:{label:'DIA',kf:d,active:act==='D'}});
const OK4=[[442,118],[436,132],[426,158]],OKM=[[280,118],[280,134],[280,156]],OKD=[[118,118],[124,132],[134,158]];
const BLK_R="366,340 434,340 434,368 366,368",BLK_L="126,340 194,340 194,368 126,368";
const DEFZ={
left_attack:{PL1:Z("110,342 332,342 332,450 110,450",'#60a5fa','#bfdbfe',220,398,"VAK PL1: KORT & PRIKBAL"),LIB:Z("110,450 332,450 332,535 280,582 110,582",'#34d399','#a7f3d0',215,515,"VAK LIB: DIAGONAAL"),P1:Z("332,342 450,342 450,582 355,582 332,535",'#facc15','#fef08a',392,485,"VAK P1: LIJN & TIP BLOK"),PL2:Z("110,582 280,582 332,535 355,582 450,582 450,640 110,640",'#c084fc','#e9d5ff',280,615,"VAK PL2: DIEP ACHTERVELD"),MID1:Z(BLK_R,'#f472b6','#fbcfe8',400,356,"BLOK MID1 + SV"),SV:Z(BLK_R,'#38bdf8','#bae6fd',400,356,"BLOK SV (LIJN DICHT)")},
middle_attack:{PL1:Z("110,342 280,342 280,446 110,446",'#60a5fa','#bfdbfe',192,395,"VAK PL1: PRIKBAL LINKS"),SV:Z("280,342 450,342 450,446 280,446",'#38bdf8','#bae6fd',368,395,"VAK SV: PRIKBAL RECHTS"),LIB:Z("110,446 280,446 280,516 235,562 110,562",'#34d399','#a7f3d0',190,500,"VAK LIB: HARD LINKS"),P1:Z("280,446 450,446 450,562 325,562 280,516",'#facc15','#fef08a',370,500,"VAK P1: HARD RECHTS"),PL2:Z("110,562 235,562 280,516 325,562 450,562 450,640 110,640",'#c084fc','#e9d5ff',280,604,"VAK PL2: DIEP LINKS/RECHTS"),MID1:Z("252,340 308,340 308,368 252,368",'#f472b6','#fbcfe8',280,356,"1-MANS BLOK MID1")},
right_attack:{SV:Z("228,342 450,342 450,450 228,450",'#60a5fa','#bfdbfe',340,398,"VAK SV: KORT & PRIKBAL"),P1:Z("228,450 450,450 450,582 280,582 228,535",'#34d399','#a7f3d0',345,515,"VAK P1: DIAGONAAL"),LIB:Z("110,342 228,342 228,535 205,582 110,582",'#facc15','#fef08a',168,485,"VAK LIB: LIJN & TIP BLOK"),PL2:Z("110,582 205,582 228,535 280,582 450,582 450,640 110,640",'#c084fc','#e9d5ff',280,615,"VAK PL2: DIEP ACHTERVELD"),PL1:Z(BLK_L,'#ffd100','#fef08a',160,356,"BLOK PL1 (LIJN DICHT)"),MID1:Z(BLK_L,'#f472b6','#fbcfe8',160,356,"BLOK MID1 + PL1")}
};
const DEFS={
left_attack:{title:"Verdediging op buitenaanval tegenstander (hun Pos 4)",summary:"Vanuit de 1e uitgangspositie sluiten SV en MID1 het 2-mans blok bij de rechter antenne. PL1 trekt terug tot op de 3-meterlijn schuin naast LIB op de diagonaal, P1 verdedigt de rechterlijn en PL2 dekt het diepe achterveld buiten de blokschaduw.",shadow:"384,180 412,180 345,305 225,305",pas:[350,75],set:[230,152],opp:OA(OK4,OKM,OKD,'P4'),tgt:[174,250],
 players:{SV:P('#38bdf8',[[400,182],[412,180],[412,180]],"Rechtsvoor blok: zet de buitenhand bij de antenne en neemt de rechterlijn weg."),MID1:P('#c084fc',[[280,182],[384,180],[384,180]],"Middenblok: sluit met kruispas naast SV zodat er geen naad in het blok zit."),PL1:P('#ffd100',[[160,182],[156,221],[156,221]],"Linksvoor (net-off op 3m-lijn): trekt terug naar de 3-meterlijn schuin vóór LIB voor de scherpe diagonaal en prikbal."),LIB:P('#34d399',[[136,246],[174,250],[174,250]],"Linksachter (diagonaal): schuift net naast de blokschaduw van MID1 voor de harde diagonale aanval."),PL2:P('#fbbf24',[[280,286],[242,292],[242,292]],"Midachter (diep): stapt links buiten de blokschaduw voor harde ballen over het blok."),P1:P('#fb7185',[[424,246],[420,246],[420,246]],"Rechtsachter (lijn): verdedigt langs de rechter zijlijn en pakt de korte tipbal achter het blok.")}},
middle_attack:{title:"Verdediging op 1e-tempo middenaanval (hun Pos 3)",summary:"Bij een 1e-tempo middenaanval blijven PL1 en SV aan het net en stappen alleen heel licht open voor de prikbal achter het blok. LIB en P1 staan vanaf de 1e uitgangspositie al op hun vaste plek en PL2 kiest achter het blok van MID1 links of rechts uit de blokschaduw.",shadow:"264,180 296,180 336,296 224,296",pas:[320,72],set:[240,152],opp:OA([[440,120],[435,134],[426,156]],[[280,118],[280,154],[280,158]],[[120,120],[125,134],[134,156]],'M'),tgt:[136,246],
 players:{MID1:P('#c084fc',[[280,182],[280,180],[280,180]],"Middenblok (1-op-1): springt mee met hun middenaanvaller en neemt het rechtdoor-kanaal weg."),PL1:P('#ffd100',[[160,182],[166,184],[166,184]],"Linksvoor aan het net: blijft aan het net en stapt alleen minimaal open voor de korte prikbal achter het blok."),SV:P('#38bdf8',[[400,182],[394,184],[394,184]],"Rechtsvoor aan het net: blijft aan het net en stapt alleen minimaal open voor de korte prikbal achter het blok."),LIB:P('#34d399',[[136,246],[136,246],[136,246]],"Linksachter: staat al in de juiste 1e uitgangspositie voor de harde steek naar links."),P1:P('#fb7185',[[424,246],[424,246],[424,246]],"Rechtsachter: staat al in de juiste 1e uitgangspositie voor de harde steek naar rechts."),PL2:P('#fbbf24',[[280,286],[222,286],[338,286]],"Midachter: leest de aanloop van hun midden en stapt links óf rechts naast de blokschaduw van MID1.")}},
right_attack:{title:"Verdediging op diagonaalaanval tegenstander (hun Pos 2)",summary:"Exact gespiegeld aan de buitenaanval: PL1 en MID1 sluiten het blok bij de linker antenne. SV trekt terug naar de 3-meterlijn schuin naast P1 op de diagonaal, LIB bewaakt de linkerlijn en PL2 schuift achterin naar rechts buiten de blokschaduw.",shadow:"148,180 176,180 335,305 215,305",pas:[210,75],set:[230,152],opp:OA(OK4,OKM,OKD,'D'),tgt:[386,250],
 players:{PL1:P('#ffd100',[[160,182],[148,180],[148,180]],"Linksvoor blok: zet het blok bij de linker antenne en sluit de linkerlijn."),MID1:P('#c084fc',[[280,182],[176,180],[176,180]],"Middenblok: sluit strak aan de binnenkant van PL1."),SV:P('#38bdf8',[[400,182],[404,221],[404,221]],"Rechtsvoor (net-off op 3m-lijn): trekt terug naar de 3-meterlijn schuin vóór P1 voor de korte diagonaal en tip."),P1:P('#fb7185',[[424,246],[386,250],[386,250]],"Rechtsachter (diagonaal): verdedigt naast de blokschaduw de harde diagonale slag."),LIB:P('#34d399',[[136,246],[140,246],[140,246]],"Linksachter (lijn): verdedigt de linkerlijn en de korte tipbal achter het blok."),PL2:P('#fbbf24',[[280,286],[318,292],[318,292]],"Midachter (diep): schuift rechts naast de blokschaduw voor diepe ballen.")}}
};
const COV={
cov_pos4:{title:"2-3 cup blokdekking bij eigen aanval op Pos 4 (Linksvoor)",summary:"Wanneer onze buitenaanvaller (PL1) op Pos 4 aanvalt, vormen LIB (op de 3m-lijn links), MID1 (binnenkant voorveld) en PL2 (net achter de 3m-lijn) het eerste vangnet rondom PL1, terwijl SV en P1 rechts aansluiten.",setFrom:[336,188],hit:[145,190],blk:[[135,160],[162,160]],
 players:{PL1:P('#ffd100',[[116,218],[145,190],[145,190]],"Eigen aanvaller (Pos 4): valt bij de linker antenne aan."),LIB:P('#34d399',[[142,246],[142,222],[142,222]],"Eerste ring links (op de 3m-lijn): zit diep onder PL1 voor ballen die stijl langs de lijn terugketsen."),MID1:P('#c084fc',[[276,188],[238,196],[238,196]],"Eerste ring binnenkant: dekt direct rechts naast PL1 op 2 meter van het net."),PL2:P('#fbbf24',[[280,268],[212,242],[212,242]],"Midden dekking (achter 3m-lijn): sluit het gat tussen LIB en P1."),SV:P('#38bdf8',[[336,188],[336,196],[336,196]],"Spelverdeler: draait na de set direct open richting de eigen aanvaller."),P1:P('#fb7185',[[418,246],[314,234],[314,234]],"Buitenste ring rechts: komt naar binnen voor ballen die ver van het blok afspringen.")}},
cov_mid:{title:"Blokdekking bij eigen 1e-tempo middenaanval (Pos 3)",summary:"Bij een eigen 1e-tempo aanval van MID1 dekken PL1 (links in het voorveld) en SV (rechts naast MID1) de korte prik- en blokballen, terwijl LIB, PL2 en P1 een gesloten halve maan net achter de 3-meterlijn vormen.",setFrom:[336,188],hit:[272,188],blk:[[262,160],[288,160]],
 players:{MID1:P('#c084fc',[[272,214],[272,188],[272,188]],"Eigen middenaanvaller (Pos 3): slaat het 1e-tempo in het midden."),PL1:P('#ffd100',[[138,212],[178,198],[178,198]],"Voorveld-dekking links: sluit schuin linksachter MID1."),SV:P('#38bdf8',[[336,188],[344,194],[344,194]],"Voorveld-dekking rechts: zakt direct na het setten in de knieën rechtsachter MID1."),LIB:P('#34d399',[[156,248],[186,236],[186,236]],"Tweede ring links: dekt achter PL1 net over de 3-meterlijn."),PL2:P('#fbbf24',[[272,268],[272,232],[272,232]],"Tweede ring midden: dekt recht achter MID1 op de 3-meterlijn."),P1:P('#fb7185',[[396,248],[366,236],[366,236]],"Tweede ring rechts: sluit de rechterkant net achter de 3-meterlijn.")}},
cov_pos2:{title:"2-3 cup blokdekking bij eigen aanval op Pos 2 (diagonaal)",summary:"Bij een eigen aanval op Pos 2 (door P1/DIA) sluiten SV (direct links aan het net), MID1 (midden-voorveld) en PL2 (rechts achter de 3m-lijn) de korte ring rondom P1, terwijl PL1 en LIB de linkerkant afdekken.",setFrom:[336,188],hit:[396,186],blk:[[382,160],[408,160]],
 players:{P1:P('#fb7185',[[432,216],[396,186],[396,186]],"Eigen aanvaller (Pos 2): valt rechtsvoor bij de antenne aan."),SV:P('#38bdf8',[[336,188],[340,186],[340,186]],"Eerste ring net: dekt direct links naast P1 voor stijl afgeketste blokballen."),MID1:P('#c084fc',[[276,188],[314,202],[314,202]],"Eerste ring midden: sluit schuin linksachter SV/P1 in het voorveld."),PL1:P('#ffd100',[[156,214],[234,214],[234,214]],"Tweede ring links-voor: komt naar binnen op de 3-meterlijn."),LIB:P('#34d399',[[164,248],[244,246],[244,246]],"Tweede ring links-achter: sluit het diepe midden-links achter PL1."),PL2:P('#fbbf24',[[310,268],[362,238],[362,238]],"Eerste ring rechts (achter 3m-lijn): zit diep achter P1 voor blokballen langs de rechterlijn.")}}
};
let dMode='field_defense',dSc='left_attack',dCyc='left_attack',dInsp='LIB',dAll=true,dF=0,dPlay=true;
const DROLES=['SV','MID1','PL1','LIB','PL2','P1'];
function getDef(){
 if(dMode==='field_defense'){const k=dSc==='all_three_cycle'?dCyc:dSc;return{key:k,sc:DEFS[k]};}
 return{key:dSc,sc:COV[dSc]};
}
function defView(){
 $('dm_f').className=dMode==='field_defense'?'on':'';$('dm_c').className=dMode==='attack_coverage'?'on':'';
 const items=dMode==='field_defense'?[['left_attack','Buitenaanval (hun Pos 4)'],['middle_attack','1e-tempo midden (hun Pos 3)'],['right_attack','Diagonaal\u00adaanval (hun Pos 2)'],['all_three_cycle','Cyclus: buiten → midden → dia']]:[['cov_pos4','Eigen aanval Pos 4 (buiten)'],['cov_mid','Eigen 1e-tempo midden (Pos 3)'],['cov_pos2','Eigen aanval Pos 2 (dia)']];
 $('dBtns').innerHTML=items.map(i=>{const m=/^(.*?)\s*\((.*)\)$/.exec(i[1]);return '<button class="'+(dSc===i[0]?'on':'')+'" onclick="pickDef(\''+i[0]+'\')"><b>'+(m?m[1]:i[1])+'</b>'+(m?'<span>'+m[2]+'</span>':'')+'</button>';}).join('');
 const sc=getDef().sc;
 $('dTitle').textContent=sc.title;$('dSummary').textContent=posTekst(sc.summary);
 $('dRoleBtns').innerHTML=DROLES.map(r=>'<button onclick="inspDef(\''+r+'\')" style="background:'+sc.players[r].c+';color:#1d1d1b;font-weight:800;'+(r===dInsp?'outline:3px solid var(--ink)':'')+'">'+r+'<small>'+posNaam(r)+'</small></button>').join('');
 const o=sc.players[dInsp]||sc.players.LIB;
 $('dCard').innerHTML='<b>'+esc(posNaam(dInsp))+' ('+esc(dInsp)+'): taak en verdedigingsvak</b><br>'+esc(o.role);
 $('dAll').innerHTML=DROLES.map(r=>'<div class="rl" style="cursor:pointer" onclick="inspDef(\''+r+'\')"><span class="tag" style="background:'+sc.players[r].c+'">'+r+'</span><span><b>'+esc(posNaam(r))+'</b><br>'+esc(sc.players[r].role)+'</span></div>').join('');
 defDraw();VVW.sein('tactiek');
}
function defDraw(){
 const {key,sc}=getDef(),seg=Math.min(2,Math.floor(dF)),lt=dF-seg,st=ease(lt),fd=dMode==='field_defense';
 const sl=$('dSlider');if(document.activeElement!==sl)sl.value=dF.toFixed(2);
 faseZet('dPhase','dSt',(fd?['Fase 1: pass onderweg naar hun setter (team wacht in 1e uitgangspositie)','Fase 2: setter speelt naar aanvaller → verplaatsen van 1e naar 2e uitgangspositie','Fase 3: slagmoment → blok sluiten en stilzitten uit de blokschaduw']:['Fase 1: pass naar onze spelverdeler (aanloop start)','Fase 2: set onderweg → 2-3 cup blokdekking sluit onder de aanvaller','Fase 3: slag en afgeketste blokbal oprapen in de 1e of 2e ring'])[seg],seg);
 if(skip2d('dSvg'))return;
 let zs='';
 if(fd&&DEFZ[key])Object.entries(DEFZ[key]).forEach(([r,z])=>{const sel=r===dInsp;if(!dAll&&!sel)return;
  zs+='<g data-role="'+r+'" style="cursor:pointer"><polygon points="'+z.poly+'" fill="'+z.fill+'" fill-opacity="'+(sel?.56:.36)+'" stroke="'+(sel?'#fff':z.stroke)+'" stroke-width="'+(sel?3.2:2)+'" stroke-linejoin="round"/>'+(sel?'<rect x="'+(z.lx-68)+'" y="'+(z.ly-10)+'" width="136" height="17" rx="4" fill="#1d1d1b" fill-opacity=".88" stroke="'+z.stroke+'"/><text x="'+z.lx+'" y="'+(z.ly+2)+'" fill="#fff" font-size="8.2" font-weight="900" text-anchor="middle">'+z.label+'</text>':'')+'</g>';});
 let sh='';
 if(fd&&sc.shadow&&seg>=1)sh='<polygon points="'+sc.shadow.trim().split(/\s+/).map(q=>{const a=q.split(',');return a[0]+','+mapY(parseFloat(a[1]));}).join(' ')+'" fill="#ef4444" fill-opacity="'+(seg===2?.28:.14)+'" stroke="#f87171" stroke-width="1.5" stroke-dasharray="5,4"/>';
 let mh='';
 if(fd&&key==='middle_attack'&&seg>=1){const y=mapY(286);mh='<g opacity=".9"><rect x="195" y="'+(y-14)+'" width="48" height="24" rx="5" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="3,2"/><text x="219" y="'+(y+2)+'" fill="#fde047" font-size="7.5" font-weight="900" text-anchor="middle">LINKS</text><rect x="317" y="'+(y-14)+'" width="48" height="24" rx="5" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="3,2"/><text x="341" y="'+(y+2)+'" fill="#fde047" font-size="7.5" font-weight="900" text-anchor="middle">RECHTS</text></g>';}
 let ps='';
 Object.entries(sc.players).forEach(([k,o])=>{
  const a=o.kf[seg],b=o.kf[seg+1]||a,x=lerp(a[0],b[0],st),y=lerp(mapY(a[1]),mapY(b[1]),st);
  const s0=[o.kf[0][0],mapY(o.kf[0][1])],e0=[o.kf[2][0],mapY(o.kf[2][1])],far=Math.hypot(e0[0]-s0[0],e0[1]-s0[1])>4,sel=k===dInsp;
  ps+='<g data-role="'+k+'" style="cursor:pointer">'+(far?'<line x1="'+s0[0]+'" y1="'+s0[1]+'" x2="'+e0[0]+'" y2="'+e0[1]+'" stroke="'+o.c+'" stroke-width="2.2" stroke-dasharray="5,4" opacity=".65"/><circle cx="'+s0[0]+'" cy="'+s0[1]+'" r="5" fill="'+o.c+'" opacity=".45"/>':'')+(sel?'<circle cx="'+x+'" cy="'+y+'" r="22" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5,3"/>':'')+S2D.tok(x,y,k,o.c,16,{fs:10.5})+'</g>';
 });
 let ob='';
 const ball=(x,y)=>S2D.ball(x,y);
 if(fd){
  const pp=[sc.pas[0],mapY(sc.pas[1])],sp=[sc.set[0],mapY(sc.set[1])];let hit=[280,mapY(158)];
  Object.values(sc.opp).forEach(o=>{
   const a=o.kf[seg],b=o.kf[seg+1]||a,ox=lerp(a[0],b[0],st),oy=lerp(mapY(a[1]),mapY(b[1]),st);
   if(o.active)hit=[o.kf[2][0],mapY(o.kf[2][1])];
   ob+='<g opacity="'+(o.active?1:.6)+'">'+S2D.tok(ox,oy,o.label,o.active?'#ef4444':'#94a3b8',13.5,{fs:8})+'</g>';
  });
  ob+=S2D.tok(pp[0],pp[1],'PASS','#94a3b8',13,{fs:8})+S2D.tok(sp[0],sp[1],'SET','#f97316',13,{fs:8});
  const dt=[sc.tgt[0],mapY(sc.tgt[1])];let bx,by;
  if(seg===0){bx=lerp(pp[0],sp[0],lt);by=lerp(pp[1],sp[1],lt)-Math.sin(lt*Math.PI)*18;}
  else if(seg===1){bx=lerp(sp[0],hit[0],lt);by=lerp(sp[1],hit[1],lt)-Math.sin(lt*Math.PI)*20;}
  else{bx=lerp(hit[0],dt[0],lt);by=lerp(hit[1],dt[1],lt);}
  ob+=ball(bx,by);
 }else{
  const sf=[sc.setFrom[0],mapY(sc.setFrom[1])],h=[sc.hit[0],mapY(sc.hit[1])];
  sc.blk.forEach(q=>{const x=q[0],y=mapY(q[1]);ob+=S2D.tok(x,y,'BLK','#ef4444',13,{fs:8});});
  let bx,by;
  if(seg<=1){const t=(seg+lt)/2;bx=lerp(sf[0],h[0],t);by=lerp(sf[1],h[1],t)-Math.sin(t*Math.PI)*18;}
  else{bx=lerp(h[0],h[0]+18,lt);by=lerp(h[1],h[1]+68,lt);}
  ob+=ball(bx,by);
 }
 $('dSvg').innerHTML='<svg viewBox="0 0 560 680" class="tac" style="max-height:560px" role="img" aria-label="Verdediging">'+S2D.court560({zones:zs+sh})+mh+ob+ps+'</svg>';
}
function setDefMode(m){dMode=m;dF=0;dSc=m==='field_defense'?'left_attack':'cov_pos4';defView();}
function pickDef(k){dSc=k;if(k==='all_three_cycle')dCyc='left_attack';dF=0;defView();}
function inspDef(r){dInsp=r;defView();}
function toggleZones(){dAll=!dAll;$('dZones').textContent=dAll?'Alle vakken aan':'Alleen gekozen vak';$('dZones').className=dAll?'on':'';defDraw();}
function scrubDef(v){dPlay=false;dF=parseFloat(v);speelKnop('dPlayBtn',false);defDraw();}
function toggleDef(){dPlay=!dPlay;speelKnop('dPlayBtn',dPlay);}
function restartDef(){dF=0;dPlay=true;speelKnop('dPlayBtn',true);defView();}
$('dSlider').oninput=e=>scrubDef(e.target.value);
$('dSvg').addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('[data-role]');if(g){dInsp=g.dataset.role;defView();}});
let dLast=0;
function defLoop(ts){
 const dt=Math.min(.05,(ts-dLast)/1000);dLast=ts;
 if(dPlay&&$('v_def').style.display!=='none'){
  dF+=dt*.48;
  if(dF>=3){dF=0;if(dMode==='field_defense'&&dSc==='all_three_cycle'){const o=['left_attack','middle_attack','right_attack'];dCyc=o[(o.indexOf(dCyc)+1)%3];defView();return requestAnimationFrame(defLoop);}}
  defDraw();
 }
 else if($('v_def').style.display==='none'){setTimeout(()=>requestAnimationFrame(defLoop),200);return;}
 requestAnimationFrame(defLoop);
}
requestAnimationFrame(defLoop);
// zonder link start de app op de homepagina: de mini-training wordt pas gemaakt als het tabblad Mini's opengaat (sneller starten)
controls();savedUI();flagsUI();if(!decode(location.hash.slice(1))){if(location.hash.slice(1)&&miniOk()&&!/^#(speler|team|ouders|uitnodiging)=/.test(location.hash))gen();else S.later=true;}
if(window.VVW&&VVW.rolCheck)VVW.rolCheck(); // alleen speler/ouder: geopend met een link naar een training -> naar Home
