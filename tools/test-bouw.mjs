// tools/test-bouw.mjs – speelt in een echte browser na wat er bij een nieuwe versie gebeurt (v2.0, fase 1). Nodig: npm ci en Playwright.
// Van 1.109 naar de gebundelde app, van versie naar versie, een afgebroken download, een versie die niet start, een kapotte opslag, twee tabbladen,
// zonder internet openen, gedeelde links en het omzetten van lokale gegevens.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';import vm from 'node:vm';import zlib from 'node:zlib';import {execFileSync} from 'node:child_process';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),{chromium}=createRequire(import.meta.url)('playwright');
const T=fs.mkdtempSync(path.join(os.tmpdir(),'vvw-bouw-')),OUD='dd976c0d28fc66e45ee1f5952fbe149de33eae9c'; // 1.109.0, de laatste versie zonder bundels
let mis=0;const alleen=process.argv[2];
const eis=(ok,t)=>{if(!ok)throw new Error(t);};
const wacht=async(f,t,ms=15000)=>{const tot=Date.now()+ms;for(;;){let x;try{x=await f();}catch(e){x=null;}if(x)return x;if(Date.now()>tot)throw new Error('duurt te lang: '+t);await new Promise(r=>setTimeout(r,100));}};

// ---- versies klaarzetten ----
const bouw=(naam,wijzig,...extra)=>{const b=path.join(T,'bron-'+naam),u=path.join(T,naam);fs.mkdirSync(b);
 for(const f of fs.readdirSync(R))if(/\.(js|css|html|json|svg|png|webmanifest|mp3)$/.test(f)||f==='bieb'||f==='img')fs.cpSync(path.join(R,f),path.join(b,f),{recursive:true});
 const V=JSON.parse(fs.readFileSync(path.join(b,'versie.json')));V.versie=naam;fs.writeFileSync(path.join(b,'versie.json'),JSON.stringify(V));
 if(wijzig)for(const f in wijzig)fs.writeFileSync(path.join(b,f),wijzig[f](fs.readFileSync(path.join(b,f),'utf8')));
 execFileSync(process.execPath,[path.join(R,'tools/bouw.mjs'),'--bron',b,'--uit',u,...extra],{stdio:['ignore','ignore','inherit']});return u;};
const id=u=>JSON.parse(fs.readFileSync(path.join(u,'bouw.json'))).id;
// versie 1 kan doen alsof zijn service worker nog ergens mee bezig is (proef-bezet)
const V1=bouw('9.1.0',{'sw.js':t=>t+"\nself.addEventListener('message',e=>{if((e.data||{}).type==='proef-bezet')e.waitUntil(new Promise(r=>setTimeout(r,10000)));});\n"}),V2=bouw('9.2.0',{'app.js':t=>t+'\nwindow.__nieuwer=2;\n'}),V3=bouw('9.3.0'),STUK=bouw('9.2.5',{'app.js':t=>'nietBestaand();\n'+t}),MET=bouw('9.4.0',{'app.js':t=>t+'\n;window.__vier=4;'},'--vorige',V1);

// ---- gewicht: wat elke telefoon bij het starten ophaalt, ingepakt (v2.0) ----
{const kb=re=>fs.readdirSync(V1).filter(f=>re.test(f)).reduce((n,f)=>n+zlib.gzipSync(fs.readFileSync(path.join(V1,f))).length,0)/1024,app=kb(/^(start|kern)\.[0-9a-f]{10}\.js$/),stijl=kb(/^stijl\.[0-9a-f]{10}\.css$/);
 if(app>100&&app<350&&stijl>10&&stijl<75)console.log('✓ gewicht: '+Math.round(app)+' KB scripts en '+Math.round(stijl)+' KB stijl bij het starten');
 else{mis++;console.log('✗ te zwaar bij het starten: '+Math.round(app)+' KB scripts (grens 350) en '+Math.round(stijl)+' KB stijl (grens 75). Zet iets dat niet elke keer nodig is in data-lazy (index.html).');}}

