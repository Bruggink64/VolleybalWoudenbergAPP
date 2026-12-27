// teamgenoot.js – wat teamgenoten doen, voor de speler op Mijn (december 2026). Zo staat er iets nieuws, ook als de trainer niets invult.
// 1. Wie komt er? Bij de eerstvolgende training of wedstrijd zie je hoeveel spelers komen, en na je eigen antwoord ook hun voornamen.
//    Van een afmelding ziet een teamgenoot niets: dat iemand niet komt en waarom blijft in aanwezig/ (alleen de speler zelf en de trainers).
// 2. Complimenten: na een training waar je was, geef je één teamgenoot die er ook was een vaste zin. Alleen de ontvanger (en jijzelf) kan
//    hem lezen, met jouw naam erbij. Zelf typen kan niet, er zijn geen aantallen per speler en geen ranglijst.
// Online gegevens (tools/firestore.rules, zie daar voor wie wat mag):
//   komt/<team>_<ev>_<uid>        {team, ev, uid, naam, tijd}: bestaat alleen zolang het antwoord "aanwezig" is
//   compliment/<team>_<ev>_<uid>  {team, ev, van (uid), vn (naam gever), naar (uid), z (sleutel van de zin), tijd}
// rooster.js roept zet() aan bij aan- en afmelden en plaatst de blokken (een nieuw compliment staat helemaal bovenaan, mijn.js); tools/push-beheer.mjs stuurt de melding (keuze cmp).
// Staan de nieuwe regels nog niet aan (403), dan laat dit bestand niets zien.
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const F=()=>window.vvwFire||null;
const st=v=>({stringValue:String(v==null?'':v)}),nuTs=()=>({timestampValue:new Date().toISOString()});
const docVan=d=>{const o={id:d.name.split('/').pop()},f=d.fields||{};Object.keys(f).forEach(k=>{o[k]=f[k].stringValue!=null?f[k].stringValue:f[k].timestampValue||'';});return o;};
const ververs=()=>{try{if(window.mijnVerversen)mijnVerversen();}catch(e){}};
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const fout=e=>e&&e.status===403?'regels':'net';
const uidIk=async()=>{try{const u=F()&&await F().user();return u?u.uid:'';}catch(e){return '';}};
const ZINNEN=[['service','Sterke service'],['verdediging','Goede verdediging'],['pass','Mooie pass'],['inzet','Wat een inzet'],['sfeer','Je hield de sfeer erin'],['hulp','Fijn dat je hielp']];
const zin=z=>(ZINNEN.find(x=>x[0]===z)||['','Goed gedaan'])[1];

