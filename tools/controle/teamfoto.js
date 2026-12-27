// Een foto van een team staat alleen bij nieuws en posters van dat team zelf (voorpagina.js, poster.js).
module.exports=async({b,url,blok,stap})=>stap('teamfoto staat nooit bij een ander team',async()=>{
 const c=await b.newContext({viewport:{width:360,height:740},timezoneId:'Europe/Amsterdam',locale:'nl-NL'});
 try{
  await c.route(blok,r=>r.abort());const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.HM&&window.vvwNieuws&&window.vvwClub,null,{timeout:30000});
  const fout=await p.evaluate(()=>{
   const nu=Date.parse('2026-12-21T09:00:00+01:00'),DAG=864e5,f=[],teams=['DS 1','DS 2','HS 1','MA 1','JB 1','XC 1'],met={};
   // per team: vijf keer gewonnen en eerste, waarvan de laatste gisteren in vijf sets, of juist lang geleden
   [2,20].forEach(oud=>teams.forEach(t=>{const N='Woudenberg '+t,u=[0,7,14,21,28].map((d,i)=>({t:nu-(oud+d)*DAG,a:N,b:'Club Z '+i,sa:3,sb:i?0:2,sets:i?'25-9, 25-9, 25-9':'25-20, 20-25, 25-20, 20-25, 16-14',team:t}));
    const D={bij:1,u,p:[{t:nu+6*DAG,a:N,b:'Club Z 9',team:t,zaal:'',plaats:'Woudenberg'}]},S={r:{},tabel:{[t]:{naam:'',rij:[[1,N,5,25,0,0],[2,'Club Z 1',5,20,0,0]]}},beker:[],eigenId:{}};
    const V=vvwNieuws.verhalen(D,S,nu,{},[]);if(V.length<3)f.push(t+': te weinig berichten om te controleren');
    V.forEach(x=>{if(x.foto){met[t]=1;if(t!=='DS 1'||x.team!=='DS 1')f.push(t+' '+x.id+': foto van een ander team');}else if(x.groot==null)f.push(x.id+': geen getal');});}));
   if(!met['DS 1'])f.push('Dames 1 heeft geen eigen foto meer');return f;});
  if(fout.length)throw new Error(fout.join('; '));
 }finally{await c.close();}
});