// ---- server per proef, met storingen ----
const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const b=await chromium.launch(),blok=/nevobo|googleapis|gstatic|web3forms|github|firestore|firebasedatabase|identitytoolkit|cdnjs|openstreetmap|workers\.dev/;
async function proef(naam,fn){
 if(alleen&&!naam.includes(alleen))return;
 const S={map:V1,stuk:null,traag:null,dicht:false,log:[]},wachtrij=[];S.door=()=>wachtrij.splice(0).forEach(f=>f());
 const srv=http.createServer((q,r)=>{if(S.dicht)return q.socket.destroy();const u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'),f=path.join(S.map,u);S.log.push(u.slice(1));
  if(S.stuk&&S.stuk.test(u)){r.writeHead(200,{'Content-Type':'text/html'});return r.end('<html>Log in op het wifi-netwerk van de sporthal</html>');}
  if(S.traag&&S.traag.test(u)){wachtrij.push(()=>fs.createReadStream(f).pipe(r));r.writeHead(200,{'Content-Type':'text/javascript'});return;}
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream','Cache-Control':'max-age=600'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+srv.address().port+'/',c=await b.newContext({viewport:{width:390,height:844}});await c.route(blok,r=>r.abort());
 const err=[],P={S,c,url,err,
  open:async(h='')=>{const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(url+h);await P.klaar(p);return p;},
  klaar:p=>p.waitForFunction(()=>window.__appKlaar,null,{timeout:20000}),
  raak:p=>p.evaluate(()=>{dispatchEvent(new Event('pointerdown'));}), // iemand is bezig in de app: dan wisselt hij niet vanzelf
  ver:p=>p.evaluate(()=>window.VVW_BOUW?VVW_BOUW.id:'oud'),
  // welke versie heeft de actieve service worker, en staat er een te wachten?
  sw:p=>p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(),wie=w=>!w?null:new Promise(ok=>{const k=new MessageChannel(),t=setTimeout(()=>ok('oud'),1500);k.port1.onmessage=e=>{clearTimeout(t);ok(e.data.id||'oud');};w.postMessage({type:'vvw-wie'},[k.port2]);});return {actief:await wie(r&&r.active),wacht:await wie(r&&r.waiting),baas:!!navigator.serviceWorker.controller};}),
  zoek:p=>p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1,()=>0)),
  eerste:async()=>{const p=await P.open();await wacht(async()=>{const s=await P.sw(p);return s.actief===id(S.map)&&s.baas;},'eerste installatie');return p;},
  data:p=>p.evaluate(async()=>{localStorage.setItem('vvw.trainingen',JSON.stringify([{name:'Dinsdag',t:1,code:'t1-x'}]));localStorage.setItem('vvw.rol','trainer');localStorage.setItem('vvw.mijnteam',JSON.stringify([{team:'DS 1',spelers:['Anna']}]));
   await (await caches.open('vvw-meldingen')).put('__meldingen',new Response('[{"titel":"Proef"}]'));await (await caches.open('ksd-app-1')).put('x',new Response('keistad'));}),
  dataOk:async p=>{const r=await p.evaluate(async()=>[localStorage.getItem('vvw.trainingen'),localStorage.getItem('vvw.rol'),localStorage.getItem('vvw.mijnteam'),await (await (await caches.open('vvw-meldingen')).match('__meldingen')||new Response('weg')).text(),await (await (await caches.open('ksd-app-1')).match('x')||new Response('weg')).text()].join('|'));
   eis(/Dinsdag.*\|trainer\|.*Anna.*\|.*Proef.*\|keistad/.test(r),'gegevens kwijt: '+r);}};
 // een browser die blijft hangen moet rood worden met uitleg, niet tien minuten stil staan
 let klok;const teLang=new Promise((_,nee)=>{klok=setTimeout(()=>nee(new Error('hangt al 75 seconden')),75000);});teLang.catch(()=>{});
 try{await Promise.race([fn(P),teLang]);eis(!err.length,'fouten in de pagina: '+err.join('; '));console.log('✓ '+naam);}
 catch(e){mis++;console.log('✗ '+naam+': '+String(e.message).split('\n')[0]);
  // hoe staat elke pagina erbij: versie, gestart, knop, herstel, en de service workers
  for(const p of c.pages())console.log('  pagina: '+await Promise.race([p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(),w=x=>x?x.state:'-';return JSON.stringify([window.VVW_BOUW&&VVW_BOUW.v,!!window.__appKlaar,(document.querySelector('#vvwNieuw')||{}).textContent||'',sessionStorage.getItem('vvw.herstel'),r&&[w(r.installing),w(r.waiting),w(r.active)],Math.round(performance.now()),(await caches.keys()).join()]);}).catch(x=>x.message.split('\n')[0]),new Promise(r=>setTimeout(()=>r('antwoordt niet'),5000))]));
  console.log('  fouten: '+err.join('; ')+' | laatste verzoeken: '+S.log.slice(-6).join(' '));}
 finally{clearTimeout(klok);await Promise.race([c.close(),new Promise(r=>setTimeout(r,10000))]);srv.closeAllConnections();srv.close();}
}
const knop='#vvwNieuw';

