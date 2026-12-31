// Mijn trainingen en Mijn oefeningen in de nieuwe stijl (mijn.js trPagina2/oePagina2). FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO,T={timeout:15000};let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const eis=(ok,t)=>{if(!ok)throw new Error(t);};
 const open=async(o,f)=>{const c=await b.newContext({viewport:{width:o.smal||(o.pc?1366:390),height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});try{
   await c.route(blok,r=>r.abort());await c.addInitScript(o=>{if(sessionStorage.getItem('t'))return;sessionStorage.setItem('t','1');sessionStorage.setItem('vvw.spl','1');const L=localStorage,J=(k,v)=>L.setItem(k,JSON.stringify(v)),nu=Date.now();
    L.setItem('vvw.stijl2','1');L.setItem('vvw.thema',o.licht?'light':'dark');L.setItem('vvw.rol','beheerder');L.setItem('vvw.pwa.weg','1');if(o.leeg)return;
    J('vvw.trainingen',[{code:'t2-abc',name:'Mini’s dinsdag',t:nu-864e5}]);
    J('vvw.senioren.bewaard',['Serve en pass','Blok en verdediging','Side-out','Wedstrijdvormen','Aanval over buiten'].map((name,i)=>({name,t:nu-i*1728e5,items:[{id:'s1',min:10,th:'warming'},{id:'s2',min:10}]})));
    J('vvw.eigen',[{id:'e00001',t:'Pass naar drie',soort:'sen',min:15,tijd:nu,stappen:['Speel de bal'],p:[]},{id:'e00002',t:'Estafette',soort:'mini',lvl:2,min:10,tijd:nu-1000,stappen:['Rennen'],p:[]}]);},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwTrain2&&window.eigen&&window.mijnTrView&&window.HM,null,{timeout:30000});
   await p.evaluate(()=>setView('mijntr'));await p.waitForSelector('#v_mijntr .b2',T);await f(p);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');if(err.length)throw new Error(err.join('; '));}finally{await c.close();}};
 const foto=async(p,n)=>{if(F){await p.waitForTimeout(500);await p.screenshot({path:F+'/bewaard-'+n+'.png'});}};
 const namen=p=>p.$$eval('.b2-l b',L=>L.map(x=>x.textContent)),opslag=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),k);
 const rij=[];const wacht=(n,f)=>rij.push([n,f]);
 wacht('nieuwe Mijn trainingen: naam, kopie, verwijderen en zoeken',()=>open({},async p=>{
  await foto(p,'trainingen');const w=await p.evaluate(()=>document.querySelector('.b2').innerText.split(/\s+/).length);eis(w<=70,w+' woorden');
  eis((await namen(p)).length===6,'niet alle trainingen');await p.click('.b2-r:has-text("Side-out") [data-b2]');await foto(p,'menu');
  await p.click('[data-b2naam]');await p.fill('#b2Naam','Side-out vrijdag');await p.click('.b2-nf button');await p.waitForSelector('.b2-l :text("Side-out vrijdag")',T);
  await p.click('.b2-r:has-text("Side-out vrijdag") [data-b2]');await p.click('#t2Dlg [data-kopie]');await p.waitForSelector('.b2-l :text("Side-out vrijdag (kopie)")',T);
  await p.click('.b2-r:has-text("(kopie)") [data-b2]');await p.click('#t2Dlg [data-weg]');eis((await opslag(p,'vvw.senioren.bewaard')).length===6,'meteen weg zonder vraag');
  await p.click('#t2Dlg [data-weg]');await p.waitForFunction(()=>document.querySelectorAll('.b2-r').length===6,null,T);
  const S=await opslag(p,'vvw.senioren.bewaard');eis(S.length===5&&S.some(x=>x.name==='Side-out vrijdag'&&x.items.length===2),'opslag klopt niet: '+S.map(x=>x.name));
  await p.fill('#mjtZoek','blok');eis(await p.$$eval('.b2-r',L=>L.filter(x=>x.offsetParent).length)===1,'zoeken');
  await p.fill('#mjtZoek','');await p.click('[data-flt=m]');eis((await namen(p)).join()==='Mini’s dinsdag','filter');}));
 wacht('nieuwe Mijn oefeningen: wisselen, openen, kopie en verwijderen',()=>open({},async p=>{
  await p.evaluate(()=>setView('mijnoef'));await p.waitForSelector('.mj-oel',T);await foto(p,'oefeningen');
  await p.click('[data-b2=e00001]');await p.click('#t2Dlg [data-okopie]');await p.waitForFunction(()=>document.querySelectorAll('#v_mijnoef .b2-r').length===3,null,T);
  await p.click('[data-b2=e00002]');await p.click('#t2Dlg [data-oweg]');await p.click('#t2Dlg [data-oweg]');await p.waitForFunction(()=>document.querySelectorAll('#v_mijnoef .b2-r').length===2,null,T);eis(!(await opslag(p,'vvw.eigen')).some(x=>x.id==='e00002'&&!x.weg),'nog in opslag');
  await p.click('[data-oopen=e00001]');await p.waitForSelector('#eigDlg[open]',T);await p.keyboard.press('Escape');
  await p.evaluate(()=>setView('mijntr'));await p.waitForSelector('#v_mijntr .b2',T);}));
 wacht('nieuwe Mijn trainingen: start in zaal, leeg en terug naar de oude stijl',async()=>{await open({},async p=>{await p.click('.b2-r:has-text("Serve en pass") [data-b2]');await p.click('#t2Dlg [data-zaaltr]');await p.waitForFunction(()=>!document.querySelector('#t2Dlg[open]')&&!!document.querySelector('.zl'),null,T);});
  await open({leeg:1},async p=>{eis(/Nog geen trainingen/.test(await p.innerText('.b2')),'leeg');});});
 [['dark',390],['light',320],['light',0]].forEach(([th,smal])=>wacht('nieuwe Mijn trainingen leesbaar ('+(th==='dark'?'donker':'licht')+', '+(smal||'pc')+')',()=>open({licht:th==='light',smal,pc:!smal},async p=>{
  await foto(p,(smal||'pc')+'-'+th);if(!axe)return;await p.evaluate(axe);const uit=[];const kijk=async n=>{await p.waitForTimeout(300);uit.push(...(await p.evaluate(async()=>(await axe.run(document.querySelector('dialog[open]')||'body>:not(script)',{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,110)).join(' ; ')))).map(x=>n+': '+x));};
  await kijk('trainingen');await p.click('#v_mijntr [data-b2]');await kijk('venster');await p.click('[data-b2naam]');await kijk('naam');await p.keyboard.press('Escape');await p.evaluate(()=>setView('mijnoef'));await kijk('oefeningen');await p.evaluate(()=>eigen.open({soort:'sen'}));await p.waitForSelector('#eigDlg .tiles',T);await p.click('.hulp2>summary');await kijk('oefening maken');await foto(p,'maken-'+(smal||'pc'));await p.evaluate(()=>{eigen.kies('drietal');eigen.bord();});await p.waitForSelector('#tk_t',T);await p.waitForTimeout(300);await foto(p,'bord-'+(smal||'pc'));await p.click('.tkmr');await kijk('tekenbord');eis(await p.evaluate(()=>[...document.querySelectorAll('#tkb button')].every(b=>{const r=b.getBoundingClientRect();return !r.width||(r.right<=innerWidth+1&&r.height>=43);})),'knop valt weg of is te klein');if(uit.length)throw new Error(uit.join(' | '));})));
 await Promise.all([0,1,2].map(async()=>{while(rij.length)await stap(...rij.shift());}));
};
