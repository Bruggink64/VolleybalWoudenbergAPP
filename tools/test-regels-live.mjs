// Test tools/regels-live.mjs met een nagebootste Google-server: er gaat niets naar buiten.
import {publiceer,toegang,sha} from './regels-live.mjs';
let fouten=0;const t=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)fouten++;console.log((ok?'OK   ':'FOUT ')+n+(ok?'':' -> '+JSON.stringify(a)+' (verwacht '+JSON.stringify(b)+')'));};
const basis=(x='')=>"// Vervang BEHEERDER_EMAIL\nallow a: if request.auth.token.email == 'BEHEERDER_EMAIL';\nallow b: if request.auth.uid == 'PUSH_UID';\n"+x;
const vul=s=>s.split('BEHEERDER_EMAIL').join('baas@test.nl').split('PUSH_UID').join('uidpush'),A=basis(),B=basis('// nieuw\n');
const echt=globalThis.fetch;
async function speel(o={}){
 const db={sets:{'projects/p/rulesets/1':vul(o.live||A)},rel:'projects/p/rulesets/1'},oproepen=[],log=[];
 globalThis.fetch=async(u,x={})=>{
  const p=String(u).replace('https://firebaserules.googleapis.com/v1/',''),m=x.method||'GET',b=x.body?JSON.parse(x.body):null,j=(d,s=200)=>new Response(JSON.stringify(d),{status:s});
  if(m!=='GET')oproepen.push(m+' '+p);
  if(x.headers.Authorization!=='Bearer tok')return j({error:{status:'UNAUTHENTICATED'}},401);
  if(p==='projects/p/releases/cloud.firestore'){if(m==='PATCH')db.rel=b.release.rulesetName;return j({name:p,rulesetName:db.rel});}
  if(p==='projects/p:test')return j(o.afgekeurd?{issues:[{severity:'ERROR',description:'baas@test.nl',sourcePosition:{line:3}}]}:{});
  if(p==='projects/p/rulesets'){db.sets['projects/p/rulesets/2']=o.stuk?'kapot':b.source.files[0].content;return j({name:'projects/p/rulesets/2'});}
  return j({source:{files:[{name:'firestore.rules',content:db.sets[p]}]}});};
 let uit;try{uit=await publiceer({token:'tok',project:'p',bestand:B,oud:sha(A),nieuw:sha(B),proef:false,log:s=>log.push(s),...o.arg});}catch(e){uit='FOUT '+e.message;}
 globalThis.fetch=echt;return {uit,db,oproepen,tekst:log.concat(uit).join('\n').replace(/::add-mask::.*/g,'')};
}
let r=await speel();t('publiceert',[r.uit,r.db.rel,r.db.sets[r.db.rel]===vul(B)],['live','projects/p/rulesets/2',true]);
r=await speel({arg:{proef:true}});t('proef verandert niets',[r.uit,r.db.rel,r.oproepen],['proef','projects/p/rulesets/1',['POST projects/p:test']]);
r=await speel({live:B});t('staat al live',[r.uit,r.oproepen],['al',[]]);
r=await speel({live:B,arg:{oud:sha(B)}});t('zelfde regels nog eens: tekst blijft gelijk',[r.uit,r.db.sets[r.db.rel]===vul(B)],['live',true]);
r=await speel({live:basis('// met de hand\n')});t('andere regels in de console: stopt',[/^FOUT In Firebase staan andere/.test(r.uit),r.oproepen],[true,[]]);
r=await speel({arg:{nieuw:sha('x')}});t('ander bestand dan akkoord: stopt',[/^FOUT tools\/firestore\.rules/.test(r.uit),r.oproepen],[true,[]]);
r=await speel({arg:{token:'fout'}});t('zonder toegang: stopt',[/401 UNAUTHENTICATED/.test(r.uit),r.oproepen],[true,[]]);
r=await speel({afgekeurd:true});t('afgekeurd door Firebase: stopt, zonder regeltekst in het log',[/op regel 3/.test(r.uit),r.db.rel,/baas@/.test(r.tekst)],[true,'projects/p/rulesets/1',false]);
r=await speel({stuk:true});t('verkeerd aangekomen: vorige terug',[/teruggezet/.test(r.uit),r.db.rel],[true,'projects/p/rulesets/1']);
{const u=[];globalThis.fetch=async(x,o)=>{u.push(String(x).split('?')[0]);const b=o.body&&JSON.parse(o.body);
  return new Response(JSON.stringify(u.length===1?{value:'gh'}:u.length===2?{access_token:b.subjectToken==='gh'?'g':'?'}:{accessToken:o.headers.Authorization==='Bearer g'&&b.lifetime==='600s'?'tok':'?'}));};
 const k=await toegang({PROVIDER:'projects/1/x',ACCOUNT:'a@b',ACTIONS_ID_TOKEN_REQUEST_URL:'https://gh/t?v=1',ACTIONS_ID_TOKEN_REQUEST_TOKEN:'q'});globalThis.fetch=echt;
 t('aanmelden in drie stappen',[k,u.length],['tok',3]);}
console.log(fouten?fouten+' fout':'Alles goed');process.exitCode=fouten?1:0;