// ---- lokale gegevens (opslag.js) zonder browser ----
function opslag(){
 const L=(o={},vol)=>{const m=new Map(Object.entries(o));return {m,get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){if(vol&&vol(k))throw new Error('vol');m.set(k,String(v));},removeItem:k=>m.delete(k)};};
 const draai=l=>{const w={localStorage:l};w.window=w;vm.runInNewContext(fs.readFileSync(path.join(R,'opslag.js'),'utf8'),w);return w.VVW.opslag;};
 const goed={'vvw.trainingen':'[{"name":"a"}]','vvw.eigen':'[]','vvw.account.basis':'{"uid":"x"}','vvw.rol':'trainer','vw3d':'2d',sgAdmin:'1','ksd:vvw.x':'{kapot'};
 let l=L(goed);draai(l);for(const k in goed)eis(l.getItem(k)===goed[k],'goede gegevens gewijzigd: '+k);eis(l.getItem('vvw.schema')==='1','schema niet gezet');
 l=L({...goed,'vvw.trainingen':'[{"name":"a"','vvw.pushcheck':'{"a'});draai(l);
 eis(l.getItem('vvw.kapot.vvw.trainingen')==='[{"name":"a"'&&l.getItem('vvw.trainingen')===null&&l.getItem('vvw.kapot.vvw.pushcheck')==='{"a','kapotte gegevens niet opzij');
 eis(l.getItem('vvw.account.basis')===null,'basis moet weg, anders wist het account de online lijst');
 l=L({'vvw.eigen':'{kapot'},k=>k.startsWith('vvw.kapot'));draai(l);eis(l.getItem('vvw.eigen')==='{kapot','opslag vol: kapotte gegevens toch weg');
 l=L({'vvw.schema':'7','vvw.a':'1'});draai(l);eis(l.getItem('vvw.schema')==='7','nieuwere indeling verlaagd');
 const o=draai(L()),om=[{naar:2,sleutels:['vvw.a'],doe(x){x.setItem('vvw.a','nieuw');}},{naar:3,sleutels:['vvw.a','vvw.b'],doe(x){x.setItem('vvw.a','half');x.setItem('vvw.b','half');throw new Error('stuk');}}];
 l=L({'vvw.schema':'1','vvw.a':'oud'});o.zetOm(l,om);eis(l.getItem('vvw.a')==='nieuw'&&l.getItem('vvw.b')===null&&l.getItem('vvw.schema')==='2'&&JSON.parse(l.getItem('vvw.kopie.2'))['vvw.a']==='oud','omzetten of terugzetten klopt niet');
 l=L({'vvw.schema':'1','vvw.a':'oud'},k=>k.startsWith('vvw.kopie'));o.zetOm(l,om);eis(l.getItem('vvw.a')==='oud'&&l.getItem('vvw.schema')==='1','zonder kopie toch omgezet');
}
try{opslag();console.log('✓ lokale gegevens: omzetten met kopie, kapot opzij, vol en nieuwer blijven staan');}catch(e){mis++;console.log('✗ lokale gegevens: '+e.message);}
try{const B=JSON.parse(fs.readFileSync(path.join(MET,'bouw.json'))),v1=JSON.parse(fs.readFileSync(path.join(V1,'bouw.json')));
 eis(B.vorige.length===1&&v1.bestanden.every(f=>fs.existsSync(path.join(MET,f))),'bundels van de vorige versie ontbreken');
 eis(id(V1)!==id(V2)&&execFileSync(process.execPath,[path.join(R,'tools/bouw.mjs'),'--bron',path.join(T,'bron-9.1.0'),'--uit',path.join(T,'nog')],{encoding:'utf8'}).includes(id(V1)),'twee keer bouwen geeft iets anders');
 console.log('✓ bouwen: zelfde invoer geeft dezelfde versie, bundels van de vorige versie gaan mee');}catch(e){mis++;console.log('✗ bouwen: '+e.message);}

