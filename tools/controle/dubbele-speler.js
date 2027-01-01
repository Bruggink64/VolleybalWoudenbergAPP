// Dubbele speler (januari 2027): de trainer typte "Aline", haar account heet "Alinebeukens". Mijn vraagt of dat dezelfde is; Ja geeft één
// regel met haar eigen antwoord, ook in de opstelling. Nee blijft onthouden. Zonder dubbele naam geen vraag. Alle gegevens zijn nep.
module.exports=async({b,url,blok,stap})=>stap('dubbele speler samenvoegen op Mijn',async()=>{
 const F=process.env.FOTO,open=async f=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',timezoneId:'Europe/Amsterdam',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());
   await c.addInitScript(()=>{const L={'vvw.stijl2':1,'vvw.pwa.weg':1,'vvw.thema':'dark','vvw.rol':'trainer','vvw.account.naam':'Mark','vvw.teams.toegewezen':'["MA 1"]',sgAdmin:'1','vvw.account':'1',
     'vvw.mijnteam':JSON.stringify([{team:'MA 1',gid:'ma1',spelers:['Aline','Alinebeukens','Lynn'],opst:{SV:'Alinebeukens'}}])};
    sessionStorage.setItem('vvw.spl','1');Object.entries(L).forEach(([k,v])=>localStorage.setItem(k,String(v)));});
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.clock.setFixedTime(new Date('2027-01-07T18:00:00+01:00'));await p.goto(url);
   await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRooster&&window.vvwSpelers&&window.vvwMijn2&&window.vvwFire,null,{timeout:30000});
   await p.evaluate(()=>{const s=v=>({stringValue:v}),T=window.__T={naam:'Alinebeukens',was:''},I={er:1,hulp:{},prik:[],tt:[{d:5,u:'19:00',m:90,z:'De Camp',v:'veld 2'}]};window.__ZET=[];
    Object.assign(vvwSpelers,{info:()=>I,leesInfo:async()=>I,deel:async()=>{}});vvwAcc.aan=()=>true;vvwAcc.gebruiker=()=>({uid:'ik'});vvwAcc.eigenNaam=()=>'Mark';
    const rij=()=>({name:'x/ma1_u1',fields:{team:s('ma1'),teamnaam:s('MA 1'),naam:s(T.naam),was:s(T.was),uid:s('u1'),status:s('ok'),rol:s('speler'),door:s('Speler-link')}});
    Object.assign(vvwFire,{user:async()=>({uid:'ik',bevestigd:true}),lees:async()=>null,lijst:async()=>({documents:[]}),wis:async()=>{__ZET.push('wis');},vraagEn:async()=>[],
     schrijf:async(c,i,f,m)=>{if(c!=='teamspeler')return;__ZET.push(i+' '+f.naam.stringValue+' '+f.was.stringValue+' '+m);T.naam=f.naam.stringValue;T.was=f.was.stringValue;},
     vraag:async(c,k)=>c==='teamspeler'&&k==='team'?[rij()]:c==='aanwezig'&&k==='team'?[{name:'x/a',fields:{team:s('ma1'),ev:s('t202701081900'),uid:s('u1'),naam:s('Alinebeukens'),st:s('ja')}}]:[]});
    setView('mijn');mijnVerversen();});
   await p.click('[data-m2k=wie] summary');await p.waitForSelector('.m2-dub');await f(p);if(err.length)throw new Error(err.join('; '));
  }finally{await c.close();}};
 const namen=p=>p.$$eval('.m2-wie b',L=>L.map(x=>x.textContent).sort().join()),foto=async(p,n)=>{if(F)await p.screenshot({path:F+'/dubbel-'+n+'.png'});};
 await open(async p=>{
  if(await namen(p)!=='Aline,Alinebeukens,Lynn')throw new Error('vooraf: '+await namen(p));
  await p.$eval('.m2-dub',e=>e.scrollIntoView({block:'center'}));await foto(p,'vraag');await p.click('[data-r=dubja]');
  await p.waitForFunction(()=>document.querySelectorAll('.m2-wie b').length===2&&!document.querySelector('.m2-dub'),null,{timeout:5000}).catch(async()=>{throw new Error('na Ja: '+await namen(p));});
  if(await namen(p)!=='Aline,Lynn')throw new Error('na Ja: '+await namen(p));
  const u=await p.evaluate(()=>({z:__ZET.join(';'),t:JSON.parse(localStorage.getItem('vvw.mijnteam'))[0],k:document.querySelector('.m2-wie li').innerText.replace(/\s+/g,' ')}));
  if(u.z!=='ma1_u1 Aline Alinebeukens naam,was')throw new Error('geschreven: '+u.z);
  if(u.t.spelers.join()!=='Aline,Lynn'||u.t.opst.SV!=='Aline')throw new Error(JSON.stringify(u.t));
  if(!/^Aline Komt/.test(u.k))throw new Error('haar antwoord is weg: '+u.k);await foto(p,'klaar');});
 await open(async p=>{await p.click('[data-r=dubnee]');await p.waitForFunction(()=>!document.querySelector('.m2-dub'));
  await p.evaluate(()=>mijnVerversen());if(await p.$('.m2-dub')||await namen(p)!=='Aline,Alinebeukens,Lynn'||(await p.evaluate(()=>__ZET.length)))throw new Error('Nee wordt niet onthouden');});
});
