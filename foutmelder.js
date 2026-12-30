// Automatische foutmelder (december 2026, 1.84): loopt de app bij iemand vast op een fout, dan ziet de beheerder in Beheer > Foutmeldingen
// welke fout, waar in de code, welke versie en welk soort toestel.
// - Geen persoonsgegevens: geen naam, account, team of tekst die iemand intypte. schoon() haalt alles weg wat dat kan zijn.
// - Dezelfde fout telt op (documenten fouten/<id>, id = vingerafdruk van fout + plek + versie) en wordt niet steeds opnieuw bewaard.
// - Zuinig met het gratis tegoed: per toestel dezelfde fout hooguit één keer per dag, en hooguit 5 verschillende per dag.
// - Geen internet of de app sloot meteen: de fout wacht op dit apparaat (vvw.fouten) en gaat mee bij de volgende keer openen.
// Laadt als allereerste script, zodat ook fouten bij het starten gezien worden. Versturen gaat via anoniem.js.
// Zelf melden vanuit een catch: if(window.vvwFout)vvwFout(e);
(function(){
'use strict';
// alleen op de echte site: niet lokaal en niet in de proefversie (afgeschermd iframe). __foutTest: voor tools/controle-pr.js
const AAN=()=>window.__foutTest||(location.hostname==='bruggink64.github.io'&&location.origin!=='null'&&window.top===window);
const LSK='vvw.fouten',MAXDAG=5,MAXRIJ=10,BEWAAR=7*864e5,TUSSEN=11000;
const TOESTEL=['iphone','ipad','android','androidtablet','windows','mac','anders'];
const lees=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(LSK)||'null');}catch(e){}
 s=s&&typeof s==='object'?s:{};return {d:s.d||'',g:Array.isArray(s.g)?s.g:[],q:Array.isArray(s.q)?s.q:[]};};
const bewaar=s=>{try{localStorage.setItem(LSK,JSON.stringify(s));return true;}catch(e){return false;}};

