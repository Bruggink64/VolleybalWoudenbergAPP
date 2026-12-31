// tools/controle-pr.js – automatische controle bij elke pull request (.github/workflows/controle.yml), ook lokaal te draaien.
// Gebruik: node tools/controle-pr.js            (alle controles, ook de app in een browser openen; Playwright nodig)
//          node tools/controle-pr.js --zonder-browser
//          node tools/controle-pr.js --kort      (alleen elk scherm openen op telefoon en computer)
// Stopt met foutcode 1 als er iets mis is, zodat de pull request een rood kruisje krijgt.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
// de browser opent de gebouwde app (tools/bouw.mjs), precies zoals hij online komt. APP_MAP = een al gebouwde map controleren (publiceren.yml)
const APP=process.env.APP_MAP?path.resolve(process.env.APP_MAP):fs.mkdtempSync(path.join(require('os').tmpdir(),'vvw-app-'));
const fouten=[],info=[];
const fout=t=>fouten.push(t);

// 1. alle JavaScript-bestanden van de app zijn geldige code
const JS=fs.readdirSync(ROOT).filter(f=>f.endsWith('.js'));
for(const f of JS){try{new vm.Script(fs.readFileSync(path.join(ROOT,f),'utf8'),{filename:f});}catch(e){fout(f+': '+e.message);}}
info.push(JS.length+' JavaScript-bestanden gecontroleerd');

// 2. elk bestand dat index.html laadt bestaat
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const geladen=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]).filter(s=>!/^https?:/.test(s));
const later=(/data-later="([^"]+)"/.exec(html)||[,''])[1].split(/\s+/).filter(Boolean);
for(const f of geladen.concat(later))if(!fs.existsSync(path.join(ROOT,f.split('?')[0])))fout('index.html laadt '+f+', maar dat bestand bestaat niet');
// 1.56: groepen die later laden (data-lazy) moeten ook in data-later staan: dan bewaart sw.js ze (offline) en leest de proefversie ze
const lazy=((/data-lazy="([^"]+)"/.exec(html)||[,''])[1]).split('|').flatMap(x=>x.split(':')[1]?x.split(':')[1].trim().split(/\s+/):[]);
if(!lazy.includes('senioren.js'))fout('index.html: senioren.js staat niet in data-lazy (laadt dan voor iedereen bij het starten)');
for(const f of lazy)if(!later.includes(f))fout('index.html: '+f+' staat in data-lazy maar niet in data-later (dan niet offline)');
for(const m of html.matchAll(/<link[^>]+href="([^"]+)"/g))if(!/^(https?:|data:)/.test(m[1])&&!fs.existsSync(path.join(ROOT,m[1].split('?')[0])))fout('index.html verwijst naar '+m[1]+', maar dat bestand bestaat niet');

// 3. oefeningen Jeugd & Senioren: unieke id's, verplichte velden, posities, thema's
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
const laad=f=>vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),ctx,{filename:f});
['senioren.js','senioren-themas.js','data.js'].forEach(f=>{try{laad(f);}catch(e){fout(f+' laden: '+e.message);}});
const W=ctx.window,SEN=W.SEN||[];
if(!Array.isArray(SEN)||SEN.length<100)fout('senioren.js: lijst SEN ontbreekt of is te kort ('+(SEN.length||0)+')');
const ids=new Set();
for(const d of SEN){
 const w='senioren.js '+(d&&d.id||'?')+': ';
 if(!d||!d.id){fout('senioren.js: oefening zonder id');continue;}
 if(ids.has(d.id))fout(w+'id komt twee keer voor');ids.add(d.id);
 if(!d.t||typeof d.t!=='string')fout(w+'naam (t) ontbreekt');
 if(!Array.isArray(d.stappen)||!d.stappen.length)fout(w+'stappen ontbreken');
 if(!(d.min>0&&d.min<=90))fout(w+'minuten ('+d.min+') niet tussen 1 en 90');
 if(!Array.isArray(d.p))fout(w+'spelers (p) ontbreken');
 else d.p.forEach((p,i)=>{if(!Array.isArray(p)||!Array.isArray(p[2])||!p[2].length||p[2].some(q=>!Array.isArray(q)||q.length<2||q.some(v=>typeof v!=='number'||!isFinite(v))))fout(w+'speler '+(i+1)+' heeft ongeldige posities');});
 if(d.bal!=null&&(!Array.isArray(d.bal)||d.bal.some(q=>!Array.isArray(q)||q.some(v=>typeof v!=='number'||!isFinite(v)))))fout(w+'balbaan (bal) is ongeldig');
}
info.push(SEN.length+' oefeningen Jeugd & Senioren');
if(typeof W.senThVan==='function'){
 const K=new Set(W.SENTHK||[]);let zonder=0;
 for(const d of SEN){let t;try{t=W.senThVan(d);}catch(e){fout('senThVan('+d.id+'): '+e.message);continue;}
  if(!Array.isArray(t)||!t.length)zonder++;else t.forEach(x=>{if(!K.has(x))fout('senioren-themas.js '+d.id+': onbekend thema '+x);});}
 if(zonder)fout(zonder+' oefeningen Jeugd & Senioren hebben geen thema');
}else fout('senioren-themas.js: senThVan ontbreekt');

// 4. mini-oefeningen (data.js): elke oefening heeft een naam en een level
const VWX=W.VWX||{};const nMini=Object.keys(VWX).length;
if(nMini<50)fout('data.js: VWX ontbreekt of is te kort ('+nMini+')');
for(const [id,o] of Object.entries(VWX)){if(!o||!o.t)fout('data.js '+id+': naam (t) ontbreekt');}
info.push(nMini+' mini-oefeningen (VolleyWijzer)');

// 4b. kant-en-klare trainingen Jeugd & Senioren: bestaande oefeningen, bekende thema's, samen 90 minuten
try{laad('senioren-klaar.js');}catch(e){fout('senioren-klaar.js laden: '+e.message);}
for(const k of (W.SENKLAAR||[])){const w='senioren-klaar.js "'+k.t+'": ';let som=0;
 for(const [th,id,min] of k.i){som+=min;if(!(W.SENTHN||{})[th])fout(w+'onbekend thema '+th);if(!ids.has(id))fout(w+'oefening '+id+' bestaat niet');}
 if(som!==90)fout(w+'samen '+som+' minuten in plaats van 90');}
