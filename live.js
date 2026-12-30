// live.js – live Net-duik-duel (december 2026): twee clubgenoten spelen op uitnodiging tegelijk en zien elkaar vliegen.
// Iedereen mag iedereen uitnodigen (Yannick, 30-12): speler, ouder of trainer, van elk team, als je op de clublijst van Net-duik staat (spelclub).
// Uitnodiging: Firestore liveduel/<uid uitdager> (tools/firestore.rules, liveNieuw), tien minuten geldig, met een melding (soort duel).
// Het spelen zelf: Firebase Realtime Database live/<uid uitdager> (tools/database.rules.json), zonder namen. Eigen gratis tegoed, los van Firestore.
// Beide telefoons rekenen dezelfde baan uit (spel.js, wrap._live). Over de lijn gaat alleen: ik tikte bij stap n op hoogte y met s punten.
// De bal van de ander loopt minstens een kwart seconde achter, en meer als zijn tikken later binnenkomen (traag). Anders ligt hij op de grond terwijl de ander vliegt.
// De uitslag telt niet mee voor de ranglijst.
// Elk gewonnen potje is een set. De setstand hoort bij twee spelers: elk toestel bewaart hem (vvw.livesets) en bij het begin wisselen ze hem uit
// in 'ronde' 999 als "mijn sets,0,jouw sets,0"; de langste telling geldt, dus ook een nieuwe telefoon loopt weer gelijk.
// De uitdager ruimt de kamer op als hij stopt; bij een volgende uitnodiging wordt een achtergebleven kamer eerst gewist.
(function(){
'use strict';
const RT='https://vv-woudenberg-trainersapp-default-rtdb.europe-west1.firebasedatabase.app',GELDIG=10*60e3,ACHTER=60,MAXA=960,STIL=6000,AFTEL=3500;
const esc=s=>VVW.esc(s),F=()=>window.vvwFire||null;
const ververs=()=>{if(window.mijnVerversen)mijnVerversen();},msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const v=f=>f?(f.stringValue!=null?f.stringValue:f.timestampValue||''):'',sv=x=>({stringValue:String(x)}),wacht=ms=>new Promise(r=>setTimeout(r,ms));
const punten=n=>n+(n===1?' punt':' punten');
// ---------- rekenen (getest met tools/test-live.mjs) ----------
// waar is de bal van de ander bij stap doel? E = zijn tikken [{n,y,s,d}] op volgorde; K = vvwSpel.FYS
function plekVan(E,doel,K){
 let e=null;for(const x of E){if(x.n>doel)break;e=x;}if(!e)return null;
 if(e.d)return {stap:e.n,y:e.y,af:true};
 let y=e.y,vy=K.FLAP;for(let i=e.n;i<doel;i++){vy=Math.min(K.MAXV,vy+K.GRAV/K.STAP);y+=vy/K.STAP;if(y<K.HR){y=K.HR;vy=0;}
  // op de grond zonder bericht dat hij af is: dan missen we tikken. Even later zweeft hij licht op zijn laatste hoogte tot er weer iets binnenkomt.
  if(y>K.PH-K.HR){y=K.PH-K.HR;if(doel-i>K.STAP*.25)return {stap:doel,y:e.y,af:true};break;}}
 return {stap:doel,y,af:false};
}
// hoeveel stappen loopt de bal van de ander achter? Groeit meteen mee als tikken later binnenkomen, en zakt daarna langzaam terug
function traag(){
 let nu=ACHTER,rij=[],vorig=0;
 return {bij(l){rij.push(l);if(rij.length>8)rij.shift();},ronde(){vorig=0;},
  op(stap){const doel=Math.min(MAXA,Math.max(ACHTER,...rij.map(l=>l+30))),d=Math.max(0,stap-vorig);vorig=stap;nu=doel>nu?doel:Math.max(doel,nu-d*.1);return Math.round(nu);}};
}
const lees=t=>{const a=String(t).split(',').map(Number);return a.length===4&&a.every(isFinite)?{n:a[0],y:a[1],s:a[2],d:a[3]}:null;};
// Firebase maakt van genummerde sleutels soms een lijst; allebei goed, op volgorde van tikken
const tikken=o=>Object.keys(o||{}).sort((a,b)=>a-b).map(k=>o[k]==null?null:lees(o[k])).filter(Boolean);
function zet(D,pad,data,samen){ // wijziging uit de stroom in de kopie D verwerken
 const P=pad.split('/').filter(Boolean);
 if(samen){Object.keys(data||{}).forEach(k=>{D=zet(D,pad+'/'+k,data[k]);});return D;}
 if(!P.length)return data;
 D=D||{};let o=D;P.slice(0,-1).forEach(k=>{o=o[k]=o[k]&&typeof o[k]==='object'?o[k]:{};});
 if(data==null)delete o[P[P.length-1]];else o[P[P.length-1]]=data;return D;
}
// setstand [ik,hij] uit twee tellingen: de langste geldt, bij gelijk aantal die van de uitdager; mijn en zijn zijn allebei vanuit mij gezien
const eens=(mijn,zijn,ikUitdager)=>{const a=mijn[0]+mijn[1],b=zijn[0]+zijn[1];return a>b||(a===b&&ikUitdager)?mijn:zijn;};
if(typeof window.document==='undefined'){window.vvwLive={plekVan,tikken,zet,traag,eens};return;}
// ---------- verbinding ----------
function lijn(kamer,bij){
 const basis=window.vvwLiveDb||{url:RT};let tok='',tokT=0,es=null,dicht=false,D=null,rij=null,druk=0,mis=0,stuk=0;
 const adres=async(pad,meer)=>{if(!tok||Date.now()-tokT>9e5){tok=await F().tok();tokT=Date.now();}if(!tok)throw Object.assign(new Error('uit'),{status:401});
  return basis.url+'/live/'+kamer+(pad?'/'+pad:'')+'.json?'+(basis.ns?'ns='+basis.ns+'&':'')+(meer||'')+'auth='+encodeURIComponent(tok);};
 // POST met methode in het adres: dan vraagt de browser niet voor elk bericht eerst toestemming (scheelt een rondje per tik)
 const stuur=async(m,pad,data,o)=>{const r=await fetch(await adres(pad,m==='POST'?'':'x-http-method-override='+m+'&'),{method:'POST',body:JSON.stringify(data===undefined?null:data),...o});
  if(!r.ok)throw Object.assign(new Error('live '+r.status),{status:r.status});return r.status===204?null:r.json();};
 // hooguit drie berichten tegelijk onderweg: wachten op het vorige maakt tikken op een trage verbinding dubbel zo laat
 async function leeg(){if(druk>2||!rij||dicht)return;druk++;const w=rij;rij=null;
  try{await stuur('PATCH','',w);mis=0;}catch(e){const K=Object.keys(w);if(e.status===401)tok='';
   if(e.status!==401&&e.status!==403&&++mis<20){rij=Object.assign(w,rij);await wacht(300);}
   else if(K.length>1)for(const k of K)await stuur('PATCH','',{[k]:w[k]}).catch(()=>{}); // één geweigerd (stond er al, antwoord kwijtgeraakt): de rest moet wel door
  }
  druk--;if(rij)leeg();}
 async function open(){
  if(dicht)return;let url;try{url=await adres('');}catch(e){setTimeout(open,2000);return;}if(dicht)return;
  if(es)es.close();const s=es=new EventSource(url);
  const op=samen=>e=>{if(s!==es||dicht)return;let j;try{j=JSON.parse(e.data);}catch(x){return;}if(!j)return;stuk=0;D=zet(D,j.path,j.data,samen);bij(D);};
  s.addEventListener('put',op(false));s.addEventListener('patch',op(true));
  const weer=()=>{if(s!==es||dicht)return;s.close();tok='';setTimeout(open,1000);};s.addEventListener('auth_revoked',weer);
  // kamer weg: dan mag de genodigde niet meer lezen, en stopt de database de stroom in plaats van 'leeg' te melden
  const op0=()=>{if(s!==es||dicht)return;s.close();D=null;bij(null);};s.addEventListener('cancel',op0);
  s.onerror=()=>{if(s.readyState===2){if(++stuk>3)op0();else weer();}}; // anders verbindt de browser zelf opnieuw
 }
 return {stuur,open,schrijf(o){rij=Object.assign(rij||{},o);leeg();},sluit(){dicht=true;if(es)es.close();}};
}
// ---------- setstand per tegenstander ----------
const SETS='vvw.livesets',alles=()=>{try{const o=JSON.parse(localStorage.getItem(SETS));return o&&typeof o==='object'?o:{};}catch(e){return {};}};
const heel=(x,max)=>Math.min(max,Math.max(0,Math.floor(+x)||0)),leesSets=(ik,hij)=>{const x=alles()[ik+' '+hij];return Array.isArray(x)?[heel(x[0],9999),heel(x[1],9999)]:[0,0];};
const zetSets=(ik,hij,w)=>{const o=alles();o[ik+' '+hij]=w;try{localStorage.setItem(SETS,JSON.stringify(o));}catch(e){}};
// ---------- het duel ----------
let nu=null; // het duel dat openstaat
function duel(rol,o){ // o = {uid (uitdager),naam (de ander)}, bij de uitdager ook tegen (uid van de ander) en ik {naam,team}
 if(nu)return;css();vvwSpel.css();const hij=rol==='a'?'b':'a',K=vvwSpel.FYS,naam=o.naam;
 let D=null,gezien=false,klok=0,gelijk=false,ronde=0,st=null,n=0,E=[],dood={},laatste=0,klaar=true,einde=false,tel=0,startT=Date.now();
 const ikU=rol==='a'?o.uid:uid,hijU=rol==='a'?o.tegen:o.uid;let W=leesSets(ikU,hijU),samen=false;
 const d=document.createElement('dialog');d.className='dp lv';d.setAttribute('aria-label','Live Net-duik-duel tegen '+naam);
 d.innerHTML='<div class="sp-wrap sp-fs" data-team=""><canvas width="320" height="560"></canvas><span class="sp-sch" hidden></span><button type="button" class="dp-x" data-lv="dicht" aria-label="Stoppen">&#10005;</button>'
  +'<div class="lv-bord" hidden><div><span>Jij <b data-lvs="ik">0</b></span><span><b data-lvs="hij">0</b> '+esc(naam)+'</span></div><p class="lv-sets">Sets <b></b></p></div><div class="lv-tel" aria-live="assertive"></div><div class="sp-ov"></div></div>';
 const w=d.firstChild,ov=w.querySelector('.sp-ov'),bord=w.querySelector('.lv-bord'),telEl=w.querySelector('.lv-tel'),sEl={ik:w.querySelector('[data-lvs=ik]'),hij:w.querySelector('[data-lvs=hij]')};
 const setsEl=w.querySelector('.lv-sets b'),toonSets=()=>{setsEl.textContent=W[0]+' - '+W[1];};toonSets();
 const T=traag(),srv=()=>Date.now()+klok,toon=(kop,tekst,kn)=>{const h='<b>'+kop+'</b>'+(tekst?'<p>'+tekst+'</p>':'')+(kn||[]).map(k=>'<button type="button" data-lv="'+k[0]+'"'+(k[2]?' class="lv-stil"':'')+'>'+k[1]+'</button>').join('');if(ov._h!==h){ov._h=h;ov.innerHTML=h;}ov.style.display='flex';};
 const L=lijn(o.uid,x=>{D=x;bij();});
 const wil=x=>+(((D||{}).k||{})[x]||0);
 function stop(kop,tekst){if(einde)return;einde=true;vvwSpel.stop();L.sluit();telEl.textContent='';toon(kop,tekst,[['dicht','Klaar']]);}
 function bij(){
  if(einde)return;
  if(!D){if(gezien)stop(esc(naam)+' is gestopt',stand());return;}
  gezien=true;
  // zijn telling is binnen: samen één setstand
  if(!samen){const z=tikken(((D.p||{})[999]||{})[hij])[0];if(z){samen=true;if(!ronde){W=eens(W,[heel(z.s,9999),heel(z.n,9999)],rol==='a').slice();zetSets(ikU,hijU,W);toonSets();}bord.hidden=false;}}
  if(rol==='a'&&D.nee)return stop(esc(naam)+' kan nu niet','Probeer het later nog eens, of daag iemand anders uit.');
  if(D.st&&D.st.r>ronde){begin(D.st);return;}
  if(ronde){const Z=tikken(((D.p||{})[ronde]||{})[hij]);if(Z.length>E.length){const s=(srv()-st.t)*K.STAP/1000;Z.slice(E.length).forEach(z=>T.bij(s-z.n));E=Z;laatste=performance.now();const e=E[E.length-1];if(e.d&&!dood.hij)dood.hij=e;}}
  if((D.weg||{})[hij]&&(klaar||!ronde))return stop(esc(naam)+' is gestopt',stand());
  if(klaar)wachten();
 }
 const stand=()=>W[0]+W[1]?'De setstand tegen '+esc(naam)+' is '+W[0]+'-'+W[1]+'.':'';
 function wachten(){
  const r=ronde+1;if(!ronde){
   if(rol==='b')toon('Zo begint het','Verbinden met '+esc(naam)+'. Kom je niet verder? Dan heeft '+esc(naam)+' de app even dicht.');
   else if(!((D||{}).in||{}).b)toon('Wachten op '+esc(naam),esc(naam)+' ziet je uitnodiging in de app. Laat dit scherm open.',window.vvwWhatsApp?[['app','Stuur een appje',1]]:[]);
   else toon(esc(naam)+' is er','We beginnen zo.');
  }else uitslag();
  // de uitdager geeft het startsein, en alleen als hij zelf kijkt
  if(rol==='a'&&gelijk&&wil('a')>=r&&wil('b')>=r&&!document.hidden&&!(st&&st.r===r)){st={r};
   L.schrijf({st:{r,z:Math.floor(Math.random()*1e9),t:Math.round(srv()+AFTEL)}});setTimeout(()=>{if(!einde&&ronde<r){st=null;bij();}},4000);}
 }
 function begin(s){
  ronde=s.r;st=s;n=0;T.ronde();E=[];dood={};klaar=false;laatste=performance.now()+Math.max(0,s.t-srv());ov.style.display='none';bord.hidden=false;sEl.ik.textContent=sEl.hij.textContent='0';
  clearInterval(tel);const tk=()=>{const m=s.t-srv(),t=m>3000?'Klaar?':m>0?String(Math.ceil(m/1000)):m>-700?'Vlieg!':'';if(telEl.textContent!==t)telEl.textContent=t;if(m<=-700)clearInterval(tel);};tel=setInterval(tk,50);tk();
  vvwSpel.live(w,{zaad:s.z|0,naam,nu:()=>srv()-s.t,ander:stap=>plekVan(E,Math.max(0,stap-T.op(stap)),K),
   tik(stap,y,sc,af){if(af)dood.ik={n:stap,s:sc};L.schrijf({['p/'+s.r+'/'+rol+'/'+n++]:stap+','+Math.round(y)+','+sc+','+af});},
   door(S){
    if(einde||klaar||ronde!==s.r||!d.isConnected)return false;
    const zie=S.stap-T.op(S.stap);let e=null;for(const x of E){if(x.n>zie)break;e=x;}
    const a=String(S.score),b=String(e?e.s:0);if(sEl.ik.textContent!==a)sEl.ik.textContent=a;if(sEl.hij.textContent!==b)sEl.hij.textContent=b;
    // al een tijd niets gehoord: verbinding weg, dan telt wat er stond
    if(!dood.hij&&performance.now()-laatste>STIL)dood.hij={n:S.stap,s:E.length?E[E.length-1].s:0,weg:1};
    if(dood.ik&&dood.hij&&S.stap>dood.ik.n+K.STAP*.8&&zie>dood.hij.n+K.STAP*.5){klaar=true;if(dood.ik.s!==dood.hij.s){W[dood.ik.s>dood.hij.s?0:1]++;zetSets(ikU,hijU,W);toonSets();}setTimeout(bij,0);uitslag();return false;}
    return true;}});
 }
 function uitslag(){
  const a=dood.ik.s,b=dood.hij.s,ikWil=wil(rol)>ronde||w._wil===ronde,zijWil=wil(hij)>ronde;
  toon(a>b?'Jij wint':a<b?esc(naam)+' wint':'Gelijkspel','Jij '+punten(a)+', '+esc(naam)+' '+punten(b)+'.'+(dood.hij.weg?' De verbinding met '+esc(naam)+' viel weg.':'')+'<br>Setstand: '+W[0]+'-'+W[1]+'.'
   +(ikWil?'<br>Wachten op '+esc(naam)+'.':zijWil?'<br>'+esc(naam)+' wil nog een keer.':''),ikWil?[['dicht','Stoppen',1]]:[['weer','Nog een keer'],['dicht','Stoppen',1]]);
 }
 // klok gelijkzetten: de snelste van vijf rondjes naar de server telt. Opnieuw na elke pauze van de telefoon.
 async function ijk(){let best=1e9,k=klok;for(let i=0;i<5&&nu;i++){const t0=Date.now(),t=await L.stuur('PUT','in/'+rol,{'.sv':'timestamp'}),t1=Date.now();if(t1-t0<best){best=t1-t0;k=t-(t0+t1)/2;}}klok=k;}
 const terug=()=>{if(!document.hidden&&gelijk&&!einde&&nu)ijk().catch(()=>{});};document.addEventListener('visibilitychange',terug);
 function weg(){ // opruimen; keepalive zodat het ook lukt als de app dichtgaat
  if(!nu)return;nu=null;document.removeEventListener('visibilitychange',terug);clearInterval(tel);clearInterval(omT);clearInterval(kijkT);vvwSpel.stop();L.sluit();document.body.style.overflow='';const k={keepalive:true};
  if(rol==='a'){L.stuur('DELETE','',null,k).catch(()=>{});if(o.doc)F().wis('liveduel',o.doc).catch(()=>{});}else if(D)L.stuur('PUT','weg/b',true,k).catch(()=>{});
  d.remove();ververs();
 }
 d.addEventListener('close',weg);
 d.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b)return;const a=b.dataset.lv;
  if(a==='dicht')d.close();
  else if(a==='weer'){vvwSpel.klank.wek();w._wil=ronde;L.schrijf({['k/'+rol]:ronde+1});uitslag();}
  else if(a==='app'&&window.vvwWhatsApp)vvwWhatsApp('Kom je nu live Net-duik tegen me spelen? Open de app, dan zie je mijn uitnodiging.\nhttps://bruggink64.github.io/VolleybalWoudenbergAPP/#mijn');});
 const kijkT=setInterval(()=>{if(!ronde&&!einde&&Date.now()-startT>GELDIG)stop('Niemand meer','De uitnodiging is verlopen.');else if(klaar&&!einde&&gezien)bij();},3000);
 // nodigden jullie elkaar tegelijk uit, dan gaat een van de twee naar het duel van de ander (altijd dezelfde, anders wisselen ze allebei)
 const omT=rol==='a'?setInterval(async()=>{if(ronde||einde||((D||{}).in||{}).b||document.hidden||uid<o.tegen)return;try{const x=(await voorMij(uid)).find(x=>x.a===o.tegen);if(x&&nu&&!ronde&&!einde){d.close();setTimeout(()=>{pak(x);duel('b',{uid:x.a,naam});},60);}}catch(e){}},6000):0;
 nu={weg,dicht:()=>d.close()};document.body.appendChild(d);d.showModal();document.body.style.overflow='hidden';vvwSpel.plaat();vvwSpel.klank.wek();
 toon('Even verbinden','');
 (async()=>{try{
  if(rol==='a'){
   await L.stuur('DELETE','');await L.stuur('PUT','',{b:o.tegen,m:{'.sv':'timestamp'}});
   const f=F(),doc=o.uid;await f.schrijf('liveduel',doc,{a:sv(doc),b:sv(o.tegen),an:sv(o.ik.naam),tn:sv(o.ik.team),bn:sv(naam),tijd:{timestampValue:new Date().toISOString()}});o.doc=doc;
   if(!nu){f.wis('liveduel',doc).catch(()=>{});L.stuur('DELETE','',null).catch(()=>{});return;}
  }
  L.open();
  await ijk();
  gelijk=true;L.schrijf({['k/'+rol]:1,['p/999/'+rol+'/0']:W[0]+',0,'+W[1]+',0'});
 }catch(e){if(nu)stop('Dat lukte niet',e&&(e.status===401||e.status===403)?(rol==='b'?esc(naam)+' is al gestopt.':'Jullie moeten allebei een score in Net-duik hebben.'):'Controleer je internet en probeer het opnieuw.');}})();
}
window.addEventListener('pagehide',e=>{if(nu&&!e.persisted)nu.weg();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kijk();});
// ---------- uitnodiging ontvangen ----------
let uid='',kijkt=false,uitgezet=false,actief=Date.now(),strook=null,strookId='';const gehad={};
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{actief=Date.now();},{passive:true,capture:true}));
const speelt=()=>!!vvwSpel.plek(); // speler of ouder met akkoord, of trainer
const voorMij=async u=>(await F().vraag('liveduel','b',u,5)).map(d=>{const q=d.fields||{};return {doc:d.name.split('/').pop(),team:v(q.tn),a:v(q.a),naam:v(q.an),t:Date.parse(v(q.tijd))||0};}).filter(x=>Date.now()-x.t<GELDIG&&!gehad[x.doc+x.t]).sort((a,b)=>b.t-a.t);
const pak=x=>{gehad[x.doc+x.t]=1;F().wis('liveduel',x.doc).catch(()=>{});};
async function kijk(){
 const f=F();if(kijkt||nu||uitgezet||!f||!f.tok||!window.vvwSpel||!vvwSpel.live||!speelt())return;kijkt=true;
 try{const u=await f.user();if(!u)return;const eerst=!uid;uid=u.uid;if(eerst)ververs();
  const L=await voorMij(u.uid);
  if(!L.length){if(strook){strook.remove();strook=null;strookId='';}}
  else if(!nu&&!(window.vvwSpelBezig&&vvwSpelBezig())&&!document.querySelector('dialog[open]'))vraagHet(L[0]);
 }catch(e){if(e&&e.status===403)uitgezet=true;}finally{kijkt=false;}
}
function vraagHet(x){
 if(strook&&strookId===x.doc+x.t)return;if(strook)strook.remove();css();strookId=x.doc+x.t;
 const s=strook=document.createElement('div');s.className='lv-uit';s.setAttribute('role','alertdialog');s.setAttribute('aria-label','Uitnodiging voor een live duel');
 s.innerHTML='<p><b>'+esc(x.naam)+' daagt je live uit</b>'+(x.team?esc(x.team)+'. ':'')+'Speel nu samen Net-duik.</p><div><button type="button" data-ja>Speel mee</button><button type="button" class="lv-stil" data-nee>Nu niet</button></div>';
 const klaar=()=>{pak(x);s.remove();if(strook===s){strook=null;strookId='';}};
 s.querySelector('[data-ja]').onclick=()=>{klaar();duel('b',{uid:x.a,naam:x.naam});};
 s.querySelector('[data-nee]').onclick=()=>{klaar();const L=lijn(x.a,()=>{});L.stuur('PUT','nee',true).catch(()=>{});};
 document.body.appendChild(s);
}
setTimeout(kijk,3000);setInterval(()=>{if(!document.hidden&&Date.now()-actief<5*60e3)kijk();},20e3);
// ---------- uitnodigen (op Mijn in duel.js, en onder het spel in spel.js) ----------
// De clublijst (voornaam, team en rol) wordt pas opgehaald als je op de knop tikt.
let kies='',lijst=null,lijstT=0,haalt=false,zoek='';
const kan=()=>{const f=F();if(uitgezet||!f||!f.tok||!f.lijst||!speelt())return false;if(!uid){kijk();return false;}return true;};
async function haal(){
 if(haalt||(lijst&&Date.now()-lijstT<60e3))return;haalt=true;
 try{const j=await F().lijst('spelclub',300),d=Array.isArray(j)?j:(j&&j.documents)||[];
  lijst=d.map(x=>{const q=x.fields||{};return {uid:v(q.uid)||x.name.split('/').pop(),naam:v(q.naam),team:v(q.tnaam),rol:v(q.rol)};}).filter(a=>a.naam);}
 catch(e){lijst=null;msg('De lijst laden lukte niet. Controleer je internet.');kies='';}
 lijstT=Date.now();haalt=false;ververs();
}
function namen(){
 if(!lijst)return '<p class="kn-u" role="status">Even laden</p>';
 const ik=lijst.find(a=>a.uid===uid);if(!ik)return '<p class="kn-u">Speel eerst zelf een keer Net-duik. Met een score sta je op de lijst.</p>';
 // eigen team eerst, dan op team en naam
 const O=lijst.filter(a=>a.uid!==uid).sort((a,b)=>(b.team===ik.team)-(a.team===ik.team)||a.team.localeCompare(b.team,'nl',{numeric:true})||a.naam.localeCompare(b.naam,'nl'));
 if(!O.length)return '<p class="kn-u">Er heeft nog niemand anders gespeeld.</p>';
 return '<div class="lv-wie">'+(O.length>8?'<input type="search" data-lvz placeholder="Zoek op naam of team" aria-label="Zoek op naam of team" value="'+esc(zoek)+'">':'')
  +'<div class="lv-kies" role="group" aria-label="Kies wie je uitnodigt">'+O.map(a=>'<button type="button" data-lvd="'+esc(a.uid)+'" data-n="'+esc(a.naam)+'"'+(past(a)?'':' hidden')+' data-z="'+esc((a.naam+' '+a.team).toLowerCase())+'">'+esc(a.naam)+' <small>'+esc(a.team)+(a.rol&&a.rol!=='speler'?', '+esc(a.rol):'')+'</small></button>').join('')+'</div></div>';
}
const past=a=>(a.naam+' '+a.team).toLowerCase().includes(zoek.trim().toLowerCase());
const knop=()=>{if(!kan())return '';css();return '<div class="lv-in"><p class="kn-u">Allebei even tijd? Speel tegelijk en zie elkaar vliegen. Je mag iedereen van de club uitnodigen.</p>'+(kies==='knop'?namen():'<button type="button" class="kn-m" data-lvk="knop">Daag iemand live uit</button>')+'</div>';};
const kaart=()=>{if(!kan())return '';css();vvwSpel.css();return '<div class="sp-kaart"><p><b>Live duel</b><small>Nodig iemand van de club uit. Je speelt tegelijk op dezelfde baan en ziet elkaar vliegen. Het telt niet mee voor de ranglijst.</small></p>'+(kies==='kaart'?namen():'<button type="button" data-lvk="kaart">Nodig uit</button>')+'</div>';};
document.addEventListener('input',e=>{const i=e.target.closest&&e.target.closest('[data-lvz]');if(!i)return;zoek=i.value;const z=zoek.trim().toLowerCase();i.parentNode.querySelectorAll('[data-lvd]').forEach(b=>{b.hidden=!b.dataset.z.includes(z);});});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lvk],[data-lvd]');if(!b)return;
 if(b.dataset.lvk){kies=b.dataset.lvk;zoek='';haal();ververs();return;}
 const ik=(lijst||[]).find(a=>a.uid===uid);kies='';if(ik)duel('a',{uid,tegen:b.dataset.lvd,naam:b.dataset.n,ik});});
