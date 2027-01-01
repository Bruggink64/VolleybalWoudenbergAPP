// Het nieuwe Trainen van v2.0 (trainen2.js): Mini's en Jeugd & Senioren, alleen met de nieuwe stijl. FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO;let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const open=async(o,f)=>{const c=await b.newContext({viewport:o.pc?{width:1366,height:800}:{width:o.smal||390,height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');if(sessionStorage.getItem('klaar'))return;sessionStorage.setItem('klaar','1');
    const L=localStorage;L.setItem('vvw.rol','beheerder');L.setItem('vvw.stijl2',o.oud?'0':'1');L.setItem('vvw.thema',o.licht?'light':'dark');L.setItem('vvw.pwa.weg','1');
    const it=[['wu','n4',10],['insp','n1',10],['vsrv','n9',15],['sideout','s3',20],['wed','n487',15]].map(x=>({th:x[0],id:x[1],min:x[2]}));
    L.setItem('vvw.senioren.bewaard',JSON.stringify(['Dinsdag Dames 2','Side-out','Blok','Vierde'].map((name,i)=>({name,t:9-i,v:2,n:10,items:it}))));},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(url);
   await p.waitForFunction(()=>window.__appKlaar&&window.vvwNav&&window.vvwTrain2&&window.vvwBlad&&window.meerView,null,{timeout:30000});await f(p);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');if(err.length)throw new Error(err.join('; '));
  }finally{await c.close();}};
 const naar=async(p,v)=>{await p.evaluate(v=>setView(v),v);await p.waitForSelector(v==='gen'?'#v_gen .t2-o':'#v_sen .t2-gr',{timeout:15000});};
 const eis=(ok,t)=>{if(!ok)throw new Error(t);};
 // zichtbare woorden, zonder de letters in de plaatjes
 const woorden=(p,v)=>p.evaluate(v=>{let n=0;const w=document.createTreeWalker(document.getElementById('v_'+v),NodeFilter.SHOW_TEXT);while(w.nextNode()){const e=w.currentNode.parentElement;if(!e.closest('svg')&&e.checkVisibility())n+=w.currentNode.data.split(/\s+/).filter(Boolean).length;}return n;},v);
 const namen=p=>p.$$eval('.t2-o b',L=>L.filter(x=>x.offsetParent).map(x=>x.textContent));
 const foto=async(p,n,vol)=>{if(F){await p.waitForTimeout(700);await p.screenshot({path:F+'/trainen-'+n+'.png',fullPage:!!vol});}};
 const T={timeout:15000};
 // hooguit drie vensters tegelijk: met negen duurde een tik op de GitHub-computer soms langer dan de wachttijd
 const rij=[];const wacht=(n,f)=>rij.push([n,f]);
 [
 wacht('nieuwe Trainen: zonder de nieuwe stijl blijft de oude staan, en omzetten kan zonder herladen',()=>open({oud:1},async p=>{
  await p.evaluate(()=>setView('gen'));await p.waitForSelector('#out .dr');await p.waitForTimeout(300);eis(!await p.$('.t2-les')&&await p.isVisible('#v_gen .setsum'),'niet de oude Trainen');
  await p.evaluate(()=>setView('meer'));await p.click('[data-sw="stijl2"]');await naar(p,'gen');eis(!await p.isVisible('#v_gen .setsum'),'oude regel staat er nog');
  await p.evaluate(()=>setView('meer'));await p.click('[data-sw="stijl2"]');await p.evaluate(()=>setView('gen'));await p.waitForTimeout(400);
  eis(!await p.isVisible('.t2-les')&&await p.locator('#out .dr:visible').count()>3,'terugzetten lukt niet');eis((await p.textContent('header h1')).startsWith('Mini'),'kop blijft Trainen');})),
 wacht('nieuwe Trainen: Mini’s kort, met level, wisselen, uitleg en terugknop',()=>open({},async p=>{
  await naar(p,'gen');await foto(p,'minis',1);const w=await woorden(p,'gen');eis(w<=110,w+' woorden');eis(await p.textContent('header h1')==='Trainen','kop');
  await p.click('[data-t2=level][data-k="3"]');await p.waitForFunction(()=>/level 3/.test(document.querySelector('.t2-tt h2').textContent),null,T);eis(await p.evaluate(()=>S.lvl)===3,'level');
  // andere oefening op dezelfde plek
  const a=await namen(p);await p.click('[data-t2=ander][data-i="1"]');await p.waitForFunction(x=>document.querySelectorAll('.t2-o b')[1].textContent!==x,a[1],T);const n=await namen(p);eis(n[0]===a[0]&&n[2]===a[2],'andere oefeningen ook veranderd');
  // uitleg open: over het hele scherm, de rest doet niet mee; terug met de terugknop
  await p.click('[data-t2=open][data-i="1"]');await p.waitForSelector('#out.t2-open .dr.t2-nu .body',T);eis(await p.textContent('#t2Bar b')===n[1],'andere uitleg');eis(await p.locator('#out .dr:visible').count()===1,'meer dan een oefening in beeld');
  eis(await p.evaluate(()=>document.querySelector('header').inert&&document.querySelector('#v_gen .t2-les').inert),'de pagina erachter doet nog mee');await foto(p,'uitleg');
  await p.click('.dr.t2-nu .owmenu summary');await p.click('.dr.t2-nu .owpin');await p.waitForFunction(()=>document.querySelectorAll('.t2-o')[1].textContent.includes('staat vast'),null,T);
  await p.goBack();await p.waitForFunction(()=>!document.querySelector('.t2-open'),null,T);eis(await p.evaluate(()=>VVW.scherm.nu()==='gen'&&!document.querySelector('header').inert),'terug ging te ver');
  await p.click('[data-t2=open][data-i="0"]');await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('.t2-open'),null,T);
  // instellen, toevoegen en een leeg deel
  await p.click('#v_gen [data-t2=wijzig]');eis(await p.isVisible('#n')&&!await p.isVisible('#sname')&&!await p.isVisible('#lv'),'verkeerd paneel');await p.$eval('#n',e=>{e.value=12;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));});await p.click('.sheetx button:visible');
  await p.waitForFunction(()=>/12 spelers/.test(document.querySelector('.t2-wijzig').textContent),null,T);
  await p.click('#v_gen [data-t2=meer]');eis(await p.isVisible('#sname')&&await p.isVisible('#gen')&&!await p.isVisible('#n'),'verkeerd paneel bij de puntjes');await p.fill('#sname','Proef');await p.click('#sname~button');await p.click('.sheetx button:visible');
  await p.waitForFunction(()=>document.querySelector('.t2-tt .v-bij').textContent==='Proef',null,T);
  const m=(await namen(p)).length;await p.click('#v_gen [data-t2=bij]');await p.click('#t2Dlg [data-i="1"]');await p.waitForSelector('#pick[open]',T);await p.click('#plist button:not(.pkeig):not(:disabled)');await p.waitForFunction(m=>document.querySelectorAll('.t2-o').length===m+1,m,T);
  await p.evaluate(()=>{while(S.slots[0].length)del(0,0);});await p.waitForSelector('.t2-leeg',T);})),
 wacht('nieuwe Trainen: Jeugd & Senioren begint met maken, bewaard en zoeken',()=>open({},async p=>{
  await naar(p,'sen');await foto(p,'jeugd',1);const w=await woorden(p,'sen');eis(w<=75,w+' woorden');eis(!await p.$('#stDlg[open]'),'stap voor stap opent vanzelf');
  await p.fill('#t2Zoek','blok');await p.waitForSelector('.t2-vind .v-regel',T);await p.click('.t2-vind .v-regel');await p.waitForSelector('#t2Dlg[open] .stp',T);await foto(p,'zoek');await p.click('[data-t2=sluit]');
  await p.fill('#t2Zoek','xqzwv');await p.waitForFunction(()=>/Niets gevonden/.test(document.querySelector('.t2-vind').textContent),null,T);await p.fill('#t2Zoek','');await p.click('.t2-th [data-k="blok"]');await p.waitForSelector('.t2-vind .v-regel',T);
  await p.click('[data-t2=alles]');eis(await p.locator('.t2-bw').count()===4,'niet alle bewaarde trainingen');
  await p.click('.t2-bw');await p.waitForSelector('#v_sen .t2-les .t2-o',T);const t=await p.innerText('#v_sen .t2-les');['Dinsdag Dames 2','70 minuten','Nog 20 minuten over'].forEach(x=>eis(t.includes(x),x+' ontbreekt'));await foto(p,'training',1);
  await p.click('#v_sen [data-t2=open][data-i="2"]');await p.waitForSelector('#s_out.t2-open .t2-nu .stp',T);eis(await p.isVisible('#th2'),'thema kiezen ontbreekt');await p.click('.t2-nu [aria-label="5 minuten langer"]');await p.click('[data-t2=dicht]');
  await p.waitForFunction(()=>/75 minuten/.test(document.querySelector('#v_sen .t2-tt h2').textContent),null,T);
  await p.click('[data-t2=begin]');await p.waitForFunction(()=>/Verder met je training/.test(document.querySelector('.t2-start').innerText),null,T);
  await p.click('[data-t2=klaar]');eis(await p.locator('#t2Dlg .v-regel').count()===18,'niet 18 kant-en-klare');await p.click('#t2Dlg [data-i="0"]');await p.waitForFunction(()=>/90 minuten/.test(document.querySelector('#v_sen .t2-tt h2').textContent),null,T);
  // nog een tik op Jeugd & Sen is terug naar het begin; daarna stap voor stap een training maken
  await p.click('#nlTrn [data-v="sen"]');await p.click('[data-t2=stap]');await p.click('[data-st=begin]');for(let i=0;i<7;i++)await p.click('#stDlg .stcb');await p.click('[data-st=aanpassen]');await p.waitForFunction(()=>!document.querySelector('#stDlg[open]')&&[...document.querySelectorAll('#v_sen .t2-o')].filter(x=>x.offsetParent).length===7,null,T);})),
 wacht('nieuwe Trainen: op de pc staat de uitleg naast de training',()=>open({pc:1},async p=>{
  for(const v of ['gen','sen']){await naar(p,v);if(v==='sen'){await foto(p,'pc-jeugd');await p.click('.t2-bw');await p.waitForSelector('#v_sen .t2-o',T);}
   const id=v==='gen'?'#out':'#s_out';await p.click('#v_'+v+' [data-t2=open][data-i="2"]');await p.waitForTimeout(300);await foto(p,'pc-'+v);
   const r=await p.evaluate(([v,id])=>{const l=document.querySelector('#v_'+v+' .t2-les').getBoundingClientRect(),o=document.querySelector(id).getBoundingClientRect();return {naast:o.left>=l.right,rechts:o.right<=innerWidth,open:!!document.querySelector('.t2-open'),n:document.querySelector(id+' .dr.t2-nu h3').textContent,k:document.querySelector('#v_'+v+' [data-t2=open][aria-current] b').textContent};},[v,id]);
   eis(r.naast&&r.rechts&&!r.open&&r.n===r.k,v+': '+JSON.stringify(r));}})),
 wacht('nieuwe Trainen: printen geeft nog de hele training',()=>open({},async p=>{await naar(p,'gen');const n=(await namen(p)).length;await p.emulateMedia({media:'print'});
  eis(await p.locator('#out .dr:visible').count()===n&&!await p.isVisible('.t2-les'),'niet alle oefeningen op papier');})),
 ...[['dark',390],['light',390],['dark',320],['dark',0]].map(([th,smal])=>wacht('nieuwe Trainen leesbaar ('+(th==='dark'?'donker':'licht')+', '+(smal||'pc')+')',()=>open({licht:th==='light',smal,pc:!smal},async p=>{if(!axe)return;await p.evaluate(axe);const uit=[];
  // animaties stil: de stap die nu speelt verspringt anders tijdens het meten
  const kijk=async n=>{await p.waitForTimeout(350);await p.evaluate(()=>document.querySelectorAll('.stpp[aria-label="Pauze"]').forEach(x=>{if(x.offsetParent)x.click();}));await p.waitForTimeout(150);const r=await p.evaluate(async()=>{/* de actieve stap kleurt in 0,2 s: pas meten als die overgang klaar is */await Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished.catch(()=>0)));const o=document.querySelector('.t2-open,aside.sheet,#t2Dlg[open]');return (await axe.run(o||'body>:not(script)',{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,110)).join(' ; ')).concat(document.documentElement.scrollWidth>innerWidth?['schuift opzij']:[]);});if(r.length)uit.push(n+': '+r.join(', '));if(F&&!smal||F&&th==='light'||F&&smal===320)await p.screenshot({path:F+'/'+th+smal+'-'+n+'.png'});};
  await naar(p,'gen');await kijk('minis');if(smal){await p.click('[data-t2=open]');await kijk('uitleg');await p.click('[data-t2=dicht]');}
  for(const x of ['wijzig','meer']){await p.click('#v_gen [data-t2='+x+']');await kijk('paneel-'+x);await p.click('.sheetx button:visible');}
  await naar(p,'sen');await p.click('.t2-th [data-k="aanval"]');await kijk('begin');await p.click('.t2-vind .v-regel');await kijk('oefening');await p.click('[data-t2=sluit]');await p.click('.t2-bw');await p.waitForSelector('#v_sen .t2-o',T);await kijk('training');
  if(uit.length)throw new Error(uit.join(' | '));})))
 ];
 await Promise.all([0,1,2].map(async()=>{while(rij.length)await stap(...rij.shift());}));
};
