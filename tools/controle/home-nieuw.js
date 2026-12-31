// De nieuwe Home van v2.0 (home2.js): alleen met de nieuwe stijl, en per rol staat bovenaan wat er voor jou aankomt.
// De gegevens van account, team en rijden zijn nep; de wedstrijden staan op 9 januari 2027. FOTO=map bewaart schermafbeeldingen.
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO,NU=new Date('2027-01-07T19:00:00+01:00');
 const open=async(o,f)=>{const c=await b.newContext({viewport:o.pc?{width:1366,height:800}:{width:390,height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',timezoneId:'Europe/Amsterdam',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());
   await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');if(sessionStorage.getItem('klaar'))return;sessionStorage.setItem('klaar','1');
    const w=(d,u,team,teg,uit)=>{const a='VV Woudenberg '+team;return {t:Date.parse(d+'T'+u+':00+01:00'),team,a:uit?teg:a,b:uit?a:teg,zaal:uit?'Galgenwaard':'De Camp',plaats:uit?'Utrecht':'Woudenberg',url:'https://x.nl/'};},u=(d,t,g,sa,sb)=>Object.assign(w(d,'12:00',t,g,0),{sa,sb,sets:'25-20, 25-21, 25-22'});
    const L={vvw_home_v2:{p:[w('2027-01-09','09:45','MA 1','Zovoc MA 1',1),w('2027-01-09','11:00','MC 1','Rivo Rijssen MC 1'),w('2027-01-09','12:00','JA 1','SSS JA 1'),w('2027-01-10','13:00','JC 1','Keistad JC 1',1),w('2027-01-16','11:30','MA 1','Spaarnestad MA 1'),w('2027-01-17','11:30','MC 1','Testclub MC 1')],u:[u('2027-01-06','JA 1','Sporting JA 1',4,0),u('2026-12-12','MA 1','Pauwervoll MA 1',3,1),u('2026-12-05','MC 1','Testclub MC 1',1,3)],bij:Date.now()},
     vvw_stand_v2:null,'vvw.stijl2':1,'vvw.rol':null,'vvw.pwa.weg':null};
    Object.entries(L).forEach(([k,v])=>{if(v!=null)localStorage.setItem(k,JSON.stringify(v));});localStorage.setItem('vvw.rol','beheerder');localStorage.setItem('vvw.thema',o.licht?'light':'dark');
    if(o.naam)localStorage.setItem('vvw.account.naam',o.naam);Object.entries(o.ls||{}).forEach(([k,v])=>localStorage.setItem(k,v));},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.clock.setFixedTime(NU);await p.goto(url);
   await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRooster&&window.vvwSpelers&&window.vvwTeamgenoot&&window.meerView,null,{timeout:30000});
   if(o.aanm)await p.evaluate(nep,o);await f(p,c);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');if(err.length)throw new Error(err.join('; '));
  }finally{await c.close();}};
 // nep-account: teams, rijden en wassen en de opkomst; __GET telt wat er bij Firestore wordt opgehaald
 function nep(o){window.__GET=[];localStorage.setItem('vvw.account','1');localStorage.setItem('vvw.mijnaanm',JSON.stringify(o.aanm));if(o.tr)localStorage.setItem('vvw.mijnteam',JSON.stringify([{team:'MA 1',gid:'ma1',spelers:['Anna','Bo','Cato','Dina','Eva','Fee','Gwen','Hanna','Iris','Jet','Kim']}]));
  const A=o.aanm,d=(id,f)=>({name:'x/'+id,fields:Object.fromEntries(Object.entries(f).map(([k,v])=>[k,{stringValue:v}]))}),ev='w202701090945',ja=n=>Array.from({length:n},(x,i)=>d('ma1_'+ev+'_u'+i,{team:'ma1',ev,uid:'u'+i,naam:'N'+i,st:'ja'}));
  Object.assign(vvwSpelers,{mijnAanm:()=>A,laadMijn:async()=>A,status:()=>A[0]||{},lijst:()=>window.__A||null,laadLijst:async()=>{__GET.push('lijst');window.__A={l:[]};mijnVerversen();return [];},leesInfo:async()=>null,info:()=>({er:1,hulp:{p:12},prik:o.prik||[],tt:o.tt||[]}),laadNamen:async()=>[],hulp:()=>window.__H||null,
   laadHulp:async()=>{__GET.push('teamhulp');window.__H={l:o.hulp||[],uid:'ik',t:Date.now()};mijnVerversen();return [];}});
  if(window.vvwAcc)vvwAcc.aan=()=>true;
  Object.assign(vvwFire,{user:async()=>({uid:'ik',bevestigd:true}),lees:async()=>null,lijst:async()=>({documents:[]}),schrijf:async(c,i)=>{__GET.push('zet '+c);},wis:async()=>{},vraag:async c=>{__GET.push(c);return [];},vraagEn:async c=>{__GET.push(c);return ja(9);}});
  mijnVerversen();vvwHomeTeken();}
 const mij=p=>p.$eval('#hm_mij',e=>e.innerText.replace(/\s+/g,' ')),eis=(t,L)=>L.forEach(x=>{if(!t.includes(x))throw new Error(x+' ontbreekt in: '+t);});
 const foto=async(p,n)=>{if(F){await p.waitForTimeout(600);await p.screenshot({path:F+'/home-'+n+'.png',fullPage:true});}};
 const ouder={naam:'Linda Jansen',aanm:[{id:'ma1',team:'MA 1',status:'ok',rol:'ouder',naam:'Linda',kind:'Noor'}],hulp:[{id:'a',w:'2027-01-09',soort:'rij',naam:'Linda',plek:3,uid:'ik'}]};
 await Promise.all([
 stap('nieuwe Home: zonder de nieuwe stijl blijft de oude staan',async()=>{await open({ls:{'vvw.rol':'trainer'}},async p=>{if(await p.$('#v_home .h2'))throw new Error('een trainer ziet de nieuwe Home');if(!await p.$('#v_home .nl-spot'))throw new Error('de oude Home mist');});
  // schakelen op Meer werkt meteen, heen en terug
  await open({},async p=>{const ziet=()=>p.evaluate(()=>[!!document.querySelector('#v_home .h2'),!!document.querySelector('#v_home .nl-spot'),!!document.getElementById('vvwPwa')].join());if(await ziet()!=='true,false,false')throw new Error('nieuw: '+await ziet());
   await p.evaluate(()=>setView('meer'));if(!await p.$('#v_meer [data-a=indelen]'))throw new Error('Indelen mist op Meer');await p.click('[data-sw=stijl2]');await p.waitForTimeout(100);if(await ziet()!=='false,true,true')throw new Error('oud: '+await ziet());});}),
 stap('nieuwe Home: ouder ziet de wedstrijd van het kind, geen rijbeurt, ook zonder internet',()=>open(ouder,async(p,c)=>{
  await p.waitForFunction(()=>/wedstrijd van Noor/.test(document.getElementById('hm_mij').innerText));const t=await mij(p);eis(t,['Zaterdag 9 januari · uit in Utrecht','09:45','Over 2 dagen','Zovoc','Wedstrijd bekijken','Poster']);
  if(/rijdt|auto|wast/i.test(t)||await p.evaluate(()=>__GET.includes('teamhulp')))throw new Error('rijden hoort op Mijn: '+t);if(await p.$('#hm_mij [data-h2=ja]'))throw new Error('ouder ziet Aanwezig');await foto(p,'ouder');
  // koude start zonder gegevens van Firestore: staat er uit het geheugen van het toestel
  await p.reload();await p.waitForFunction(()=>/wedstrijd van Noor/.test((document.getElementById('hm_mij')||{}).innerText||''),null,{timeout:3000});})),
 stap('nieuwe Home: eerst je eigen wedstrijd als speler, dan die van je kind, dan als trainer',()=>open({naam:'Mark',tr:1,tt:[{d:5,u:'19:00',m:90,z:'De Camp',v:''}],aanm:[{id:'mc1',team:'MC 1',status:'ok',rol:'ouder',naam:'Mark',kind:'Noor'},{id:'jc1',team:'JC 1',status:'ok',rol:'speler',naam:'Mark'}]},async p=>{
  // het eigen team speelt pas op 10 januari, later dan het kind en het team dat hij traint
  const ziet=x=>p.waitForFunction(x=>document.getElementById('hm_mij').innerText.includes(x),x,{timeout:5000}).catch(async()=>{throw new Error(x+' niet bovenaan: '+await mij(p));});
  await ziet('Keistad');await p.evaluate(()=>{const A=vvwSpelers.mijnAanm();A.pop();vvwHomeTeken();});await ziet('Rivo Rijssen');await p.evaluate(()=>{const A=vvwSpelers.mijnAanm();A.pop();vvwHomeTeken();});await ziet('Zovoc');
  if(/Training (morgen|vrijdag)/.test(await mij(p)))throw new Error('training bovenaan');})),
 stap('nieuwe Home: speler meldt zich aan',()=>open({naam:'Sanne',aanm:[{id:'ma1',team:'MA 1',status:'ok',rol:'speler',naam:'Sanne'}]},async p=>{
  await p.waitForSelector('#hm_mij [data-h2=ja]');await p.waitForFunction(()=>/9 spelers komen/.test(document.getElementById('hm_mij').innerText.replace(/\s+/g,' ')));await foto(p,'speler');
  await p.click('#hm_mij [data-h2=ja]');await p.waitForSelector('#hm_mij [data-h2=ja][aria-pressed=true]');if(!await p.evaluate(()=>__GET.includes('zet aanwezig')))throw new Error('niet bewaard');
  await p.click('#hm_mij [data-h2=nee]');await p.waitForSelector('.rs-dlg[open]');eis(await p.$eval('.rs-dlg',e=>e.innerText),['Waarom kom je niet?']);await p.click('.rs-dlg [data-v=Werk]');await p.waitForSelector('#hm_mij [data-h2=nee][aria-pressed=true]');})),
 stap('nieuwe Home: trainer ziet de opkomst, en Home haalt niet steeds opnieuw op',()=>open({naam:'Mark',tr:1,aanm:[],tt:[{d:5,u:'19:00',m:90,z:'De Camp',v:'Veld 2'}],prik:[{i:'z',x:'x',v:'t202701081900',r:'zaal'}]},async p=>{
  await p.waitForFunction(()=>/9 van 11 komen/.test(document.getElementById('hm_mij').innerText.replace(/\s+/g,' ')));eis(await mij(p),['Training maken','Mijn trainingen']);await foto(p,'trainer');
  const n=await p.evaluate(()=>__GET.length);await p.evaluate(async()=>{for(let i=0;i<5;i++){mijnVerversen();vvwHomeTeken();await new Promise(r=>setTimeout(r,200));}});const m=await p.evaluate(()=>__GET.join());if(m.split(',').length!==n)throw new Error('opnieuw opgehaald: '+m);
  if(n>4)throw new Error('te veel ophaalacties: '+m);await p.click('#hm_mij .h2-op');await p.waitForSelector('dialog.wd[open]');})),
 stap('nieuwe Home: gast, lijsten en clubnieuws',()=>open({ls:{}},async p=>{
  eis(await p.$eval('#v_home',e=>e.innerText),['Speel je bij ons, of je kind?','Programma','Alles tonen']);await foto(p,'gast');
  if(await p.$('#hm_mij [data-h2=ja]'))throw new Error('gast ziet iets van een team');
  const rijen=()=>p.locator('#v_home .h2-w').count();if(await rijen()!==4)throw new Error(await rijen()+' rijen');await p.click('#v_home .h2-alles');if(await rijen()!==6)throw new Error('Alles tonen: '+await rijen());
  await p.click('.h2-seg [data-t=u]');if(await rijen()!==3)throw new Error('uitslagen: '+await rijen());await p.selectOption('#hm_team','MA 1');if(await rijen()!==1)throw new Error('teamkeuze werkt niet');
  await p.click('.h2-seg [data-t=s]');await p.click('#v_home [data-klap=nieuws] summary');await p.waitForSelector('#v_home [data-klap=nieuws] .nw');await p.click('#v_home [data-klap=spel] summary');await p.waitForFunction(()=>document.querySelector('[data-klap=spel]').open);})),
 stap('nieuwe Home op de pc: lijsten naast elkaar, nieuws open, en smaller maken werkt',()=>open(Object.assign({pc:1},ouder),async p=>{
  const n=()=>p.evaluate(()=>[document.querySelectorAll('.h2-drie>section').length,!!document.querySelector('#v_home .nw'),!!document.querySelector('.h2-seg')].join());if(await n()!=='3,true,false')throw new Error(await n());await foto(p,'pc');
  await p.setViewportSize({width:800,height:800});await p.waitForSelector('.h2-seg');if(await n()!=='0,false,true')throw new Error('smal: '+await n());})),
 ...[[0],[1],[0,1]].map(([licht,pc])=>stap('nieuwe Home leesbaar ('+(licht?'licht':'donker')+(pc?', pc':'')+')',()=>open(Object.assign({licht,pc},ouder,{tr:1}),async p=>{await p.waitForSelector('#hm_mij .h2-kaart');if(licht)await foto(p,'licht');
  let axe='';try{axe=require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){return;}await p.evaluate(axe);
  const r=await p.evaluate(async()=>(await axe.run('#v_home, header',{runOnly:['wcag2a','wcag2aa']})).violations.map(x=>x.id+' '+x.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,140)).join(' ; ')));if(r.length)throw new Error(r.join(' | '));
  const klein=await p.$$eval('#v_home .h2 button,#hm_mij button,#v_home summary',l=>l.filter(e=>e.offsetHeight&&e.offsetHeight<44).map(e=>e.className+' '+e.offsetHeight));if(klein.length)throw new Error('te kleine knop: '+klein.join());})))]);
};
