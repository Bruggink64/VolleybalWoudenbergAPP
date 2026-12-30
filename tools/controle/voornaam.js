// Voornaam (december 2026): een naam die uit het e-mailadres is geraden, wordt op Mijn nagevraagd. Wat je typt blijft staan als Mijn
// zichzelf opnieuw tekent, en Opslaan geeft precies die naam door.
module.exports=async({b,url,blok,stap})=>stap('geraden voornaam verbeteren op Mijn',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());
  await c.addInitScript(()=>localStorage.setItem('vvw.spl.dag',new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'})));
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwSpelers&&window.vvwAcc,null,{timeout:30000});
  await p.evaluate(()=>{const S=vvwSpelers,A=vvwAcc;let echt='';A.gebruiker=()=>({uid:'u1',email:'irisvanewijk@test.nl',bevestigd:true});A.aan=()=>true;A.voornaam=()=>echt||'Irisvanewijk';A.eigenNaam=()=>echt;
   S.laadMijn=async()=>[];S.mijnAanm=()=>[{team:'MB 1',id:'mb1',rol:'speler',status:'ok',naam:echt||'Irisvanewijk',docId:'mb1_u1'}];S.vernieuw=async()=>({});
   A.naamOveral=async n=>{window.__naam=n;echt=n;return true;};localStorage.setItem('vvw.spelerteam','MB 1');setView('mijn');mijnVerversen();});
  await p.fill('#mjNaam [name=n]','Iris');await p.evaluate(()=>mijnVerversen());
  if(await p.inputValue('#mjNaam [name=n]')!=='Iris')throw new Error('getypte naam verdwijnt bij opnieuw tekenen');
  await p.click('#mjNaam button');await p.waitForFunction(()=>window.__naam==='Iris'&&!document.getElementById('mjNaam'));
 }finally{await c.close();}
});
