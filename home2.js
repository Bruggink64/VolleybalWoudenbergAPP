// home2.js – de nieuwe Home van v2.0 (fase 4). Alleen met html.v2 (Meer > Nieuwe stijl, voorlopig alleen beheerders); home.js tekent anders de oude.
// home.js houdt de gegevens, de banner en de meeste knoppen (data-cw, data-spot, data-maak, hm_team, hm_ver, hm_fav); dit bestand maakt de inhoud.
// Bovenaan staat altijd jóuw volgende wedstrijd (rooster.js voorHome), met aan- of afmelden en de opkomst. Rijden en wassen staat op Mijn.
// Dat antwoord staat ook op dit toestel (vvw.home.mij), zodat het er zonder internet en bij een koude start meteen staat. Uitloggen wist het (account.js).
(function(){
'use strict';
const esc=VVW.esc,MK='vvw.home.mij',TZ={timeZone:'Europe/Amsterdam'},H=()=>window.HM;
const aan=()=>document.documentElement.classList.contains('v2');
const PAD={mens:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.600-6.500 8-6.500s8 2.500 8 6.500',rechts:'M9 5l7 7-7 7',neer:'M5 9l7 7 7-7',
 plus:'M12 5v14M5 12h14',bel:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',spel:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3c-2 5-1 9 7 13M4 8c5-1 9 1 11 12M3.500 14c3-4 8-5 16-3'};
const ico=(n,k)=>'<svg class="h2-i'+(k?' '+k:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PAD[n]+'"/></svg>';
const ymd=t=>new Date(t).toLocaleDateString('sv-SE',TZ);
const hoofd=s=>s?s[0].toUpperCase()+s.slice(1):s;
const over=k=>Math.round((Date.parse(k)-Date.parse(ymd(Date.now())))/864e5); // dagen tot jjjj-mm-dd
const dagLang=t=>{const n=over(ymd(t));return n===0?'Vandaag':n===1?'Morgen':hoofd(new Date(t).toLocaleDateString('nl-NL',Object.assign({weekday:'long',day:'numeric',month:'long'},TZ)));};
const dagVol=t=>hoofd(new Date(t).toLocaleDateString('nl-NL',Object.assign({weekday:'long',day:'numeric',month:'long'},TZ)));
const datum=t=>new Date(t).toLocaleDateString('nl-NL',Object.assign({day:'numeric',month:'short'},TZ)).replace('.','');
const code=t=>String(t).replace(/^.*woudenberg\s+/i,'');
const eersteLetters=s=>{const w=String(s).replace(/\s+[A-Z]{1,3}\s*\d+(\s+\d+)?$/,'').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/).filter(Boolean);return (w.length>1?w[0][0]+w[1][0]:(w[0]||'?').slice(0,2)).toUpperCase();};
const wij=w=>H().isW(w.a),teg=w=>wij(w)?w.b:w.a;
const tegNaam=w=>H().isW(w.a)&&H().isW(w.b)?'Woudenberg '+code(H().teamVan(w.team===H().teamVan(w.a)?w.b:w.a)):teg(w);

// ---------- jouw volgende wedstrijd ----------
function mij(){
 let M=VVW.get(MK,null);if(!M||typeof M!=='object')M=null;
 if(window.vvwRooster&&vvwRooster.voorHome){
  let n=M;try{n=vvwRooster.voorHome(M);}catch(e){if(window.console)console.warn('home2',e);}
  if(JSON.stringify(n)!==JSON.stringify(M))VVW.put(MK,n);M=n;}
 if(!M)return null;
 return M.e&&M.e.w&&M.e.t>Date.now()-2*3600e3?M:null;
}
const plek=(w,naam)=>{const p=H().plek(w.team,naam);return p?p[0]+'e van '+p[1]:'';};
const wapen=(w,k,naam,sub,eigen)=>'<span class="h2-team"><i class="h2-wapen'+(eigen?' wij':'')+'" aria-hidden="true">'+esc(k)+'</i><b>'+esc(naam)+'</b><small>'+esc(sub)+'</small></span>';
const knopH=(k,t,kl)=>'<button type="button" class="v-knop'+(kl||'')+'" '+k+'>'+t+'</button>';
// de volgende wedstrijd: van jou (rooster.js voorHome), anders van je favoriete team of de club (home.js spotKeuze)
function kaart(o){
 const M=mij(),e=M&&M.e,w=e?e.w:o.spot,maak=o.maak?'<div class="h2-rij h2-maak">'+knopH('data-maak="1"','Training maken')+knopH('data-maak="0"','Mijn trainingen')+'</div>':'';
 if(!w)return maak;
 const thuis=H().isThuis(w),k=esc(H().liveKey(w)),lv=o.LIVE&&o.LIVE[H().liveKey(w)],s=lv?(wij(w)?lv.stand:lv.stand.slice().reverse()).join('-'):'',n=over(ymd(w.t));
 const wie=e&&M.rol==='ou'&&M.kind?M.kind:'';
 let onder='';
 if(e&&M.sp)onder+='<div class="h2-rij" role="group" aria-label="Kom je?">'+['ja','nee'].map(x=>'<button type="button" class="v-knop h2-'+x+'" data-h2="'+x+'" aria-pressed="'+(M.stand===x)+'">'+(x==='ja'?'Aanwezig':'Afwezig')+'</button>').join('')+'</div>';
 if(e&&M.tel){const t=M.tel;onder+='<p class="h2-feit">'+ico('mens',t.n&&t.ja*3<t.n*2?'v-let':'v-goed')+(t.n>=t.ja&&t.n?t.ja+' van '+t.n+' komen':t.ja+(t.ja===1?' speler komt':' spelers komen'))+'</p>';}
 return '<section class="h2-kaart" aria-label="'+(lv?'Wedstrijd nu live':'Volgende wedstrijd')+'"><button type="button" class="h2-op" data-spot="'+k+'">'
  +'<span class="h2-wan"><b>'+(lv?'<i class="hm-puls"></i>Nu live':'Volgende wedstrijd'+(wie?' van '+esc(wie):''))+'</b><span>'+(lv?'':n===0?'Vandaag':n===1?'Morgen':'Over '+n+' dagen')+'</span></span>'
  +'<span class="h2-dat">'+esc(dagVol(w.t))+' · '+(thuis?'thuis':'uit'+(w.plaats?' in '+esc(w.plaats):''))+'</span>'
  +'<span class="h2-vs">'+wapen(w,code(w.team),'Woudenberg',plek(w,wij(w)?w.a:w.b),1)+'<strong class="h2-tijd">'+(s||esc(H().tijd(new Date(w.t))))+'</strong>'+wapen(w,eersteLetters(tegNaam(w)),tegNaam(w),plek(w,teg(w)))+'</span></button>'
  +onder+'<div class="h2-rij h2-kn">'+knopH('data-spot="'+k+'"','Wedstrijd bekijken',' geel')+knopH('data-spst="'+k+'"','Poster')
  +(w.adres?'<a class="v-knop" href="https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(w.adres)+'" target="_blank" rel="noopener">Route</a>':'')+'</div></section>'+maak;
}
let meerS=false; // stand op de pc: alle teams
let spot=null,maak=false,LV=null,laatst='';
const kaartNu=()=>kaart({spot,maak,LIVE:LV});
// nieuwe gegevens uit rooster.js, spelers.js of teamgenoot.js (mijnVerversen, mijn.js): alleen de kaart bijwerken, en alleen als er iets anders staat
let straks=0;
function sein(){
 if(straks||!aan())return;
 straks=setTimeout(()=>{straks=0;const el=document.getElementById('hm_mij');if(!el||!el.offsetParent)return;
  const h=kaartNu();if(h===laatst)return;const foc=el.contains(document.activeElement)&&document.activeElement.dataset.h2;
  laatst=h;el.innerHTML=h;koppelKaart(el);if(foc){const b=el.querySelector('[data-h2="'+foc+'"]');if(b)b.focus({preventScroll:true});}},150);
}
VVW.bij('scherm',sein);VVW.bij('geladen',sein);

// ---------- wedstrijden: programma, uitslagen en stand ----------
const BR=window.matchMedia?matchMedia('(min-width:1000px)'):{matches:false};
const breed=()=>BR.matches,RIJ=()=>breed()?8:4; // op de pc staan de lijsten naast elkaar en clubnieuws en spel open
if(BR.addEventListener)BR.addEventListener('change',()=>{if(aan()&&window.vvwHomeTeken)vvwHomeTeken();});
const rij=(w,voor,rechts,k,onder)=>'<button type="button" class="h2-w" data-cw="'+esc(H().liveKey(w))+'"><span class="h2-voor">'+esc(voor)+'</span><span class="h2-wie">'+esc(tegNaam(w))+'<small>'+onder+'</small></span><strong'+(k?' class="'+k+'"':'')+'>'+esc(rechts)+'</strong></button>';
const plaats=w=>(H().isBeker(w)?'Beker · ':'')+(H().isThuis(w)?'Thuis':'Uit');
function lijst(L,o,maakRij,alles,m,leeg){
 if(!L.length)return '<p class="h2-leeg">'+leeg+'</p>';
 let h='',dk='';(alles?L:L.slice(0,RIJ())).forEach(w=>{const k=ymd(w.t);if(!o.team&&k!==dk){dk=k;h+='<h4 class="h2-dag">'+esc(dagLang(w.t))+'</h4>';}h+=maakRij(w,o.team?datum(w.t):code(w.team));});
 return h+(L.length>RIJ()?'<button type="button" class="hm-meer h2-alles" data-m="'+m+'">'+(alles?'Minder tonen':'Alles tonen')+'</button>':'');
}
const programma=o=>lijst(o.f(o.D.p).filter(w=>w.t>=Date.now()-2*3600e3).sort((a,b)=>a.t-b.t),o,(w,v)=>{const l=o.LIVE[H().liveKey(w)];
 return rij(w,v,l?(wij(w)?l.stand:l.stand.slice().reverse()).join('-'):H().tijd(new Date(w.t)),l?'v-goed':'',l?'Nu live':plaats(w));},o.meerP,'p','Geen wedstrijden gepland.');
const uitslagen=o=>lijst(o.f(o.D.u).slice().sort((a,b)=>b.t-a.t),o,(w,v)=>{const s=wij(w)?[w.sa,w.sb]:[w.sb,w.sa],u=H().club.uitkomst(w);
 return rij(w,v,s.join('-'),u==='win'?'v-goed':'',(u==='win'?'Gewonnen':u==='verlies'?'Verloren':u==='gelijk'?'Gelijk':'')+(u?' · ':'')+plaats(w));},o.meerU,'u','Nog geen uitslagen.');
function stand(o){
 if(o.team)return H().stand(o.team)||'<p class="h2-leeg">Van dit team is geen stand.</p>';
 const T=(o.S&&o.S.tabel)||{},L=o.teams.filter(t=>T[t]&&!H().extraTeam(t)).map(t=>({t,r:T[t].rij.find(r=>H().isW(r[1]||'')&&H().teamVan(r[1])===t),n:T[t].rij.length})).filter(x=>x.r&&+x.r[0]>0&&+x.r[2]>0);
 const kort=breed()&&L.length>8;
 return L.length?(kort&&!meerS?L.slice(0,8):L).map(x=>'<button type="button" class="h2-w" data-kt="'+esc(x.t)+'"><span class="h2-voor">'+esc(x.t)+'</span><span class="h2-wie">'+esc(x.r[3]??0)+' punten<small>'+esc(x.r[2]??0)+' gespeeld</small></span><strong'+(+x.r[0]===1?' class="v-goed"':'')+'>'+esc(x.r[0])+'e<small> van '+x.n+'</small></strong></button>').join('')+(kort?'<button type="button" class="hm-meer h2-alles" data-ms>'+(meerS?'Minder tonen':'Alles tonen')+'</button>':''):'<p class="h2-leeg">De stand is er nog niet.</p>';
}
function wedstrijden(o){
 const {tab,team,fav}=o,opt=t=>'<option value="'+esc(t)+'"'+(t===team?' selected':'')+'>'+esc(t)+'</option>',rest=o.teams.filter(t=>!fav.includes(t)),ex=rest.filter(H().extraTeam);
 const isF=fav.includes(team);
 const seg='<div class="v-keuze h2-seg" role="group" aria-label="Wat wil je zien?">'+[['p','Programma'],['u','Uitslagen'],['s','Stand']].map(([k,n])=>'<button type="button" data-t="'+k+'" aria-pressed="'+(tab===k)+'">'+n+'</button>').join('')+'</div>';
 const kies='<div class="h2-kies"><span class="h2-sel"><select id="hm_team" aria-label="Kies een team"><option value="">Alle teams</option>'+(fav.length?'<optgroup label="Favorieten">'+fav.map(opt).join('')+'</optgroup>':'')
  +rest.filter(t=>!H().extraTeam(t)).map(opt).join('')+(ex.length?'<optgroup label="Andere clubs">'+ex.map(opt).join('')+'</optgroup>':'')+'</select>'+ico('neer')+'</span>'
  +(team?'<button type="button" id="hm_fav" class="h2-ik'+(isF?' aan':'')+'" aria-pressed="'+isF+'" aria-label="Favoriet"><svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.800 5.700 6.200.9-4.500 4.400 1.100 6.200L12 17.300 6.400 20.200l1.100-6.200L3 9.600l6.200-.9z"/></svg></button>':'')
  +'<button type="button" id="hm_ver" class="h2-ik" aria-label="Vernieuwen"><svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.700M21 4v5h-5"/></svg></button></div>';
 const wat=t=>!o.D?'<p class="h2-leeg">'+(o.fout?'Nog geen wedstrijden op dit toestel.':'Wedstrijden laden…')+'</p>':t==='s'?stand(o):t==='u'?uitslagen(o):programma(o);
 if(breed())return '<div class="v-kaart h2-balk">'+kies+'</div><div class="h2-drie">'+[['p','Programma'],['u','Uitslagen'],['s','Stand']].map(([k,n])=>'<section class="v-kaart h2-lijst"><h3 class="v-kop">'+n+'</h3>'+wat(k)+'</section>').join('')+'</div>';
 return seg+'<div class="v-kaart h2-lijst">'+kies+wat(tab)+'</div>';
}

// ---------- clubnieuws en spel: één regel, de rest achter een tik ----------
const open={nieuws:false,spel:false,wacht:false};
const klap=(k,kop,inhoud)=>'<details class="v-kaart h2-klap" data-klap="'+k+'"'+(open[k]?' open':'')+'><summary>'+kop+ico('neer','h2-pijl')+'</summary>'+(open[k]?inhoud():'')+'</details>';
function nieuws(o){
 if(breed())return window.vvwNieuws?vvwNieuws.blok(o.D,o.S,o.LIVE):'';
 const k=window.vvwNieuws&&vvwNieuws.kort(o.D,o.S,o.LIVE);if(!k)return '';
 return klap('nieuws',(k.groot!==''?'<strong class="h2-getal">'+esc(k.groot)+'</strong>':'')+'<span><b>'+esc(k.kop)+'</b><small>Meer clubnieuws</small></span>',()=>vvwNieuws.blok(o.D,o.S,o.LIVE));
}
const spel=o=>breed()?(t=>t?'<div class="h2-spel">'+t+'</div>':'')(o.top()):klap('spel',ico('spel')+'<span><b>Net-duik en Club-Toto</b><small>Bekijk de top 3</small></span>',()=>o.top()||'<p class="h2-leeg">De scores zijn er nog niet. Probeer het zo nog eens.</p>');
// Wacht op jou (home.js vulActies): één ding is één knop, meer dingen staan achter één regel
function wacht(L){
 const it=(x,i)=>'<button type="button" class="v-regel" data-ac="'+i+'">'+ico('bel')+'<span><b>'+esc(x.t)+'</b><small>'+esc(x.s||'Wacht op jou')+'</small></span>'+ico('rechts')+'</button>',n=L.reduce((s,x)=>s+(x.n||1),0);
 return L.length===1?'<div class="v-kaart">'+it(L[0],0)+'</div>':klap('wacht',ico('bel')+'<span><b>'+n+' dingen wachten op jou</b><small>'+esc(L.map(x=>x.t).join(', '))+'</small></span>',()=>L.map(it).join(''));
}

// ---------- het scherm ----------
function html(o){
 spot=o.spot;maak=o.maak;LV=o.LIVE;laatst=kaartNu();
 return '<div class="nl-top">'+o.hb+'<div id="hm_mij">'+laatst+'</div></div><div class="h2"><div id="hm_acties" class="noprint"></div><div id="hm_meld" class="noprint"></div><div class="noprint" id="hm_uitn" style="display:none"></div><section class="card hm-acc noprint" id="hm_acc" style="display:none"></section>'
  +o.B('nieuws','Clubnieuws',nieuws(o))+o.B('wedstrijden','Programma, uitslagen en stand',(o.D?o.live():'')+wedstrijden(o))+o.club()+o.B('top3','Net-duik en Club-Toto',spel(o))
  +(o.fout?'<p class="note hm-bron">'+esc(o.fout)+'.</p>':'')+'</div>';
}
const tegoed=()=>{try{toast('Even laden...');}catch(e){}};
async function kaartTik(b){
 const M=mij(),wat=b.dataset.h2;if(!M)return;
 if(!window.vvwRooster||!vvwRooster.meldAanw)return tegoed();
 b.disabled=true;try{await vvwRooster.meldAanw(M.e.team,M.e.ev,wat);}finally{b.disabled=false;}
}
function koppelKaart(el){
 el.querySelectorAll('[data-h2]').forEach(b=>b.onclick=()=>kaartTik(b));
 el.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>window.vvwHomeWed&&vvwHomeWed(b.dataset.spot));
 el.querySelectorAll('[data-spst]').forEach(b=>b.onclick=()=>window.vvwHomePoster&&vvwHomePoster(b.dataset.spst));
 el.querySelectorAll('[data-maak]').forEach(b=>b.onclick=()=>window.vvwHomeMaak&&vvwHomeMaak(b));
}
const klapKoppel=(el,teken)=>el.querySelectorAll('details[data-klap]').forEach(d=>d.ontoggle=()=>{const k=d.dataset.klap;if(open[k]===d.open)return;open[k]=d.open;teken();const s=document.querySelector('#v_home details[data-klap="'+k+'"] summary');if(s)s.focus({preventScroll:true});});
function koppel(el,o){
 koppelKaart(el.querySelector('#hm_mij'));klapKoppel(el,o.teken);
 el.querySelectorAll('.h2-seg button').forEach(b=>b.onclick=()=>{o.zetTab(b.dataset.t);const n=el.querySelector('.h2-seg [data-t="'+b.dataset.t+'"]');if(n)n.focus({preventScroll:true});});
 el.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{meerS=!meerS;vvwHomeTeken();});
 el.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>H().kiesTeam(b.dataset.kt));
}
window.vvwHome2={aan,html,koppel,klapKoppel,wacht,sein};
})();
