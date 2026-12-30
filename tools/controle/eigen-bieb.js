// Lettertypen, three.js en de rondleiding komen uit de app zelf (bieb/), en een fout in een bundel wijst naar het echte bestand.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('lettertypen, 3D en rondleiding zonder andere sites; foutplek wijst naar het bestand',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),buiten=[];
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('request',r=>{if(/jsdelivr|fonts\.g|cdnjs/.test(r.url()))buiten.push(r.url());});
  await p.goto(url);await p.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
  const r=await p.evaluate(async()=>{await VVW.laad('tactiek');await vvwLaadThree();const F=['700 20px "Barlow Condensed"','italic 900 80px "Barlow Condensed"','600 16px Inter','800 20px Poppins'],n=[];for(const f of F)n.push((await document.fonts.load(f)).length);
   const l=await Promise.all(['js','css'].map(x=>fetch('bieb/driver-1.10.2.'+x).then(r=>r.ok)));
   const R=VVW_BOUW.r.kern,i=R.findIndex(x=>x[1]==='mijn.js'),bron=[...document.scripts].map(s=>s.src).find(s=>/\/kern\./.test(s));
   return {three:!!(window.THREE&&THREE.WebGLRenderer),n,l,plek:vvwFoutTest.plekVan('TypeError: x\n at f ('+bron+':'+R[i][0]+':1234)')};});
  if(!r.three||r.n.some(x=>x!==1)||r.l.includes(false)||r.plek!=='mijn.js:1:1234'||buiten.length||err.length)throw new Error(JSON.stringify([r,buiten,err]));
 }finally{await c.close();}
});
