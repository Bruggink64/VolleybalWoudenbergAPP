// tools/controle-pr.js – automatische controle bij elke pull request (.github/workflows/controle.yml), ook lokaal te draaien.
// Gebruik: node tools/controle-pr.js            (alle controles, ook de app in een browser openen; Playwright nodig)
//          node tools/controle-pr.js --zonder-browser
// Stopt met foutcode 1 als er iets mis is, zodat de pull request een rood kruisje krijgt.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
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
for(const f of ['manifest.webmanifest','versie.json']){try{const j=JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
 if(f==='versie.json'&&(!j.versie||!Array.isArray(j.nieuw)))fout('versie.json: versie of nieuw ontbreekt');
 if(f==='manifest.webmanifest')(j.icons||[]).forEach(i=>{if(!fs.existsSync(path.join(ROOT,i.src)))fout('manifest: icoon '+i.src+' bestaat niet');});}
 catch(e){fout(f+': '+e.message);}}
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
// 6. de app openen in een browser: geen JavaScript-fouten bij het laden en bij elk scherm
async function browser(){
 let chromium;try{({chromium}=require('playwright'));}catch(e){fout('Playwright niet gevonden (npm i playwright), browsercontrole overgeslagen');return;}
 const http=require('http');
 const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
 const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+srv.address().port+'/index.html';
 const b=await chromium.launch();
 try{
  for(const [naam,vp] of [['telefoon',{width:390,height:844}],['computer',{width:1366,height:900}]]){
   const p=await b.newPage({viewport:vp});const err=[];await p.addInitScript(alsTrainer);
   p.on('pageerror',e=>err.push(e.message));
   await p.goto(url,{waitUntil:'load'});
   await p.waitForFunction(()=>window.__appKlaar&&typeof window.setView==='function'&&typeof window.leerlijnView==='function',null,{timeout:30000});
   for(const v of ['gen','sen','rot','def','aanval','leerlijn','mijn','mijntr','mijnoef','meer','privacy','home']){
    try{await naar(p,v);await p.waitForTimeout(400);}catch(e){err.push('setView('+v+'): '+e.message);}
   }
   if(!await p.evaluate(()=>!!(window.SEN&&window.VWX&&window.vvwTeken&&window.aanvalView&&window.__a3)))err.push('na alle tabbladen is niet alles geladen');
   err.forEach(e=>fout('browser ('+naam+'): '+e));
   info.push('app geopend op '+naam+': '+(err.length?err.length+' fout(en)':'geen fouten'));
   await p.close();
  }
  await handelingen(b,url);
 }finally{await b.close();srv.close();}
}

