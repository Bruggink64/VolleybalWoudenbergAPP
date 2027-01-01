// Tactiek > 5-1: de opstelling van elke rotatie klopt met de doordraairegel, en Jouw positie laat alle zes de rotaties zien. FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO;let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const eis=(ok,t)=>{if(!ok)throw new Error(t);},T={timeout:15000};
 const open=async(o,f)=>{const c=await b.newContext({viewport:{width:o.breed||390,height:o.pc?800:844},reducedMotion:o.beweeg?'no-preference':'reduce',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');localStorage.setItem('vvw.rol','speler');localStorage.setItem('vvw.pwa.weg','1');localStorage.setItem('vvw.thema',o.licht?'light':'dark');if(o.pos)localStorage.setItem('vvw.sppositie',JSON.stringify(o.pos));},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(15000);await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwTrain2&&window.vvwJouwPos,null,{timeout:30000});
   await p.evaluate(()=>setView('rot'));await p.click('[data-tk=wie][data-k=ik]');await p.waitForSelector('#v_rot.tk-ik .tk-stap',T);await f(p);eis(!err.length,err.join('; '));}finally{await c.close();}};
 await stap('5-1: elke rotatie staat op volgorde, geen positiefout',()=>open({},async p=>{
  const fout=await p.evaluate(()=>{const uit=[];for(let r=1;r<=6;r++){const d=vvwJouwPos.rotatie(r),o={};
   // de plek in de tekst moet de plek zijn die bij het doordraaien hoort
   for(const k in d.lijn){const a=rotPos(r)[/^MID/.test(k)?'MID1':k];if(a!==d.pos[k])uit.push('rotatie '+r+': '+k+' staat op '+a+', hoort op '+d.pos[k]);o[d.pos[k]]=d.lijn[k].kf[0];}
   [[4,3,0],[3,2,0],[5,6,0],[6,1,0],[4,5,1],[3,6,1],[2,1,1]].forEach(([x,y,as])=>{if(!(o[x][as]<o[y][as]))uit.push('rotatie '+r+': plek '+x+' en '+y+' staan verkeerd om');});}return uit;});
  eis(!fout.length,fout.join('; '));}));
 await stap('Jouw positie: kiezen, zes rotaties, stappen en terug naar het hele team',()=>open({pos:'PL'},async p=>{
  const h=()=>p.textContent('.tk-stap h2');eis(await p.getAttribute('[data-tk=plek][data-k=PL]','aria-pressed')==='true','eigen positie staat niet klaar');eis(await h()==='Rotatie 1: rechtsvoor',await h());
  eis(!await p.isVisible('#rotSvg')&&!await p.$('#v_rot .tk-rot'),'het hele team staat er nog');
  if(F)await p.screenshot({path:F+'/jouw-pl.png',fullPage:true});
  await p.click('[data-tk=nr][data-k="2"]');eis(await h()==='Rotatie 1: linksachter',await h());
  await p.click('[data-tk=plek][data-k=MID]');await p.click('[data-tk=ikrot][data-k="4"]');eis(await h()==='Rotatie 4: langs de kant'&&await p.locator('.tk-stap button').count()===2,await h());
  eis(await p.evaluate(()=>{scrollTo(0,0);return document.querySelector('.tk-sp2').getBoundingClientRect().bottom<=780;}),'de taak van het midden valt buiten beeld');
  await p.click('[data-tk=plek][data-k=DIA]');await p.click('[data-tk=ikrot][data-k="6"]');await p.click('[data-tk=ikstap][data-k="2"]');eis(/Val rechts aan, van achter/.test(await p.textContent('.tk-stap .nu')),'stap');
  eis(/Val rechts aan, van achter/.test(await p.textContent('.tk-zin'))&&await p.evaluate(()=>{scrollTo(0,0);return document.querySelector('.tk-sp2').getBoundingClientRect().bottom<=780;}),'de taak staat niet naast het veld in beeld');
  if(F)await p.screenshot({path:F+'/jouw-dia.png',fullPage:true});
  await p.click('[data-tk=wie][data-k=team]');eis(await p.isVisible('#rotSvg')&&await p.isVisible('.tk-rot')&&!await p.isVisible('.tk-veld'),'terug naar het hele team');
  await p.evaluate(()=>{vvwJouwPos.zet('LIB');setView('home');setView('rot');});await p.waitForFunction(()=>/midachter/.test((document.querySelector('.tk-stap h2')||{}).textContent),null,T);
  eis(await p.evaluate(()=>{const u=[];for(let b=1;b<=6;b++){vvwJouwPos.zet('MID1',b);const k=vvwJouwPos.staat().ik;if(vvwJouwPos.rotatie(b).voor!==k)u.push(b);}return !u.length;}),'midden uit de opstelling is het verkeerde midden');
  await p.evaluate(()=>{vvwJouwPos.team();setView('home');setView('rot');});await p.waitForSelector('.tk-rot',T);eis(await p.isVisible('#rotSvg'),'een set bekijken toont niet het hele team');}));
 await stap('Jouw positie: speelt vanzelf door naar de volgende rotatie en stopt buiten het scherm',()=>open({beweeg:1},async p=>{
  await p.waitForFunction(()=>vvwJouwPos.staat().n===2&&/^Rotatie 2/.test(document.querySelector('.tk-stap h2').textContent),null,{timeout:25000});
  await p.evaluate(()=>setView('home'));await p.waitForFunction(()=>document.getElementById('v_rot').style.display==='none',null,T);await p.waitForTimeout(100);const a=await p.evaluate(()=>vvwJouwPos.staat().t);await p.waitForTimeout(300);eis(await p.evaluate(()=>vvwJouwPos.staat().t)===a,'loopt door buiten beeld');}));
 for(const o of [{},{licht:1},{breed:320},{pc:1,breed:1366}])await stap('Jouw positie leesbaar ('+(o.licht?'licht':'donker')+', '+(o.breed||390)+')',()=>open({pos:'MID',...o},async p=>{
  await p.waitForTimeout(350);eis(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'schuift opzij');if(F)await p.screenshot({path:F+'/jouw-'+(o.licht?'licht':o.breed||'donker')+'.png'});
  // het veld mag niet verspringen als de zin onder het veld wisselt
  const hoog=await p.evaluate(()=>{const uit=new Set();for(const k of ['SV','PL1','PL2','MID1','MID2','DIA','LIB']){vvwJouwPos.zet(k);for(let r=1;r<=6;r++){vvwJouwPos.doe('ikrot',r);for(const st of [0,1,2,3]){vvwJouwPos.doe('ikstap',st);VVW.sein('tactiek');uit.add(Math.round(document.querySelector('.tk-zin').getBoundingClientRect().height));}}}return [...uit];});eis(hoog.length===1,'zin onder het veld verspringt: '+hoog);
  if(axe){await p.evaluate(axe);const r=await p.evaluate(async()=>(await axe.run('#v_rot',{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes[0].target.join(' ')+' '+((x.nodes[0].any[0]||{}).message||'')));eis(!r.length,r.join(' | '));}}));
};
