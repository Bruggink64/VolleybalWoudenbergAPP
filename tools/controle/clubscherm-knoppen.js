// De knoppen van het clubscherm (clubtv.js) en van de Net-duik-ranglijst op Home (home.js) mogen elkaar niet raken:
// de klik op een knop van het clubscherm kwam ook bij de ranglijst terecht en liep daar vast (december 2026).
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('knoppen van het clubscherm en van de ranglijst werken los van elkaar',async()=>{
 const c=await b.newContext({viewport:{width:1280,height:800}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage(),fouten=[];p.on('pageerror',e=>fouten.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwClubTop&&window.vvwFire,null,{timeout:30000});
  // ingelogd met vijf scores, zodat de ranglijst ook open kan
  await p.evaluate(()=>{const F=window.vvwFire;F.user=async()=>({uid:'u1',bevestigd:true});
   F.lijst=async(n,max)=>({documents:n==='spelclub'?[9,8,7,6,5].slice(0,max).map((s,i)=>({name:'spelclub/u'+(i+1),fields:{naam:{stringValue:'Speler '+i},score:{integerValue:s}}})):[]});
   const d=document.createElement('div');d.id='proef';d.innerHTML=vvwClubTop.html();document.body.appendChild(d);vvwClubTop.nieuw();});
  const knop='#proef .ct [data-ct]',klik=s=>p.evaluate(s=>document.querySelector(s).click(),s);
  await p.waitForSelector(knop,{state:'attached'});
  const tekst=async s=>p.textContent(s);
  // ranglijst dicht: een knop van het clubscherm verandert niets aan zichzelf of aan de lijst
  await p.evaluate(()=>{location.hash='#clubscherm';});await p.waitForSelector('#clubtv .ct-b',{state:'attached',timeout:15000});
  await klik('#clubtv [data-ct="volgende"]');
  const v=await p.evaluate(()=>{const k=document.querySelector('#clubtv [data-ct="volgende"]');return k.disabled+' '+k.textContent;});
  if(v!=='false Volgende')throw new Error('knop Volgende is na een klik: '+v);
  if(await tekst(knop)!=='Alle scores tonen')throw new Error('de ranglijst ging open door een knop van het clubscherm');
  // ranglijst open: sluiten van het clubscherm geeft geen fout
  await klik(knop);await p.waitForFunction(s=>document.querySelector(s).textContent==='Alleen de top 3 tonen',knop);
  await klik('#clubtv [data-ct="dicht"]');await p.waitForTimeout(200);
  if(fouten.length)throw new Error(fouten.join(' | '));
  if(await tekst(knop)!=='Alleen de top 3 tonen')throw new Error('de ranglijst klapte dicht door een knop van het clubscherm');
  await klik(knop);if(await tekst(knop)!=='Alle scores tonen')throw new Error('de ranglijst gaat zelf niet meer dicht');
 }finally{await c.close();}
});
