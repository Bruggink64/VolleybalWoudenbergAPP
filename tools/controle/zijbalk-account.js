// Computer: Idee?, accountblok en Weergave staan samen onderaan in de zijbalk, zonder gat ertussen.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('accountblok onderaan in de zijbalk',async()=>{
 const c=await b.newContext({viewport:{width:1700,height:1000}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);
  await p.waitForFunction(()=>window.__appKlaar&&document.getElementById('ideeKnop')&&document.querySelector('header .acc-kop')&&document.querySelector('header .thm'),null,{timeout:30000});
  const m=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),i=r('#ideeKnop'),a=r('header .acc-kop'),t=r('header .thm');return {idee:a.top-i.bottom,weergave:t.top-a.bottom,onder:innerHeight-t.bottom};});
  if(m.idee<0||m.idee>20||m.weergave<0||m.weergave>20||m.onder<0||m.onder>40)throw new Error('ruimte klopt niet: '+JSON.stringify(m));
 }finally{await c.close();}
});
