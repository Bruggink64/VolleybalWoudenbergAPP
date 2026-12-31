// Tactiek > 5-1: de tekst van de zes rotatieknoppen past in de knop, op telefoon, tablet en pc.
module.exports=async({b,url,blok,stap})=>stap('Tactiek: tekst past in de rotatieknoppen',async()=>{
 const c=await b.newContext({reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
 try{await c.route(blok,r=>r.abort());await c.addInitScript(()=>{sessionStorage.setItem('vvw.spl','1');localStorage.setItem('vvw.rol','trainer');localStorage.setItem('vvw.gf','blok-moment');});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwNav,null,{timeout:30000});await p.evaluate(()=>setView('rot'));await p.waitForSelector('.tk-rot button');
  for(const w of [360,390,700,768,1000,1180,1280,1366,1920]){await p.setViewportSize({width:w,height:800});await p.waitForTimeout(60);
   const f=await p.evaluate(()=>[...document.querySelectorAll('.tk-rot button')].filter(x=>{const g=x.getBoundingClientRect();return !g.width||[x].some(e=>{const r=document.createRange();r.selectNodeContents(e);const t=r.getBoundingClientRect();return t.right>g.right-4||t.left<g.left+4||t.height>40;});}).length);
   if(f)throw new Error(f+' knoppen lopen over op '+w+' px');}
  // een onderdeel dat niet meer bestaat (Springmoment) was hier als laatste bekeken: dan gewoon het eerste
  await p.evaluate(()=>setView('gf'));await p.waitForFunction(()=>document.getElementById('gfTitel')?.textContent==='Blok sluiten',null,{timeout:15000});
 }finally{await c.close();}});
