// Wie van ons? (dagvraag.js) en het Net-duik-duel (duel.js) op Mijn, met een nagebootste database in het geheugen.
module.exports=async({b,url,blok,stap})=>stap('Wie van ons? en duel: stemmen, uitslag, één poging en de volgende beurt',async()=>{
 const c=await b.newContext({viewport:{width:320,height:740},timezoneId:'Europe/Amsterdam',locale:'nl-NL'});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(()=>localStorage.setItem('vvw_home_v2',JSON.stringify({p:[],u:[],bij:1})));
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwDagvraag&&window.vvwDuel&&window.vvwSpel&&vvwSpel.potje,null,{timeout:30000});
  await p.evaluate(()=>{
   const S=v=>({stringValue:v}),I=n=>({integerValue:String(n)}),DB=window.__DB={},zet=(k,f)=>{DB[k]={name:'x/'+k.split('/')[1],fields:f};},Q=vvwDagvragen,d=Q.ronde(Date.now()),g=Q.erbij(d,-1),nu=()=>({timestampValue:new Date().toISOString()});
   window.__d=d;zet('wvouitslag/ds3_'+g,{team:S('ds3'),d:S(g),q:S('v1'),s:S('Bo'),n:I(7),tijd:nu()});
   ['ik','bo','cas'].forEach((u,i)=>zet('spelscores/ds3_'+u,{team:S('ds3'),uid:S(u),naam:S(['Ada','Bo','Cas'][i]),score:I(9),rol:S('speler')}));
   zet('duel/ds3_bo',{team:S('ds3'),a:S('bo'),b:S('ik'),an:S('Bo'),bn:S('Ada'),s:{arrayValue:{values:[I(4)]}},pa:I(0),pb:I(0),dur:I(9000),tijd:nu()});
   const zoek=(col,o)=>Object.keys(DB).filter(k=>k.startsWith(col+'/')&&Object.keys(o).every(x=>(DB[k].fields[x]||{}).stringValue===o[x])).map(k=>DB[k]);
   window.__net=true;window.vvwFire=Object.assign(window.vvwFire||{},{user:async()=>({uid:'ik'}),lees:async(a,i)=>DB[a+'/'+i]||null,vraag:async(a,k,w)=>zoek(a,{[k]:w}),vraagEn:async(a,o)=>zoek(a,o),lijst:async()=>[],wis:async(a,i)=>{delete DB[a+'/'+i];},
    schrijf:async(a,i,f,m)=>{if(!__net)throw new Error('net');DB[a+'/'+i]={name:'x/'+i,fields:Object.assign({},m&&DB[a+'/'+i]?DB[a+'/'+i].fields:{},f)};}});
   Object.assign(vvwSpelers,{status:()=>({status:'ok',rol:'speler',naam:'Ada'}),laadNamen:async()=>['Ada','Bo','Cas','Dirk-Jan van de Beek','Els','Fien'].map(n=>({n})).concat({n:'Kindje',k:1}),mijnAanm:()=>[{id:'ds3',team:'DS 3',status:'ok',rol:'speler'}]});
   window.vvwWhatsApp=t=>{window.__wa=t;};
   const v=document.createElement('main');v.id='proef';v.className='mj';v.style.cssText='position:fixed;inset:0;overflow:auto;z-index:99999;background:#111;margin:0;padding:12px';document.body.prepend(v);
   window.mijnVerversen=()=>{v.innerHTML=vvwDagvraag.html('DS 3',true)+vvwDuel.html('DS 3',vvwDuel.prio('DS 3')>=3);};mijnVerversen();});
  const fout=t=>{throw new Error(t);},T=()=>p.innerText('#proef'),wacht=r=>p.waitForFunction(r=>new RegExp(r).test(document.getElementById('proef').innerText),r,{timeout:6000}).catch(async()=>fout('geen '+r+' in: '+await T()));
  const maat=async w=>{if(await p.evaluate(()=>{const e=document.getElementById('proef');return e.scrollWidth>e.clientWidth||[...e.querySelectorAll('button')].some(x=>x.getBoundingClientRect().height<44);}))fout(w+': te breed op 320 of knop te klein');};
  await wacht('Het team heeft gekozen[\\s\\S]*pech[\\s\\S]*Bo[\\s\\S]*7 spelers stemden');await wacht('Bo daagt je uit');await maat('uitslag');
  await p.click('#proef [data-dv=deel]');if(!/gekozen: Bo!/.test(await p.evaluate(()=>__wa)))fout('deeltekst');
  await p.click('#proef [data-dv=door]');await wacht('stem is geheim');const n=await p.locator('#proef [data-dv=stem]').allInnerTexts();if(n.join()!=='Bo,Cas,Dirk-Jan van de Beek,Els,Fien')fout('namen: '+n);await maat('vraag');
  await p.click('#proef [data-dv=stem] >> nth=1');await wacht('Jij koos Cas');const f=await p.evaluate(()=>__DB['wvo/ds3_'+__d+'_ik'].fields);if(Object.keys(f).sort().join()!=='d,q,s,team,tijd,uid'||f.s.stringValue!=='Cas')fout(JSON.stringify(f));
  // duel: zonder internet spelen, de score blijft staan en gaat later mee
  await p.evaluate(()=>{__net=false;});await p.click('#proef [data-du=speel]');await p.waitForSelector('dialog.dp[open]');await p.evaluate(()=>{document.querySelector('dialog.dp').style.zIndex=1;});
  await p.click('dialog.dp [data-spel=start]');await p.evaluate(()=>document.querySelector('dialog.dp canvas').onpointerdown({preventDefault(){},clientX:5,clientY:300}));
  await p.waitForSelector('dialog.dp [data-spel=dicht]:not(.dp-x)',{timeout:9000});if(await p.locator('dialog.dp [data-spel=start]').count())fout('tweede poging mogelijk');
  await p.click('dialog.dp [data-spel=dicht]:not(.dp-x)');await wacht('score staat nog op je toestel');
  await p.evaluate(()=>{const w=JSON.parse(localStorage.getItem('vvw.duelwacht'));if(!w)throw new Error('niet bewaard');__net=false;});
  await p.click('#proef [data-du=speel]');await p.waitForTimeout(300);if(await p.locator('dialog.dp').count())fout('tweede poging mogelijk');await p.evaluate(()=>{__net=true;});
  await p.evaluate(()=>{const N=Date.now;Date.now=()=>N()+61e3;mijnVerversen();});await wacht('Jij begint het volgende potje');
  const d=await p.evaluate(()=>({...__DB['duel/ds3_bo'].fields,w:localStorage.getItem('vvw.duelwacht')}));if(d.s.arrayValue.values.length!==2||d.pa.integerValue!=='1'||d.pb.integerValue!=='0'||d.w||d.an.stringValue!=='Bo')fout(JSON.stringify(d));
  await maat('duel');
 }finally{await c.close();}
});
