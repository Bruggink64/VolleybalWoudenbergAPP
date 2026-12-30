// duel.js – "Jij bent aan zet" (december 2026): een Net-duik-duel tegen één teamgenoot, om de beurt, wie het eerst drie potjes wint.
// Per beurt één poging. Wie 48 uur niet speelt, krijgt een 0. Uitdagen kan iedereen uit je team die al eens Net-duik speelde (spelscores).
// Alleen de twee spelers zien hun duel. Online: duel/<team>_<uid uitdager> (duelstand.js en tools/firestore.rules). Niet voor ouders en mini's.
// Het spel zelf zit in spel.js (vvwSpel.potje); tools/push-beheer.mjs stuurt de melding (keuze duel). mijn.js toont html(team, groot).
(function(){
'use strict';
const esc=s=>VVW.esc(s),F=()=>window.vvwFire||null,SV=()=>window.vvwSpelers||null,DS=()=>window.vvwDuelstand,TZ={timeZone:'Europe/Amsterdam'};
const teamId=t=>{const S=SV();return S&&S.teamId?S.teamId(t):String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30);};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d;}catch(e){return d;}},put=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const ververs=()=>{if(window.mijnVerversen)mijnVerversen();},msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const WACHT='vvw.duelwacht',GZ='vvw.duelgezien'; // score die nog bewaard moet worden (geen internet), en duels waarvan ik de uitslag zag
const v=f=>f?(f.stringValue!=null?f.stringValue:f.integerValue!=null?+f.integerValue:f.timestampValue||''):'';
const van=d=>{const f=d.fields||{};return {id:d.name.split('/').pop(),team:v(f.team),a:v(f.a),b:v(f.b),an:v(f.an),bn:v(f.bn),s:((f.s&&f.s.arrayValue&&f.s.arrayValue.values)||[]).map(v),pa:+v(f.pa)||0,pb:+v(f.pb)||0,t:Date.parse(v(f.tijd))||0};};
const T={};let kies='',hint='',bezig=false;
async function laad(team){
 const id=teamId(team),f=F(),o=T[id]=T[id]||{};if(o.bezig||!f||!f.vraag)return;o.bezig=1;
 try{const u=await f.user();if(!u)return;
  const [ik,mij]=await Promise.all([f.lees('duel',id+'_'+u.uid),f.vraag('duel','b',u.uid,30)]);
  o.l=(ik&&ik.fields?[van(ik)]:[]).concat(mij.map(van)).filter(d=>d.team===id&&d.s.length);o.uid=u.uid;o.fout='';
 }catch(e){o.fout=e&&e.status===403?'regels':'net';}
 finally{o.bezig=0;o.t=Date.now();ververs();}
 const w=get(WACHT,null);if(w&&w.team===team&&!o.fout&&!bezig)naSpel(team,w.doc,w.score,w.dur,w.n,w.tegen);
}
// alle duels van dit team, met wie ik ben en hoe het staat; dringendste eerst
function lijst(team){
 const S=SV();if(!team||!DS()||!S||!F()||!window.vvwSpel||!vvwSpel.potje||/^(l|n|cmv)\d/.test(teamId(team)))return null;const id=teamId(team);let o=T[id];
 if(!o||(!o.bezig&&Date.now()-o.t>60e3))laad(team);o=T[id];if(!o||o.fout||!o.l)return null;
 const gz=get(GZ,{});
 const L=o.l.map(d=>{const x=DS().stand(d,Date.now()),ik=d.a===o.uid?'a':'b',hij=ik==='a'?'b':'a';
  return {d,x,ik,hij,naam:d[hij+'n'],mij:d['p'+ik],zij:d['p'+hij],zet:x.zet===ik,uitslag:x.klaar&&gz[d.id]!==d.t};})
  .filter(q=>(q.x.klaar?q.uitslag||q.ik==='a'&&Date.now()-q.d.t<7*864e5:true)&&!(q.x.verlopen&&q.ik==='b'));
 const p=q=>q.zet&&!q.x.telaat?4:q.uitslag?3.6:!q.x.klaar&&q.x.telaat&&!q.zet&&!q.x.verlopen?3.2:.4;
 L.forEach(q=>{q.p=p(q);});L.sort((a,b)=>b.p-a.p||b.d.t-a.d.t);return {id,uid:o.uid,L};
}
const prio=team=>{const q=lijst(team);return !q?0:q.L.length?q.L[0].p:.3;};
// wie kan ik uitdagen? spelers van het team met een score, met wie ik nog geen lopend duel heb
function tegenstanders(team,q){const R=vvwSpel.spelers(team);return R.filter(a=>a.uid&&a.uid!==q.uid&&a.rol!=='trainer'&&a.rol!=='ouder'&&!q.L.some(y=>!y.x.klaar&&!y.x.verlopen&&(y.d.a===a.uid||y.d.b===a.uid)));}
const wanneer=t=>{const k=x=>new Date(x).toLocaleDateString('sv-SE',TZ),u=new Date(t).toLocaleTimeString('nl-NL',{...TZ,hour:'2-digit',minute:'2-digit'});return (k(t)===k(Date.now())?'vandaag':k(t)===k(Date.now()+864e5)?'morgen':new Date(t).toLocaleDateString('nl-NL',{...TZ,weekday:'long'}))+' om '+u;};
const st=q=>q.mij===q.zij?'Het staat '+q.mij+'-'+q.zij+'.':q.mij>q.zij?'Jij staat met '+q.mij+'-'+q.zij+' voor.':esc(q.naam)+' staat met '+q.zij+'-'+q.mij+' voor.';
const knop=(a,t,q,kl)=>'<button type="button" class="'+(kl||'kn-k')+'" data-du="'+a+'"'+(q?' data-id="'+esc(q.d.id)+'"':'')+(bezig?' disabled':'')+'>'+t+'</button>';
function vorigPotje(q){ // wat er in het laatste afgemaakte potje gebeurde
 const s=q.d.s,n=s.length-(s.length%2);if(!n)return '';const i=n-2,a=DS().wie(i),mij=a===q.ik?s[i]:s[i+1],zij=a===q.ik?s[i+1]:s[i];
 return 'Vorige potje: jij '+mij+', '+esc(q.naam)+' '+zij+'. ';
}
function duelHtml(q){
 const x=q.x;let kop='',tekst='',kn='';
 const bord=(l,r)=>'<div class="du-b"><div><b>'+l+'</b>Jij</div><em>tegen</em><div><b>'+r+'</b>'+esc(q.naam)+'</div></div>';
 if(x.klaar){const w=x.wint===q.ik;
  return '<h3>'+(w?'Je hebt gewonnen van '+esc(q.naam):esc(q.naam)+' wint het duel')+'</h3>'+bord(q.mij,q.zij)+'<p class="kn-u">'+vorigPotje(q)+(w?'Laat het je team weten.':'Tijd voor revanche.')+'</p>'+knop('rev','Revanche',q)+(w?knop('deel','Deel in de groepsapp',q,'kn-m'):'')+(q.uitslag?knop('zag','Sluiten',q,'kn-m'):'');}
 if(x.verlopen)return '<h3>'+esc(q.naam)+' ging er niet op in</h3><p class="kn-u">Daag iemand anders uit, of probeer het nog eens.</p>'+knop('rev','Daag '+esc(q.naam)+' opnieuw uit',q);
 if(q.zet&&!x.telaat){
  if(x.beat!=null){kop=x.n===1?esc(q.naam)+' daagt je uit':'Jij bent aan zet';tekst=(x.n===1?'Wie het eerst drie potjes wint, heeft het duel. ':vorigPotje(q)+st(q)+' ')+'Je hebt één poging, tot '+wanneer(x.tot)+'.';
   return '<h3>'+kop+'</h3>'+bord('?',x.beat)+'<p class="kn-u">'+tekst+'</p>'+knop('speel','Speel je potje',q)+(x.n===1?knop('nee','Nee, dank je',q,'kn-m'):'');}
  return '<h3>Jij begint het volgende potje</h3>'+bord(q.mij,q.zij)+'<p class="kn-u">'+vorigPotje(q)+'Zet een score neer die '+esc(q.naam)+' moet verslaan, tot '+wanneer(x.tot)+'.</p>'+knop('speel','Speel je potje',q);
 }
 if(x.telaat&&q.zet)return '<h3>Je was te laat</h3>'+bord(q.mij,q.zij)+'<p class="kn-u">'+esc(q.naam)+' mag nu een 0 voor je opschrijven. Zolang dat niet gebeurt, kun je nog spelen.</p>'+knop('speel','Speel je potje',q);
 if(x.telaat)return '<h3>'+esc(q.naam)+' speelde niet op tijd</h3>'+bord(q.mij,q.zij)+'<p class="kn-u">'+esc(q.naam)+' krijgt een 0 voor deze beurt. Speel door.</p>'+knop('nul','Schrijf de 0 op',q);
 return '<h3>'+esc(q.naam)+' is aan zet</h3>'+bord(q.mij,q.zij)+'<p class="kn-u">'+(x.beat!=null?'Jij haalde '+x.beat+'. ':'')+esc(q.naam)+' heeft tot '+wanneer(x.tot)+'.</p>';
}
function meldKnop(){const p=window.vvwPush;let k='';try{k=p?p.kan():'';}catch(e){}return k!=='ok'||p.soortAan('duel')?'':'<button type="button" class="kn-m" data-du="meld">Stuur me een bericht als ik aan zet ben</button>';}
function html(team,groot){
 const q=lijst(team);if(!q)return '';const [e,...rest]=q.L,vrij=q.L.every(y=>y.ik!=='a'||y.x.klaar||y.x.verlopen);
 const O=vrij?tegenstanders(team,q):[];if(!e&&!O.length)return '';
 let h='<section class="kn du'+(groot?'':' kn-stil')+'" data-dt="'+esc(team)+'" aria-label="Net-duik-duel"><p class="kn-op">Net-duik-duel</p>';
 if(e)h+=duelHtml(e)+(groot||e.p>=3?meldKnop():'');
 else h+='<h3>Daag een teamgenoot uit</h3><p class="kn-u">Speel om de beurt één potje. Wie het eerst drie potjes wint, heeft het duel.</p>';
 if(rest.length)h+='<ul class="du-l">'+rest.map(y=>'<li><span>'+esc(y.naam)+' <small>'+(y.x.klaar?(y.x.wint===y.ik?'jij won ':'jij verloor ')+y.mij+'-'+y.zij:y.zet&&!y.x.telaat?'jij bent aan zet, '+y.mij+'-'+y.zij:y.mij+'-'+y.zij)+'</small></span>'+(y.zet?knop('speel','Speel',y,'du-s'):'')+'</li>').join('')+'</ul>';
 if(O.length)h+=kies===team?'<div class="kn-kies" role="group" aria-label="Kies een tegenstander">'+O.slice(0,16).map(a=>'<button type="button" data-du="daag" data-uid="'+esc(a.uid)+'" data-n="'+esc(a.naam)+'">'+esc(a.naam)+'</button>').join('')+'</div><p class="kn-u">Je speelt meteen het eerste potje. Je hebt één poging.</p>'
  :(!e||!(groot&&e.p>=3))?knop('kies',e?'Daag nog iemand uit':'Kies een tegenstander',null,e?'kn-m':'kn-k'):'';
 if(window.vvwLive)h+=vvwLive.knop();
 return h+(hint?'<p class="kn-u" role="alert">'+esc(hint)+'</p>':'')+'</section>';
}
// ---------- spelen en bewaren ----------
const sv=x=>({stringValue:String(x)}),iv=n=>({integerValue:String(n)}),lv=s=>({arrayValue:{values:s.map(iv)}}),tv=()=>({timestampValue:new Date().toISOString()});
const vind=(team,id)=>{const q=lijst(team);return q&&q.L.find(y=>y.d.id===id);};
async function naSpel(team,doc,score,dur,n,tegen){
 // eerst op het toestel: valt het internet weg, dan telt deze poging nog en is er geen tweede
 put(WACHT,{team,doc,score,dur,n,tegen});bezig=true;hint='';ververs();let klaar=true;
 try{
  const f=F(),id=teamId(team),u=await f.user();if(!u)throw new Error('uit');
  if(tegen){const an=(SV().status(team)||{}).naam||'';
   await f.schrijf('duel',id+'_'+u.uid,{team:sv(id),a:sv(u.uid),b:sv(tegen.uid),an:sv(an),bn:sv(tegen.naam),s:lv([score]),pa:iv(0),pb:iv(0),dur:iv(dur),tijd:tv()});msg(tegen.naam+' is uitgedaagd');
  }else{const g=await f.lees('duel',doc),d=g&&van(g);
   if(d&&d.s.length===n){const x=DS().erbij(d,score);await f.schrijf('duel',doc,{s:lv(x.s),pa:iv(x.pa),pb:iv(x.pb),dur:iv(dur),tijd:tv()},['s','pa','pb','dur','tijd']);}}
  put(WACHT,null);
 }catch(e){if(e&&e.status===403){put(WACHT,null);hint='Deze beurt telde niet meer mee. Kijk hoe het duel er nu voor staat.';}else{klaar=false;hint='Je score staat nog op je toestel. Hij gaat mee zodra je weer internet hebt.';}}
 bezig=false;const o=T[teamId(team)];if(o)o.t=klaar?0:Date.now();ververs(); // niet gelukt: pas over een minuut opnieuw, anders blijft hij het zonder pauze proberen
}
function speel(team,tekst,doc,n,tegen){vvwSpel.potje(team,tekst,(score,dur)=>naSpel(team,doc,score,dur,n,tegen));}
document.addEventListener('click',async e=>{
 const b=e.target.closest&&e.target.closest('[data-du]');if(!b)return;const sec=b.closest('[data-dt]');if(!sec)return;
 const team=sec.dataset.dt,a=b.dataset.du,q=b.dataset.id?vind(team,b.dataset.id):null;hint='';
 if(a==='kies'){kies=kies===team?'':team;ververs();}
 else if(a==='daag'){kies='';speel(team,'Zet een score neer die '+b.dataset.n+' moet verslaan.','',0,{uid:b.dataset.uid,naam:b.dataset.n});}
 else if(a==='meld'){b.disabled=true;const m=((window.vvwMeer&&vvwMeer.meldingen)||[]).find(x=>x&&x.id==='duel');try{await m.zet(true);}catch(x){}ververs();}
 else if(!q)return;
 // er wacht nog een score van deze beurt: die gaat mee, geen tweede poging
 else if(a==='speel'&&(w=>w&&w.doc===q.d.id&&w.n===q.x.n)(get(WACHT,null))){const w=get(WACHT,null);naSpel(team,w.doc,w.score,w.dur,w.n,w.tegen);}
 else if(a==='speel')speel(team,q.x.beat!=null?'Haal meer dan '+q.x.beat+' van '+q.naam+'.':'Zet een score neer die '+q.naam+' moet verslaan.',q.d.id,q.x.n);
 else if(a==='rev'){zag(q);speel(team,'Zet een score neer die '+q.naam+' moet verslaan.','',0,{uid:q.d[q.hij],naam:tegenNaam(team,q)});}
 else if(a==='zag'){zag(q);ververs();}
 else if(a==='nul'){b.disabled=true;await naNul(team,q);}
 else if(a==='nee'){b.disabled=true;try{await F().wis('duel',q.d.id);const o=T[teamId(team)];o.l=o.l.filter(d=>d.id!==q.d.id);}catch(x){hint='Dat lukte niet. Probeer het zo nog eens.';}ververs();}
 else if(a==='deel'&&window.vvwWhatsApp)vvwWhatsApp('Ik won het Net-duik-duel van '+q.naam+' met '+q.mij+'-'+q.zij+'. Wie durft?\nhttps://bruggink64.github.io/VolleybalWoudenbergAPP/#mijn');
});
const zag=q=>{const g=get(GZ,{});g[q.d.id]=q.d.t;put(GZ,g);};
// de regels vragen de naam zoals die op de ranglijst staat
const tegenNaam=(team,q)=>(vvwSpel.spelers(team).find(a=>a.uid===q.d[q.hij])||{naam:q.naam}).naam;
async function naNul(team,q){
 try{const x=DS().erbij(q.d,0);await F().schrijf('duel',q.d.id,{s:lv(x.s),pa:iv(x.pa),pb:iv(x.pb),dur:iv(0),tijd:tv()},['s','pa','pb','dur','tijd']);}
 catch(e){hint=e&&e.status===403?q.naam+' heeft intussen toch gespeeld.':'Dat lukte niet. Controleer je internet en probeer het opnieuw.';}
 T[teamId(team)].t=0;ververs();
}
(function css(){
 const s=document.createElement('style');s.id='duCss';
 s.textContent='.mj .kn h3+.kn-u,.mj .kn button+.kn-u{margin-top:10px}.du-b{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:6px;margin:16px 0 12px;text-align:center;font-weight:600;font-size:15px}.du-b>div{min-width:0;overflow-wrap:anywhere}.du-b b{display:block;font:800 60px/.9 var(--disp);letter-spacing:-.03em;margin-bottom:8px}.du-b em{font:800 18px/1 var(--disp);padding-bottom:34px}'
 +'.kn-stil .du-b b{font-size:40px}.kn-stil .du-b em{font-size:15px;padding-bottom:28px}.kn-stil .du-b{margin:12px 0 8px}.du-l{list-style:none;margin:12px 0 0;padding:0}.du-l li{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;border-top:1px solid;font-weight:650}.kn-stil .du-l li{border-color:var(--line)}.du-l small{display:block;font-weight:500;font-size:14px}'
 +'.mj .kn .du-s{min-height:44px;border:0;border-radius:10px;background:#1d1d1b;color:#ffd100;font:700 15px var(--disp);padding:0 18px}.mj .kn-stil .du-s{background:var(--acc);color:#1d1d1b}'
 +'.dp{border:0;padding:0;margin:0;max-width:none;max-height:none;width:100vw;height:100dvh;background:#06090e}.dp-x{position:absolute;top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));z-index:4;min-width:44px;min-height:44px;border:0;border-radius:10px;background:rgba(6,10,16,.6);color:#fff;font:700 18px system-ui;cursor:pointer}';
 document.head.appendChild(s);
})();
window.vvwDuel={html,prio,lijst};
})();