const PROEVEN=[
['van 1.109 naar de gebundelde app: alles blijft staan, daarna zonder internet',async P=>{
 const oud=path.join(T,'oud');fs.mkdirSync(oud);try{execFileSync('git',['cat-file','-e',OUD],{cwd:R,stdio:'ignore'});}catch(e){execFileSync('git',['fetch','-q','--depth','1','origin',OUD],{cwd:R});}
 execFileSync('sh',['-c','git archive '+OUD+' | tar x -C "$0"',oud],{cwd:R});
 P.S.map=oud;let p=await P.open();await P.data(p);await wacht(async()=>(await P.sw(p)).baas,'oude service worker');await wacht(()=>p.evaluate(()=>caches.open('vvw-app-2').then(c=>c.match('clubtv.js')).then(r=>!!r)),'oude opslag vol');
 P.S.map=V1;await p.reload();await P.klaar(p);
 // de oude service worker haalt de nieuwe pagina binnen; na een tik op zijn melding draait de nieuwe
 await wacht(async()=>{if(await P.ver(p)===id(V1))return true;await p.evaluate(()=>{const b=document.getElementById('vvwNieuw');if(b)b.click();});await p.waitForTimeout(400);return false;},'nieuwe versie na 1.109',30000);
 await P.klaar(p);await P.dataOk(p);
 await wacht(async()=>(await P.sw(p)).actief===id(V1),'nieuwe service worker neemt het over',20000);
 eis(await p.evaluate(()=>!document.getElementById('vvwNieuw')),'melding over een nieuwe versie terwijl die al draait');
 await p.close();P.S.dicht=true;p=await P.open();eis(await P.ver(p)===id(V1),'offline niet de nieuwe versie');await P.dataOk(p);
 await p.evaluate(()=>VVW.laad(['sen','mini','teken','tactiek','hist']));eis(await p.evaluate(()=>SEN.length>100&&!!window.VWX),'offline geen oefeningen');}],
['nieuwe versie wacht tot je zelf vernieuwt, en opent weer hetzelfde tabblad',async P=>{
 let p=await P.eerste();await P.data(p);await p.evaluate(()=>setView('rot'));
 P.S.map=V2;await P.zoek(p);await p.waitForSelector(knop,{timeout:20000});await p.waitForTimeout(800);
 eis(await P.ver(p)===id(V1)&&!await p.evaluate(()=>window.__nieuwer),'wisselde vanzelf');
 eis((await P.sw(p)).actief===id(V1),'service worker wisselde vanzelf');
 // wat al bewaard was en niet veranderde, wordt niet nog eens gedownload
 const k=JSON.parse(fs.readFileSync(path.join(V2,'bouw.json'))).bestanden.find(f=>f.startsWith('sen.'));eis(P.S.log.filter(f=>f===k).length===1,'ongewijzigde bundel opnieuw gedownload');
 // een deel dat nu pas laadt hoort nog bij de oude versie
 await p.evaluate(()=>VVW.laad('hist'));
 await p.click(knop);await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V2),{timeout:15000});
 eis(await p.evaluate(()=>window.__nieuwer===2),'oude code in de nieuwe versie');eis(await p.evaluate(()=>document.getElementById('v_rot').style.display!=='none'),'niet terug op hetzelfde tabblad');await P.dataOk(p);}],
