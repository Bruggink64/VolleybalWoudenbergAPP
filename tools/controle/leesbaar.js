// Leesbaar en vindbaar (totaallijst ronde 3): knoppen minstens 44 px hoog op de telefoon, hele zinnen minstens 14 px,
// en elk onderdeel van Meer > Alles in de app opent het scherm dat erbij hoort.
// De andere onderdelen van Mijn vragen een account; die zijn hier niet te openen.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('grote letters en knoppen, Alles in de app opent',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);await c.addInitScript(()=>{localStorage.setItem('vvw.teams.toegewezen','["MB 1"]');localStorage.setItem('vvw.mijnteam','[{"team":"MB 1"}]');});
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.vvwAlles&&window.vvwTrain2&&window.vvwMijnNaar,null,{timeout:30000});
  for(const v of ['home','mijn','meer','rot','def','sen']){
   await p.evaluate(x=>setView(x),v);await p.waitForFunction(x=>{const e=document.getElementById('v_'+x);return e&&e.style.display!=='none'&&e.innerText.length>60;},v);
   const L=await p.evaluate(x=>{const uit=[],z=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&!e.closest('svg,[aria-hidden=true]');},r=document.getElementById('v_'+x);
    r.querySelectorAll('button,select,summary').forEach(e=>{if(z(e)&&!e.matches('.nl-sw,.linkbtn,.mj-lnk')&&e.getBoundingClientRect().height<43.5)uit.push('knop '+Math.round(e.getBoundingClientRect().height)+'px: '+(e.innerText||e.getAttribute('aria-label')||e.className).slice(0,40));});
    r.querySelectorAll('p,small,li,span').forEach(e=>{const t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(t.length>40&&z(e)&&parseFloat(getComputedStyle(e).fontSize)<14)uit.push('tekst '+getComputedStyle(e).fontSize+': '+t.slice(0,50));});
    return uit;},v);
   if(L.length)throw new Error(v+': '+L.slice(0,5).join(' | '));
  }
  const lijst=()=>p.evaluate(()=>{setView('meer');document.querySelector('#v_meer [data-a=allesapp]').click();});await lijst();await p.waitForSelector('#t2Dlg [data-al]',{state:'attached'});
  const D=(await p.$$eval('#t2Dlg [data-al]',l=>l.map(x=>x.dataset.al))).filter(d=>!d.startsWith('a:')&&(!d.startsWith('mijn:')||d.startsWith('mijn:over')));if(D.length<10)throw new Error('te weinig onderdelen: '+D);
  for(const d of D){await lijst();await p.evaluate(x=>document.querySelector('#t2Dlg [data-al="'+x+'"]').click(),d);
   const [v,t]=d.split(':');await p.waitForFunction(([v,t])=>{const e=document.getElementById('v_'+v);if(!e||e.style.display==='none')return false;if(!t)return true;
    const k=document.querySelector('#v_mijn .mj-sub [aria-pressed=true],#v_mijn .mj-tabs [aria-selected=true]');return !!k&&k.dataset.tab===t;},[v,t],{timeout:8000}).catch(()=>{throw new Error(d+' opent niet');});}
 }finally{await c.close();}
});
