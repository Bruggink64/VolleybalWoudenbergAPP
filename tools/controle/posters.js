// Wedstrijdposters (poster.js + poster-ontwerpen.js): elk ontwerp tekent zonder fout, in beide formaten, zonder doorzichtige plekken,
// en "Andere poster" geeft eerst alle twaalf ontwerpen voordat er een terugkomt; daarna met een andere uitwerking (januari 2027).
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('alle posterontwerpen tekenen en zijn verschillend',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage(),fouten=[];p.on('pageerror',e=>fouten.push(e.message));
  await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwPoster,null,{timeout:30000});
  if(await p.evaluate(()=>!!window.vvwPosterOntwerpen))throw new Error('posters laden al bij het starten'); // de eerste poster hieronder laadt ze
  const mis=await p.evaluate(async()=>{
   const uit=[],W='Woudenberg HS 2',t=Date.now()+864e5,gelijk=async(w,soort,n)=>{
    const gezien=new Set();
    for(let s=0;s<n;s++){
     const cv=await vvwPoster.maakWedstrijdCanvas({w,soort,schud:s,formaat:s%2?'story':'post',mvp:'Sanne'}),k=document.createElement('canvas');
     if(cv.width!==1080||cv.height!==(s%2?1920:1350))uit.push('maat bij '+s);
     const d=cv.getContext('2d').getImageData(0,0,1080,cv.height).data;for(let i=3;i<d.length;i+=4)if(d[i]<255){uit.push('doorzichtig bij '+s);break;}
     k.width=54;k.height=68;k.getContext('2d').drawImage(cv,0,0,54,68);gezien.add(k.toDataURL());
    }
    if(gezien.size!==n)uit.push('maar '+gezien.size+' van '+n+' verschillend');
   };
   await gelijk({a:W,b:'VV Utrecht HS 3',team:'HS 2',t,plaats:'Woudenberg',zaal:'De Camp'},'wedstrijd',14);
   await gelijk({a:'Volleybalvereniging Sint Anthonis-Overloon HS 12',b:W,team:'HS 2',t,sa:3,sb:1,sets:'25-20, 20-25, 25-18, 25-22'},'uitslag',10);
   return uit;});
  if(mis.length||fouten.length)throw new Error(mis.concat(fouten).join(' | '));
 }finally{await c.close();}
});