// ---------- 1. wie komt er ----------
const KOM={},bezig={};
function komt(id,ev){
 const k=id+'_'+ev,x=KOM[k];
 if((!x||Date.now()-x.t>60e3)&&!bezig[k]&&F()&&F().vraagEn){bezig[k]=1;
  F().vraagEn('komt',{team:id,ev},100).then(r=>{KOM[k]={l:r.map(docVan),t:Date.now()};}).catch(e=>{KOM[k]={l:(x&&x.l)||[],t:Date.now(),fout:fout(e)};}).finally(()=>{bezig[k]=0;ververs();});}
 return x||null;
}
// na aan- of afmelden (rooster.js zetAanw), ook als de trainer het voor een speler invult. Lukt dit niet, dan herstelt gelijk() het later.
async function zet(id,ev,uid,naam,komtHij){
 const f=F(),k=id+'_'+ev,doc=k+'_'+uid;if(!f)return;
 try{
  if(komtHij)await f.schrijf('komt',doc,{team:st(id),ev:st(ev),uid:st(uid),naam:st(String(naam).slice(0,60)),tijd:nuTs()});else await f.wis('komt',doc);
  const x=KOM[k];if(x){x.l=x.l.filter(a=>a.uid!==uid);if(komtHij)x.l.push({id:doc,uid,naam,team:id,ev});}ververs();
 }catch(e){}
}
// mijn eigen antwoord en deze lijst horen gelijk te zijn, bijvoorbeeld na een antwoord van voor deze versie
const hersteld={};
function gelijk(id,ev,K,mijn,naam,stand){
 if(!K||K.fout||!mijn||!mijn.uid||mijn.fout)return;const er=K.l.some(a=>a.uid===mijn.uid),k=id+ev+stand;
 if(er===(stand==='ja')||hersteld[k])return;hersteld[k]=1;zet(id,ev,mijn.uid,naam,stand==='ja');
}
const mini=team=>/^(L|N|CMV)\s?\d/i.test(team);
// o = {team, id, ev, soort t|w, stand '' ja nee, mijn (eigen antwoorden, rooster.js aanwIk), naam}
function komtHtml(o){
 const K=komt(o.id,o.ev);gelijk(o.id,o.ev,K,o.mijn,o.naam,o.stand);
 if(!K||(K.fout&&!K.l.length))return '';
 const ik=o.mijn&&o.mijn.uid,A=K.l.filter(a=>a.uid!==ik).sort((a,b)=>String(a.naam).localeCompare(String(b.naam),'nl')),n=A.length+(o.stand==='ja'?1:0);
 if(!n)return '<p class="tg-n0">'+(o.stand==='nee'?'Er heeft zich nog niemand aangemeld.':'Er heeft zich nog niemand aangemeld. Begin jij?')+'</p>';
 const kom=n===1?'speler komt':'spelers komen',zes=o.soort==='t'&&!mini(o.team)&&n>=8?(n>=12?'Genoeg voor 6 tegen 6':'Nog '+(12-n)+' voor 6 tegen 6'):'';
 return '<div class="tg-kom"><p class="tg-tel"><b>'+n+'</b><span>'+kom+(zes?'<small>'+zes+'</small>':'')+'</span></p>'
  +(o.stand?'<ul class="tg-nm" aria-label="Wie komen er">'+(o.stand==='ja'?'<li class="ik">Jij</li>':'')+A.map(a=>'<li>'+esc(a.naam)+'</li>').join('')+'</ul>':'<p class="rs-mut">Geef zelf antwoord, dan zie je wie er komen.</p>')+'</div>';
}
// één regel voor wat daarna komt
function kortTekst(id,ev){const K=komt(id,ev);if(!K||K.fout||!K.l.length)return '';return K.l.length===1?'1 speler komt al':K.l.length+' spelers komen al';}