['app dicht geweest: de volgende keer openen is de nieuwe versie',async P=>{
 let p=await P.eerste();P.S.map=V2;await P.zoek(p);await p.waitForSelector(knop,{timeout:20000});await p.close();await new Promise(r=>setTimeout(r,500));
 p=await P.open();eis(await P.ver(p)===id(V2),'nog de oude versie');}],
['bij het openen meteen de nieuwe versie, zonder tik, op hetzelfde tabblad',async P=>{
 let p=await P.eerste();await P.data(p);await p.close();P.S.map=V2;const t=Date.now();
 p=await P.c.newPage();p.on('pageerror',e=>P.err.push(e.message));await p.goto(P.url+'#mijn');
 // heel soms (ca. 1%) laat de browser de oude service worker niet op tijd los: dan hoort de melding er te staan, en werkt een tik
 const al=await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar||(document.getElementById('vvwNieuw')&&!document.getElementById('vvwLaden')&&'knop'),id(V2),{timeout:15000}).then(h=>h.jsonValue());
 if(al==='knop'){console.log('  oude service worker liet niet los: via de melding');await p.click(knop);await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V2),{timeout:25000});return;}
 console.log('  nieuwe versie na openen: '+(Date.now()-t)+' ms');
 eis(await p.evaluate(()=>document.getElementById('v_mijn').style.display!=='none'),'niet terug op Mijn');await P.dataOk(p);
 await p.waitForTimeout(1500);eis(!await p.$(knop)&&!await p.$('#vvwLaden'),'melding of laadscherm bleef staan');
 // geen nieuwe versie: geen laadscherm
 await p.close();p=await P.c.newPage();await p.addInitScript(()=>{new MutationObserver(()=>{if(document.getElementById('vvwLaden'))window.__zag=1;}).observe(document,{childList:true,subtree:true});});
 await p.goto(P.url);await P.klaar(p);await p.waitForTimeout(2000);eis(!await p.evaluate(()=>window.__zag),'laadscherm zonder nieuwe versie');}],
['bij het openen al iets aangeraakt of via een link: niet vanzelf wisselen, wel de melding',async P=>{
 let p=await P.eerste();await p.close();P.S.map=V2;
 p=await P.c.newPage();await p.addInitScript(()=>document.addEventListener('readystatechange',()=>{if(document.readyState==='interactive')dispatchEvent(new Event('pointerdown'));}));await p.goto(P.url);await P.klaar(p);
 await p.waitForSelector(knop,{timeout:20000});await p.waitForTimeout(800);eis(await P.ver(p)===id(V1)&&!await p.$('#vvwLaden'),'wisselde terwijl je bezig was');
 await p.close();await new Promise(r=>setTimeout(r,500));P.S.map=V3;
 p=await P.open('#opkomst=ds1.t202701012000');await p.waitForSelector(knop,{timeout:20000});await p.waitForTimeout(800);eis(await P.ver(p)===id(V2),'wisselde tijdens een link');}],
['bij het openen met traag internet: na hooguit zes seconden gewoon verder, daarna de melding',async P=>{
 let p=await P.eerste();await p.close();P.S.map=V2;P.S.traag=/\/kern\./;p=await P.open();
 await p.waitForSelector('#vvwLaden',{timeout:5000});const t=Date.now();await p.waitForSelector('#vvwLaden',{state:'detached',timeout:9000});eis(Date.now()-t<7500,'laadscherm te lang');
 eis(await P.ver(p)===id(V1),'halve versie');P.S.traag=null;P.S.door();await p.waitForSelector(knop,{timeout:20000});await p.waitForTimeout(800);eis(await P.ver(p)===id(V1),'wisselde terwijl de app al open stond');}],
['de oude service worker is nog bezig: niet blijven hangen, de melding werkt daarna',async P=>{
 let p=await P.eerste();await p.close();P.S.map=V2;p=await P.c.newPage();await p.goto(P.url);await p.evaluate(()=>navigator.serviceWorker.controller.postMessage({type:'proef-bezet'}));await P.klaar(p);
 await p.waitForSelector(knop,{timeout:12000});eis(await P.ver(p)===id(V1)&&!await p.$('#vvwLaden'),'laadscherm bleef staan');
 await p.click(knop);await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V2),{timeout:25000});}],
