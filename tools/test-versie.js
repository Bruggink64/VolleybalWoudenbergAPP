// Test van tools/versie.js (nieuwtjes in versie.json zetten). Draait bij elke pull request (.github/workflows/controle.yml).
// Lokaal: node tools/test-versie.js
'use strict';
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const {verwerk,lees,hoger}=require('./versie.js');
const d=fs.mkdtempSync(path.join(os.tmpdir(),'vvw-versie-'));
const zet=(f,t)=>{fs.mkdirSync(path.dirname(path.join(d,f)),{recursive:true});fs.writeFileSync(path.join(d,f),t);};
const git=(tijd,...a)=>execFileSync('git',a,{cwd:d,stdio:'ignore',env:{...process.env,GIT_COMMITTER_DATE:tijd,GIT_AUTHOR_DATE:tijd,GIT_AUTHOR_NAME:'t',GIT_AUTHOR_EMAIL:'t@t.nl',GIT_COMMITTER_NAME:'t',GIT_COMMITTER_EMAIL:'t@t.nl'}});
const klaar=n=>console.log('OK   '+n);
try{
 zet('versie.json',JSON.stringify({versie:'1.86.0',datum:'2026-12',nieuw:['oud']},null,2)+'\n');zet('nieuw/LEESMIJ.md','uitleg');
 git('2026-12-24T10:00:00Z','init','-q');git('2026-12-24T10:00:00Z','add','.');git('2026-12-24T10:00:00Z','commit','-qm','a','--no-gpg-sign');
 assert.equal(verwerk(d),null);klaar('zonder nieuwtjes verandert er niets');
 zet('nieuw/z-eerst.txt','groot\r\nEerste nieuwtje.\r\n\r\nTweede "nieuwtje".\r\n');git('2026-12-24T11:00:00Z','add','.');git('2026-12-24T11:00:00Z','commit','-qm','b','--no-gpg-sign');
 zet('nieuw/a-later.txt','klein\nLater erbij.\n');git('2026-12-24T12:00:00Z','add','.');git('2026-12-24T12:00:00Z','commit','-qm','c','--no-gpg-sign');
 assert.equal(verwerk(d,new Date('2027-01-02T00:00:00Z')),'1.87.1');
 const V=JSON.parse(fs.readFileSync(path.join(d,'versie.json'),'utf8'));
 assert.deepEqual(V,{versie:'1.87.1',datum:'2027-01',nieuw:['Later erbij.','Eerste nieuwtje.','Tweede "nieuwtje".','oud']});
 assert.deepEqual(fs.readdirSync(path.join(d,'nieuw')),['LEESMIJ.md']);klaar('twee tegelijk: op volgorde van samenvoegen, nieuwste bovenaan, bestanden weg');
 zet('nieuw/fout.txt','Zomaar tekst\n');assert.throws(()=>lees(d),/groot of klein/);
 zet('nieuw/fout.txt','groot\n');assert.throws(()=>lees(d),/minstens één regel/);klaar('verkeerde opzet wordt tegengehouden');
 assert.equal(hoger('1.9.9','klein'),'1.9.10');assert.equal(hoger('1.9.9','groot'),'1.10.0');assert.equal(hoger('1.9.9','hoofd'),'2.0.0');assert.throws(()=>hoger('1.9','klein'));klaar('versienummer ophogen');
}finally{fs.rmSync(d,{recursive:true,force:true});}
