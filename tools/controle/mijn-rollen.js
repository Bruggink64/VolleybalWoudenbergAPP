// Mijn met meer dan één rol: de rolknoppen (Trainer, Speler, Ouder) passen ook op een smalle telefoon. De nieuwe Mijn heeft een teamknop: mijn-nieuw.js.
module.exports=async({b,url,blok,stap})=>stap('Mijn: tekst past in de rolknoppen',()=>Promise.all(['0'].map(async v2=>{
 const c=await b.newContext({viewport:{width:320,height:700}});try{await c.route(blok,r=>r.abort());
  await c.addInitScript(v2=>{sessionStorage.setItem('vvw.spl','1');const L=localStorage;L.setItem('vvw.rol','beheerder');L.setItem('vvw.stijl2',v2);L.setItem('vvw.mijnteam',JSON.stringify([{team:'MB 1'}]));L.setItem('vvw.spelerteam','H 1');},v2);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSpelers,null,{timeout:30000});await p.evaluate(()=>setView('mijn'));await p.waitForSelector('.rs-seg button');
  // derde rol erbij zetten zoals een ouder die ziet, dan is het op zijn smalst
  const k=await p.evaluate(()=>{const s=document.querySelector('.rs-seg'),n=s.lastElementChild.cloneNode();n.textContent='Ouder';s.append(n);return [...s.children].map(x=>[x.textContent,x.scrollWidth<=x.clientWidth]);});
  if(k.length!==3||k.some(x=>!x[1]))throw new Error('stijl '+v2+': '+JSON.stringify(k));
 }finally{await c.close();}})));
