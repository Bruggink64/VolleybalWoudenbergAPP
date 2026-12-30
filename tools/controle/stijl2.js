// Het nieuwe ontwerp (stijl2.css): alleen te zien voor een beheerder die het aanzette, en leesbaar (WCAG AA) in donker en licht.
const fs=require('fs');
module.exports=async({b,url,blok,stap})=>{
 let axe='';try{axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');}catch(e){}
 const open=async(sleutels,f,beweging)=>{const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:beweging?'no-preference':'reduce'});try{await c.route(blok,r=>r.abort());
  await c.addInitScript(s=>{sessionStorage.setItem('vvw.spl','1');if(!sessionStorage.getItem('klaar')){sessionStorage.setItem('klaar','1');Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},sleutels);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.meerView,null,{timeout:30000});await f(p);}finally{await c.close();}};
 const v2=p=>p.evaluate(()=>document.documentElement.classList.contains('v2'));
 await Promise.all([
 stap('nieuwe stijl: alleen voor een beheerder die hem aanzet',async()=>{
  await open({'vvw.rol':'trainer','vvw.stijl2':'1'},async p=>{if(await v2(p))throw new Error('trainer ziet de nieuwe stijl');await p.evaluate(()=>setView('meer'));if(await p.$('[data-sw="stijl2"]'))throw new Error('trainer ziet de schakelaar');});
  await open({'vvw.rol':'beheerder'},async p=>{if(await v2(p))throw new Error('staat vanzelf aan');await p.evaluate(()=>setView('meer'));await p.click('[data-sw="stijl2"]');if(!await v2(p))throw new Error('gaat niet aan');
   await p.reload();await p.waitForFunction(()=>window.__appKlaar);if(!await v2(p))throw new Error('niet onthouden');await p.evaluate(()=>setView('meer'));await p.click('[data-sw="stijl2"]');if(await v2(p))throw new Error('gaat niet uit');});}),
 // met animaties tekent een schuivend vlak (beweging.js) de gekozen knop; dat vlak zit achter de tekst en ziet axe niet
 ...['dark','light'].map(th=>stap('nieuwe stijl: gekozen knop leesbaar met animaties ('+(th==='dark'?'donker':'licht')+')',()=>open({'vvw.rol':'beheerder','vvw.stijl2':'1','vvw.thema':th},async p=>{
  for(const v of ['gen','rot','mijntr']){await p.evaluate(v=>setView(v),v);
   await p.waitForFunction(()=>{const n=[...document.querySelectorAll('.nl-sys')].find(e=>e.offsetWidth);return n&&n.querySelector('.bw-mark.aan');},null,{timeout:8000});
   // de kleur loopt in een paar tellen over: tot 4 s wachten op de eindstand
   let k;for(let i=0;i<10;i++){await p.waitForTimeout(400);k=await p.evaluate(()=>[...document.querySelectorAll('.nl-sys')].filter(e=>e.offsetWidth).map(n=>{const m=n.querySelector('.bw-mark.aan'),a=n.querySelector('[aria-current="page"]');if(!m||!a)return 21;
    const L=c=>{const x=c.match(/[\d.]+/g).slice(0,3).map(q=>{q/=255;return q<=.03928?q/12.92:((q+.055)/1.055)**2.4;});return .2126*x[0]+.7152*x[1]+.0722*x[2];};
    const s=getComputedStyle(m);if(s.display==='none')return 0;const [h,l]=[L(getComputedStyle(a).color),L(s.backgroundColor)].sort((x,y)=>y-x);return (h+.05)/(l+.05);}));if(Math.min(...k)>=4.5)break;}
   if(Math.min(...k)<4.5)throw new Error(v+': contrast '+k.map(x=>x.toFixed(1)).join(', '));}},true))),
 ...['dark','light'].map(th=>stap('nieuwe stijl leesbaar ('+(th==='dark'?'donker':'licht')+')',async()=>{if(!axe)return;
  await open({'vvw.rol':'beheerder','vvw.stijl2':'1','vvw.thema':th},async p=>{const F=[];await p.evaluate(axe);
   for(const v of ['home','gen','sen','mijn','mijntr','mijnoef','rot','def','aanval','gf','meer','privacy']){
    await p.evaluate(v=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());setView(v);},v);await p.waitForTimeout(700);
    const r=await p.evaluate(async v=>(await axe.run('#v_'+v+', header, nav',{runOnly:['wcag2a','wcag2aa']})).violations.map(x=>x.id+' '+x.nodes.slice(0,2).map(n=>n.target.join(' ')+' '+((n.any[0]||{}).message||'').slice(0,120)).join(' ; ')),v);
    if(r.length)F.push(v+': '+r.join(', '));
    const breed=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(breed>1)F.push(v+': '+breed+' px te breed');}
   if(F.length)throw new Error(F.join(' | '));});}))]);
};
