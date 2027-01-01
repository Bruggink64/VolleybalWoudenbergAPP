// Maakt bieb/zaal3d-<code>.js: de 3D-stijl van de app (zaal, spelers, bewegingen) als één bestand. three.js blijft het losse bestand in bieb/.
// Gebruik: node 3d/bouw.mjs   (na elke wijziging in deze map; npm install is genoeg). De naam krijgt een code van de inhoud, omdat de
// service worker bestanden uit bieb/ voor altijd bewaart: een nieuwe inhoud moet dus een nieuwe naam hebben. 3d.js wordt vanzelf bijgewerkt.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import esbuild from 'esbuild';
const HIER=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HIER,'..'),BIEB=path.join(ROOT,'bieb');
export async function maak(){const r=await esbuild.build({entryPoints:[path.join(HIER,'nieuw.js')],bundle:true,format:'esm',minify:true,write:false,target:'es2020',charset:'utf8',legalComments:'none',loader:{'.json':'json'},
  plugins:[{name:'three',setup(b){b.onResolve({filter:/three-0\.186\.1\.js$/},()=>({path:'./three-0.186.1.js',external:true}));}}],
  banner:{js:'// gemaakt door 3d/bouw.mjs, niet met de hand wijzigen. Lichaamsvorm: MakeHuman (CC0), zie 3d/licenties.'}});
 const t=r.outputFiles[0].text;return {naam:'zaal3d-'+crypto.createHash('sha256').update(t).digest('hex').slice(0,10)+'.js',t};}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {naam,t}=await maak();
 for(const f of fs.readdirSync(BIEB))if(/^zaal3d-.*\.js$/.test(f)&&f!==naam)fs.unlinkSync(path.join(BIEB,f));
 fs.writeFileSync(path.join(BIEB,naam),t);
 const p=path.join(ROOT,'3d.js'),s=fs.readFileSync(p,'utf8'),n=s.replace(/bieb\/zaal3d-[0-9a-z]+\.js/,'bieb/'+naam);if(n!==s)fs.writeFileSync(p,n);
 console.log(naam+' '+Math.round(t.length/1024)+' kB');}
