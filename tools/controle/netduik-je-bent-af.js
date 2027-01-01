// "Je bent af!" in Net-duik (spel.js afTekst): de tekst wordt elke keer overdrevener en past in het veld.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('Net-duik: "Je bent af!" wordt elke keer overdrevener',async()=>{
 const c=await b.newContext({viewport:{width:320,height:568}});
 try{
  const fout=t=>{throw new Error(t);};
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSpel,null,{timeout:30000});
  await p.evaluate(()=>{const v=document.createElement('main');v.id='proef';v.style.cssText='position:fixed;inset:0;z-index:9998;background:#111;overflow:auto';v.innerHTML=vvwSpel.paneel('DS 3',{});document.body.prepend(v);});
  const wil=['Je bent af!','Nu ben je écht af!','Je bent SUPER af!','Je bent MEGA af!','Zó af was nog nooit iemand!'];
  for(let n=1;n<=7;n++){
   await p.click('#proef [data-spel=start]');
   await p.evaluate(()=>document.querySelector('#proef canvas').onpointerdown({preventDefault(){},clientX:0,clientY:300})); // één tik, de bal valt vanzelf
   await p.waitForSelector('#proef .sp-af',{timeout:10000});
   await p.evaluate(()=>document.querySelectorAll('#proef .sp-ov *').forEach(e=>e.getAnimations().forEach(a=>a.finish())));
   const r=await p.evaluate(()=>{const o=document.querySelector('#proef .sp-ov'),q=o.getBoundingClientRect(),t=o.querySelector('.sp-af'),k=[...o.children].filter(e=>!e.matches('.sp-afstraal'));
    return {t:t.textContent,ov:o.textContent,past:t.scrollWidth<=t.clientWidth+1&&k.every(e=>{const a=e.getBoundingClientRect();return a.top>=q.top-1&&a.bottom<=q.bottom+1&&a.left>=q.left-1&&a.right<=q.right+1;})};});
   if(process.env.FOTO)await p.locator('#proef .sp-wrap').screenshot({path:process.env.FOTO+'/af'+n+'.png'});
   if(wil[n-1]?r.t!==wil[n-1]:wil.includes(r.t))fout('keer '+n+' toont "'+r.t+'"');
   if(!/Netfout!/.test(r.ov))fout('Netfout! is weg');
   if(!r.past)fout('keer '+n+' past niet in het veld: "'+r.t+'"');
  }
  // alle gekke teksten passen, ook al kiest het spel ze op toeval
  const te=await p.evaluate(()=>{const s=vvwSpel.afTeksten,t=document.querySelector('#proef .sp-af'),o=t.parentNode,uit=[];
   for(const h of s){t.innerHTML=h;const q=o.getBoundingClientRect(),f=o.querySelector('button').getBoundingClientRect(),a=t.getBoundingClientRect();if(t.scrollWidth>t.clientWidth+1||a.top<q.top||f.bottom>q.bottom)uit.push(t.textContent);}return uit;});
  if(te.length)fout('past niet: '+te.join(' / '));
 }finally{await c.close();}
});
