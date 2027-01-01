// "Volg dit team" zonder account: op supporter.html (onthouden, meer teams, meldingen, iPhone-uitleg, keuzelijst) en in de app (Home toont het team, schakelaar bij de ster).
// De Nevobo, de telefoon en de verzender zijn nep. FOTO=map bewaart schermafbeeldingen.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO;let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const basis=new URL('.',url).href,eis=(ok,t)=>{if(!ok)throw new Error(t);},H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
 const item=(t,d)=>'<item><title><![CDATA['+t+']]></title><description><![CDATA[Wedstrijd: 5000MB2B2 CE, Speellocatie: De Camp, De Bosrand 15, 3931AP  Woudenberg]]></description><pubDate>'+new Date(d).toUTCString()+'</pubDate></item>',rss=L=>'<?xml version="1.0"?><rss><channel>'+L.join('')+'</channel></rss>';
 const W=t=>item('16 jan 13:00: Woudenberg '+t+' - Surf '+t,'2027-01-16T13:00:00+01:00');
 const open=async(o,f)=>{const c=await b.newContext({viewport:{width:o.breed||390,height:844},deviceScaleFactor:F?2:1,locale:'nl-NL',timezoneId:'Europe/Amsterdam',reducedMotion:'reduce',serviceWorkers:'block',userAgent:o.ua});const V={doc:null,stuk:false,n:0};
  try{await c.route(blok,r=>r.abort());
   await c.route('https://api.nevobo.nl/**',r=>{const u=decodeURIComponent(r.request().url()),x=L=>r.fulfill({contentType:'text/xml',headers:H,body:rss(L)});
    if(/vereniging\/CKL8Z3K\/programma/.test(u))return x([W('HS 2'),W('L5 2'),W('MB 1'),W('DS 1'),W('MA'),W('JA'),W('JA 1'),item('16 jan 13:00: Surf DS 4 - Vallei Finance Group Woudenberg DS 1','2027-01-16T13:00:00+01:00')]);
    if(/programma\.rss/.test(u))return x([W(/meiden-b/.test(u)?'MB 1':'HS 2')]);if(/resultaten\.rss/.test(u))return x([]);return r.fulfill({status:200,headers:H,contentType:'application/ld+json',body:'{"hydra:member":[]}'});});
   await c.route('https://meldingen-bezorger.*/**',r=>{const d=JSON.parse(r.request().postData()||'{}');V.n++;if(V.stuk)return r.fulfill({status:502,headers:H,body:'{}'});V.doc=d;return r.fulfill({status:200,headers:H,contentType:'application/json',body:JSON.stringify({soorten:d.soorten||[],account:false,lid:[]})});});
   await c.addInitScript(o=>{if(window.__nep||!location.protocol.startsWith('http'))return;window.__nep=1;sessionStorage.setItem('vvw.spl','1');localStorage.setItem('vvw.pwa.weg','1');
    for(const k in o.ls||{})if(localStorage.getItem(k)===null)localStorage.setItem(k,o.ls[k]);
    localStorage.setItem('vvw.anoniem',JSON.stringify({uid:'an',tok:'tok-an',ref:'r',exp:Date.now()+1e12}));
    if(o.geenPush){delete window.PushManager;delete window.Notification;return;}
    let n=0,sub=null;const reg={active:{postMessage(){}},pushManager:{getSubscription:async()=>sub,subscribe:async()=>{const endpoint='https://push.voorbeeld.nl/'+(++n);return sub={endpoint,options:{},toJSON:()=>({endpoint,keys:{p256dh:'p',auth:'a'}}),unsubscribe:async()=>{sub=null;return true;}};}},getNotifications:async()=>[],addEventListener(){},update:async()=>{}};
    Object.defineProperty(ServiceWorkerContainer.prototype,'ready',{get:()=>Promise.resolve(reg)});navigator.serviceWorker.register=async f=>{window.__sw=f;return reg;};
    window.PushManager=window.PushManager||function(){};window.Notification=function(){};Notification.permission=sessionStorage.getItem('__mag')||'default';
    Notification.requestPermission=async()=>{const a=o.weiger?'denied':'granted';Notification.permission=a;sessionStorage.setItem('__mag',a);return a;};},o);
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));if(!o.app)await p.clock.install({time:new Date('2027-01-01T12:00:00+01:00')});await p.goto(o.app?url:basis+'supporter.html'+(o.hash==null?'#mb-1':o.hash));
   const t=async(...L)=>{for(const x of L)await p.waitForFunction(x=>document.getElementById('m').innerText.replace(/\s+/g,' ').includes(x),x,{timeout:8000}).catch(async()=>{throw new Error('"'+x+'" ontbreekt in: '+(await p.innerText('#m')).replace(/\s+/g,' ').slice(0,600));});};
   const foto=async n=>{if(F)await p.screenshot({path:F+'/volg-'+n+'.png',fullPage:true});
    if(axe&&!o.app){await p.evaluate(axe);const r=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes[0].target.join(' ')));eis(!r.length,n+' toegankelijkheid: '+r.join('; '));}
    eis(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' schuift opzij');};
   const ls=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
   await f({p,V,t,c,foto,ls});eis(!err.length,err.join('; '));}finally{await c.close();}};
 // na elkaar: veel vensters tegelijk maken de controles ernaast traag (het live duel meet echte tijd)
 await stap('Volg dit team: onthouden, meldingen aan en uit, en stoppen',()=>open({},async({p,V,t,foto,ls})=>{
  await t('Volg dit team');eis(!await p.$('nav'),'balk zonder gevolgd team');eis(!await p.evaluate(()=>window.vvwPush),'push.js te vroeg geladen');await foto('knop');
  await p.click('#volg');await t('Je volgt dit team','Wil je een berichtje');eis(JSON.stringify(await ls('vvw.favteams'))==='["MB 1"]','niet bij de favorieten');eis(!V.n,'verzender gevraagd zonder dat de meldingen aan gingen');await foto('gevolgd');
  await p.click('#bel');await t('Je krijgt een berichtje op de avond voor een wedstrijd, en als de uitslag er is.','Zet meldingen uit');
  eis(JSON.stringify([V.doc.soorten,V.doc.teams,V.doc.uitslag,V.doc.uit,V.doc.account])==='[["wed"],["mb1"],["mb1"],[],""]',JSON.stringify(V.doc));eis(await p.evaluate(()=>window.__sw)==='sw.js','service worker');await foto('aan');
  await p.reload();await t('Zet meldingen uit');
  // storing bij stoppen: het team blijft staan, anders komen er meldingen die je nergens meer uit kunt zetten
  V.stuk=true;await p.click('#stop');for(let i=0;i<12;i++){await p.clock.runFor(1000);await p.waitForTimeout(30);}await t('Dat lukt nu niet','Je volgt dit team');eis((await ls('vvw.favteams')).length===1,'team weg terwijl de meldingen nog aan staan');
  V.stuk=false;await p.click('#stop');await t('Volg dit team');eis(JSON.stringify(V.doc.soorten)==='[]','meldingen niet uit');eis(JSON.stringify(await ls('vvw.favteams'))==='[]','nog favoriet');}));
 await stap('Volg dit team: twee teams, kiezen uit de lijst en wisselen bovenaan',()=>open({breed:320},async({p,V,t,foto,ls})=>{
  await p.click('#volg');await p.click('a[href="#kies"]');await t('Welk team wil je volgen?','Heren 2','Mini’s level 5, team 2');
  eis((await p.$$eval('.teams a',L=>L.map(a=>a.getAttribute('href')))).join()==='#ds-1,#hs-2,#ma,#mb-1,#ja-1,#l5-2','lijst');await foto('kies');
  await p.click('.teams a[href="#hs-2"]');await t('Heren 2','tegen Surf HS 2'.slice(0,10));await p.click('#volg');await t('Je volgt dit team');eis(await p.getAttribute('nav a[href="#hs-2"]','aria-current')==='page','gekozen team');await foto('twee');
  await p.click('nav a[href="#mb-1"]');await p.waitForFunction(()=>document.querySelector('h1').innerText.includes('Meisjes B, team 1'));await t('Je volgt dit team');
  await p.goto('about:blank');await p.goto(basis+'supporter.html');await t('Meisjes B, team 1');eis(p.url().endsWith('#mb-1'),'zonder team in de link: het eerste gevolgde team');}));
 await stap('Volg dit team: zonder team in de link de keuzelijst, geweigerd en ingelogd krijgen uitleg',async()=>{
  await open({hash:''},async({t})=>t('Welk team wil je volgen?','Dames 1'));
  await open({weiger:1},async({p,V,t,foto})=>{await p.click('#volg');await p.click('#bel');await t('Meldingen staan uit voor deze pagina');eis(!V.n,'toch aangemeld');await foto('geweigerd');});
  await open({ls:{'vvw.account':'1'}},async({p,t,ls})=>{await p.click('#volg');await p.click('#bel');await t('ben je ingelogd in de app');eis(!((await ls('vvw.push'))||{}).uitslag,'half aan');});});
 await stap('Volg dit team: iPhone legt uit hoe de pagina op het beginscherm komt',()=>open({geenPush:1,ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'},async({p,t,foto})=>{
  eis(await p.$('link[rel=manifest][href="supporter.webmanifest"]'),'manifest');await p.click('#volg');await t('Je volgt dit team','Zet op beginscherm');eis(!await p.$('#bel'),'knop die niets kan');await foto('iphone');}));
 await stap('Volg dit team: de app toont het gevolgde team op Home, met de meldingen bij de ster',()=>open({app:1,ls:{'vvw.favteams':'["MB 1"]'}},async({p,V,ls})=>{
  await p.evaluate(()=>{const w=(d,t)=>({t:Date.now()+d*864e5,team:t,a:'Woudenberg '+t,b:'Surf '+t,zaal:'De Camp',plaats:'Woudenberg',url:'https://x.nl/'});localStorage.setItem('vvw_home_v2',JSON.stringify({p:[w(2,'DS 1'),w(3,'MB 1')],u:[],bij:Date.now()}));});await p.reload();
  await p.waitForFunction(()=>window.__appKlaar&&window.vvwSupporters&&window.HM&&window.vvwPush,null,{timeout:30000});await p.evaluate(()=>vvwHomeTeken());
  eis(/Surf MB 1/.test(await p.innerText('.h2-kaart')),'kaart: '+await p.innerText('.h2-kaart'));eis(await p.inputValue('#hm_team')==='MB 1','team niet gekozen');
  const k='#v_home [data-volg="MB 1"]';eis(/Uit$/.test((await p.innerText(k)).trim()),'begint uit');await p.click(k);await p.waitForSelector(k+'[aria-pressed="true"]');eis(JSON.stringify(V.doc.uitslag)==='["mb1"]','uitslag');
  if(F){await p.locator(k).scrollIntoViewIfNeeded();await p.screenshot({path:F+'/volg-home.png'});}
  await p.evaluate(()=>vvwPush.aan(['DS 1']));eis(JSON.stringify([V.doc.teams,V.doc.uitslag])==='[["mb1","ds1"],["mb1"]]','ander team kreeg ongevraagd uitslagen: '+JSON.stringify(V.doc));
  await p.click('#hm_fav');eis(await p.$(k),'schakelaar weg terwijl de meldingen nog aan staan');await p.click(k);await p.waitForSelector(k,{state:'detached'});eis(JSON.stringify(V.doc.uitslag)==='[]','uitzetten');
  await p.evaluate(()=>HM.kiesTeam('DS 1'));eis(!await p.$('#v_home [data-volg]'),'staat er ook zonder ster');}));
};
