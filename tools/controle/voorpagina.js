// Clubnieuws op Home (voorpagina.js), week in drie tikken voor de trainer en de vraag om meldingen na Aanwezig (rooster.js, alles.js).
module.exports=async({b,url,blok,stap,alsTrainer})=>{
 const open=async(voor,arg,uur)=>{const c=await b.newContext({viewport:{width:360,height:740},timezoneId:'Europe/Amsterdam',locale:'nl-NL'});await c.route(blok,r=>r.abort());await c.addInitScript(voor,arg);
  const p=await c.newPage();if(uur)await p.clock.setFixedTime(new Date(uur));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwRooster&&window.vvwAlles&&window.vvwNieuws,null,{timeout:30000});return [c,p];};
 await stap('clubnieuws: juiste bericht per moment, eigen team eerst, elke dag iets anders',async()=>{
  const [c,p]=await open(()=>{const at=s=>Date.parse(s+':00+01:00'),tm=n=>/Woudenberg (.+)$/.exec(n);
   const u=(s,a,b,sa,sb,sets)=>({t:at(s),a,b,sa,sb,sets,url:'',team:(tm(a)||tm(b))[1]}),D={bij:1,p:[{t:at('2027-01-09T14:00'),a:'Woudenberg DS 3',b:'WaHo DS 9',team:'DS 3',zaal:'Sporthal De Camp',plaats:'Woudenberg',url:''}],
    u:[u('2026-12-19T14:00','Woudenberg DS 3','SSS DS 9',4,0,'25-19, 25-18, 25-18, 25-21'),u('2026-12-19T15:00','Club Z MB 1','Woudenberg MB 1',3,1,'25-20, 25-20, 20-25, 25-20'),u('2026-12-19T09:00','Woudenberg L5 1','Y L5 1',2,1,''),
     u('2026-11-07T14:00','Woudenberg DS 3','A DS 1',4,0,'25-9, 25-9, 25-9, 25-9'),u('2026-11-14T14:00','B DS 1','Woudenberg DS 3',1,3,'25-23, 20-25, 20-25, 20-25'),u('2026-11-21T14:00','Woudenberg DS 3','C DS 1',4,0,'25-9, 25-9, 25-9, 25-9'),
     u('2026-11-28T14:00','Woudenberg HS 1','D HS 1',3,2,'25-20, 20-25, 25-20, 20-25, 17-15')]};
   const rij=(...l)=>l.map((n,i)=>[i+1,n,8,30-i*3,0,0]),S={r:{},tabel:{'DS 3':{naam:'',rij:rij('Woudenberg DS 3','SSS DS 9')},'MB 1':{naam:'',rij:rij('Club Z MB 1','Woudenberg MB 1')}},beker:[],eigenId:{}};
   window.__D=D;window.__S=S;localStorage.setItem('vvw_home_v2',JSON.stringify(D));localStorage.setItem('vvw_home_stand_v9',JSON.stringify(S));localStorage.setItem('vvw.favteams','["MB 1"]');localStorage.setItem('vvw_home_team','""');
   if(!localStorage.getItem('vvw.nieuws'))localStorage.setItem('vvw.nieuws',JSON.stringify({t:at('2026-12-18T12:00'),p:{'MB 1':3}}));},null,'2026-12-21T09:00:00+01:00');
  try{
   const f=await p.evaluate(()=>{const at=s=>Date.parse(s+':00+01:00'),V=(n,l,e)=>vvwNieuws.verhalen(__D,__S,at(n),l||{},e||[]),f=[],is=(n,a,b)=>{if(a!==b)f.push(n+': '+a);};
    is('maandag',V('2026-12-21T09:00')[0].kop,'Dames 3 wint met 4-0');
    if(V('2026-12-21T09:00').some(x=>/L5/.test(x.kop+x.tekst)))f.push('mini-uitslag in het nieuws');
    if(V('2026-12-21T09:00').some(x=>/verlies/.test(x.kop)))f.push('verlies groot bovenaan');
    const w={t:at('2027-01-09T14:00'),team:'DS 3'};is('live',V('2027-01-09T14:40',{[HM.liveKey(w)]:{stand:[2,0],sets:[[25,20],[25,15],[3,1]]}})[0].kop,'Dames 3 staat met 2-0 voor');
    const K=[28,29,30,31].map(d=>V('2026-12-'+d+'T10:00')[0].kop);if(K.some((x,i)=>x===K[i+1]))f.push('winterstop: niet elke dag iets anders: '+K);
    if(!V('2026-12-30T10:00').some(x=>/Nog tien dagen/.test(x.kop)))f.push('aftellen ontbreekt');
    is('leeg seizoen',vvwNieuws.verhalen({p:[],u:[]},null,Date.now(),{},[]).length,0);return f;});
   if(f.length)throw new Error(f.join('; '));
   await p.click('#v_home [data-klap=nieuws]>summary');await p.waitForSelector('.nw h4');
   const h=await p.evaluate(()=>({kop:document.querySelector('.nw h4').textContent,rij:[...document.querySelectorAll('.nw li')].map(x=>(x.querySelector('.nw-n')?'* ':'')+x.querySelector('b').textContent.replace('Nieuw: ','')),eerst:document.querySelector('#v_home .vv-blok').dataset.blok,breed:document.documentElement.scrollWidth>innerWidth}));
   if(h.kop!=='Sinds je vorige bezoek'||h.rij[0]!=='* Meiden B 1 staat op plek 2'.replace('staat op','stijgt naar')||h.rij[1]!=='* Meiden B 1 verliest van Club Z MB 1'||h.eerst!=='nieuws'||h.breed)throw new Error(JSON.stringify(h));
   await p.click('.nw-b');await p.waitForFunction(()=>window.VVW_WED&&document.querySelector('dialog[open],#v_wed,.wd'),null,{timeout:4000}).catch(()=>{throw new Error('wedstrijd opent niet');});
  }finally{await c.close();}});
 // nep-team zonder Firebase: alleen wat rooster.js van spelers.js nodig heeft
 const team=()=>{const n=Date.now();window.__info={prik:[]};const S=window.vvwSpelers;Object.assign(S,{info:()=>__info,leesInfo:async()=>__info,jeugd:()=>false,status:()=>({status:'ok',rol:'speler',naam:'Sam'}),mijnAanm:()=>[{team:'MB 1',status:'ok',rol:'speler'}],lijst:()=>({l:[]})});
  HM.D.p.push({t:n+2*864e5,a:'Woudenberg MB 1',b:'X MB 1',team:'MB 1',zaal:'Sporthal De Camp',plaats:'Woudenberg',url:''});};
 const data=()=>{localStorage.setItem('vvw_home_v2',JSON.stringify({p:[],u:[],bij:1}));localStorage.setItem('vvw.mijnteam',JSON.stringify([{team:'MB 1',gid:'mb1'}]));localStorage.setItem('vvw.spelerteam','MB 1');};
 await stap('trainer kiest in drie tikken de week van het team',async()=>{
  const [c,p]=await open(data);
  try{await p.evaluate(alsTrainer);await p.evaluate(team);
   await p.evaluate(()=>{const v=document.createElement('div');v.id='proef';document.body.prepend(v);const t={team:'MB 1',gid:'mb1'};window.mijnVerversen=()=>{v.innerHTML=vvwRooster.trainerHtml(t,['Sam']);vvwRooster.koppel(v,{t,namen:['Sam'],team:'MB 1'});};mijnVerversen();
    window.vvwFire=Object.assign(window.vvwFire||{},{user:async()=>({uid:'u'}),lees:async()=>null,schrijf:async(a,b,x)=>{if(x.prik)__info.prik=JSON.parse(x.prik.stringValue);}});});
   if(await p.isVisible('#proef .rs-wk2'))throw new Error('stap 2 staat er al');
   if(await p.locator('#proef .rs-wk fieldset:first-of-type .rs-op').count()<3)throw new Error('geen drie voorstellen');
   await p.click('#proef .rs-wk .rs-op >> nth=0');await p.click('#proef .rs-wk2 .rs-op >> nth=0');await p.click('#proef .rs-wk [type=submit]');
   await p.waitForFunction(()=>/Klaar, je team is bij/.test(document.querySelector('#proef .rs-wk').textContent),null,{timeout:6000});
   const L=await p.evaluate(()=>__info.prik);if(L.length!==1||!L[0].p||!L[0].m||!/^Deze week: .+\. Goed gewerkt/.test(L[0].x))throw new Error('bericht klopt niet: '+JSON.stringify(L));
   await p.click('#proef [data-r=wkopen]');await p.fill('#proef [name=eigen]','Hoog springen');await p.click('#proef .rs-wk [type=submit]');
   await p.waitForFunction(()=>/Hoog springen/.test(__info.prik[0].x));const M=await p.evaluate(()=>__info.prik);if(M.length!==1||M[0].i!==L[0].i)throw new Error('aanpassen geeft een tweede bericht');
  }finally{await c.close();}});
 await stap('vraag om meldingen pas na Aanwezig, en na Nee niet meer',async()=>{
  const [c,p]=await open(data);
  try{await p.evaluate(team);
   const r=await p.evaluate(()=>{vvwAcc.aan=()=>true;Object.assign(vvwPush,{kan:()=>'ok',wedTeams:()=>[],soortAan:()=>false,nieuwsAan:()=>false});const uit=[vvwAlles.stand(),/Ja, graag/.test(vvwAlles.vraag('Wil je het horen?')),/data-alm/.test(vvwRooster.spelerHtml('MB 1'))];
    localStorage.setItem('vvw.meldkaart',String(Date.now()));uit.push(vvwAlles.vraag('x'));vvwPush.nieuwsAan=()=>true;localStorage.removeItem('vvw.meldkaart');uit.push(vvwAlles.vraag('x'));return uit;});
   if(JSON.stringify(r)!==JSON.stringify(['aan',true,false,'','']))throw new Error(JSON.stringify(r));
  }finally{await c.close();}});
};
