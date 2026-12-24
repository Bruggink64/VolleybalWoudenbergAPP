// Samengevoegde oefeningen (tools/samenvoegen.py): een oude gedeelde link moet de oefening openen die bleef.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('oude oefening in een gedeelde training opent de samengevoegde oefening',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url+'#jstr=12~wed.n31.15~insp.n68.10~wed.n487.15');
  await p.waitForFunction(()=>window.senAPI&&senAPI.T.items.length===3,null,{timeout:15000});
  const r=await p.evaluate(()=>({ids:senAPI.T.items.map(x=>x.d&&x.d.id),weg:Object.entries(window.SENWEG||{}).filter(([w,h])=>SEN.some(d=>d.id===w)||!SEN.some(d=>d.id===h)).map(x=>x[0])}));
  if(r.ids.join()!=='n487,n191,n487')throw new Error('gekregen: '+r.ids.join());
  if(r.weg.length)throw new Error('SENWEG klopt niet voor '+r.weg.join(', '));
 }finally{await c.close();}
});
