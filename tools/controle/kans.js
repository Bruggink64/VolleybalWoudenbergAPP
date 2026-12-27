// Worden we kampioen? op Mijn (kans.js), met een nagebootste poule van de Nevobo.
module.exports=async({b,url,blok,stap})=>stap('kans op de titel: getal, reden, wat als en delen',async()=>{
 const c=await b.newContext({viewport:{width:320,height:740},timezoneId:'Europe/Amsterdam',locale:'nl-NL'});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(()=>localStorage.setItem('vvw_home_v2',JSON.stringify({p:[],u:[],bij:1})));
  const p=await c.newPage();await p.clock.setFixedTime(new Date('2027-01-12T09:00:00+01:00'));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwKans,null,{timeout:30000});
  await p.evaluate(()=>{
   // acht teams; Woudenberg HS 3 (sterkte 0) wint bijna alles, Scylla volgt en verloor gisteren
   const nm=['Woudenberg HS 3','Scylla HS 4','Gemini HS 4','O.M.S. HS 3','Renswoude HS 2','Tricht HS 1','Boni HS 2','Keistad HS 5'],nu=Date.now(),W=[];let i=0;
   for(let r=0;r<14;r++)for(let k=0;k<4;k++){const rij=[0,...Array.from({length:7},(_,x)=>1+(x+r)%7)],a=rij[k],b=rij[7-k],t=r%2?b:a,u=r%2?a:b,g=i++<30;
    W.push({teams:['/i/'+t,'/i/'+u],status:{waarde:g?'gespeeld':'gepland'},eindstand:g?(t<u?[Math.abs(a-b)<2?3:4,Math.abs(a-b)<2?2:0]:[Math.abs(a-b)<3?2:1,3]):null,tijdstip:new Date(g?nu-(39-i)*864e5:nu+(i-30)*864e5).toISOString()});}
   const n=W.findIndex(w=>w.eindstand&&w.teams[0]==='/i/1'&&w.teams[1]!=='/i/0');W[n].eindstand=[1,3];W[n].tijdstip=new Date(nu-864e5).toISOString();
   const L=nm.map((x,i)=>({'@id':'/i/'+i,poule:'/p/1',omschrijving:x,punten:0,gespeeld:0,positie:i+1}));
   W.filter(w=>w.eindstand).forEach(w=>{const [x,y]=w.eindstand;[[0,x,y],[1,y,x]].forEach(([k,x,y])=>{const l=L[+w.teams[k].slice(3)];l.punten+=vvwKansReken.punten(x,y);l.gespeeld++;});});
   window.__N=0;HM.allePaginas=async pad=>{__N++;return pad.includes('pouleindelingen')?L:W;};HM.S?HM.S.tabel={}:0;const S=Object.assign({},HM.S,{tabel:{'HS 3':{poule:'/p/1',rij:[]},'L4 1':{poule:'/p/1',rij:[]}}});Object.defineProperty(HM,'S',{get:()=>S});
   window.vvwWhatsApp=t=>{window.__wa=t;};vvwPush.kan=()=>'ok';let aan=false;vvwPush.kansAan=()=>aan;vvwPush.zetKans=async(a,t)=>{aan=a;window.__zet=t;};vvwRooster.mijnTeams=()=>['HS 3','L4 1'];
   const v=document.createElement('main');v.id='proef';v.className='mj';v.style.cssText='position:fixed;inset:0;overflow:auto;z-index:99999;background:var(--bg,#111);margin:0;padding:12px';document.body.prepend(v);
   window.__rol='speler';window.mijnVerversen=()=>{v.innerHTML=vvwKans.html('HS 3',__rol)+vvwKans.html('L4 1',__rol);};mijnVerversen();});
  const T=()=>p.innerText('#proef'),fout=t=>{throw new Error(t);};
  await p.waitForSelector('#proef .kn-pc',{timeout:8000});let t=await T();const nu=+(/(\d+)\s*%/.exec(t)||[])[1];
  if(!/Worden we kampioen\?/.test(t)||!(nu>=1&&nu<=99)||!/schatting/.test(t))fout('kaart: '+t);
  if(!/Scylla HS 4 verloor met 1-3 van/.test(t)||!/\+\d+\s*deze week/.test(t))fout('reden of verschil ontbreekt: '+t);
  if(await p.locator('#proef .kn').count()!==1||await p.evaluate(()=>__N)!==2)fout('mini heeft een kaart, of te vaak opgehaald');
  if(!await p.evaluate(()=>vvwKans.vers('HS 3')))fout('na een uitslag hoort de kaart bovenaan');
  const getal=async()=>+await p.innerText('#proef .kn-pc b'),tik=n=>p.click('#proef .kn-r >> nth=0 >> button >> nth='+n);
  await tik(0);const w=await getal();await tik(1);const v=await getal();await tik(1);if(!(w>=nu&&v<nu)||await getal()!==nu)fout('wat als: nu '+nu+', winst '+w+', verlies '+v);
  if(await p.evaluate(()=>{const e=document.getElementById('proef');return e.scrollWidth>e.clientWidth||[...e.querySelectorAll('button,summary')].some(x=>x.getBoundingClientRect().height<44);}))fout('te breed op 320 of knop te klein');
  await p.click('#proef [data-kn=deel]');const d=await p.evaluate(()=>__wa);if(!d.startsWith('Heren 3: '+nu+'% kans op de titel.')||!/#mijn$/.test(d))fout('deeltekst: '+d);
  await p.click('#proef [data-kn=meld]');await p.waitForFunction(()=>!document.querySelector('#proef [data-kn=meld]'),null,{timeout:4000});if((await p.evaluate(()=>__zet)).join()!=='HS 3')fout('melding hoort zonder mini');
  await p.evaluate(()=>{__rol='ouder';mijnVerversen();});if(!/Worden ze kampioen/.test(await T()))fout('ouder');
  
 }finally{await c.close();}
});
