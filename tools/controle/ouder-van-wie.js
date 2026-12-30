// Aanmelden bij een jeugdteam (december 2026): eerst 'speler of ouder?', en een ouder vult altijd de naam van het kind in.
// Ook met een speler-link: de ouder gaat dan zonder code naar de trainer voor akkoord.
module.exports=async({b,url,blok,stap})=>stap('ouder vult bij aanmelden de naam van het kind in',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());
  await c.addInitScript(()=>localStorage.setItem('vvw.spl.dag',new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'})));
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwOnboarding&&window.vvwSpelers&&window.vvwAcc,null,{timeout:30000});
  await p.evaluate(()=>{const S=vvwSpelers,A=vvwAcc;window.__aan=[];
   A.gebruiker=()=>({uid:'u1',email:'o@test.nl',bevestigd:true});A.aan=()=>true;A.voornaam=()=>'Olga';A.eigenNaam=()=>'';A.zetNaam=async n=>{window.__naam=n;};
   S.leesSpelerLink=async()=>({team:'MB 1',teamid:'mb1',rol:'speler',tijd:new Date().toISOString()});S.vernieuw=async()=>({status:'geen',bevestigd:true});S.status=()=>({status:'geen',bevestigd:true});S.laadMijn=async()=>[];
   S.aanmelden=async(t,n,o)=>{__aan.push([t,n,o.rol,o.kind,o.code]);};location.hash='#speler=proefCodeProefCode12&t=MB%201&r=speler';});
  await p.click('dialog.ob [data-w=start]');await p.click('dialog.ob [data-rol=ouder]');
  if(await p.inputValue('.ob [name=n]'))throw new Error('voornaam is geraden uit het e-mailadres');
  await p.fill('.ob [name=n]','Olga');await p.click('.ob form .obgo');await p.waitForSelector('.ob .obfout');
  if(await p.evaluate(()=>__aan.length))throw new Error('aangemeld zonder naam van het kind');
  await p.fill('.ob [name=k]','Anna');await p.click('.ob form .obgo');await p.waitForFunction(()=>__aan.length===1);
  const a=await p.evaluate(()=>__aan[0].join('|'));if(a!=='MB 1|Olga|ouder|Anna|')throw new Error('speler-link als ouder: '+a);
  if(await p.evaluate(()=>window.__naam)!=='Olga')throw new Error('voornaam niet bij het account bewaard');
  await p.evaluate(()=>{document.querySelector('dialog.ob').remove();localStorage.setItem('vvw.spelerteam','MB 1');localStorage.setItem('vvw.spelerrol','speler');setView('mijn');mijnVerversen();});
  await p.waitForSelector('[data-spwie=ouder]');if(await p.$('#mjSpAan'))throw new Error('Mijn vraagt niet eerst of je speler of ouder bent');
  await p.click('[data-spwie=ouder]');await p.waitForSelector('#mjSpAan [name=k]');
 }finally{await c.close();}
});
