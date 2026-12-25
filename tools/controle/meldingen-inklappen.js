// Meer > Ontvangen meldingen: standaard de nieuwste 2, met een knop om de rest uit en weer in te klappen.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('ontvangen meldingen tonen er 2 en klappen uit',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwPush&&window.meerView,null,{timeout:30000});
  const zet=n=>p.evaluate(n=>{const L=Array.from({length:n},(_,i)=>({i:'m'+i,t:Date.now()-i*36e5,titel:'Melding '+(i+1),tekst:'Proef',url:'./#beheer',g:i>2}));
   vvwPush.inbox=()=>L;vvwPush.ongelezen=()=>L.filter(x=>!x.g).length;vvwPush.gelezen=()=>{L.forEach(x=>{x.g=true;});};setView('home');setView('meer');},n);
  const kaart='section[aria-labelledby="nlMeerO"]',knop=kaart+' [data-a="alles"]';
  const moet=async(rijen,tekst)=>{const r=await p.locator(kaart+' .nl-mt').count(),t=await p.locator(knop).count()?await p.textContent(knop):'';
   if(r!==rijen||t!==tekst)throw new Error('verwacht '+rijen+' meldingen en knop "'+tekst+'", kreeg '+r+' en "'+t+'"');};
  await zet(12);await moet(2,'Toon alle 12 meldingen');
  const badge=await p.textContent(kaart+' .nl-malles .nl-mbadge');if(badge!=='nog 1 nieuw')throw new Error('badge: '+badge);
  if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'-dicht.png'});
  await p.click(knop);await moet(12,'Minder tonen');
  if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'-open.png',fullPage:true});
  await p.click(knop);await moet(2,'Toon alle 12 meldingen');
  await p.click(knop);await zet(12);await moet(2,'Toon alle 12 meldingen'); // na weggaan weer ingeklapt
  await zet(2);await moet(2,'');
 }finally{await c.close();}
});
