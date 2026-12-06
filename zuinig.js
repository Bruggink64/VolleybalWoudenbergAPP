// Animaties alleen laten lopen als ze in beeld zijn (december 2026, versie 1.6.1).
// Waarom: bij Mini's staan ruim 100 oefeningtekeningen met samen bijna 1.000 SVG-animaties (<animate> enz.).
// Die liepen allemaal tegelijk door, ook ver buiten beeld, waardoor de telefoon elk beeld alles opnieuw rekende
// en scrollen hapert. Nu staat een tekening stil zodra hij buiten beeld is en loopt hij verder als hij terugkomt.
// - Wat de app zelf pauzeert (pauzeknop, stap-voor-stap, stilstaande plaatjes, 3D-venster) blijft gepauzeerd:
//   we onthouden per tekening of de app hem stilzette (_appP) en zetten hem alleen weer aan als dat niet zo is.
// - 3D: de tekening is dan onzichtbaar (visibility:hidden) maar telt nog als "in beeld", dus 3D loopt gewoon door.
// - We schrijven geen attributen of stijlen (geen lus met andere observers) en volgen alleen nieuwe elementen.
// Laadt vroeg (na util.js), zodat de app-code al de bijgehouden pauze-functies gebruikt.
(function(){
'use strict';
if(!window.SVGSVGElement||!('IntersectionObserver' in window))return;
const P=SVGSVGElement.prototype,pz=P.pauseAnimations,ga=P.unpauseAnimations;
if(!pz||!ga||P._vvwZuinig)return;
P._vvwZuinig=1;
P.pauseAnimations=function(){this._appP=true;return pz.call(this);};
P.unpauseAnimations=function(){this._appP=false;if(this._uit)return;return ga.call(this);};
const io=new IntersectionObserver(es=>{for(const e of es){const s=e.target;
 if(e.isIntersecting){if(s._uit){s._uit=false;if(!s._appP)try{ga.call(s);}catch(x){}}}
 else if(!s._uit){s._uit=true;try{pz.call(s);}catch(x){}}}},{rootMargin:'200px 0px'});
const ANIM='animate,animateMotion,animateTransform,set';
const volg=new WeakSet();
function bekijk(s){if(volg.has(s)||s.ownerSVGElement||!s.querySelector(ANIM))return;volg.add(s);io.observe(s);}
function zoek(n){if(n.nodeType!==1)return;
 if(n instanceof SVGElement&&n.localName!=='svg'){let o=n.ownerSVGElement;while(o&&o.ownerSVGElement)o=o.ownerSVGElement;if(o)bekijk(o);return;}
 if(n.localName==='svg')bekijk(n);else if(n.getElementsByTagName){const L=n.getElementsByTagName('svg');for(let i=0;i<L.length;i++)bekijk(L[i]);}}
let lijst=[],t=0;
function verwerk(){t=0;const L=lijst;lijst=[];for(const n of L)if(n.isConnected)zoek(n);}
function start(){
 zoek(document.body);
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)lijst.push(n);
  if(lijst.length&&!t)t=setTimeout(verwerk,60);}).observe(document.body,{childList:true,subtree:true});
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