['bij het openen een versie die niet start: één keer terug, niet blijven wisselen',async P=>{
 let p=await P.eerste();await P.data(p);await p.close();P.S.map=STUK;p=await P.c.newPage();let n=0;p.on('load',()=>n++);await p.goto(P.url);
 await wacht(()=>p.evaluate(()=>performance.getEntriesByType('navigation')[0].type==='reload'&&sessionStorage.getItem('vvw.autowissel')&&window.__appKlaar),'terug op de vorige',25000);
 await p.waitForTimeout(3000);eis(await P.ver(p)===id(V1),'niet terug op de vorige');eis(n<=4,'bleef herladen: '+n);eis(!await p.$('#vvwLaden'),'laadscherm bleef staan');await P.dataOk(p);}],
['afgebroken download en wifi-inlogpagina: de oude versie blijft heel, daarna lukt het alsnog',async P=>{
 let p=await P.eerste();P.S.map=V2;P.S.stuk=/\/kern\./;await P.zoek(p);await p.waitForTimeout(3000);
 let s=await P.sw(p);eis(s.actief===id(V1)&&!s.wacht&&!await p.$(knop),'halve versie werd klaargezet');
 P.S.dicht=true;await p.reload();await P.klaar(p);await P.raak(p);eis(await P.ver(p)===id(V1),'oude versie opent niet meer');await p.evaluate(()=>VVW.laad(['sen','mini']));
 P.S.dicht=false;P.S.stuk=null;P.S.log.length=0;await P.zoek(p);await p.waitForSelector(knop,{timeout:20000});eis(!P.S.log.some(f=>f.startsWith('start.')),'wat al goed binnen was, werd opnieuw gedownload');
 await p.click(knop);await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V2),{timeout:15000});}],
['twee tabbladen: het andere tabblad werkt door op de oude versie en krijgt een melding',async P=>{
 const p=await P.eerste(),q=await P.open();await P.raak(q);P.S.map=V2;await P.zoek(p);await p.waitForSelector(knop,{timeout:20000});
 await p.click(knop);await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V2),{timeout:15000});
 eis(await P.ver(q)===id(V1),'ander tabblad herlaadde vanzelf');await q.evaluate(()=>VVW.laad(['sen','mini','tactiek']));eis(await q.evaluate(()=>SEN.length>100),'oude bundel weg');
 await q.waitForSelector(knop,{timeout:8000});await q.click(knop);await q.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V2),{timeout:15000});}],
['een versie die niet start valt terug op de vorige, en de volgende werkt weer',async P=>{
 let p=await P.eerste();await P.data(p);P.S.map=STUK;await P.zoek(p);await p.waitForSelector(knop,{timeout:20000});await p.click(knop);
 await wacht(()=>P.err.some(e=>/nietBestaand/.test(e)),'de kapotte versie start'); // eerst dit: tot het herladen staat versie 1 er nog
 await p.waitForFunction(v=>window.VVW_BOUW&&VVW_BOUW.id===v&&window.__appKlaar,id(V1),{timeout:20000});await P.dataOk(p);P.err.length=0;
 await p.reload();await P.klaar(p);eis(await P.ver(p)===id(V1),'na herladen weer de kapotte versie');await P.raak(p);
 P.S.map=V3;await P.zoek(p);await wacht(async()=>(await P.sw(p)).wacht===id(V3),'volgende versie binnen');await p.close();await new Promise(r=>setTimeout(r,500));
 p=await P.open();eis(await P.ver(p)===id(V3),'volgende versie start niet');await P.dataOk(p);}],
['kapotte opslag zonder vorige versie: alles één keer opnieuw, gegevens blijven',async P=>{
 let p=await P.eerste();await P.data(p);
 await p.evaluate(async()=>{const n=(await caches.keys()).find(k=>k.startsWith('vvw-app-')),c=await caches.open(n);for(const q of await c.keys())if(/\/kern\./.test(q.url))await c.put(q.url,new Response('kapot(',{headers:{'content-type':'text/javascript'}}));});
 await p.reload();await wacht(()=>p.evaluate(()=>window.__appKlaar),'zelfherstel',25000);await P.dataOk(p);P.err.length=0;
 P.S.dicht=true;await p.reload();await P.klaar(p);}],
