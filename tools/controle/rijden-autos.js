// Rijden & wassen: nog nodige plekken en auto's, minstens een heel team zonder ingevuld aantal, en één wasser is genoeg.
module.exports=async({b,url,blok,stap})=>stap("Rijden & wassen telt plekken en auto's",async()=>{
 const c=await b.newContext({viewport:{width:360,height:process.env.FOTO?2400:900},deviceScaleFactor:process.env.FOTO?2:1,timezoneId:'Europe/Amsterdam',locale:'nl-NL',serviceWorkers:'block'});
 try{
  await c.route(blok,r=>r.abort());
  await c.addInitScript(()=>{const w=(d,team)=>({t:Date.parse(d+'T13:00:00+01:00'),team,thuis:'Tegen '+team,uit:'VV '+(window.CLUB&&CLUB.kort||'Woudenberg')+' '+team,zaal:'Hal',plaats:'Dorp'});
   localStorage.setItem('vvw_home_v2',JSON.stringify({p:[w('2027-01-16','MB 1'),w('2027-01-23','L5 2')],u:[],bij:Date.parse('2027-01-05T12:00:00+01:00')}));localStorage.setItem('vvw.spelerteam','MB 1');localStorage.setItem('vvw.spelerrol','ouder');});
  const p=await c.newPage();await p.clock.setFixedTime(new Date('2027-01-05T12:00:00+01:00'));await p.goto(url);
  await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRwStand&&window.vvwRooster&&window.vvwSpelers,null,{timeout:30000});
  await p.evaluate(()=>{
   const h=(id,w,soort,naam,plek,uid,ruil)=>({id,w,soort,naam,plek,uid,ruil:!!ruil}),A=[{id:'l52',team:'L5 2',status:'ok',rol:'ouder',naam:'Yannick',kind:'Mila'},{id:'mb1',team:'MB 1',status:'ok',rol:'ouder',naam:'Yannick',kind:'Lynn'}];
   window.__p={};window.__namen={'MB 1':['Lynn','Sanne','Eva','Noor',' lynn '],'L5 2':['Mila']};
   window.__L={'MB 1':[h('a','2027-01-16','rij','Martine (Lynn)',4,'x')],'L5 2':[h('b','2027-01-23','rij','Yannick (Mila)',4,'ik',1),h('d','2027-01-23','was','Joke (Bo)',0,'y')]};
   Object.assign(vvwSpelers,{mijnAanm:()=>A,laadMijn:async()=>A,status:t=>A.find(a=>a.team===t)||{},jeugd:()=>true,hulp:t=>({l:__L[t]||[],uid:'ik',t:Date.now()}),laadHulp:async()=>[],leesInfo:async()=>null,info:t=>({er:1,hulp:__p[t]?{p:__p[t]}:{},prik:[],tt:[]}),laadNamen:async t=>(__namen[t]||[]).map(n=>({n}))});
   if(window.vvwAcc)vvwAcc.aan=()=>true;Object.assign(vvwFire,{user:async()=>({uid:'ik',bevestigd:true}),lees:async()=>null,vraag:async()=>[],vraagEn:async()=>[],lijst:async()=>({documents:[]})});
   setView('mijn');});
  const stand=t=>p.evaluate(t=>vvwRwStand(t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),t);
  const eis=async(t,r,wat)=>{await p.waitForFunction(([t,r])=>new RegExp(r).test(vvwRwStand(t).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')),[t,r],{timeout:5000}).catch(async()=>{throw new Error(wat+': '+await stand(t));});};
  await eis('MB 1','4 van 6 plekken\\) · nog 2 plekken nodig \\(1 auto\\)','minstens een heel team');
  await eis('L5 2','4 van 4 plekken\\) .*Wassen: Joke','mini met 4 plekken is genoeg');
  if(/nog \d/.test(await stand('L5 2')))throw new Error('L5 2 heeft al genoeg');
  await p.evaluate(()=>{__p['MB 1']=13;});await eis('MB 1','4 van 13 plekken\\) · nog 9 plekken nodig \\(3 auto','aantal van de trainer');
  await p.evaluate(()=>{__p['MB 1']=0;mijnVerversen();});await p.waitForSelector('#v_mijn .m2-beurt');
  const pas=await p.innerText('#v_mijn');if(!/Mila speelt/.test(pas)||!/Jij rijdt, 4 plekken/.test(pas)||!/Aangeboden aan het team/.test(pas))throw new Error('beurt bij de wedstrijd van het kind ontbreekt: '+pas);
  if(!/1 van 2/.test(await p.innerText('#v_mijn .m2-tg[data-tab=rw]')))throw new Error("tegel auto's: "+await p.innerText('#v_mijn .m2-tg[data-tab=rw]'));
  // de tegel opent het team dat je bekijkt, ook als een ander team eerst in de lijst staat
  await p.click('#v_mijn .m2-tg[data-tab=rw]');await p.waitForSelector('#v_mijn .mj-rwd');{const t=await p.evaluate(()=>localStorage.getItem('vvw.spelerteam'));if(t!=='MB 1')throw new Error('tegel opent '+t+' in plaats van MB 1');}
  const s=await p.innerText('#v_mijn .mj-rw');if(!/4 van 6 plekken/.test(s)||!/nog 2 plekken nodig \(1 auto\)/i.test(s)||!/1 persoon nodig/.test(s)||!await p.locator('#v_mijn [data-rwwas]').count())throw new Error('schema: '+s);
  if(!/schatting: 6/.test(await p.innerText('#v_mijn')))throw new Error('uitleg bij de schatting ontbreekt');
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');
  if(process.env.FOTO)await p.locator('#v_mijn .mj-rwd').first().screenshot({path:process.env.FOTO+'/schema.png'});
  // iemand wast: geregeld, en de knop is weg
  await p.evaluate(()=>{__L['MB 1'].push({id:'e',w:'2027-01-16',soort:'was',naam:'Joke (Eva)',plek:0,uid:'y'});mijnVerversen();});
  await p.waitForFunction(()=>/geregeld/.test(document.querySelector('#v_mijn .mj-rw').innerText)&&!document.querySelector('#v_mijn [data-rwwas]'),null,{timeout:5000}).catch(()=>{throw new Error('na één wasser staat de knop er nog');});
 }finally{await c.close();}
});
