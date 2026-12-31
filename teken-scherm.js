// teken-scherm.js – een scherm bijwerken zonder het weg te gooien (v2.0, fase 3).
// VVW.zet(vak, html) maakt van het vak wat er in html staat, maar laat staan wat gelijk bleef. Zo blijven de cursor, de plek in een lijst,
// een half ingevuld veld en een opengeklapt blok behouden als er nieuwe gegevens binnenkomen.
//  - Wat een ander script in het vak zette (een extra knop, klasse of stijl) blijft ook staan: alleen het verschil met de vorige html telt.
//  - Regels in een lijst die van plek kunnen wisselen: geef ze een id of data-k, dan verhuist de regel in plaats van dat hij opnieuw gemaakt wordt.
//  - data-eigen op een element: de inhoud is van een ander script en wordt na de eerste keer niet meer aangeraakt.
//  - Luister naar klikken op het vak zelf (e.target.closest), niet op losse knoppen: die knoppen blijven bestaan.
// Alles in html moet al veilig zijn (VVW.esc of eigen esc), net als bij innerHTML.
(function(){
'use strict';
const van=new WeakMap(); // knoop -> de attributen uit de html van de vorige keer. Staat een knoop er niet in, dan is hij niet van ons
const DWING=/^(aria-|disabled$|hidden$)/;
const attrs=e=>{const o={};if(e.nodeType===1)for(const a of e.attributes)o[a.name]=a.value;return o;};
const leer=n=>{van.set(n,attrs(n));n.childNodes.forEach(leer);return n;};
const sleutel=o=>o.id?'#'+o.id:o['data-k']?'k'+o['data-k']:'';
const soort=(n,o)=>n.nodeName+'|'+(o.class||'')+'|'+(o['data-a']||o['data-sw']||o['data-v']||o.name||'');
function pas(e,oud,nieuw){
 const bezig=document.activeElement===e;
 for(const k in oud)if(!(k in nieuw)){e.removeAttribute(k);if(k==='checked'&&'checked' in e)e.checked=false;}
 // een klik zet soms alvast iets om (uit, bezig): dat moet altijd terug naar wat de html zegt, ook als die gelijk bleef
 for(const a of [...e.attributes])if(DWING.test(a.name)&&!(a.name in nieuw))e.removeAttribute(a.name);
 for(const k in nieuw)if(oud[k]!==nieuw[k]||DWING.test(k)&&e.getAttribute(k)!==nieuw[k]){e.setAttribute(k,nieuw[k]);if(k==='value'&&'value' in e&&!bezig)e.value=nieuw[k];if(k==='checked'&&'checked' in e)e.checked=true;}
}
function werkBij(e,n){
 const oud=van.get(e),nieuw=attrs(n);van.set(e,nieuw);
 if(e.nodeType!==1){if(e.nodeValue!==n.nodeValue)e.nodeValue=n.nodeValue;return;}
 pas(e,oud,nieuw);
 if('data-eigen' in nieuw)return;
 if(e.nodeName==='TEXTAREA'){const a=e.defaultValue,b=n.defaultValue;if(a!==b){const getypt=e.value!==a;e.defaultValue=b;if(!getypt)e.value=b;}return;}
 kinderen(e,n);
}
function kinderen(e,n){
 const oud=[...e.childNodes].filter(x=>van.has(x)),nieuw=[...n.childNodes],vrij=new Set(oud),met=new Map(),paar=new Array(nieuw.length),zoek=new Map();
 oud.forEach(x=>{const o=van.get(x),k=sleutel(o);if(k){if(!met.has(k))met.set(k,x);}else{const s=soort(x,o);if(!zoek.has(s))zoek.set(s,[]);zoek.get(s).push(x);}});
 // eerst op sleutel of precies dezelfde soort, daarna wat overblijft op naam van het element
 nieuw.forEach((x,i)=>{const o=attrs(x),k=sleutel(o);let m;if(k){m=met.get(k);if(m&&(m.nodeName!==x.nodeName||!vrij.has(m)))m=null;}else m=(zoek.get(soort(x,o))||[]).shift();if(m){paar[i]=m;vrij.delete(m);}});
 nieuw.forEach((x,i)=>{if(paar[i]||sleutel(attrs(x)))return;for(const m of vrij)if(m.nodeName===x.nodeName&&!sleutel(van.get(m))){paar[i]=m;vrij.delete(m);break;}});
 vrij.forEach(x=>x.remove());
 // op volgorde zetten. Wat al goed staat blijft staan, want verplaatsen haalt de cursor weg; waar de cursor staat, verhuist de rest eromheen
 const eigen=()=>[...e.childNodes].filter(x=>van.has(x));let rij=eigen(),p=0;
 const hier=document.activeElement;
 nieuw.forEach((x,i)=>{
  let m=paar[i];if(m)werkBij(m,x);else m=leer(document.importNode(x,true));
  if(rij[p]===m){p++;return;}
  const later=paar.slice(i+1);
  while(rij[p]&&rij[p].contains(hier)===false&&rij.indexOf(m)>p&&m.contains(hier)){const w=rij[p];if(!later.includes(w))break;m.after(w);rij=eigen();}
  if(rij[p]!==m){e.insertBefore(m,rij[p]||null);rij=eigen();}
  p++;});
}
VVW.zet=(e,html)=>{
 if(!e)return e;const t=document.createElement('template');t.innerHTML=html;
 if(!van.has(e)||e.childNodes.length&&![...e.childNodes].some(x=>van.has(x))){van.set(e,{});e.replaceChildren(...[...document.importNode(t.content,true).childNodes].map(leer));}
 else kinderen(e,t.content);
 return e;};
})();
