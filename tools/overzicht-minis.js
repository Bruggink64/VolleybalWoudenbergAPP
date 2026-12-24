// tools/overzicht-minis.js – tekent van elke mini-oefening een beeldstrook (de animatie op meerdere momenten), om na te lopen tegen de tekst.
// Gebruik (app moet draaien op localhost:8765):
//   node tools/overzicht-minis.js <uitmap> [--ids id1,id2 | --level 1] [--extra bestand.js] [--per 5]
// Schrijft blad-001.png ... en oefeningen.json (tekst, vorm en op welk blad elke oefening staat).
// --extra laadt een los bestand met addMiniScripts({...}) of SCENE_OVERRIDES, om een nieuwe animatie te bekijken voor hij in de app staat.
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1];};
(async()=>{
 const uit=process.argv[2];if(!uit||uit.startsWith('--')){console.error('Geef een uitmap op.');process.exit(1);}
 fs.mkdirSync(uit,{recursive:true});
 const br=await chromium.launch(),pg=await br.newPage({viewport:{width:1500,height:900}});
 pg.on('pageerror',e=>console.error('Paginafout: '+e.message));
 await pg.goto('http://localhost:8765/index.html');
 await pg.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
 await pg.evaluate(()=>window.VVW&&VVW.laad?VVW.laad('mini'):0);
 const extra=arg('extra');if(extra)await pg.addScriptTag({content:fs.readFileSync(extra,'utf8')});
 const ids=(arg('ids','')||'').split(',').filter(Boolean),lvl=arg('level'),per=+arg('per',5);
 const lijst=await pg.evaluate(({ids,lvl})=>D.map(d=>{const x=window.VWX[d[3]],sp=window.sceneSpec(d);
   return {id:d[3],level:d[0],titel:d[1],leerlijn:x.c,intro:x.i,benodigd:x.b,uitvoering:x.u,makkelijker:x.m,moeilijker:x.h,aandacht:x.a,bron:x.bron||'VolleyWijzer',
    vorm:sp.form,spec:Object.assign({},sp,{s:undefined}),draaiboek:sp.s||null};})
  .filter(x=>ids.length?ids.includes(x.id):lvl?String(x.level)===lvl:true),{ids,lvl});
 await pg.evaluate(()=>{document.body.innerHTML='<div id="blad" style="background:#fff;color:#111;font:13px Arial;padding:8px;width:1480px"></div>';document.documentElement.style.cssText='max-width:none;width:1500px;overflow:visible;background:#fff';document.body.style.cssText='all:initial;display:block;width:1500px';});
 for(let i=0,b=1;i<lijst.length;i+=per,b++){
  const deel=lijst.slice(i,i+per),naam='blad-'+String(b).padStart(3,'0')+'.png';
  deel.forEach(x=>x.blad=naam);
  await pg.evaluate(ids=>{const bl=document.getElementById('blad');bl.innerHTML='';
   for(const id of ids){const d=D.find(q=>q[3]===id),sp=window.sceneSpec(d),s=sp.form==='script'&&sp.s;let t;
    if(s){const K=Math.max(2,...s.p.map(p=>Array.isArray(p[2][0])?p[2].length:1),(s.b||[]).length,(s.b2||[]).length),T=s.T||Math.max(4,K*1.9);
     t=Array.from({length:K},(_,k)=>[(k+(k<K-1?.62:.5))/K*T,'stap '+(k+1)]);}
    else t=[.6,1.8,3,4.2,5.6].map(v=>[v,v+' s']);
    const w=284;
    const kop=document.createElement('div');kop.innerHTML='<b style="font-size:15px"></b> <span style="color:#666"></span>';kop.firstChild.textContent=d[1];kop.lastChild.textContent=id+' · level '+d[0]+' · '+sp.form;
    const rij=document.createElement('div');rij.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px';
    for(const [v,l] of t){const h=document.createElement('div');h.style.width=w+'px';h.innerHTML=window.scene(d,8,1)+'<small>'+l+'</small>';rij.append(h);
     const svg=h.querySelector('svg');svg.style.width='100%';svg.dataset.t=v;}
    bl.append(kop,rij);}
   bl.querySelectorAll('svg').forEach(s=>{s.pauseAnimations();s.setCurrentTime(+s.dataset.t);});},deel.map(x=>x.id));
  await pg.waitForTimeout(80);
  await pg.evaluate(()=>document.querySelectorAll('#blad svg').forEach(s=>{s.pauseAnimations();s.setCurrentTime(+s.dataset.t);}));
  await (await pg.$('#blad')).screenshot({path:path.join(uit,naam)});
 }
 fs.writeFileSync(path.join(uit,'oefeningen.json'),JSON.stringify(lijst,null,1));
 console.log(lijst.length+' oefeningen op '+Math.ceil(lijst.length/per)+' bladen in '+uit);
 await br.close();
})();