// ---------- de fouttekst zonder persoonsgegevens ----------
// Een naam van een veld in de code (kleine letter, kort) mag blijven staan; al het andere tussen aanhalingstekens kan inhoud zijn.
const VELD=/^[a-z_$][\w$]{0,23}$/;
function schoon(t){
 t=String(t||'').replace(/\s+/g,' ').trim();
 // een JSON-fout laat in Chrome een stuk van de inhoud zien
 if(/JSON/.test(t))return 'Gegevens niet leesbaar (JSON)';
 const houd=[];
 const vast=(voor,x,na)=>{houd.push(voor+x+na);return '\u0001'+(houd.length-1)+'\u0002';};
 t=t.replace(/[\u0001\u0002]/g,'')
  .replace(/\((reading|setting) '([^']*)'\)/g,(m,w,x)=>vast('('+w+' ',VELD.test(x)?x:'…',')'))      // Chrome
  .replace(/\(evaluating '([^']*)'\)/g,(m,x)=>vast('(evaluating ',/^[\w$.()[\]]{1,60}$/.test(x)?x:'…',')')) // Safari: stukje code
  .replace(/property "([^"]*)"/g,(m,x)=>vast('property ',VELD.test(x)?x:'…',''))                          // Firefox
  .replace(/Failed to (execute|construct) '(\w{1,40})'(?: on '(\w{1,40})')?/g,(m,w,a,b)=>vast('Failed to '+w+' ',a+(b?' on '+b:''),''))
  .replace(/"[^"]*"|“[^”]*”|`[^`]*`/g,'…').replace(/'[^']*'/g,'…').replace(/["“”`'].*$/,'…')
  .replace(/\S*@\S*/g,'…').replace(/\S*\/\S*/g,'…')                                                      // e-mail, adressen en paden
  .replace(/[\w-]{25,}/g,'…').replace(/\d{4,}/g,'…');                                                    // account-id's, sleutels, telefoonnummers
 return t.replace(/\u0001(\d+)\u0002/g,(m,i)=>houd[+i]).slice(0,200);
}
// eerste plek in onze eigen code: bestand:regel:kolom. '' = er is een plek, maar niet van ons (extensie, bibliotheek); null = geen plek bekend
function plekVan(stack){
 const L=String(stack||'').match(/(?:https?|blob|[a-z-]+-extension):\/\/[^\s()]+:\d+:\d+/g);if(!L)return null;
 for(const r of L){const m=/^(https?:\/\/[^/]+)\/(?:[^?#\s]*\/)?([\w.-]*)(?:[?#]\S*?)?:(\d+):(\d+)$/.exec(r);
  if(m&&m[1]===location.origin&&(m[2]===''||/\.(js|html)$/.test(m[2])))return uitBundel(m[2]||'index.html',m[3],m[4]).slice(0,60);}
 return '';
}
// In de gebouwde app (tools/bouw.mjs) staan de bestanden samen in een bundel, elk vanaf een eigen regel (VVW_BOUW.r). Terug naar het bestand;
// regel en kolom zijn van de ingekorte code. De plek in de broncode: node tools/bouw.mjs --plek mijn.js:1:5234
function uitBundel(naam,rg,kol){
 const m=/^([a-z]+)\.[0-9a-f]{10}\.js$/.exec(naam),R=m&&window.VVW_BOUW&&VVW_BOUW.r&&VVW_BOUW.r[m[1]];if(!R)return naam+':'+rg+':'+kol;
 let x=null;for(const r of R)if(r[0]<=+rg)x=r;
 return x?x[1]+':'+(rg-x[0]+1)+':'+kol:naam+':'+rg+':'+kol;
}
// wat geen fout van de app is: geen internet, afgebroken, geweigerde toestemming, inloggen geannuleerd
function ruis(e,t){
 const n=(e&&e.name)||'',s=e&&e.status;
 if(e&&(e.tijd||/^auth\//.test(e.code||'')))return true;
 if(/^(AbortError|NotAllowedError|NetworkError|TimeoutError)$/.test(n))return true;
 if(s!=null&&s!==400&&s!==403)return true;
 return !t||/^Script error\.?$|ResizeObserver loop|Failed to fetch|Load failed|NetworkError|network connection|Importing a module script failed|dynamically imported module|niet geladen|te lang|geen verbinding|niet ingelogd|nieuwe versie|messageHandlers|__firefox__/i.test(t);
}

// ---------- toestel en scherm ----------
function toestel(){
 const u=navigator.userAgent;
 if(/iPhone|iPod/.test(u))return 'iphone';
 if(/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'ipad';
 if(/Android/.test(u))return /Mobile/.test(u)?'android':'androidtablet';
 return /Windows/.test(u)?'windows':/Macintosh/.test(u)?'mac':'anders';
}
function browser(){
 const u=navigator.userAgent;let r='Anders';
 for(const [n,x] of [['Samsung Internet',/SamsungBrowser\/(\d+)/],['Edge',/Edg(?:iOS|A)?\/(\d+)/],['Firefox',/(?:Firefox|FxiOS)\/(\d+)/],['Chrome',/(?:Chrome|CriOS)\/(\d+)/],
  ['Safari',/Version\/(\d+)/],['Safari',/OS (\d+)_/]]){const m=x.exec(u);if(m){r=n+' '+m[1];break;}}
 let los=false;try{los=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){}
 return r+(los?' als app':'');
}
function scherm(){const e=[...document.querySelectorAll('[id^="v_"]')].find(x=>x.style.display!=='none');const n=e?e.id.slice(2):'';return /^[a-z]{1,20}$/.test(n)?n:'';}
async function versie(){
 let v='';try{const V=window.vvwAppVersie&&vvwAppVersie();v=V&&V.versie;}catch(e){}
 if(!v)try{v=(await (await fetch('versie.json?bewaard')).json()).versie;}catch(e){}
 return /^[0-9.]{1,12}$/.test(v||'')?v:'0';
}
// vingerafdruk (twee keer FNV-1a, 16 tekens)
function vinger(s){const h=z=>{for(let i=0;i<s.length;i++)z=Math.imul(z^s.charCodeAt(i),16777619);return (z>>>0).toString(16).padStart(8,'0');};return h(2166136261)+h(84696351);}

// ---------- vastleggen en versturen ----------
const gezien=new Set(); // in deze sessie al bekeken: een fout die blijft herhalen kost dan niets
async function meld(e,extra){
 try{
  if(!AAN())return;
  const x=e&&typeof e==='object'?e:{message:e},ruw=String(x.message||'');
  if(ruis(x,ruw))return;
  let plek=plekVan(x.stack);if(plek===null&&extra)plek=plekVan(extra);
  if(plek==='')return;if(plek===null){if(extra)return;plek='onbekend';}
  const naam=/^[A-Z][A-Za-z]{2,30}$/.test(x.name||'')?x.name:'Error',s=schoon(ruw),fout=(s.startsWith(naam)?s:naam+': '+s).slice(0,200);
  const k=fout+'|'+plek;if(gezien.has(k)||gezien.size>50)return;gezien.add(k);
  const sch=scherm(),v=await versie(),id=vinger(k+'|'+v),S=lees(),dag=new Date().toISOString().slice(0,10);
  if(S.d!==dag){S.d=dag;S.g=[];}
  if(S.g.includes(id)||S.g.length>=MAXDAG)return;
  S.g.push(id);S.q=S.q.concat({id,fout,plek,versie:v,scherm:sch,toestel:toestel(),browser:browser(),t:Date.now()}).slice(-MAXRIJ);
  // kan dit apparaat niets bewaren, dan ook niet versturen: anders telt dezelfde fout bij elke start mee
  if(bewaar(S))plan(3000);
 }catch(err){}
}
const str=v=>({stringValue:v}),een={integerValue:'1'};
function schrijf(f,root){
 const t=TOESTEL.includes(f.toestel)?f.toestel:'anders';
 return {update:{name:root+'/fouten/'+f.id,fields:{fout:str(f.fout),plek:str(f.plek),versie:str(f.versie),scherm:str(f.scherm),toestel:str(t),browser:str(f.browser)}},
  updateMask:{fieldPaths:['fout','plek','versie','scherm','toestel','browser']},
  updateTransforms:[{fieldPath:'n',increment:een},{fieldPath:'toestellen.'+t,increment:een},{fieldPath:'laatst',setToServerValue:'REQUEST_TIME'}]};
}
let klok=0,bezig=false;
function plan(ms){if(!klok&&!bezig)klok=setTimeout(()=>{klok=0;stuur();},ms);}
async function stuur(){
 let S=lees();S.q=S.q.filter(f=>f&&f.id&&Date.now()-f.t<BEWAAR);
 const f=S.q[0];if(!f||bezig||!window.vvwAnoniem||navigator.onLine===false)return;
 bezig=true;let klaar=true;
 try{await window.vvwAnoniem.stuur('fout',[{schrijf:root=>schrijf(f,root)}]);}
 catch(e){klaar=e&&(e.status===400||e.status===403);} // geweigerd: niet blijven proberen; geen verbinding of storing: later opnieuw
 bezig=false;
 if(!klaar)return;
 S=lees();S.q=S.q.filter(x=>x&&x.id!==f.id);bewaar(S);
 if(S.q.length)plan(TUSSEN);
}
window.vvwFout=meld;
window.vvwFoutTest={schoon,plekVan,ruis};
addEventListener('error',e=>{if(e.target&&e.target!==window)return; // een plaatje of bestand dat niet laadt
 meld(e.error||{name:(/^(?:Uncaught )?(\w+Error)\b/.exec(e.message||'')||[])[1],message:String(e.message||'').replace(/^(Uncaught )?(\w+Error: )?/,'')},(e.filename||'?')+':'+(e.lineno||0)+':'+(e.colno||0));});
addEventListener('unhandledrejection',e=>{meld(e.reason);});
addEventListener('online',()=>{if(AAN())plan(5000);});
if(lees().q.length&&AAN())plan(8000);
})();
