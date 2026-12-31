// De nieuwe pagina Meer van v2.0 (meer.js nieuw()), alleen met de nieuwe stijl. FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO,T={timeout:15000};let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const eis=(ok,t)=>{if(!ok)throw new Error(t);};
 const open=async(o,f)=>{const c=await b.newContext({viewport:o.pc?{width:1366,height:800}:{width:o.smal||390,height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');if(sessionStorage.getItem('klaar'))return;sessionStorage.setItem('klaar','1');
    const L=localStorage;L.setItem('vvw.rol','beheerder');L.setItem('vvw.stijl2',o.oud?'0':'1');L.setItem('vvw.thema',o.licht?'light':'dark');L.setItem('vvw.pwa.weg','1');},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwNav&&window.vvwTrain2&&window.vvwAlles&&window.vvwAcc&&window.meerView,null,{timeout:30000});
   if(o.in)await p.evaluate(()=>{vvwAcc.aan=()=>true;vvwAcc.voornaam=()=>'Mark';});await p.evaluate(()=>{window.vvwBeheerOpen=2;setView('meer');vvwMeer.ververs();});await p.waitForTimeout(300);await f(p);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');if(err.length)throw new Error(err.join('; '));}finally{await c.close();}};
 const foto=async(p,n)=>{if(F){await p.waitForTimeout(600);await p.screenshot({path:F+'/meer-'+n+'.png',fullPage:!/pc/.test(n)});}};
 const rij=[];const wacht=(n,f)=>rij.push([n,f]);
 wacht('nieuwe Meer: alles van de oude pagina is er nog, met weinig tekst',()=>open({in:1},async p=>{
  await foto(p,'telefoon');const w=await p.evaluate(()=>document.querySelector('.m3').innerText.split(/\s+/).length);eis(w<=65,w+' woorden');
  const heeft=await p.$$eval('#v_meer [data-a],#v_meer [data-sw]',L=>L.map(x=>x.dataset.a||x.dataset.sw));
  for(const x of ['acc','beheer','thema','stijl2','indelen','indelenm','historie','clubtv','idee','allesapp','tour','privacy','nieuw'])eis(heeft.includes(x),x+' ontbreekt');
  eis(/Mark/.test(await p.innerText('.m3-wie'))&&/2 open/.test(await p.innerText('[data-a=beheer]')),'account of open punten');
  // meldingen per soort blijven open na een tik; hulp klapt uit
  await p.click('.nl-msoort>summary');await p.waitForSelector('.nl-msoort [data-sw=wedstrijd]',T);await p.evaluate(()=>vvwMeer.ververs());eis(await p.isVisible('.nl-msoort [data-sw=wedstrijd]'),'meldingen klappen dicht');
  await p.click('.m3-d>summary:has-text("Hulp")');eis(await p.isVisible('text=Werkt de app zonder internet?'),'hulp');
  // thema en privacy
  await p.click('[data-sw=thema]');await p.waitForFunction(()=>document.documentElement.dataset.theme==='light',null,T);
  await p.click('[data-a=privacy]');await p.waitForSelector('.nl-priv',T);await p.click('.nl-mterug');await p.waitForSelector('.m3',T);
  // Alles in de app in een venster: openen gaat ernaartoe
  await p.click('[data-a=allesapp]');await p.click('#t2Dlg [data-al=rot]');await p.waitForFunction(()=>VVW.scherm.nu()==='rot'&&!document.querySelector('dialog[open]'),null,T);}));
 wacht('nieuwe Meer: zonder account eerst Inloggen, en terug naar de oude pagina',()=>open({},async p=>{
  eis(/^Inloggen/.test(await p.innerText('.m3-wie')),'geen Inloggen');await p.click('.m3-wie');await p.waitForSelector('.acc-dlg',T);await p.keyboard.press('Escape');
  await p.click('[data-sw=stijl2]');await p.waitForSelector('#nlMeerA',T);eis(!await p.$('.m3'),'nieuwe pagina blijft staan');await p.click('[data-sw=stijl2]');await p.waitForSelector('.m3',T);}));
 [['dark',390],['light',320],['light',0]].forEach(([th,smal])=>wacht('nieuwe Meer leesbaar ('+(th==='dark'?'donker':'licht')+', '+(smal||'pc')+')',()=>open({in:!smal,licht:th==='light',smal,pc:!smal},async p=>{
  if(!axe)return;await p.evaluate(axe);const uit=[];const kijk=async n=>{await p.waitForTimeout(300);const r=await p.evaluate(async()=>(await axe.run(document.querySelector('#t2Dlg[open]')||'body>:not(script)',{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,110)).join(' ; ')));if(r.length)uit.push(n+': '+r.join(', '));};
  await kijk('dicht');await p.$$eval('.m3 details',L=>L.forEach(x=>{x.open=true;}));await kijk('open');await p.click('[data-a=allesapp]');await kijk('alles');if(uit.length)throw new Error(uit.join(' | '));})));
 if(F)wacht('foto pc',()=>open({in:1,pc:1},p=>foto(p,'pc')));
 await Promise.all([0,1,2].map(async()=>{while(rij.length)await stap(...rij.shift());}));
};
