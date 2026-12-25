// Welke schermen worden gebruikt? (december 2026). Alleen aantallen, geen namen, accounts, teams of toestellen.
// - Een scherm telt als je er minstens een paar seconden bent, hooguit één keer per dag per toestel (vvw.gebruik op dit apparaat).
// - Firestore: gebruik/<jaar>w<week>_<scherm> {gast, speler, ouder, trainer}; bij Mijn ook het onderdeel (mijn-rw). Zie tools/firestore.rules.
// - Versturen gaat gebundeld via anoniem.js (hooguit 8 schermen per keer, minstens een minuut ertussen). Geen internet: later opnieuw.
// - Alleen op de echte site. Beheer > Gebruik (vvwGebruik.html) toont de laatste 4 weken; de beheerder ruimt op wat ouder is dan een jaar.
(function(){
'use strict';
const AAN=()=>window.__gebruikTest||(location.hostname==='bruggink64.github.io'&&location.origin!=='null'&&window.top===window);
const LSK='vvw.gebruik',PER=8;
const dag=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'});
// ISO-week: 2026-12-25 -> 2026w52
function week(d){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));const j=x.getUTCFullYear();return j+'w'+String(Math.ceil(((x-Date.UTC(j,0,1))/864e5+1)/7)).padStart(2,'0');}
const lees=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(LSK)||'null');}catch(e){}s=s&&typeof s==='object'?s:{};return {d:s.d||'',g:Array.isArray(s.g)?s.g:[],q:Array.isArray(s.q)?s.q:[]};};
const bewaar=s=>{try{localStorage.setItem(LSK,JSON.stringify(s));return true;}catch(e){return false;}};
function scherm(){
 const e=[...document.querySelectorAll('[id^="v_"]')].find(x=>x.style.display!=='none'),n=e?e.id.slice(2):'';if(!/^[a-z]{1,20}$/.test(n))return '';
 if(n!=='mijn')return n;const t=document.querySelector('#v_mijn .mj-sub [aria-pressed=true],#v_mijn .mj-tabs [aria-selected=true]'),k=t&&t.dataset.tab||'';
 return /^[a-z]{1,12}$/.test(k)?'mijn-'+k:'mijn';
}
function rol(){
 let r='';try{r=localStorage.getItem('vvw.rol')||'';}catch(e){}if(r==='trainer'||r==='beheerder')return 'trainer';
 try{const A=(window.vvwSpelers&&vvwSpelers.mijnAanm()||[]).filter(a=>a.status==='ok');if(A.length)return A.some(a=>a.rol!=='ouder')?'speler':'ouder';}catch(e){}
 return 'gast';
}
let vorig='';
function kijk(){
 if(!AAN()||document.hidden)return;const s=scherm();
 if(!s||s!==vorig){vorig=s;return;} // pas bij de tweede keer kijken: dan ben je er al even
 const S=lees(),d=dag();if(S.d!==d){S.d=d;S.g=[];}
 if(S.g.includes(s))return;S.g.push(s);S.q=S.q.concat([[week(d)+'_'+s,rol()]]).slice(-60);
 if(bewaar(S))plan(20000);
}
let klok=0,bezig=false;
function plan(ms){if(!klok&&!bezig)klok=setTimeout(()=>{klok=0;stuur();},ms);}
async function stuur(){
 const q=lees().q.slice(0,PER);if(!q.length||bezig||!window.vvwAnoniem||navigator.onLine===false)return;
 bezig=true;let klaar=true;
 // hetzelfde scherm van twee dagen in één keer zou +2 zijn: dan de tweede later
 const nu=q.filter((x,i)=>q.findIndex(y=>y[0]===x[0])===i);
 try{await vvwAnoniem.stuur('gebruik',nu.map(([id,r])=>({schrijf:root=>({update:{name:root+'/gebruik/'+id,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:r,increment:{integerValue:'1'}}]})})));}
 catch(e){klaar=!!e&&(e.status===400||e.status===403);} // geweigerd: niet blijven proberen
 bezig=false;if(!klaar)return;
 const S=lees();nu.forEach(x=>{const i=S.q.findIndex(y=>y[0]===x[0]&&y[1]===x[1]);if(i>=0)S.q.splice(i,1);});bewaar(S);
 if(S.q.length)plan(65000);
}
setInterval(kijk,3000);
addEventListener('online',()=>{if(AAN())plan(5000);});
if(lees().q.length&&AAN())plan(15000);

