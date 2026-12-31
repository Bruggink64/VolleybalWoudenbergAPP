// Eén plek voor schermwissels en seintjes (schermen.js), en regels die voorkomen dat de oude aanpak terugkomt:
// geen stijlen in JavaScript, geen waarnemers op de hele pagina, geen bestanden om setView heen, geen losse kleuren in stijl2.css.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..');
module.exports=async({b,url,blok,stap,alsTrainer})=>{
 await stap('v2-regels: stijl in css, seintjes in plaats van pagina-waarnemers',async()=>{
  // wat er nu nog mag staan, met de reden; de lijst hoort korter te worden, niet langer
  const STIJL={'oudnieuw.js':'tijdelijk thema','poster.js':'stijl in de poster zelf'};
  const KIJK={'3d.js':'zoekt nieuwe veldtekeningen','zuinig.js':'zet animaties buiten beeld stil'};
  const mis=[];
  for(const f of fs.readdirSync(ROOT).filter(f=>f.endsWith('.js'))){
   const t=fs.readFileSync(path.join(ROOT,f),'utf8');
   if(!STIJL[f]&&/createElement\(\s*['"`]style['"`]\s*\)/.test(t))mis.push(f+': zet stijl in onderdelen.css of stijl2.css');
   if(!KIJK[f]&&/\.observe\(\s*document(\.(body|documentElement))?\s*,/.test(t))mis.push(f+': gebruik VVW.bij(...) uit schermen.js');
   if(/window\.setView\s*=(?!=)/.test(t))mis.push(f+': gebruik VVW.scherm.voor of .na uit schermen.js');}
  // in het nieuwe ontwerp staan kleuren alleen bij de vaste waarden (--naam: kleur)
  const css=fs.readFileSync(path.join(ROOT,'stijl2.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  for(const m of css.matchAll(/([\w-]+)\s*:\s*([^;{}]*(?:#[0-9a-f]{3,8}\b|rgba?\(|hsla?\()[^;{}]*)/gi))if(!m[1].startsWith('--'))mis.push('stijl2.css: losse kleur in '+m[0].trim().slice(0,60));
  if(mis.length)throw new Error(mis.join('; '));
 });
 await stap('schermen: wissel, terugknop, vensters en rol',async()=>{
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();const F=[];p.on('pageerror',e=>F.push(e.message));
  const nu=v=>p.waitForFunction(v=>VVW.scherm.nu()===v,v,{timeout:8000}).catch(()=>{throw new Error('verwacht scherm '+v);});
  const venster=n=>p.waitForFunction(n=>document.querySelectorAll('dialog[open]').length===n,n,{timeout:8000}).catch(()=>{throw new Error('verwacht '+n+' open vensters');});
  // terug.js rondt een stap in de geschiedenis later af dan het venster zelf: daarop wachten, niet op een vaste tijd
  const ov=n=>p.waitForFunction(n=>history.state&&(history.state.ov||0)===n,n,{timeout:8000}).catch(()=>{throw new Error('verwacht '+n+' vensters in de geschiedenis');});
  await p.goto(url);await p.waitForFunction(()=>window.__appKlaar);
  await p.evaluate(()=>{sessionStorage.setItem('vvw.spl','1');document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   window.__log=[];VVW.scherm.na.push((v,w)=>__log.push(w+'>'+v));VVW.bij('scherm',()=>__log.push('sein'));setView('meer');});
  await nu('meer');await p.waitForTimeout(50);
  const l=await p.evaluate(()=>__log.join());if(l!=='home>meer,sein')throw new Error('volgorde klopt niet: '+l);
  await p.evaluate(()=>setView('rot'));await nu('rot');
  // een venster telt als een stap: terug sluit eerst het venster, dan het scherm
  await p.evaluate(()=>{const d=document.createElement('dialog');d.id='proefD';d.textContent='proef';document.body.appendChild(d);d.showModal();});
  await venster(1);await ov(1);
  await p.goBack();await venster(0);await nu('rot');await p.waitForTimeout(50);
  await p.goBack();await nu('meer');await p.waitForTimeout(50);await p.goBack();await nu('home');await p.waitForTimeout(50);
  // zelf gesloten met Esc: de stap is weer weg, dus terug gaat meteen naar het vorige scherm
  await p.evaluate(()=>setView('def'));await nu('def');await p.evaluate(()=>document.getElementById('proefD').showModal());await venster(1);await ov(1);
  await p.keyboard.press('Escape');await venster(0);await ov(0);await p.goBack();await nu('home');
  // op een ander scherm tikken sluit open vensters
  await p.evaluate(()=>{document.getElementById('proefD').showModal();});await ov(1);await p.evaluate(()=>setView('meer'));await nu('meer');await venster(0);
  // training: knoppen en teamkeuze komen erbij zonder waarnemer op de hele pagina
  await p.evaluate(()=>setView('gen'));await p.waitForFunction(()=>document.querySelectorAll('#v_gen .dr').length>2&&[...document.querySelectorAll('#v_gen .dr')].every(d=>d.querySelector('.sug')),null,{timeout:30000}).catch(()=>{throw new Error('knop Opmerking ontbreekt bij Mini\'s');});
  // uitgelogd zonder eigen trainingen: meteen geen trainingen meer in beeld
  await p.evaluate(()=>{localStorage.removeItem('vvw.rol');localStorage.removeItem('sgAdmin');['vvw.trainingen','vvw.senioren.bewaard','vvw.eigen','vvw.mijnteam'].forEach(k=>localStorage.removeItem(k));});
  await nu('home');if(!await p.evaluate(()=>document.documentElement.classList.contains('vvw-sp')))throw new Error('trainersknoppen blijven staan na uitloggen');
  if(F.length)throw new Error('fout in de pagina: '+F[0]);
  await c.close();
 });
};