['kapotte opslag zonder internet: een knop, geen oneindig herladen',async P=>{
 const p=await P.eerste();await p.evaluate(async()=>{const n=(await caches.keys()).find(k=>k.startsWith('vvw-app-')),c=await caches.open(n);for(const q of await c.keys())if(/\/kern\./.test(q.url))await c.put(q.url,new Response('kapot(',{headers:{'content-type':'text/javascript'}}));});
 P.S.dicht=true;await p.reload();await p.waitForSelector('#laadfout',{timeout:15000});P.err.length=0;
 P.S.dicht=false;await p.click('#laadfout button');await wacht(()=>p.evaluate(()=>window.__appKlaar),'herstel zodra er weer internet is',25000);P.err.length=0;}],
['de supporterspagina opent ook met de app op dit toestel, met en zonder internet',async P=>{
 const p=await P.eerste(),q=await P.c.newPage();q.on('pageerror',e=>P.err.push(e.message));const ziet=()=>q.waitForFunction(()=>/Meisjes B, team 1/.test((document.getElementById('m')||{}).innerText||''),null,{timeout:10000});
 await q.goto(P.url+'supporter.html#mb-1');await ziet();await wacht(()=>p.evaluate(()=>caches.open('vvw-extra-1').then(c=>c.match('supporter.html')).then(r=>!!r)),'supporterspagina bewaard');
 P.S.dicht=true;await q.reload();await ziet();await p.reload();await P.klaar(p);}],
['gedeelde links openen meteen de goede training of aanval',async P=>{
 const link=async h=>{const c2=await b.newContext();await c2.route(blok,r=>r.abort());await c2.addInitScript(()=>localStorage.setItem('vvw.rol','trainer'));const p=await c2.newPage();p.on('pageerror',e=>P.err.push(e.message));await p.goto(P.url+h);await P.klaar(p);return p;};
 let p=await link('');const mini=await p.evaluate(async()=>{await VVW.laad('mini');setView('gen');gen();return encode();}),aanval=await p.evaluate(async()=>{await VVW.laad('tactiek');return 'aanval=Proef~MA1.PL4~b';});
 p=await link('#'+mini);eis(await p.evaluate(m=>document.getElementById('v_gen').style.display!=='none'&&encode()===m&&!!document.querySelector('#out .dr, #out [data-oid], #out section'),mini),'mini-link: '+mini);
 const sen=await p.evaluate(async()=>{await VVW.laad('sen');const d=SEN.filter(x=>senThVan(x).length).slice(0,3);return 'jstr=12~'+d.map(x=>senThVan(x)[0]+'.'+x.id+'.15').join('~');});
 p=await link('#'+sen);await p.waitForFunction(()=>document.querySelectorAll('#s_out .dr').length===3,null,{timeout:5000}).catch(()=>{throw new Error('J&S-link: '+sen);});
 p=await link('#'+aanval);eis(await p.evaluate(()=>!!window.aanvalView),'aanval-link');}],
['zonder internet staat Home er binnen een seconde, ook op een trage telefoon',async P=>{
 let p=await P.eerste();await p.close();P.S.dicht=true;p=await P.c.newPage();const cdp=await P.c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.goto(P.url);await P.klaar(p);const t=await p.evaluate(()=>Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime));console.log('  eerste beeld offline, 4x vertraagd: '+t+' ms');eis(t<1000,'eerste beeld na '+t+' ms');}]
];
const rij=PROEVEN.slice(0,-1);await Promise.all([1,2,3].map(async()=>{for(let x;(x=rij.shift());)await proef(...x);}));
await proef(...PROEVEN.at(-1)); // tijdmeting: zonder andere vensters ernaast
await Promise.race([b.close(),new Promise(r=>setTimeout(r,10000))]);fs.rmSync(T,{recursive:true,force:true});
console.log(mis?'\n'+mis+' mislukt':'\nBouwen en bijwerken in orde.');process.exit(mis?1:0);