// ---------- 2. complimenten ----------
const GK='vvw.compliment',gelezen=()=>{try{const a=JSON.parse(localStorage.getItem(GK)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
let KREEG=null,GAF={},kies={},net={};
function kreeg(){
 if((!KREEG||Date.now()-KREEG.t>120e3)&&!bezig.kreeg&&F()&&F().vraag){bezig.kreeg=1;
  uidIk().then(uid=>uid?F().vraag('compliment','naar',uid,200).then(r=>{KREEG={uid,l:r.map(docVan).sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd))),t:Date.now()};}):null)
   .catch(e=>{KREEG={l:(KREEG&&KREEG.l)||[],t:Date.now(),fout:fout(e)};}).finally(()=>{bezig.kreeg=0;ververs();});}
 return KREEG;
}
function gaf(id,ev){
 const k=id+'_'+ev,x=GAF[k];
 if((!x||(x.fout&&Date.now()-x.t>60e3))&&!bezig['g'+k]&&F()){bezig['g'+k]=1;
  uidIk().then(uid=>uid?F().lees('compliment',k+'_'+uid):null).then(d=>{GAF[k]={c:d&&d.fields?docVan(d):null,t:Date.now()};})
   .catch(e=>{GAF[k]=e&&e.status===404?{c:null,t:Date.now()}:{c:null,t:Date.now(),fout:fout(e)};}).finally(()=>{bezig['g'+k]=0;ververs();});}
 return x||null;
}
const dag=ev=>{const m=/^[tw](\d{4})(\d\d)(\d\d)/.exec(ev);return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}):'';};
const seizoen=()=>{const d=new Date();return new Date(d.getMonth()>=7?d.getFullYear():d.getFullYear()-1,7,1).toISOString();};
const mijnL=id=>{const K=kreeg();return K?K.l.filter(c=>c.team===id&&c.tijd>=seizoen()):[];};
const isNieuw=c=>!gelezen().includes(c.id);
const citaat=c=>'<p class="tg-wie">Van '+esc(c.vn)+', na de training van '+esc(dag(c.ev))+'</p><p class="tg-zin">'+esc(zin(c.z))+'</p>';
// bovenaan Mijn: ongelezen, of net geopend
function nieuwHtml(team){
 const id=teamId(team),L=mijnL(id).filter(c=>isNieuw(c)||net[c.id]),dicht=L.filter(isNieuw).length;if(!L.length)return '';
 return '<div class="rs"><section class="rs-k tg-nw" aria-label="Compliment" aria-live="polite">'+L.filter(c=>net[c.id]).map(citaat).join('')
  +(dicht?'<h3>'+(dicht===1?'Je kreeg een compliment':'Je kreeg '+dicht+' complimenten')+'</h3><button type="button" data-tg="open" data-id="'+id+'">Bekijk van wie</button>':'')+'</section></div>';
}
// onderaan: eerder gekregen, met de mogelijkheid om er een weg te halen
function eerderHtml(id){
 const L=mijnL(id).filter(c=>!isNieuw(c)&&!net[c.id]).slice(0,30);if(!L.length)return '';
 return '<details class="rs-k tg-oud"'+(kies.oud?' open':'')+'><summary>Jouw complimenten dit seizoen</summary><ul>'+L.map(c=>'<li><span><b>'+esc(zin(c.z))+'</b><small>'+esc(c.vn)+', '+esc(dag(c.ev))+'</small></span><button type="button" class="rs-kl" data-tg="weg" data-id="'+esc(c.id)+'" aria-label="Weghalen: '+esc(zin(c.z))+' van '+esc(c.vn)+'">'+(kies.weg===c.id?'Zeker?':'Weghalen')+'</button></li>').join('')+'</ul></details>';
}
// geven: g = de laatste training {ev} van de afgelopen 48 uur (rooster.js geweest), alleen als je er zelf was
function geefHtml(id,g,mijn){
 if(!g||!mijn||!mijn.uid||!mijn.l.some(a=>a.team===id&&a.ev===g.ev&&a.st==='ja'))return '';
 const K=komt(id,g.ev),G=gaf(id,g.ev);gelijk(id,g.ev,K,mijn,(mijn.l.find(a=>a.team===id&&a.ev===g.ev)||{}).naam,'ja');if(!K||K.fout||!G||G.fout)return '';
 if(G.c){const n=(K.l.find(a=>a.uid===G.c.naar)||{}).naam||'Je teamgenoot';return '<section class="rs-k tg-geef"><h3>'+esc(n)+' kreeg jouw compliment</h3><p class="rs-mut">'+esc(zin(G.c.z))+'. Alleen '+esc(n)+' ziet het, met jouw naam erbij.</p></section>';}
 // een speler zonder app (x-<naam>, door de trainer aangevinkt) kan niets ontvangen
 const L=K.l.filter(a=>a.uid!==mijn.uid&&!/^x-/.test(a.uid)).sort((a,b)=>String(a.naam).localeCompare(String(b.naam),'nl'));if(!L.length)return '';
 const S=kies[id+g.ev]=kies[id+g.ev]||{},w=L.find(a=>a.uid===S.uid),chip=(t,v,n,aan)=>'<button type="button" class="tg-chip" data-tg="'+t+'" data-k="'+esc(id+g.ev)+'" data-v="'+esc(v)+'" aria-pressed="'+aan+'">'+esc(n)+'</button>';
 return '<section class="rs-k tg-geef"><h3>Wie viel jou op?</h3><p class="rs-mut">Geef een teamgenoot een compliment voor de training van '+esc(dag(g.ev))+'.</p><div class="tg-chips" role="group" aria-label="Kies een teamgenoot">'+L.map(a=>chip('wie',a.uid,a.naam,S.uid===a.uid)).join('')+'</div>'
  +(w?'<div class="tg-chips tg-z" role="group" aria-label="Kies een compliment">'+ZINNEN.map(z=>chip('zin',z[0],z[1],S.z===z[0])).join('')+'</div>':'')
  +(w&&S.z?'<button type="button" class="tg-stuur" data-tg="geef" data-k="'+esc(id+g.ev)+'" data-id="'+esc(id)+'" data-ev="'+esc(g.ev)+'"'+(S.bezig?' disabled':'')+'>Geef aan '+esc(w.naam)+'</button><p class="rs-mut">'+esc(w.naam)+' ziet jouw naam erbij. Verder ziet niemand het.</p>':'')+'</section>';
}
async function geef(id,ev,k){
 const S=kies[k],f=F();if(!S||!S.uid||!S.z||S.bezig||!f)return;S.bezig=1;ververs();
 try{const uid=await uidIk(),K=KOM[id+'_'+ev],ik=K&&K.l.find(a=>a.uid===uid);if(!uid||!ik)throw new Error('niet gevonden');
  const c={team:id,ev,van:uid,vn:((window.vvwSpelers&&vvwSpelers.status(id).naam)||ik.naam),naar:S.uid,z:S.z},v={tijd:nuTs()};Object.keys(c).forEach(x=>{v[x]=st(c[x]);});
  await f.schrijf('compliment',id+'_'+ev+'_'+uid,v);GAF[id+'_'+ev]={c,t:Date.now()};delete kies[k];melding('Compliment gegeven');}
 catch(e){S.bezig=0;melding(e&&e.status===403?'Dit kan niet meer. Een compliment geven kan tot twee dagen na de training.':'Dat lukte niet, probeer het opnieuw');}
 ververs();
}
async function weg(cid){
 if(kies.weg!==cid){kies.weg=cid;ververs();return;}kies.weg='';
 try{await F().wis('compliment',cid);if(KREEG)KREEG.l=KREEG.l.filter(c=>c.id!==cid);melding('Weggehaald');}catch(e){melding('Dat lukte niet, probeer het opnieuw');}ververs();
}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-tg]');if(!b||b.disabled)return;const d=b.dataset,S=d.k&&(kies[d.k]=kies[d.k]||{});
 if(d.tg==='open'){const N=mijnL(d.id).filter(isNieuw);N.forEach(c=>{net[c.id]=1;});try{localStorage.setItem(GK,JSON.stringify(gelezen().concat(N.map(c=>c.id)).slice(-300)));}catch(x){}ververs();}
 else if(d.tg==='wie'){S.uid=S.uid===d.v?'':d.v;ververs();}
 else if(d.tg==='zin'){S.z=d.v;ververs();}
 else if(d.tg==='geef')geef(d.id,d.ev,d.k);
 else if(d.tg==='weg')weg(d.id);
});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('tg-oud'))kies.oud=e.target.open;},true);
(function css(){
 const s=document.createElement('style');s.id='tgCss';
 s.textContent='.tg-kom{margin-top:12px}.rs .tg-tel{display:flex;align-items:center;gap:10px;margin:0}.tg-tel b{font:800 52px/.9 var(--disp)}.tg-tel span{font-weight:700;font-size:16px;line-height:1.3}.tg-tel small{display:block;font-weight:500;font-size:14px;color:var(--mut)}'
 +'.rs .tg-n0{margin:12px 0 0;font-size:15px}.tg-nm{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.tg-nm li{background:var(--chip);border-radius:8px;padding:6px 11px;font-weight:600;font-size:14.5px;overflow-wrap:anywhere}.tg-nm .ik{background:var(--acc);color:#1d1d1b}'
 +'.rs .tg-nw{background:#ffd100;border-color:#ffd100;color:#1d1d1b}.tg-nw h3,.tg-nw p{color:#1d1d1b}.tg-nw .tg-wie{margin:0;font-size:15px;font-weight:600}.tg-nw .tg-zin{margin:2px 0 6px;font:800 30px/1.05 var(--disp);overflow-wrap:anywhere}'
 +'.tg-nw button,.tg-stuur{width:100%;min-height:48px;margin-top:12px;border:0;border-radius:10px;background:#1d1d1b;color:#ffd100;font:700 15px var(--disp);cursor:pointer}.tg-stuur{background:var(--acc);color:#1d1d1b}.tg-stuur[disabled]{opacity:.5}'
 +'.tg-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.tg-z{padding-top:12px;border-top:1px solid var(--line)}.tg-chip{min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--chip);color:var(--ink);padding:8px 14px;font:600 15px inherit;font-family:inherit;cursor:pointer;max-width:100%;overflow-wrap:anywhere}.tg-chip[aria-pressed=true]{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}'
 +'.tg-oud summary{cursor:pointer;font-weight:650;min-height:28px}.tg-oud ul{list-style:none;margin:8px 0 0;padding:0}.tg-oud li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line)}.tg-oud li small{display:block;color:var(--mut);font-size:14px}.tg-oud .rs-kl{min-height:44px;flex:none}'
 +'.tg-daarna{margin:12px 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:15px}.tg-daarna small{display:block;color:var(--mut);font-size:14px}';
 document.head.appendChild(s);
})();
window.vvwTeamgenoot={zet,komtHtml,kortTekst,nieuwHtml,eerderHtml,geefHtml,ZINNEN};
})();
