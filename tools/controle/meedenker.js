// Meedenker (meedenk.js): gesprek, suggestie overnemen in het formulier en versturen, en zonder AI toch je idee kwijt kunnen.
// De Worker (tools/meedenker/worker.js) is nagebootst; die heeft een eigen test: tools/test-meedenker.mjs.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('meedenker: gesprek, versturen en terugval',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  let kapot=false;const gezien=[];
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  await c.route('https://volleybalapp-meedenker.yannick-bruggink.workers.dev/**',r=>{
   const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});
   const j=JSON.parse(r.request().postData());gezien.push(j);if(kapot)return r.fulfill({status:503,headers:H,body:'{}'});
   const n=j.berichten.filter(x=>x.r==='lid').length;
   r.fulfill({status:200,headers:H,contentType:'application/json',body:JSON.stringify(n<2?{antwoord:'Voor <b>welk</b> team?',suggestie:'',soort:'Anders',open:'rotaties'}:{antwoord:'Lees hem na.',suggestie:'Ik wil foto’s bij elk team.',soort:'Fout in de app'})});});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwMeedenk&&document.getElementById('ideeKnop'),null,{timeout:30000});
  await p.evaluate(()=>{setView('meer');vvwAnoniem.sessie=async()=>({tok:'t'});vvwAnoniem.stuur=async(s,d)=>{window.__sug=d[0].fields;};});
  await p.click('#ideeKnop');
  const zeg=async t=>{await p.fill('#md_t',t);await p.click('#mdk [type=submit]');};
  await zeg('ik wil foto’s');await p.waitForFunction(()=>/<b>welk<\/b>/.test(document.getElementById('mdk').innerText),null,{timeout:8000});
  // het nieuwste bericht staat in beeld en de knop opent het scherm; daarna gaat het gesprek verder
  if(!await p.evaluate(()=>{const l=document.querySelector('.mdl');return l.scrollTop+l.clientHeight>=l.scrollHeight-2;}))throw new Error('laatste bericht niet in beeld');
  await p.click('[data-open]');await p.waitForFunction(()=>!document.querySelector('dialog[open]')&&document.getElementById('v_rot').style.display!=='none',null,{timeout:8000});
  await p.evaluate(()=>{setView('meer');});await p.click('#ideeKnop');
  // een lang gesprek stopt niet; de suggestie blijft staan bij een gewone vraag en 'ja' brengt je naar nalezen en versturen
  for(let i=0;i<7;i++){await zeg('alle teams '+i);await p.waitForFunction(n=>document.querySelectorAll('#mdk .mdb.ai').length===n&&!/Even denken/.test(document.getElementById('mdk').innerText),i+3,{timeout:8000});}
  if(gezien.some(g=>g.berichten.length>11))throw new Error('te veel berichten mee');
  await p.waitForSelector('[data-klaar]');await zeg('Ja, is goed!');await p.waitForSelector('#sg_t',{timeout:8000});
  const v=await p.evaluate(()=>[document.getElementById('sg_t').value,document.querySelector('.sgd [data-s].on').dataset.s].join('|'));if(v!=='Ik wil foto’s bij elk team.|Fout in de app')throw new Error('formulier: '+v);
  await p.click('.sgd [type=submit]');await p.waitForFunction(()=>window.__sug,null,{timeout:8000});
  if(gezien[0].over!=='App: Meer'||gezien[0].rol!=='gast'||gezien[1].berichten.length!==3)throw new Error('naar de AI: '+JSON.stringify(gezien));
  kapot=true;await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
  await p.click('#ideeKnop');if(await p.locator('#mdk .mdb').count()!==1)throw new Error('oud gesprek staat er nog na het versturen');
  await zeg('mijn idee');await p.waitForFunction(()=>/er nu even niet/.test(document.getElementById('mdk').innerText),null,{timeout:8000});
  await p.click('[data-zelf]');const t=await p.inputValue('#sg_t');if(t!=='mijn idee')throw new Error('tekst kwijt zonder AI: '+t);
 }finally{await c.close();}
});
