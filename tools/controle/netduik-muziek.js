// Muziek onder Net-duik (netmuziek.js, spel.js): pas ophalen bij spelen, alleen tijdens het vliegen, knop en luidspreker, en de keuze blijft bewaard.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('Net-duik: muziek start en stopt met het vliegen',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  const fout=t=>{throw new Error(t);};let gehaald=0;
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const open=async()=>{const p=await c.newPage();p.on('request',r=>{if(/netduik\.mp3/.test(r.url()))gehaald++;});await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSpel&&window.vvwNetmuziek,null,{timeout:30000});
   await p.evaluate(()=>{const v=document.createElement('main');v.id='proef';v.style.cssText='position:fixed;inset:0;z-index:9998;background:#111;overflow:auto';v.innerHTML=vvwSpel.paneel('DS 3',{});document.body.prepend(v);});return p;};
  const speelt=(p,w,wat)=>p.waitForFunction(w=>vvwNetmuziek.staat().speelt===w,w,{timeout:8000}).catch(()=>fout(wat));
  const vlieg=p=>p.locator('#proef canvas').click({position:{x:60,y:300}}),knop='#proef .sp-muzb';
  let p=await open();if(gehaald)fout('muziek al opgehaald zonder te spelen');
  await p.click('#proef [data-spel=start]');await p.waitForFunction(()=>vvwNetmuziek.staat().klaar,null,{timeout:8000}).catch(()=>fout('muziek laadt niet'));
  if((await p.evaluate(()=>vvwNetmuziek.staat())).speelt)fout('muziek speelt al voor het vliegen');
  await vlieg(p);await speelt(p,true,'geen muziek tijdens het vliegen');
  if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/muziek.png'});
  await p.evaluate(()=>document.querySelector('#proef [data-spel=pauze]').click());await speelt(p,false,'muziek gaat door tijdens pauze');
  await vlieg(p);await speelt(p,true,'geen muziek na pauze');
  await speelt(p,false,'muziek gaat door na de netfout'); // de bal valt vanzelf
  await p.waitForSelector('#proef [data-spel=start]:visible');await p.click(knop);if(await p.getAttribute(knop,'aria-pressed')!=='false')fout('knop staat niet uit');
  await p.close();p=await open();const n=gehaald;await p.click('#proef [data-spel=start]');await vlieg(p);await p.waitForTimeout(300);
  if((await p.evaluate(()=>vvwNetmuziek.staat())).speelt||gehaald!==n)fout('keuze "uit" niet onthouden');
  await p.evaluate(()=>document.querySelector('#proef .sp-muzb').click());if(await p.getAttribute(knop,'aria-pressed')!=='true')fout('knop staat niet aan');
  await p.waitForFunction(()=>vvwSpel.staat().st==='over');await p.waitForSelector('#proef [data-spel=start]:visible');await p.click('#proef [data-spel=start]');await vlieg(p);await speelt(p,true,'muziek komt niet terug');
  await p.evaluate(()=>{const v=document.querySelector('#proef canvas'),r=v.getBoundingClientRect();v.onpointerdown({preventDefault(){},clientX:r.right-20,clientY:r.top+15});});await speelt(p,false,'luidspreker zet de muziek niet uit');
 }finally{await c.close();}
});
