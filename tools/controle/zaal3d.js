// De nieuwe 3D-stijl (map 3d/): staat los van de oude, wordt echt gebruikt als hij aan staat, en valt terug op de oude 3D als het bestand ontbreekt.
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..');
module.exports=async({b,url,blok,stap,alsTrainer})=>{
 const open=async(f,stijl,mist)=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  try{await c.route(blok,r=>r.abort());if(mist)await c.route(/zaal3d-/,r=>r.abort());await c.addInitScript(alsTrainer);await c.addInitScript(s=>{try{if(s)localStorage.setItem('vw3dstijl',s);sessionStorage.setItem('vvw.spl','1');}catch(e){}},stijl);
   const p=await c.newPage(),F=[];p.on('pageerror',e=>F.push(e.message));await p.goto(url);await p.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});await f(p);if(F.length)throw new Error('fout in de pagina: '+F[0]);}finally{await c.close();}};
 await stap('nieuwe 3D-stijl: één bestand, en 3d.js wijst ernaar',async()=>{
  const l=fs.readdirSync(path.join(ROOT,'bieb')).filter(f=>f.startsWith('zaal3d-')),t=fs.readFileSync(path.join(ROOT,'3d.js'),'utf8');
  if(l.length!==1||!t.includes("'bieb/"+l[0]+"'"))throw new Error('draai node 3d/bouw.mjs: '+l.join(', '));});
 await stap('nieuwe 3D-stijl: bewegingen kloppen voor een greep uit alle oefeningen',()=>open(async p=>{
  const r=await p.evaluate(async()=>{await VVW.laad(['mini','sen','teken','tactiek']);await vvwLaadThree();if(__a3.stijl()!=='nieuw')return ['stijl '+__a3.stijl()];
   const M=await import(performance.getEntriesByType('resource').map(e=>e.name).find(n=>/zaal3d-/.test(n))),uit=[];let vreemd=0;const h=document.createElement('div');document.body.append(h);
   const kijk=(id,m)=>{try{const P=M.plan(m);for(const B of P.ballen)for(let i=0;i<B.X.length;i++)if(!isFinite(B.X[i]+B.Y[i]+B.Z[i])){uit.push(id+': bal kwijt');break;}if(P.oef&&P.S.some(a=>{const m=a.eigen;let v=0;if(m.size)a.doel.forEach(j=>{if(j>=0&&!m.has(j))v++;});return v>a.doel.length*.1;}))vreemd++;for(const t of [0,P.T*.3,P.T*.7])for(const a of P.S){const q=M.houding(P,a,t,a.k);if(!isFinite(q.heup.x+q.heup.y+q.heup.z+q.handen.L.p.x+q.handen.R.p.y)){uit.push(id+': speler kwijt');break;}}}catch(e){uit.push(id+': '+e.message);}};
   SEN.forEach((d,i)=>{if(i%5===0)kijk(d.id,__a3.senModel(d));});D.forEach((d,i)=>{if(i%6===0){h.innerHTML=window.scene(d,8,1);kijk(d[1],__a3.miniModel(h.querySelector('svg')));}});
   [1,2,3,4,5,6].forEach(n=>kijk('rotatie '+n,__a3.rotModel(n)));kijk('verdediging',__a3.defModel());const sp=m=>M.plan(m).S.reduce((n,a)=>n+a.split.length,0);if([1,2,3,4,5,6].some(n=>sp(__a3.rotModel(n))))uit.push('split step zonder verdediging');if(!sp(__a3.defModel()))uit.push('geen split step bij de verdediging');vvwGf.lijst.forEach(x=>['goed','fout'].forEach(k=>kijk(x.id+' '+k,vvwGf.model(x.id+':'+k))));// houdingen uit de uitleg: de speler uit de zin krijgt hem, de anderen niet
   const st=(id,m,k,wie)=>{const g=M.plan(m).S.filter(a=>a.st.some(e=>e.k===k&&Math.max(...e.w)>.8)).map(a=>a.it.label||a.it.tag).sort().join();if(g!==wie)uit.push(id+': '+k+' bij '+(g||'niemand')+', hoort bij '+wie);},SN=i=>__a3.senModel(SEN.find(d=>d.id===i)),MI=i=>{h.innerHTML=window.scene(D[i],8,1);return __a3.miniModel(h.querySelector('svg'));};
   st('s20',SN('s20'),'duik','LIB');st('n607',SN('n607'),'zit','A1,A2,A3');st('n420',SN('n420'),'rug','A');st('m91',MI(91),'kniel','B');st('m101',MI(101),'buik','A,B');
   h.remove();if(vreemd)uit.push('spelers kijken naar de bal van een ander in '+vreemd+' oefeningen');return uit;});
  if(r.length)throw new Error(r.slice(0,4).join('; '));},'nieuw'));
 await stap('nieuwe 3D-stijl: staat standaard aan (zonder videokaart de oude), en is per toestel uit te zetten',async()=>{for(const [k,w] of [['','nieuw'],['oud','oud']])await open(async p=>{
  const r=await p.evaluate(async()=>{await VVW.laad(['tactiek']);await vvwLaadThree();return [__a3.stijl(),__a3.zonderKaart()];}),hoort=w==='nieuw'&&r[1]?'oud':w;if(r[0]!==hoort)throw new Error((k||'zonder keuze')+': '+r);},k);});
 await stap('nieuwe 3D-stijl: ontbreekt het bestand, dan de oude 3D',()=>open(async p=>{
  const r=await p.evaluate(async()=>{await VVW.laad(['tactiek']);await vvwLaadThree();return __a3.stijl();});if(r!=='oud')throw new Error(r);},'nieuw',true));
};