// ---------- Beheer > Gebruik ----------
const NAAM={home:'Home',gen:'Mini’s',sen:'Jeugd & Senioren',rot:'5-1 rotaties',def:'Verdediging',aanval:'Aanval',gf:'Goed/fout',leerlijn:'Leerlijn',mijntr:'Mijn trainingen',mijnoef:'Mijn oefeningen',meer:'Meer',privacy:'Privacyverklaring',historie:'Clubhistorie',toto:'Club-Toto',spel:'Net-duik',mijn:'Mijn',
 'mijn-over':'Mijn: Overzicht','mijn-prog':'Mijn: Programma','mijn-stand':'Mijn: Stand','mijn-teg':'Mijn: Tegenstander','mijn-trn':'Mijn: Van de trainer','mijn-rw':'Mijn: Rijden & wassen','mijn-spel':'Mijn: Net-duik','mijn-oefen':'Mijn: Oefenen','mijn-spl':'Mijn: Spelers','mijn-kaar':'Mijn: Kaarten','mijn-doel':'Mijn: Leerdoelen','mijn-opst':'Mijn: Opstelling','mijn-trg':'Mijn: Trainingen van het team'};
const ROL=[['speler','spelers','speler'],['ouder','ouders','ouder'],['trainer','trainers','trainer'],['gast','gasten','gast']];
// docs = [{id, n:{gast,...}}]; geeft de laatste 4 weken opgeteld, met ook de schermen die niemand opende
function tel(docs,nu){
 const W=[0,1,2,3].map(i=>week(new Date((nu||Date.now())-i*7*864e5).toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'}))),M={};Object.keys(NAAM).filter(k=>k!=='mijn').forEach(k=>{M[k]={};});
 docs.forEach(d=>{const [w,s]=d.id.split('_');if(!W.includes(w)||!s)return;M[s]=M[s]||{};ROL.forEach(([r])=>{M[s][r]=(M[s][r]||0)+(+d.n[r]||0);});});
 return Object.keys(M).map(k=>({k,naam:NAAM[k]||k,r:M[k],t:ROL.reduce((n,[r])=>n+(M[k][r]||0),0)})).sort((a,b)=>b.t-a.t||a.naam.localeCompare(b.naam,'nl'));
}
let G=null,gFout='';
async function laad(authed,DB,KEY,klaar){
 gFout='';try{const uit=[];let pt='';do{const j=await authed(DB+'/gebruik'+KEY+'&pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));uit.push(...(j.documents||[]));pt=j.nextPageToken||'';}while(pt);
  G=uit.map(d=>({id:d.name.split('/').pop(),n:Object.fromEntries(Object.entries(d.fields||{}).map(([k,x])=>[k,+x.integerValue||0]))}));
  const grens=week(new Date(Date.now()-365*864e5).toISOString().slice(0,10));
  G.filter(d=>d.id.split('_')[0]<grens).slice(0,50).forEach(d=>authed(DB+'/gebruik/'+encodeURIComponent(d.id)+KEY,{method:'DELETE'}).catch(()=>{}));}
 catch(e){gFout=e&&e.status===403?'Het tellen staat nog niet aan.':'Laden lukte niet. Probeer het opnieuw.';}
 klaar();
}
function html(){
 const esc=VVW.esc,L=G?tel(G):[],top=Math.max(1,...L.map(x=>x.t));
 return '<h1 class="bhh1">Gebruik</h1><p class="sgsub">Hoe vaak een scherm in de laatste 4 weken is geopend. Een toestel telt per scherm hooguit één keer per dag mee. Alleen aantallen, geen namen.</p>'
  +(gFout?'<p class="err" role="alert">'+esc(gFout)+'</p>':!G?'<p class="sgsub">Laden&hellip;</p>':'<ul class="gbr">'+L.map(x=>'<li><span><b>'+esc(x.naam)+'</b><b>'+x.t+'</b></span>'+(x.t?'<i style="width:'+Math.round(100*x.t/top)+'%"></i>':'')+'<small>'+(x.t?ROL.filter(([r])=>x.r[r]).map(([r,n,een])=>x.r[r]+' '+(x.r[r]===1?een:n)).join(' · '):'niet geopend')+'</small></li>').join('')+'</ul>');
}
window.vvwGebruik={html,laad,tel,week,klaar:()=>!!G||!!gFout,vergeet:()=>{G=null;gFout='';}};
})();
