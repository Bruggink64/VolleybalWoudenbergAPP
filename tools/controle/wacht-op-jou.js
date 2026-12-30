// Wacht op jou op Home: een aanmelding die al akkoord heeft (via Beheer of van een andere trainer) verdwijnt meteen,
// niet pas bij de controle van elke vijf minuten.
const s=v=>({stringValue:v});
const APP='export const initializeApp=()=>({})',AUTH=`const u={uid:'tr1',email:'tr@test.nl',displayName:'Trainer',emailVerified:true,metadata:{},getIdToken:async()=>'x',reload:async()=>{}},a={currentUser:u};
export const getAuth=()=>a,onAuthStateChanged=(x,f)=>{setTimeout(()=>f(a.currentUser),0);return()=>{};},signOut=async()=>{a.currentUser=null;},useDeviceLanguage=()=>{};export class GoogleAuthProvider{}`;
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('Wacht op jou: afgehandelde aanmelding verdwijnt meteen',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 let status='nieuw',baas=false;
 const doc=()=>({name:'projects/x/databases/(default)/documents/teamspeler/ds3_u1',fields:{team:s('ds3'),teamnaam:s('DS 3'),naam:s('Lars'),uid:s('u1'),status:s(status),tijd:{timestampValue:'2026-12-01T10:00:00Z'}}});
 try{
  await c.route(blok,r=>r.abort());await c.route(/workers\.dev/,r=>r.abort()); // geen echt seintje aan de meldingen-wekker
  await c.route(/firebasejs\/.*firebase-(app|auth)\.js/,r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:/-app\.js/.test(r.request().url())?APP:AUTH}));
  await c.route(/firestore\.googleapis\.com/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},q=r.request();
   if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:h});
   if(q.url().includes(':runQuery'))return r.fulfill({headers:h,json:(q.postData()||'').includes('"teamspeler"')?[{document:doc()}]:[]});
   if(q.url().includes(':commit')){status='ok';return r.fulfill({headers:h,json:{writeResults:[],commitTime:'2026-12-01T10:00:00Z'}});}
   if(/documents\/teamspeler(\?|$)/.test(q.url()))return r.fulfill({headers:h,json:{documents:[doc()]}});
   if(/documents\/rollen\/tr1/.test(q.url())&&q.method()==='GET')return r.fulfill({headers:h,json:{name:'projects/x/databases/(default)/documents/rollen/tr1',fields:{officieel:{booleanValue:true},teams:{arrayValue:{values:[s('ds3')]}},teamnamen:s('["DS 3"]')}}});
   if(/documents\/aanmeldingen(\?|$)/.test(q.url())&&!baas)return r.fulfill({status:403,headers:h,json:{}});
   if(/documents\/[a-z]+(\?|$)/.test(q.url()))return r.fulfill({headers:h,json:{}});
   return r.fulfill({status:404,headers:h,json:{}});});
  await c.addInitScript(alsTrainer);await c.addInitScript(()=>{localStorage.setItem('vvw.account','1');localStorage.setItem('vvw.teams.toegewezen','["DS 3"]');});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwTeamBeheer,null,{timeout:30000});
  const weg=(wat)=>p.waitForFunction(()=>!/aanmelding wacht/.test(document.getElementById('hm_acties').textContent),null,{timeout:5000}).catch(()=>{throw new Error('Home toont de afgehandelde aanmelding nog '+wat);});
  const staat=()=>p.waitForFunction(()=>/1 aanmelding wacht op jouw akkoord/.test((document.getElementById('hm_acties')||{}).textContent||''),null,{timeout:15000}).catch(()=>{throw new Error('Home toont de open aanmelding niet');});
  await staat();
  // iemand anders gaf akkoord; de trainer opent Teambeheer en de lijst wordt opnieuw opgehaald
  status='ok';await p.evaluate(()=>vvwTeamBeheer('spelers'));
  await p.waitForFunction(()=>/Akkoord/.test((document.querySelector('.sgvol [data-sp] .pill')||{}).textContent||'')&&!document.querySelector('.sgvol [data-sa=ok]'),null,{timeout:10000});
  await weg('na het openen van Teambeheer');
  // trainer die ook beheerder is: Akkoord in Beheer haalt de melding van Home, zonder die lijst zelf te openen
  await p.evaluate(()=>document.querySelector('dialog.sgvol[open]').close());
  baas=true;status='nieuw';await p.evaluate(()=>{localStorage.setItem('sgAdmin','1');vvwBeheer('spelers');});
  await p.waitForSelector('dialog[open] [data-sp] [data-sa=ok]',{timeout:15000});
  await p.waitForFunction(()=>/1 aanmelding wacht op akkoord/.test(document.getElementById('hm_acties').textContent),null,{timeout:10000});
  await p.evaluate(()=>window.vvwTrainerActies&&vvwTrainerActies());await p.waitForFunction(()=>(vvwActies.trainer||[]).length===1,null,{timeout:5000});
  await p.click('dialog[open] [data-sp] [data-sa=ok]');
  await weg('na Akkoord in Beheer');if(status!=='ok')throw new Error('Akkoord in Beheer is niet opgeslagen');
 }finally{await c.close();}
});
