// Knop "Speel Net-duik" op Home (home.js topBlok, spel.js plek): opent het spel bij het goede team, voor trainer, speler en ouder.
// Zonder account of zonder team waar je mag spelen staat de knop er niet.
module.exports=async({b,url,blok,stap})=>stap('Speel Net-duik op Home opent het spel per rol',async()=>{
 const gevallen=[
  {n:'trainer, tweede team is gedeeld',ls:{'vvw.rol':'trainer','vvw.teams.toegewezen':'["MB 1"]','vvw.mijnteam':'[{"team":"HS 1"},{"team":"MB 1","gid":"mb1"}]'},team:'MB 1',lijst:'sp-rang',score:true},
  {n:'speler, ander team nog niet akkoord',ls:{'vvw.spelerteam':'HS 1'},aanm:[{team:'HS 1',rol:'speler',status:'nieuw'},{team:'DS 3',rol:'speler',status:'ok'}],team:'DS 3',lijst:'sp-rang',score:true},
  {n:'ouder, nog geen scores',ls:{},aanm:[{team:'MB 1',rol:'ouder',status:'ok',kind:'Sam'}],team:'MB 1',lijst:'sp-rang-o'},
  {n:'trainer zonder gedeeld team',ls:{'vvw.rol':'trainer','vvw.mijnteam':'[{"team":"MB 1"}]'},score:true},
  {n:'niet ingelogd',ls:{'vvw.rol':'trainer','vvw.mijnteam':'[{"team":"MB 1","gid":"mb1"}]'},uit:true}];
 // worden de gedeelde teams pas ná de keuze geladen, dan verandert de volgorde; Mijn moet op het gekozen team blijven
 {const c=await b.newContext({viewport:{width:360,height:740}});try{
  await c.route(blok,r=>r.abort());await c.addInitScript(ls=>{Object.entries(ls).forEach(([k,v])=>localStorage.setItem(k,v));},gevallen[0].ls);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwTeamKeuze&&window.vvwMijnNaar&&window.vvwLeerlijn&&vvwLeerlijn.mag(),null,{timeout:30000});
  const t=await p.evaluate(()=>{const L=[{team:'HS 1'},{team:'MB 1',gid:'mb1'}],N=[L[1],L[0]];localStorage.setItem('vvw.mijnteam',JSON.stringify(L));vvwMijnNaar('over','tr','MB 1');vvwTeamKeuze(N);localStorage.setItem('vvw.mijnteam',JSON.stringify(N));mijnVerversen();
   return [localStorage.getItem('vvw.mijnteam.keuze'),document.querySelector('#v_mijn .m2-tk b').textContent.trim()];});
  if(t[0]!=='0'||!/^(MB|Meiden B)\s*1/.test(t[1]))throw new Error('Mijn springt naar een ander team: '+t);
 }finally{await c.close();}}
 for(const g of gevallen){
  const c=await b.newContext({viewport:{width:360,height:740}});
  try{
   await c.route(blok,r=>r.abort());await c.addInitScript(ls=>{Object.entries(ls).forEach(([k,v])=>localStorage.setItem(k,v));},g.ls);
   const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSpel&&window.vvwSpelers&&window.vvwAlles&&window.vvwFire&&window.vvwAcc&&window.vvwLeerlijn,null,{timeout:30000});
   // nep-account zonder Firebase
   await p.evaluate(g=>{const A=g.aanm||[],doc=(n,s)=>({name:'x/'+n,fields:{naam:{stringValue:n},tnaam:{stringValue:'MB 1'},rol:{stringValue:'speler'},score:{integerValue:String(s)}}});
    vvwAcc.aan=()=>!g.uit;Object.assign(vvwSpelers,{mijnAanm:()=>A,laadMijn:async()=>A,status:t=>A.find(a=>a.team===t||vvwSpelers.teamId(a.team)===t)||{}});
    Object.assign(vvwFire,{user:async()=>g.uit?null:{uid:'u',bevestigd:true},lees:async()=>null,schrijf:async()=>null,vraag:async()=>[],lijst:async()=>({documents:g.score?[doc('Lynn',42),doc('Sam',30),doc('Kim',12)]:[]})});
    vvwClubTop.nieuw();setView('home');vvwHomeTeken();},g);
   await p.click('#v_home [data-klap=spel]>summary');
   if(g.score)await p.waitForSelector('#v_home .hm-top .ct-l');
   const knop=p.locator('#v_home [data-netduik]');
   if(!g.team){if(await knop.count())throw new Error(g.n+': knop staat er toch');continue;}
   // het blok vult zich pas ná het openklappen (toggle komt later dan de klik)
   await knop.waitFor({timeout:5000}).catch(()=>{throw new Error(g.n+': knop ontbreekt');});
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error(g.n+': Home schuift opzij');
   if(process.env.FOTO)await p.waitForFunction(()=>!document.getElementById('spl')),await p.locator('#v_home .hm-top').screenshot({path:process.env.FOTO+'/'+gevallen.indexOf(g)+'.png'});
   await knop.click();
   await p.waitForSelector('#v_mijn .sp-wrap [data-spel=start]',{timeout:8000}).catch(()=>{throw new Error(g.n+': spel opent niet');});
   const r=await p.evaluate(()=>({team:document.querySelector('.sp-wrap').dataset.team,lijst:document.querySelector('#sp-rang,#sp-rang-o').id}));
   if(r.team!==g.team||r.lijst!==g.lijst)throw new Error(g.n+': '+JSON.stringify(r));
   await p.waitForFunction(()=>{const r=document.querySelector('.sp-wrap [data-spel=start]').getBoundingClientRect();return r.top>60&&r.bottom<innerHeight-90;},null,{timeout:4000}).catch(()=>{throw new Error(g.n+': startknop van het spel niet in beeld');});
   await p.evaluate(()=>{setView('meer');document.querySelector('#v_meer [data-a=allesapp]').click();});
   if(await p.locator('#t2Dlg [data-al=spel]').count()!==1)throw new Error(g.n+': Net-duik ontbreekt bij Alles in de app');
   if(process.env.FOTO){await p.evaluate(()=>vvwSpel.naar());await p.waitForTimeout(500);await p.screenshot({path:process.env.FOTO+'/'+gevallen.indexOf(g)+'-spel.png'});}
  }finally{await c.close();}
 }
});