// 7. echte handelingen nalopen (versie 1.0): training maken, bewaren, herladen en openen; venster sluit bij ander tabblad;
// offline werken; melding bij een laadfout; toegankelijkheid (axe, als axe-core geïnstalleerd is)
async function handelingen(b,url){
 const blok=/nevobo|googleapis|gstatic|web3forms|github|firestore|identitytoolkit|securetoken|cdnjs|openstreetmap/;
 const stap=async(naam,fn)=>{try{await fn();info.push(naam);}catch(e){fout(naam+': '+String(e&&e.message||e).split('\n')[0]);}};
 const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(blok,r=>r.abort());
 const p=await ctx.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
 const klaar=()=>p.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
 const js=()=>p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name.split('/').pop().split('?')[0]).filter(n=>/\.js$/.test(n)));
 // bezoeker zonder rol en zonder eigen trainingen: geen Mini's en Jeugd & Senioren, en een trainingslink opent Home
 await stap('bezoeker zonder trainersrol ziet geen trainingen',async()=>{
  await p.goto(url);await klaar();
  await p.evaluate(()=>{setView('gen');});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>({gen:document.getElementById('v_gen').style.display!=='none',knop:!!document.getElementById('t_gen').offsetParent}));
  if(r.gen||r.knop)throw new Error('Mini’s nog zichtbaar');});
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
 await stap('venster "Training maken" opent de eerste keer en sluit bij een ander tabblad',async()=>{
  // 1.56: Jeugd & Senioren is nog niet geladen; openen toont eerst "Even laden..." en daarna het tabblad
  if((await js()).includes('senioren.js')||await p.evaluate(()=>!!window.SEN))throw new Error('senioren.js al geladen bij het starten');
  await p.evaluate(()=>setView('sen'));
  const tussen=await p.evaluate(()=>({v:document.getElementById('v_sen').style.display!=='none',t:document.getElementById('v_sen').innerText+' '+document.getElementById('toast').innerText}));
  if(!tussen.v||!/Even laden/.test(tussen.t))throw new Error('geen "Even laden..." tijdens het laden: '+JSON.stringify(tussen));
  await p.waitForFunction(()=>!!document.querySelector('#stDlg[open]'),null,{timeout:15000}).catch(()=>{throw new Error('venster ging niet open');});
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
  if(!await zicht('meer')||!await p.evaluate(()=>/Privacyverklaring/.test(document.getElementById('v_meer').innerText)))throw new Error('Meer leeg');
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
 await stap('rotaties, verdediging, aanval en opstelling werken zonder fouten',async()=>{
  await p.evaluate(()=>{setView('rot');if(typeof setRot==='function')setRot(3);});await p.waitForTimeout(200);
  await p.evaluate(()=>{setView('def');if(typeof setDefMode==='function')setDefMode('attack_coverage');});await p.waitForTimeout(200);
  await p.evaluate(()=>{setView('aanval');});await p.waitForTimeout(200);
  if(!await p.evaluate(()=>document.getElementById('v_aanval').innerHTML.length>100))throw new Error('aanval bleef leeg');
  const op=await p.evaluate(()=>window.vvwMijnOpst&&vvwMijnOpst.veldHtml({SV:'Anna'},1,['Anna'],false));
  if(!op||!op.includes('mj-veld')||!op.includes('Anna'))throw new Error('opstellingstekening ontbreekt');
  const pst=await p.evaluate(async()=>{
   const c1=await vvwPoster.maakWedstrijdCanvas({w:{a:'Woudenberg HS 1',b:'Keistad HS 2',team:'HS 1',t:Date.now(),plaats:'Woudenberg'}});
   const c2=await vvwPoster.maakOpstellingCanvas({team:'HS 1',opst:{SV:'Daan',LIB:'Sem'}},1);
   return c1.width===1080&&c1.height===1350&&c2.width===1080&&c2.height===1350;
  });
  if(!pst)throw new Error('posters tekenen mislukt');});
 await stap('offline: app opent zonder internet na de eerste keer',async()=>{
  await p.evaluate(()=>navigator.serviceWorker&&navigator.serviceWorker.ready);await p.waitForTimeout(2500);
  // ook de delen die pas later laden (Jeugd & Senioren, Mini's, 3D) komen offline uit de opslag
  await ctx.setOffline(true);await p.reload();await klaar();
  try{await p.evaluate(()=>VVW.laad(['sen','mini','tactiek']));await naar(p,'sen');await p.waitForTimeout(300);}finally{await ctx.setOffline(false);}
  if(await p.evaluate(()=>window.SEN.length)<100)throw new Error('oefeningen niet geladen');
  if(await p.evaluate(()=>!!document.getElementById('laadfout')))throw new Error('laadfout offline');});
 let axe=null;try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 if(axe)await stap('toegankelijkheid (WCAG A en AA) op alle tabbladen',async()=>{const fouten=[];
  for(const v of ['home','gen','sen','rot','def','aanval','leerlijn','mijn','mijntr','mijnoef','meer','privacy']){
   await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await naar(p,v);await p.waitForTimeout(400);
   // wachten tot de binnenkomst-animaties (beweging.js) klaar zijn: axe meet het contrast van de rustige pagina, niet van halfdoorzichtige kaarten
   await p.waitForFunction(()=>!document.getAnimations||document.getAnimations().every(a=>a.playState!=='running'||a.effect.getComputedTiming().iterations===Infinity),null,{timeout:4000}).catch(()=>{});
   if(!await p.evaluate(()=>!!window.axe))await p.evaluate(axe);
   const r=await p.evaluate(async v=>(await axe.run('#v_'+v+', header, nav',{runOnly:['wcag2a','wcag2aa']})).violations.map(x=>x.id+' ('+x.nodes.length+')'),v);
   r.forEach(x=>fouten.push(v+': '+x));}
  if(fouten.length)throw new Error(fouten.join(', '));});
 else info.push('toegankelijkheid overgeslagen (npm i axe-core)');
 err.forEach(e=>fout('browser (handelingen): '+e));
 await ctx.close();
 // laadfout: app.js komt niet binnen
 const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c2.route(blok,r=>r.abort());await c2.route(/\/app\.js/,r=>r.abort());
 const p2=await c2.newPage();await p2.goto(url);
 await stap('bij een laadfout verschijnt "Opnieuw laden"',async()=>{await p2.waitForSelector('#laadfout',{timeout:15000});});
 await c2.close();
 // laadfout in een deel dat later laadt (senioren.js): ook dan "Opnieuw laden", geen eeuwige "Even laden..."
 const c3=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c3.route(blok,r=>r.abort());await c3.route(/\/senioren\.js/,r=>r.abort());
 await c3.addInitScript(alsTrainer);const p3=await c3.newPage();await p3.goto(url);
 await stap('laadfout bij later laden (Jeugd & Senioren) geeft "Opnieuw laden"',async()=>{
  await p3.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});await p3.evaluate(()=>setView('sen'));
  await p3.waitForSelector('#laadfout',{timeout:15000});});
 await c3.close();
}

(async()=>{
 if(!process.argv.includes('--zonder-browser'))await browser();
 info.forEach(t=>console.log('✓ '+t));
 if(fouten.length){console.log('\n'+fouten.length+' probleem/problemen:');fouten.forEach(t=>console.log('✗ '+t));process.exit(1);}
 console.log('\nAlles in orde.');
})();
