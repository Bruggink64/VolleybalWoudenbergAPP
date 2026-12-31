// Trainen op een laptop: de uitleg van de gekozen oefening staat naast de training en helemaal in beeld, ook naast de zijbalk.
module.exports=async({b,url,blok,stap})=>stap('Trainen op een laptop: uitleg van de oefening helemaal in beeld',async()=>{
 const c=await b.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
 try{await c.route(blok,r=>r.abort());await c.addInitScript(()=>{sessionStorage.setItem('vvw.spl','1');localStorage.setItem('vvw.rol','trainer');localStorage.setItem('vvw.senioren.bewaard',JSON.stringify([{name:'Dinsdag',t:9,v:2,n:10,items:[['wu','n4',10],['insp','n1',10],['vsrv','n9',15],['sideout','s3',20],['wed','n487',15]].map(x=>({th:x[0],id:x[1],min:x[2]}))}]));});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwNav,null,{timeout:30000});
  // het gaat hier om de indeling. Een nagebootste muisklik blijft op een drukke testcomputer soms hangen (31-12); echte klikken test trainen-nieuw.js
  const tik=async q=>{await p.waitForSelector(q,{timeout:15000});await p.evaluate(q=>document.querySelector(q).click(),q);};
  for(const v of ['gen','sen']){await p.evaluate(v=>setView(v),v);
   if(v==='sen')await tik('#v_sen .t2-bw');
   await tik('#v_'+v+' [data-t2=open][data-i="1"]');
   for(const w of [1280,1366,1456]){await p.setViewportSize({width:w,height:768});let r;
    for(let i=0;i<10;i++){if(i)await p.waitForTimeout(300);r=await p.evaluate(v=>{const o=document.getElementById(v==='gen'?'out':'s_out').getBoundingClientRect(),l=document.querySelector('#v_'+v+' .t2-les');return {rechts:Math.round(o.right),breed:o.width,naast:o.left>=l.getBoundingClientRect().right,t:[...l.querySelectorAll('.t2-r')].filter(x=>x.scrollWidth>x.clientWidth+1).length};},v);if(r.rechts<=w&&r.breed>200&&r.naast&&!r.t)break;}
    if(r.rechts>w||r.breed<=200||!r.naast||r.t)throw new Error(v+' op '+w+': '+JSON.stringify(r));}}
 }finally{await c.close();}});
