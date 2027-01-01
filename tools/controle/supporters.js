// supporter.html: één team volgen zonder account, in elke toestand (vooraf, live, geen live stand, uitslag, mini's, geen internet), en de regel "Deel met supporters" in de app.
// De Nevobo is nep; de klok staat rond de wedstrijd van 16 januari 2027. FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO;let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const basis=new URL('.',url).href,eis=(ok,t)=>{if(!ok)throw new Error(t);};
 const item=(t,ds,d,st)=>'<item><title><![CDATA['+t+']]></title><description><![CDATA['+ds+']]></description>'+(d?'<pubDate>'+new Date(d).toUTCString()+'</pubDate>':'')+'</item>',rss=L=>'<?xml version="1.0"?><rss><channel>'+L.join('')+'</channel></rss>';
 const prog=(d,kop,a,c,code,loc)=>item(kop+': '+a+' - '+c,'Wedstrijd: '+code+' CE, Datum: x, Speellocatie: '+loc,d),uit=(d,a,c,s,sets)=>item(a+' - '+c+', Uitslag: '+s,'Wedstrijd: '+a+' - '+c+', Uitslag: '+s+', Setstanden: '+sets,d);
 const BR='Breehoek, Marktstraat 59, 3925JP  Scherpenzeel GLD',CAMP='De Camp, De Bosrand 15 -17, 3931AP  Woudenberg',W='2027-01-16T13:00:00+01:00';
 const MB=()=>({p:[item(': Woudenberg MB 1 - Libero MB 1','Wedstrijd: 5000BM2A',null),prog(W,'16 jan 13:00',"Set Up '69 MB 1",'Woudenberg MB 1','5000MB2B2',BR),prog('2027-01-23T09:30:00+01:00','23 jan 9:30','Surf MB 1','Woudenberg MB 1','5000MB2B2','De Slag, Zuiderinslag 2, 3871MR  Hoevelaken'),prog('2027-01-30T14:30:00+01:00','30 jan 14:30','Woudenberg MB 1','Evoba <b>x</b> MB 1','5000MB2B2',CAMP)],
  u:[uit('2026-12-12T14:30:00+01:00','Woudenberg MB 1','Pauwervoll MB 2','4-0','25-15, 25-18, 25-15, 25-22')],wed:[{'@id':'/competitie/wedstrijden/x/1',tijdstip:W,status:{waarde:'gepland'}}],live:null});
 const pi=(p,n,pos,g,pt)=>({poule:'/competitie/poules/regio-oost/'+p,omschrijving:n,positie:pos,gespeeld:g,punten:pt}),EEN='eerste-helft-b/regio-oost-mb2l1-9',TWEE='tweede-helft-b/regio-oost-mb2b2-11';
 const open=async(o,f)=>{const c=await b.newContext({viewport:{width:o.breed||390,height:844},deviceScaleFactor:F?2:1,locale:'nl-NL',timezoneId:'Europe/Amsterdam',reducedMotion:'reduce',serviceWorkers:'block',userAgent:o.ua});const N=Object.assign(MB(),o.n||{}),log=[];
  try{await c.route(blok,r=>r.abort());await c.route('https://api.nevobo.nl/**',r=>{if(N.dicht)return r.abort();const u=decodeURIComponent(r.request().url());log.push(u);const js=x=>r.fulfill({status:x?200:404,contentType:'application/ld+json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(x||{})}),rs=L=>r.fulfill({contentType:'text/xml',headers:{'access-control-allow-origin':'*'},body:rss(L)});
    if(/programma\.rss/.test(u))return rs(N.p);if(/resultaten\.rss/.test(u))return rs(N.u);if(/\/live$/.test(u))return js(N.live);if(/wedstrijden\?/.test(u))return js({'hydra:member':N.wed});
    const een=[pi(EEN,'Zeewolde MB 2',1,8,35),pi(EEN,'Woudenberg MB 1',2,8,28),pi(EEN,'Pauwervoll MB 2',3,8,11)],twee=[pi(TWEE,'Surf MB 1',N.s2?1:0,N.s2?1:0,5),pi(TWEE,'Woudenberg MB 1',N.s2?2:0,N.s2?1:0,4)];
    if(/pouleindelingen\?team/.test(u))return js({'hydra:member':[een[1],twee[1]]});return js({'hydra:member':/mb2b2/.test(u)?twee:een});});
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.clock.install({time:new Date(o.nu||'2027-01-01T12:00:00+01:00')});await p.goto(basis+'supporter.html#'+(o.team||'mb-1'));
   const t=async(...L)=>{for(const x of L)await p.waitForFunction(x=>document.getElementById('m').innerText.replace(/\s+/g,' ').includes(x),x,{timeout:8000}).catch(async()=>{throw new Error('"'+x+'" ontbreekt in: '+(await p.innerText('#m')).replace(/\s+/g,' ').slice(0,500));});};
   await f({p,N,t,c,log});eis(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'schuift opzij');
   if(F)await p.screenshot({path:F+'/supp-'+o.foto+'.png',fullPage:true});
   if(axe){await p.evaluate(axe);const r=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes[0].target.join(' ')));eis(!r.length,'toegankelijkheid: '+r.join('; '));}
   eis(!err.length,err.join('; '));}finally{await c.close();}};
 // na elkaar: veel vensters tegelijk maken de controles ernaast traag (het live duel meet echte tijd)
 await stap('Supporters: vooraf staat de volgende wedstrijd er, met route, agenda en stand',()=>open({foto:'vooraf'},async({p,t})=>{
  await t('Meisjes B, team 1','Zaterdag 16 januari','13:00 uur','Uitwedstrijd tegen Set Up \'69','Nog 15 dagen','Marktstraat 59, Scherpenzeel','Gewonnen met 4 – 0','Thuis tegen Evoba <b>x</b>, in De Camp','Op 16 januari begint een nieuwe competitie. In de vorige werd het team 2e van de 3.');
  eis(/destination=Breehoek%2C%20Marktstraat%2059%2C%203925JP%20Scherpenzeel/.test(await p.getAttribute('.knop.vol','href')),'route');
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#agenda')]),ics=fs.readFileSync(await d.path(),'utf8');eis(/DTSTART:20270116T120000Z/.test(ics)&&/LOCATION:Breehoek\\, Marktstraat 59/.test(ics)&&/tegen Set Up '69/.test(ics),'agenda: '+ics);}));
 await stap('Supporters: op Android opent de agenda ingevuld',()=>open({foto:'android',ua:'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile'},async({p,t,c})=>{await t('13:00 uur');let u='';await c.route('https://calendar.google.com/**',r=>{u=r.request().url();r.fulfill({body:'ok'});});
  const [q]=await Promise.all([c.waitForEvent('page'),p.click('#agenda')]);await q.waitForLoadState();eis(/dates=20270116T120000Z\/20270116T140000Z/.test(u),u);await q.close();}));
 await stap('Supporters: live stand, Woudenberg altijd bovenaan, daarna vanzelf de uitslag',()=>open({foto:'live',nu:'2027-01-16T14:10:00+01:00',n:{live:{stand:[1,2],sets:[[21,25],[25,22],[19,25],[15,18]]}}},async({p,N,t})=>{
  await t('Nu bezig, set 4','Woudenberg 18 Set Up \'69 15','Woudenberg staat voor met 2 sets tegen 1.','Set 1 25 – 21','Set 4, nu bezig 18 – 15');if(F)await p.screenshot({path:F+'/supp-live1.png',fullPage:true});
  N.live={stand:[1,2],sets:[[21,25],[25,22],[19,25],[15,19]]};await p.clock.runFor(16000);await t('Woudenberg 19');
  N.live=null;N.wed=[Object.assign({},N.wed[0],{status:{waarde:'gespeeld'},eindstand:[1,3],setstanden:[{set:2,puntenA:25,puntenB:22},{set:1,puntenA:21,puntenB:25},{set:3,puntenA:19,puntenB:25},{set:4,puntenA:20,puntenB:25}]})];
  await p.clock.runFor(76000);await t('Gewonnen!','Woudenberg 3 Set Up \'69 1','Set 1 25 – 21','Set 4 25 – 20','Volgende wedstrijden');}));
 await stap('Supporters: geen live stand staat er duidelijk bij',()=>open({foto:'stil',nu:'2027-01-16T13:20:00+01:00'},async({t})=>{await t('Nu bezig','nog geen live stand','Route ernaartoe','Zaterdag 23 januari, 9:30 uur');}));
 await stap('Supporters: dag erna de uitslag met de nieuwe stand, twee dagen later weer de volgende wedstrijd',async()=>{const u=MB(),n={p:u.p.slice(2),u:u.u.concat(uit(W,"Set Up '69 MB 1",'Woudenberg MB 1','3-1','25-21, 25-20, 20-25, 25-22')),s2:1};
  await open({foto:'na',nu:'2027-01-17T10:00:00+01:00',n},async({p,t})=>{await t('Verloren','Woudenberg 1 Set Up \'69 3','Set 3 25 – 20','Plek Team Punten');eis(/2\s+Woudenberg\s+4/.test(await p.innerText('.wij')),'eigen regel in de stand');});
  await open({foto:'na2',nu:'2027-01-18T10:00:00+01:00',n},async({t})=>{await t('Zaterdag 23 januari','Nog 5 dagen','Verloren met 1 – 3');});});
 await stap('Supporters: mini\'s met meer wedstrijden op een dag',()=>open({foto:'mini',team:'l1-1',breed:320,nu:'2027-01-20T10:00:00+01:00',n:{p:[['09:50',"Set Up '69 L2 1",'Woudenberg L1 1'],['10:10','Woudenberg L1 1','Surf L2 1'],['10:50','Woudenberg L2 2','Woudenberg L1 1']].map(x=>prog('2027-01-23T'+x[0]+':00+01:00','23 jan '+x[0],x[1],x[2],'5000VV22BD','Hokhorst, De Hokhorst 1, 3927GX  Renswoude')),
   u:[uit('2026-12-12T10:30:00+01:00','Woudenberg L1 1','Surf L2 2','0-2','16-19'),uit('2026-12-12T10:50:00+01:00','Renswouw L2 2','Woudenberg L1 1','1-1','8-8')]}},async({t})=>{await t('Mini’s level 1, team 1','Zaterdag 23 januari','9:50 uur','3 wedstrijden in Renswoude','10:50 uur Tegen Woudenberg L2 2','Vorige keer, 12 december','Verloren met 0 – 2','Gelijk, 1 – 1');}));
 await stap('Supporters: zonder internet de bewaarde wedstrijden, en een foute link legt uit wat je doet',async()=>{
  await open({foto:'offline'},async({p,N,t})=>{await t('Zaterdag 16 januari','2e van de 3');N.dicht=true;await p.reload();await t('Zaterdag 16 januari','Verversen lukt nu niet');});
  await open({foto:'fout',n:{dicht:true}},async({p,N,t})=>{await t('laden lukt nu niet');N.dicht=false;await p.click('#weer');await t('Zaterdag 16 januari');});
  await open({foto:'link',team:'keistad'},async({t})=>t('Deze link klopt niet'));
  await open({foto:'leeg',n:{p:[],u:[]}},async({t})=>t('Geen wedstrijden gepland'));});
 await stap('Deel met supporters: regel op Home bij een gekozen team, met de goede link',async()=>{const c=await b.newContext({viewport:{width:390,height:844},locale:'nl-NL',timezoneId:'Europe/Amsterdam',reducedMotion:'reduce',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());await c.addInitScript(()=>{sessionStorage.setItem('vvw.spl','1');localStorage.setItem('vvw.pwa.weg','1');const w=(d,t)=>({t:Date.now()+d*864e5,team:t,a:'Woudenberg '+t,b:'Surf '+t,zaal:'De Camp',plaats:'Woudenberg',url:'https://x.nl/'});localStorage.setItem('vvw_home_v2',JSON.stringify({p:[w(2,'MB 1'),w(3,'DS 1')],u:[],bij:Date.now()}));});
   const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSupporters&&window.HM,null,{timeout:30000});eis(!await p.$('#v_home [data-supp]'),'staat er zonder team');
   await p.evaluate(()=>{HM.kiesTeam('MB 1');window.__o=[];window.open=u=>{__o.push(u);};});await p.click('#v_home [data-supp="MB 1"]');const u=decodeURIComponent((await p.evaluate(()=>__o))[0]||'');eis(/^https:\/\/wa\.me\/\?text=Hoi!/.test(u)&&u.endsWith('/supporter.html#mb-1'),u);
   eis(await p.evaluate(()=>vvwSupporters.link('Keistad HS 1')===''&&vvwSupporters.link('MA').endsWith('#ma')&&vvwSupporters.link('L5 2').endsWith('#l5-2')),'teamcodes');
   if(F){await p.locator('#v_home [data-supp]').scrollIntoViewIfNeeded();await p.screenshot({path:F+'/supp-home.png'});}}finally{await c.close();}});
};
