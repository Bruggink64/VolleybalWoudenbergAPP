// Aanval > Combinaties: het veld staat boven de keuzes en blijft in beeld terwijl je kiest; online bewaren alleen voor de beheerder.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('Combinaties: veld blijft in beeld bij het kiezen',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwTrain2,null,{timeout:30000});
  await p.evaluate(()=>setView('aanval'));await p.click('[data-tk=combi]');await p.waitForSelector('.av-rij select',{timeout:15000});
  const veld=()=>p.evaluate(()=>{const r=[...document.querySelectorAll('.av-rij')].pop();r.scrollIntoView({block:'center'});
   const v=document.querySelector('#avAnim2 .av-stage').getBoundingClientRect(),k=r.getBoundingClientRect();return {boven:v.top,onder:v.bottom,keuze:k.top};});
  const v=await veld();if(v.boven<-1||v.onder>v.keuze)throw new Error('veld niet in beeld boven de laatste aanvaller: '+JSON.stringify(v));
  await p.selectOption('.av-rij:last-of-type [data-k=code]','83');
  await p.waitForFunction(()=>window.__aanval.state().blokken[1].P.sig.includes('AC83')&&window.__aanval.state().blokken[1].vis,null,{timeout:5000});
  if(await p.$('#avOnline button'))throw new Error('knop voor de beheerder staat er bij een trainer');
 }finally{await c.close();}
});
