// Meer > Weergave & meldingen: de schakelaars per soort zitten achter één regel Meldingen.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('meldingen per soort zitten achter één regel',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwMeer&&vvwMeer.toonMeldingen&&window.meerView,null,{timeout:30000});
  await p.evaluate(()=>{window.__s={a:true,b:false};vvwMeer.meldingen.forEach(m=>{m.zichtbaar=()=>false;});
   ['a','b'].forEach(i=>vvwMeer.meldingen.push({id:'proef'+i,titel:'Proef '+i,uitleg:'Uitleg',aan:()=>__s[i],zet:async x=>{__s[i]=x;}}));setView('meer');});
  const kaart='section[aria-labelledby="nlMeerW"]',regel=kaart+' .nl-msoort>summary',sw=i=>kaart+' [data-sw="proef'+i+'"]';
  const moet=async(open,tekst,wanneer)=>{const z=await p.locator(sw('a')).isVisible(),t=await p.textContent(regel);
   if(z!==open||!t.includes(tekst))throw new Error(wanneer+': open='+z+', tekst "'+t+'"');};
  await moet(false,'1 van de 2 staan aan','bij openen');
  if(!await p.locator(kaart+' [data-sw="thema"]').isVisible())throw new Error('Donker is niet zichtbaar');
  if(process.env.FOTO)await p.locator(kaart).screenshot({path:process.env.FOTO+'-soorten-dicht.png'});
  await p.click(regel);await moet(true,'1 van de 2','na een tik');
  await p.click(sw('b'));await p.waitForFunction(()=>/Alles staat aan/.test(document.querySelector('.nl-msoort>summary').textContent));
  await moet(true,'Alles staat aan','na een schakelaar'); // blijft open na opnieuw tekenen
  if(!await p.evaluate(()=>__s.a&&__s.b))throw new Error('de schakelaar zette niet de goede soort om');
  await p.evaluate(()=>{setView('home');setView('meer');});await moet(false,'Alles staat aan','na weggaan');
  await p.evaluate(()=>{setView('home');vvwMeer.toonMeldingen();});await moet(true,'Alles staat aan','via de knop Aanzetten bij Mijn');
 }finally{await c.close();}
});
