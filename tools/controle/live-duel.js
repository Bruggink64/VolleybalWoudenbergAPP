// Live duel (live.js) met twee spelers tegelijk: uitnodigen, aannemen, dezelfde baan, elkaars bal, uitslag, nog een keer en stoppen.
// De live database is hier een klein nagemaakt servertje (de echte regels test tools/regels/live.mjs). LIVE_DB=<adres> gebruikt een andere.
const http=require('http');
function server(){
 let D={},traag=40;const S=new Set(),pak=(o,P)=>P.reduce((a,k)=>a==null?null:a[k],o)??null;
 const zet=(P,v)=>{if(v&&v['.sv'])v=Date.now();if(v&&typeof v==='object')for(const k in v)if(v[k]&&v[k]['.sv'])v[k]=Date.now();let o=D;P.slice(0,-1).forEach(k=>{o=o[k]=o[k]||{};});if(v===null)delete o[P[P.length-1]];else o[P[P.length-1]]=v;return v;};
 const meld=(P,soort,data)=>S.forEach(s=>{if(s.P.every((k,i)=>P[i]===k)&&P.length>=s.P.length)s.res.write('event: '+soort+'\ndata: '+JSON.stringify({path:'/'+P.slice(s.P.length).join('/'),data})+'\n\n');});
 const srv=http.createServer((q,res)=>{const u=new URL(q.url,'http://x'),P=u.pathname.replace(/\.json$/,'').split('/').filter(Boolean),m=u.searchParams.get('x-http-method-override')||q.method;res.setHeader('Access-Control-Allow-Origin','*');
  if(m==='GET'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});const s={P,res};S.add(s);q.on('close',()=>S.delete(s));res.write('event: put\ndata: '+JSON.stringify({path:'/',data:pak(D,P)})+'\n\n');return;}
  let b='';q.on('data',x=>{b+=x;});q.on('end',()=>setTimeout(()=>{let v=m==='DELETE'?null:JSON.parse(b);if(m==='PATCH'){for(const k in v)zet(P.concat(k.split('/')),v[k]);meld(P,'patch',v);}else{v=zet(P,v);if(m==='DELETE')S.forEach(x=>{if(x.P.join()===P.join())x.res.write('event: cancel\ndata: null\n\n');});else meld(P,'put',v);}res.end(JSON.stringify(v));},/"p\//.test(b)?traag:40));}); // 40 ms onderweg, tikken instelbaar
 return new Promise(r=>srv.listen(0,'127.0.0.1',()=>r({url:'http://127.0.0.1:'+srv.address().port,stop:()=>{srv.closeAllConnections();srv.close();},data:()=>D,traag:ms=>{traag=ms;}})));
}
module.exports=async({b,url,blok,stap})=>stap('Live duel: twee spelers op dezelfde baan, uitslag gelijk, nog een keer en stoppen',async()=>{
 const s=await server(),FB={},C=[],P={},foto=process.env.LIVE_FOTO;
 const maak=async(u,naam)=>{
  const c=await b.newContext({viewport:u==='ua'?{width:390,height:844}:{width:1280,height:800},serviceWorkers:'block',timezoneId:'Europe/Amsterdam',locale:'nl-NL'});C.push(c);await c.route(blok,r=>r.abort());
  // de stuurpiloot kijkt bij elke rekenstap, niet per beeld: anders botst hij op een trage machine die beelden overslaat
  await c.route(/\/kern\.\w+\.js/,async r=>{const a=await r.fetch(),t=await a.text(),n=t.replace('i++)bij(1/LSTAP);','i++){if(window.__stuur)__stuur();bij(1/LSTAP);}'); // spel.js zit in de bundel kern
   if(n===t)throw new Error('live-duel.js (controle): lus in spel.js niet gevonden');await r.fulfill({response:a,body:n});});
  await c.exposeFunction('__fb',(wat,k,v)=>{if(wat==='zet')FB[k]={name:'x/'+k.split('/')[1],fields:v};else if(wat==='wis')delete FB[k];else return Object.keys(FB).filter(x=>x.startsWith(k+'/')&&Object.keys(v).every(y=>(FB[x].fields[y]||{}).stringValue===v[y])).map(x=>FB[x]);});
  const p=P[u]=await c.newPage();p.fouten=[];p.on('pageerror',e=>p.fouten.push(e.message));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwLive&&window.vvwSpel,null,{timeout:30000});
  await p.evaluate(([u,naam,db])=>{window.vvwLiveDb={url:db};
   window.vvwFire=Object.assign(window.vvwFire||{},{tok:async()=>'t-'+u,user:async()=>({uid:u,bevestigd:true}),lees:async()=>null,lijst:k=>__fb('vraag',k,{}),vraag:(k,f,w)=>__fb('vraag',k,{[f]:w}),schrijf:(k,i,f)=>__fb('zet',k+'/'+i,f),wis:(k,i)=>__fb('wis',k+'/'+i)});
   Object.assign(vvwSpelers,{status:()=>({status:'ok',rol:'speler',naam}),mijnAanm:()=>[{id:'ds3',team:'DS 3',status:'ok',rol:'speler'}]});vvwSpel.plek=()=>({team:'DS 3'});
   const v=document.createElement('main');v.id='proef';v.style.cssText='position:fixed;inset:0;overflow:auto;z-index:9998;background:#111;padding:12px';document.body.prepend(v);window.mijnVerversen=()=>{v.innerHTML=vvwLive.kaart();};
   window.__baan=[];window.__hulp=true; // stuurpiloot: mikt op het midden van het volgende net
   // wat ziet deze speler van de ander, en waar was hij zelf echt?
   window.__zag=[];window.__ik={};const lv0=vvwSpel.live;vvwSpel.live=(w,L)=>{const an=L.ander;L.ander=s=>{const g=an(s);if(g&&!g.af&&__hulp)__zag.push([g.stap,g.y]);return g;};lv0(w,L);};
   window.__stuur=()=>{const q=vvwSpel.staat(),cv=document.querySelector('dialog.lv canvas');if(!q||!cv)return;__ik[q.stap]=q.y;if(q.stap<window.__stap)__baan=[];window.__stap=q.stap;if(q.baan!=null&&!__baan.some(x=>x[0]===q.teller))__baan.push([q.teller,q.baan]);
    if(window.__hulp&&q.st==='bezig'&&q.vy>-100&&q.y>(q.n?q.n.gy+q.n.g-38:260))cv.onpointerdown({preventDefault(){},clientX:5,clientY:500});};
   mijnVerversen();vvwLive.kijk();},[u,naam,process.env.LIVE_DB||s.url]);return p;};
 try{
  ['ua:Ada:ds3:speler','ub:Bo:l41:ouder','uc:Cas:ds3:trainer'].concat(Array.from({length:9},(_,i)=>'u'+i+':Naam'+i+':hs'+i+':speler')).forEach(x=>{const [u,n,t,rol]=x.split(':');FB['spelclub/'+u]={name:'x/'+u,fields:{uid:{stringValue:u},naam:{stringValue:n},team:{stringValue:t},tnaam:{stringValue:t.toUpperCase()},score:{integerValue:'9'},rol:{stringValue:rol}}};});
  const [A,B]=await Promise.all([maak('ua','Ada'),maak('ub','Bo')]),fout=t=>{throw new Error(t);};
  const klik=(p,wat)=>p.click(wat,{timeout:12000}).catch(async e=>fout('scherm: '+(await p.evaluate(()=>(document.querySelector('dialog.lv')||document.body).innerText.slice(0,200))).replace(/\n+/g,' | ')+'. '+(p===A?'A':'B')+' klikt '+wat+': '+(/[^\n]*intercepts[^\n]*/.exec(e.message)||[e.message.split('\n')[0]])[0].trim()));
  const tekst=(p,r,ms)=>p.waitForFunction(r=>{const o=document.querySelector('dialog.lv .sp-ov');return !!o&&o.style.display!=='none'&&new RegExp(r).test(o.innerText);},r,{timeout:ms||8000}).catch(async()=>fout('geen "'+r+'" maar: '+await p.evaluate(()=>(document.querySelector('dialog.lv')||document.body).innerText.slice(0,200))));
  await A.evaluate(()=>localStorage.setItem('vvw.livesets',JSON.stringify({'ua ub':[2,1],'ua uc':[7,7]})));
  await klik(A,'#proef [data-lvk]');const w=await A.locator('#proef [data-lvd]').allInnerTexts();if(w[0]!=='Cas DS3, trainer'||w.length!==11||!w.includes('Bo L41, ouder'))fout('lijst: '+w);await A.fill('#proef [data-lvz]','l41');if(await A.locator('#proef [data-lvd]:visible').count()!==1)fout('zoeken');if(foto)await A.screenshot({path:foto+'/kiezen.png'});await klik(A,'#proef [data-lvd=ub]');await tekst(A,'Wachten op Bo');if(foto)await A.screenshot({path:foto+'/wachten.png'});
  await B.evaluate(()=>vvwLive.kijk());await B.waitForSelector('.lv-uit');if(!/Ada daagt je live uit/.test(await B.innerText('.lv-uit')))fout('strook');if(foto)await B.screenshot({path:foto+'/strook.png'});
  await klik(B,'.lv-uit [data-ja]');if(Object.keys(FB).some(k=>k.startsWith('liveduel/')))await A.waitForTimeout(300);
  // setstand: A had al 2-1 staan tegen B (en iets anders tegen Cas), B heeft een nieuwe telefoon; daarna telt elk potje bij allebei mee
  const st=[2,1],sets=async(wat)=>{const [a,b]=await Promise.all([A,B].map(p=>p.evaluate(()=>{const e=document.querySelector('.lv-sets');return e.offsetHeight?e.innerText.replace(/\s+/g,' '):'weg';})));if(a!=='Sets '+st.join(' - ')||b!=='Sets '+st.slice().reverse().join(' - '))fout('setstand '+wat+': '+a+' en '+b+', verwacht '+st);};
  const tel=async()=>{const a=pt(await lees(A));if(a[0]!==a[1])st[a[0]>a[1]?0:1]++;await sets('na een potje');};
  const speel=async(ronde,ms)=>{
   for(const p of [A,B])await p.waitForFunction(()=>(vvwSpel.staat()||{}).st==='bezig'&&!document.querySelector('.lv-bord').hidden,null,{timeout:9000});
   const t=await Promise.all([A,B].map(p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r([Date.now(),vvwSpel.staat().stap]))))));const scheef=Math.abs((t[0][1]-t[1][1])-(t[0][0]-t[1][0])*.24);if(scheef>36)fout('klokken '+Math.round(scheef/.24)+' ms uit elkaar');
   for(const p of [A,B])if(await p.evaluate(()=>{const k=document.querySelector('dialog.lv .sp-muzb').getBoundingClientRect(),c=document.querySelector('dialog.lv canvas').getBoundingClientRect(),h=c.height/560;return k.top<c.top+40*h||k.right>c.right+1||k.left<c.right-70*h;}))fout('muzieknoot niet onder het luidsprekertje');
   for(const p of [A,B])await p.waitForFunction(()=>vvwNetmuziek.staat().speelt,null,{timeout:4000}).catch(()=>fout('geen muziek in ronde '+ronde));
   await sets('tijdens potje '+ronde);
   await A.waitForTimeout(ms);if(foto&&ronde===1)await Promise.all([A.screenshot({path:foto+'/spel-telefoon.png'}),B.screenshot({path:foto+'/spel-pc.png'})]);
   await A.evaluate(()=>{__hulp=false;});await A.waitForTimeout(1500);if(foto&&ronde===1)await A.screenshot({path:foto+'/kijken.png'});await B.evaluate(()=>{__hulp=false;});
   await Promise.all([tekst(A,'Setstand'),tekst(B,'Setstand')]);
   for(const p of [A,B])await p.waitForFunction(()=>!vvwNetmuziek.staat().speelt,null,{timeout:4000}).catch(()=>fout('muziek gaat door na ronde '+ronde));};
  const lees=p=>p.evaluate(()=>document.querySelector('dialog.lv .sp-ov').innerText),pt=s=>/Jij (\d+) punt(?:en)?, \w+ (\d+)/.exec(s).slice(1).map(Number);
  const gelijk=async()=>{await tel();const a=pt(await lees(A)),bb=pt(await lees(B));if(a[0]!==bb[1]||a[1]!==bb[0])fout('uitslag verschilt: '+a+' en '+bb);
   const [x,y]=await Promise.all([A,B].map(p=>p.evaluate(()=>__baan))),sm=x.filter(q=>y.some(z=>z[0]===q[0])),n=sm.length;if(sm.some(q=>y.find(z=>z[0]===q[0])[1]!==q[1]))fout('niet dezelfde baan: '+JSON.stringify([x,y]));return n>=3&&bb[0]>=2;};
  const weer=async()=>{await Promise.all([A,B].map(p=>p.evaluate(()=>{__hulp=true;})));await klik(A,'dialog.lv [data-lv=weer]');await tekst(B,'Ada wil nog een keer');await klik(B,'dialog.lv [data-lv=weer]');};
  await speel(1,6000);if(foto)await A.screenshot({path:foto+'/uitslag.png'});if(!await gelijk())fout('te weinig gevlogen voor een goede proef');
  // trage verbinding: de bal van de ander moet blijven vliegen waar hij echt vloog, en niet op de grond liggen
  const volgt=async(wat)=>{const [zag,echt]=[await A.evaluate(()=>__zag.slice(Math.floor(__zag.length*.4))),await B.evaluate(()=>__ik)],vlak=zag.filter(z=>z[1]>490).length/zag.length,goed=zag.filter(z=>Math.abs(z[1]-echt[Math.round(z[0])])<12).length/zag.length;
   if(process.env.LIVE_LOG)console.log(wat,zag.length,'op de grond',vlak.toFixed(2),'klopt',goed.toFixed(2));if(!(zag.length>20&&vlak<.05&&goed>.8))fout(wat+': bal van de ander klopt '+Math.round(goed*100)+'%, op de grond '+Math.round(vlak*100)+'%');};
  await volgt('snelle verbinding');
  const leeg=()=>Promise.all([A,B].map(p=>p.evaluate(()=>{__zag=[];__ik={};})));
  s.traag(700);await leeg();await weer();await speel(2,5000);await gelijk();await volgt('trage verbinding');s.traag(40);
  // telefoon van de ander sliep even: zijn teller stond stil
  await leeg();await B.evaluate(()=>{const p0=performance.now.bind(performance),n0=performance.now;performance.now=()=>p0()-2500;document.dispatchEvent(new Event('visibilitychange'));});await weer();await speel(3,4000);await gelijk();await volgt('telefoon sliep');
  await klik(A,'dialog.lv [data-lv=dicht]:not(.dp-x)');await tekst(B,'Ada is gestopt');await klik(B,'dialog.lv [data-lv=dicht]:not(.dp-x)');
  for(const p of [A,B])await p.waitForFunction(()=>!document.querySelector('dialog.lv'),null,{timeout:3000}).catch(()=>fout('venster blijft staan'));
  await A.waitForTimeout(400);if(Object.keys(FB).some(k=>k.startsWith('liveduel/'))||(s.data().live||{}).ua)fout('niet opgeruimd');
  // elkaar tegelijk uitnodigen: een van de twee gaat naar de ander
  // op een trage telefoon komt het bericht dat het venster dicht is pas later; dat mag het overstappen niet tegenhouden
  await B.evaluate(()=>{const c=HTMLDialogElement.prototype.close;HTMLDialogElement.prototype.close=function(){const d=this;setTimeout(()=>c.call(d),150);};});
  await Promise.all([A,B].map(p=>p.evaluate(()=>{__hulp=true;})));// (klik van binnenuit: de strook met de uitnodiging van de ander mag hier al over de knop staan)
  await Promise.all([[A,'ub'],[B,'ua']].map(async([p,u])=>{await p.evaluate(()=>document.querySelector('#proef [data-lvk]').click());await p.waitForSelector('#proef [data-lvd='+u+']',{timeout:9000}).catch(()=>fout('lijst voor '+u));await p.evaluate(u=>document.querySelector('#proef [data-lvd='+u+']').click(),u);}));
  await A.waitForFunction(()=>(vvwSpel.staat()||{}).st==='bezig'&&document.querySelector('.lv-tel'),null,{timeout:16000}).catch(()=>fout('elkaar tegelijk uitnodigen'));await sets('in een nieuw duel');if(await A.evaluate(()=>JSON.parse(localStorage.getItem('vvw.livesets'))['ua uc'].join())!=='7,7')fout('setstand tegen een ander veranderd');
  const f=A.fouten.concat(B.fouten);if(f.length)fout(f[0]);
 }finally{await Promise.all(C.map(c=>c.close().catch(()=>{})));s.stop();}
});
