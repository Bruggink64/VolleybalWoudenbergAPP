// De nieuwe Mijn van v2.0 (mijn2.js): alleen met de nieuwe stijl, per rol een kort overzicht en alles van het oude overzicht op een nieuwe plek.
// De gegevens van account, team, opkomst en rijden zijn nep; het is donderdag 7 januari 2027. FOTO=map bewaart schermafbeeldingen.
module.exports=async({b,url,blok,stap})=>{
 const F=process.env.FOTO,NU=new Date('2027-01-07T18:00:00+01:00'),SP=['Anna','Bo','Cato','Dina','Eva','Fee','Gwen','Hanna','Iris','Jet','Kim'];
 const open=async(o,f)=>{const c=await b.newContext({viewport:o.pc?{width:1366,height:800}:{width:o.smal||390,height:844},deviceScaleFactor:F?2:1,reducedMotion:'reduce',timezoneId:'Europe/Amsterdam',locale:'nl-NL',serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());
   await c.addInitScript(o=>{sessionStorage.setItem('vvw.spl','1');if(sessionStorage.getItem('klaar'))return;sessionStorage.setItem('klaar','1');
    const w=(d,u,team,teg,uit)=>{const a='VV Woudenberg '+team;return {t:Date.parse(d+'T'+u+':00+01:00'),team,a:uit?teg:a,b:uit?a:teg,zaal:uit?'Galgenwaard':'De Camp',plaats:uit?'Utrecht':'Woudenberg',url:'https://x.nl/'};},u=(d,t,g,sa,sb)=>Object.assign(w(d,'12:00',t,g,0),{sa,sb,sets:'25-20, 25-21, 25-22'});
    const L={vvw_home_v2:{p:[w('2027-01-09','09:45','MA 1','Zovoc MA 1',1),w('2027-01-10','13:00','JC 1','Keistad JC 1',1),w('2027-01-16','11:30','MA 1','Spaarnestad MA 1')],u:[u('2026-12-12','MA 1','Pauwervoll MA 1',3,1),u('2026-12-05','MA 1','Testclub MA 1',1,3)],bij:Date.now()},
     'vvw.stijl2':o.oud?0:1,'vvw.pwa.weg':1,'vvw.spdoelen':[{x:'10 opslagen op rij',k:true},{x:'Hoger springen',k:false}],'vvw.sppositie':'PL'};
    Object.entries(L).forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)));localStorage.setItem('sgAdmin','1');localStorage.setItem('vvw.rol',o.tr?'trainer':'');localStorage.setItem('vvw.thema',o.licht?'light':'dark');
    if(o.tr){localStorage.setItem('vvw.teams.toegewezen','["MA 1"]');localStorage.setItem('vvw.mijnteam',JSON.stringify([{team:'MA 1',gid:'ma1',spelers:o.SP}]));}
    const a=(o.aanm||[])[0];if(a){localStorage.setItem('vvw.spelerteam',a.team);localStorage.setItem('vvw.spelerrol',a.rol);}
    localStorage.setItem('vvw.account.naam',o.naam||'Mark');},Object.assign({SP},o));
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(/mijn2/.test(m.text()))err.push(m.text());});await p.clock.setFixedTime(NU);await p.goto(url);
   await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRooster&&window.vvwSpelers&&window.vvwTeamgenoot&&window.vvwMijn2&&window.vvwSpel&&window.vvwClub&&window.vvwKans&&window.meerView,null,{timeout:30000});
   await p.evaluate(nep,o);await p.evaluate(()=>setView('mijn'));await p.waitForTimeout(500);await f(p,c);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('schuift opzij');if(err.length)throw new Error(err.join('; '));
  }finally{await c.close();}};
 // nep-account; __ZET = wat er wordt bewaard
 function nep(o){window.__ZET=[];localStorage.setItem('vvw.account','1');const A=o.aanm||[];localStorage.setItem('vvw.mijnaanm',JSON.stringify(A));
  const d=(id,f)=>({name:'x/'+id,fields:Object.fromEntries(Object.entries(f).map(([k,v])=>[k,{stringValue:v}]))}),ev='t202701081900',N=['Anna','Bo','Cato','Dina','Eva','Fee','Gwen','Hanna','Iris'];
  const I={er:1,hulp:{p:12},prik:[{i:'a',x:'Neem zaterdag je witte shirt mee',d:'Mark',t:Date.now()-864e5}].concat(o.prik||[]),tt:o.tt||[{d:5,u:'19:00',m:90,z:'De Camp',v:'veld 2'}]};window.__I=I;
  Object.assign(vvwSpelers,{mijnAanm:()=>A,laadMijn:async()=>A,vernieuw:()=>{},status:t=>A.find(a=>a.team===t)||{status:'geen'},lijst:()=>({l:[],t:Date.now()}),laadLijst:async()=>[],leesInfo:async()=>I,info:()=>I,laadNamen:async()=>[],laadGenoten:()=>{},teamgenoten:()=>({l:[]}),
   hulp:()=>({l:[{id:'r1',w:'2027-01-09',soort:'rij',naam:'Linda',plek:3,uid:o.rijdt||'ik'},{id:'r2',w:'2027-01-09',soort:'rij',naam:'Joke',plek:4,uid:'j'}],uid:'ik',t:Date.now()}),laadHulp:async()=>[],hulpRuil:async(t,id,v)=>{__ZET.push('ruil '+id+' '+v);}});
  if(window.vvwAcc){vvwAcc.aan=()=>true;vvwAcc.gebruiker=()=>({uid:'ik'});vvwAcc.eigenNaam=()=>o.naam||'Mark';}
  Object.assign(vvwFire,{user:async()=>({uid:'ik',bevestigd:true}),lees:async()=>null,lijst:async()=>({documents:[]}),schrijf:async(c,i,f)=>{__ZET.push(c+' '+i+' '+((f.st&&f.st.stringValue)||''));if(f.prik)I.prik=JSON.parse(f.prik.stringValue);},wis:async()=>{},
   vraag:async(c,k)=>c==='aanwezig'&&k==='team'?N.map((n,i)=>d('ma1_'+ev+'_u'+i,{team:'ma1',ev,uid:'u'+i,naam:n,st:'ja'})).concat(d('ma1_'+ev+'_u9',{team:'ma1',ev,uid:'u9',naam:'Jet',st:'nee',reden:'Werk'})):[],vraagEn:async()=>N.map((n,i)=>d('ma1_'+ev+'_u'+i,{team:'ma1',ev,uid:'u'+i,naam:n}))});
  mijnVerversen();}
 const tekst=p=>p.evaluate(()=>document.querySelector('#v_mijn .mj-team').innerText.replace(/\s+/g,' ')),eis=(t,L)=>L.forEach(x=>{if(!t.includes(x))throw new Error(x+' ontbreekt in: '+t);}),mag=(t,r)=>{if(r.test(t))throw new Error('hoort hier niet: '+r.exec(t)[0]+' in: '+t);};
 // een blok dat je opent vult zich een tel later
 const ziet=async(p,L)=>{for(const x of L)await p.waitForFunction(x=>document.querySelector('#v_mijn .mj-team').innerText.replace(/\s+/g,' ').includes(x),x,{timeout:4000}).catch(async()=>{throw new Error(x+' ontbreekt in: '+await tekst(p));});};
 const foto=async(p,n)=>{if(F){await p.waitForTimeout(500);await p.screenshot({path:F+'/mijn-'+n+'.png',fullPage:true});}};
 const kort=(t,n)=>{const w=t.split(' ').length;if(w>n)throw new Error(w+' woorden, hooguit '+n+': '+t);};
 const tab=async(p,t)=>{await p.evaluate(t=>{const b=document.createElement('button');b.dataset.tab=t;vvwMijnNaar(t,document.querySelector('.m2-tk small').textContent==='Trainer'?'tr':'sp');},t);return tekst(p);};
 const S={naam:'Sanne',rijdt:'x',aanm:[{id:'ma1',team:'MA 1',status:'ok',rol:'speler',naam:'Sanne'}]},O={naam:'Linda',aanm:[{id:'ma1',team:'MA 1',status:'ok',rol:'ouder',naam:'Linda',kind:'Noor'}]},T={tr:1,naam:'Mark'};
 await Promise.all([
 stap('nieuwe Mijn: zonder de nieuwe stijl blijft de oude staan',()=>open(Object.assign({oud:1},T),async p=>{if(await p.$('#v_mijn .m2')||!await p.$('#v_mijn .mj-held'))throw new Error('niet de oude Mijn');await ziet(p,['Aanwezigheid MA 1','Prikbord MA 1','Speeltijd']);})),
 stap('nieuwe Mijn: ouder ziet de wedstrijd, met een rijbeurt als één gewone regel',()=>open(O,async p=>{
  const t=await tekst(p);await foto(p,'ouder');eis(t,['Meiden A 1','Ouder van Noor','Zaterdag 9 januari, uit tegen Zovoc','08:55','09:45','Jij rijdt, 3 plekken','Neem zaterdag je witte shirt mee','Auto’s','Nog 2 nodig'.slice(0,3),'Wassen','Niemand']);mag(t,/Aanwezig|Afwezig|Bied aan/);kort(t,78);
  // de rijbeurt staat er niet groot
  const px=await p.$eval('.m2-beurt summary span',e=>parseFloat(getComputedStyle(e).fontSize));if(px>16)throw new Error('rijbeurt '+px+'px');
  await p.click('.m2-beurt summary');await p.click('.m2-beurt [data-r=ruil]');await p.waitForFunction(()=>__ZET.includes('ruil r1 true'));
  eis(await tab(p,'prog'),['Gezinsagenda','Komende wedstrijden']);eis(await tab(p,'rw'),['Ruilen','Zet in agenda']);})),
 stap('nieuwe Mijn: speler meldt zich aan voor de training, niet voor een wedstrijd',()=>open(S,async p=>{
  let t=await tekst(p);await foto(p,'speler');eis(t,['Volgende training','Morgen 19:00','De Camp, veld 2','Aanwezig','Afwezig','9 spelers komen','Antwoord eerst','Mijn doelen','1 van 2']);mag(t,/Anna|Linda|Jij rijdt/);kort(t,95);
  await p.click('.m2-hoofd [data-r=ikja]');await p.waitForFunction(()=>__ZET.includes('aanwezig ma1_t202701081900_ik ja'));
  await p.click('.m2-hoofd [data-r=iknee]');await p.waitForSelector('dialog.rs-dlg[open]');await p.evaluate(()=>document.querySelector('dialog.rs-dlg').close());
  eis(await tab(p,'oefen'),['Mijn positie','Mijn doelen','Thuis oefenen']);eis(await tab(p,'trn'),['Prikbord','Van je trainer']);eis(await tab(p,'stand'),['Stand']);eis(await tab(p,'prog'),['Vorm','Komende wedstrijden']);eis(await tab(p,'spel'),['Teamranglijst','2 voorspeld']);
  // zonder training geen vraag, ook niet voor de wedstrijd van zaterdag
  await p.evaluate(()=>{__I.tt=[];});mag(await tab(p,'over'),/Aanwezig|Afwezig/);})),
 stap('nieuwe Mijn: trainer ziet wie komt, plaatst een bericht en vindt alles terug',()=>open(T,async p=>{
  let t=await tekst(p);await foto(p,'trainer');eis(t,['Morgen 19:00','9 van 11 komen','1 kan niet, 1 nog niets gezegd','Training maken','Gaat niet door','Opstelling','Tegenstander','Team instellen']);mag(t,/Werk|Speeltijd|Automatische/);kort(t,80);
  await p.click('[data-m2k=wie] summary');await ziet(p,['Jet Werk','Kim Nog niets gezegd']);await p.click('[data-r=aanw][data-i="10"]');await p.waitForFunction(()=>__ZET.some(x=>/^aanwezig .*x-kim ja$/.test(x)));
  // typen gaat door als de pagina intussen opnieuw tekent
  await p.click('#m2Ber');await p.keyboard.type('Tot mor');await p.evaluate(()=>mijnVerversen());await p.keyboard.type('gen');if(await p.inputValue('#m2Ber')!=='Tot morgen')throw new Error('getypt: '+await p.inputValue('#m2Ber'));
  await p.keyboard.press('Enter');await p.waitForFunction(()=>__I.prik.some(x=>x.x==='Tot morgen'&&x.m===1));await p.waitForFunction(()=>document.getElementById('m2Ber').value==='');
  await p.click('[data-m2k=berichten] summary');await ziet(p,['Vastpinnen','Waar werken jullie deze week aan?']);await p.click('[data-r=vvopen]');await p.waitForSelector('.m2-hoofd [data-r=vvf]');
  await p.click('[data-m2k=instel] summary');await ziet(p,['Trainingstijden MA 1','Automatische opkomstmelding','Team wijzigen']);
  eis(await tab(p,'wis'),['Wissels set 1']);eis(await tab(p,'trg'),['Mijn trainingen','Mijn oefeningen','Trainingen van MA 1','Getrainde thema']);eis(await tab(p,'prog'),['Komende wedstrijden','Uitslagen','Stand']);eis(await tab(p,'kaar'),['Leerlijn','Spelers (11)']);
  await p.click('.mj-tabs [data-groep=over]');await p.click('.m2-tg[data-tab=opst]');if(await p.$eval('.mj-tabs [aria-selected=true]',e=>e.textContent)!=='Wedstrijd')throw new Error('vakje Opstelling');})),
 stap('nieuwe Mijn: vakantie in één keer, en weer terug',()=>open(T,async p=>{
  await p.click('[data-r=vvopen]');await p.selectOption('[data-r=vvf] [name=e]','P');await p.waitForSelector('[data-r=vvf] [name=tot]');if(await p.inputValue('[name=van]')!=='2027-01-08'||await p.inputValue('[data-r=vvf] [name=r]')!=='vakantie')throw new Error('niet vooraf ingevuld');
  await p.click('[data-r=vvf] [type=submit]');await ziet(p,['Kies de eerste en de laatste dag.']);
  await p.fill('[name=tot]','2027-01-17');await p.evaluate(()=>mijnVerversen());if(await p.inputValue('[name=tot]')!=='2027-01-17')throw new Error('datum kwijt na opnieuw tekenen');await foto(p,'vakantie-vraag');
  await p.click('[data-r=vvf] [type=submit]');await p.waitForFunction(()=>__I.prik.some(x=>x.vt==='2027-01-08'&&x.vm==='2027-01-17'&&x.r==='vakantie'&&x.m===1));
  await ziet(p,['Vrijdag 8 januari t/m zondag 17 januari','Geen training']);mag(await tekst(p),/Morgen 19:00/);await foto(p,'vakantie');
  const E=await p.evaluate(()=>vvwRooster.deel.komend('MA 1',21).filter(x=>x.soort==='t').map(x=>x.ev.slice(5,9)+(x.weg?'-':'+')).join());if(E!=='0108-,0115-,0122+,0129+'.slice(0,E.length)||E.length<17)throw new Error(E);
  await p.click('[data-r=vpweg]');await p.click('[data-r=vpweg]');await p.waitForFunction(()=>!__I.prik.some(x=>x.vt));await ziet(p,['Morgen 19:00']);})),
 stap('nieuwe Mijn: speler en ouder zien de vakantie',async()=>{for(const o of [S,O])await open(Object.assign({prik:[{i:'v',x:'Geen training van vrijdag 8 januari t/m zondag 17 januari. Reden: vakantie.',d:'Mark',t:Date.now(),p:0,m:1,vt:'2027-01-08',vm:'2027-01-17',r:'vakantie'}]},o),async p=>{const t=await tekst(p);eis(t,['8 januari t/m zondag 17 januari','Vakantie']);mag(t,/Morgen 19:00|Trainingen gaan toch door/);});}),
 stap('nieuwe Mijn: wisselen van team en rol achter één knop',()=>open(Object.assign({},T,{aanm:[{id:'jc1',team:'JC 1',status:'ok',rol:'ouder',naam:'Mark',kind:'Tim'},{id:'hs1',team:'HS 1',status:'ok',rol:'speler',naam:'Mark'}]}),async p=>{
  await p.click('.m2-tk');await foto(p,'team');await ziet(p,['Trainer','Heren 1 Speler','Jongens C 1 Ouder van Tim','Mijn rollen']);await p.click('[data-m2t="JC 1"]');await ziet(p,['Ouder van Tim','uit tegen Keistad']);if(await p.$('.m2-kies'))throw new Error('keuze blijft open');
  await p.click('.m2-tk');await p.click('[data-m2t="MA 1"]');await ziet(p,['9 van 11 komen']);
  await p.evaluate(()=>vvwMijnIndelen());await p.waitForSelector('#vvwIndDlg[open]');await p.click('#vvwIndDlg [data-k=bericht]');if(await p.locator('#m2Ber').isVisible())throw new Error('uitzetten werkt niet');})),
 stap('nieuwe Mijn op de pc: twee kolommen met wie er komt',()=>open(Object.assign({pc:1},T),async p=>{await foto(p,'pc');await ziet(p,['Wie komt er morgen','Jet Werk']);
  const [l,r]=await p.$$eval('.m2-kol>div',L=>L.map(e=>e.getBoundingClientRect()).map(x=>[x.left,x.right]));if(!r||r[0]<l[1])throw new Error('geen twee kolommen');await p.setViewportSize({width:800,height:800});await p.waitForSelector('[data-m2k=wie]');})),
 ...[['speler',S],['ouder',O],['trainer',T],['speler, licht',Object.assign({licht:1},S)],['ouder, licht',Object.assign({licht:1},O)],['trainer, licht',Object.assign({licht:1},T)],['trainer, pc',Object.assign({pc:1},T)],['trainer, pc licht',Object.assign({pc:1,licht:1},T)],['trainer, smal',Object.assign({smal:320},T)],['speler, smal',Object.assign({smal:320},S)],['ouder, smal',Object.assign({smal:320},O)]].map(([n,o])=>stap('nieuwe Mijn leesbaar ('+n+')',()=>open(o,async p=>{
  if(await p.locator('#v_mijn [data-supp="MA 1"]').count()!==1)throw new Error('Deel met supporters ontbreekt');
  if(/licht|smal/.test(n))await foto(p,n.replace(', ','-'));await p.click('.m2-tk');for(const k of await p.$$eval('details[data-m2k]',l=>l.map(e=>e.dataset.m2k)))await p.click('[data-m2k="'+k+'"]>summary');if(o.tr&&!o.licht)await foto(p,'open-'+n.replace(', ','-'));
  let axe='';try{axe=require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
  if(axe){await p.evaluate(axe);const r=await p.evaluate(async()=>(await axe.run('#v_mijn',{runOnly:['wcag2a','wcag2aa']})).violations.map(x=>x.id+' '+x.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,140)).join(' ; ')));if(r.length)throw new Error(r.join(' | '));}
  if(await p.evaluate(()=>{const n=document.getElementById('nlMijn');return !!n&&n.offsetHeight>0;}))throw new Error('twee keuzebalken');
  const klein=await p.$$eval('.m2-team button,.mj-tabs button,.m2-hoofd :is(button,a,summary),.m2-tg,.m2-kol summary',l=>l.filter(e=>e.offsetHeight&&e.offsetHeight<43.5).map(e=>e.className+' '+e.textContent.slice(0,20)+' '+e.offsetHeight));if(klein.length)throw new Error('te kleine knop: '+klein.join());
  const knip=await p.$$eval('.m2-team button,.mj-tabs button,.v-knop,.m2-tg',l=>l.filter(e=>e.offsetHeight&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.slice(0,30)));if(knip.length)throw new Error('tekst past niet: '+knip.join());})))]);
};
