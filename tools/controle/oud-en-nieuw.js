// Oud en nieuw (oudnieuw.js): aftellen voor middernacht, "Gelukkig nieuwjaar!" om 00.00 uur zonder herladen, en op
// 2 januari alles vanzelf weg. Hoort bij oudnieuw.js: gaat dat bestand weg, haal deze controle dan ook weg.
module.exports=async({b,url,blok,stap})=>stap('oud en nieuw: aftellen, middernacht en vanaf 2 januari weg',async()=>{
 const c=await b.newContext({viewport:{width:360,height:740},timezoneId:'Europe/Amsterdam'});
 try{
  await c.route(blok,r=>r.abort());
  await c.addInitScript(()=>{const D=Date;window.__nu=D.parse('2026-12-31T23:58:00+01:00');
   window.Date=class extends D{constructor(...a){a.length?super(...a):super(window.__nu)}static now(){return window.__nu;}};});
  const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&document.querySelector('#v_home .on-tel'),null,{timeout:30000});
  const ziet=()=>p.evaluate(()=>['.on-tel','.on-wens','.on-held'].map(s=>{const e=document.querySelector('#v_home '+s);return !!(e&&e.getClientRects().length);}).join());
  const wacht=(v,t)=>p.waitForFunction(v=>['.on-tel','.on-wens','.on-held'].map(s=>{const e=document.querySelector('#v_home '+s);return !!(e&&e.getClientRects().length);}).join()===v,v,{timeout:5000}).catch(async()=>{throw new Error(t+': '+await ziet());});
  await wacht('true,false,true','voor middernacht');
  await p.waitForFunction(()=>document.querySelector('.on-tel').style.getPropertyValue('--m')==='2',null,{timeout:5000});
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw new Error('Home schuift opzij');
  await p.evaluate(()=>{window.__nu=Date.parse('2027-01-01T00:00:01+01:00');});await wacht('false,true,true','na middernacht');
  await p.evaluate(()=>{window.__nu=Date.parse('2027-01-02T00:00:00+01:00');});await wacht('false,false,false','2 januari');
  if(err.length)throw new Error(err.join('; '));
 }finally{await c.close();}
});
