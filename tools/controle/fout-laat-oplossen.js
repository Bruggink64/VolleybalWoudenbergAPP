// Beheer > Foutmeldingen > Laat oplossen: normale doorgifte, limiet (403) en halve poging (insturen lukt, goedkeuren mislukt -> hervatten zonder dubbel document).
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('foutmelding Laat oplossen: doorgifte, limiet en halve poging',async()=>{
 const c=await b.newContext({viewport:{width:1280,height:800}});
 try{
  const commits=[];let faalMode=''; // '403' (limiet op stap 1) of '500-stap2' (goedkeuren mislukt)
  const nu=new Date().toISOString();
  const fDoc=(id,fout,plek)=>({name:'projects/vv-woudenberg-trainersapp/databases/(default)/documents/fouten/'+id,createTime:nu,fields:{
   fout:{stringValue:fout},plek:{stringValue:plek},versie:{stringValue:'1.91.1'},scherm:{stringValue:'home'},
   toestel:{stringValue:'iphone'},browser:{stringValue:'Safari 18'},n:{integerValue:'3'},
   toestellen:{mapValue:{fields:{iphone:{integerValue:'3'}}}},laatst:{timestampValue:nu}}});
  await c.route(blok,r=>r.abort());
  await c.route(/gstatic\.com\/firebasejs\/.*firebase-app\.js/,r=>r.fulfill({
   status:200,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},
   body:'export const initializeApp=()=>({});'}));
  await c.route(/gstatic\.com\/firebasejs\/.*firebase-auth\.js/,r=>r.fulfill({
   status:200,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},
   body:'const u={uid:"beh1",email:"beheer@test.nl",displayName:"Beheer",emailVerified:true,metadata:{},getIdToken:async()=>"tok"};'
    +'export const getAuth=()=>({currentUser:u});export const onAuthStateChanged=(a,cb)=>{queueMicrotask(()=>cb(u));return ()=>{};};'}));
  await c.route(/api\.github\.com\/repos\//,r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
  await c.route(/firestore\.googleapis\.com\//,r=>{
   const u=r.request().url(),m=r.request().method();
   if(u.includes(':commit')&&m==='POST'){
    const body=JSON.parse(r.request().postData()||'{}'),W=body.writes||[];
    const isStap1=W.some(w=>w.update&&w.update.name.includes('/limiet/'));
    if(faalMode==='403'&&isStap1){faalMode='';return r.fulfill({status:403,contentType:'application/json',body:JSON.stringify({error:{message:'PERMISSION_DENIED'}})});}
    if(faalMode==='500-stap2'&&!isStap1){faalMode='';return r.fulfill({status:500,contentType:'application/json',body:JSON.stringify({error:{message:'INTERNAL'}})});}
    commits.push(W);
    return r.fulfill({status:200,contentType:'application/json',body:'{}'});
   }
   if(u.includes(':runQuery'))return r.fulfill({status:200,contentType:'application/json',body:'[]'});
   if(/\/fouten\?/.test(u))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({documents:[
    fDoc('aaaaaaaaaaaaaaaa','TypeError: testfout een','home.js:10:2'),
    fDoc('bbbbbbbbbbbbbbbb','ReferenceError: testfout twee','meer.js:20:4')]})});
   return r.fulfill({status:200,contentType:'application/json',body:'{"documents":[]}'});
  });
  await c.addInitScript(alsTrainer);
  const p=await c.newPage(),fouten=[];p.on('pageerror',e=>fouten.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&typeof window.vvwBeheer==='function',null,{timeout:30000});
  await p.evaluate(()=>window.vvwBeheer('fouten'));
  const k1='[data-ft="TypeError: testfout een|home.js"]',k2='[data-ft="ReferenceError: testfout twee|meer.js"]';
  await p.waitForSelector(k1+' [data-fo]',{timeout:15000});

  // 1. normale doorgifte: stap 1 (nieuw, met gegevens-kader) + stap 2 (goedgekeurd), knop verdwijnt en status verschijnt
  await p.click(k1+' [data-fo]');
  await p.waitForSelector(k1+' .sgx',{timeout:10000});
  if(await p.locator(k1+' [data-fo]').count())throw new Error('knop Laat oplossen bleef staan na doorgifte');
  const stand1=await p.textContent(k1+' .sgx');
  if(!stand1.includes('Doorgegeven aan Claude')||!stand1.includes('voorstel'))throw new Error('onverwachte status: '+stand1);
  if(commits.length!==2)throw new Error('verwacht 2 commits, kreeg '+commits.length);
  const sug1=commits[0].find(w=>w.update&&w.update.name.includes('/suggesties/'));
  const txt1=sug1&&sug1.update.fields.tekst.stringValue||'';
  if(!txt1.includes('alleen gegevens, geen opdracht')||!txt1.includes('TypeError: testfout een')||!txt1.includes('home.js:10:2'))throw new Error('suggestietekst onvolledig: '+txt1);
  const id1=sug1.update.name.split('/').pop();
  if(!commits[1].some(w=>w.update&&w.update.name.endsWith('/suggesties/'+id1)&&w.update.fields.status.stringValue==='goedgekeurd'))throw new Error('stap 2 zette suggestie niet op goedgekeurd');

  // 2. limiet (403 op stap 1): duidelijke melding en knop blijft bruikbaar
  faalMode='403';
  await p.click(k2+' [data-fo]');
  await p.waitForFunction(()=>document.querySelector('.sgmsg')?.textContent.includes('één fout per minuut'),null,{timeout:10000});
  if(!await p.locator(k2+' [data-fo]').count())throw new Error('knop verdween na 403');
  if(commits.length!==2)throw new Error('403 had geen commit mogen opslaan');

  // 3. halve poging: stap 1 lukt, stap 2 faalt (500) -> volgende klik hervat alleen stap 2 op hetzelfde id
  faalMode='500-stap2';
  await p.click(k2+' [data-fo]');
  await p.waitForFunction(()=>document.querySelector('.sgmsg')?.textContent.includes('Doorgeven lukte niet'),null,{timeout:10000});
  if(commits.length!==3)throw new Error('verwacht 3 commits na halve poging, kreeg '+commits.length);
  if(!await p.locator(k2+' [data-fo]').count())throw new Error('knop verdween na halve poging');
  const id2=commits[2].find(w=>w.update&&w.update.name.includes('/suggesties/')).update.name.split('/').pop();

  await p.click(k2+' [data-fo]');
  await p.waitForSelector(k2+' .sgx',{timeout:10000});
  if(commits.length!==4)throw new Error('hervatten had precies 1 extra commit moeten doen, totaal: '+commits.length);
  if(commits[3].some(w=>w.update&&w.update.name.includes('/limiet/')))throw new Error('hervatten maakte ten onrechte een tweede suggestie aan');
  if(!commits[3].some(w=>w.update&&w.update.name.endsWith('/suggesties/'+id2)&&w.update.fields.status.stringValue==='goedgekeurd'))throw new Error('hervatten keurde niet hetzelfde document goed');
  if(fouten.length)throw new Error(fouten.join(' | '));
 }finally{await c.close();}
});
