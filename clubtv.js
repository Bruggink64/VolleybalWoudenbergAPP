// clubtv.js – clubscherm voor de tv in de kantine (december 2026). Openen: Meer > Clubscherm voor de tv, of de link #clubscherm.
// Wisselt vanzelf tussen: wedstrijden van vandaag (of de eerstvolgende), uitslagen, standen en wedstrijdposters.
// - Het scherm hangt in het openbaar: alleen teams, tijden en standen (openbare Nevobo-gegevens). NOOIT namen van spelers,
//   dus geen Club-Toto, Net-duik, MVP of opstellingen hier. Inloggen is niet nodig.
// - Alles komt uit home.js (window.HM) en poster.js (window.vvwPoster). Home blijft er onzichtbaar onder open staan: daardoor
//   blijven de uitslagen (5 minuten) en de live standen (10 seconden) vanzelf bijgewerkt.
// - Maten: --u is 1% van de hoogte van een 16:9-scherm (108 u hoog, 192 u breed), zodat het op elke tv hetzelfde oogt.
//   Staand scherm (of telefoon): 108 u breed, met één stand en één poster tegelijk.
// - Laadt pas als het nodig is (index.html, data-lazy "tv"); de opmaak staat daarom hier en niet in app.css.
(function(){
'use strict';
const H=window.HM;if(!H)return;
const esc=VVW.esc;
const DUUR={lijst:15,stand:17,poster:13};          // seconden per scherm
const PER=8;                                        // wedstrijden per scherm
const NAAM={dag:'Wedstrijden',uit:'Uitslagen',stand:'Standen',poster:'Posters'};
const CSS=`
#clubtv{--u:min(100vw/192,100vh/108);--grond:#0a0a0a;--inkt:#fff;--vlak:#ffd100;--opvlak:#0a0a0a;--stil:#b9b9b4;--lijn:rgba(255,255,255,.22);
 position:fixed;inset:0;z-index:9999;overflow:hidden;background:#0a0a0a;color:var(--inkt);font:600 calc(var(--u)*3) Inter,system-ui,sans-serif;outline:0}
#clubtv.stilstaan{cursor:none}
#clubtv .ct-s{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--grond);color:var(--inkt);padding:calc(var(--u)*5) calc(var(--u)*6) calc(var(--u)*10)}
#clubtv .ct-geel{--grond:#ffd100;--inkt:#0a0a0a;--vlak:#0a0a0a;--opvlak:#ffd100;--stil:#3d3300;--lijn:rgba(0,0,0,.28)}
#clubtv .ct-wit{--grond:#fff;--inkt:#0a0a0a;--vlak:#ffd100;--opvlak:#0a0a0a;--stil:#55554f;--lijn:rgba(0,0,0,.16)}
#clubtv .ct-in{animation:ctveeg .7s cubic-bezier(.6,0,.2,1) both}
@keyframes ctveeg{from{clip-path:polygon(0 0,0 0,-25% 100%,-25% 100%)}to{clip-path:polygon(0 0,125% 0,100% 100%,0 100%)}}
#clubtv h2{margin:0;font:italic 900 calc(var(--u)*14)/.9 "Barlow Condensed",Poppins,sans-serif;letter-spacing:-.01em;color:inherit;text-transform:none}
#clubtv .ct-k{flex:none;height:calc(var(--u)*17);padding-right:calc(var(--u)*60);margin-bottom:calc(var(--u)*3)}
#clubtv .ct-k p{margin:calc(var(--u)*.8) 0 0;font-size:calc(var(--u)*3);color:var(--stil)}
#clubtv .ct-hoek{position:absolute;top:0;right:0;z-index:3;height:calc(var(--u)*19);min-width:calc(var(--u)*58);padding:0 calc(var(--u)*6) 0 calc(var(--u)*12);display:flex;align-items:center;justify-content:flex-end;gap:calc(var(--u)*3);background:#0a0a0a;color:#ffd100;clip-path:polygon(calc(var(--u)*7) 0,100% 0,100% 100%,0 100%)}
#clubtv .ct-hoek img{height:calc(var(--u)*12);width:auto}
#clubtv .ct-hoek b{display:block;font:italic 900 calc(var(--u)*10)/.9 "Barlow Condensed",Poppins,sans-serif;font-variant-numeric:tabular-nums;text-align:right}
#clubtv .ct-hoek small{display:block;font-size:calc(var(--u)*2.3);color:#fff;text-align:right;white-space:nowrap}
#clubtv .ct-l{list-style:none;margin:0;padding:0;flex:1;min-height:0;display:flex;flex-direction:column}
#clubtv .ct-l li{flex:0 1 calc(var(--u)*10.5);min-height:0;display:grid;grid-template-columns:calc(var(--u)*22) minmax(0,1fr) auto calc(var(--u)*25);align-items:center;gap:calc(var(--u)*3);border-top:calc(var(--u)*.25) solid var(--lijn)}
#clubtv .ct-l li:first-child{border-top:0}
#clubtv .ct-t{font:800 calc(var(--u)*6)/1 "Barlow Condensed",Poppins,sans-serif;font-variant-numeric:tabular-nums}
#clubtv .ct-t small{display:block;font:600 calc(var(--u)*2.5)/1.2 Inter,system-ui,sans-serif;color:var(--stil)}
#clubtv .ct-td{font-size:calc(var(--u)*4.6)}#clubtv .ct-td small{font-size:calc(var(--u)*2.2)}
#clubtv .ct-m{font:700 calc(var(--u)*5.4)/1.1 "Barlow Condensed",Poppins,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#clubtv .ct-m b{font-weight:800}
#clubtv .ct-m span{color:var(--stil)}
#clubtv .ct-m small{display:block;font:600 calc(var(--u)*2.4)/1.3 Inter,system-ui,sans-serif;color:var(--stil);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}
#clubtv .ct-w{font-size:calc(var(--u)*2.8);color:var(--stil);white-space:nowrap}
#clubtv .ct-r{justify-self:end;font:800 calc(var(--u)*6)/1 "Barlow Condensed",Poppins,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
#clubtv .ct-r span{display:inline-block;min-width:calc(var(--u)*15);text-align:center;padding:calc(var(--u)*.8) calc(var(--u)*1.6);box-shadow:inset 0 0 0 calc(var(--u)*.3) var(--lijn)}
#clubtv .ct-r .win,#clubtv .ct-r .live{background:var(--vlak);color:var(--opvlak);box-shadow:none}
#clubtv .ct-r small{font:700 calc(var(--u)*2.6) Inter,system-ui,sans-serif;margin-right:calc(var(--u)*1.4);color:inherit}
#clubtv .ct-tw{flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(var(--u)*8)}
#clubtv .ct-tw.een{grid-template-columns:minmax(0,calc(var(--u)*120))}
#clubtv .ct-st{min-width:0;min-height:0;display:flex;flex-direction:column}
#clubtv .ct-st h3{flex:none;margin:0 0 calc(var(--u)*1.5);font:800 calc(var(--u)*5)/1.1 "Barlow Condensed",Poppins,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#clubtv .ct-rij{flex:0 1 calc(var(--u)*6.4);min-height:0;display:grid;grid-template-columns:calc(var(--u)*6) minmax(0,1fr) calc(var(--u)*7) calc(var(--u)*9) calc(var(--u)*11);align-items:center;padding:0 calc(var(--u)*1.5);font:700 calc(var(--u)*3.7)/1 "Barlow Condensed",Poppins,sans-serif;font-variant-numeric:tabular-nums;border-top:calc(var(--u)*.2) solid var(--lijn)}
#clubtv .ct-rij>*{text-align:right;margin:0}#clubtv .ct-rij>:nth-child(-n+2){text-align:left}
#clubtv .ct-rij>:nth-child(2){white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}
#clubtv .ct-rij.kop{flex-basis:calc(var(--u)*4.4);border:0;font:600 calc(var(--u)*2.2) Inter,system-ui,sans-serif;color:var(--stil)}
#clubtv .ct-rij.ons{background:var(--vlak);color:var(--opvlak);font-weight:800}
#clubtv .ct-rij i{font-style:normal;font-size:.8em}
#clubtv .ct-leg{flex:none;margin:calc(var(--u)*1.2) 0 0;font-size:calc(var(--u)*2.1);color:var(--stil)}
#clubtv .ct-p{padding:0;flex-direction:row;align-items:stretch}
#clubtv .ct-p h2{position:absolute;left:calc(var(--u)*5);top:calc(var(--u)*24);width:calc(var(--u)*36);font-size:calc(var(--u)*13)}
#clubtv .ct-pp{position:absolute;left:calc(var(--u)*46);top:calc(var(--u)*24);bottom:calc(var(--u)*9);right:calc(var(--u)*5);display:flex;gap:calc(var(--u)*4);justify-content:flex-end}
#clubtv .ct-pp canvas{display:block;height:100%;width:auto;min-width:0}
#clubtv .ct-leeg{margin:auto 0;font:800 calc(var(--u)*7)/1.15 "Barlow Condensed",Poppins,sans-serif;max-width:calc(var(--u)*130)}
#clubtv .ct-v{position:absolute;left:0;right:0;bottom:0;z-index:3;height:calc(var(--u)*7);display:flex;align-items:center;gap:calc(var(--u)*5);padding:0 calc(var(--u)*6);background:#0a0a0a;color:#b9b9b4;font-size:calc(var(--u)*2.3)}
#clubtv .ct-v ol{list-style:none;display:flex;gap:calc(var(--u)*5);margin:0;padding:0;height:100%}
#clubtv .ct-v li{position:relative;display:flex;align-items:center}
#clubtv .ct-v li.nu{color:#ffd100}
#clubtv .ct-v li i{position:absolute;left:0;right:0;top:0;height:calc(var(--u)*.6);background:#ffd100;transform-origin:left;animation:ctloop linear both}
#clubtv.pauze .ct-v li i{animation-play-state:paused}
@keyframes ctloop{from{transform:scaleX(0)}}
#clubtv .ct-v p{margin:0 0 0 auto}
#clubtv .ct-b{position:absolute;left:50%;bottom:calc(var(--u)*9 + 8px);z-index:4;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:max-content;max-width:94vw;padding:10px;background:#0a0a0a;box-shadow:0 0 0 2px #ffd100;transition:opacity .2s}
#clubtv.stilstaan .ct-b:not(:focus-within){opacity:0;pointer-events:none}
#clubtv .ct-b button{min-height:44px;padding:8px 16px;border:0;border-radius:0;background:#2a2a28;color:#fff;font:600 16px Inter,system-ui,sans-serif;cursor:pointer}
#clubtv .ct-b button:hover{background:#44443f}
#clubtv .ct-b button:focus-visible{outline:3px solid #ffd100;outline-offset:2px}
#clubtv .ct-b [data-ct="dicht"]{background:#ffd100;color:#0a0a0a}
@media (orientation:portrait){
 #clubtv{--u:min(100vw/108,100vh/170)}
 #clubtv .ct-k{padding:calc(var(--u)*18) 0 0;height:auto}#clubtv h2{font-size:calc(var(--u)*13)}
 #clubtv .ct-l li{flex-basis:calc(var(--u)*16);grid-template-columns:calc(var(--u)*17) minmax(0,1fr) auto}
 #clubtv .ct-l .ct-w{display:none}#clubtv .ct-m{white-space:normal;font-size:calc(var(--u)*5)}
 #clubtv .ct-tw,#clubtv .ct-tw.een{grid-template-columns:minmax(0,1fr)}
 #clubtv .ct-rij{grid-template-columns:calc(var(--u)*7) minmax(0,1fr) calc(var(--u)*7) calc(var(--u)*10) calc(var(--u)*14);flex-basis:calc(var(--u)*8.5);font-size:calc(var(--u)*4.4)}
 #clubtv .ct-p h2{width:auto}#clubtv .ct-pp{left:calc(var(--u)*6);right:calc(var(--u)*6);top:calc(var(--u)*40);justify-content:center;align-items:flex-start}
 #clubtv .ct-pp canvas{height:auto;max-height:100%;max-width:100%}
 #clubtv .ct-v p{display:none}
}
@media (prefers-reduced-motion:reduce){#clubtv .ct-in{animation:none}#clubtv .ct-v li i{animation:none}}
`;

let el=null,ronde=[],nr=-1,klok=null,tik=null,rust=null,slot=null,pauze=false,terugNaar='',standNr=0,posterNr=0,beurt=0,rondeId=0,gestart=0,laatstV=0;
const $=s=>el.querySelector(s);
const staand=()=>innerHeight>innerWidth;
const ploeg=s=>H.isWb(s)?'Woudenberg '+H.teamVan(s):String(s||'');
const vast=s=>esc(s).replace(/ (\S{1,3}) (\d{1,2})$/,'\u00a0$1\u00a0$2'); // "DS 1" niet over twee regels
const naam=s=>H.isWb(s)?'<b>'+vast(ploeg(s))+'</b>':vast(s);
const duel=w=>naam(w.a)+' <span>–</span> '+naam(w.b);
const clubW=w=>!H.extraTeam(w.team);
const win=w=>H.isWb(w.a)!==H.isWb(w.b)&&(H.isWb(w.a)?w.sa>w.sb:w.sb>w.sa);
const kortDag=t=>new Date(t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');
const stukken=(l,n,max)=>{const k=Math.min(max,Math.ceil(l.length/n)),per=Math.min(n,Math.ceil(l.length/k)),uit=[];for(let i=0;i<k;i++)uit.push(l.slice(i*per,(i+1)*per));return uit;};

// ---------- wat staat er op het scherm ----------
// wedstrijden van vandaag, thuis of uit. Mini's spelen veel korte wedstrijden op een dag: die staan samen op één regel per zaal
// (thuis = null: allebei op één scherm)
function dagRijen(thuis){
 if(thuis===null)return dagRijen(true).concat(dagRijen(false)).sort((a,b)=>a.w.t-b.w.t);
 const nu=Date.now(),alle=H.club.campLijst(H.D,nu,H.LIVE,thuis?H.club.campVeld:null,thuis?null:w=>clubW(w)&&!H.club.inCamp(w));
 const uit=[],mini={};
 alle.forEach(x=>{
  if(!H.mini(x.w.team)){uit.push(x);return;}
  const k=x.w.zaal||'',m=mini[k];
  if(m){if(!m.teams.includes(x.w.team))m.teams.push(x.w.team);if(x.st!=='klaar')m.st=x.st==='straks'&&m.st==='klaar'?'bezig':m.st;return;}
  uit.push(mini[k]={w:x.w,st:x.st==='live'?'bezig':x.st,veld:'',teams:[x.w.team]});
 });
 // de Nevobo zet soms alle wedstrijden van hetzelfde tijdstip op Veld 1: dan klopt het veld niet en laten we het weg
 const vk=x=>x.w.t+'|'+x.veld,tel={};uit.forEach(x=>{tel[vk(x)]=(tel[vk(x)]||0)+1;});
 return uit.map(x=>x.veld&&tel[vk(x)]>1?{...x,veld:''}:x);
}
function dagRij(x,thuis){
 const w=x.w;let r='';
 if(x.st==='live')r='<small>'+(x.set?'set '+x.set[0]+'-'+x.set[1]:'nu live')+'</small><span class="live">'+x.stand[0]+'–'+x.stand[1]+'</span>';
 else if(x.st==='bezig')r='<span class="live">Bezig</span>';
 else if(x.uit)r='<span'+(win({...w,sa:x.uit[0],sb:x.uit[1]})?' class="win"':'')+'>'+x.uit[0]+'–'+x.uit[1]+'</span>';
 else if(x.st==='klaar')r='<span>Klaar</span>';
 return '<li><span class="ct-t">'+esc(H.tijd(new Date(w.t)))+'</span><span class="ct-m">'+(x.teams?'<b>Mini’s</b> '+esc(x.teams.slice().sort().join(', ')):duel(w))+'</span><span class="ct-w">'+esc(thuis?x.veld:thuis===null&&H.club.inCamp(w)?['De Camp',x.veld].filter(Boolean).join(', '):w.plaats||'Uit')+'</span><span class="ct-r">'+r+'</span></li>';
}
const lijst=h=>'<ul class="ct-l">'+h+'</ul>';
const kop=(t,sub)=>'<div class="ct-k"><h2>'+esc(t)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';
function dagSchermen(){
 const uit=[];
 const nT=dagRijen(true).length,nU=dagRijen(false).length;
 (nT&&nU&&nT+nU<=PER?[[null,'Vandaag']]:[[true,'Vandaag in De Camp'],[false,'Vandaag uit']]).forEach(([thuis,titel])=>{
  const n=dagRijen(thuis).length;if(!n)return;
  const k=stukken(Array(n).fill(0),PER,3).length;
  for(let i=0;i<k;i++)uit.push({s:'dag',kleur:'geel',duur:DUUR.lijst,maak:()=>{const d=stukken(dagRijen(thuis),PER,3)[i]||[];return kop(titel)+lijst(d.map(x=>dagRij(x,thuis)).join(''));}});
 });
 if(uit.length)return uit;
 const L=komend();if(!L.length)return [];
 return stukken(L,PER,2).map(d=>({s:'dag',kleur:'geel',duur:DUUR.lijst,maak:()=>kop('Volgende wedstrijden')+lijst(d.map(w=>'<li><span class="ct-t ct-td"><small>'+esc(kortDag(w.t))+'</small>'+esc(H.tijd(new Date(w.t)))+'</span><span class="ct-m">'+duel(w)+'</span><span class="ct-w"></span><span class="ct-w" style="justify-self:end">'+esc(H.isThuis(w)?'De Camp':w.plaats||'')+'</span></li>').join(''))}));
}
// per team alleen de eerstvolgende: een jeugdtoernooi met veel korte wedstrijden zou anders het hele scherm vullen
const komend=()=>{const T={};return H.D.p.filter(w=>clubW(w)&&!H.mini(w.team)&&w.t>Date.now()).sort((a,b)=>a.t-b.t).filter(w=>!T[w.team]&&(T[w.team]=1));};
const gespeeld=()=>H.D.u.filter(w=>clubW(w)&&!H.mini(w.team)).sort((a,b)=>b.t-a.t);
function uitslagSchermen(){
 const alle=gespeeld(),week=alle.filter(w=>Date.now()-w.t<7*864e5),L=week.length?week:alle.slice(0,PER);if(!L.length)return [];
 return stukken(L,PER,2).map(d=>({s:'uit',kleur:'zwart',duur:DUUR.lijst,maak:()=>kop(week.length?'Uitslagen':'Laatste uitslagen')+lijst(d.map(w=>
  '<li><span class="ct-t" style="font-size:calc(var(--u)*4)">'+esc(kortDag(w.t))+'</span><span class="ct-m">'+duel(w)+(w.sets?'<small>'+esc(w.sets)+'</small>':'')+'</span><span class="ct-w"></span><span class="ct-r"><span'+(win(w)?' class="win"':'')+'>'+(+w.sa)+'–'+(+w.sb)+'</span></span></li>').join(''))}));
}
// elke ronde de volgende poules, zodat alle teams aan de beurt komen
function standSchermen(){
 const T=H.S&&H.S.tabel;if(!T)return [];
 const P=[];H.teams().forEach(t=>{const x=T[t];if(x&&x.rij.length&&!H.extraTeam(t)&&!H.mini(t)&&!P.some(y=>y.poule===x.poule))P.push({...x,team:t});});
 if(!P.length)return [];
 const per=staand()?1:2,uit=[],aantal=Math.min(2,Math.ceil(P.length/per));
 for(let i=0;i<aantal;i++){const d=[];for(let j=0;j<per&&i*per+j<P.length;j++)d.push(P[standNr++%P.length]);
  uit.push({s:'stand',kleur:'wit',duur:DUUR.stand,maak:()=>kop('Standen')+'<div class="ct-tw'+(d.length<2?' een':'')+'">'+d.map(tabel).join('')+'</div>'});}
 return uit;
}
function tabel(x){
 const gezien=[],tk=s=>{const z=H.STATUS[s];if(!z||s==='bm')return '';if(!gezien.includes(s))gezien.push(s);return ' <i>'+z[1]+'</i>';};
 const rijen=x.rij.map(r=>'<div class="ct-rij'+(H.isWb(r[1]||'')?' ons':'')+'"><span>'+esc(r[0]||'')+'</span><span>'+esc(ploeg(r[1]))+tk(r[8])+'</span><span>'+esc(r[2]??'')+'</span><span>'+esc(r[3]??'')+'</span><span>'+esc((r[4]??'')+'–'+(r[5]??''))+'</span></div>').join('');
 return '<section class="ct-st"><h3>'+esc(x.naam||x.team)+'</h3><div class="ct-rij kop"><span></span><span>Team</span><span>Gesp.</span><span>Punten</span><span>Sets</span></div>'+rijen
  +(gezien.length?'<p class="ct-leg">'+gezien.map(s=>H.STATUS[s][1]+' '+esc(H.STATUS[s][0].replace(' (PD)',''))).join(' &nbsp; ')+'</p>':'')+'</section>';
}
// om en om: komende wedstrijden en gewonnen wedstrijden van de afgelopen week. Zonder speler van de wedstrijd (geen namen)
async function posterScherm(){
 const P=window.vvwPoster;if(!P)return null;
 const K=komend().slice(0,6),W=gespeeld().filter(w=>Date.now()-w.t<7*864e5&&win(w)).slice(0,6);
 const gewonnen=W.length&&(beurt%2===1||!K.length),L=gewonnen?W:K;if(!L.length)return null;
 const n=Math.min(L.length,staand()?1:2),cv=[],pl=(w,s)=>{const p=H.plek(w.team,s);return p?'#'+p[0]+' van '+p[1]:'';};
 for(let i=0;i<n;i++){const w=L[posterNr++%L.length];
  const c=await P.maakWedstrijdCanvas({w,soort:gewonnen?'uitslag':undefined,plekA:pl(w,w.a),plekB:pl(w,w.b)});
  c.setAttribute('role','img');c.setAttribute('aria-label','Poster '+ploeg(w.a)+' – '+ploeg(w.b));cv.push(c);}
 return {s:'poster',kleur:'zwart',duur:DUUR.poster,cv,maak:()=>'<h2>'+(gewonnen?'Gewonnen!':'Kom kijken!')+'</h2><div class="ct-pp"></div>'};
}
async function maakRonde(){
 if(!H.D)return [{s:'dag',kleur:'geel',duur:5,maak:()=>kop('VV Woudenberg')+'<p class="ct-leeg">'+(Date.now()-gestart<15e3?'Wedstrijden laden…':'Geen verbinding met internet. Het scherm probeert het vanzelf opnieuw.')+'</p>'}];
 const probeer=async f=>{try{return await f();}catch(e){if(window.console)console.warn('clubscherm',e);return null;}};
 const dag=await probeer(dagSchermen)||[],uit=await probeer(uitslagSchermen)||[],st=await probeer(standSchermen)||[],po=await probeer(posterScherm);
 beurt++;
 const R=[...dag,...uit,...st,...(po?[po]:[])];
 return R.length?R:[{s:'dag',kleur:'geel',duur:30,maak:()=>kop('VV Woudenberg')+'<p class="ct-leeg">Er staan nu geen wedstrijden gepland. Zodra het programma bekend is, zie je het hier.</p>'}];
}

// ---------- wisselen ----------
function pasTekst(d){ // lange teamnamen iets kleiner in plaats van afgekapt
 d.querySelectorAll('.ct-m,.ct-rij>:nth-child(2)').forEach(m=>{if(getComputedStyle(m).whiteSpace!=='nowrap')return;
  let f=parseFloat(getComputedStyle(m).fontSize);const min=f*.6;while(m.scrollWidth>m.clientWidth+1&&f>min){f*=.95;m.style.fontSize=f+'px';}});
}
function toon(){
 const x=ronde[nr];if(!x||!el)return;
 const oud=[...el.querySelectorAll('.ct-s')],d=document.createElement('div');
 d.className='ct-s ct-'+x.kleur+(x.s==='poster'?' ct-p':'')+(oud.length?' ct-in':'');
 try{x.html=x.maak();}catch(e){x.html=kop('VV Woudenberg');}
 d.innerHTML=x.html;if(x.cv)x.cv.forEach(c=>d.querySelector('.ct-pp').appendChild(c));
 const hoek=$('.ct-hoek');el.insertBefore(d,hoek);pasTekst(d);
 setTimeout(()=>oud.forEach(o=>o.remove()),750);
 // onderbalk: de onderdelen van deze ronde, met een streep die volloopt
 const O=[];ronde.forEach((y,i)=>{const l=O[O.length-1];if(l&&l.s===y.s)l.tot=i;else O.push({s:y.s,van:i,tot:i});});
 $('.ct-v ol').innerHTML=O.map(o=>{const nu=nr>=o.van&&nr<=o.tot;return '<li'+(nu?' class="nu"':'')+'>'+NAAM[o.s]+(o.tot>o.van&&nu?' '+(nr-o.van+1)+'/'+(o.tot-o.van+1):'')+(nu?'<i style="animation-duration:'+x.duur+'s"></i>':'')+'</li>';}).join('');
 plan();
}
function plan(){clearTimeout(klok);if(!pauze&&el)klok=setTimeout(()=>stap(1),ronde[nr].duur*1000);}
async function stap(n){
 if(!el)return;clearTimeout(klok);const id=++rondeId;
 if(nr+n<0||(n<0&&nr<=0)){nr=0;toon();return;}
 if(nr+n<ronde.length){nr+=n;toon();return;}
 if(vernieuw())return;
 const R=await maakRonde();if(!el||id!==rondeId)return;ronde=R;nr=0;toon();
}
// nieuwe versie van de app, of elke nacht: opnieuw laden. Alleen als het scherm via #clubscherm vanzelf weer start, niet in
// volledig scherm (dat mag een pagina niet zelf opnieuw aanzetten) en hooguit één keer per uur
function vernieuw(){
 if(location.hash!=='#clubscherm'||document.fullscreenElement||!navigator.onLine)return false;
 const uur=new Date().getHours(),oud=Date.now()-gestart;
 if(oud<36e5||!(document.getElementById('vvwNieuw')||(uur===5&&oud>3*36e5)))return false;
 location.reload();return true;
}
function elkeTel(){
 if(!el)return;const d=new Date();
 $('.ct-hoek b').textContent=H.tijd(d);$('.ct-hoek small').textContent=H.dag(d);
 // live standen en uitslagen van vandaag bijwerken terwijl het scherm staat
 const x=ronde[nr],s=[...el.querySelectorAll('.ct-s')].pop();
 if(x&&x.s==='dag'&&s){let h=x.html;try{h=x.maak();}catch(e){}if(h!==x.html){x.html=h;s.innerHTML=h;pasTekst(s);}}
 // stand elk half uur; zonder gegevens (tv sneller aan dan het internet) elke halve minuut opnieuw proberen
 const S=H.S,nood=!H.D;
 if(Date.now()-laatstV>(nood?30e3:30*6e4)&&(nood||!S||Date.now()-(S.bij||0)>30*6e4)){laatstV=Date.now();H.ververs();}
 const bij=H.D&&H.D.bij;$('.ct-v p').textContent=bij&&Date.now()-bij>20*6e4?'Bijgewerkt '+kortDag(bij)+' '+H.tijd(new Date(bij)):'volleybalwoudenberg.nl';
}

// ---------- bediening ----------
function wakker(){if(!el)return;el.classList.remove('stilstaan');clearTimeout(rust);rust=setTimeout(()=>el&&el.classList.add('stilstaan'),4000);}
function zetPauze(){pauze=!pauze;el.classList.toggle('pauze',pauze);$('[data-ct="pauze"]').textContent=pauze?'Verder':'Pauze';plan();}
const groot=()=>{try{const f=document.documentElement;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(f.requestFullscreen)f.requestFullscreen().catch(()=>{});}catch(e){}};
function toets(e){
 if(!el||e.ctrlKey||e.metaKey||e.altKey)return;wakker();const k=e.key,knop=e.target.closest&&e.target.closest('.ct-b button');
 if(k==='Escape')dicht();
 else if(k==='ArrowRight'||k==='PageDown')stap(1);
 else if(k==='ArrowLeft'||k==='PageUp')stap(-1);
 else if(k===' '&&!knop)zetPauze();
 else if(k==='f'||k==='F')groot();
 else if(k==='Tab'){const B=[...el.querySelectorAll('.ct-b button')],i=B.indexOf(document.activeElement);B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus();}
 else return;
 e.preventDefault();e.stopPropagation();
}
async function wakkerHouden(){try{if(el&&!document.hidden&&navigator.wakeLock){slot=await navigator.wakeLock.request('screen');if(!el)slot.release();}}catch(e){}}
function open(volledig){
 if(el)return;
 if(!document.getElementById('ctCss')){const s=document.createElement('style');s.id='ctCss';s.textContent=CSS;document.head.appendChild(s);
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,900&display=swap';document.head.appendChild(l);}
 const v=['meer','home'].find(k=>{const x=document.getElementById('v_'+k);return x&&x.style.display!=='none';});terugNaar=v||'home';
 setView('home'); // Home moet open staan: alleen dan ververst home.js de uitslagen en de live standen
 history.replaceState(history.state,'',location.pathname+location.search+'#clubscherm');
 el=document.createElement('div');el.id='clubtv';el.className='noprint';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Clubscherm voor de tv');
 const logo=document.querySelector('header img.logo');
 el.innerHTML='<div class="ct-hoek">'+(logo?'<img alt="" src="'+esc(logo.src)+'">':'')+'<div><b></b><small></small></div></div>'
  +'<div class="ct-v"><ol></ol><p></p></div>'
  +'<div class="ct-b"><button type="button" data-ct="vorige">Vorige</button><button type="button" data-ct="pauze">Pauze</button><button type="button" data-ct="volgende">Volgende</button><button type="button" data-ct="groot">Volledig scherm</button><button type="button" data-ct="dicht">Sluiten</button></div>';
 document.body.appendChild(el);document.body.style.overflow='hidden';
 el.addEventListener('click',e=>{const b=e.target.closest('[data-ct]');wakker();if(!b)return;const a=b.dataset.ct;
  if(a==='dicht')dicht();else if(a==='groot')groot();else if(a==='pauze')zetPauze();else stap(a==='vorige'?-1:1);});
 ['pointermove','pointerdown'].forEach(n=>el.addEventListener(n,wakker));
 document.addEventListener('keydown',toets,true);document.addEventListener('visibilitychange',wakkerHouden);window.addEventListener('popstate',vanTerug);
 pauze=false;ronde=[];nr=-1;gestart=Date.now();laatstV=Date.now();
 if(volledig&&!document.fullscreenElement)groot();
 el.focus();wakker();wakkerHouden();elkeTel();tik=setInterval(elkeTel,2000);stap(1);
}
function dicht(viaTerug){
 if(!el)return;clearTimeout(klok);clearTimeout(rust);clearInterval(tik);rondeId++;
 document.removeEventListener('keydown',toets,true);document.removeEventListener('visibilitychange',wakkerHouden);window.removeEventListener('popstate',vanTerug);
 try{if(slot)slot.release();}catch(e){}slot=null;
 if(document.fullscreenElement)groot();
 el.remove();el=null;document.body.style.overflow='';
 if(location.hash==='#clubscherm')history.replaceState(history.state,'',location.pathname+location.search);
 if(!viaTerug&&terugNaar!=='home')setView(terugNaar);
}
const vanTerug=()=>dicht(true);
window.vvwClubscherm={open,dicht:()=>dicht(false)};
})();
