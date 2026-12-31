// tools/versie.js – zet de nieuwtjes uit nieuw/*.txt in versie.json en telt het versienummer op.
// Draait vanzelf na het samenvoegen (.github/workflows/publiceren.yml). Een pull request raakt versie.json dus niet aan;
// zo botsen pull requests die tegelijk klaar zijn niet meer op het versienummer. Uitleg: nieuw/LEESMIJ.md.
// Gebruik: node tools/versie.js            (verwerken: versie.json bijwerken en de verwerkte bestanden weghalen)
//          node tools/versie.js --controle (alleen nakijken)
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..');

// alle nieuwtjes, oudste eerst (op het moment waarop ze op main kwamen); fout in de opzet = Error
function lees(root=ROOT){
 const map=path.join(root,'nieuw');if(!fs.existsSync(map))return [];
 const L=fs.readdirSync(map).filter(f=>f.endsWith('.txt')).sort().map(naam=>{
  const r=fs.readFileSync(path.join(map,naam),'utf8').replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),soort=r.shift();
  if(!['hoofd','groot','klein'].includes(soort))throw new Error('nieuw/'+naam+': de eerste regel moet groot of klein zijn');
  if(soort!=='klein'&&!r.length)throw new Error('nieuw/'+naam+': schrijf onder groot minstens één regel voor "Wat is nieuw"');
  return {naam,soort,regels:r,tijd:sinds(root,naam)};});
 return L.sort((a,b)=>a.tijd-b.tijd||(a.naam<b.naam?-1:1));
}
function sinds(root,naam){
 try{return +execFileSync('git',['log','-1','--first-parent','--diff-filter=A','--format=%ct','--','nieuw/'+naam],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()||Infinity;}catch(e){return Infinity;}
}
function hoger(v,soort){
 const m=/^(\d+)\.(\d+)\.(\d+)$/.exec(v);if(!m)throw new Error('versie.json: "'+v+'" is geen versienummer zoals 1.86.0');
 return soort==='hoofd'?(+m[1]+1)+'.0.0':soort==='groot'?m[1]+'.'+(+m[2]+1)+'.0':m[1]+'.'+m[2]+'.'+(+m[3]+1);
}
function verwerk(root=ROOT,nu=new Date()){
 const L=lees(root);if(!L.length)return null;
 const f=path.join(root,'versie.json'),V=JSON.parse(fs.readFileSync(f,'utf8'));
 for(const n of L){V.versie=hoger(V.versie,n.soort);V.nieuw.unshift(...n.regels);}
 V.datum=nu.toISOString().slice(0,7);
 fs.writeFileSync(f,JSON.stringify(V,null,2)+'\n');
 L.forEach(n=>fs.unlinkSync(path.join(root,'nieuw',n.naam)));
 return V.versie;
}
module.exports={lees,hoger,verwerk};
if(require.main===module){
 if(process.argv.includes('--controle')){lees().forEach(n=>console.log(n.soort+' '+n.naam));}
 else{const v=verwerk();if(v)console.log(v);}
}