function css(){
 if(document.getElementById('lvCss'))return;const s=document.createElement('style');s.id='lvCss';
 s.textContent='.lv-bord{position:absolute;z-index:3;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:4px 16px 6px;border-radius:10px;background:rgba(6,10,16,.7);color:#fff;font:600 15px system-ui;white-space:nowrap;max-width:calc(100vw - 130px)}.lv-bord[hidden]{display:none}.lv-bord div{display:flex;gap:18px;align-items:center;justify-content:center}.lv-bord .lv-sets{margin:0;text-align:center;font-size:14px;line-height:1.2}.lv-bord .lv-sets b{font-size:16px;vertical-align:0}.lv-bord span{overflow:hidden;text-overflow:ellipsis}.lv-bord b{font:800 24px var(--disp,inherit);color:#ffd100;vertical-align:-2px}'
 +'.lv-tel{position:absolute;z-index:3;left:0;right:0;top:26%;text-align:center;color:#ffd100;font:800 72px var(--disp,system-ui);pointer-events:none}.lv .sp-ov{z-index:2}.lv .dp-x{z-index:4}.lv .sp-ov button,.lv-uit button,.lv-kies button{min-height:44px}.lv .sp-ov .lv-stil,.lv-uit .lv-stil{background:none;border:1px solid currentColor;color:inherit}'
 +'.lv-uit{position:fixed;z-index:9999;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));max-width:440px;margin:auto;padding:14px 16px;border-radius:14px;background:#ffd100;color:#1d1d1b;box-shadow:0 8px 30px rgba(0,0,0,.4)}.lv-uit p{margin:0 0 10px}.lv-uit p b{display:block;font:700 19px var(--disp,inherit)}.lv-uit div{display:flex;gap:8px}.lv-uit button{flex:1;border:0;border-radius:10px;background:#1d1d1b;color:#ffd100;font:700 16px var(--disp,inherit);cursor:pointer}'
 +'.lv-in{margin-top:14px}.lv-wie{width:100%}.lv-kies{display:flex;flex-wrap:wrap;gap:8px;max-height:300px;overflow:auto}.lv-kies button[hidden]{display:none}.lv-kies small,.sp-kaart .lv-kies small{display:inline;color:inherit;font-weight:500;font-size:14px}.kn .lv-kies button{border:0;border-radius:10px;padding:8px 14px;font:700 15px var(--disp,inherit);background:#1d1d1b;color:#ffd100;cursor:pointer}.lv-wie input{width:100%;box-sizing:border-box;min-height:44px;margin:0 0 10px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;font:16px system-ui;background:#fff;color:#1d1d1b}';
 document.head.appendChild(s);
}
window.vvwLive={plekVan,tikken,zet,knop,kaart,kijk,open:()=>!!nu};
})();