info.push((W.SENKLAAR||[]).length+' kant-en-klare trainingen Jeugd & Senioren');

// 5. de leerlijnteksten horen niet in de openbare code (ze staan in Firestore, alleen voor officiële trainers)
const ll=fs.readFileSync(path.join(ROOT,'leerlijn.js'),'utf8');
if(/const N=\[\s*\{id:'cmv1'/.test(ll)||/Plezier in bewegen en spelen/.test(ll))fout('leerlijn.js bevat weer de leerlijnteksten; die horen alleen in Firestore (leerlijn/inhoud)');

// 5b. app-bestanden voor op de telefoon (versie 1.0): manifest en versie.json zijn geldige JSON, iconen bestaan
for(const f of ['manifest.webmanifest','versie.json','package.json']){try{const j=JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
 if(f==='versie.json'&&(!j.versie||!Array.isArray(j.nieuw)))fout('versie.json: versie of nieuw ontbreekt');
 if(f==='manifest.webmanifest')(j.icons||[]).forEach(i=>{if(!fs.existsSync(path.join(ROOT,i.src)))fout('manifest: icoon '+i.src+' bestaat niet');});}
 catch(e){fout(f+': '+e.message);}}
// 5b2. nieuwtjes die nog in versie.json moeten (nieuw/*.txt, zie nieuw/LEESMIJ.md)
try{const {lees}=require('./versie.js');lees().forEach(n=>info.push('nieuwtje '+n.naam+' ('+n.soort+', '+n.regels.length+' regel(s))'));}catch(e){fout(e.message);}
// 5c. gedeelde hulpfuncties (util.js), opstelling (mijn-opst.js), poster (poster.js) en printstijl (print.css)
if(!fs.existsSync(path.join(ROOT,'print.css'))||!fs.readFileSync(path.join(ROOT,'print.css'),'utf8').includes('@media print'))fout('print.css ontbreekt of bevat geen @media print');
try{
 const mctx={location:{href:'https://example.test/'},document:{querySelector:()=>null,head:{appendChild:()=>{}},body:{appendChild:()=>{}},createElement:()=>({getContext:()=>null,style:{},setAttribute:()=>{},addEventListener:()=>{}})},localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}};
 mctx.window=mctx;vm.createContext(mctx);
 vm.runInContext(fs.readFileSync(path.join(ROOT,'util.js'),'utf8'),mctx,{filename:'util.js'});
 vm.runInContext(fs.readFileSync(path.join(ROOT,'mijn-opst.js'),'utf8'),mctx,{filename:'mijn-opst.js'});
 vm.runInContext(fs.readFileSync(path.join(ROOT,'poster.js'),'utf8'),mctx,{filename:'poster.js'});
 const V=mctx.window.VVW,O=mctx.window.vvwMijnOpst,P=mctx.window.vvwPoster;
 if(!V||typeof V.esc!=='function'||typeof V.get!=='function'||typeof V.put!=='function')fout('util.js: VVW-hulpfuncties ontbreken');
 if(!O||typeof O.veldHtml!=='function'||!O.veldHtml({SV:'Anna'},1,['Anna'],false).includes('Anna'))fout('mijn-opst.js: veldHtml werkt niet');
 if(!P||typeof P.wedstrijd!=='function'||typeof P.opstelling!=='function')fout('poster.js: vvwPoster ontbreekt');
}catch(e){fout('util.js/mijn-opst.js/poster.js: '+e.message);}

// sinds 1.30.1 zien alleen trainers en de beheerder de trainingen (util.js VVW.speler); de controles lopen als trainer
// sinds 1.56 laden Mini's, Jeugd & Senioren, tekenbord en 3D/aanval pas als ze nodig zijn (index.html data-lazy, VVW.laad):
// naar(p,v) opent een tabblad en wacht tot wat daarvoor nodig is geladen is
const naar=(p,v)=>p.evaluate(v=>{const w=window.VVW&&VVW.laadVoor?VVW.laadVoor(v):null;window.setView(v);return w?w.then(()=>1):0;},v);
const alsTrainer=()=>{try{localStorage.setItem('vvw.rol','trainer');}catch(e){}};
// loopt een stap vast, dan bleef de controle stil tot GitHub hem na 10 minuten afbrak, zonder te zeggen waar.
// Daarom na 4 minuten (normaal duurt het nog geen halve minuut) zelf stoppen, rood, met de stappen die nog bezig waren.
const bezig=new Set();
const waak=()=>setTimeout(()=>{info.forEach(t=>console.log('✓ '+t));fouten.forEach(t=>console.log('✗ '+t));
 console.log('✗ vastgelopen na 4 minuten; nog bezig: '+([...bezig].join(' | ')||'openen of sluiten van een venster'));process.exit(1);},240000).unref();
// 6. de app openen in een browser: geen JavaScript-fouten bij het laden en bij elk scherm
// wacht op alles, ook als er één mislukt (anders sluit de browser onder de rest vandaan), en geef daarna de fout door
const samen=async L=>{for(const x of await Promise.allSettled(L))if(x.status==='rejected')fout('browser: '+String(x.reason&&x.reason.message||x.reason).split('\n')[0]);};
async function browser(){
 let chromium;try{({chromium}=require('playwright'));}catch(e){fout('Playwright niet gevonden (npm i playwright), browsercontrole overgeslagen');return;}
 if(!process.env.APP_MAP)try{info.push(require('child_process').execFileSync(process.execPath,[path.join(__dirname,'bouw.mjs'),'--uit',APP],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim().split(':')[0]+' gebouwd');}catch(e){fout('bouwen mislukt: '+String(e.stderr||e.message).trim().split('\n').slice(0,8).join(' | '));return;}
 const http=require('http');
 const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
 const srv=http.createServer((q,r)=>{const f=path.join(APP,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));
  if(!f.startsWith(APP)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+srv.address().port+'/index.html';
 const b=await chromium.launch();
 try{
  // alles met een eigen browservenster loopt tegelijk: dat scheelt de helft van de tijd en er valt geen controle weg
  const schermen=[['telefoon',{width:390,height:844}],['computer',{width:1366,height:900}]].map(async([naam,vp])=>{
   bezig.add('app openen op '+naam);const p=await b.newPage({viewport:vp});const err=[];await p.addInitScript(alsTrainer);
   p.on('pageerror',e=>err.push(e.message));
   await p.goto(url,{waitUntil:'load'});
   await p.waitForFunction(()=>window.__appKlaar&&typeof window.setView==='function'&&typeof window.leerlijnView==='function',null,{timeout:30000});
   for(const v of ['gen','sen','rot','def','aanval','gf','leerlijn','mijn','mijntr','mijnoef','meer','privacy','historie','home']){
    try{await naar(p,v);await p.waitForTimeout(400);}catch(e){err.push('setView('+v+'): '+e.message);}
   }
   if(!await p.evaluate(()=>!!(window.SEN&&window.VWX&&window.vvwTeken&&window.aanvalView&&window.__a3)))err.push('na alle tabbladen is niet alles geladen');
   err.forEach(e=>fout('browser ('+naam+'): '+e));
   info.push('app geopend op '+naam+': '+(err.length?err.length+' fout(en)':'geen fouten'));
   await p.close();bezig.delete('app openen op '+naam);
  });
  await samen(process.argv.includes('--kort')?schermen:[...schermen,handelingen(b,url)]);
 }finally{await b.close();srv.close();}
}

// 7. echte handelingen nalopen (versie 1.0): training maken, bewaren, herladen en openen; venster sluit bij ander tabblad;
// offline werken; melding bij een laadfout; toegankelijkheid (axe, als axe-core geïnstalleerd is)
const extra=()=>{const d=path.join(__dirname,'controle');return fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith('.js')).sort().map(f=>path.join(d,f)):[];};
async function handelingen(b,url){
 const blok=/nevobo|googleapis|gstatic|web3forms|github|firestore|firebasedatabase|identitytoolkit|securetoken|cdnjs|openstreetmap|workers\.dev/;
 const stap=async(naam,fn)=>{bezig.add(naam);try{await fn();info.push(naam);}catch(e){fout(naam+': '+String(e&&e.message||e).split('\n')[0]);}finally{bezig.delete(naam);}};
 // los = stappen met een eigen venster, die naast de hoofdlijn (p) lopen; onderaan wordt op allemaal gewacht
 const los=[];
 const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(blok,r=>r.abort());
 const p=await ctx.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
 const klaar=()=>p.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
 // geladen bestanden: elke bundel telt als de bestanden die erin zitten
 const GROEP=JSON.parse(fs.readFileSync(path.join(APP,'bouw.json'),'utf8')).groepen;
 const js=async()=>(await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name.split('/').pop().split('?')[0]).filter(n=>/\.js$/.test(n)))).flatMap(n=>GROEP[n.split('.')[0]]||[n]);
 // bezoeker zonder rol en zonder eigen trainingen: geen Mini's en Jeugd & Senioren, en een trainingslink opent Home
 await stap('bezoeker zonder trainersrol ziet geen trainingen',async()=>{
  await p.goto(url);await klaar();
  await p.evaluate(()=>{setView('gen');});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>({gen:document.getElementById('v_gen').style.display!=='none',knop:!!document.getElementById('t_gen').offsetParent}));
  if(r.gen||r.knop)throw new Error('Mini’s nog zichtbaar');});
 // 1.84: foutmelder (foutmelder.js): één melding per fout, zonder persoonsgegevens, en geen melding bij geen internet
 los.push(stap('foutmelder: telt één keer, zonder persoonsgegevens',async()=>{
  const c2=await b.newContext();await c2.route(blok,r=>r.abort());await c2.addInitScript(()=>{window.__foutTest=1;});
  const q=await c2.newPage();await q.goto(url);await q.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
  const r=await q.evaluate(async()=>{const uit=[];window.vvwAnoniem.stuur=async(s,d)=>{uit.push(d[0].schrijf('R'));};
   const S=vvwFoutTest.schoon,basis=(await (await fetch('versie.json')).json()).versie,wacht=ms=>new Promise(r=>setTimeout(r,ms));
   const laat=(e)=>setTimeout(()=>{throw e;},0),eigen=e=>{e.stack=e.name+': x\n    at f ('+location.origin+'/app.js:12:34)';return e;};
   for(let i=0;i<3;i++)laat(eigen(new TypeError("Cannot read properties of undefined (reading 'Jan')")));
   Promise.reject(new TypeError('Failed to fetch'));
   const x=new TypeError('extensie');x.stack='TypeError: x\n    at chrome-extension://abc/x.js:1:1';laat(x);
   await wacht(4000);
   return {uit,basis,t:[S("(reading 'Jan')"),S("(reading 'spelers')"),S('Unexpected token J, "{"naam":"Jan"" is not valid JSON'),S('mail naar jan@test.nl mislukt'),S("'[data-x=\"Jan\"]' is not a valid selector"),
    S('teamspeler/mb1_Abcdef123 weg'),S('bel 0612345678'),S("undefined is not an object (evaluating 'a.b.c')")]};});
  await c2.close();
  const j=JSON.stringify(r.t);if(/Jan|jan@|06123|Abcdef/.test(j)||!/spelers/.test(r.t[1])||!/a\.b\.c/.test(r.t[7]))throw new Error('schoon: '+j);
  if(r.uit.length!==1)throw new Error(r.uit.length+' meldingen in plaats van 1: '+JSON.stringify(r.uit).slice(0,300));
  const f=r.uit[0].update.fields;if(f.plek.stringValue!=='app.js:12:34'||f.versie.stringValue!==r.basis||/Jan/.test(JSON.stringify(r.uit)))throw new Error(JSON.stringify(f));}));
 // 1.56: een bezoeker laadt de zware delen niet (Jeugd & Senioren, Mini's, tekenbord)
 await stap('bezoeker laadt senioren.js, data.js en teken.js niet',async()=>{
  const L=await js(),te=['senioren.js','senioren-app.js','stappen.js','data.js','minis-extra.js','teken.js'].filter(f=>L.includes(f));
  if(te.length||await p.evaluate(()=>!!(window.SEN||window.VWX)))throw new Error('toch geladen: '+te.join(', '));});
 // navigatie 1.54 voor een bezoeker: de knop Trainen heet Tactiek, zonder schakelaar Mini's | Jeugd & Sen | Tactiek
 await stap('bezoeker: onderbalk Home, Tactiek, Mijn, Meer; Tactiek opent 5-1 zonder schakelaar',async()=>{
  await p.evaluate(()=>setView('home'));await p.waitForTimeout(200);
  const d=await p.evaluate(()=>[...document.querySelectorAll('header .tabs>button')].filter(b=>b.offsetParent).map(b=>b.innerText.trim()).join('|'));
  if(d!=='Home|Tactiek|Mijn|Meer')throw new Error('onderbalk is '+d);
  await p.click('#t_trainen');await p.waitForTimeout(400);
  const r=await p.evaluate(()=>({rot:document.getElementById('v_rot').style.display!=='none',balk:!!document.getElementById('nlTrn').offsetParent}));
  if(!r.rot||r.balk)throw new Error(JSON.stringify(r));
  // Tactiek: 3D en aanval laden pas nu; Aanval werkt; nog steeds geen Jeugd & Senioren
  await naar(p,'aanval');await p.waitForTimeout(300);
  if(!await p.evaluate(()=>document.getElementById('v_aanval').innerHTML.length>100))throw new Error('aanval bleef leeg');
  if((await js()).includes('senioren.js'))throw new Error('senioren.js toch geladen');});
 await ctx.addInitScript(alsTrainer);
 await p.goto(url);await klaar();
 await stap('Jeugd & Senioren laadt pas bij openen, en vensters sluiten bij een ander tabblad',async()=>{
  // 1.56: Jeugd & Senioren is nog niet geladen; openen toont eerst "Even laden..." en daarna het tabblad
  if((await js()).includes('senioren.js')||await p.evaluate(()=>!!window.SEN))throw new Error('senioren.js al geladen bij het starten');
  await p.evaluate(()=>setView('sen'));
  const tussen=await p.evaluate(()=>({v:document.getElementById('v_sen').style.display!=='none',t:document.getElementById('v_sen').innerText+' '+document.getElementById('toast').innerText}));
  if(!tussen.v||!/Even laden/.test(tussen.t))throw new Error('geen "Even laden..." tijdens het laden: '+JSON.stringify(tussen));
  await p.waitForFunction(()=>window.SEN&&!!document.querySelector('#v_sen :is(.t2-kop,.t2-start,.t2-les)'),null,{timeout:15000}).catch(()=>{throw new Error('Jeugd & Senioren opent niet');});
  if(!await p.evaluate(()=>window.SEN&&SEN.length>100&&!!document.getElementById('s_out')))throw new Error('Jeugd & Senioren niet geladen');
  await p.evaluate(()=>setView('rot'));await p.waitForTimeout(200);
  if(await p.evaluate(()=>document.querySelectorAll('dialog[open]').length))throw new Error('venster bleef open');});
 await stap('mini-training maken, bewaren, herladen en openen',async()=>{
  await naar(p,'gen');await p.evaluate(()=>{document.getElementById('sname').value='Controle mini';saveCur();});
  const n=await p.evaluate(()=>JSON.parse(localStorage.getItem('vvw.trainingen')||'[]').length);if(n!==1)throw new Error(n+' bewaard');
  // na herladen is Mini's weer niet geladen: openen vanaf de lijst (zoals Home en Mijn trainingen) laadt eerst
  await p.reload();await klaar();await p.evaluate(()=>vvwOpenTraining('m',0));await p.waitForTimeout(300);
  if(!await p.evaluate(()=>document.querySelectorAll('#out .dr, #out [data-oid], #out section').length))throw new Error('training niet zichtbaar');});
 await stap('training Jeugd & Senioren maken en bewaren',async()=>{
  await naar(p,'sen');await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());senGen();});await p.waitForTimeout(300);
  const n=await p.evaluate(()=>document.querySelectorAll('#s_out .dr').length);if(n<3)throw new Error('maar '+n+' oefeningen');
  await p.evaluate(()=>{const i=document.getElementById('s_name');if(i)i.value='Controle J&S';senSave();});
  const m=await p.evaluate(()=>JSON.parse(localStorage.getItem('vvw.senioren.bewaard')||'[]').length);if(m!==1)throw new Error(m+' bewaard');});
 // toegankelijkheid in een eigen venster, met de trainingen die hierboven zijn bewaard (dan staan de lijsten niet leeg)
 const opslag=await ctx.storageState();
 let axe=null;try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 if(axe)los.push(stap('toegankelijkheid (WCAG A en AA) op alle tabbladen',async()=>{const fouten=[];
  const c4=await b.newContext({viewport:{width:390,height:844},storageState:opslag});await c4.route(blok,r=>r.abort());await c4.addInitScript(alsTrainer);
  const p=await c4.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
  for(const v of ['home','gen','sen','rot','def','aanval','gf','leerlijn','mijn','mijntr','mijnoef','meer','privacy','historie']){
   await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await naar(p,v);await p.waitForTimeout(400);
   // wachten tot de binnenkomst-animaties (beweging.js) klaar zijn: axe meet het contrast van de rustige pagina, niet van halfdoorzichtige kaarten
   await p.waitForFunction(()=>!document.getAnimations||document.getAnimations().every(a=>a.playState!=='running'||a.effect.getComputedTiming().iterations===Infinity),null,{timeout:4000}).catch(()=>{});
   if(!await p.evaluate(()=>!!window.axe))await p.evaluate(axe);
   const r=await p.evaluate(async v=>(await axe.run('#v_'+v+', header, nav',{runOnly:['wcag2a','wcag2aa']})).violations.map(x=>x.id+' ('+x.nodes.length+')'),v);
   r.forEach(x=>fouten.push(v+': '+x));}
  await c4.close();
  if(fouten.length)throw new Error(fouten.join(', '));}));
 else info.push('toegankelijkheid overgeslagen (npm i axe-core)');
 // navigatie 1.54: 4 knoppen, Trainen met schakelaar, laatste keuze onthouden, Meer en Privacyverklaring (echte klikken)
 await stap('onderbalk Home, Trainen, Mijn, Meer; schakelaar Mini’s | Jeugd & Sen | Tactiek; Meer en Privacyverklaring',async()=>{
  const dicht=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  const zicht=v=>p.evaluate(v=>{const e=document.getElementById('v_'+v);return !!e&&e.style.display!=='none';},v);
  await dicht();await p.evaluate(()=>setView('home'));await p.waitForTimeout(200);
  const d=await p.evaluate(()=>[...document.querySelectorAll('header .tabs>button')].filter(b=>b.offsetParent).map(b=>b.id).join('|'));
  if(d!=='t_home|t_trainen|t_mijn|t_meer')throw new Error('onderbalk is '+d);
  await p.click('#t_trainen');await p.waitForTimeout(400);await dicht();
  if(!await p.evaluate(()=>!!document.getElementById('nlTrn').offsetParent))throw new Error('schakelaar niet zichtbaar');
  await p.click('#nlTrn [data-v="tactiek"]');await p.waitForTimeout(400);
  if(!await zicht('rot')&&!await zicht('def')&&!await zicht('aanval'))throw new Error('Tactiek opent niet');
  await p.click('#nlTrn [data-v="gen"]');await p.waitForTimeout(400);await dicht();if(!await zicht('gen'))throw new Error('Mini’s opent niet');
  await p.click('#nlTrn [data-v="sen"]');await p.waitForTimeout(400);await dicht();if(!await zicht('sen'))throw new Error('Jeugd & Sen opent niet');
  if(await p.evaluate(()=>document.getElementById('t_trainen').className)!=='on')throw new Error('Trainen niet actief');
  await p.click('#t_meer');await p.waitForTimeout(400);
  if(!await zicht('meer')||!await p.evaluate(()=>!!document.querySelector('#v_meer [data-a="privacy"]')))throw new Error('Meer leeg');
  await p.click('#v_meer [data-a="privacy"]');await p.waitForTimeout(300);
  if(!await zicht('privacy')||await p.evaluate(()=>document.getElementById('t_meer').className)!=='on')throw new Error('Privacyverklaring opent niet');
  await p.click('#t_trainen');await p.waitForTimeout(400);await dicht();if(!await zicht('sen'))throw new Error('laatste keuze (Jeugd & Sen) niet onthouden');
  await p.evaluate(()=>setView('home'));});
 await stap('zaalweergave: openen, klok loopt, volgende/vorige, pauze, training gegeven, sluiten',async()=>{
  // mini-training (open training) in de zaal
  await p.evaluate(()=>{setView('gen');window.__zg=[];window.vvwTrainingGegeven=x=>__zg.push(x);vvwZaal.open({s:'m'});});
  const z=()=>p.evaluate(()=>({open:document.getElementById('hall').style.display==='block',klok:(document.getElementById('zlKlok')||{}).textContent,
   vg:(document.getElementById('zlVoortgang')||{}).textContent,pz:(document.getElementById('zlPauze')||{}).textContent}));
  let a=await z();if(!a.open||!/^Oefening 1 van \d+$/.test(a.vg))throw new Error('niet open: '+JSON.stringify(a));
  await p.waitForTimeout(1300);let b=await z();if(a.klok===b.klok)throw new Error('klok loopt niet ('+a.klok+')');
  await p.click('#zlVolgende');b=await z();if(!/^Oefening 2 /.test(b.vg))throw new Error('volgende werkt niet: '+b.vg);
  await p.click('#zlPauze');const k1=(await z()).klok;await p.waitForTimeout(1200);const c=await z();if(c.klok!==k1||c.pz!=='Hervat')throw new Error('pauze werkt niet');
  await p.click('#zlVorige');if(!/^Oefening 1 /.test((await z()).vg))throw new Error('vorige werkt niet');
  await p.keyboard.press('Escape');if((await z()).open)throw new Error('sluiten werkt niet');
  // bewaarde training Jeugd & Senioren: tot het eind, dan is hij gegeven en gaat het scherm dicht
  if(!await p.evaluate(()=>vvwZaal.open({s:'s',i:0,team:'Controle'})))throw new Error('bewaarde J&S-training opent niet');
  const n=+(await z()).vg.split(' van ')[1];for(let i=0;i<n;i++)await p.click('#zlVolgende');
  const g=await p.evaluate(()=>({g:window.__zg,open:vvwZaal.isOpen()}));
  if(g.open||g.g.length!==1||g.g[0].team!=='Controle'||!Object.keys(g.g[0].themas).length)throw new Error('afronden klopt niet: '+JSON.stringify(g));});
 // 1.59: rekenwerk van Home (Vandaag in De Camp, Kraker, seizoensteller) met nep-gegevens; de berichten zelf: tools/controle/voorpagina.js
 await stap('Home 1.59: rekenwerk Camp, Kraker en seizoensteller klopt',async()=>{
  const r=await p.evaluate(()=>{const C=HM.club,at=s=>Date.parse(s+':00+01:00'),f=[];const is=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))f.push(n+': '+JSON.stringify(a)+' i.p.v. '+JSON.stringify(b));};
   is('weekend vanaf maandag',C.weekendDagen(at('2026-12-21T19:00')),['2026-12-25','2026-12-26','2026-12-27']);
   is('weekend op zaterdag',C.weekendDagen(at('2026-12-19T14:20')),['2026-12-19','2026-12-20']);
   is('weekend op zondag',C.weekendDagen(at('2026-12-20T23:30')),['2026-12-20']);
   is('vorige week op maandag',C.vorigeWeek(at('2026-12-21T00:30')),['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20']);
   is('vorige week op donderdag (zomertijd-overgang)',C.vorigeWeek(at('2026-04-02T10:00')),['2026-03-23','2026-03-24','2026-03-25','2026-03-26','2026-03-27','2026-03-28','2026-03-29']);
   is('veld',[C.veldVan({veld:'2'}),C.veldVan({speelveld:'/accommodatie/sporthallen/de-camp/velden/3'}),C.veldVan({veld:'0b4c2f5e-1d2a-4c8e-9f00-123456789abc'}),C.veldVan({})],['Veld 2','Veld 3','','']);
   const camp='Sporthal De Camp',pw=(s,a,b,o)=>({t:at(s),a,b,zaal:camp,plaats:'Woudenberg',team:/Woudenberg (.+)$/.exec(/Woudenberg/.test(a)?a:b)[1],url:'#',...o});
   const uw=(s,a,b,sa,sb,sets)=>({t:at(s),a,b,sa,sb,sets,team:/Woudenberg (.+)$/.exec(/Woudenberg/.test(a)?a:b)[1],url:'#'});
   const D={p:[pw('2026-12-19T14:00','Woudenberg DS 3','VC X DS 4'),pw('2026-12-19T19:30','Woudenberg DS 1','Pellikaan DS 2'),pw('2026-12-19T15:00','Club Z MB 1','Woudenberg MB 1',{zaal:'Rumelaar',plaats:'Veenendaal'}),
     pw('2026-12-20T13:00','Woudenberg HS 1','Kinheim HS 1'),pw('2026-12-26T14:00','Atalante HS 4','Woudenberg HS 2',{zaal:'Atalante',plaats:'Vriezenveen'}),pw('2026-12-26T11:00','Woudenberg MB 1','Spivo MB 1')],
    u:[uw('2026-12-19T10:00','Woudenberg MC 1','VC V MC 2',3,1,'25-18, 22-25, 25-20, 25-16'),uw('2026-12-16T20:30','Sliedrecht HS 2','Woudenberg HS 1',2,3,'25-21, 20-25, 25-23, 22-25, 12-15'),
     uw('2026-12-19T14:00','Woudenberg DS 3','VC X DS 4',2,3,'25-23, 23-25, 25-22, 24-26, 13-15'),uw('2026-12-12T13:00','Woudenberg MC 1','Spivo MC 1',3,0,'25-10, 25-12, 25-14'),
     uw('2026-12-05T13:00','Woudenberg MC 1','Huizen MC 1',3,2,'25-10, 20-25, 25-14, 23-25, 15-9'),uw('2026-12-19T09:00','Woudenberg L5 1','Club Y L5 1',2,1,'15-10, 12-15, 15-11')]};
   const L=C.campLijst({p:D.p,u:D.u.filter(w=>w.team!=='DS 3')},at('2026-12-19T14:20'),{[at('2026-12-19T14:00')+'|DS 3']:{stand:[1,0],sets:[[25,23],[14,11]]}});
   is('camp: tijdlijn',L.map(x=>x.w.team+':'+x.st+(x.uit?' '+x.uit.join('-'):'')+(x.stand?' '+x.stand.join('-'):'')),['L5 1:klaar 2-1','MC 1:klaar 3-1','DS 3:live 1-0','DS 1:straks']);
   is('camp: geen thuiswedstrijden op maandag',C.campLijst(D,at('2026-12-21T19:00'),{}).length,0);
   is('camp: andere zaal (Nevobo) valt af',C.campLijst({p:D.p,u:D.u.filter(w=>w.team!=='DS 3')},at('2026-12-19T14:20'),{},w=>w.team==='DS 1'?{hal:'/accommodatie/sporthallen/elders',veld:''}:{hal:'/accommodatie/sporthallen/de-camp',veld:'Veld 1'}).map(x=>x.w.team+' '+x.veld),['L5 1 Veld 1','MC 1 Veld 1','DS 3 Veld 1']);
   const sl=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),poule=(team,l)=>{const r={},rij=l.map((x,i)=>[i+1,x[0],10,x[1],0,0,0,0,x[2]||'']);l.forEach((x,i)=>{r[sl(x[0])]=[i+1,l.length];});return {r,tabel:{team,naam:'',bij:1,rij}};};
   const P={'DS 1':poule('DS 1',[['Woudenberg DS 1',40],['Pellikaan DS 2',37],['A',30],['B',20],['C',10]]),'HS 1':poule('HS 1',[['Sliedrecht HS 2',40],['B HS',30],['C HS',28],['D HS',25],['E HS',20],['F HS',18],['G HS',15],['Woudenberg HS 1',12],['Kinheim HS 1',11],['H HS',5]]),
    'HS 2':poule('HS 2',[['A2',30],['B2',25],['C2',20],['D2',18],['E2',15],['F2',14],['Woudenberg HS 2',12],['Atalante HS 4',10]]),'MB 1':poule('MB 1',[['Spivo MB 1',30],['Woudenberg MB 1',28],['X',10],['Y',5],['Z',2],['Q',1]]),
    'MC 1':poule('MC 1',[['Woudenberg MC 1',30,'kampioen'],['VC V MC 2',20],['Spivo MC 1',10],['Huizen MC 1',5],['R',3],['T',1]])};
   const S={r:{},tabel:{},beker:[],eigenId:{}};Object.keys(P).forEach(t=>{S.r[t]=P[t].r;S.tabel[t]=P[t].tabel;});
   let k=C.kraker(D,S,at('2026-12-19T14:20'));is('kraker zaterdag',k&&[k.w.team,k.soort,k.ons.plek,k.zij.plek],['DS 1','Topper',1,2]);
   k=C.kraker(D,S,at('2026-12-21T19:00'));is('kraker maandag (komend weekend)',k&&[k.w.team,k.soort],['MB 1','Topper']);
   D.p.pop();k=C.kraker(D,S,at('2026-12-21T19:00'));is('degradatiekraker',k&&[k.w.team,k.soort,k.uitleg],['HS 2','Degradatiekraker','De onderste twee van de poule spelen tegen elkaar. Het verschil is 2 punten.']);
   is('geen kraker zonder stand',C.kraker(D,null,at('2026-12-21T19:00')),null);
   const t=C.seizoenTeller(D,S);
   is('seizoensteller',t&&[t.n,t.winst,t.sets,t.punten,t.kamp],[5,4,14,(25+22+25+25)+(21+25+23+25+15)+(25+23+25+24+13)+75+(25+20+25+23+15),['DS 1','MC 1']]);
   return f;});
  if(r.length)throw new Error(r.join('; '));});
 // 1.59: Home met nep-gegevens van de Nevobo op een speeldag (thuiswedstrijden) en op een maandag
 los.push(stap('Home 1.59: Vandaag in De Camp op een speeldag, clubnieuws over het weekend op maandag, geen zijwaarts scrollen',async()=>{
  const at=s=>Date.parse(s+':00+01:00'),rfc=t=>new Date(t).toUTCString();
  const rss=l=>'<?xml version="1.0"?><rss version="2.0"><channel>'+l.map(x=>'<item><title>'+x[1]+'</title><link>https://api.nevobo.nl/competitie/wedstrijden/'+x[0]+'</link><description>'+x[2]+'</description><pubDate>'+rfc(at(x[0]))+'</pubDate></item>').join('')+'</channel></rss>';
  const camp='Speellocatie: Sporthal De Camp, Camp 1, 3931AB Woudenberg';
  const PROG=rss([['2026-12-19T14:00','za 19 dec. 14:00: Woudenberg DS 3 - VC X DS 4',camp],['2026-12-19T16:00','za 19 dec. 16:00: Woudenberg HS 2 - Spirit HS 3',camp],
   ['2026-12-19T15:00','za 19 dec. 15:00: Club Z MB 1 - Woudenberg MB 1','Speellocatie: Sporthal Rumelaar, Rumelaarweg 1, 3906AB Veenendaal'],['2026-12-26T11:00','za 26 dec. 11:00: Woudenberg MB 1 - Spivo MB 1',camp]]);
  const RES=rss([['2026-12-19T10:00','Woudenberg MC 1 - VC V MC 2, Uitslag: 3-1','Setstanden: 25-18, 22-25, 25-20, 25-16'],['2026-12-16T20:30','Sliedrecht HS 2 - Woudenberg HS 1, Uitslag: 2-3','Setstanden: 25-21, 20-25, 25-23, 22-25, 12-15']]);
  for(const [naam,nu,vp] of [['speeldag',at('2026-12-19T14:20'),{width:390,height:844}],['maandag',at('2026-12-21T19:00'),{width:390,height:844}],['speeldag pc',at('2026-12-19T14:20'),{width:1440,height:900}]]){
   const c=await b.newContext({viewport:vp,serviceWorkers:'block',timezoneId:'Europe/Amsterdam',locale:'nl-NL',reducedMotion:'reduce'});
   await c.route(blok,r=>{const u=r.request().url();
    if(/nevobo\.nl\/export\/vereniging\/.*programma\.rss/.test(u))return r.fulfill({body:PROG,contentType:'application/rss+xml'});
    if(/nevobo\.nl\/export\/vereniging\/.*resultaten\.rss/.test(u))return r.fulfill({body:RES,contentType:'application/rss+xml'});
    return r.abort();});
   const q=await c.newPage();const fo=[];q.on('pageerror',e=>fo.push(e.message));await q.clock.install({time:nu});
   await q.goto(url);await q.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
   await q.waitForSelector('#v_home [data-klap=nieuws]>summary,#v_home .nw-z',{timeout:15000}).catch(()=>{});if(await q.$('#v_home [data-klap=nieuws]>summary'))await q.click('#v_home [data-klap=nieuws]>summary');
   await q.waitForFunction(()=>document.querySelector('#v_home .nw-z'),null,{timeout:15000}).catch(()=>{});
   const r=await q.evaluate(()=>({camp:[...document.querySelectorAll('#v_home .hm-tl-i')].map(x=>x.className.replace('hm-tl-i tl-','')+' '+x.querySelector('.hm-tl-t').textContent),
    tip:(document.querySelector('.hm-camp-tip')||{}).textContent||'',kop:(document.querySelector('.nw h3')||{}).textContent||'',nieuws:(document.querySelector('.nw')||{}).textContent||'',kpi:(document.querySelector('.nw-z')||{}).textContent||'',
    breed:document.documentElement.scrollWidth>innerWidth+1}));
   await c.close();
   if(fo.length)throw new Error(naam+': '+fo.join(', '));
   if(r.breed)throw new Error(naam+': pagina is breder dan het scherm');
   if(!/^Dit seizoen: 2 van de 2 wedstrijden gewonnen/.test(r.kpi))throw new Error(naam+': seizoenscijfers kloppen niet: '+r.kpi);
   if(naam!=='maandag'){
    if(r.camp.join('|')!=='klaar 10:00|bezig 14:00|straks 16:00')throw new Error(naam+': tijdlijn De Camp is '+r.camp.join('|'));
    if(!/HS 2/.test(r.tip))throw new Error(naam+': tip "moedig aan" ontbreekt');
   }else{
    if(r.camp.length)throw new Error('maandag: Vandaag in De Camp hoort er niet te staan');
    if(!/^(Heren 1 wint in vijf sets|Meiden C 1 wint van VC V MC 2)$/.test(r.kop)||!/VC V MC 2/.test(r.nieuws))throw new Error('maandag: clubnieuws klopt niet: '+r.nieuws);
   }
  }}));
 await stap('rotaties, verdediging, aanval en opstelling werken zonder fouten',async()=>{
  await p.evaluate(()=>{setView('rot');if(typeof setRot==='function')setRot(3);});await p.waitForTimeout(200);
  await p.evaluate(()=>{setView('def');if(typeof setDefMode==='function')setDefMode('attack_coverage');});await p.waitForTimeout(200);
  await p.evaluate(()=>{setView('aanval');});await p.waitForTimeout(200);
  if(!await p.evaluate(()=>document.getElementById('v_aanval').innerHTML.length>100))throw new Error('aanval bleef leeg');
  // Goed/fout: elke vergelijking heeft twee beelden, en bij een gat in het blok staat de midachter (PL2) achter dat gat
  await p.evaluate(()=>{setView('gf');});await p.waitForTimeout(200);
  const gf=await p.evaluate(()=>{const uit=[],G=window.vvwGf;G.lijst.forEach(v=>{G.zet(v.id,v.k);if(document.querySelectorAll('#v_gf svg.gf3').length!==2)uit.push(v.id+': geen twee beelden');
    ['goed','fout'].forEach(k=>{const m=G.model(v.id+':'+k);for(let f=0;f<1;f+=.05){m.items.forEach(i=>{if(!i.pos(f).every(isFinite))uit.push(v.id+' '+k+': plek');});if(!m.balls[0].at(f).every(isFinite))uit.push(v.id+' '+k+': bal');}});});
   const pl2=G.plek(G.kant(G.lijst.find(v=>v.id==='blok-gat'),'goed')._s.find(s=>s[0]==='PL2')[2],2.2);if(Math.abs(pl2[0]-324)>5)uit.push('midachter staat niet achter het gat');return uit;});
  if(gf.length)throw new Error('Goed/fout: '+gf.join(', '));
  const op=await p.evaluate(()=>window.vvwMijnOpst&&vvwMijnOpst.veldHtml({SV:'Anna'},1,['Anna'],false));
  if(!op||!op.includes('mj-veld')||!op.includes('Anna'))throw new Error('opstellingstekening ontbreekt');
  const pst=await p.evaluate(async()=>{
   const c1=await vvwPoster.maakWedstrijdCanvas({w:{a:'Woudenberg HS 1',b:'Keistad HS 2',team:'HS 1',t:Date.now(),plaats:'Woudenberg'}});
   const c2=await vvwPoster.maakOpstellingCanvas({team:'HS 1',opst:{SV:'Daan',LIB:'Sem'}},1);
   return c1.width===1080&&c1.height===1350&&c2.width===1080&&c2.height===1350;
  });
  if(!pst)throw new Error('posters tekenen mislukt');});
 // clubscherm voor de kantine-tv (clubtv.js): opent, doorloopt een hele ronde zonder fout en gaat weer dicht
 await stap('clubscherm voor de tv opent, wisselt en sluit',async()=>{
  await p.evaluate(()=>{location.hash='#clubscherm';});await p.waitForSelector('#clubtv .ct-s',{timeout:15000});
  for(let i=0;i<6;i++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(300);}
  if(!await p.evaluate(()=>[...document.querySelectorAll('#clubtv .ct-s h2')].pop().textContent))throw new Error('scherm bleef leeg');
  await p.keyboard.press('Escape');
  if(await p.evaluate(()=>!!document.getElementById('clubtv')||location.hash==='#clubscherm'))throw new Error('scherm bleef open');});
 await stap('offline: app opent zonder internet na de eerste keer',async()=>{
  await p.evaluate(()=>navigator.serviceWorker&&navigator.serviceWorker.ready);await p.waitForTimeout(2500);
  // ook de delen die pas later laden (Jeugd & Senioren, Mini's, 3D) komen offline uit de opslag
  await ctx.setOffline(true);await p.reload();await klaar();
  try{await p.evaluate(()=>VVW.laad(['sen','mini','tactiek']));await naar(p,'sen');await p.waitForTimeout(300);}finally{await ctx.setOffline(false);}
  if(await p.evaluate(()=>window.SEN.length)<100)throw new Error('oefeningen niet geladen');
  if(await p.evaluate(()=>!!document.getElementById('laadfout')))throw new Error('laadfout offline');});
 // laadfout: app.js komt niet binnen
 los.push((async()=>{
 const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c2.route(blok,r=>r.abort());await c2.route(/\/kern\.\w+\.js/,r=>r.abort());
 const p2=await c2.newPage();await p2.goto(url);
 await stap('bij een laadfout verschijnt "Opnieuw laden"',async()=>{await p2.waitForSelector('#laadfout',{timeout:15000});});
 await c2.close();
 })());
 // laadfout in een deel dat later laadt (senioren.js): ook dan "Opnieuw laden", geen eeuwige "Even laden..."
 los.push((async()=>{
 const c3=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c3.route(blok,r=>r.abort());await c3.route(/\/sen\.\w+\.js/,r=>r.abort());
 await c3.addInitScript(alsTrainer);const p3=await c3.newPage();await p3.goto(url);
 await stap('laadfout bij later laden (Jeugd & Senioren) geeft "Opnieuw laden"',async()=>{
  await p3.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});await p3.evaluate(()=>setView('sen'));
  await p3.waitForSelector('#laadfout',{timeout:15000});});
 await c3.close();
 })());
 // eigen controles per onderwerp (tools/controle/*.js, zie LEESMIJ.md daar)
 // hooguit vier van deze controles naast elkaar: met alles tegelijk (ruim twintig vensters) liep de browser op GitHub vaak vast
 const rij=extra();
 for(let i=0;i<4;i++)los.push((async()=>{for(let f;(f=rij.shift());)try{await require(f)({b,url,blok,stap,alsTrainer,naar,fout,info});}catch(e){fout(path.basename(f)+': '+String(e&&e.message||e).split('\n')[0]);}})());
 await samen(los);
 err.forEach(e=>fout('browser (handelingen): '+e));
 await ctx.close();
}

(async()=>{
 waak();
 if(!process.argv.includes('--zonder-browser'))await browser();
 info.forEach(t=>console.log('✓ '+t));
 if(fouten.length){console.log('\n'+fouten.length+' probleem/problemen:');fouten.forEach(t=>console.log('✗ '+t));process.exit(1);}
 console.log('\nAlles in orde.');
})();
