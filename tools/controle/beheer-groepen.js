// Beheer met een nagebootste inlog en opslag: vier groepen op de telefoon, bij Aanmeldingen alleen wie wacht,
// zoekveld bij Mensen in beeld, en 'beheerder' wordt herkend zonder Beheer eerst te openen.
const s=v=>({stringValue:v}),nu='2026-12-01T10:00:00Z',D=(col,id,f)=>({name:'projects/x/databases/(default)/documents/'+col+'/'+id,fields:Object.assign({tijd:{timestampValue:nu}},f)});
const DOCS={aanmeldingen:[D('aanmeldingen','u1',{naam:s('Lars Test'),email:s('lars@test.nl')}),D('aanmeldingen','u2',{naam:s('Noor Test'),email:s('noor@test.nl')})],
 teamspeler:[D('teamspeler','ds3_u1',{team:s('ds3'),teamnaam:s('DS 3'),naam:s('Lars'),uid:s('u1'),status:s('nieuw')}),D('teamspeler','ds3_u2',{team:s('ds3'),teamnaam:s('DS 3'),naam:s('Noor'),uid:s('u2'),status:s('ok')})]};
const APP='export const initializeApp=()=>({})',AUTH=`const u={uid:'baas',email:'baas@test.nl',displayName:'Baas',emailVerified:true,metadata:{},getIdToken:async()=>'x',reload:async()=>{}},a={currentUser:u};
export const getAuth=()=>a,onAuthStateChanged=(x,f)=>{setTimeout(()=>f(a.currentUser),0);return()=>{};},signOut=async()=>{a.currentUser=null;},useDeviceLanguage=()=>{};export class GoogleAuthProvider{}`;
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('Beheer: vier groepen, alleen wie wacht',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  await c.route(blok,r=>r.abort());
  await c.route(/firebasejs\/.*firebase-(app|auth)\.js/,r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:/-app\.js/.test(r.request().url())?APP:AUTH}));
  await c.route(/firestore\.googleapis\.com/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},q=r.request(),m=/documents\/([a-z]+)(\/[^?]+)?/.exec(q.url());
   if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:h});
   if(q.url().includes(':runQuery'))return r.fulfill({headers:h,json:[]});
   if(m&&m[2]&&q.method()==='GET')return r.fulfill({status:404,headers:h,json:{}});
   return r.fulfill({headers:h,json:{documents:(m&&DOCS[m[1]])||[]}});});
  await c.addInitScript(alsTrainer);await c.addInitScript(()=>{localStorage.setItem('vvw.account','1');localStorage.removeItem('sgAdmin');});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwBeheer,null,{timeout:30000});
  await p.waitForFunction(()=>localStorage.getItem('sgAdmin')==='1'&&((window.vvwActies||{}).beheer||[]).some(x=>x.ga==='spelers'),null,{timeout:15000}).catch(()=>{throw new Error('Wacht op jou vult niet zonder Beheer te openen');});
  if(await p.evaluate(()=>vvwActies.beheer.some(x=>x.ga==='kopie')))throw new Error('herinnering aan de back-up staat weer bij Wacht op jou');
  await p.evaluate(()=>vvwBeheer());await p.waitForSelector('.bhg4');
  const G=await p.$$eval('.bhg4 button',l=>l.filter(x=>x.offsetParent).map(x=>x.querySelector('span').textContent));if(G.join()!=='Overzicht,Mensen,Ideeën,Systeem')throw new Error('groepen: '+G);
  await p.click('.bhg4 [data-gr=mensen]');
  const y=await p.$eval('[data-trz]',e=>e.getBoundingClientRect().bottom);if(y>520)throw new Error('zoekveld bij Mensen staat te laag: '+Math.round(y)+' px');
  await p.click('.bhsub.nu [data-f=spelers]');
  const L=await p.$$eval('.bhmain [data-sp]',l=>l.filter(x=>x.checkVisibility()&&!x.closest('details:not([open])')).map(x=>x.dataset.sp));if(L.join()!=='ds3_u1')throw new Error('Aanmeldingen toont: '+L);
  await p.click('[data-smt]');await p.waitForSelector('details.sgtr[open] [data-ta]');
  if(await p.evaluate(()=>document.querySelector('.sgvol').scrollWidth>innerWidth+1))throw new Error('schuift zijwaarts');
 }finally{await c.close();}
});
