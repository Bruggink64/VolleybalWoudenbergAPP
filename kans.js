// kans.js – "Worden we kampioen?" op Mijn (december 2026): één getal dat verandert bij elke uitslag in de poule, ook als je zelf niet speelt.
// Niemand hoeft er iets voor in te vullen: de uitslagen en het restprogramma van de hele poule komen van de Nevobo (HM.allePaginas in home.js),
// het rekenwerk staat in kansreken.js. Staat de titel te ver weg, dan gaat het over de onderste twee of over een plek hoger.
// Mini's nooit, en in een nieuwe poule pas na ongeveer drie wedstrijden per team. mijn.js toont html(team, rol).
(function(){
'use strict';
const HM=()=>window.HM,KR=()=>window.vvwKansReken,P=()=>window.vvwPush||null,esc=s=>VVW.esc(s);
const LSK='vvw.kans1',VERS=20*60e3,DAG=864e5,TZ={timeZone:'Europe/Amsterdam'};
let opslag={};try{opslag=JSON.parse(localStorage.getItem(LSK)||'{}')||{};}catch(e){}
const bezig={},fout={},als={};let hint='';
const ververs=()=>{if(window.mijnVerversen)mijnVerversen();};
const msg=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const pouleVan=team=>{const T=HM()&&HM().S&&HM().S.tabel&&HM().S.tabel[team];return T?T.poule:'';};
async function haal(team,poule){
 if(bezig[team]||Date.now()-(fout[team]||0)<60e3)return;bezig[team]=1;
 try{
  const H=HM(),q='poule[]='+encodeURIComponent(poule),[l,w]=await Promise.all([H.allePaginas('/competitie/pouleindelingen?'+q),H.allePaginas('/competitie/wedstrijden?'+q)]);
  const m=l.find(x=>(H.isW(x.omschrijving||'')||(H.isX&&H.isX(x.omschrijving||'')))&&H.teamVan(x.omschrijving)===team);
  const r=m?KR().reken({leden:KR().ledenVan(l),wed:KR().wedVan(w),mij:m['@id'],nu:Date.now(),poule}):{st:'niets'};
  opslag[team]={poule,t:Date.now(),r};
  try{localStorage.setItem(LSK,JSON.stringify(opslag));}catch(e){}
 }catch(e){fout[team]=Date.now();}
 bezig[team]=0;ververs();
}
function uitkomst(team){
 if(!team||!HM()||!KR()||KR().mini(team))return null;const p=pouleVan(team),o=opslag[team];
 if(!p)return null;
 if(!o||o.poule!==p||Date.now()-o.t>VERS)haal(team,p);
 return o&&o.poule===p?o.r:null;
}
const dagNaam=t=>new Date(t).toLocaleDateString('nl-NL',{...TZ,weekday:'long',day:'numeric',month:'long'});
// morgen, woensdag, of zaterdag 16 januari
const wanneer=t=>{if(!t||t<Date.now())return '';const k=x=>new Date(x).toLocaleDateString('sv-SE',TZ),nu=Date.now();return k(t)===k(nu)?'vandaag':k(t)===k(nu+DAG)?'morgen':t<nu+6*DAG?new Date(t).toLocaleDateString('nl-NL',{...TZ,weekday:'long'}):dagNaam(t);};
const hfd=s=>s.charAt(0).toUpperCase()+s.slice(1);
const code=/\s+[A-Z]{1,2}\s?\d+$/,kort=(w)=>{const a=w.a.replace(code,''),b=w.b.replace(code,'');return a===b?[w.a,w.b]:[a,b];};
const ONS={speler:['we','Jullie','jullie'],trainer:['we','Jullie','jullie'],ouder:['ze','Zij','ze']};
const vraag=(r,o)=>r.soort==='titel'?'Worden '+o[0]+' kampioen?':r.soort==='blijf'?'Blijven '+o[0]+' uit de onderste twee?':'Worden '+o[0]+' minstens '+r.tot+'e?';
function keus(team,soort,label,winst,verlies){
 const nu=(als[team]||{})[soort]||'-',k=(v,t)=>'<button type="button" data-kn="als" data-t="'+esc(team)+'" data-s="'+soort+'" data-v="'+v+'" aria-pressed="'+(nu===v)+'">'+esc(t)+'</button>';
 return '<div class="kn-r" role="group" aria-label="'+esc(label)+'"><span>'+esc(label)+'</span><div>'+k('1',winst)+k('0',verlies)+'</div></div>';
}
// in als staat het thuisteam voorop; bij onze eigen wedstrijd vraagt de kaart naar winst of verlies van ons
const sleutel=(r,A)=>{const e=A.eigen||'-';return (e==='-'?'-':r.eigen.ons==='a'?e:e==='1'?'0':'1')+(A.ander||'-');};
// klein: er staat iets dringenders boven (mijn.js); een tik klapt de hele kaart open
let open='';
function html(team,rol,klein){
 const r=uitkomst(team);if(klein&&r&&r.st==='ok'&&!r.zeker&&open!==team){const d=r.van==null?0:r.kans-r.van,o=ONS[rol]||ONS.speler;
  return '<section class="kn kn-stil" aria-label="Kans van je team"><h3>'+r.kans+'% '+KR().doel(r)+(d?' ('+(d>0?'+':'−')+Math.abs(d)+')':'')+'</h3>'+(r.reden?'<p>'+esc(KR().redenTekst(r.reden,o[1]))+'</p>':'')+'<button type="button" class="kn-m" data-kn="open" data-t="'+esc(team)+'">Wat als?</button></section>';}
 return heel(team,rol,klein);
}
function heel(team,rol,klein){
 const r=uitkomst(team);if(!r)return '';const o=ONS[rol]||ONS.speler;
 if(r.st==='vroeg')return '<section class="kn kn-stil"><h3>Worden '+o[0]+' kampioen?</h3><p>Vanaf ongeveer drie wedstrijden per team zie je hier hoe groot de kans is.</p></section>';
 if(r.st!=='ok')return '';
 if(r.zeker)return '<section class="kn"><h3>Worden '+o[0]+' kampioen?</h3><p class="kn-ja">Ja!</p><p>Niemand in de poule kan '+(rol==='ouder'?'ze':'jullie')+' nog inhalen.</p>'+deelKnop(team)+'</section>';
 const A=als[team]||{},wat=!!(A.eigen||A.ander),nu=wat?r.als[sleutel(r,A)]:r.kans,van=wat?r.kans:r.van,d=van==null?0:nu-van;
 const uitleg=wat?'Dan staat het er zo voor. Nu is het '+r.kans+'%.'
  :(r.reden?KR().redenTekst(r.reden,o[1])+' ':r.van==null&&r.weer?'Er is deze week niet gespeeld. De kans verandert weer '+wanneer(r.weer.t)+(r.weer.ons?', als '+o[2]+' zelf spelen':', bij '+kort(r.weer).join(' tegen '))+'. ':'')+'Dit is een schatting.';
 const eig=r.eigen,ander=r.ander,w=x=>{const t=wanneer(x.t);return t?hfd(t)+', ':'';};
 let h='<section class="kn'+(klein?' kn-open':'')+'" aria-label="Kans van je team"><h3>'+vraag(r,o)+'</h3><p class="kn-pc" aria-live="polite"><span><b>'+nu+'</b>%</span>'+(d?'<em>'+(d>0?'+':'−')+Math.abs(d)+'<small>'+(wat?'dan':'deze week')+'</small></em>':'')+'</p><p class="kn-u">'+esc(uitleg)+'</p>';
 if(eig||ander)h+='<div class="kn-als"><h4>Wat als?</h4>'
  +(eig?keus(team,'eigen',hfd(w(eig)+(rol==='ouder'?'hun':'jullie')+' wedstrijd ')+(eig.ons==='a'?'tegen ':'bij ')+(eig.ons==='a'?eig.b:eig.a),'Winst','Verlies'):'')
  +(ander?(k=>keus(team,'ander',w(ander)+k.join(' tegen '),k[0]+' wint',k[1]+' wint'))(kort(ander)):'')+'</div>';
 return h+deelKnop(team)+meldKnop(team)+'<details class="kn-hoe"><summary>Hoe komt de app hieraan?</summary><p>De app kijkt naar alle uitslagen in de poule en speelt de wedstrijden die nog komen duizenden keren na. Het getal is hoe vaak het dan lukt. Er doet niemand iets voor en het zegt niets over wie er meespeelt.</p></details></section>';
}
const deelKnop=team=>'<button type="button" class="kn-k" data-kn="deel" data-t="'+esc(team)+'">Deel in de groepsapp</button>';
function meldKnop(team){
 const p=P();let k='';try{k=p?p.kan():'';}catch(e){}if(k!=='ok'||p.kansAan())return hint?'<p class="kn-u" role="status">'+esc(hint)+'</p>':'';
 return '<button type="button" class="kn-m" data-kn="meld" data-t="'+esc(team)+'">Stuur me een bericht als dit verandert</button>'+(hint?'<p class="kn-u" role="alert">'+esc(hint)+'</p>':'');
}
function deelTekst(team){
 const r=uitkomst(team);if(!r||r.st!=='ok')return '';const n=KR().teamNaam(team),link='https://bruggink64.github.io/VolleybalWoudenbergAPP/#mijn';
 if(r.zeker)return n+' wordt kampioen! Niemand in de poule kan ons nog inhalen.\n'+link;
 const w=r.eigen,win=w?r.als[sleutel(r,{eigen:'1'})]:0;
 return n+': '+r.kans+'% '+KR().doel(r)+'.'+(r.reden?' '+KR().redenTekst(r.reden,'Wij'):'')+(w&&win>r.kans?' Winnen we '+(wanneer(w.t)?wanneer(w.t)+' ':'')+(w.ons==='a'?'van '+w.b:'bij '+w.a)+', dan is het '+win+'%.':'')+'\nWat als? Kijk zelf: '+link;
}
// net veranderd door een uitslag: dan staat de kaart bovenaan op Mijn
const vers=team=>{const r=uitkomst(team);return !!(r&&r.st==='ok'&&r.van!=null&&Math.abs(r.kans-r.van)>=3);};
document.addEventListener('click',async e=>{
 const b=e.target.closest&&e.target.closest('[data-kn]');if(!b)return;const d=b.dataset,t=d.t;
 if(d.kn==='als'){const A=als[t]=als[t]||{};A[d.s]=A[d.s]===d.v?'':d.v;ververs();
  const n=document.querySelector('[data-kn=als][data-s="'+d.s+'"][data-v="'+d.v+'"]');if(n)n.focus({preventScroll:true});}
 else if(d.kn==='open'){open=t;ververs();}
 else if(d.kn==='deel'){const x=deelTekst(t);if(x&&window.vvwWhatsApp)vvwWhatsApp(x);}
 else if(d.kn==='meld'){b.disabled=true;hint='';
  const m=((window.vvwMeer&&vvwMeer.meldingen)||[]).find(x=>x&&x.id==='kans');
  try{if(m)await m.zet(true);else await P().zetKans(true,[t]);}catch(x){hint=x&&x.melding||'Dat lukte niet. Controleer je internet en probeer het opnieuw.';msg(hint);}
  ververs();}
});
(function css(){
 const s=document.createElement('style');s.id='knCss';
 s.textContent='.kn{background:#ffd100;color:#1d1d1b;border-radius:16px;padding:18px 16px;margin:12px 0 14px}.mj .kn h3,.mj .kn h4,.mj .kn p{color:#1d1d1b}.mj .kn h3{margin:0;text-wrap:balance;font:800 26px/1.05 var(--disp)}.mj .kn p{margin:0;font-size:15px;line-height:1.45}'
 +'.mj .kn .kn-pc{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin:14px 0 12px;font:800 clamp(30px,10vw,42px)/.95 var(--disp);flex-wrap:wrap}.kn-pc b{font-size:clamp(84px,30vw,124px);line-height:.78;letter-spacing:-.035em;margin-right:4px}.kn-pc em{font:800 26px/1 var(--disp);background:#1d1d1b;color:#ffd100;border-radius:8px;padding:7px 10px;text-align:right}.mj .kn .kn-pc small{display:block;font-size:14px;line-height:1.2;font-weight:600;color:#fff;margin-top:3px}'
 +'.mj .kn .kn-ja{font:800 96px/.9 var(--disp);margin:8px 0}.kn-als{border-top:2px solid #1d1d1b;margin-top:14px;padding-top:12px}.mj .kn h4{margin:0;font:800 22px/1 var(--disp)}.kn-r{margin-top:10px}.kn-r>span{display:block;font-size:14.5px;margin-bottom:5px;overflow-wrap:anywhere}.kn-r>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
 +'.mj .kn .kn-r button{min-height:46px;border:2px solid #1d1d1b;border-radius:10px;background:none;color:#1d1d1b;font-weight:700;font-size:15px;line-height:1.2;padding:6px 8px;cursor:pointer;min-width:0;overflow-wrap:anywhere}.mj .kn .kn-r [aria-pressed=true]{background:#1d1d1b;color:#ffd100}'
 +'.mj .kn .kn-k{width:100%;min-height:50px;margin-top:14px;border:0;border-radius:10px;background:#1d1d1b;color:#ffd100;font:700 16px var(--disp);cursor:pointer}.mj .kn .kn-m{width:100%;min-height:46px;margin-top:8px;border:2px solid #1d1d1b;border-radius:10px;background:none;color:#1d1d1b;font:700 15px var(--disp);cursor:pointer}.kn-m[disabled]{opacity:.6}'
 +'.kn-hoe{margin-top:6px}.kn-hoe summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:14.5px;font-weight:600;text-decoration:underline;text-underline-offset:3px}.kn button:focus-visible,.kn summary:focus-visible{outline:3px solid #1f5fe0;outline-offset:2px}'
 +'.kn-stil{background:var(--card);border:1px solid var(--line)}.mj .kn-stil h3,.mj .kn-stil p{color:var(--ink)}';
 document.head.appendChild(s);
})();
const prio=team=>{const r=uitkomst(team);return !r||r.st==='niets'?0:vers(team)?2:r.st==='ok'?1:.2;};
window.vvwKans={html,vers,prio,deelTekst,uitkomst};
})();
