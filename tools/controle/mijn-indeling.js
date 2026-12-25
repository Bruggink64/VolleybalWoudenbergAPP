// Mijn en Home (1.92): vier tabgroepen met alle onderdelen, Training maken alleen voor trainers, programma boven de clubblokken.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('Mijn heeft tabgroepen, Home heeft Training maken',async()=>{
 const open=async(voor)=>{const c=await b.newContext({viewport:{width:390,height:844}});await c.route(blok,r=>r.abort());await c.addInitScript(voor);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRooster&&window.VVW&&VVW.indeling,null,{timeout:30000});return [c,p];};
 const loop=async(p,verwacht)=>{
  await p.evaluate(()=>setView('mijn'));await p.waitForSelector('.mj-tabs');
  const G=await p.$$eval('.mj-tabs button',l=>l.map(x=>x.dataset.groep)),gezien=[];
  if(G.length>4)throw new Error('meer dan 4 tabgroepen: '+G);
  for(const g of G){await p.click('.mj-tabs [data-groep="'+g+'"]');
   const S=await p.$$eval('.mj-sub button',l=>l.map(x=>x.dataset.tab));if(!S.length)gezien.push(g);
   for(const s of S){await p.click('.mj-sub [data-tab="'+s+'"]');gezien.push(s);
    if(!await p.evaluate(([g,s])=>document.querySelector('.mj-tabs [aria-selected=true]').dataset.groep===g&&document.querySelector('.mj-sub [aria-pressed=true]').dataset.tab===s,[g,s]))throw new Error('onderdeel '+s+' opent niet');}}
  const mist=verwacht.filter(x=>!gezien.includes(x));if(mist.length)throw new Error('niet te vinden bij Mijn: '+mist);
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('Mijn schuift opzij');};
 let [c,p]=await open(alsTrainer);
 try{
  if(!await p.isVisible('#v_home [data-maak="1"]'))throw new Error('Training maken ontbreekt op Home');
  const o=await p.$$eval('#v_home .vv-blok',l=>l.map(x=>x.dataset.blok)),w=o.indexOf('wedstrijden');
  if(w<0||['teller','club'].some(x=>o.includes(x)&&o.indexOf(x)<w))throw new Error('volgorde op Home: '+o);
  await p.click('#v_home [data-maak="1"]');await p.waitForFunction(()=>['gen','sen'].some(k=>{const e=document.getElementById('v_'+k);return e&&e.style.display!=='none';}));
 }finally{await c.close();}
 [c,p]=await open(()=>{localStorage.setItem('vvw.spelerteam','MB 1');});
 try{
  if(await p.locator('#v_home [data-maak]').count())throw new Error('Training maken staat ook bij spelers');
  await loop(p,['over','prog','stand','teg','oefen']);
 }finally{await c.close();}
});
