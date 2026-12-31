// Hulp bij Eigen oefening maken (hulp.js): AI-voorstel invullen, ongedaan maken en de terugval zonder AI. De Worker is nagebootst (eigen test: tools/test-meedenker.mjs).
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('AI-voorstel voor een eigen oefening',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  let kapot=false;const gezien=[];
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  await c.route('https://volleybalapp-meedenker.yannick-bruggink.workers.dev/**',r=>{
   const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
   const j=JSON.parse(r.request().postData());gezien.push(j);if(kapot)return r.fulfill({status:429,headers:H,body:'{}'});
   r.fulfill({status:200,headers:H,contentType:'application/json',body:JSON.stringify({naam:'Drie tegen <b>drie</b>',stappen:['Maak twee teams.','Speel over het net.'],tekening:j.oefening.tekeningen[0].split(' = ')[0],minuten:15})});});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.eigen&&window.vvwHulp&&window.vvwAnoniem,null,{timeout:30000});
  await p.evaluate(()=>{vvwAnoniem.sessie=async()=>({tok:'t'});eigen.open({soort:'sen'});});
  await p.click('.hulp2>summary');await p.fill('#hp_v','3 tegen 3 over het net, na elke aanval doordraaien');await p.click('.hp_ai');
  await p.waitForFunction(()=>/Voorstel ingevuld/.test(document.getElementById('hp_box').innerText),null,{timeout:15000});
  const i=await p.evaluate(()=>eigen.hulpInfo());if(i.t!=='Drie tegen <b>drie</b>'||!/Speel over het net/.test(i.tekst))throw new Error('niet ingevuld: '+JSON.stringify(i));
  const o=gezien[0].oefening;if(gezien[0].idToken!=='t'||!/doordraaien/.test(o.idee)||o.mini||!o.tekeningen.some(t=>t.startsWith('sj:'))||!o.tekeningen.some(t=>t.startsWith('oef:')))throw new Error('naar de AI: '+JSON.stringify(gezien[0]).slice(0,300));
  await p.evaluate(()=>vvwHulp.terug());if(/Drie tegen/.test(await p.evaluate(()=>eigen.hulpInfo().t||'')))throw new Error('ongedaan maken werkt niet');
  kapot=true;await p.fill('#hp_v','3 tegen 3 over het net');await p.click('.hp_ai');
  await p.waitForFunction(()=>/gratis limiet/.test(document.getElementById('hp_box').innerText)&&document.querySelector('#hp_box .hp_t'),null,{timeout:15000});
 }finally{await c.close();}
});
