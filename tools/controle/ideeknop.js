// Knop Idee? (ideeknop.js): op elk scherm in beeld en aan te tikken (telefoon: in de kop, pc: in de zijbalk), en het formulier verstuurt met het juiste scherm.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('knop Idee? op elk scherm',async()=>{
 for(const o of [{viewport:{width:390,height:844},isMobile:true,hasTouch:true},{viewport:{width:1366,height:640}},{viewport:{width:1700,height:520}}]){
  const c=await b.newContext(o),w=o.viewport.width+' x '+o.viewport.height+' px: ';
  try{
   await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
   const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&document.getElementById('ideeKnop')&&!document.getElementById('intro'),null,{timeout:30000});
   // Training maken (Jeugd & Senioren) opent soms pas na het laden: daarom vensters telkens sluiten tijdens het wachten
   for(const v of ['home','mijn','gen','sen','rot','meer']){
    await p.evaluate(x=>{setView(x);},v);await p.waitForFunction(x=>document.getElementById('v_'+x).style.display!=='none',v);
    for(const onder of w.startsWith('390')?[false]:[false,true]){ // telefoon: de knop staat in de kop, dus bovenaan
     await p.evaluate(x=>{scrollTo(0,x?document.body.scrollHeight:0);},onder);
     await p.waitForFunction(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const r=document.getElementById('ideeKnop').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.height>=44&&r.width>=44&&r.bottom<=innerHeight&&r.right<=innerWidth&&!!e&&!!e.closest('#ideeKnop');},null,{timeout:8000})
      .catch(()=>{throw new Error(w+'niet te tikken op '+v+(onder?' onderaan':''));});
    }
   }
   await p.evaluate(()=>{setView('mijn');window.vvwAnoniem.stuur=async(s,d)=>{window.__sug=d[0].fields;};});await p.waitForFunction(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());return true;});
   await p.click('#ideeKnop');await p.click('[data-zelf]');await p.fill('#sg_t','test');await p.click('.sgd [type=submit]');await p.waitForFunction(()=>window.__sug,null,{timeout:8000});
   const f=await p.evaluate(()=>[__sug.oefening.stringValue,__sug.soort.stringValue].join('|'));if(f!=='App: Mijn team|Idee voor de app')throw new Error(w+'verstuurt '+f);
  }finally{await c.close();}
 }
});
