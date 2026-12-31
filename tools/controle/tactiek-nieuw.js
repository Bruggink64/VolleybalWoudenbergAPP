// Het nieuwe Tactiek van v2.0 (tactiek2.js): 5-1, Verdediging, Aanval en Goed/fout, alleen met de nieuwe stijl. FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO;let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const T={timeout:15000},V=['rot','def','aanval','gf'];
 const open=async(o,f)=>{const c=await b.newContext({viewport:o.pc?{width:1366,height:800}:{width:o.smal||390,height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');if(sessionStorage.getItem('klaar'))return;sessionStorage.setItem('klaar','1');
    const L=localStorage;L.setItem('vvw.rol','beheerder');L.setItem('vvw.stijl2',o.oud?'0':'1');L.setItem('vvw.thema',o.licht?'light':'dark');L.setItem('vvw.pwa.weg','1');},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(url+(o.hash||''));
   await p.waitForFunction(()=>window.__appKlaar&&window.vvwNav&&window.vvwTrain2&&window.meerView,null,{timeout:30000});await f(p);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');if(err.length)throw new Error(err.join('; '));
  }finally{await c.close();}};
 const naar=async(p,v)=>{await p.evaluate(v=>setView(v),v);await p.waitForSelector('#v_'+v+' .tk-voet',{...T,state:'attached'});};
 const eis=(ok,t)=>{if(!ok)throw new Error(t);};
 const woorden=(p,v)=>p.evaluate(v=>{let n=0;const w=document.createTreeWalker(document.getElementById('v_'+v),NodeFilter.SHOW_TEXT);while(w.nextNode()){const e=w.currentNode.parentElement;if(!e.closest('svg')&&e.checkVisibility()&&getComputedStyle(e).fontSize!=='0px')n+=w.currentNode.data.split(/\s+/).filter(Boolean).length;}return n;},v);
 const foto=async(p,n,vol)=>{if(F){await p.waitForTimeout(1500);await p.screenshot({path:F+'/tactiek-'+n+'.png',fullPage:!!vol});}};
 // hooguit drie vensters tegelijk, zie trainen-nieuw.js
 const rij=[];const wacht=(n,f)=>rij.push([n,f]);
 wacht('nieuwe Tactiek: zonder de nieuwe stijl blijft de oude staan, en omzetten kan zonder herladen',()=>open({oud:1},async p=>{
  for(const v of V)await p.evaluate(v=>setView(v),v);await p.evaluate(()=>setView('rot'));eis(!await p.$('.tk-kop,.tk-voet,.tk-code')&&await p.isVisible('#rotBtns')&&await p.isVisible('#rotRoles')&&await p.textContent('#rotPlay')==='Pauzeer','niet de oude Tactiek');
  await p.evaluate(()=>setView('meer'));await p.click('[data-sw="stijl2"]');await naar(p,'rot');eis(!await p.isVisible('#rotBtns')&&!await p.isVisible('#rotRoles'),'oude delen staan er nog');await naar(p,'aanval');
  await p.evaluate(()=>setView('meer'));await p.click('[data-sw="stijl2"]');await p.evaluate(()=>setView('aanval'));eis(await p.isVisible('#avAnim1')&&await p.isVisible('.av-combi')&&!await p.$('.tk-voet,.tk-code'),'terugzetten lukt niet');}));
 wacht('nieuwe Tactiek: 5-1 met rotatie, stappen, taak per speler en hele uitleg',()=>open({},async p=>{
  await naar(p,'rot');await foto(p,'rot',1);const w=await woorden(p,'rot');eis(w<=80,w+' woorden');eis(await p.textContent('header h1')==='Trainen','kop');
  const bed=await p.evaluate(()=>document.querySelector('#v_rot .fbed').getBoundingClientRect().bottom);eis(bed<=780,'bediening valt achter de onderbalk: '+bed);
  await p.click('[data-tk=rot][data-k="4"]');await p.waitForFunction(()=>rotN===4&&document.querySelector('[data-tk=rot][data-k="4"]').getAttribute('aria-pressed')==='true'&&/rotatie 4/.test(document.querySelector('#v_rot .tk-voet').textContent),null,T);
  await p.click('[data-tk=speler][data-k="LIB"]');await p.waitForFunction(()=>document.querySelector('.tk-tk h2').textContent==='Libero'&&document.activeElement.dataset.k==='LIB',null,T);
  await p.click('#rotSt button:nth-child(3)');eis(await p.evaluate(()=>!rotPlay&&Math.floor(rotF)===2&&document.querySelector('#rotPlay').classList.contains('af')),'stap 3');await p.click('#rotPlay');eis(await p.evaluate(()=>rotPlay),'afspelen');
  await p.click('#v_rot [data-tk=uitleg]');await p.waitForSelector('#t2Dlg[open] .rl',T);eis(await p.locator('#t2Dlg .rl').count()===6&&!await p.$('#t2Dlg .gf-naar'),'hele uitleg');await foto(p,'uitleg');await p.click('#t2Dlg [data-t2=sluit]');await p.waitForFunction(()=>!document.querySelector('#t2Dlg[open]'),null,T);}));
 wacht('nieuwe Tactiek: Verdediging met kant, speler en vakken',()=>open({},async p=>{
  await naar(p,'def');await foto(p,'def',1);const w=await woorden(p,'def');eis(w<=80,w+' woorden');
  await p.click('[data-tk=waar][data-k="right_attack"]');await p.click('[data-tk=speler][data-k="PL2"]');await p.waitForFunction(()=>dSc==='right_attack'&&dInsp==='PL2'&&/Passer-loper 2/.test(document.querySelector('#v_def .tk-tk').textContent),null,T);
  await p.click('[data-tk=vakken]');await p.waitForFunction(()=>!dAll&&/Alle vakken/.test(document.querySelector('[data-tk=vakken]').textContent),null,T);
  await p.click('[data-tk=soort][data-k="attack_coverage"]');await p.waitForFunction(()=>dSc==='cov_pos4'&&document.querySelectorAll('[data-tk=waar]').length===3&&!document.querySelector('[data-tk=vakken]'),null,T);
  await p.click('#v_def [data-tk=uitleg]');await p.waitForSelector('#t2Dlg[open] .rl',T);eis(await p.locator('#t2Dlg .rl').count()===6&&!await p.$('#t2Dlg button:not([data-t2])'),'hele uitleg');}));
 wacht('nieuwe Tactiek: Aanval met code, 3D, combinaties en Goed/fout',()=>open({},async p=>{
  await naar(p,'aanval');await p.waitForSelector('.tk-code',T);await foto(p,'aanval',1);const w=await woorden(p,'aanval');eis(w<=60,w+' woorden');
  await p.click('#avKaart [data-plek="C"]');await p.click('[data-snel="3"]');await p.waitForFunction(()=>/^C3Achterover/.test(document.querySelector('.tk-code').textContent),null,T);
  eis(!await p.isVisible('#avAnim1')&&!await p.isVisible('.av-combi'),'te veel in beeld');await p.click('.tk-3d');await p.waitForSelector('#avAnim1 .av-stage',T);eis(!await p.isVisible('.tk-3d'),'knop blijft staan');
  await p.click('[data-tk=combi]');await p.waitForSelector('.av-combi',T);eis(await p.getAttribute('[data-tk=combi]','aria-expanded')==='true'&&await p.isVisible('#avBewaar'),'combinaties');await p.click('[data-tk=codes]');await p.waitForSelector('#t2Dlg[open] li',T);await p.click('#t2Dlg [data-t2=sluit]');
  await naar(p,'gf');await foto(p,'gf',1);const g=await woorden(p,'gf');eis(g<=110,g+' woorden bij goed/fout');await p.click('[data-tk=tips]');await p.waitForSelector('#t2Dlg[open] li',T);}));
 wacht('nieuwe Tactiek: een gedeelde combinatie opent meteen',()=>open({hash:'#aanval=Proef~MI11.BU52~b'},async p=>{await p.waitForSelector('#v_aanval.tk-combi #avNaam',T);eis(await p.inputValue('#avNaam')==='Proef','andere combinatie');}));
 wacht('nieuwe Tactiek: pc naast elkaar, en printen geeft de hele uitleg',()=>open({pc:1},async p=>{
  for(const v of ['rot','def']){await naar(p,v);await foto(p,'pc-'+v);const r=await p.evaluate(v=>{const e=document.getElementById('v_'+v),a=e.querySelector('.fbed').getBoundingClientRect(),k=e.querySelector('.tk-voet').getBoundingClientRect();return {naast:k.left>=a.right,past:a.bottom<=innerHeight};},v);eis(r.naast&&r.past,v+' '+JSON.stringify(r));}
  await naar(p,'aanval');await foto(p,'pc-aanval');eis(await p.isVisible('#avAnim1')&&await p.isVisible('.av-combi'),'aanval kaal');await naar(p,'gf');await foto(p,'pc-gf');eis(await p.isVisible('#gfTips'),'tips');
  await naar(p,'rot');await p.emulateMedia({media:'print'});eis(await p.isVisible('#rotRoles')&&!await p.isVisible('.tk-voet'),'printen');await p.emulateMedia({media:'screen'});}));
 [['dark',390],['light',390],['dark',320],['light',0]].forEach(([th,smal])=>wacht('nieuwe Tactiek leesbaar ('+(th==='dark'?'donker':'licht')+', '+(smal||'pc')+')',()=>open({licht:th==='light',smal,pc:!smal},async p=>{if(!axe)return;await p.evaluate(axe);const uit=[];
  const kijk=async n=>{await p.evaluate(()=>{rotPlay=false;dPlay=false;});await p.waitForTimeout(350);const r=await p.evaluate(async()=>{const o=document.querySelector('#t2Dlg[open]');return (await axe.run(o||'body>:not(script)',{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,110)).join(' ; ')).concat(document.documentElement.scrollWidth>innerWidth?['schuift opzij']:[]);});if(r.length)uit.push(n+': '+r.join(', '));};
  for(const v of V){await naar(p,v);if(v==='aanval'&&smal){await p.click('.tk-3d');await p.click('[data-tk=combi]');}await kijk(v);const x=await p.$('#v_'+v+' :is([data-tk=uitleg],[data-tk=codes],[data-tk=tips])');if(x&&await x.isVisible()){await x.click();await kijk(v+'-uitleg');await p.click('#t2Dlg [data-t2=sluit]');}}
  if(uit.length)throw new Error(uit.join(' | '));})));
 await Promise.all([0,1,2].map(async()=>{while(rij.length)await stap(...rij.shift());}));
};
