// dagvraag.js – "Wie van ons?" op Mijn (december 2026): elke dag om 16:00 één vraag over je teamgenoten, stemmen met één tik, en de
// volgende dag om 16:00 staat er wie het werd. Vragen, rondes en tellen staan in dagvragen.js.
// Een stem is geheim: ook de trainer en de beheerder zien hem niet, en na het tellen worden alle stemmen gewist. De app laat alleen zien wie
// het werd en hoeveel spelers stemden, nooit wie er geen stemmen kreeg. Zelf een vraag typen kan niet.
// Online (tools/firestore.rules): wvo/<team>_<d>_<uid> {team, d, q, uid, s, tijd}, wvouitslag/<team>_<d> {team, d, q, s, n, tijd} (alleen door
// tools/push-beheer.mjs), wvoteam/<team> {aan, tijd} (trainer). mijn.js toont html(team, groot) en trainerHtml(team).
(function(){
'use strict';
const esc=s=>VVW.esc(s),D=()=>window.vvwDagvragen,F=()=>window.vvwFire||null,SV=()=>window.vvwSpelers||null;
const teamId=t=>{const S=SV();return S&&S.teamId?S.teamId(t):String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30);};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d;}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const ververs=()=>{if(window.mijnVerversen)mijnVerversen();},msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const SK='vvw.wvo'; // {<team>: {d, s}} = mijn laatste stem, {<team>_z: d} = laatste uitslag die ik zag
const veld=f=>f?(f.stringValue!=null?f.stringValue:f.integerValue!=null?+f.integerValue:f.booleanValue!=null?f.booleanValue:''):'';
const T={};let hint={},stuurt='';
async function laad(team){
 const id=teamId(team),f=F(),d=D().ronde(Date.now()),o=T[id]=T[id]||{};if(o.bezig||!f||!f.lees)return;o.bezig=1;
 try{
  const u=await f.user();if(!u)return;
  const [inst,uits,namen]=await Promise.all([f.lees('wvoteam',id),f.lees('wvouitslag',id+'_'+D().erbij(d,-1)),o.namen?o.namen:SV().laadNamen(team)]);
  o.aan=inst&&inst.fields?veld(inst.fields.aan):null;o.namen=namen;
  o.uit=uits&&uits.fields?{q:veld(uits.fields.q),s:veld(uits.fields.s),n:veld(uits.fields.n)}:null;
  const m=get(SK,{})[id];if(!m||m.d!==d){const s=await f.lees('wvo',id+'_'+d+'_'+u.uid);if(s&&s.fields)bewaar(id,{d,s:veld(s.fields.s)});}
  o.uid=u.uid;o.d=d;o.fout='';
 }catch(e){o.fout=e&&e.status===403?'regels':'net';}
 finally{o.bezig=0;o.t=Date.now();ververs();}
}
const bewaar=(id,x)=>{const a=get(SK,{});a[id]=x;put(SK,a);};
function staat(team){
 const S=SV();if(!team||!D()||!S||!F()||D().mini(teamId(team)))return null;const id=teamId(team),nu=D().ronde(Date.now());let o=T[id];
 if(!o||(!o.bezig&&(o.d!==nu&&!o.fout||Date.now()-o.t>(o.fout?60e3:300e3))))laad(team);
 o=T[id];if(!o||o.fout||o.d!==nu||!D().magTeam(id,o.aan))return null;
 const ik=String((S.status(team)||{}).naam||''),K=o.namen.filter(a=>!a.k).map(a=>a.n).filter((n,i,a)=>a.indexOf(n)===i).sort((a,b)=>a.localeCompare(b,'nl'));
 if(K.length<D().MIN)return null;
 const a=get(SK,{}),m=a[id],stem=m&&m.d===nu?m.s:'',gezien=a[id+'_z'],vorige=D().erbij(nu,-1);
 return {id,d:nu,q:D().voor(nu),K:K.filter(n=>n!==ik),stem,uit:o.uit,nieuwUit:!!(o.uit&&gezien!==vorige),vorige};
}
// hoe dringend: nieuwe uitslag, dan een vraag die openstaat; gestemd = klein
const prio=team=>{const s=staat(team);return !s?0:s.nieuwUit?3.5:!s.stem?3:.5;};
function meldKnop(team){
 const p=window.vvwPush;let k='';try{k=p?p.kan():'';}catch(e){}if(k!=='ok'||p.soortAan('wvo'))return '';
 return '<button type="button" class="kn-m" data-dv="meld" data-t="'+esc(team)+'">Stuur me elke dag om vier uur een bericht</button>';
}
const uitZin=u=>u.s?'Het werd '+u.s:'Het team was het niet eens';
const N=n=>n+(n===1?' speler stemde':' spelers stemden');
function html(team,groot){
 const s=staat(team);if(!s)return '';const kl='kn'+(groot?'':' kn-stil'),fout=hint[s.id]?'<p class="kn-u" role="alert">'+esc(hint[s.id])+'</p>':'';
 if(s.nieuwUit&&groot)return '<section class="'+kl+'" aria-label="Wie van ons?"><p class="kn-op">Wie van ons? Het team heeft gekozen</p><h3>'+esc(D().tekst(s.uit.q))+'</h3><p class="kn-nm'+(s.uit.s.length>14||!s.uit.s?' lang':'')+'">'+esc(s.uit.s||'Het team is het niet eens')+'</p><p class="kn-u">'+N(s.uit.n)+'. Wie wat koos, blijft geheim.</p>'
  +(s.uit.s?'<button type="button" class="kn-k" data-dv="deel" data-t="'+esc(team)+'">Deel in de groepsapp</button>':'')+'<button type="button" class="kn-m" data-dv="door" data-t="'+esc(team)+'">'+(s.stem?'Sluiten':'Naar de nieuwe vraag')+'</button></section>';
 let h='<section class="'+kl+'" aria-label="Wie van ons?"><p class="kn-op">Wie van ons?</p><h3>'+esc(s.q[1])+'</h3>';
 if(s.stem)h+='<p class="kn-u">Jij koos '+esc(s.stem)+'. '+(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'}).replace(/-/g,'')===s.d?'Morgen':'Vanmiddag')+' om vier uur weet je wie het werd.</p>'+(groot?meldKnop(team):'');
 else h+='<div class="kn-kies" role="group" aria-label="Kies een teamgenoot">'+s.K.map(n=>'<button type="button" data-dv="stem" data-t="'+esc(team)+'" data-n="'+esc(n)+'"'+(stuurt?' disabled':'')+'>'+esc(n)+'</button>').join('')+'</div><p class="kn-u">Je stem is geheim. Je ziet straks alleen wie het werd.</p>'+(groot?meldKnop(team):'');
 if(s.uit&&s.uit.s&&!s.nieuwUit)h+='<p class="kn-u kn-gis">Gisteren: '+esc(D().tekst(s.uit.q))+' '+esc(uitZin(s.uit))+'.</p>';
 return h+fout+'</section>';
}
// trainer: aan of uit voor het team (jeugd staat standaard uit)
function trainerHtml(team){
 if(!D()||!F()||D().mini(teamId(team)))return '';const id=teamId(team);let o=T[id];if(!o||(!o.bezig&&Date.now()-o.t>300e3))laad(team);o=T[id];if(!o||o.fout||!o.d)return '';
 const aan=D().magTeam(id,o.aan),n=(o.namen||[]).filter(a=>!a.k).length;
 return '<section class="kn kn-stil" aria-label="Wie van ons?"><h3>Wie van ons?</h3><p>Elke dag een leuke vraag over teamgenoten, zoals "'+esc(D().voor(D().ronde(Date.now()))[1])+'" Spelers stemmen met één tik en zien alleen wie het werd. '+(aan?'Het staat aan voor '+esc(team)+'.':'Het staat uit voor '+esc(team)+'.')+(aan&&n<D().MIN?' Het begint zodra er '+D().MIN+' spelers in de app staan, nu zijn dat er '+n+'.':'')+'</p>'
  +'<button type="button" class="kn-m" data-dv="zet" data-t="'+esc(team)+'" data-n="'+(aan?'':'1')+'">'+(aan?'Zet uit voor dit team':'Zet aan voor dit team')+'</button>'+(hint[id]?'<p class="kn-u" role="alert">'+esc(hint[id])+'</p>':'')+'</section>';
}
const st=v=>({stringValue:String(v)}),nu=()=>({timestampValue:new Date().toISOString()});
async function stem(team,naam){
 const s=staat(team),o=T[teamId(team)];if(!s||s.stem||stuurt)return;stuurt=naam;hint[s.id]='';ververs();
 try{await F().schrijf('wvo',s.id+'_'+s.d+'_'+o.uid,{team:st(s.id),d:st(s.d),q:st(s.q[0]),uid:st(o.uid),s:st(naam),tijd:nu()});bewaar(s.id,{d:s.d,s:naam});}
 catch(e){o.t=0;hint[s.id]=e&&e.status===403?'Stemmen lukte niet. Misschien is er net een nieuwe vraag, kijk zo nog eens.':'Stemmen lukte niet. Controleer je internet en probeer het opnieuw.';}
 stuurt='';ververs();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest&&e.target.closest('[data-dv]');if(!b)return;const a=b.dataset.dv,t=b.dataset.t,id=teamId(t),s=staat(t);
 if(a==='stem')stem(t,b.dataset.n);
 else if(a==='door'&&s){const x=get(SK,{});x[id+'_z']=s.vorige;put(SK,x);ververs();}
 else if(a==='deel'&&s&&s.uit&&window.vvwWhatsApp)vvwWhatsApp(D().tekst(s.uit.q)+'\nHet team heeft gekozen: '+s.uit.s+'!\nNieuwe vraag: '+s.q[1]+' Stem mee: https://bruggink64.github.io/VolleybalWoudenbergAPP/#mijn');
 else if(a==='meld'){b.disabled=true;const m=((window.vvwMeer&&vvwMeer.meldingen)||[]).find(x=>x&&x.id==='wvo');try{await m.zet(true);}catch(x){}ververs();}
 else if(a==='zet'){b.disabled=true;hint[id]='';const aan=!!b.dataset.n;
  try{await F().schrijf('wvoteam',id,{aan:{booleanValue:aan},tijd:nu()});T[id].aan=aan;msg('Wie van ons? staat '+(aan?'aan':'uit')+' voor '+t);}catch(x){hint[id]='Dat lukte niet. Controleer je internet en probeer het opnieuw.';}ververs();}
});
(function css(){
 const s=document.createElement('style');s.id='dvCss';
 s.textContent='.mj .kn .kn-op{font-size:14px;font-weight:600;margin:0 0 4px}.mj .kn .kn-nm{font:800 clamp(44px,15vw,68px)/1 var(--disp);letter-spacing:-.03em;margin:14px 0 10px;overflow-wrap:anywhere}.mj .kn .kn-nm.lang{font-size:32px;line-height:1.08}'
 +'.mj .kn .kn-kies{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0 10px}.mj .kn .kn-kies button{min-height:50px;border:2px solid #1d1d1b;border-radius:10px;background:none;color:#1d1d1b;font-weight:700;font-size:16px;line-height:1.2;text-align:left;padding:6px 14px;cursor:pointer;min-width:0;overflow-wrap:anywhere}.mj .kn .kn-kies button[disabled]{opacity:.55}'
 +'.mj .kn .kn-gis{margin-top:12px;padding-top:12px;border-top:1px solid}.mj .kn-stil .kn-m,.mj .kn-stil .kn-kies button{color:var(--ink);border-color:var(--line)}.mj .kn-stil h3{font-size:20px;line-height:1.15}.mj .kn-stil .kn-u{margin-top:6px}.mj .kn-stil .kn-gis{border-color:var(--line)}';
 document.head.appendChild(s);
})();
window.vvwDagvraag={html,trainerHtml,prio,staat};
})();
