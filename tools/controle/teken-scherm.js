// Een scherm bijwerken (teken-scherm.js): cursor, tekst, plek en opengeklapte blokken blijven staan als er nieuwe gegevens zijn.
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('scherm bijwerken houdt cursor, tekst en plek vast',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar&&window.VVW&&VVW.zet&&window.meerView,null,{timeout:30000});
  const fout=await p.evaluate(()=>{
   const F=[],moet=(goed,wat)=>{if(!goed)F.push(wat);},v=document.createElement('div');document.body.appendChild(v);const q=s=>v.querySelector(s);
   const html=(n,x)=>'<h2>Titel '+n+'</h2><input name="zoek" value=""><details><summary>Meer</summary><p>uitleg</p></details><div class="lijst" style="height:60px;overflow:auto"><ul>'+x.map(i=>'<li data-k="'+i+'"><button data-a="b'+i+'">Rij '+i+(n>1?' nieuw':'')+'</button></li>').join('')+'</ul></div>'+(n>2?'<p class="extra">erbij</p>':'')+'<button data-a="zet" aria-pressed="false">Aan</button>';
   v.innerHTML='<i>oud</i>';VVW.zet(v,html(1,[1,2,3,4,5,6,7,8]));moet(!q('i'),'eerste keer vervangt alles');
   const veld=q('input'),rij5=q('[data-k="5"]'),knop=q('[data-a="zet"]');veld.focus();veld.value='half inge';veld.setSelectionRange(2,2);q('details').open=true;q('.lijst').scrollTop=70;rij5.classList.add('van-ander');
   const los=document.createElement('span');los.id='los';q('h2').after(los);knop.setAttribute('aria-pressed','true');knop.disabled=true;
   VVW.zet(v,html(3,[8,5,2,9]));
   moet(q('input')===veld&&document.activeElement===veld&&veld.value==='half inge'&&veld.selectionStart===2,'cursor en tekst');
   moet(q('details').open,'opengeklapt blok');moet(q('h2').textContent==='Titel 3'&&!!q('.extra'),'nieuwe tekst');
   moet(q('[data-k="5"]')===rij5&&rij5.textContent==='Rij 5 nieuw'&&rij5.classList.contains('van-ander'),'rij verhuist en houdt klasse van ander script');
   moet([...v.querySelectorAll('li')].map(x=>x.dataset.k).join()==='8,5,2,9','volgorde');moet(!!q('#los'),'extra van een ander script');
   moet(!knop.disabled&&knop.getAttribute('aria-pressed')==='false','knop terug naar de echte stand');
   // de knop met de cursor verhuist: cursor blijft
   const k2=q('[data-a="b2"]');k2.focus();VVW.zet(v,html(3,[2,9,8,5]));moet(document.activeElement===k2&&[...v.querySelectorAll('li')].map(x=>x.dataset.k).join()==='2,9,8,5','cursor bij verhuizen');
   k2.focus();VVW.zet(v,html(3,[9,8,5,2]));moet(document.activeElement===k2&&[...v.querySelectorAll('li')].map(x=>x.dataset.k).join()==='9,8,5,2','cursor bij verhuizen naar achteren');
   // willekeurig: altijd precies wat de html zegt
   const w=document.createElement('div'),T=document.createElement('template');let s=7;const r=n=>(s=(s*1103515245+12345)%2147483648)%n;
   const boom=d=>{let h='';for(let i=r(4);i>=0;i--){const k=r(6);h+=k<2?'tekst'+r(3):k===2&&d<3?'<div class="c'+r(3)+'"'+(r(2)?' title="t'+r(3)+'"':'')+'>'+boom(d+1)+'</div>':k===3?'<b>'+r(9)+'</b>':k===4?'<svg viewBox="0 0 9 9"><path d="M'+r(9)+' 0"></path></svg>':'<!--x--><em data-a="'+r(3)+'">y</em>';}return h;};
   for(let i=0;i<300;i++){const h=boom(0);VVW.zet(w,h);T.innerHTML=h;const e=document.createElement('div');e.append(T.content);if(w.innerHTML!==e.innerHTML){F.push('ronde '+i+': '+w.innerHTML.slice(0,150)+' <> '+e.innerHTML.slice(0,150));break;}}
   v.remove();return F;});
  if(fout.length)throw new Error(fout.join(' | '));
  // op een echt scherm: Meer tekent opnieuw terwijl de cursor op een knop staat
  await p.evaluate(()=>setView('meer'));await p.focus('#v_meer [data-a="tour"]');
  if(!await p.evaluate(()=>{const e=document.activeElement,y=scrollY;window.dispatchEvent(new Event('vvwversie'));return new Promise(k=>setTimeout(()=>k(document.activeElement===e&&e.isConnected&&scrollY===y),400));}))throw new Error('Meer verliest de cursor of de plek');
 }finally{await c.close();}
});
