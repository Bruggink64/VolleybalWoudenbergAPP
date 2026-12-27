// duelstand.js – wie is er aan zet in een Net-duik-duel, en wat gebeurde er in het laatste potje? Gedeeld door de app (duel.js) en de
// meldingentaak (tools/push-beheer.mjs); de regels (tools/firestore.rules, duelZet) rekenen hetzelfde. Getest met tools/test-dagvraag.mjs.
// s = alle scores op volgorde van spelen: a, b, b, a, a, b, b, a ... Wie een potje afmaakt, opent het volgende. Eerst bij drie wint.
(function(g){
'use strict';
const WINST=3,LIMIET=48*36e5;
const wie=n=>n%4===0||n%4===3?'a':'b';
function stand(d,nu){
 const n=d.s.length,klaar=d.pa>=WINST||d.pb>=WINST,zet=klaar?'':wie(n),telaat=!klaar&&nu>d.t+LIMIET;
 return {n,klaar,wint:d.pa>=WINST?'a':d.pb>=WINST?'b':'',zet,telaat,open:n===1&&!telaat,verlopen:n===1&&telaat,
  beat:n%2===1&&!klaar?d.s[n-1]:null, // score die verslagen moet worden
  tot:d.t+LIMIET};
}
// nieuwe score erbij: {s, pa, pb}
function erbij(d,x){const n=d.s.length,w=wie(n),y=d.s[n-1],o={s:d.s.concat(x),pa:d.pa,pb:d.pb};
 if(n%2===1&&x!==y){const win=x>y?w:w==='a'?'b':'a';o['p'+win]++;}return o;}
g.vvwDuelstand={stand,erbij,wie,WINST,LIMIET};
})(typeof window==='undefined'?globalThis:window);
