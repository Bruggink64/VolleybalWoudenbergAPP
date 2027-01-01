// tools/bouw.mjs – maakt van de losse bestanden de app die online komt, in dist/ (v2.0, fase 1). Nodig: npm install (esbuild en acorn, zie package.json).
// Gebruik: node tools/bouw.mjs [--uit map] [--vorige https://.../ of map]
//          node tools/bouw.mjs --plek mijn.js:1:5234   (plek uit Beheer > Foutmeldingen terug naar de broncode)
// - index.html blijft de enige lijst: de <script src> onderaan worden de bundel start, data-later wordt kern plus één bundel per groep uit data-lazy.
// - Elke bestandsnaam krijgt een code van de inhoud (kern.3fa91c0b2d.js). Een naam kan dus nooit twee verschillende inhouden hebben.
// - Elk bestand zonder eigen declaraties op het hoogste niveau staat in een try: net als los geladen houdt een fout in één bestand de rest niet tegen.
// - Alleen witruimte en schrijfwijze worden ingekort; namen blijven gelijk.
// - --vorige: neemt de bundels van de vorige drie versies mee, voor telefoons en tabbladen die nog op een oudere versie draaien.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import esbuild from 'esbuild';import * as acorn from 'acorn';
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null;};
const ROOT=path.resolve(arg('--bron')||path.join(path.dirname(fileURLToPath(import.meta.url)),'..')); // --bron: een andere kopie van de app (tools/test-bouw.mjs)
const lees=f=>fs.readFileSync(path.join(ROOT,f));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const kort=(f,extra)=>esbuild.transformSync(lees(f).toString(),{minifyWhitespace:true,minifySyntax:true,charset:'utf8',target:'esnext',legalComments:'none',sourcefile:f,...extra});
// de oude losse bestanden gaan nog even mee voor pagina's van voor v2.0 die nog openstaan; mag weg in fase 5
const LOS=true;
const VERSIES=3;

if(arg('--plek')){
 const [f,r,k]=arg('--plek').split(':'),m=JSON.parse(kort(f,{sourcemap:'external'}).map),B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
 let sr=0,sk=0,uit=null;const kol=+k-('try{'.length)*(+r===1&&heeftTry(f)?1:0);
 m.mappings.split(';').forEach((l,i)=>{let g=0;l.split(',').forEach(s=>{if(!s)return;const n=[];let v=0,sh=0;for(const c of s){const x=B.indexOf(c);v|=(x&31)<<sh;if(x&32)sh+=5;else{n.push(v&1?-(v>>1):v>>1);v=sh=0;}}
  g+=n[0];if(n.length>3){sr+=n[2];sk+=n[3];if(i+1===+r&&g+1<=kol)uit=[sr+1,sk+1];}});});
 console.log(uit?f+':'+uit.join(':')+'\n'+lees(f).toString().split('\n')[uit[0]-1].slice(Math.max(0,uit[1]-60),uit[1]+100):'niet gevonden');process.exit(0);
}
function heeftTry(f){return !acorn.parse(lees(f).toString(),{ecmaVersion:'latest'}).body.some(n=>/Declaration$/.test(n.type));}

const UIT=path.resolve(arg('--uit')||path.join(ROOT,'dist'));
if(UIT===path.resolve(ROOT)||path.resolve(ROOT).startsWith(UIT+path.sep))throw new Error('--uit mag niet de map van de app zijn');
fs.rmSync(UIT,{recursive:true,force:true});fs.mkdirSync(UIT,{recursive:true});
const schrijf=(f,b)=>{const p=path.join(UIT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b);};
const GEHASHT=[],NODIG=[],kopie=f=>{const b=lees(f);schrijf(f,b);return b;};
const metCode=(naam,ext,b)=>{const f=naam+'.'+sha(b).slice(0,10)+'.'+ext;schrijf(f,b);GEHASHT.push(f);NODIG.push([f,sha(b)]);return f;};

let h=lees('index.html').toString();
const V=JSON.parse(lees('versie.json'));
// ---- scripts ----
const REGELS={};
function bundel(naam,F){
 let t='',regel=1;REGELS[naam]=[];
 for(const f of F){
  let c=kort(f).code.replace(/\n+$/,'');if(!c)continue;
  if(heeftTry(f))c='try{'+c+'}catch(e){setTimeout(function(){throw e})}';else c+=';';
  REGELS[naam].push([regel,f]);t+=c+'\n';regel+=c.split('\n').length;}
 return metCode(naam,'js',t+'(window.VVW_KLAAR=window.VVW_KLAAR||{}).'+naam+'=1;\n');
}
const later=/data-later="([^"]+)"/.exec(h)[1].trim().split(/\s+/),LAZY=[];
/data-lazy="([^"]+)"/.exec(h)[1].split('|').forEach(x=>{const [g,f]=x.trim().split(':');if(f)LAZY.push([g,f.trim().split(/\s+/)]);});
const inLazy=new Set(LAZY.flatMap(x=>x[1]));
const G=Object.fromEntries(LAZY.map(([g,F])=>[g,bundel(g,F)]));
const kern=bundel('kern',later.filter(f=>!inLazy.has(f)));
// de Mini's vóór de kern: bij een link naar een mini-training leest app.js de oefeningen meteen bij het starten
const volg=[G.mini,kern,...LAZY.filter(x=>x[0]!=='mini').map(x=>G[x[0]])];
const vervang=(re,door)=>{let n=0;h=h.replace(re,(...a)=>{n++;return door(...a);});if(!n)throw new Error('index.html: niet gevonden: '+re);};
vervang(/data-later="[^"]+"/,()=>'data-later="'+volg.join(' ')+'"');
vervang(/data-lazy="[^"]+"/,()=>'data-lazy="'+LAZY.map(([g])=>g+':'+G[g]).join('|')+'"');
vervang(/(?:<script src="[^"]+"><\/script>\n?)+/g,m=>{const F=[...m.matchAll(/src="([^"]+)"/g)].map(x=>x[1]);
 return '<script src="'+bundel(F.includes('util.js')?'start':F.length===1?path.basename(F[0],'.js').replace(/[^a-z]/g,''):'extra',F)+'"></script>\n';});
