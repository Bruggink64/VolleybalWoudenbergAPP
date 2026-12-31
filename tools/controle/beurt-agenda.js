// Rijden & wassen: je eigen beurt als agendabestand, alleen bij je eigen inschrijving, vanuit het schema en bij de volgende wedstrijd.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>stap('Rijden & wassen: eigen beurt in de agenda',async()=>{
 const F=process.env.FOTO,c=await b.newContext({viewport:{width:360,height:900},deviceScaleFactor:F?2:1,timezoneId:'Europe/Amsterdam',locale:'nl-NL',serviceWorkers:'block',acceptDownloads:true});
 try{
  await c.route(blok,r=>r.abort());
  await c.addInitScript(()=>{const club='VV '+(window.CLUB&&CLUB.kort||'Woudenberg'),w=(d,u)=>({t:Date.parse(d+'T'+u+':00+01:00'),team:'L5 2',a:'Tegen L5 2',b:club+' L5 2',zaal:'Hal; Noord',plaats:'Dorp'});
   localStorage.setItem('vvw_home_v2',JSON.stringify({p:[w('2027-01-16','13:00'),w('2027-01-16','14:00'),w('2027-01-23','13:00'),w('2027-01-30','13:00')],u:[],bij:Date.parse('2027-01-05T12:00:00+01:00')}));localStorage.setItem('vvw.spelerteam','L5 2');localStorage.setItem('vvw.spelerrol','ouder');
   });
  const p=await c.newPage();await p.clock.setFixedTime(new Date('2027-01-05T12:00:00+01:00'));await p.goto(url);
  await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRwAgenda&&window.vvwRooster&&window.vvwSpelers,null,{timeout:30000});
  await p.evaluate(()=>{
   const h=(id,w,soort,naam,plek,uid,voor)=>({id,w,soort,naam,plek,uid,voor:voor||''}),A=[{id:'l52',team:'L5 2',status:'ok',rol:'ouder',naam:'Yannick',kind:'Mila'}];
   window.__L=[h('a','2027-01-16','rij','Yannick (Mila)',3,'ik'),h('b','2027-01-16','was','Joke (Bo)',0,'y'),h('c','2027-01-23','was','Yannick (Mila)',0,'trainer','ik'),h('d','2027-01-23','rij','Joke (Bo)',4,'y'),h('e','2027-01-30','rij','Yannick (Mila)',3,'ik')];
   Object.assign(vvwSpelers,{mijnAanm:()=>A,laadMijn:async()=>A,status:()=>A[0],jeugd:()=>true,hulp:()=>({l:__L,uid:'ik',t:Date.now()}),laadHulp:async()=>[],leesInfo:async()=>null,info:()=>({er:1,hulp:{p:4,v:{'2027-01-16':'11:55'}},prik:[],tt:[]}),laadNamen:async()=>[]});
   VVW_WED.zaal=async w=>new Date(w.t).getDate()===30?{km:null}:{km:10};
   if(window.vvwAcc)vvwAcc.aan=()=>true;Object.assign(vvwFire,{user:async()=>({uid:'ik',bevestigd:true}),lees:async()=>null,vraag:async()=>[],vraagEn:async()=>[],lijst:async()=>({documents:[]})});
   setView('mijn');});
  const haal=async sel=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.click(sel)]);return d.suggestedFilename()+'\n'+fs.readFileSync(await d.path(),'utf8');};
  const eis=(t,L,wat)=>L.forEach(x=>{if(!t.includes(x))throw new Error(wat+': '+x+' ontbreekt in '+t);});
  // je beurt bij de volgende wedstrijd op Mijn
  await p.click('#v_mijn .m2-beurt[data-m2k=ba]>summary');await p.waitForSelector('#v_mijn [data-r=rwag][data-id=a]');
  if(F)await p.waitForTimeout(5000),await p.locator('#v_mijn .m2-hoofd').screenshot({path:F+'/agenda-beurten.png'});
  const n1=await p.locator('#v_mijn [data-r=rwag]').count();if(n1!==1)throw new Error('bij de wedstrijd: '+n1+' knoppen in plaats van 1');
  // toernooidag: vertrek 11:55 (trainer), aanwezig 12:40, laatste wedstrijd 14:00, dus thuis om 16:45
  eis(await haal('#v_mijn [data-r=rwag][data-id=a]'),['rijden-','DTSTART:20270116T105500Z','DTEND:20270116T154500Z','SUMMARY:Rijden volleybal L5 2','13:00 uit tegen Tegen','LOCATION:Hal\\; Noord\\, Dorp','11:55','Aanwezig 12:40','UID:rw-a@'],'rijden');
  await p.click('#v_mijn .m2-tg[data-tab=rw]');await p.waitForSelector('#v_mijn .mj-rwd');
  const n2=await p.$$eval('#v_mijn [data-rwag]',l=>l.map(x=>x.dataset.rwag).join());if(n2!=='a,c,e')throw new Error('schema: knop bij '+n2+' in plaats van a,c,e');
  eis(await haal('#v_mijn [data-rwag=c]'),['wassen-','DTSTART;VALUE=DATE:20270123','DTEND;VALUE=DATE:20270124','SUMMARY:Shirts wassen L5 2'],'wassen');
  // reistijd onbekend: begint bij aanwezig zijn, zonder vertrektijd
  const e=await haal('#v_mijn [data-rwag=e]');eis(e,['DTSTART:20270130T114000Z','DTEND:20270130T140000Z'],'zonder reistijd');if(/Vertrek/.test(e))throw new Error('vertrektijd zonder reistijd: '+e);
  if(F)await p.locator('#v_mijn .mj-rw').screenshot({path:F+'/agenda-schema.png'});
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');
  // net ingeschreven: de knop staat er meteen
  await p.evaluate(()=>{__L.push({id:'f',w:'2027-01-30',soort:'was',naam:'Yannick (Mila)',plek:0,uid:'ik'});mijnVerversen();});await p.waitForSelector('#v_mijn [data-rwag=f]');
 }finally{await c.close();}
});
