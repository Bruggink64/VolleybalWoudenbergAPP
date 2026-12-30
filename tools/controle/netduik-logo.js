// Achtergrond van Net-duik: het clublogo komt uit logo.svg (scherp op elk formaat); zonder dat bestand blijft het spel werken met het logo uit de kop.
module.exports=async({b,url,blok,stap})=>stap('Net-duik toont het scherpe logo',async()=>{
 const beeld=async(zonder,vp,schaal,naam)=>{
  const c=await b.newContext({viewport:vp,deviceScaleFactor:schaal,serviceWorkers:'block'});
  try{
   await c.route(blok,r=>r.abort());if(zonder)await c.route('**/logo.svg',r=>r.abort());
   await c.addInitScript(()=>{Object.entries({'vvw.rol':'trainer','vvw.teams.toegewezen':'["MB 1"]','vvw.mijnteam':'[{"team":"MB 1","gid":"mb1"}]'}).forEach(([k,v])=>localStorage.setItem(k,v));});
   const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSpel&&window.vvwSpelers&&window.vvwFire&&window.vvwAcc&&window.vvwLeerlijn,null,{timeout:30000});
   await p.evaluate(()=>{vvwAcc.aan=()=>true;Object.assign(vvwSpelers,{mijnAanm:()=>[],laadMijn:async()=>[],status:()=>({})});
    Object.assign(vvwFire,{user:async()=>({uid:'u',bevestigd:true}),lees:async()=>null,schrijf:async()=>null,vraag:async()=>[],lijst:async()=>({documents:[]})});vvwSpel.naar();});
   await p.waitForSelector('.sp-wrap .sp-fsb',{timeout:8000});await p.locator('.sp-wrap .sp-fsb').click();await p.waitForSelector('.sp-wrap.sp-fs canvas');
   await p.locator('.sp-wrap [data-spel=start]').click({timeout:2000}).catch(()=>{});
   if(!zonder)await p.waitForFunction(()=>performance.getEntriesByName(new URL('logo.svg',location.href).href).length>0,null,{timeout:8000}).catch(()=>{throw new Error('logo.svg wordt niet geladen');});
   await p.waitForTimeout(400);
   if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/logo-'+naam+'.png'});
   return await p.evaluate(()=>{const k=document.querySelector('.sp-wrap canvas'),d=k.getContext('2d').getImageData(0,0,k.width,Math.round(k.height*.8)).data;let s=0;
    // scherpte: grootste sprong tussen twee pixels naast elkaar, opgeteld over het beeld
    for(let i=0;i<d.length-4;i+=4){const v=Math.abs(d[i]-d[i+4]);if(v>6)s++;}return s;});
  }finally{await c.close();}
 };
 const pc={width:1280,height:900},[nieuw,oud]=await Promise.all([beeld(false,pc,1.5,'pc'),beeld(true,pc,1.5,'pc-oud'),process.env.FOTO?beeld(false,{width:390,height:844},3,'telefoon'):0]);
 if(!oud||!nieuw)throw new Error('achtergrond is leeg');
 if(nieuw<oud*1.3)throw new Error('logo op de achtergrond is niet scherper dan het kleine logo: '+nieuw+' tegen '+oud);
 if(process.env.FOTO)console.log('scherpe randen',nieuw,'was',oud);
});
