// Wie nog geen team heeft (gast, nieuwe trainer) of een uitnodigingslink opent, ziet ook de nieuwe schermen, en Leerlijn en Clubhistorie zijn leesbaar.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const open=async(o,f)=>{const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');const L=localStorage;L.setItem('vvw.pwa.weg','1');Object.entries(o.ls||{}).forEach(([k,v])=>L.setItem(k,v));
    L.setItem('vvw_home_v2',JSON.stringify({bij:Date.now(),u:[],p:[{t:Date.now()+9*864e5,a:'Woudenberg MB 1',b:'Spivo MB 1',team:'MB 1',zaal:'De Camp',plaats:'Woudenberg',url:''}]}));},o);
   const p=await c.newPage();await p.goto(url+(o.h||''));await p.waitForFunction(()=>window.__appKlaar&&window.vvwAcc&&window.vvwRooster&&window.vvwMijn2&&document.getElementById('ideeKnop'),null,{timeout:30000});await f(p);}finally{await c.close();}};
 const eis=(x,t)=>{if(!x)throw new Error(t);};
 const lees=async(p,w)=>{if(!axe)return;await p.waitForTimeout(400);await p.evaluate(axe);const r=await p.evaluate(async()=>(await axe.run('body',{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' ; ')));
  if(r.length)throw new Error(w+': '+r.join(' | '));eis(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),w+' schuift opzij');};
 const mijn=p=>p.evaluate(()=>setView('mijn')).then(()=>p.waitForSelector('#v_mijn .m2'));
 await Promise.all([...['dark','light'].map(th=>stap('zonder team: Mijn, Leerlijn en Clubhistorie in de nieuwe stijl ('+(th==='dark'?'donker':'licht')+')',async()=>{
  await open({ls:{'vvw.thema':th}},async p=>{await mijn(p);await p.waitForSelector('#mjSpForm');eis(await p.locator('header.kop-mijn').count()===1,'gast ziet de oude kop');await lees(p,'gast');
   await p.selectOption('#mjSpForm [name=t]','MB 1');await p.click('#mjSpForm [type=submit]');await p.click('#v_mijn [data-a=login]');await p.waitForSelector('.acc-dlg .acc-g');await lees(p,'inloggen');});
  await open({ls:{'vvw.thema':th,'vvw.rol':'trainer'}},async p=>{await mijn(p);eis(/Nog geen team/.test(await p.innerText('#v_mijn')),'uitleg mist');await lees(p,'trainer');
   for(const v of ['historie','leerlijn']){await p.evaluate(v=>setView(v),v);await p.waitForFunction(v=>document.getElementById('v_'+v).innerText.length>40,v);await lees(p,v);}
   await mijn(p);await p.click('#v_mijn [data-a=alletr]');eis(await p.isVisible('#v_mijntr'),'Mijn trainingen opent niet');});})),
 stap('uitnodigingslink opent boven Home, ook voor een trainer',()=>open({ls:{'vvw.rol':'trainer'},h:'#speler=abcdefgh12345678abcd&t=MB%201&r=speler'},async p=>{
  await p.waitForFunction(()=>/Welkom bij MB 1/.test((document.querySelector('dialog[open]')||{}).innerText||''),null,{timeout:10000});eis(await p.evaluate(()=>document.getElementById('v_home').style.display!=='none'),'niet op Home');}))]);
};