if(!REGELS.start)throw new Error('index.html: util.js zit niet in de scripts die meteen laden');
// ---- stijlen ----
const css=F=>esbuild.transformSync(F.map(f=>lees(f)).join('\n'),{loader:'css',minifyWhitespace:true,charset:'utf8',target:'esnext'}).code;
const stijl=[...h.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m=>m[1]);let een=0;
const app=metCode('stijl','css',css(stijl));
vervang(/<link rel="stylesheet" href="([^"]+)">\n?/g,()=>een++?'':'<link rel="stylesheet" href="'+app+'">\n');
vervang(/<link rel="stylesheet" href="print\.css" media="print">/,()=>'<link rel="stylesheet" href="'+metCode('print','css',css(['print.css']))+'" media="print">');
// ---- vaste bestanden ----
const VAST=['manifest.webmanifest','versie.json','favicon.svg','logo.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','badge-96.png'];
VAST.forEach(f=>NODIG.push([f,sha(kopie(f))]));
fs.readdirSync(path.join(ROOT,'bieb')).filter(f=>f.endsWith('.woff2')).forEach(f=>NODIG.push(['bieb/'+f,sha(kopie('bieb/'+f))]));
const EXTRA=[...fs.readdirSync(path.join(ROOT,'bieb')).filter(f=>/\.(js|css)$/.test(f)).map(f=>'bieb/'+f),...fs.readdirSync(path.join(ROOT,'img')).map(f=>'img/'+f)];
EXTRA.forEach(kopie);
fs.readdirSync(path.join(ROOT,'bieb')).filter(f=>f.endsWith('.txt')).forEach(f=>kopie('bieb/'+f));
// push.js en anoniem.js gebruikt supporter.html ook los, voor "Zet meldingen aan"
['netduik.mp3','aanpassingen.json','supporter.html','supporter.webmanifest','push.js','anoniem.js'].forEach(kopie);
if(LOS)fs.readdirSync(ROOT).filter(f=>/\.(js|css)$/.test(f)&&f!=='sw.js').forEach(kopie);
// ---- versie in de pagina en de service worker ----
const id=V.versie+'-'+sha(h+JSON.stringify(NODIG)+lees('sw.js')).slice(0,8);
vervang(/<!-- lettertypen uit de app zelf[^\n]*\n/,m=>'<script>window.VVW_BOUW='+JSON.stringify({id,v:V.versie,r:REGELS})+';</script>\n');
schrijf('index.html',h);NODIG.unshift(['index.html',sha(h)]);
const sw=lees('sw.js').toString(),tok='const BOUW=null;';
if(sw.split(tok).length!==2)throw new Error('sw.js: '+tok+' niet precies één keer gevonden');
schrijf('sw.js',sw.replace(tok,()=>'const BOUW='+JSON.stringify({id,versie:V.versie,nodig:NODIG,extra:EXTRA})+';'));
// ---- bundels van de vorige versies ----
const vorige=arg('--vorige'),oud=[];
if(vorige){
 const web=/^https?:/.test(vorige),pak=async f=>{
  if(!web){const p=path.join(vorige,f);return fs.existsSync(p)?fs.readFileSync(p):null;}
  for(let i=0;;i++)try{const r=await fetch(new URL(f,vorige),{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw new Error(f+' '+r.status);return Buffer.from(await r.arrayBuffer());}
   catch(e){if(i>3)throw e;await new Promise(r=>setTimeout(r,1500*(i+1)));}};
 const j=await pak('bouw.json');
 if(j){const B=JSON.parse(j);
  for(const x of [{id:B.id,bestanden:B.bestanden},...(B.vorige||[])].filter(x=>x.id!==id).slice(0,VERSIES)){
   const er=[];for(const f of x.bestanden){if(!/^[a-z]+\.[0-9a-f]{10}\.(js|css)$/.test(f))continue;
    if(!fs.existsSync(path.join(UIT,f))){const b=await pak(f);if(!b||!sha(b).startsWith(f.split('.')[1])){console.log('overgeslagen (niet meer online): '+f);continue;}schrijf(f,b);}er.push(f);}
   oud.push({id:x.id,bestanden:er});}
 }else console.log('nog geen eerdere bundels online');
}
schrijf('bouw.json',JSON.stringify({id,versie:V.versie,bestanden:GEHASHT,groepen:Object.fromEntries(Object.entries(REGELS).map(([g,r])=>[g,r.map(x=>x[1])])),vorige:oud},null,1));
const kb=f=>Math.round(fs.statSync(path.join(UIT,f)).size/1024);
console.log('Versie '+id+': '+GEHASHT.map(f=>f+' '+kb(f)+' KB').join(', ')+(oud.length?'; ook nog '+oud.map(x=>x.id).join(', '):''));
