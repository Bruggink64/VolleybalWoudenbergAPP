// Het menu ⋯ bij een geopende oefening moet helemaal binnen het scherm vallen (januari 2027: viel op de telefoon links buiten beeld).
module.exports=async({b,url,blok,stap})=>stap('menu met de drie puntjes valt binnen het scherm',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 try{
  await c.route(blok,r=>r.abort());
  await c.addInitScript(()=>{sessionStorage.setItem('vvw.spl','1');const L=localStorage;L.setItem('vvw.rol','beheerder');L.setItem('vvw.stijl2','1');L.setItem('vvw.pwa.weg','1');
   L.setItem('vvw.senioren.bewaard',JSON.stringify([{name:'Proef',t:9,v:2,n:10,items:[{th:'wu',id:'n4',min:10},{th:'insp',id:'n1',min:10}]}]));});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwTrain2,null,{timeout:30000});
  for(const v of ['gen','sen']){
   await p.setViewportSize({width:390,height:844});await p.evaluate(v=>setView(v),v);if(v==='sen')await p.click('.t2-bw');
   await p.click('#v_'+v+' [data-t2=open][data-i="1"]');await p.click('.t2-open .dr.t2-nu .owmenu summary');
   for(const w of [320,390,820]){
    await p.setViewportSize({width:w,height:844});
    const r=await p.evaluate(()=>{const e=document.querySelector('.t2-open .owmenu[open] .owlist').getBoundingClientRect();return {links:Math.round(e.left),rechts:Math.round(e.right),breed:innerWidth};});
    if(r.links<0||r.rechts>r.breed)throw new Error(v+' '+JSON.stringify(r));}
   await p.click('[data-t2=dicht]');}
 }finally{await c.close();}
});
