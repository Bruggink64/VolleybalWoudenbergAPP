// Trainen op een laptop: de uitleg van de gekozen oefening (derde kolom) staat helemaal in beeld, ook naast de zijbalk.
module.exports=async({b,url,blok,stap})=>stap('Trainen op een laptop: uitleg van de oefening helemaal in beeld',async()=>{
 const c=await b.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
 try{await c.route(blok,r=>r.abort());await c.addInitScript(()=>{sessionStorage.setItem('vvw.spl','1');localStorage.setItem('vvw.rol','trainer');});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwNav,null,{timeout:30000});
  for(const w of [1280,1366,1456])for(const v of ['gen','sen']){await p.setViewportSize({width:w,height:768});await p.evaluate(v=>setView(v),v);
   // meteen na het verschuiven van het venster klopt de indeling even niet: tot 3 s wachten tot het past
   let r;for(let i=0;i<10;i++){if(i)await p.waitForTimeout(300);r=await p.waitForFunction(v=>{const d=document.querySelector('#v_'+v+' .owdetail');if(!d||!d.offsetWidth)return null;const g=d.getBoundingClientRect(),t=[...document.querySelectorAll('#v_'+v+' .dr')].filter(x=>x.offsetWidth&&x.scrollWidth>x.clientWidth+1).length;return {rechts:Math.round(g.right),t};},v,{timeout:8000}).then(h=>h.jsonValue());if(r.rechts<=w&&!r.t)break;}
   if(r.rechts>w)throw new Error(v+' op '+w+': uitleg loopt '+(r.rechts-w)+' px uit beeld');if(r.t)throw new Error(v+' op '+w+': '+r.t+' oefeningen passen niet in hun kaart');}
 }finally{await c.close();}});
