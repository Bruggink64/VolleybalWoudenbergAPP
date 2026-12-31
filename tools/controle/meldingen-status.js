// Meldingen (push.js) met een nagemaakte telefoon en verzender: wat de app doorgeeft, het bijhouden, de status en de testmelding bij Meer.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('meldingen: doorgeven, statuscheck en testmelding',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  const V={doc:null,vragen:[],stuk:false,test:[201]};
  await c.route(blok,r=>r.abort());
  await c.route('https://meldingen-bezorger.*/**',r=>{
   const pad=new URL(r.request().url()).pathname,o=JSON.parse(r.request().postData()||'{}');V.vragen.push([pad,o]);
   const uit=(status,j)=>r.fulfill({status,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},contentType:'application/json',body:JSON.stringify(j)});
   if(V.stuk)return uit(502,{});
   if(pad==='/toestel'){V.doc=o;return uit(200,{soorten:o.soorten.filter(x=>x!=='beheer'),account:!!o.account,lid:V.lid||[]});}
   if(pad==='/status')return uit(200,{bekend:!!(V.doc&&V.doc.sub&&V.doc.sub.endpoint===o.ep),laatst:0});
   return uit(200,{status:pad==='/test'?V.test.shift():200});});
  await c.addInitScript(alsTrainer);
  await c.addInitScript(()=>{
   localStorage.setItem('vvw.anoniem',JSON.stringify({uid:'an',tok:'tok-an',ref:'r',exp:Date.now()+36e5}));
   let n=0,sub=null;window.__sub=()=>sub;window.__weg=()=>{sub=null;};
   const maak=()=>{const endpoint='https://push.voorbeeld.nl/'+(++n);return sub={endpoint,options:{},toJSON:()=>({endpoint,keys:{p256dh:'p',auth:'a'}}),unsubscribe:async()=>{sub=null;return true;}};};
   const reg={active:{postMessage(){}},pushManager:{getSubscription:async()=>sub,subscribe:async()=>maak()},getNotifications:async()=>[],addEventListener(){},update:async()=>{}};
   Object.defineProperty(ServiceWorkerContainer.prototype,'ready',{get:()=>Promise.resolve(reg)});
   window.PushManager=window.PushManager||function(){};window.Notification=function(){};Notification.permission='granted';Notification.requestPermission=async()=>'granted';});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwPush&&vvwPush.status&&window.meerView&&window.vvwAnoniem,null,{timeout:30000});
  await p.evaluate(()=>{window.vvwFire={tok:async()=>window.__tok||''};localStorage.removeItem('vvw.account');});
  const moet=(kreeg,wil,wat)=>{if(JSON.stringify(kreeg)!==JSON.stringify(wil))throw new Error(wat+': verwacht '+JSON.stringify(wil)+', kreeg '+JSON.stringify(kreeg));};
  const doe=(f,...a)=>p.evaluate(([f,a])=>vvwPush[f](...a).then(()=>'ok',e=>String(e.status||e.code||e.message)),[f,a]),D=()=>V.doc&&[V.doc.soorten,V.doc.teams,V.doc.uit];
  // aan- en uitzetten
  moet(await doe('aan',['DS 1']),'ok','wedstrijd aan');moet(D(),[['wed'],['ds1'],[]],'stand na wedstrijd aan');
  moet(await doe('zetNieuws',true),'ok','nieuws');await p.evaluate(()=>{localStorage.setItem('vvw.account','1');window.__tok='tok-acc';});
  moet(await doe('zetSoort','prik',true,['MB 1']),'ok','teamberichten');moet(D(),[['wed','prik','nieuws'],['ds1','mb1'],['mb1']],'stand: geen ongevraagde wedstrijdmelding');moet(V.doc.account,'tok-acc','account mee');
  moet(await p.evaluate(()=>[vvwPush.staatAan('DS 1'),vvwPush.staatAan('MB 1'),vvwPush.soortAan('prik'),vvwPush.nieuwsAan()]),[true,false,true,true],'schakelaars');
  moet(await doe('apparaatAan','pushbeheer'),'403','beheer zonder beheerder te zijn');moet(await p.evaluate(()=>vvwPush.apparaatStaatAan('pushbeheer')),false,'beheer blijft uit');
  // storing: de schakelaar blijft zoals hij was, en later gaat het vanzelf goed
  V.stuk=true;moet(await doe('zetNieuws',false),'502','storing');moet(await p.evaluate(()=>vvwPush.nieuwsAan()),true,'na storing');V.stuk=false;
  // het adres verdween: bijhouden meldt het toestel opnieuw aan
  await p.evaluate(()=>{__weg();localStorage.removeItem('vvw.pushvuil');});moet(await p.evaluate(()=>vvwPush.bijhouden()),true,'nieuw adres');moet(V.doc.sub.endpoint,await p.evaluate(()=>__sub().endpoint),'nieuw adres doorgegeven');
  moet(await p.evaluate(()=>vvwPush.bijhouden()),false,'niets te doen');
  // weg bij een team: ook de wedstrijdmelding van dat team
  V.lid=['ds1','mb1'];await p.evaluate(()=>vvwPush.bijhouden(true));V.lid=['mb1'];await p.evaluate(()=>vvwPush.bijhouden(true));moet(V.doc.teams,['mb1'],'na een teamwissel');
  // status en testmelding op het scherm
  await p.evaluate(()=>{setView('home');vvwMeer.toonMeldingen();});const st='.nl-mstat',tekst=()=>p.textContent(st);
  await p.waitForFunction(()=>/Dit toestel is aangemeld/.test(document.querySelector('.nl-mstat').textContent));
  if(process.env.FOTO)await p.locator('section[aria-labelledby="nlMeerW"]').screenshot({path:process.env.FOTO+'-status.png'});
  V.test=[410,201];const oud=await p.evaluate(()=>__sub().endpoint);await p.click(st+' [data-a="test"]');await p.waitForFunction(()=>/Verstuurd\./.test(document.querySelector('.nl-mstat').textContent));
  if(V.doc.sub.endpoint===oud)throw new Error('vervallen adres is niet vervangen');
  // uitloggen: geen account meer mee. Alles uit: leeg, en het abonnement opgezegd
  await p.evaluate(()=>{localStorage.removeItem('vvw.account');vvwPush.bijwerk();return vvwPush.bijhouden();});moet(V.doc.account,'','na uitloggen');
  await doe('zetNieuws',false);await doe('zetSoort','prik',false);await doe('uit');moet([V.doc.soorten,await p.evaluate(()=>__sub())],[[],null],'alles uit');
 }finally{await c.close();}
});
