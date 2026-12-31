// Indelen (1.61): leden zetten blokken op Home en Mijn aan of uit en schuiven ze omhoog of omlaag.
// De keuze staat alleen op dit toestel (localStorage `vvw.indeling`), zonder Firebase of account.
// Een scherm tekent zijn blokken met VVW.indeling.blok(scherm,id,naam,html) en zet VVW.indeling.knop(scherm) neer;
// na het tekenen roept het VVW.indeling.toepas(root) aan. Blokken die niet in de lijst staan (zoals Wacht op jou) blijven vast.
(function(){
'use strict';
const SL='vvw.indeling',esc=VVW.esc;
const NAMEN={home:'Home','mijn-tr':'Mijn (trainer)','mijn-sp':'Mijn (speler)','mijn-ou':'Mijn (ouder)','mijn2-tr':'Mijn (trainer)','mijn2-sp':'Mijn (speler)','mijn2-ou':'Mijn (ouder)'};
const lijstVan=a=>Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,40):[];
const alles=()=>{const o=VVW.get(SL,{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{};};
// Standaardindeling voor wie nog niets zelf heeft ingedeeld: het clubnieuws (voorpagina.js, 25-12), Club-Toto en Welkom bovenaan (keuze Yannick, 22-12), daarna
// programma, uitslagen en stand, en pas dan de clubblokken (totaallijst punt 9, 25-12)
const STANDAARD={home:{o:['nieuws','toto','welkom','wedstrijden','stand','club','top3'],w:[]}};
const lees=s=>{const o=alles()[s]||STANDAARD[s]||{};return {o:lijstVan(o.o),w:lijstVan(o.w)};};
function bewaar(s,v){const o=alles();if(!v.o.length&&!v.w.length)delete o[s];else o[s]={o:v.o,w:v.w};VVW.put(SL,Object.keys(o).length?o:null);}

// één blok (leeg blijft leeg, dan staat het ook niet in de lijst)
function blok(s,id,naam,html){
 if(!html)return '';
 return '<div class="vv-blok" data-scherm="'+esc(s)+'" data-blok="'+esc(id)+'" data-naam="'+esc(naam)+'">'+html+'</div>';
}
function knop(s){
 return '<div class="vv-ind-rij noprint"><button type="button" class="vv-ind-knop" data-ind="'+esc(s)+'" aria-haspopup="dialog">'
  +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>Indelen</button></div>';
}

// volgorde: opgeslagen volgorde eerst; een nieuw blok blijft op zijn standaardplek (na het blok dat er standaard voor stond)
function volgorde(B,c){
 const id=b=>b.dataset.blok,eerst=c.o.map(x=>B.find(b=>id(b)===x)).filter(Boolean),res=eerst.slice();
 B.forEach((b,i)=>{if(res.includes(b))return;let p=-1;for(let j=i-1;j>=0;j--){const k=res.indexOf(B[j]);if(k>=0){p=k;break;}}res.splice(p+1,0,b);});
 return res;
}
function toepas(root,alleenS){
 root=root||document;
 const per={};root.querySelectorAll('.vv-blok').forEach(b=>{const s=b.dataset.scherm;if(alleenS&&s!==alleenS)return;(per[s]=per[s]||[]).push(b);});
 Object.keys(per).forEach(s=>{
  const B=per[s],c=lees(s),res=volgorde(B,c);
  if(res.some((b,i)=>b!==B[i])){
   const m=B.map(b=>{const k=document.createComment('');b.parentNode.insertBefore(k,b);return k;});
   res.forEach((b,i)=>m[i].parentNode.insertBefore(b,m[i]));m.forEach(k=>k.remove());
  }
  B.forEach(b=>b.classList.toggle('vv-weg',c.w.includes(b.dataset.blok)));
 });
}

// ---- venster ----
let nu='';
function huidig(s){return [...document.querySelectorAll('.vv-blok[data-scherm="'+s+'"]')];}
function teken(foc){
 const d=document.getElementById('vvwIndDlg');if(!d)return;
 const B=huidig(nu),c=lees(nu);
 d.querySelector('ul').innerHTML=B.map((b,i)=>{const id=b.dataset.blok,aan=!c.w.includes(id);
  return '<li data-id="'+esc(id)+'"><label><input type="checkbox" data-k="'+esc(id)+'"'+(aan?' checked':'')+'><span>'+esc(b.dataset.naam)+'</span></label>'
   +'<button type="button" data-d="-1" aria-label="'+esc(b.dataset.naam)+' omhoog"'+(i?'':' disabled')+'>&#9650;</button>'
   +'<button type="button" data-d="1" aria-label="'+esc(b.dataset.naam)+' omlaag"'+(i<B.length-1?'':' disabled')+'>&#9660;</button></li>';}).join('')
  ||'<li class="vv-leeg">Er is op dit moment niets om in te delen.</li>';
 if(foc){const l=d.querySelector('li[data-id="'+(window.CSS&&CSS.escape?CSS.escape(foc[0]):foc[0])+'"]');
  const b=l&&(l.querySelector('[data-d="'+foc[1]+'"]:not(:disabled)')||l.querySelector('[data-d]:not(:disabled)'));if(b)b.focus();}
}
function open(s){
 nu=s;
 let d=document.getElementById('vvwIndDlg');
 if(!d){d=document.createElement('dialog');d.id='vvwIndDlg';d.className='noprint';d.setAttribute('aria-label','Indelen');document.body.appendChild(d);
  d.addEventListener('click',e=>{
   if(e.target===d){d.close();return;}
   const t=e.target.closest('button');if(!t)return;
   if(t.dataset.x!=null){d.close();return;}
   if(t.dataset.reset!=null){bewaar(nu,{o:[],w:[]});herstel();teken();return;}
   const li=t.closest('li');if(!li||t.dataset.d==null)return;
   const B=huidig(nu).map(b=>b.dataset.blok),id=li.dataset.id,i=B.indexOf(id),j=i+ +t.dataset.d;
   if(i<0||j<0||j>=B.length)return;
   B.splice(j,0,B.splice(i,1)[0]);
   const c=lees(nu);bewaar(nu,{o:B.concat(c.o.filter(x=>!B.includes(x))),w:c.w});
   toepas(document,nu);teken([id,t.dataset.d]);});
  d.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;
   const c=lees(nu),w=c.w.filter(x=>x!==k);if(!e.target.checked)w.push(k);
   const B=huidig(nu).map(b=>b.dataset.blok);
   bewaar(nu,{o:c.o.length?c.o:B,w});toepas(document,nu);});
 }
 d.innerHTML='<div class="vv-ind"><h2>Indelen: '+esc(NAMEN[s]||'dit scherm')+'</h2>'
  +'<p class="note">Zet een blok uit om het te verbergen, of schuif het met de pijltjes omhoog of omlaag. Dit geldt alleen op dit toestel.'+(s==='home'?' Wacht op jou blijft altijd bovenaan staan.':'')+'</p><ul></ul>'
  +'<div class="vv-ind-act"><button type="button" class="vv-ind-reset" data-reset>Standaard terugzetten</button><button type="button" class="vv-ind-klaar" data-x>Klaar</button></div></div>';
 teken();
 try{d.showModal();}catch(e){d.setAttribute('open','');}
}
// standaardvolgorde terug: de blokken staan in de DOM nog in de laatst getekende volgorde, dus het scherm laten tekenen
function herstel(){
 if(nu==='home'&&window.vvwHomeTeken)try{window.vvwHomeTeken();}catch(e){}
 else if(window.vvwMijnTeken)try{window.vvwMijnTeken();}catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ind]');if(b)open(b.dataset.ind);});

VVW.indeling={blok,knop,toepas,open};
})();
