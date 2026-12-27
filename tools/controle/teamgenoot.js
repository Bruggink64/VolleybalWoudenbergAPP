// Wie komt er en complimenten op Mijn (teamgenoot.js), met een nagebootste database in het geheugen.
module.exports=async({b,url,blok,stap})=>stap('speler ziet wie er komen en geeft een compliment',async()=>{
 const c=await b.newContext({viewport:{width:320,height:740},timezoneId:'Europe/Amsterdam',locale:'nl-NL'});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(()=>localStorage.setItem('vvw_home_v2',JSON.stringify({p:[],u:[],bij:1})));
  const p=await c.newPage();await p.clock.setFixedTime(new Date('2027-01-05T21:45:00+01:00'));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwRooster&&window.vvwTeamgenoot,null,{timeout:30000});
  await p.evaluate(()=>{
   const S=v=>({stringValue:v}),DB=window.__DB={},rij=(col,id,o)=>{DB[col+'/'+id]={name:'x/'+id,fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,S(v)]))};};
   const T='t202701052000',V='t202701072000';
   [['u1','Lars'],['u2','Bram'],['x-tim','Tim']].forEach(([u,n])=>{rij('komt','mb1_'+T+'_'+u,{team:'mb1',ev:T,uid:u,naam:n});rij('komt','mb1_'+V+'_'+u,{team:'mb1',ev:V,uid:u,naam:n});});
   rij('aanwezig','mb1_'+T+'_ik',{team:'mb1',ev:T,uid:'ik',naam:'Sam',st:'ja'}); // antwoord van voor deze versie: komt mist nog
   rij('compliment','mb1_'+T+'_u2',{team:'mb1',ev:T,van:'u2',vn:'Bram',naar:'ik',z:'inzet',tijd:'2027-01-05T21:00:00Z'});
   const zoek=(col,o)=>Object.keys(DB).filter(k=>k.startsWith(col+'/')&&Object.keys(o).every(x=>DB[k].fields[x]&&DB[k].fields[x].stringValue===o[x])).map(k=>DB[k]);
   window.vvwFire=Object.assign(window.vvwFire||{},{user:async()=>({uid:'ik'}),lees:async(a,i)=>DB[a+'/'+i]||null,vraag:async(a,k,w)=>zoek(a,{[k]:w}),vraagEn:async(a,o)=>zoek(a,o),schrijf:async(a,i,f)=>{DB[a+'/'+i]={name:'x/'+i,fields:f};},wis:async(a,i)=>{delete DB[a+'/'+i];}});
   Object.assign(vvwSpelers,{info:()=>({er:1,prik:[],tt:[{d:2,u:'20:00',m:90},{d:4,u:'20:00',m:90}]}),status:()=>({status:'ok',rol:'speler',naam:'Sam'}),jeugd:()=>false,mijnAanm:()=>[{id:'mb1',team:'MB 1',status:'ok',rol:'speler'}]});
   const v=document.createElement('main');v.id='proef';v.className='mj';v.style.cssText='position:fixed;inset:0;overflow:auto;z-index:99999;background:#111;margin:0';document.body.prepend(v);window.mijnVerversen=()=>{v.innerHTML=vvwTeamgenoot.nieuwHtml('MB 1')+vvwRooster.spelerHtml('MB 1');vvwRooster.koppel(v,{team:'MB 1'});};mijnVerversen();});
  const tekst=s=>p.innerText('#proef '+s),wacht=(s,r)=>p.waitForFunction(([s,r])=>new RegExp(r).test((document.querySelector('#proef '+s)||{}).innerText||''),[s,r],{timeout:6000}).catch(()=>{throw new Error(s+' toont geen '+r);});
  await wacht('.tg-tel','3\\s+spelers komen');if(await p.locator('#proef .tg-nm').count())throw new Error('namen staan er al voor het eigen antwoord');
  if(/nog geen focuspunt|Nog niet bekend/.test(await tekst('')))throw new Error('leeg vak op Mijn');
  await wacht('.tg-nw','Je kreeg een compliment');if(/Bram/.test(await tekst('.tg-nw')))throw new Error('gever staat er al voor het openen');
  await p.click('#proef .tg-nw button');await wacht('.tg-nw','Van Bram[\\s\\S]*Wat een inzet');
  await p.click('#proef [data-r=ikja]');await wacht('.tg-nm','Jij\\s+Bram\\s+Lars\\s+Tim');
  await p.waitForFunction(()=>__DB['komt/mb1_t202701052000_ik'],null,{timeout:6000}).catch(()=>{throw new Error('oud antwoord niet hersteld');});
  const n=await p.locator('#proef .tg-geef .tg-chip').allInnerTexts();if(n.join()!=='Bram,Lars')throw new Error('ontvangers: '+n);
  await p.click('#proef .tg-geef .tg-chip >> nth=1');await p.click('#proef .tg-z .tg-chip >> nth=2');if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('te breed op 320');
  await p.click('#proef .tg-stuur');await wacht('.tg-geef','Lars kreeg jouw compliment');
  const f=await p.evaluate(()=>__DB['compliment/mb1_t202701052000_ik'].fields);if(f.naar.stringValue!=='u1'||f.z.stringValue!=='pass'||f.vn.stringValue!=='Sam'||Object.keys(f).length!==7)throw new Error(JSON.stringify(f));
  await p.click('#proef [data-r=iknee]');await p.click('dialog[open] [data-v=Werk]');await p.waitForFunction(()=>!__DB['komt/mb1_t202701072000_ik']&&__DB['aanwezig/mb1_t202701072000_ik'].fields.st.stringValue==='nee',null,{timeout:6000}).catch(()=>{throw new Error('afgemeld maar teamgenoten zien je nog');});
 }finally{await c.close();}
});
