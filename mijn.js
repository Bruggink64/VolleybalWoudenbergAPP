// mijn.js – tabblad "Mijn" (december 2026): Mijn team en Mijn trainingen op één plek.
// - Mijn trainingen: alle bewaarde trainingen (Mini's en Jeugd & Senioren) samen, nieuwste bovenaan, met één tik open.
// - Mijn team voor spelers (december 2026): wie geen trainer is, kiest zijn team en ziet openbare wedstrijdinfo (zie spelersversie).
// - Mijn team (officiële trainers en de beheerder, net als de Leerlijn): koppel je team (en het niveau van de
//   Leerlijn). Dan zie je je spelers met hun laatste spelervolgkaart, maak je snel een nieuwe kaart en open je de
//   Leerlijn van je team. De koppeling staat op het apparaat (vvw.mijnteam) en ingelogd ook in je account
//   (trainersopslag, veld mijnteam; zie account.js). Daarin alleen de teamnaam, het niveau en de voornamen van je spelers.
//   Tabbladen binnen Mijn team (december 2026): Overzicht (volgende wedstrijd, spelers), Tegenstander (volgende
//   tegenstander: plek, vorm, sets, eerdere uitslagen, scoutingnotities), Leerdoelen (per speler wat gehaald is) en
//   Opstelling (eigen 5-1-opstelling per set, set 1 t/m 4, rotaties met namen, delen). De opstelling staat ook in vvw.mijnteam: per team
//   opst={SV:'Sanne',...} (set 1), opst2..opst4 (set 2-4) en opstR={1:3,...} (beginrotatie per set). De tabbladen Aanwezig en Seizoen zijn weggehaald (december 2026, op verzoek). Oude aanwezigheid (veld aanw) blijft ongemoeid in de
//   gegevens staan (team.js voegt het nog steeds samen), maar de app toont en wijzigt het niet meer.
// De kaarten zelf komen uit leerlijn.js (window.vvwLeerlijn); de wedstrijden uit home.js (window.HM).
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=VVW.esc,get=VVW.get,put=VVW.put; // util.js
const {ROLLEN,SETS,SVPOS,opKey,opVan,opRot,opAantal,opstHtml,veldHtml,opstTekst}=window.vvwMijnOpst; // mijn-opst.js
const KEY='vvw.mijnteam',KK='vvw.mijnteam.keuze',MAXT=5,MAXS=30;
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const teamsL=()=>{const a=get(KEY,[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.team==='string'&&x.team).slice(0,MAXT).map(x=>x.niv==='cmv6'?Object.assign({},x,{niv:'cmv5'}):x):[];};
function bewaarTeams(a){put(KEY,a.slice(0,MAXT));try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}try{if(window.vvwTeam)vvwTeam.wijzig();}catch(e){}try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}}
// teamnamen vergelijken zonder spaties, hoofdletters en clubnaam: "MB 1" = "mb1" = "Woudenberg MB1"
const norm=s=>String(s||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'');
const zelfdeTeam=(a,b)=>!!norm(a)&&norm(a)===norm(b);
// niveau van de Leerlijn raden uit de teamnaam (Nevobo-codes)
function raadNiv(team){const t=String(team||'').toUpperCase().replace(/\s/g,'');
 if(/^(DS|HS|DR|HR|SEN)/.test(t))return 'sen';if(/^(MA|JA)/.test(t))return 'a';if(/^(MB|JB)/.test(t))return 'b';if(/^(MC|JC|XC)/.test(t))return 'c';
 const m=/^(?:N|CMV|L)(\d)/.exec(t);if(m&&+m[1]>=1&&+m[1]<=5)return 'cmv'+m[1];return '';}
const WAARDE={'++':2,'+':1,'0':0,'-':-1,'--':-2},SCORES=['++','+','0','-','--'];
const nlDatum=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[3])+' '+['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'][+m[2]-1]+' '+m[1]:(d||'');};

let zichtbaar=false,keuze=0,form=null,trZeker=null,tab='over'; // form: null | {nieuw:true} | {wijzig:index}
const LL=()=>window.vvwLeerlijn||null;
const niveaus=()=>{const l=LL();return l?l.niveaus():[];};
const nivNaam=id=>{const n=niveaus().find(x=>x.id===id);return n?n.kort:(id||'');};


// ---------- spelers van het team uit de spelervolgkaarten ----------
function spelers(t){
 const l=LL();const K=l?l.kaarten():[];
 const per=new Map();
 K.filter(k=>zelfdeTeam(k.team,t.team)).forEach(k=>{const n=(k.naam||'').trim();if(!n)return;const key=n.toLowerCase();if(!per.has(key))per.set(key,{naam:n,k:[]});per.get(key).k.push(k);});
 (Array.isArray(t.spelers)?t.spelers:[]).forEach(n=>{const key=String(n).trim().toLowerCase();if(key&&!per.has(key))per.set(key,{naam:String(n).trim(),k:[],lijst:true});else if(per.has(key))per.get(key).lijst=true;});
 const L=[...per.values()];
 L.forEach(p=>p.k.sort((a,b)=>(b.datum||'').localeCompare(a.datum||'')||(b.t||0)-(a.t||0)));
 return L.sort((a,b)=>a.naam.localeCompare(b.naam,'nl'));
}
function spelerHtml(p,i,t){
 const k=p.k[0];
 let h='<li><div class="mj-spk"><b>'+esc(p.naam)+'</b>';
 if(!k)return h+'<small>Nog geen kaart</small></div><div class="mj-spb"><button type="button" class="mj-1" data-nk="'+i+'">Kaart invullen</button><button type="button" data-sw="'+i+'" aria-label="'+esc(p.naam)+' uit de lijst halen">Uit de lijst</button></div></li>';
 h+='<small>Laatste kaart '+esc(nlDatum(k.datum))+' · '+esc(nivNaam(k.niv))+' · '+p.k.length+(p.k.length===1?' kaart':' kaarten')+'</small></div>';
 // telling van de beoordelingen op de laatste kaart
 const tel={};Object.values(k.s||{}).forEach(v=>{if(v in WAARDE)tel[v]=(tel[v]||0)+1;});
 const sc=SCORES.filter(c=>tel[c]).map(c=>'<span class="s'+WAARDE[c]+'" title="'+tel[c]+' keer '+c+'">'+tel[c]+'&times; '+c+'</span>').join('');
 // vergelijking met de kaart daarvoor
 let tr='';const v=p.k[1];
 if(v){let op=0,af=0;Object.keys(k.s||{}).forEach(q=>{const a=v.s&&v.s[q],b=k.s[q];if(a in WAARDE&&b in WAARDE){if(WAARDE[b]>WAARDE[a])op++;else if(WAARDE[b]<WAARDE[a])af++;}});
  if(op||af)tr='<span title="Vergeleken met de kaart van '+esc(nlDatum(v.datum))+'">'+(op?'<b class="mj-up">&#9650; '+op+'</b> ':'')+(af?'<b class="mj-dn">&#9660; '+af+'</b>':'')+'</span>';}
 if(sc||tr)h+='<div class="mj-sc">'+sc+tr+'</div>';
 // aandachtspunten: wat op de laatste kaart - of -- kreeg
 const aand=Object.keys(k.s||{}).filter(q=>k.s[q]==='-'||k.s[q]==='--').map(q=>q.slice(q.indexOf('|')+1));
 if(aand.length)h+='<p class="mj-aand"><b>Aandachtspunt'+(aand.length>1?'en':'')+':</b> '+esc(aand.slice(0,3).join('; '))+(aand.length>3?' en nog '+(aand.length-3):'')+'</p>';
 h+='<div class="mj-spb"><button type="button" class="mj-1" data-nk="'+i+'">Nieuwe kaart</button><button type="button" data-ok="'+i+'">Laatste kaart</button>'
  +(p.k.length>1?'<button type="button" data-vg="'+i+'">Vooruitgang</button>':'')+'</div>';
 return h+'</li>';
}


// ---------- tabbladen binnen Mijn team ----------
const TABS=[['over','Overzicht'],['teg','Tegenstander'],['doel','Leerdoelen'],['opst','Opstelling'],['kaar','Kaarten']];
// (1.92) vier groepen in plaats van acht of negen losse tabbladen. Een groep opent zijn eerste (of laatst gekozen) onderdeel;
// de onderdelen staan als knoppen onder de tabbalk. `tab` blijft het onderdeel zelf, dus data-tab="rw" werkt overal nog.
const GRP_TR=[['over','Overzicht',['over']],['spelers','Spelers',['spl','kaar','doel','spel']],['wed','Wedstrijd',['opst','teg','rw']],['train','Trainingen',['trg']]];
const GRP_SP=[['over','Overzicht',['over']],['wed','Wedstrijden',['prog','stand','teg']],['team','Team',['trn','rw','spel']],['oefen','Oefenen',['oefen']]];
const laatst={};
function tabBalk(TB,G,tel){ // TB = [[id,naam]] die nu bestaan; tel = {id:getal} voor een rood getal
 tel=tel||{};const naam=Object.fromEntries(TB),L=G.map(([g,n,K])=>[g,n,K.filter(k=>k in naam)]).filter(x=>x[2].length);
 const nu=L.find(x=>x[2].includes(tab))||L[0];laatst[nu[0]]=tab;
 const nr=n=>n?' <b class="mj-nieuw">'+n+'</b>':'';
 return '<div class="mj-tabs" role="tablist">'+L.map(x=>{const [g,n,K]=x;
   return '<button type="button" role="tab" data-tab="'+(K.includes(laatst[g])?laatst[g]:K[0])+'" data-groep="'+g+'" aria-selected="'+(x===nu)+'">'+n+(x===nu?'':nr(K.reduce((s,k)=>s+(tel[k]||0),0)))+'</button>';}).join('')+'</div>'
  +(nu[2].length>1?'<div class="mj-sub" role="group" aria-label="'+nu[1]+'">'+nu[2].map(k=>'<button type="button" data-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+naam[k]+nr(tel[k])+'</button>').join('')+'</div>':'');
}
// gedeeld team (gekoppeld door de beheerder, team.js): ook een tabblad met de trainingen die met het team gedeeld zijn
const TABS_G=TABS.concat([['trg','Trainingen'],['spl','Spelers'],['spel','Spel']]);
// jeugd en mini's: ook Rijden & wassen (spelers.js jeugd(); senioren niet)
const jeugdT=n=>!!(window.vvwSpelers&&vvwSpelers.jeugd(n));
const isBeheerder=()=>{try{return localStorage.getItem('vvw.rol')==='beheerder';}catch(e){return false;}};
// de beheerder mag (Firestore-regels) bij elk team: ook bij een persoonlijk jeugdteam het rij- en wasschema
const tabsVan=t=>{const rw=jeugdT(t.team)?[['rw','Rijden &amp; wassen']]:[];return t.gid?TABS_G.concat(rw):TABS.concat(isBeheerder()?rw:[]);};
const TM=()=>window.vvwTeam||null;
// regel onder de teamnaam bij een gedeeld team: met wie, en wie het laatst iets wijzigde
function gedeeldHtml(t){
 const i=TM()?TM().info(t.gid):{},tr=(i.trainers||[]).filter(Boolean);
 return '<p class="note mj-ged">&#128101; Gedeeld team'+(tr.length?' met '+esc(tr.join(', ')):'')+'. Wat je hier invult, zien alle trainers van '+esc(t.team)+'.'
  +(i.door&&i.tijd?' Laatst bijgewerkt door '+esc(i.door)+'.':'')+(i.fout?'</p><p class="note" style="color:#c0392b">'+esc(i.fout):'')+'</p>';
}
function trgHtml(t){
 const L=TM()?TM().trainingen(t.gid):[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 return '<h3>Trainingen van '+esc(t.team)+'</h3>'
  +(L.length?'<ul class="mj-tr">'+L.map(x=>'<li><button type="button" class="mj-open" data-trgo="'+esc(x.id)+'"><b>'+esc(x.naam)+'</b><small>'+(x.s==='m'?'Mini’s':'Jeugd &amp; Senioren')+(x.door?' · gedeeld door '+esc(x.door):'')+(x.t?' · '+D(x.t):'')+'</small></button>'
   +'<button type="button" class="mj-weg" data-trgw="'+esc(x.id)+'" aria-label="Haal '+esc(x.naam)+' weg bij het team">'+(trZeker==='g'+x.id?'Zeker?':'&times;')+'</button></li>').join('')+'</ul>'
   :'<p class="mj-geen">Nog geen gedeelde trainingen. Bewaar je een training met <b>Delen met team: '+esc(t.team)+'</b> (staat onder het bewaarveld), dan staat hij hier meteen voor alle trainers van '+esc(t.team)+'. Een oudere training deel je bij Mijn trainingen met de knop <b>Team</b>.</p>')
  +'<p class="note">Openen zet een kopie bij je eigen bewaarde trainingen. Wijzig je die, deel hem dan opnieuw met het team.</p>';
}
const seizoenStart=()=>{const d=new Date(),j=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return j+'-08-01';};
// WhatsApp: opent WhatsApp (app of web) met de tekst klaar om te kiezen naar wie
window.vvwWhatsApp=tekst=>{try{window.open('https://wa.me/?text='+encodeURIComponent(tekst),'_blank','noopener');}catch(e){}};
const appLink=()=>location.href.split('#')[0];

// volgende wedstrijd bovenaan, met de wedstrijdpagina (zaal, route, agenda, live stand)
function volgendeW(t){const D=window.HM&&HM.D;if(!D||!Array.isArray(D.p))return null;return D.p.filter(w=>w.team===t.team&&w.t>=Date.now()-2*3600e3).sort((a,b)=>a.t-b.t)[0]||null;}
function wedHtml(t){
 const HM=window.HM;if(!HM||!HM.teams||!HM.teams().includes(t.team))return '';
 const w=volgendeW(t);let v='';try{v=HM.volgBlok?HM.volgBlok(t.team):'';}catch(e){}
 if(!w||!v)return '<p class="note mj-wed">Geen komende wedstrijd gevonden voor '+esc(t.team)+'.</p>';
 let live='';try{const L=HM.LIVE&&HM.LIVE[HM.liveKey(w)];if(L&&L.stand)live=' <b class="mj-live">LIVE '+esc(Array.isArray(L.stand)?L.stand.join('–'):L.stand)+'</b>';}catch(e){}
 return '<div class="mj-wed"><div class="mj-wedk"><b>Volgende wedstrijd</b> · '+aftel(w.t)+live+'</div>'+v+([w.zaal,w.plaats].filter(Boolean).length?'<p class="note" style="margin:4px 0 0">'+esc([w.zaal,w.plaats].filter(Boolean).join(', '))+'</p>':'')+'<div class="mj-act" style="margin:8px 0 0"><button type="button" class="mj-2" data-a="wedpag">Zaal, route en live stand</button>'+(isOuder(t.team)&&(spModus||!alsTrainer())?'':'<button type="button" class="mj-2" data-tab="teg">Over de tegenstander</button>')+'</div></div>';
}

// --- volgende tegenstander (december 2026) ---
// Uit de Nevobo-gegevens (via wedstrijd.js en home.js): plek en vorm, hoe ze hun sets winnen en verliezen,
// eerdere uitslagen tegen hen (met puntenverloop als dat is bijgehouden). Daarnaast eigen scoutingnotities per
// tegenstander in het team (veld scout = {sleutel:{n:naam,x:tekst,d:door,t:tijd}}); bij een gedeeld team zien
// alle trainers van het team ze (team.js voegt per tegenstander samen, nieuwste wint).
const MAXSC=40,MAXST=1000;
const SCOUT_TIPS=['Sterke aanvaller','Snelle midden','Gevaarlijke opslag','Zwakke pass','Goed blok','Klein blok','Veel tips','Sterke verdediging','Lange rally’s','Zwakke opslag'];
let scZeker=null,scOud=false,scDraft=null; // scDraft: {k:tegenstander,x:tekst} zolang er niet bewaard is
const skey=n=>String(n||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const tegVan=w=>{const H=window.HM;return w?(H&&H.isW(w.a)?w.b:w.a):'';};
const kortNaam=n=>{const H=window.HM;return H&&H.isW(n)?(H.isWb(n)?'Woudenberg '+H.teamVan(n):H.teamVan(n)):String(n||'');};
const scoutL=t=>{const o=t&&t.scout&&typeof t.scout==='object'?t.scout:{};return Object.keys(o).filter(k=>o[k]&&o[k].x).map(k=>Object.assign({k},o[k])).sort((a,b)=>(b.t||0)-(a.t||0));};
function scoutVan(t,naam){const o=(t&&t.scout)||{},k=skey(naam);if(o[k])return o[k].x?Object.assign({k},o[k]):null;
 const q=Object.keys(o).find(x=>o[x]&&o[x].x&&(x.endsWith(k)||k.endsWith(x)));return q?Object.assign({k:q},o[q]):null;}
const naamIk=()=>{try{return localStorage.getItem('vvw.account.naam')||'';}catch(e){return '';}};
function bewaarScout(naam,tekst){
 const a=teamsL(),x=a[keuze];if(!x)return;const k=skey(naam);if(!k)return;
 const o=Object.assign({},x.scout&&typeof x.scout==='object'?x.scout:{});
 const bestaand=Object.keys(o).find(q=>q===k||(o[q]&&o[q].x&&(q.endsWith(k)||k.endsWith(q))))||k;
 o[bestaand]={n:String(naam).slice(0,60),x:String(tekst||'').trim().slice(0,MAXST),d:naamIk().slice(0,40),t:Date.now()};
 // maximaal 40 tegenstanders bewaren (lege = verwijderde tellen mee tot ze de oudste zijn)
 const ks=Object.keys(o).sort((p,q)=>(o[q].t||0)-(o[p].t||0));ks.slice(MAXSC).forEach(q=>delete o[q]);
 x.scout=o;x.t=Date.now();bewaarTeams(a);
}
// hoe winnen en verliezen ze hun sets: per setnummer, spannende sets, marge, terugkomen
function setProfiel(res){
 const per=[0,1,2,3,4].map(()=>({w:0,n:0})),P={per,nauw:{w:0,n:0},mw:0,nw:0,mv:0,nv:0,na1V:{n:0,w:0},na1W:{n:0,v:0},sets:0};
 res.forEach(r=>{const ss=(r.sets||[]).map(x=>x.split('-').map(Number)).filter(x=>x.length===2&&!isNaN(x[0]));
  ss.forEach((x,i)=>{const win=x[0]>x[1],d=Math.abs(x[0]-x[1]);P.sets++;if(per[i]){per[i].n++;if(win)per[i].w++;}
   if(d<=3){P.nauw.n++;if(win)P.nauw.w++;}if(win){P.mw+=d;P.nw++;}else{P.mv+=d;P.nv++;}});
  if(ss.length){if(ss[0][0]<ss[0][1]){P.na1V.n++;if(r.u==='W')P.na1V.w++;}else{P.na1W.n++;if(r.u==='V')P.na1W.v++;}}});
 const pc=(a,b)=>b?a/b:0;
 // korte zinnen, alleen als er genoeg sets zijn om iets te zeggen
 const z=[],eerst=per[0],rest=per.slice(1,3).reduce((a,x)=>({w:a.w+x.w,n:a.n+x.n}),{w:0,n:0}),slot=per.slice(3).reduce((a,x)=>({w:a.w+x.w,n:a.n+x.n}),{w:0,n:0});
 if(eerst.n>=3&&rest.n>=3){const d=pc(eerst.w,eerst.n)-pc(rest.w,rest.n);
  if(d>=.2)z.push(['let','Sterk begin: ze winnen '+eerst.w+' van de '+eerst.n+' eerste sets, maar minder van de sets daarna. Zorg dat je scherp begint.']);
  else if(d<=-.2)z.push(['kans','Trage starter: ze verliezen vaak de eerste set ('+(eerst.n-eerst.w)+' van de '+eerst.n+'). Kans om meteen voorsprong te nemen.']);}
 if(slot.n>=3&&(eerst.n+rest.n)>=5){const d=pc(slot.w,slot.n)-pc(eerst.w+rest.w,eerst.n+rest.n);
  if(d>=.2)z.push(['let','Sterk slot: in de vierde en vijfde set winnen ze '+slot.w+' van de '+slot.n+'. Niet verslappen aan het eind.']);
  else if(d<=-.2)z.push(['kans','Zakt weg aan het eind: in de vierde en vijfde set winnen ze maar '+slot.w+' van de '+slot.n+'.']);}
 if(P.nauw.n>=3){const p=pc(P.nauw.w,P.nauw.n);
  if(p>=.65)z.push(['let','Sterk in spannende sets (3 punten verschil of minder): '+P.nauw.w+' van de '+P.nauw.n+' gewonnen.']);
  else if(p<=.35)z.push(['kans','Wankel in spannende sets (3 punten verschil of minder): maar '+P.nauw.w+' van de '+P.nauw.n+' gewonnen. Blijf in de buurt, dan kantelt het vaak.']);}
 if(P.na1V.n>=2&&P.na1V.w/P.na1V.n>=.5)z.push(['let','Komt vaak terug: na verlies van de eerste set wonnen ze toch '+P.na1V.w+' van de '+P.na1V.n+' wedstrijden.']);
 if(P.nw>=4&&P.mw/P.nw>=8)z.push(['let','Als ze een set winnen, is het vaak ruim (gemiddeld '+Math.round(P.mw/P.nw)+' punten verschil).']);
 if(P.nv>=4&&P.mv/P.nv>=8)z.push(['kans','Als ze een set verliezen, is het vaak ruim (gemiddeld '+Math.round(P.mv/P.nv)+' punten verschil): ze kunnen instorten.']);
 P.zinnen=z;return P;
}
function tegHtml(t,sp){
 const HM=window.HM,W=window.VVW_WED;
 const w=volgendeW(t),opp=tegVan(w),sc=opp?scoutVan(t,opp):null;
 let h='';
 if(!w){h+='<p class="mj-geen" style="margin-top:8px">Geen komende wedstrijd gevonden voor '+esc(t.team)+'. Zodra er een wedstrijd in het programma staat, zie je hier alles over de tegenstander.</p>';}
 else{
  const d=new Date(w.t),thuis=HM.isThuis(w),I=W&&W.info?W.info(w,()=>{if(window.mijnVerversen)mijnVerversen();}):null,A=I&&I.A;
  h+='<div class="mj-tg-kop"><div><small>'+esc(HM.dag(d))+' · '+esc(HM.tijd(d))+' · '+(thuis?'thuis':'uit')+'</small><h3>'+esc(kortNaam(opp))+'</h3></div>'
   +'<button type="button" class="mj-klein" data-a="wedpag">Wedstrijdpagina</button></div>';
  // plek en vorm
  const z=A&&A.zij;let plek=z?[z.pos,A.aantal]:null;if(!plek)try{plek=HM.plek(w.team,opp);}catch(e){}
  const vormS=z?z.res.slice(-5).map(r=>r.u).join(''):'';
  h+='<div class="mj-kpi">'+(plek?'<div><b>#'+plek[0]+'</b><span>van '+plek[1]+' in de stand</span></div>':'')
   +(z?'<div><b>'+z.p+'</b><span>punten ('+z.res.length+' gespeeld)</span></div><div><b>'+z.sv+'–'+z.st+'</b><span>sets voor–tegen</span></div>':'')
   +(A&&A.prog?'<div><b>'+Math.round(100*A.prog.winst)+'%</b><span>kans dat wij winnen</span></div>':'')+'</div>';
  if(HM.mini(w.team))h+='<p class="note">Bij de mini’s is er geen stand; hieronder wel eerdere uitslagen en je notities.</p>';
  else if(HM.isBeker(w))h+='<p class="note">Bekerwedstrijd: er is geen gezamenlijke stand, dus geen vorm en setcijfers uit de poule.</p>';
  else if(!I||!I.klaar)h+='<p class="note">Stand en uitslagen van de tegenstander laden&hellip;</p>';
  else if(!z)h+='<p class="note">'+(I.fout?'De stand kon niet worden geladen (geen internet?).':'De tegenstander staat (nog) niet in de stand van deze poule.')+'</p>';
  if(z&&z.res.length){
   const L=z.res.slice(-5).reverse();
   h+='<h3>Vorm: laatste '+L.length+'</h3><div class="mj-tg-vorm hm-vorm">'+HM.bolL(vormS)+'<small>oudste links, nieuwste rechts</small></div><ul class="mj-tg-l">'+L.map(r=>{const tg=A.T[r.teg],ons=tg&&HM.isW(tg.naam);
    return '<li><i class="mj-tg-c '+(r.u==='W'?'w':r.u==='V'?'v':'g')+'">'+r.a+'-'+r.b+'</i><span><b>'+(r.u==='W'?'Won van ':r.u==='V'?'Verloor van ':'Gelijk tegen ')+esc(kortNaam(tg?tg.naam:'?'))+'</b>'+(tg?' <span class="hm-r">#'+tg.pos+'</span>':'')+(ons?' <em class="mj-ons">ons team</em>':'')
     +'<small>'+esc(new Date(r.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'}))+(r.sets.length?' · '+esc(r.sets.join(', ')):'')+'</small></span></li>';}).join('')+'</ul>';
   // sets
   const P=setProfiel(z.res);
   if(P.sets){
    h+='<h3>Zo winnen en verliezen ze sets</h3><div class="mj-bars">'+P.per.map((x,i)=>x.n?'<div><span>Set '+(i+1)+'</span><i><em style="width:'+Math.round(100*x.w/x.n)+'%"></em></i><b>'+x.w+' van '+x.n+'</b></div>':'').join('')
     +(P.nauw.n?'<div><span>Spannend (≤3)</span><i><em style="width:'+Math.round(100*P.nauw.w/P.nauw.n)+'%"></em></i><b>'+P.nauw.w+' van '+P.nauw.n+'</b></div>':'')+'</div>'
     +'<p class="note">Gewonnen sets per setnummer'+(P.nw?'; gewonnen sets gemiddeld met '+Math.round(P.mw/P.nw)+' punten verschil':'')+(P.nv?', verloren sets met '+Math.round(P.mv/P.nv):'')+'.</p>';
    if(P.zinnen.length)h+='<ul class="mj-tg-z">'+P.zinnen.map(([k,x])=>'<li class="'+k+'">'+(k==='kans'?'&#9650; ':'&#9888; ')+esc(x)+'</li>').join('')+'</ul>';
   }
  }
  // eerdere uitslagen tegen hen (hele seizoen, ook beker)
  const D=HM.D,ok=skey(opp),zelfde=n=>{const x=skey(n);return x===ok||x.endsWith(ok)||ok.endsWith(x);};
  const U=D&&Array.isArray(D.u)?D.u.filter(u=>u.team===w.team&&zelfde(HM.isW(u.a)?u.b:u.a)).sort((a,b)=>b.t-a.t):[];
  h+='<h3>Eerder tegen '+esc(kortNaam(opp))+'</h3>';
  if(!U.length)h+='<p class="mj-geen">Dit seizoen nog niet tegen elkaar gespeeld.</p>';
  else h+='<ul class="mj-tg-l mj-tg-u">'+U.map(u=>{const wij=HM.isW(u.a),a=wij?u.sa:u.sb,b=wij?u.sb:u.sa,c=a>b?'w':a<b?'v':'g';
   // setstanden zoals bij de uitslag (eerstgenoemde team eerst), net als de set-blokjes van het puntenverloop
   const sets=String(u.sets||'').split(/,\s*/).filter(Boolean);
   return '<li><i class="mj-tg-c '+c+'" title="'+(c==='w'?'Gewonnen':c==='v'?'Verloren':'Gelijk')+'">'+a+'-'+b+'</i><span><b>'+esc(kortNaam(u.a))+' – '+esc(kortNaam(u.b))+' '+u.sa+'-'+u.sb+'</b> '+HM.bekerTag(u)
    +'<small>'+esc(new Date(u.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'}))+(sets.length?' · '+esc(sets.join(', ')):'')+'</small>'
    +(HM.uitslagVerloop?'<span class="mj-tg-uv">'+HM.uitslagVerloop(u)+'</span>':'')+'</span></li>';}).join('')+'</ul>';
 }
 if(sp)return h+'<p class="note">Stand, vorm en uitslagen: Nevobo (dit seizoen, de poule van de volgende wedstrijd).</p>';
 // scoutingnotities (alleen trainers)
 h+='<h3>Scoutingnotities'+(opp?' over '+esc(kortNaam(opp)):'')+'</h3>';
 if(opp){
  h+='<p class="note">'+(t.gid?'Alle trainers van '+esc(t.team)+' zien en wijzigen deze notities.':'Alleen jij ziet deze notities'+(window.vvwAcc&&vvwAcc.aan&&vvwAcc.aan()?' (ook op je andere apparaten).':'.'))+' Ze blijven bewaard voor de volgende keer tegen dit team.</p>'
   +'<form class="mj-form" id="mjScout" novalidate><textarea name="x" rows="5" maxlength="'+MAXST+'" placeholder="Bijv. nummer 7 slaat hard diagonaal; pass van hun libero is zwak; spelverdeler speelt in nood altijd buiten.">'+esc(scDraft&&scDraft.k===skey(opp)?scDraft.x:sc?sc.x:'')+'</textarea>'
   +'<div class="mj-tg-tips">'+SCOUT_TIPS.map(x=>'<button type="button" data-tip="'+esc(x)+'">+ '+esc(x)+'</button>').join('')+'</div>'
   +'<div class="mj-act" style="margin:0"><button type="submit">Bewaren</button>'+(sc?'<button type="button" class="mj-2" data-a="scweg">'+(scZeker===sc.k?'Zeker weten?':'Notitie wissen')+'</button>':'')+'</div>'
   +(sc?'<p class="note" style="margin:0">Laatst bewaard'+(sc.d?' door '+esc(sc.d):'')+(sc.t?' op '+esc(new Date(sc.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'long'})):'')+'.</p>':'')+'</form>';
 }
 const oud=scoutL(t).filter(x=>!opp||x.k!==(sc&&sc.k));
 if(oud.length)h+='<details class="mj-tg-oud"'+(scOud||!opp?' open':'')+'><summary>Notities over andere tegenstanders ('+oud.length+')</summary><ul class="mj-tg-n">'
  +oud.map(x=>'<li><b>'+esc(kortNaam(x.n))+'</b><small>'+(x.d?esc(x.d)+' · ':'')+esc(new Date(x.t||0).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'}))+'</small><p>'+esc(x.x).replace(/\n/g,'<br>')+'</p></li>').join('')+'</ul></details>';
 return h+'<p class="note">Stand, vorm en uitslagen: Nevobo (dit seizoen, de poule van de volgende wedstrijd).</p>';
}

// --- leerdoelen per speler ---
function doelHtml(t,P){
 const l=LL();if(!t.niv)return '<p class="mj-geen">Kies eerst het niveau van de Leerlijn bij <b>Wijzigen</b>.</p>';
 const R=l?l.rijen(t.niv):[];if(!R.length)return '<p class="mj-geen">De Leerlijn wordt geladen&hellip;</p>';
 const S=P.filter(p=>p.k.length);
 if(!S.length)return '<p class="mj-geen">Nog geen spelervolgkaarten voor dit team. Vul bij Overzicht een kaart in; dan zie je hier per speler welke leerdoelen gehaald zijn.</p>';
 // per speler de nieuwste beoordeling van elk leerdoel (uit alle kaarten, nieuwste eerst)
 const sc=S.map(p=>{const o={};p.k.forEach(k=>Object.keys(k.s||{}).forEach(q=>{if(!(q in o))o[q]=k.s[q];}));return o;});
 let h='<h3 style="margin-top:4px">Leerdoelen '+esc(nivNaam(t.niv))+'</h3><p class="note">Per speler de laatste beoordeling. Gehaald = + of ++. Tik op een naam voor een nieuwe kaart.</p>'
  +'<div class="mj-dw"><table class="mj-doel"><thead><tr><th>Leerdoel</th>'+S.map((p,i)=>'<th class="s"><button type="button" class="mj-nm" data-nk="'+P.indexOf(p)+'">'+esc(p.naam.slice(0,8))+'</button></th>').join('')+'<th class="s">Gehaald</th></tr></thead><tbody>';
 let gr='',tot=0,geh=0;
 R.forEach(([g,x])=>{const q=l.sleutel(g,x);if(g!==gr){gr=g;h+='<tr class="g"><td colspan="'+(S.length+2)+'">'+esc(g)+'</td></tr>';}
  let n=0;h+='<tr><td>'+esc(x)+'</td>'+sc.map(o=>{const v=o[q];if(v==='+'||v==='++')n++;return '<td class="s'+(v in WAARDE?' s'+WAARDE[v]:'')+'">'+esc(v||'')+'</td>';}).join('')+'<td class="s"><b>'+n+'/'+S.length+'</b></td></tr>';tot+=S.length;geh+=n;});
 h+='</tbody></table></div><p class="note">Samen '+geh+' van de '+tot+' leerdoelen gehaald ('+(tot?Math.round(100*geh/tot):0)+'%).</p>';
 return h;
}

// --- opstelling 5-1 per set (mijn-opst.js) ---
let opSet=1,opZeker=0;

// --- scorebord bovenaan Mijn team (front-end 1.1, december 2026) ---
// Grote cijfers (plek, punten, sets, spelers) en de vorm van de laatste wedstrijden, uit de Nevobo-gegevens van home.js.
function onsSets(w){const H=window.HM;const wij=H&&(H.isW(w.a)||(H.isX&&H.isX(w.a)));return wij?[w.sa,w.sb]:[w.sb,w.sa];}
function heldHtml(t,P,sp){
 const H=window.HM,st=seizoenStart(),j=+st.slice(0,4);
 const nm=String(t.team||''),m=/^(.*?)(\s*\d+)$/.exec(nm);
 let h='<div class="mj-held"><div class="mj-lbl">Mijn team · seizoen '+j+'/'+String(j+1).slice(2)+'</div>'
  +'<div class="mj-hk"><h2 class="mj-hn">'+(m?esc(m[1])+'<em>'+esc(m[2])+'</em>':esc(nm))+'</h2>'
  +'<div class="mj-hb">'+(sp?'<button type="button" class="mj-klein" data-a="spwissel">Ander team</button>':'<button type="button" class="mj-klein" data-a="wijzig">Wijzigen</button>'+(t.gid?'':' <button type="button" class="mj-klein" data-a="ontkoppel">'+(form===false?'Zeker weten?':'Ontkoppelen')+'</button>'))+'</div></div>'
  +(t.niv?'<span class="mj-niv">Leerlijn '+esc(((niveaus().find(x=>x.id===t.niv)||{}).naam)||nivNaam(t.niv))+'</span>':'');
 return h+(sp||tab!=='over'?'':cijfersHtml(t,P))+'</div>';
}
// plek, punten, sets en vorm: bij de trainer in de teamkop, bij speler en ouder een eigen blok lager op de pagina (1.92)
function cijfersHtml(t,P){
 const H=window.HM;let h='';
 const tiles=[];
 try{const T=H&&H.S&&H.S.tabel&&H.S.tabel[t.team];if(T){const r=T.rij.find(x=>H.isW(x[1]||'')&&H.teamVan(x[1])===t.team);
  if(r){tiles.push([r[0]+'<em>e</em>','plek van '+T.rij.length]);tiles.push([esc(r[3]??'–'),'punten']);
   const sv=+r[4]||0,sa=+r[5]||0;if(sv+sa)tiles.push([Math.round(100*sv/(sv+sa))+'<em>%</em>','sets gewonnen']);}}}catch(e){}
 const U=(H&&H.D&&Array.isArray(H.D.u)?H.D.u:[]).filter(w=>w.team===t.team&&isFinite(w.sa)&&isFinite(w.sb)).sort((a,b)=>a.t-b.t);
 if(!tiles.length&&U.length){const g=U.filter(w=>{const o=onsSets(w);return o[0]>o[1];}).length;tiles.push([g+'<em>/'+U.length+'</em>','gewonnen']);}
 if(P.length)tiles.push([P.length,'spelers']);
 else if(U.length&&tiles.length<4){const g=U.filter(w=>{const o=onsSets(w);return o[0]>o[1];}).length;if(!tiles.some(x=>x[1]==='gewonnen'))tiles.push([g+'<em>/'+U.length+'</em>','wedstrijden gewonnen']);}
 if(tiles.length)h+='<div class="mj-stats">'+tiles.slice(0,4).map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
 // vorm: laatste 8 wedstrijden als staafjes boven (gewonnen) en onder (verloren) de lijn
 const V=U.slice(-8);
 if(V.length){
  const bars=V.map(w=>{const o=onsSets(w),d=o[0]-o[1],teg=H.isW(w.a)?w.b:w.a,win=d>0;
   return '<li class="'+(win?'w':'v')+'" style="--h:'+Math.max(1,Math.abs(d))+'" title="'+esc((win?'Gewonnen ':'Verloren ')+o[0]+'-'+o[1]+' tegen '+teg+' ('+H.dag(new Date(w.t))+')')+'"><i></i><b>'+(win?'W':'V')+'</b><span>'+o[0]+'-'+o[1]+'</span></li>';}).join('');
  h+='<div class="mj-vorm"><div class="mj-vk"><b>Vorm</b><span>laatste '+V.length+' wedstrijden, setstand</span></div><ol class="mj-vb" aria-label="Vorm: '+esc(V.map(w=>{const o=onsSets(w);return (o[0]>o[1]?'gewonnen ':'verloren ')+o[0]+'-'+o[1];}).join(', '))+'">'+bars+'</ol></div>';
 }
 return h;
}

// ---------- team koppelen of wijzigen ----------
function teamOpties(huidig){
 const HM=window.HM,club=HM&&HM.teams?HM.teams().filter(t=>!(HM.extraTeam&&HM.extraTeam(t))):[];
 const l=LL(),kt=[];(l?l.kaarten():[]).forEach(k=>{const t=(k.team||'').trim();if(t&&!kt.some(x=>zelfdeTeam(x,t))&&!club.some(x=>zelfdeTeam(x,t)))kt.push(t);});
 const o=t=>'<option'+(t===huidig?' selected':'')+'>'+esc(t)+'</option>';
 return '<option value="">Kies je team</option>'+(club.length?'<optgroup label="Teams van de club">'+club.map(o).join('')+'</optgroup>':'')
  +(kt.length?'<optgroup label="Teamnamen op je spelervolgkaarten">'+kt.map(o).join('')+'</optgroup>':'')+'<option value="__ander">Andere naam&hellip;</option>';
}
function formHtml(){
 const t=form.wijzig!=null?teamsL()[form.wijzig]:null,N=niveaus();
 return '<form class="mj-form" id="mjForm" novalidate><label>Team<select name="t"'+(t&&t.gid?' disabled title="Gekoppeld door de beheerder"':'')+'>'+teamOpties(t?t.team:'')+'</select></label>'
  +'<label id="mjAnder" hidden>Naam van het team<input name="a" maxlength="40" placeholder="Bijv. MB 1"></label>'
  +'<label>Niveau van de Leerlijn<select name="n">'+(N.length?'<option value="">Kies het niveau</option>'+N.map(n=>'<option value="'+esc(n.id)+'"'+(t&&t.niv===n.id?' selected':'')+'>'+esc(n.naam)+'</option>').join(''):'<option value="">(Leerlijn wordt geladen)</option>')+'</select></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">'+(t?'Bewaren':'Koppelen')+'</button>'+(teamsL().length||form.wijzig!=null?'<button type="button" class="mj-2" data-a="annuleer">Annuleren</button>':'')+'</div></form>';
}
// ---------- trainer: spelers van het team (december 2026, spelers.js) ----------
// Aanmeldingen van spelers goedkeuren of weigeren, toegang intrekken, en kiezen wat de spelers zien: een bericht en
// eventueel de opstelling per set. Spelers zien nooit spelervolgkaarten, leerdoelen, scouting of trainingen.
let splGehaald={},splZeker=null,opSpT=null;
// deelt de trainer de opstelling met de spelers, dan na een wijziging (na 2 s rust) vanzelf bijwerken
function opSpelers(x){const S=SV();if(!x||!x.gid||!S)return;const i=S.info(x.team);if(!i||!i.opst)return;clearTimeout(opSpT);opSpT=setTimeout(()=>{S.deel(x.team,{bericht:i.bericht||'',opst:opstVoorSpelers(x)}).catch(()=>{});},2000);}
const opstVoorSpelers=t=>({opst:t.opst||{},opst2:t.opst2||{},opst3:t.opst3||{},opst4:t.opst4||{},opstR:t.opstR||{}});
// speler-links (december 2026): wie zo'n link opent en inlogt wordt meteen speler van het team (zonder akkoord) en komt in de spelerslijst
let slGehaald={};
function slHtml(t){
 const S=SV();if(!S||!S.spelerLinks)return '';
 const L=S.spelerLinks(t.team);
 if(!L&&!slGehaald['l'+t.team]){slGehaald['l'+t.team]=1;S.laadSpelerLinks(t.team);}
 const dt=x=>{const d=new Date(x);return isNaN(d)?'':d.toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'});};
 const jg=jeugdT(t.team),dg=S.LINKDAGEN||30;
 let h='<h3>Uitnodigingslink (meteen erbij, zonder akkoord)</h3><p class="note" style="margin-top:0">Wie deze link opent, inlogt en zijn voornaam invult, hoort meteen bij '+esc(t.team)+(jg?' als speler, of met een ouder-link als ouder (met de naam van het kind)':' als speler')+'. Jij hoeft niets goed te keuren.'+(jg?' Opent een ouder de speler-link, dan vult die de naam van het kind in en staat eerst bij Aanmeldingen.':'')+' Een link werkt '+dg+' dagen. Zet hem alleen in de besloten team- of oudergroep; hoort iemand er niet bij, trek dan de link in én haal hem weg met Toegang intrekken (anders kan hij met de link terug).</p>';
 if(L&&L.fout==='regels')return h+'<p class="note" style="color:#c0392b">Uitnodigingslinks staan nog niet aan.</p>';
 const lijst=L&&L.l?L.l:[];
 if(lijst.length)h+='<ul class="mj-tg-l mj-spl">'+lijst.map(u=>{const oud=S.linkVerlopen&&S.linkVerlopen(u.tijd),tot=S.linkTot?S.linkTot(u.tijd):0;
  return '<li><span><b>'+(u.rol==='ouder'?'Ouder-link':'Speler-link')+'</b><small>'+(oud?'verlopen':'werkt tot '+esc(dt(tot)))+' · gemaakt '+esc(dt(u.tijd))+(u.door?' door '+esc(u.door):'')+'</small></span><span class="mj-spk">'+(oud?'':'<button type="button" class="mj-klein mj-ok" data-slw="'+esc(u.code)+'" data-slr="'+esc(u.rol||'speler')+'">Delen</button>'+(window.vvwMail?vvwMail.knop('speler',u.code,t.team,u.rol,'mj-klein'):''))+'<button type="button" class="mj-klein" data-slx="'+esc(u.code)+'">'+(splZeker==='sl'+u.code?'Zeker weten?':oud?'Weghalen':'Intrekken')+'</button></span></li>';}).join('')+'</ul>';
 return h+'<div class="mj-act" style="margin-top:0"><button type="button" class="mj-2" data-a="slmaak">Nieuwe speler-link</button>'+(jg?'<button type="button" class="mj-2" data-a="olmaak">Nieuwe ouder-link</button>':'')+'</div>';
}
// trainer: spelers die via een speler-link of de seizoenswissel (seizoen.js) kwamen komen vanzelf in de spelerslijst (de lijst met voornamen van het team)
let autoKlaar={};
function autoSpelers(t){
 const S=SV();if(!S||!t||autoKlaar[t.team])return;autoKlaar[t.team]=1;
 S.laadLijst(t.team).then(l=>{
  if(!Array.isArray(l))return;const a=teamsL(),i=a.findIndex(x=>x.team===t.team);if(i<0)return;const x=a[i];
  const nwNaam=naamGewijzigd(x,l);
  const heeft=new Set([...(Array.isArray(x.spelers)?x.spelers:[]).map(n=>String(n).trim().toLowerCase()),...spelers(x).map(p=>p.naam.toLowerCase())]);
  const nieuw=l.filter(r=>r.status==='ok'&&r.rol!=='ouder'&&(r.door==='Speler-link'||r.door==='Seizoenswissel')&&r.naam&&!heeft.has(r.naam.trim().toLowerCase()));
  if(!nieuw.length&&!nwNaam)return;x.spelers=Array.isArray(x.spelers)?x.spelers:[];
  nieuw.forEach(r=>{if(x.spelers.length<MAXS&&!x.spelers.some(n=>String(n).trim().toLowerCase()===r.naam.trim().toLowerCase()))x.spelers.push(r.naam.trim());});
  x.t=Date.now();bewaarTeams(a);if(nwNaam)opSpelers(x);teken();
 }).catch(()=>{});
}
// een speler verbeterde zijn voornaam (spelers.js zetNaam): oude naam vervangen in de spelerslijst en de opstelling per set.
// Heeft een ander in het team die oude naam, dan blijft alles staan. true = er is iets veranderd
function naamGewijzigd(x,l){
 const kl=n=>String(n).trim().toLowerCase(),lid=l.filter(r=>r.status==='ok'&&r.rol!=='ouder'&&r.naam);let anders=false;
 lid.filter(r=>r.was).forEach(r=>r.was.split('|').forEach(oud=>{
  if(!oud||oud===r.naam||lid.some(y=>y!==r&&kl(y.naam)===kl(oud)))return;
  if(Array.isArray(x.spelers)&&x.spelers.some(n=>kl(n)===kl(oud)&&n!==r.naam)){const S=new Set();anders=true;
   x.spelers=x.spelers.map(n=>kl(n)===kl(oud)?r.naam:n).filter(n=>!S.has(kl(n))&&S.add(kl(n)));}
  [1,2,3,4].forEach(n=>{const o=x[opKey(n)];if(!o)return;for(const k in o)if(kl(o[k])===kl(oud)&&o[k]!==r.naam){x[opKey(n)]=Object.assign({},x[opKey(n)],{[k]:r.naam});anders=true;}});
 }));
 return anders;
}
// je naam is nog geraden uit je e-mailadres (accounts van vóór december 2026): vraag of hij klopt
let nmTyp=null; // wat er getypt is: Mijn tekent zichzelf opnieuw als er gegevens binnenkomen
function naamVraag(){
 const A=window.vvwAcc;if(!A||!A.gebruiker()||A.eigenNaam())return '';
 const a=(spAanm()||[]).find(x=>x.naam&&x.naam===A.voornaam());if(!a)return '';
 return '<form class="mj-spa mj-form" id="mjNaam" novalidate><b>Klopt je voornaam?</b><p>Bij '+esc(a.team)+' sta je als '+esc(a.naam)+'. Die naam komt uit je e-mailadres.</p><label>Je voornaam<input name="n" maxlength="40" autocomplete="given-name" value="'+esc(nmTyp===null?a.naam:nmTyp)+'"></label><div class="mj-act" style="margin:0"><button type="submit">Opslaan</button></div></form>';
}
function splHtml(t){
 const S=SV();if(!S)return '<p class="mj-geen">Even laden&hellip;</p>';
 const L=S.lijst(t.team),i=S.info(t.team)||{};
 if(L&&Date.now()-L.t>60e3&&!splGehaald['v'+t.team]){splGehaald['v'+t.team]=1;S.laadLijst(t.team).then(()=>{splGehaald['v'+t.team]=0;});}
 let h='<h3 style="margin-top:4px">Spelers van '+esc(t.team)+'</h3><p class="note">Spelers loggen in, kiezen bij Mijn team hun team en melden zich aan. Na jouw akkoord zien ze hieronder wat je met ze deelt.</p>';
 if(!L)return h+'<p class="mj-geen">Aanmeldingen laden&hellip;</p>';
 if(L.fout)h+='<p class="note" style="color:#c0392b">'+(L.fout==='regels'?'Aanmelden van spelers staat nog niet aan.':'Laden lukte niet (geen internet?).')+'</p>';
 const N=L.l.filter(a=>a.status==='nieuw'),OK=L.l.filter(a=>a.status==='ok'),NEE=L.l.filter(a=>a.status==='nee');
 const dt=x=>{const d=new Date(x);return isNaN(d)?'':d.toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'short'});};
 const dub=S.dubbelNr?S.dubbelNr(OK.filter(a=>a.rol!=='ouder')):new Set();
 const nrIn=a=>a.rol==='ouder'?'':'<div class="mj-nrw"><label class="mj-nrl">Nr<input class="mj-nrin" data-nrid="'+esc(a.id)+'" inputmode="numeric" maxlength="2" value="'+esc(a.nr||'')+'" placeholder="-" aria-label="Rugnummer van '+esc(a.naam||'speler')+'"></label>'+'<small class="mj-nrs" data-nrs="'+esc(a.id)+'"></small></div>'+(a.nr&&a.status==='ok'&&dub.has(a.nr)?'<small class="mj-nrd">dubbel</small>':'');
 const rij=(a,knop)=>'<li><span><b>'+esc(a.naam||'(geen naam)')+'</b><small>'+(a.rol==='ouder'?'ouder'+(a.kind?' van '+esc(a.kind):'')+' · ':'')+(a.status==='nieuw'?'aangemeld ':a.status==='ok'?'akkoord ':'geweigerd ')+esc(dt(a.tijd))+(a.door&&a.status!=='nieuw'?' · '+esc(a.door):'')+'</small></span>'+nrIn(a)+knop+'</li>';
 h+='<h3>Aanmeldingen'+(N.length?' ('+N.length+')':'')+'</h3>'+(N.length?'<ul class="mj-tg-l mj-spl">'+N.map(a=>rij(a,'<span class="mj-spk"><button type="button" class="mj-klein mj-ok" data-spok="'+esc(a.id)+'">Akkoord</button><button type="button" class="mj-klein" data-spnee="'+esc(a.id)+'">Weigeren</button></span>')).join('')+'</ul>':'<p class="mj-geen">Geen nieuwe aanmeldingen.</p>');
 const okL=A=>'<ul class="mj-tg-l mj-spl">'+A.map(a=>rij(a,'<button type="button" class="mj-klein" data-spweg="'+esc(a.id)+'">'+(splZeker===a.id?'Zeker weten?':'Toegang intrekken')+'</button>')).join('')+'</ul>';
 const OKS=OK.filter(a=>a.rol!=='ouder'),OKO=OK.filter(a=>a.rol==='ouder'),jg=jeugdT(t.team);
 h+='<h3>Spelers met toegang'+(OKS.length?' ('+OKS.length+')':'')+'</h3>'+(OKS.length?okL(OKS):'<p class="mj-geen">Nog niemand.</p>');
 h+='<div class="mj-act" style="margin-top:0"><button type="button" data-a="teamlink">Teamlink delen'+(jg?' (spelers en ouders)':' (spelers)')+'</button></div>'
  +'<p class="note" style="margin-top:0">Met deze link (zonder code) staat wie zich aanmeldt eerst bij Aanmeldingen en geef jij akkoord. Wil je dat niet, deel dan hieronder een uitnodigingslink: daarmee hoort iemand er meteen bij.</p>';
 h+=slHtml(t);
 if(jg)h+='<h3>Ouders met toegang'+(OKO.length?' ('+OKO.length+')':'')+'</h3>'+(OKO.length?okL(OKO):'<p class="mj-geen">Nog geen ouders.</p>')
  +'<p class="note" style="margin-top:0">Ouders zien het programma, de stand, Rijden &amp; wassen en wat je hieronder deelt. Nooit spelervolgkaarten, leerdoelen, scouting of trainingen.</p>'
  +'<div class="mj-act" style="margin-top:0"><button type="button" data-a="ouderlink">Link voor ouders delen</button></div>'
  +'<p class="note" style="margin-top:0">Met deze link geef jij eerst akkoord. Zonder akkoord: maak bij Uitnodigingslink een ouder-link.</p>';
 if(NEE.length)h+='<details class="mj-tg-oud"><summary>Geweigerd ('+NEE.length+')</summary><ul class="mj-tg-l mj-spl">'+NEE.map(a=>rij(a,'<span class="mj-spk"><button type="button" class="mj-klein" data-spok="'+esc(a.id)+'">Toch akkoord</button><button type="button" class="mj-klein" data-spweg="'+esc(a.id)+'">'+(splZeker===a.id?'Zeker weten?':'Verwijderen')+'</button></span>')).join('')+'</ul></details>';
 // andere trainers van dit team uitnodigen
 const U=S.uitnodigingen?S.uitnodigingen(t.team):null;
 if(S.laadUit&&!U&&!splGehaald['u'+t.team]){splGehaald['u'+t.team]=1;S.laadUit(t.team);}
 const tr=(TM()&&TM().info(t.gid).trainers||[]).filter(Boolean);
 h+='<h3>Trainers van '+esc(t.team)+'</h3>'+(tr.length?'<p class="note" style="margin-top:0">'+esc(tr.join(', '))+'</p>':'')
  +'<p class="note" style="margin-top:0">Nodig een (assistent-)trainer uit. Wie de link opent en inlogt, is meteen trainer van '+esc(t.team)+' en ziet dezelfde spelers, kaarten en trainingen. Een link werkt 14 dagen en één keer.</p>'
  +'<form class="mj-add" id="mjUit" novalidate><input name="n" maxlength="60" placeholder="Naam van de trainer" aria-label="Naam van de trainer" autocomplete="off"><button type="submit">Uitnodigen</button></form>';
 if(U&&U.fout)h+='<p class="note" style="color:#c0392b">'+(U.fout==='regels'?'Uitnodigen staat nog niet aan.':'Laden lukte niet (geen internet?).')+'</p>';
 if(U&&U.l.length)h+='<ul class="mj-tg-l mj-spl" style="margin-top:6px">'+U.l.map(u=>'<li><span><b>'+esc(u.naam||'(geen naam)')+'</b><small>uitgenodigd '+esc(dt(u.tijd))+(u.door?' door '+esc(u.door):'')+' · nog niet gebruikt</small></span><span class="mj-spk"><button type="button" class="mj-klein" data-uitw="'+esc(u.code)+'">Opnieuw delen</button>'+(window.vvwMail?vvwMail.knop('trainer',u.code,t.team,'trainer','mj-klein'):'')+'<button type="button" class="mj-klein" data-uitx="'+esc(u.code)+'">'+(splZeker==='u'+u.code?'Zeker weten?':'Intrekken')+'</button></span></li>').join('')+'</ul>';
 h+='<h3>Delen met je spelers'+(jeugdT(t.team)?' en ouders':'')+'</h3><form class="mj-form" id="mjSpDeel" novalidate><label>Bericht voor je spelers'+(jeugdT(t.team)?' en ouders':'')+'<textarea name="b" rows="3" maxlength="1000" placeholder="Bijv. zaterdag 15:45 verzamelen bij de zaal, witte shirts mee.">'+esc(i.bericht||'')+'</textarea></label>'
  +'<label class="mj-chk"><input type="checkbox" name="o"'+(i.opst?' checked':'')+'> Opstelling per set tonen (wordt vanzelf bijgewerkt als je hem aanpast)</label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">Delen</button></div></form>'
  +(i.door?'<p class="note">Laatst gedeeld door '+esc(i.door)+(i.tijd?' op '+esc(dt(i.tijd)):'')+'.</p>':'')
  +'<p class="note">Spelers zien alleen dit bericht en, als je dat aanvinkt, de opstelling. Spelervolgkaarten, leerdoelen, scoutingnotities en trainingen zien ze nooit.</p>';
 return h;
}

// ---------- spelersversie (december 2026) ----------
// Wie geen officiële trainer is (bijv. een speler of ouder), kiest bij Mijn team zelf zijn team. Dat staat alleen op
// het apparaat (vvw.spelerteam, gaat niet mee in een account) en er wordt niets over de speler bewaard. Hij ziet alleen
// openbare Nevobo-gegevens: volgende wedstrijd, stand en vorm, programma en uitslagen (met puntenverloop) en de
// tegenstander zonder scoutingnotities. Spelers, spelervolgkaarten, leerdoelen, opstelling en trainingen blijven voor trainers.
const SPK='vvw.spelerteam',SPTABS=[['over','Overzicht'],['prog','Programma'],['stand','Stand'],['teg','Tegenstander'],['oefen','Oefenen']];
let spWie='',spForm=false,spSet=1,spGehaald={};
const SV=()=>window.vvwSpelers||null;
const ingelogdNu=()=>{try{return !!(window.vvwAcc&&vvwAcc.aan());}catch(e){return false;}};
// stap 2 (december 2026): ingelogde spelers melden zich aan bij hun team; na akkoord van de trainer zien ze wat de
// trainer met de spelers deelt (spelers.js): een bericht en eventueel de opstelling per set.
function spStatus(naam){
 const S=SV();if(!S)return {status:'geen-js'};
 if(!ingelogdNu())return {status:'uit'};
 if(!spGehaald[naam]){spGehaald[naam]=1;S.vernieuw(naam);}
 return S.status(naam);
}
const isOuder=naam=>{const S=SV();if(!S||!S.jeugd(naam))return false;const r=(S.status(naam)||{}).rol;return r?r==='ouder':S.rolIk()==='ouder';};
const INLOG='<div class="mj-act" style="margin:0"><button type="button" data-a="login">Inloggen</button></div>';
function aanmeldHtml(naam,st){
 let kop='<div class="mj-spa"><b>Van je trainer</b>';
 // jeugd en mini's: eerst vragen wie zich aanmeldt. Anders staat een ouder die niets kiest als speler in het team, zonder naam van het kind
 const S=SV(),open=st.status==='geen'&&st.bevestigd!==false&&st.fout!=='regels'&&S&&S.jeugd(naam),ou=isOuder(naam);
 if(open){
  const gekozen=ou||spWie===naam,wie='<div class="mj-chips" role="group" aria-label="Wie ben je">'+[['speler','Ik ben speler'],['ouder','Ik ben ouder van een speler']].map(([r,n])=>'<button type="button" data-spwie="'+r+'" aria-pressed="'+(gekozen&&(r==='ouder')===ou)+'">'+n+'</button>').join('')+'</div>';
  if(!gekozen)return kop+'<p>Meld je aan bij '+esc(naam)+'. Speel je zelf, of ben je de ouder van een speler?</p>'+wie+'</div>';
  kop+=wie;
 }
 if(ou)return ouderAanHtml(naam,st,kop);
 if(st.status==='geen-js')return '';
 if(st.status==='uit')return kop+'<p>Log in en meld je aan bij '+esc(naam)+'. Dan zie je ook de trainingen en berichten van je trainer.</p>'+INLOG+'</div>';
 if(st.fout==='regels'&&st.status!=='ok'&&st.status!=='nieuw')return kop+'<p class="mj-geen">Aanmelden bij je team is nog niet beschikbaar.</p></div>';
 if(st.status==='onbekend')return kop+'<p class="mj-geen">Even kijken of je al bent aangemeld&hellip;</p></div>';
 if(st.status==='nieuw')return kop+'<p>&#9203; Je aanmelding bij '+esc(naam)+(st.naam?' (als '+esc(st.naam)+')':'')+' wacht op akkoord van je trainer.</p>'+(window.vvwAkkoord?vvwAkkoord.html():'')+'<div class="mj-act" style="margin:0"><button type="button" class="mj-2" data-a="spaf">Aanmelding intrekken</button></div></div>';
 if(st.status==='nee')return kop+'<p>Je trainer heeft je aanmelding bij '+esc(naam)+' niet goedgekeurd. Klopt dat niet? Vraag het je trainer.</p><div class="mj-act" style="margin:0"><button type="button" class="mj-2" data-a="spaf">Aanmelding verwijderen</button></div></div>';
 if(st.status==='ok')return ''; // bij akkoord is de kaart overbodig: tabblad Team staat in de tabbalk
 if(st.bevestigd===false)return kop+'<p>Bevestig eerst je e-mailadres met de link in de mail die je kreeg. Daarna kun je je hier aanmelden bij '+esc(naam)+'.</p>'+(window.vvwAcc&&vvwAcc.mailHulp?vvwAcc.mailHulp():'')+'</div>';
 const vn=(window.vvwAcc&&vvwAcc.eigenNaam())||''; // leeg als we alleen het e-mailadres kennen
 return kop+'<p>Meld je aan bij '+esc(naam)+'. Je trainer ziet je voornaam en geeft akkoord. Daarna zie je hier de opstelling en berichten van je trainer.</p>'
  +'<form class="mj-form" id="mjSpAan" novalidate><label>Je voornaam<input name="n" maxlength="40" autocomplete="given-name" value="'+esc(vn)+'"></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">Aanmelden bij '+esc(naam)+'</button></div></form>'
  +'<p class="note" style="margin:6px 0 0">Bewaard worden alleen je voornaam en je team. Ben je jonger dan 16, laat dan een ouder meekijken.</p></div>';
}
function ouderAanHtml(naam,st,kop){
 if(st.status==='geen-js')return '';
 if(st.status==='uit')return kop+'<p>Log in en meld je aan als ouder bij '+esc(naam)+'. Dan zie je ook rijden en wassen en berichten van de trainer.</p>'+INLOG+'</div>';
 if(st.fout==='regels'&&st.status!=='ok'&&st.status!=='nieuw')return kop+'<p class="mj-geen">Aanmelden als ouder is nog niet beschikbaar.</p></div>';
 if(st.status==='onbekend')return kop+'<p class="mj-geen">Even kijken of je al bent aangemeld&hellip;</p></div>';
 const wie=st.naam?' (als '+esc(st.naam)+(st.kind?', ouder van '+esc(st.kind):'')+')':'';
 if(st.status==='nieuw')return kop+'<p>&#9203; Je aanmelding bij '+esc(naam)+wie+' wacht op akkoord van de trainer.</p>'+(window.vvwAkkoord?vvwAkkoord.html():'')+'<div class="mj-act" style="margin:0"><button type="button" class="mj-2" data-a="spaf">Aanmelding intrekken</button></div></div>';
 if(st.status==='nee')return kop+'<p>De trainer heeft je aanmelding bij '+esc(naam)+' niet goedgekeurd. Klopt dat niet? Vraag het de trainer.</p><div class="mj-act" style="margin:0"><button type="button" class="mj-2" data-a="spaf">Aanmelding verwijderen</button></div></div>';
 if(st.status==='ok')return ''; // rw en trn staan al als tabblad in de tabbalk
 if(st.bevestigd===false)return kop+'<p>Bevestig eerst je e-mailadres met de link in de mail die je kreeg. Daarna kun je je hier aanmelden bij '+esc(naam)+'.</p>'+(window.vvwAcc&&vvwAcc.mailHulp?vvwAcc.mailHulp():'')+'</div>';
 const vn=(window.vvwAcc&&vvwAcc.eigenNaam())||''; // leeg als we alleen het e-mailadres kennen
 return kop+'<p>Meld je aan als ouder bij '+esc(naam)+'. De trainer ziet jouw voornaam en die van je kind en geeft akkoord. Daarna geef je hier op wanneer je kunt rijden of wassen.</p>'
  +'<form class="mj-form" id="mjSpAan" novalidate><label>Je voornaam<input name="n" maxlength="40" autocomplete="given-name" value="'+esc(vn)+'"></label>'
  +'<label>Voornaam van je kind<input name="k" maxlength="40" autocomplete="off" placeholder="Twee kinderen in het team? Bijv. Anna en Bo"></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">Aanmelden als ouder</button></div></form>'
  +'<p class="note" style="margin:6px 0 0">Bewaard worden alleen jouw voornaam, die van je kind en het team.</p></div>';
}
// ---------- rijden & wassen (december 2026, alleen jeugd en mini's; spelers.js teamhulp) ----------
// Per speeldag (bij mini's is een toernooidag één regel) een kaartje met Rijden (alleen bij uit) en Wassen.
// Ouders en spelers met akkoord schrijven zich in; de trainer ziet de gaten in rood, haalt weg en zet zelf iemand erbij.
let rwGehaald={},rwZeker=null,rwNu=null,rwReis={};
// aanwezig: mini's 20 minuten, jeugd 50 minuten voor de eerste wedstrijd van de dag (Yannick, 13-12).
// Vertrek De Camp: de trainer vult hem in, of een schatting: hemelsbreed x 1,3 met gemiddeld 60 km/u plus 5 minuten, naar boven op 5 min.
const rwMini=n=>/^(l\d|n\d|cmv)/i.test(String(n||'').trim());
const hhmm=d=>d.toLocaleTimeString('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'});
function rwZaal(w){const V=window.VVW_WED;if(!V||!V.zaal)return null;const k=w.t+'|'+w.team;if(k in rwReis)return rwReis[k];rwReis[k]=null;
 V.zaal(w).then(z=>{rwReis[k]=z;if(z&&window.mijnVerversen)mijnVerversen();}).catch(()=>{});return null;}
function rwTijden(team,k,W,hulp){
 const H=window.HM,eerste=W[0],uit=W.some(w=>!H.isThuis(w)),aanw=new Date(eerste.t-(rwMini(team)?20:50)*60e3),eigen=hulp&&hulp.v&&hulp.v[k];
 const r={aanw:hhmm(aanw),uit,vertrek:'',ca:false,min:0};
 if(uit){if(eigen)r.vertrek=eigen;else{const z=rwZaal(eerste);if(z&&z.km!=null){r.min=Math.ceil((z.km*1.3+5)/5)*5;r.vertrek=hhmm(new Date(Math.floor((aanw.getTime()-r.min*60e3)/300e3)*300e3));r.ca=true;}}}
 return r;
}
function rwTijdHtml(team,k,W,hulp,tr){
 const r=rwTijden(team,k,W,hulp);
 let s='<p class="mj-rwt">Aanwezig <b>'+r.aanw+'</b>'+(r.vertrek?' · Vertrek De Camp <b>'+(r.ca?'ca. ':'')+r.vertrek+'</b>'+(r.ca?' <small>(ca. '+r.min+' min rijden)</small>':''):'')+'</p>';
 if(tr&&r.uit)s+='<form class="mj-rwv" data-rwv="'+k+'" novalidate><label>Vertrektijd De Camp <input type="time" name="v" value="'+esc((hulp&&hulp.v&&hulp.v[k])||'')+'"></label><button type="submit" class="mj-klein">Bewaar</button></form>';
 return s;
}
// Je eigen beurt in je agenda. Rijden: van vertrek tot de geschatte thuiskomst (laatste wedstrijd + 2 uur + de reis). Wassen heeft geen
// vaste tijd: een afspraak voor de hele dag, die je agenda niet bezet houdt. Ook voor Jouw beurten (rooster.js).
async function rwAgenda(team,id){
 const S=SV(),H=window.HM,a=((S.hulp(team)||{}).l||[]).find(x=>x.id===id),D=a&&rwDagen(team,60).find(([k])=>k===a.w);
 if(!D){melding('Deze speeldag staat niet meer in het programma');return;}
 const [k,W]=D,eerste=W[0],laatste=W[W.length-1],rij=a.soort==='rij';
 if(rij&&!S.info(team))await S.leesInfo(team).catch(()=>{});
 const hulp=(S.info(team)||{}).hulp;
 // de reistijd kan nog onderweg zijn: kort op wachten, anders begint de afspraak bij aanwezig zijn
 if(rij&&!(hulp&&hulp.v&&hulp.v[k])&&window.VVW_WED&&VVW_WED.zaal){const z=await Promise.race([VVW_WED.zaal(eerste).catch(()=>null),new Promise(r=>setTimeout(r,2500))]);if(z)rwReis[eerste.t+'|'+eerste.team]=z;}
 const tt=rwTijden(team,k,W,hulp),m=x=>{const [u,n]=x.split(':').map(Number);return u*60+n;},reis=tt.vertrek?Math.max(0,m(tt.aanw)-m(tt.vertrek)):0,klaar=laatste.t+120*60e3;
 const tekst=W.map(w=>H.tijd(new Date(w.t))+' '+(H.isThuis(w)?'thuis':'uit')+' tegen '+kortNaam(tegVan(w))).join('\n');
 const o={id:'rw-'+a.id,plek:[eerste.zaal,eerste.plaats].filter(Boolean).join(', ')};
 agendaBestand([Object.assign(o,rij
  ?{van:eerste.t-((rwMini(team)?20:50)+reis)*60e3,tot:klaar+reis*60e3,titel:'Rijden volleybal '+team,tekst:(tt.vertrek?'Vertrek De Camp '+(tt.ca?'ca. ':'')+tt.vertrek+'\n':'')+'Aanwezig '+tt.aanw+(a.plek?'\nJij neemt '+a.plek+(a.plek===1?' speler':' spelers')+' mee':'')+'\n'+tekst}
  :{dag:k,titel:'Shirts wassen '+team,tekst:'Neem na de wedstrijd de shirts mee.\n'+tekst})],(rij?'rijden-':'wassen-')+norm(team)+'-'+k);
 melding('Klaar voor je agenda');
}
window.vvwRwAgenda=rwAgenda;
function rwDagen(team,n){const S=SV(),m=new Map();spKomend({team}).forEach(w=>{const k=S.wKey(w);if(!k)return;if(!m.has(k))m.set(k,[]);m.get(k).push(w);});return Array.from(m.entries()).slice(0,n||12);}
function rwStand(team,k,W,L,nodig){const H=window.HM,uit=W.some(w=>!H.isThuis(w)),E=(L?L.l:[]).filter(a=>a.w===k),R=E.filter(a=>a.soort==='rij'),Wa=E.filter(a=>a.soort==='was'),pl=R.reduce((s,a)=>s+(a.plek||0),0);
 return {uit,R,Wa,pl,rijOk:!uit||pl>=nodig,wasOk:Wa.length>0};}
function rwLaad(team){const S=SV(),L=S.hulp(team);if((!L||Date.now()-L.t>60e3)&&!rwGehaald[team]){rwGehaald[team]=1;S.laadHulp(team).then(()=>{rwGehaald[team]=0;});}return L;}
// Plekken nodig bij uit: wat de trainer heeft ingevuld. Anders een schatting: de spelers en kinderen van ouders in de app (dubbele namen
// één keer), maar minstens genoeg om te kunnen spelen: 4 bij de mini's, 6 bij de jeugd. Zonder dat minimum leek 4 van de 4 al genoeg (30-12).
const rwNamen={},rwIngevuld=i=>(i&&i.hulp&&+i.hulp.p)||0;
function rwNodig(team,i){
 const p=rwIngevuld(i),S=SV(),c=rwNamen[team];
 if(S&&S.hulp(team)&&S.laadNamen&&(!c||(c.fout&&Date.now()-c.t>60e3))){const r=rwNamen[team]={n:0,t:Date.now()};
  Promise.all([S.leesInfo(team).catch(()=>{}),S.laadNamen(team).then(l=>{r.n=new Set(l.map(a=>String(a.n).trim().toLowerCase())).size;}).catch(()=>{r.fout=1;r.t=Date.now();})]).then(()=>{if(window.mijnVerversen)mijnVerversen();});}
 return p||Math.max(rwMini(team)?4:6,(rwNamen[team]||{}).n||0);
}
const RWAUTO=4; // plekken naast de bestuurder in een gewone auto
const rwNog=n=>{const a=Math.ceil(n/RWAUTO);return 'nog '+n+(n===1?' plek':' plekken')+' nodig ('+a+(a===1?" auto)":" auto's)");};
function rwHtml(team,tr){
 const S=SV();if(!S)return '';rwNu={team,tr};
 const L=rwLaad(team),i=S.info(team)||{},nodig=rwNodig(team,i),H=window.HM;
 let h='<h3 style="margin-top:4px">Rijden &amp; wassen</h3><p class="note">'+(tr?'Ouders en spelers met akkoord schrijven zich hier in. Rood is nog niet geregeld. Je kunt iemand weghalen of zelf iemand zonder app erbij zetten.':'Geef op wanneer je kunt rijden (met het aantal plekken) of de shirts kunt wassen. Iedereen van het team met akkoord ziet wie wat doet.')+' Voor de was is één persoon genoeg. Een auto telt als '+RWAUTO+' plekken.</p>';
 if(!L)return h+'<p class="mj-geen">Schema laden&hellip;</p>';
 if(L.fout)h+='<p class="note" style="color:#c0392b">'+(L.fout==='regels'?'Rijden &amp; wassen staat nog niet aan.':'Laden lukte niet (geen internet?).')+'</p>';
 const D=rwDagen(team);
 if(!rwIngevuld(i)&&D.some(([,W])=>W.some(w=>!H.isThuis(w))))h+='<p class="note">Het aantal plekken is een schatting: '+nodig+', op basis van de spelers in de app. '+(tr?'Vul onderaan in hoeveel er echt mee moeten, dan klopt ook het aantal auto’s.':'Je trainer kan invullen hoeveel er echt mee moeten.')+'</p>';
 if(!D.length)return h+'<p class="mj-geen">Nog geen wedstrijden in het programma. Zodra Nevobo ze heeft, staan ze hier vanzelf.</p>'+(tr?rwInstel(rwIngevuld(i)):'');
 const ik=L.uid;
 h+='<div class="mj-rw">'+D.map(([k,W])=>{
  const d=new Date(W[0].t),x=rwStand(team,k,W,L,nodig);
  const mijn=a=>a.uid===ik||(a.voor&&a.voor===ik);
  // wie de trainer zonder app erbij zet, staat op naam van de trainer: dat is niet zijn eigen beurt
  const ag=l=>{const a=l.find(a=>(a.voor||a.uid)===ik&&(!tr||a.voor||/trainer\)?$/i.test(a.naam)));return a?'<span class="mj-rwi"><button type="button" class="mj-klein" data-rwag="'+esc(a.id)+'">Zet in agenda</button></span>':'';};
  const nm=a=>'<span class="mj-rwn'+(mijn(a)?' ik':'')+'">'+esc(a.naam)+(a.soort==='rij'&&a.plek?' <small>'+a.plek+' pl.</small>':'')+((mijn(a)||tr)?'<button type="button" data-rwx="'+esc(a.id)+'" aria-label="'+(a.voor&&a.voor===ik?'Kan niet: haal '+esc(a.naam)+' weg':'Haal '+esc(a.naam)+' weg')+'">'+(rwZeker===a.id?'Zeker?':a.voor&&a.voor===ik?'Kan niet':'&times;')+'</button>':'')+'</span>';
  let c='<div class="mj-rwd"><div class="mj-rwk"><b>'+esc(H.dag(d))+'</b><small>'+W.map(w=>(H.isThuis(w)?'Thuis':'Uit')+' tegen '+esc(kortNaam(tegVan(w)))+' · '+esc(H.tijd(new Date(w.t)))).join('<br>')
   +([W[0].zaal,W[0].plaats].filter(Boolean).length?'<br>'+esc([W[0].zaal,W[0].plaats].filter(Boolean).join(', ')):'')+'</small>'+rwTijdHtml(team,k,W,i.hulp,tr)+'</div>';
  if(x.uit)c+='<div class="mj-rwr'+(x.rijOk?'':' open')+'"><span class="mj-rwl">&#128663; Rijden<small>'+x.pl+' van '+nodig+' plekken'+(x.rijOk?' · genoeg':'')+'</small></span><div class="mj-rwe">'+(x.R.length?x.R.map(nm).join(''):'<i>Nog niemand</i>')+(x.rijOk?'':'<b class="mj-rwnog">'+rwNog(nodig-x.pl)+'</b>')+'</div>'
   +ag(x.R)+(x.R.some(mijn)?'':'<span class="mj-rwi"><select data-rwp="'+k+'" aria-label="Aantal plekken naast de bestuurder">'+[1,2,3,4,5,6,7,8].map(n=>'<option value="'+n+'"'+(n===3?' selected':'')+'>'+n+' pl.</option>').join('')+'</select><button type="button" class="mj-klein mj-ok" data-rwrij="'+k+'">Ik rijd</button></span>')+'</div>';
  c+='<div class="mj-rwr'+(x.wasOk?'':' open')+'"><span class="mj-rwl">&#128085; Wassen<small>'+(x.wasOk?'geregeld':'1 persoon nodig')+'</small></span><div class="mj-rwe">'+(x.Wa.length?x.Wa.map(nm).join(''):'<i>Nog niemand</i>')+'</div>'
   +ag(x.Wa)+(x.wasOk?'':'<span class="mj-rwi"><button type="button" class="mj-klein mj-ok" data-rwwas="'+k+'">Ik was</button></span>')+'</div>';
  return c+'</div>';}).join('')+'</div>';
 h+='<div class="mj-act"><button type="button" class="mj-2" data-a="rwdeel">Deel schema via WhatsApp</button></div>';
 if(tr)h+=rwPlanHtml(team)+'<h3>Iemand zonder app erbij zetten</h3><form class="mj-form" id="mjRwPlus" novalidate><label>Speeldag<select name="d">'+D.map(([k,W])=>'<option value="'+k+'">'+esc(H.dag(new Date(W[0].t)))+'</option>').join('')+'</select></label>'
  +'<label>Wat<select name="s"><option value="rij">Rijden</option><option value="was">Wassen</option></select></label>'
  +'<label>Naam<input name="n" maxlength="60" placeholder="Bijv. Joke (oma van Bo)" autocomplete="off"></label>'
  +'<label>Plekken (bij rijden)<select name="p">'+[1,2,3,4,5,6,7,8].map(n=>'<option'+(n===3?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">Erbij zetten</button></div></form>'+rwInstel(rwIngevuld(i));
 return h+'<p class="note">Alleen voornamen. Wie zich inschrijft, kan zichzelf weer weghalen'+(tr?'; trainers kunnen iedereen weghalen':'')+'.</p>';
}
// ---------- automatisch plannen per seizoenshelft (trainer; spelers.js planRW) ----------
let rwP=null;
const rwMiniT=n=>/^(l\d|n\d|cmv)/i.test(String(n||'').trim());
function rwPlanHtml(team){
 let h='<h3>Automatisch plannen</h3>';
 if(!rwP||rwP.team!==team)return h+'<p class="note">Vul met één tik rijden en wassen in voor alle wedstrijddagen die al bekend zijn, eerlijk verdeeld over de ouders met akkoord. Wat al is ingevuld blijft staan en je ziet eerst een voorstel.</p><div class="mj-act" style="margin:0"><button type="button" data-a="rwplan">Plan automatisch</button></div>';
 const P=rwP,H=window.HM;
 h+='<p class="note">'+(P.bezig?'Even rekenen&hellip;':P.klaar?'Klaar. De ouders zien hun beurt in dit schema; kan iemand niet, dan tikt die op <b>Kan niet</b> en komt de plek vrij (zie rood).':P.items?'Dit is het voorstel. Er staat nog niets in het schema.':'')+'</p>';
 if(P.fout)h+='<p class="note" style="color:#c0392b">'+esc(P.fout)+'</p>';
 if(!P.items&&!P.bezig){
  h+='<form class="mj-form" id="mjRwPl" novalidate><label>Rijders per uitwedstrijd<input name="r" type="number" min="1" max="8" inputmode="numeric" value="'+P.rijders+'"></label>'
   +'<p class="note" style="margin:0">'+(rwMiniT(team)?'Mini’s spelen vaak een toernooi met meerdere wedstrijden op één dag: dat is één speeldag, dus iedereen rijdt of wast hooguit één keer per dag.':'Bij een uitwedstrijd rijden meerdere ouders; bij thuis hoeft niemand te rijden.')+' Een ouder krijgt per speeldag niet beide taken en rijdt niet op dezelfde dag voor twee van je teams.</p>'
   +'<div class="mj-act" style="margin:0"><button type="submit">Maak voorstel</button><button type="button" class="mj-2" data-a="rwplanx">Annuleer</button></div></form>';
 }
 if(P.items){
  const dagen=[...new Set(P.items.map(i=>i.k))];
  const D=new Map(rwDagen(team,60));
  h+=P.items.length?'<div class="mj-rw">'+dagen.map(k=>{const W=D.get(k),lijst=sz=>P.items.filter(i=>i.k===k&&i.soort===sz).map(i=>esc(i.naam)).join(', ');
   return '<div class="mj-rwd"><div class="mj-rwk"><b>'+esc(W?H.dag(new Date(W[0].t)):k)+'</b></div>'+(lijst('rij')?'<div class="mj-rwr"><span class="mj-rwl">&#128663; Rijden</span><div class="mj-rwe">'+lijst('rij')+'</div></div>':'')+(lijst('was')?'<div class="mj-rwr"><span class="mj-rwl">&#128085; Wassen</span><div class="mj-rwe">'+lijst('was')+'</div></div>':'')+'</div>';}).join('')+'</div>'
   :'<p class="mj-geen">Niets te plannen: alles is al ingevuld.</p>';
  if(P.tekort&&P.tekort.length)h+='<p class="note" style="color:#c0392b">Te weinig ouders voor '+P.tekort.length+' plek(ken); die blijven rood. Deel de ouderlink om meer ouders aan te melden.</p>';
  h+='<div class="mj-act">'+(P.klaar?'':(P.items.length?'<button type="button" data-a="rwplanok"'+(P.bezig?' disabled':'')+'>Zet in schema</button>':'')+'<button type="button" class="mj-2" data-a="rwplanx">'+(P.items.length?'Annuleer':'Sluit')+'</button>')+(P.klaar?'<button type="button" class="mj-2" data-a="rwplanx">Sluit</button>':'')+'</div>';
 }
 return h;
}
async function rwPlanMaak(team,r){
 const S=SV();if(!S||!rwP)return;rwP.bezig=true;rwP.fout='';rwP.rijders=r;teken();
 try{
  // alle jeugdteams van deze trainer inladen: zo botst iemand die in twee teams zit niet met zichzelf
  const mijnT=teamsL().filter(x=>x.gid&&jeugdT(x.team)).map(x=>x.team);if(!mijnT.includes(team))mijnT.push(team);
  await Promise.all(mijnT.map(n=>Promise.all([S.laadHulp(n),S.laadLijst(n)]).catch(()=>{})));
  const L=S.lijst(team);if(!L||L.fout)throw new Error('De ouders konden niet worden geladen.');
  const ouders=[];const gezien=new Set();
  L.l.filter(a=>a.status==='ok'&&a.rol==='ouder'&&a.uid).forEach(a=>{if(gezien.has(a.uid))return;gezien.add(a.uid);ouders.push({uid:a.uid,naam:S.toonNaam(a)});});
  if(!ouders.length)throw new Error('Er zijn nog geen ouders met akkoord. Deel eerst de ouderlink (Spelers) en geef akkoord.');
  const bestaand=[];mijnT.forEach(n=>{const h=S.hulp(n);if(h)h.l.forEach(a=>bestaand.push(Object.assign({},a,{team:S.teamId(n)})));});
  const dagen=rwDagen(team,60).map(([k,W])=>({k,uit:W.some(x=>!window.HM.isThuis(x))}));
  if(!dagen.length)throw new Error('Nog geen wedstrijden in het programma.');
  const i=S.info(team)||{},nodig=(i.hulp&&+i.hulp.p)||0;
  const res=S.planRW(dagen,ouders,bestaand,{team,rijders:r,wassers:1});
  Object.assign(rwP,{items:res.items,tekort:res.tekort,nodig,bezig:false});
 }catch(e){rwP.bezig=false;rwP.fout=e&&e.message||'Dat lukte niet, probeer het opnieuw.';}
 teken();
}
async function rwPlanZet(team){
 const S=SV();if(!S||!rwP||!rwP.items)return;rwP.bezig=true;teken();
 try{const r=await S.planSchrijf(team,rwP.items,RWAUTO);rwP.klaar=true;rwP.bezig=false;rwP.fout=r.zonderVoor?'Let op: ouders kunnen nog niet zelf op Kan niet tikken (de beheerder moet de nieuwe regels nog publiceren); jij kunt wel iemand weghalen.':'';melding(r.gelukt+' plekken ingevuld');}
 catch(e){rwP.bezig=false;rwP.fout=e&&e.status===403?'Dat mag niet (alleen trainers van een gedeeld team).':'Opslaan lukte niet, probeer het opnieuw. Wat al is gelukt staat in het schema.';}
 teken();
}
function rwInstel(nodig){return '<h3>Plekken nodig bij een uitwedstrijd</h3><form class="mj-add" id="mjRwIn" novalidate><input name="p" type="number" min="1" max="30" inputmode="numeric" value="'+(nodig||'')+'" placeholder="Bijv. 8" aria-label="Aantal plekken nodig"><button type="submit">Bewaren</button></form><p class="note" style="margin-top:4px">Iedereen die een plek in een auto nodig heeft: spelers en begeleiding, zonder de ouders die rijden. Niet ingevuld? Dan schat de app het aantal.</p>';}
// kort blok op Overzicht: hoe staat de volgende speeldag ervoor
function rwStandHtml(team){
 const S=SV();if(!S||!S.jeugd(team))return '';const L=rwLaad(team);if(!L)return '';
 const D=rwDagen(team);if(!D.length)return '';const [k,W]=D[0],i=S.info(team)||{},nodig=rwNodig(team,i),x=rwStand(team,k,W,L,nodig),H=window.HM;
 return '<b>Rijden &amp; wassen · '+esc(H.dag(new Date(W[0].t)))+'</b>'
  +(x.uit?'<span class="'+(x.rijOk?'':'rood')+'">&#128663; Rijden: '+(x.R.length?esc(x.R.map(a=>a.naam).join(', '))+' ('+x.pl+' van '+nodig+' plekken)':'nog niemand')+(x.rijOk?'':' · '+rwNog(nodig-x.pl))+'</span>':'')
  +'<span class="'+(x.wasOk?'':'rood')+'">&#128085; Wassen: '+(x.Wa.length?esc(x.Wa.map(a=>a.naam).join(', ')):'nog niemand')+'</span>';
}
window.vvwRwStand=rwStandHtml; // rooster.js: bij speler en ouder in het blok met je eigen beurten
function rwKort(team){const x=rwStandHtml(team);return x?'<div class="mj-rwkort">'+x+'<div class="mj-act" style="margin:8px 0 0"><button type="button" class="mj-2" data-tab="rw">Naar Rijden &amp; wassen</button></div></div>':'';}
function rwTekst(team){
 const S=SV(),L=S.hulp(team),i=S.info(team)||{},nodig=rwNodig(team,i),H=window.HM;
 return 'Rijden & wassen '+team+'\n'+rwDagen(team).map(([k,W])=>{const x=rwStand(team,k,W,L,nodig);
  const tt=rwTijden(team,k,W,i.hulp);
  return '\n'+H.dag(new Date(W[0].t))+' ('+(x.uit?'uit':'thuis')+')\nAanwezig '+tt.aanw+(tt.vertrek?', vertrek De Camp '+(tt.ca?'ca. ':'')+tt.vertrek:'')+(x.uit?'\nRijden: '+(x.R.length?x.R.map(a=>a.naam+(a.plek?' '+a.plek:'')).join(', ')+' ('+x.pl+' van '+nodig+' plekken)':'nog niemand')+(x.rijOk?'':', '+rwNog(nodig-x.pl)):'')+'\nWassen: '+(x.Wa.length?x.Wa.map(a=>a.naam).join(', '):'nog niemand');}).join('\n')
  +'\n\nInschrijven in de app: '+appLink();
}
// naam bij een eigen inschrijving: ouder "Mark (Anna)", speler "Sanne", trainer "Yannick (trainer)"
function rwMijnNaam(team,tr){
 const S=SV(),st=S.status(team),vn=(naamIk().trim().split(/\s+/)[0]||'');
 if(tr)return (vn||'Trainer')+(vn?' (trainer)':'');
 return S.toonNaam({rol:st.rol,naam:st.naam||vn,kind:st.kind})||vn||'Ouder';
}
function trnHtml(naam){return trnInfo(naam)+genotenHtml(naam);}
function trnInfo(naam){
 const S=SV(),i=S?S.info(naam):null;
 let h='<h3 style="margin-top:4px">Van je trainer</h3>';
 if(!i)return h+'<p class="mj-geen">Je trainer heeft nog niets gedeeld.</p>';
 h+=i.bericht?'<div class="mj-spa mj-spb"><p>'+esc(i.bericht).replace(/\n/g,'<br>')+'</p>'+(i.door?'<small>'+esc(i.door)+(i.tijd?' · '+esc(new Date(i.tijd).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',day:'numeric',month:'long'})):'')+'</small>':'')+'</div>':'<p class="mj-geen">Geen bericht van je trainer.</p>';
 const o=i.opst;
 if(o&&[1,2,3,4].some(n=>opAantal(opVan(o,n)))){
  if(spSet<1||spSet>SETS)spSet=1;
  h+='<h3>Opstelling per set</h3><div class="mj-chips mj-sets" role="group" aria-label="Kies de set">'+[1,2,3,4].filter(n=>opAantal(opVan(o,n))).map(n=>'<button type="button" data-spset="'+n+'" aria-pressed="'+(n===spSet)+'">Set '+n+'</button>').join('')+'</div>';
  if(!opAantal(opVan(o,spSet)))spSet=[1,2,3,4].find(n=>opAantal(opVan(o,n)))||1;
  h+=veldHtml(opVan(o,spSet),opRot(o,spSet),[],true);
 }
 return h;
}
// teamgenoten: voornamen van de spelers met akkoord (spelers.js laadGenoten)
let genGehaald={};
function genotenHtml(naam){
 const S=SV();if(!S||!S.teamgenoten)return '';
 if(!genGehaald[naam]){genGehaald[naam]=1;S.laadGenoten(naam);}
 const g=S.teamgenoten(naam);
 let h='<h3>Teamgenoten'+(g&&g.l.length?' ('+g.l.length+')':'')+'</h3>';
 if(!g)return h+'<p class="mj-geen">Teamgenoten laden&hellip;</p>';
 if(g.fout&&!g.l.length)return h+'<p class="mj-geen">'+(g.fout==='regels'?'Teamgenoten zien is nog niet beschikbaar.':'Teamgenoten laden lukt nu niet (geen internet?).')+'</p>';
 return h+(g.l.length?'<div class="mj-genoten">'+g.l.map(a=>'<span'+(a.ik?' class="ik"':'')+'>'+(a.nr?'<b>'+esc(a.nr)+'</b> ':'')+esc(a.naam)+(a.ik?' <small>(jij)</small>':'')+'</span>').join('')+'</div>':'<p class="mj-geen">Nog niemand.</p>')
  +'<p class="note">Je ziet alleen de voornamen van spelers die zich hebben aangemeld en akkoord kregen van de trainer.</p>';
}
const spTeam=()=>{try{return localStorage.getItem(SPK)||'';}catch(e){return '';}};
const spClub=()=>{const H=window.HM;return H&&H.teams?H.teams().filter(t=>!(H.extraTeam&&H.extraTeam(t))):[];};
// trainers krijgen toegang via een uitnodigingslink van de beheerder (account.js). Wie alleen inlogt, is speler.
function spTrainer(){
 const A=window.vvwAcc;let ingelogd=false,uit=false;try{ingelogd=!!(A&&A.aan());uit=!!(A&&A.uitnodiging&&A.uitnodiging());}catch(e){}
 if(uit)return '<p class="note mj-sptr">'+(ingelogd?'&#9203; Je uitnodiging als trainer is ontvangen. Zodra de beheerder je toegang geeft, zie je hier ook je spelers, spelervolgkaarten en de Leerlijn.':'Je bent uitgenodigd als trainer. Log in om de uitnodiging aan te nemen.')+'</p>'+(ingelogd?'':INLOG);
 if(M2())return '<p class="note mj-sptr">Ben je trainer? Vraag de beheerder om een uitnodigingslink.</p>';
 return '<p class="note mj-sptr">Ben je trainer? Vraag de beheerder om een uitnodigingslink. Daarmee krijg je hier ook je spelers, spelervolgkaarten en de Leerlijn.</p>';
}
function spKiesHtml(naam){
 const C=spClub();
 if(!C.length)return '<h2>Mijn team</h2><p class="mj-geen">De teams van de club worden geladen&hellip;</p>'+spTrainer();
 let fav=[];try{fav=JSON.parse(localStorage.getItem('vvw.favteams')||'[]');}catch(e){}
 const S=SV(),CJ=S?C.filter(S.jeugd):[],ou=!!(S&&S.rolIk()==='ouder'&&CJ.length),L=ou?CJ:C;
 const voor=(naam&&L.includes(naam)?naam:'')||(Array.isArray(fav)?fav:[]).find(x=>L.includes(x))||'';
 const kort=!!M2();
 return '<h2>'+(kort?'Kies je team':'Mijn team')+'</h2>'
  +(CJ.length?'<div class="mj-chips" role="group" aria-label="Wie ben je">'+[['speler','Ik ben speler'],['ouder','Ik ben ouder van een speler']].map(([r,n])=>'<button type="button" data-sprol="'+r+'" aria-pressed="'+((r==='ouder')===ou)+'">'+n+'</button>').join('')+'</div>':'')
  +(kort?'':ou?'<p>Kies het team van je kind (alleen jeugd en mini’s). Na aanmelden en akkoord van de trainer geef je hier op wanneer je kunt rijden of de shirts kunt wassen.</p>'
   :'<p>Kies je team. Dan zie je hier je volgende wedstrijd, de stand, je uitslagen met het puntenverloop en alles over de tegenstander.</p>')
  +'<form class="mj-form" id="mjSpForm" novalidate><label>'+(ou?'Team van je kind':'Jouw team')+'<select name="t"><option value="">Kies het team</option>'+L.map(t=>'<option'+(t===voor?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
  +'<div class="mj-act" style="margin:0"><button type="submit">Dit is mijn team</button>'+(naam?'<button type="button" class="mj-2" data-a="spannuleer">Annuleren</button>':'')+'</div></form>'
  +(kort?'':'<p class="note">Je team staat alleen op dit apparaat. Er wordt niets over jou bewaard.</p>')+(alsTrainer()?'':spTrainer());
}
function wedRegel(w,i){
 const H=window.HM,d=new Date(w.t),thuis=H.isThuis(w),opp=tegVan(w);
 return '<li><i class="mj-tg-c g">'+(thuis?'thuis':'uit')+'</i><span><b>'+esc(kortNaam(opp))+'</b> '+(H.bekerTag?H.bekerTag(w):'')
  +'<small>'+esc(H.dag(d))+' · '+esc(H.tijd(d))+([w.zaal,w.plaats].filter(Boolean).length?' · '+esc([w.zaal,w.plaats].filter(Boolean).join(', ')):'')+'</small></span>'
  +'<button type="button" class="mj-klein" data-wp="'+i+'">Info</button></li>';
}
function uitslagRegel(u){
 const H=window.HM,wij=H.isW(u.a),a=wij?u.sa:u.sb,b=wij?u.sb:u.sa,c=a>b?'w':a<b?'v':'g',sets=String(u.sets||'').split(/,\s*/).filter(Boolean);
 return '<li><i class="mj-tg-c '+c+'" title="'+(c==='w'?'Gewonnen':c==='v'?'Verloren':'Gelijk')+'">'+a+'-'+b+'</i><span><b>'+esc(kortNaam(u.a))+' – '+esc(kortNaam(u.b))+' '+u.sa+'-'+u.sb+'</b> '+(H.bekerTag?H.bekerTag(u):'')
  +'<small>'+esc(new Date(u.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'}))+(sets.length?' · '+esc(sets.join(', ')):'')+'</small>'
  +(H.uitslagVerloop?'<span class="mj-tg-uv">'+H.uitslagVerloop(u)+'</span>':'')+'</span></li>';
}
const spKomend=t=>{const D=window.HM&&HM.D;return D&&Array.isArray(D.p)?D.p.filter(w=>w.team===t.team&&w.t>=Date.now()-2*3600e3).sort((a,b)=>a.t-b.t):[];};
const spUitslagen=t=>{const D=window.HM&&HM.D;return D&&Array.isArray(D.u)?D.u.filter(u=>u.team===t.team).sort((a,b)=>b.t-a.t):[];};
function progHtml(t){
 const P=spKomend(t),U=spUitslagen(t);
 let h='<h3>Komende wedstrijden</h3>'+(P.length?'<ul class="mj-tg-l">'+P.slice(0,10).map(wedRegel).join('')+'</ul>':'<p class="mj-geen">Geen komende wedstrijden in het programma.</p>');
 h+='<h3>Uitslagen</h3>'+(U.length?'<ul class="mj-tg-l mj-tg-u">'+U.map(uitslagRegel).join('')+'</ul>':'<p class="mj-geen">Nog geen uitslagen dit seizoen.</p>');
 return h+'<div class="mj-act">'+(P.length?'<button type="button" data-a="agenda">Alle '+P.length+' wedstrijden in je agenda</button>':'')+'<button type="button" class="mj-2" data-tab="stand">Stand</button></div><p class="note">Programma en uitslagen: Nevobo. Het agendabestand zet de wedstrijden die nu bekend zijn in je agenda; wijzigt er iets, haal het dan opnieuw op.</p>';
}
// ---------- extra voor spelers (december 2026): afteller, stand, agenda, mijn positie en doelen, thuis oefenen ----------
// Alles uit bestaande gegevens (Nevobo via home.js) of alleen op dit apparaat (positie en doelen): niets nieuws online.
const SPDK='vvw.spdoelen',SPPK='vvw.sppositie';
const TZA={timeZone:'Europe/Amsterdam'};
const ymdA=d=>new Date(d).toLocaleDateString('en-CA',TZA);
function aftel(t){ // in woorden, voor in de kop van het wedstrijdblok
 const nu=Date.now(),dagen=Math.round((Date.parse(ymdA(t))-Date.parse(ymdA(nu)))/864e5);
 return t<=nu?'nu bezig':dagen<=0?'vandaag':dagen===1?'morgen':'over '+dagen+' dagen';
}
// alle komende wedstrijden van het team als één agendabestand (.ics): werkt op iPhone, Android en pc
function agendaAlles(t){
 const P=spKomend(t);if(!P.length){melding('Geen komende wedstrijden');return;}
 const H=window.HM;
 agendaBestand(P.map(w=>({id:w.t+'-'+(H.sleutel?H.sleutel(w.team):norm(w.team)),van:w.t,tot:w.t+120*60e3,titel:'Volleybal: '+kortNaam(w.a)+' – '+kortNaam(w.b),plek:[w.zaal,w.plaats].filter(Boolean).join(', '),
  tekst:(H.isThuis(w)?'Thuiswedstrijd':'Uitwedstrijd')+(w.url?'\nWedstrijd: '+w.url:'')})),'wedstrijden-'+norm(t.team),'Volleybal '+t.team);
 melding(P.length+' wedstrijden klaar voor je agenda');
}
// afspraken als .ics: {id,van,tot,titel,plek,tekst}; met dag (jjjj-mm-dd) in plaats van van/tot duurt de afspraak de hele dag
function agendaBestand(A,naam,kalender){
 const f=x=>new Date(x).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),ie=x=>String(x).replace(/[\\;,]/g,c=>'\\'+c).replace(/\n/g,'\\n'),dg=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10).replace(/-/g,'');
 const r=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//VV Woudenberg//App//NL'].concat(kalender?['X-WR-CALNAME:'+ie(kalender)]:[]);
 A.forEach(a=>r.push('BEGIN:VEVENT','UID:'+a.id+'@vvwoudenberg-app','DTSTAMP:'+f(Date.now()),...(a.dag?['DTSTART;VALUE=DATE:'+dg(a.dag,0),'DTEND;VALUE=DATE:'+dg(a.dag,1),'TRANSP:TRANSPARENT']:['DTSTART:'+f(a.van),'DTEND:'+f(a.tot)]),
  'SUMMARY:'+ie(a.titel),'LOCATION:'+ie(a.plek||''),'DESCRIPTION:'+ie(a.tekst||''),'END:VEVENT'));
 r.push('END:VCALENDAR');
 const u=URL.createObjectURL(new Blob([r.join('\r\n')],{type:'text/calendar'})),l=document.createElement('a');
 l.href=u;l.download=naam+'.ics';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
function standHtml(t){
 const H=window.HM;let s='';try{s=H&&H.stand?H.stand(t.team):'';}catch(e){}
 if(!s)return '<h3>Stand</h3><p class="mj-geen">De stand van '+esc(t.team)+' is (nog) niet bekend. Zonder competitie (bijv. alleen beker) is er geen stand.</p>';
 return '<div class="mj-stand">'+s+'</div><p class="note">Jullie team is gemarkeerd. G = gespeeld, P = punten. Stand: Nevobo.</p>';
}
// mijn positie: alleen op dit apparaat; geeft tips en de juiste uitleg
const POS=[['SV','Spelverdeler'],['PL','Passer-loper'],['MID','Midden'],['DIA','Diagonaal'],['LIB','Libero'],['?','Weet ik nog niet']];
const POSTIP={
 SV:['Na elke opslag van ons of de tegenstander loop je zo snel mogelijk naar je plek rechts naast het midden (tussen 2 en 3).','Speel de tweede bal hoog en ver genoeg van het net: liever iets te hoog dan te snel.','Roep op tijd welke aanval je wilt (de codes staan bij Systeem > Aanval).'],
 PL:['Je passt en je slaat aan: na je pass meteen terug achter de 3-meterlijn voor je aanloop.','Lees de opslag al bij de opgooi: kijk naar de schouder van de serveerder.','Buitenaanval: kies je aanloop schuin van buiten naar binnen.'],
 MID:['Blokken is je eerste taak: volg de spelverdeler van de tegenstander, niet de bal.','Na het blok snel van het net af voor je aanloop (de 1-bal of snelle midden).','Achterin wissel je meestal met de libero: weet wanneer je eruit gaat.'],
 DIA:['Jij bent het aanspeelpunt als de pass niet goed is: vraag de bal hoog op rechts.','Bij opslag van de tegenstander sta je vaak niet in de pass: houd je vrij voor de aanval.','Achterin sla je aan via de achteraanval (9 = dia achteraanval).'],
 LIB:['Jij bent de rots in de pass: neem de ballen tussen twee spelers.','Verdedig laag en blijf voor de bal, liever omhoog dan ver weg.','Je mag niet aanvallen boven de netrand en niet bovenhands opspelen vóór de 3-meterlijn voor een aanval.'],
 '?':['Probeer bij de training verschillende posities: dat maakt je een betere speler.','Lees bij Systeem hoe de 5-1 rotaties werken: dan snap je waar iedereen staat.','Vraag je trainer welke positie bij je past.']};
// thuis oefenen: korte oefeningen voor één speler, met een muur of alleen een bal (eigen tekst)
const THUIS=[
 ['Muurpassen bovenhands','bal + muur','5 min','Sta een grote stap van de muur. Speel de bal bovenhands tegen de muur en vang hem niet: speel meteen weer. Probeer 50 keer achter elkaar.','Handen als een driehoek boven je voorhoofd, duimen naar je ogen.'],
 ['Onderhands tegen de muur','bal + muur','5 min','Sta 2 à 3 meter van de muur. Speel onderhands tegen de muur, laat de bal één keer stuiten als het nodig is. Daarna zonder stuit.','Armen gestrekt, beweeg vanuit je benen en niet met je armen.'],
 ['Hooghouden','bal','5 min','Houd de bal hoog voor jezelf: om en om bovenhands en onderhands. Tel hoe vaak het lukt en probeer je record te breken.','Speel de bal steeds net boven je hoofd, zo blijf je op je plek.'],
 ['Opgooien voor de opslag','bal','5 min','Gooi 20 keer op alsof je opslaat, maar sla niet: laat de bal vallen. Ligt hij elke keer op dezelfde plek, vlak voor je slagschouder?','Een goede opslag begint bij een goede opgooi: niet te hoog.'],
 ['Slaan tegen de muur','bal + muur','5 min','Sla de bal naar de grond vlak voor de muur, zodat hij via de muur terugkomt. Vang hem of sla meteen weer.','Hoge elleboog en slaan met een open hand, pols los.'],
 ['Aanloop zonder bal','ruimte van 4 m','5 min','Oefen 10 keer je aanloop: rechtshandig links-rechts-links (linkshandig andersom), armen naar achter en zwaai omhoog bij de afzet.','De laatste twee passen snel en kort, dan spring je het hoogst.'],
 ['Snelle voeten','niets','5 min','Verdedigingshouding: laag, voeten breed. 30 tellen zijwaarts heen en weer (3 passen), 30 tellen rust. 4 keer.','Blijf laag, niet op en neer.'],
 ['Sterk en blessurevrij','niets','8 min','3 keer: 30 tellen plank, 30 tellen op één been staan (ogen dicht als het makkelijk is), 10 sprongen uit hurkzit met zachte landing.','Land op twee voeten met gebogen knieën: dat beschermt je enkels en knieën.']];
const spDoelen=()=>{const a=get(SPDK,[]);return Array.isArray(a)?a.filter(x=>x&&x.x).slice(0,10):[];};
function doelenHtml(){
 const D=spDoelen(),pos=get(SPPK,'');
 return '<h3>Mijn positie</h3><div class="mj-chips mj-pos" role="group" aria-label="Mijn positie">'+POS.map(([k,n])=>'<button type="button" data-pos="'+k+'" aria-pressed="'+(pos===k)+'">'+n+'</button>').join('')+'</div>'
  +(pos?'<p class="note" style="margin:-6px 0 0">Tips voor jouw positie staan bij <button type="button" class="mj-lnk" data-tab="oefen">Oefenen</button>.</p>':'')
  +'<h3>Mijn doelen</h3>'+(D.length?'<ul class="mj-doel">'+D.map((d,i)=>'<li class="'+(d.k?'af':'')+'"><label><input type="checkbox" data-dk="'+i+'"'+(d.k?' checked':'')+'><span>'+esc(d.x)+'</span></label><button type="button" class="mj-x" data-dw="'+i+'" aria-label="Doel weghalen">&times;</button></li>').join('')+'</ul>':'<p class="mj-geen">Zet hier wat je dit seizoen wilt leren, bijvoorbeeld "10 opslagen op rij erin".</p>')
  +(D.length<10?'<form class="mj-add" id="mjDoel" novalidate><input name="x" maxlength="80" placeholder="Nieuw doel" aria-label="Nieuw doel" autocomplete="off"><button type="submit">Toevoegen</button></form>':'')
  +'<p class="note">Je positie en doelen staan alleen op dit apparaat.</p>';
}
function oefenHtml(){
 const pos=get(SPPK,''),T=POSTIP[pos];
 let h='';
 if(T)h+='<h3 style="margin-top:4px">Tips voor '+esc((POS.find(x=>x[0]===pos)||[])[1]||'')+'</h3><ul class="mj-tips">'+T.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 else h+='<p class="note" style="margin-top:4px">Kies bij Overzicht je positie, dan zie je hier ook tips voor jouw plek in het veld.</p>';
 h+='<h3>Snap het spel</h3><div class="mj-act" style="margin-top:4px"><button type="button" class="mj-2" data-nr="rot">5-1 rotaties</button><button type="button" class="mj-2" data-nr="def">Verdediging</button><button type="button" class="mj-2" data-nr="aanval">Aanvalscodes</button></div>';
 h+='<h3>Thuis oefenen</h3><p class="note" style="margin-top:0">Korte oefeningen voor jezelf, met een bal en een muur. Een paar keer per week 10 minuten maakt al verschil.</p>'
  +'<div class="mj-thuis">'+THUIS.map(([n,nodig,tijd,hoe,tip])=>'<details><summary><b>'+esc(n)+'</b><small>'+esc(nodig)+' · '+esc(tijd)+'</small></summary><p>'+esc(hoe)+'</p><p class="mj-tip">&#128161; '+esc(tip)+'</p></details>').join('')+'</div>';
 return h;
}
// melding de dag vóór een wedstrijd (push.js)
// (1.92) meldingen staan op één plek: Meer. Hier alleen wat er aan staat, met een knop erheen.
// Sinds 25-12 alleen nog zolang er niets aanstaat. Een speler krijgt de vraag direct na Aanwezig of Afwezig (rooster.js), een ouder hier;
// wijzigen kan bij Meer.
function meldingHtml(naam){
 const P=window.vvwPush;if(!P||P.kan()==='uit')return '';
 const st=naam&&SV()?SV().status(naam):null;
 if(st&&st.status==='ok'){if(st.rol!=='ouder'||!window.vvwAlles)return '';const v=vvwAlles.vraag('Wil je de dag ervoor een seintje met tijd en zaal?');return v?'<div class="card">'+v+'</div>':'';}
 const M=((window.vvwMeer&&vvwMeer.meldingen)||[]).filter(m=>{if(!m||!['wedstrijd','rij','opk','prik'].includes(m.id))return false;try{return !m.zichtbaar||m.zichtbaar()!==false;}catch(e){return false;}});
 if(!M.length)return '';
 if(M.some(m=>{try{return m.aan();}catch(e){return false;}}))return '';
 return '<div class="mj-push"><div><b>&#128276; Meldingen</b><small>Krijg de avond voor een wedstrijd bericht, met tijd en zaal.</small></div>'
  +'<button type="button" class="mj-2" data-a="meldingen">Aanzetten</button></div>';
}
// mijn teams als speler of ouder (spelers.js laadMijn): na inloggen zelf gevonden, ook als de beheerder je koppelde
// mijnGehaald: voor welk account de aanmeldingen al zijn opgehaald (false = opnieuw ophalen); bij een ander account opnieuw
let mijnGehaald=false;
const accUid=()=>{try{const u=window.vvwAcc&&vvwAcc.gebruiker();return u?u.uid:'';}catch(e){return '';}};
function spAanm(){const S=SV();if(!S||!S.mijnAanm)return [];if(ingelogdNu()&&mijnGehaald!==accUid()){mijnGehaald=accUid();S.laadMijn();}return ingelogdNu()?(S.mijnAanm()||[]):[];}
function spChips(naam,perRol){
 // perRol (1.54): met de rolwisselaar erboven alleen de teams van de gekozen rol (speler of ouder)
 const A=spAanm().filter(a=>!perRol||!rolSeg([])||(a.rol==='ouder')===isOuder(naam));if(!A.length||(A.length===1&&A[0].team===naam))return '';
 return '<div class="mj-chips" role="group" aria-label="Kies het team">'+A.map(a=>'<button type="button" data-spk="'+esc(a.team)+'" aria-pressed="'+(a.team===naam)+'">'+'<i class="mj-ic" aria-hidden="true">'+(a.rol==='ouder'?'&#128106;':'&#127952;')+'</i> '+esc(a.team)+(a.rol==='ouder'&&a.kind?' <small>('+esc(a.kind)+')</small>':'')+(a.status==='nieuw'?' <small>&#9203;</small>':'')+'</button>').join('')
  +'<button type="button" data-a="spwissel">+ Team</button></div>';
}
function spelerPagina(pre){ // pre: wat onder de tabbalk komt (Als trainer / Als speler)
 let naam=spTeam();
 if(!naam&&!spForm){const A=spAanm();if(A.length){naam=A[0].team;try{localStorage.setItem(SPK,naam);}catch(e){}if(SV())SV().zetRol(A[0].rol);}}
 if(!naam||spForm)return (pre||'')+spKiesHtml(naam);
 const t={team:naam},st=spStatus(naam),ou=isOuder(naam);
 let TB=ou?[['over','Overzicht'],['prog','Programma'],['stand','Stand']]:SPTABS;
 if(st.status==='ok')TB=TB.concat(jeugdT(naam)?[['rw','Rijden &amp; wassen']]:[]).concat(window.vvwSpel?[['spel','Spel']]:[]).concat([['trn','Van de trainer']]);
 if(!TB.some(([k])=>k===tab))tab='over';
 if(M2())return nieuwSp(naam,st,ou,TB);
 let h=tabBalk(TB,GRP_SP);
 h=(pre||(rolSeg([])+spChips(naam,true)))+h+heldHtml(t,[],true);
 if(tab==='teg')return h+tegHtml(t,true);
 if(tab==='prog')return h+progHtml(t);
 if(tab==='trn')return h+trnHtml(naam);
 if(tab==='stand')return h+standHtml(t);
 if(tab==='oefen')return h+oefenHtml();
 if(tab==='spel'&&window.vvwSpel)return h+vvwSpel.paneel(naam,{});
 if(tab==='rw')return h+rwHtml(naam,false);
 h+=aanmeldHtml(naam,st);
 // Mijn per rol (1.54, rooster.js): ouder = wedstrijdpas, gezinsagenda en rij- & wasrooster; speler = aanwezig, basisrol, focuspunt, taken
 // Indelen (1.61): elk blok kan aan of uit en omhoog of omlaag (indeling.js, alleen op dit toestel)
 // Volgorde (1.92): eerst wat je nu moet weten of doen (rooster.js: training of wedstrijd met Aanwezig/Afwezig, of de
 // wedstrijdpas), dan wedstrijd en vorm, dan de club (club.js: MVP, challenge, Toto). Wat bovenaan staat, komt niet nog eens lager.
 const SC=ou?'mijn-ou':'mijn-sp',ok=st.status==='ok',R=window.vvwRooster;if(ok)h+=IK(SC);let boven=false;
 try{if(ok&&!ou&&window.vvwTeamgenoot)h+=vvwTeamgenoot.nieuwHtml(naam);}catch(e){} // nieuw compliment
 // Wat er nu speelt (december 2026): de kans van je team (kans.js, ook zonder account want alles komt van de Nevobo), Wie van ons? (dagvraag.js)
 // en het Net-duik-duel (duel.js). Het dringendste staat geel bovenaan, de rest klein onder je eigen antwoord.
 let boeit=[];try{const W=(k,p,f)=>{if(p>0)boeit.push({k,p,f});};
  if(window.vvwKans)W(['kans','Kans van je team'],vvwKans.prio(naam),g=>vvwKans.html(naam,ou?'ouder':'speler',!g));
  if(ok&&!ou&&window.vvwDagvraag)W(['vraag','Wie van ons?'],vvwDagvraag.prio(naam),g=>vvwDagvraag.html(naam,g));
  if(ok&&!ou&&window.vvwDuel)W(['duel','Net-duik-duel'],vvwDuel.prio(naam),g=>vvwDuel.html(naam,g));
  boeit.sort((a,b)=>b.p-a.p);}catch(e){}
 const boeitHtml=(x,g)=>{let k='';try{k=x.f(g);}catch(e){}return k?IB(SC,x.k[0],x.k[1],k):'';};
 const top=boeit[0]&&boeit[0].p>=1?boeit.shift():null;
 if(top&&top.p>=2)h+=boeitHtml(top,true);
 let mvp='';try{if(ok&&!ou&&window.vvwClub&&vvwClub.mvpBoven)mvp=vvwClub.mvpBoven(naam);}catch(e){}if(mvp)h+=IB(SC,'mvp','Speler van de wedstrijd',mvp);
 try{if(R&&ok){h+=IB(SC,'rooster',ou?'Wedstrijdpas en gezinsagenda':'Aanwezigheid en jouw rol',ou?R.ouderHtml(spAanm(),naam):R.spelerHtml(naam));boven=R.toontWed(naam,ou?spAanm():null);}}catch(e){}
 if(top&&top.p<2)h+=boeitHtml(top,true);
 h+=boeit.map(x=>boeitHtml(x,false)).join('');
 h+=(boven?'':IB(SC,'wed','Volgende wedstrijd',wedHtml(t)))+IB(SC,'melding','Meldingen',meldingHtml(naam));
 {const c=cijfersHtml(t,[]);if(c)h+=IB(SC,'vorm','Stand en vorm','<div class="mj-held">'+c+'</div>');}
 const U=spUitslagen(t).slice(0,2);
 if(U.length)h+=IB(SC,'uitslagen','Laatste uitslagen','<h3>Laatste '+(U.length>1?'uitslagen':'uitslag')+'</h3><ul class="mj-tg-l mj-tg-u">'+U.map(uitslagRegel).join('')+'</ul>');
 try{if(window.vvwClub&&ok)h+=IB(SC,'club','MVP, challenge en Toto',vvwClub.spelerHtml(naam,{ouder:ou,kind:st.kind||'',zonderMvp:!!mvp}));}catch(e){}
 if(ok&&window.vvwSpel)h+=IB(SC,'spel','Spel',vvwSpel.kaart(naam));
 h+=IB(SC,'snel','Snelknoppen','<div class="mj-act"><button type="button" class="mj-2" data-tab="prog">Programma en uitslagen</button><button type="button" class="mj-2" data-tab="stand">Stand</button><button type="button" class="mj-2" data-a="agenda">Wedstrijden in je agenda</button></div>');
 if(ou)return h; // ouders: geen positie, doelen of trainersuitleg
 h+=IB(SC,'doelen','Mijn positie en doelen',doelenHtml());
 return h+(alsTrainer()?'':spTrainer());
}
// trainer die zelf ook speelt: wisselen tussen de trainersweergave en de spelersweergave (alleen op dit apparaat)
let spModus=false;
const alsTrainer=()=>{const l=LL();return !!(l&&l.mag());};
// meerdere rollen (december 2026, wieben.js): trainer die ook speelt en/of ouder is wisselt met Als trainer / Als speler / Als ouder
function heeftRol(r){const A=spAanm();if(A.length)return A.some(a=>(a.rol==='ouder')===(r==='ouder'));const n=spTeam();return !!n&&(isOuder(n)===(r==='ouder'));}
function modusHtml(){
 const nu=!spModus?'tr':isOuder(spTeam())?'ou':'sp',sp=heeftRol('speler'),ou=heeftRol('ouder');
 const k=(a,id,tekst)=>'<button type="button" data-a="'+a+'" aria-pressed="'+(nu===id)+'">'+tekst+'</button>';
 return '<div class="mj-chips mj-modus" role="group" aria-label="Weergave">'+k('modtr','tr','Als trainer')
  +(sp?k('modsp','sp','Als speler'+(nu==='sp'&&spTeam()?': '+esc(spTeam()):'')):'')
  +(ou?k('modou','ou','Als ouder'+(nu==='ou'&&spTeam()?': '+esc(spTeam()):'')):'')
  +(!sp&&!ou?k('modsp','sp','Als speler'):'')+'</div>';
}
const metRollen=()=>spTeam()||spAanm().length;
// Teams bovenaan, de rol(len) die je bij het gekozen team hebt eronder (Yannick, 18-12): trainer > speler > ouder.
// Eén rij teamknoppen (trainer-teams en teams waar je speler/ouder bent); de rolknoppen verschijnen alleen als je bij dat team meer dan één rol hebt.
const ROLN={tr:'trainer',sp:'speler',ou:'ouder'};
function teamRollen(T){
 const m={},voeg=(n,r)=>{if(!n)return;(m[n]=m[n]||[]);if(!m[n].includes(r))m[n].push(r);};
 (T||[]).forEach(x=>voeg(x.team,'tr'));
 spAanm().forEach(a=>voeg(a.team,a.rol==='ouder'?'ou':'sp'));
 const n=spTeam();if(n&&!m[n])voeg(n,isOuder(n)?'ou':'sp');
 const o=['tr','sp','ou'];Object.keys(m).forEach(k=>m[k].sort((a,b)=>o.indexOf(a)-o.indexOf(b)));
 return m;
}
// rolwisselaar (1.54, prototype 1.0): segmenten "Trainer | Speler | Ouder" bovenaan Mijn,
// alleen als je meer dan één rol hebt. Daaronder de teams van de gekozen rol (als dat er meer zijn).
const rolNu=T=>!spModus&&alsTrainer()&&(T||[]).length?'tr':isOuder(spTeam())?'ou':'sp';
function rolPer(T){const M=teamRollen(T),per={tr:[],sp:[],ou:[]};Object.keys(M).forEach(n=>M[n].forEach(r=>per[r].push(n)));return per;}
function rolSeg(T){
 const per=rolPer(T),R=['tr','sp','ou'].filter(r=>per[r].length);if(R.length<2)return '';
 // alleen de rol: het team staat er vlak onder. Met het team erbij paste de tekst niet op een telefoon.
 const nu=rolNu(T),lab={tr:'Trainer',sp:'Speler',ou:'Ouder'};
 return '<div class="rs-seg" role="group" aria-label="Kies je rol">'+R.map(r=>'<button type="button" data-rseg="'+r+'" aria-pressed="'+(nu===r)+'">'+lab[r]+'</button>').join('')+'</div>';
}
function teamBalk(T){
 T=T||[];const M=teamRollen(T),seg=rolSeg(T),nu=!spModus?'tr':isOuder(spTeam())?'ou':'sp';
 // met de rolwisselaar: alleen de teams van de gekozen rol
 const namen=Object.keys(M).filter(n=>!seg||M[n].includes(nu));
 const cur=!spModus&&T.length?(T[keuze]||T[0]).team:spTeam();
 const zelf=(()=>{try{return localStorage.getItem('vvw.rol')==='beheerder';}catch(e){return false;}})();
 const icoon=n=>{const r=M[n],x=T.find(y=>y.team===n);return (r.includes('tr')?(x&&x.gid?'&#128101;':'&#9733;'):r.includes('sp')?'&#127952;':'&#128106;');};
 let h=seg;
 if(namen.length>1||(!spModus&&zelf&&T.length<MAXT)||spModus){
  h+='<div class="mj-chips mj-teams" role="group" aria-label="Kies het team">'+namen.map(n=>'<button type="button" data-tn="'+esc(n)+'" aria-pressed="'+(n===cur)+'" title="'+M[n].map(r=>ROLN[r]).join(', ')+'"><i class="mj-ic" aria-hidden="true">'+icoon(n)+'</i> '+esc(n)+'</button>').join('')
   +(!spModus&&zelf&&T.length<MAXT?'<button type="button" data-a="extra">+ Team</button>':'')+(spModus?'<button type="button" data-a="spwissel">+ Team</button>':'')+'</div>';
 }
 const R=cur&&M[cur]?M[cur]:[];
 if(R.length>1&&!seg)h+='<div class="mj-chips mj-modus" role="group" aria-label="Je rol bij '+esc(cur)+'">'+R.map(r=>'<button type="button" data-rl="'+r+'" aria-pressed="'+(nu===r)+'">Als '+ROLN[r]+'</button>').join('')+'</div>';
 else if(R.length===1&&!spModus&&T.length&&!spAanm().length&&!spTeam())h+='<div class="mj-chips mj-modus"><button type="button" data-a="modsp" aria-pressed="false">Ik speel zelf ook</button></div>';
 return h;
}
function kiesTeamRol(T,n,r){
 const M=teamRollen(T);if(!M[n])return;
 if(!r){const nu=!spModus?'tr':isOuder(spTeam())?'ou':'sp';r=M[n].includes(nu)?nu:M[n][0];}
 spForm=false;tab='over';
 if(r==='tr'){spModus=false;const i=T.findIndex(x=>x.team===n);if(i>=0){keuze=i;form=null;try{localStorage.setItem(KK,String(keuze));}catch(e){}}}
 else{spModus=true;try{localStorage.setItem(SPK,n);}catch(e){}if(SV())SV().zetRol(r==='ou'?'ouder':'speler');}
 teken();scrollTo(0,0);
}
const IB=(sc,id,n,h)=>window.VVW&&VVW.indeling?VVW.indeling.blok(sc,id,n,h):h; // Indelen (1.61, indeling.js)
const IK=sc=>window.VVW&&VVW.indeling?VVW.indeling.knop(sc):'';
// ---------- de nieuwe Mijn van v2.0 (mijn2.js), alleen met de nieuwe stijl ----------
// Overzicht komt uit mijn2.js; de andere tabbladen houden hun inhoud, met erbij wat van het oude overzicht af ging.
const M2=()=>window.vvwMijn2&&vvwMijn2.aan()?vvwMijn2:null;
const GRP_TR2=GRP_TR.map(g=>g[0]==='wed'?['wed','Wedstrijd',['opst','teg','rw','wis','prog']]:g);
const tabsVan2=t=>tabsVan(t).concat(t.gid?[]:[['trg','Trainingen']],TM()&&(t.gid||isBeheerder())?[['wis','Wisselhelper']]:[],[['prog','Programma']]);
// alle teams en rollen op een rij voor de teamknop
function teamRijen(T){
 const M=teamRollen(T),o={tr:0,sp:1,ou:2};
 return Object.keys(M).flatMap(n=>M[n].map(r=>{const a=r==='tr'?null:spAanm().find(x=>x.team===n&&(x.rol==='ouder')===(r==='ou'));return {n,r,kind:a&&a.kind||'',wacht:!!a&&a.status==='nieuw'};})).sort((a,b)=>o[a.r]-o[b.r]);
}
const hulp2=()=>({spKomend,tegVan,kortNaam,jeugd:jeugdT,rwLaad,rwDagen,rwNodig,rwStand,auto:RWAUTO,doelen:spDoelen,positie:()=>{const p=POS.find(x=>x[0]===get(SPPK,'')&&x[0]!=='?');return p?p[1]:'';},kinderen:spAanm(),
 opstelling:t=>Math.min(6,opAantal(opVan(t,1)))});
const vak2=h=>h?'<div class="v-kaart m2-in">'+h+'</div>':'';
const vormHtml=t=>{const c=cijfersHtml(t,[]);return c?'<div class="mj-held">'+c+'</div>':'';};
const knop2=(T,n,r)=>M2().teamKnop(teamRijen(T),{n,r},{zelf:r==='tr'&&!spTeam()&&!spAanm().length,extra:r!=='tr'?'spwissel':isBeheerder()&&T.length<MAXT?'extra':'',rollen:ingelogdNu()&&window.vvwWieBen,uitleg:!alsTrainer()});
function nieuwSp(naam,st,ou,TB){
 const R=window.vvwRooster.deel,t={team:naam},ok=st.status==='ok',SC=ou?'mijn2-ou':'mijn2-sp',B=(id,n,h)=>IB(SC,id,n,h);
 const kop=knop2(alsTrainer()?teamsL():[],naam,ou?'ou':'sp')+tabBalk(TB,GRP_SP),probeer=f=>{try{return f()||'';}catch(e){if(window.console)console.warn('mijn2',e);return '';}};
 if(tab==='over'){const X=Object.assign(hulp2(),{aanmeld:vak2(aanmeldHtml(naam,st)),melding:ou?meldingHtml(naam):''});return kop+(ou?M2().ouder:M2().speler)(naam,st,X,B);}
 if(tab==='teg')return kop+vak2(tegHtml(t,true));
 if(tab==='prog')return kop+(ou&&ok?probeer(()=>R.agendaHtml(spAanm().filter(a=>a.rol==='ouder'&&a.status==='ok'),[])):'')+vak2(vormHtml(t))+vak2(progHtml(t));
 if(tab==='stand')return kop+probeer(()=>vvwKans.html(naam,ou?'ouder':'speler'))+vak2(standHtml(t));
 if(tab==='oefen')return kop+vak2(doelenHtml())+vak2(oefenHtml());
 if(tab==='rw')return kop+vak2(rwHtml(naam,false))+probeer(()=>R.takenHtml([ou?spAanm().find(a=>a.team===naam)||{team:naam,rol:'ouder'}:{team:naam,rol:'speler',naam:st.naam,kind:''}],'Ruilen',naam,true));
 if(tab==='spel')return kop+(ou?'':probeer(()=>vvwDuel.html(naam,true)))+vak2(vvwSpel.paneel(naam,{}))+probeer(()=>vvwClub.spelerHtml(naam,{ouder:ou,kind:st.kind||''}));
 // Van de trainer: prikbord, focuspunt, je rol, je opkomst en eerdere complimenten
 return kop+probeer(()=>R.prikHtml(naam,false))+(ou?'':probeer(()=>vanTrainer(R,naam,st)))+vak2(trnHtml(naam));
}
function vanTrainer(R,naam,st){
 const F=R.focusIk(naam),rol=R.rolVanMij(naam,st.naam||R.voornaam()),M=R.aanwIk(),id=R.teamId(naam);let h='';
 if(F&&F.f&&F.f.x)h+='<h3>Focuspunt van je trainer</h3><p>'+esc(F.f.x)+'</p>';
 if(rol)h+='<h3>Je basisrol: '+esc(rol.naam)+'</h3><div class="mj-act"><button type="button" class="mj-2" data-r="rot">Bekijk in de animatie</button></div>';
 if(M&&!M.fout){const g=+R.seizoenStart().replace(/-/g,''),nu=+R.ymd(Date.now()).replace(/-/g,''),L=M.l.filter(x=>x.team===id&&x.ev[0]==='t'&&+x.ev.slice(1,9)>=g&&+x.ev.slice(1,9)<=nu),ja=L.filter(x=>x.st==='ja').length;
  if(L.length)h+='<h3>Jouw opkomst dit seizoen</h3><p>'+ja+' van '+L.length+' trainingen</p>';}
 return vak2(h)+(window.vvwTeamgenoot?vvwTeamgenoot.eerderHtml(id):'');
}
function nieuwTr(T,t,P,nNieuw){
 const R=window.vvwRooster.deel,on=R.online(t),namen=P.map(p=>p.naam),kop=knop2(T,t.team,'tr')+tabBalk(tabsVan2(t),GRP_TR2,{spl:nNieuw}),probeer=f=>{try{return f()||'';}catch(e){if(window.console)console.warn('mijn2',e);return '';}};
 if(tab==='doel')return kop+(on?probeer(()=>vak2(R.focusHtml(t.team,R.spelersVan(t,namen)))):'')+vak2(doelHtml(t,P));
 if(tab==='opst')return kop+vak2(opstHtml(t,P,opSet,opZeker));
 if(tab==='kaar')return kop+vak2(kaartenHtml(t,P)+'<div class="mj-act"><button type="button" class="mj-2" data-a="leerlijn">Leerlijn'+(t.niv?' '+esc(nivNaam(t.niv)):'')+'</button></div>');
 if(tab==='trg')return kop+M2().eigen()+(t.gid?vak2(trgHtml(t)):'')+(on?probeer(()=>R.themaHtml(t.team)):'');
 if(tab==='teg')return kop+vak2(tegHtml(t));
 if(tab==='spl')return kop+vak2(splHtml(t));
 if(tab==='rw')return kop+vak2(rwHtml(t.team,true));
 if(tab==='wis')return kop+(probeer(()=>R.wisselHtml(t,R.spelersVan(t,namen)))||vak2('<p class="mj-geen">Zet eerst je spelers erin.</p>'));
 if(tab==='prog')return kop+vak2(vormHtml(t))+vak2(progHtml(t).replace(/<button[^>]*data-tab="stand"[^>]*>Stand<\/button>/,''))+vak2(standHtml(t));
 if(tab==='spel')return kop+vak2(vvwSpel.paneel(t.team,{trainer:true,beheerder:isBeheerder()}))+probeer(()=>vvwClub.trainerHtml(t,namen));
 const X=Object.assign(hulp2(),{instel:h=>h+(t.gid&&window.vvwDagvraag?probeer(()=>vvwDagvraag.trainerHtml(t.team)):'')+(t.gid?gedeeldHtml(t):'<p class="note mj-ged">Persoonlijk team: alleen jij ziet wat je hier invult.</p>')
   +'<div class="mj-act"><button type="button" class="mj-2" data-a="wijzig">Team wijzigen</button>'+(t.gid?'':'<button type="button" class="mj-2" data-a="ontkoppel">'+(form===false?'Zeker weten?':'Ontkoppelen')+'</button>')+'</div>'});
 return kop+M2().trainer(t,namen,X,(id,n,h)=>IB('mijn2-tr',id,n,h));
}
function teamHtml(){
 const l=LL();
 if(!l||!l.mag())return spelerPagina(); // rolwisselaar zit in spelerPagina (rolSeg)
 if(spModus)return spelerPagina(teamBalk(teamsL())||'<span></span>');
 const T=teamsL();
 // alleen de beheerder koppelt zelf teams; trainers krijgen hun team van de beheerder (#beheer > Trainers)
 const zelf=(()=>{try{return localStorage.getItem('vvw.rol')==='beheerder';}catch(e){return false;}})();
 if(!zelf&&form&&form.nieuw)form=null;
 if(!T.length&&!zelf&&M2())return '<h2>Nog geen team</h2><p>De beheerder koppelt je aan je team. Daarna staat het hier vanzelf.</p>';
 if(!T.length&&!zelf)return teamBalk([])+'<h2>Mijn team</h2><p>Je bent nog niet aan een team gekoppeld.</p><p class="note">De beheerder koppelt je aan het team dat je traint. Daarna verschijnt het hier vanzelf, met dezelfde spelers, kaarten en trainingen als de andere trainers van dat team.</p>';
 if(!T.length&&!form)form={nieuw:true};
 if(form)return '<h2>'+(form.wijzig!=null?'Team wijzigen':T.length?'Nog een team koppelen':'Mijn team koppelen')+'</h2>'
  +(T.length?'':'<p class="note">Kies het team dat je traint. Daarna zie je hier je spelers met hun laatste spelervolgkaart, maak je met één tik een nieuwe kaart en open je de Leerlijn van je team.</p>')+formHtml();
 if(keuze>=T.length)keuze=0;
 const t=T[keuze],P=spelers(t),HM=window.HM,club=HM&&HM.teams&&HM.teams().includes(t.team);
 let h='';
 if(!(M2()?tabsVan2(t):tabsVan(t)).some(([k])=>k===tab))tab='over';
 const nNieuw=t.gid&&SV()&&SV().lijst(t.team)?SV().lijst(t.team).l.filter(a=>a.status==='nieuw').length:0;
 if(t.gid&&SV()&&!SV().lijst(t.team)&&!splGehaald[t.team]){splGehaald[t.team]=1;SV().laadLijst(t.team);}
 if(M2())return nieuwTr(T,t,P,nNieuw);
 // tabbalk helemaal bovenaan (Yannick, 13-12): daaronder de rol-/teamknoppen en de teamkop
 h=tabBalk(tabsVan(t),GRP_TR,{spl:nNieuw});
 h=teamBalk(T)+h+heldHtml(t,P);
 if(tab==='doel')return h+doelHtml(t,P);
 if(tab==='opst')return h+opstHtml(t,P,opSet,opZeker);
 if(tab==='kaar')return h+kaartenHtml(t,P);
 if(tab==='trg')return h+trgHtml(t);
 if(tab==='teg')return h+tegHtml(t);
 if(tab==='spl')return h+splHtml(t);
 if(tab==='spel'&&window.vvwSpel)return h+vvwSpel.paneel(t.team,{trainer:true,beheerder:isBeheerder()});
 if(tab==='rw')return h+rwHtml(t.team,true);
 // Mijn per rol (1.54, rooster.js): eerstvolgende actie, aanwezigheid, wisselhelper, prikbord, getrainde thema's, trainingstijden
 // Indelen (1.61): elk blok kan aan of uit en omhoog of omlaag (indeling.js, alleen op dit toestel)
 const SC='mijn-tr';h+=IK(SC);
 try{if(window.vvwRooster)h+=IB(SC,'rooster','Eerstvolgende training en aanwezigheid',vvwRooster.trainerHtml(t,P.map(p=>p.naam)));}catch(e){}
 try{const k=window.vvwKans?vvwKans.html(t.team,'trainer'):'';if(k)h+=IB(SC,'kans','Kans van je team',k);}catch(e){} // Worden we kampioen? (kans.js)
 try{const k=t.gid&&window.vvwDagvraag?vvwDagvraag.trainerHtml(t.team):'';if(k)h+=IB(SC,'vraag','Wie van ons?',k);}catch(e){} // aan of uit voor het team
 try{if(window.vvwClub)h+=IB(SC,'club','MVP, challenge en Toto',vvwClub.trainerHtml(t,P.map(p=>p.naam)));}catch(e){} // Club (1.59, club.js)
 h+=IB(SC,'team','Gedeeld team',t.gid?gedeeldHtml(t):'<p class="note mj-ged">&#128274; Persoonlijk team: alleen jij ziet wat je hier invult. Een gedeeld team met de andere trainers koppelt de beheerder.</p>');
 h+=IB(SC,'wed','Volgende wedstrijd',wedHtml(t));
 const U=spUitslagen(t).slice(0,3);
 if(U.length)h+=IB(SC,'uitslagen','Laatste uitslagen','<h3>Laatste '+(U.length>1?'uitslagen':'uitslag')+'</h3><ul class="mj-tg-l mj-tg-u">'+U.map(uitslagRegel).join('')+'</ul>');
 if(t.gid||isBeheerder())h+=IB(SC,'rw','Rijden & wassen',rwKort(t.team));
 h+=IB(SC,'snel','Snelknoppen','<div class="mj-act"><button type="button" data-a="training">Training maken</button>'
  +'<button type="button" class="mj-2" data-a="leerlijn">Leerlijn'+(t.niv?' '+esc(nivNaam(t.niv)):'')+'</button>'
  +(club?'<button type="button" class="mj-2" data-a="wedstrijden">Programma en stand</button>':'')
  +'<button type="button" class="mj-2" data-tab="kaar">Kaarten bekijken &#8250;</button></div>');
 if(!spTeam()&&!spAanm().length)h+='<p class="note">Speel je zelf ook in een team? <button type="button" class="mj-lnk" data-a="modsp">Kies je team als speler</button>: dan zie je ook je eigen wedstrijden, stand en doelen.</p>';
 return h;
}
// tabblad Kaarten: spelerslijst en spelervolgkaarten (eerder op het Overzicht)
function kaartenHtml(t,P){
 let h='<div class="mj-act"><button type="button" data-a="kaart">Nieuwe spelervolgkaart</button></div>';
 h+='<h3>Spelers'+(P.length?' ('+P.length+')':'')+'</h3>';
 h+=P.length?'<ul class="mj-sp">'+P.map((p,i)=>spelerHtml(p,i,t)).join('')+'</ul>'
  :'<p class="mj-geen">Nog geen spelers. Zet hieronder de voornamen van je spelers, of vul meteen een spelervolgkaart in met teamnaam '+esc(t.team)+'.</p>';
 h+='<form class="mj-add" id="mjAdd" novalidate><input name="n" maxlength="40" placeholder="Voornaam van een speler" aria-label="Voornaam van een speler" autocomplete="off"><button type="submit">Toevoegen</button></form>'
  +'<p class="note">Alleen voornamen. Spelers en kaarten horen bij dit team als de teamnaam op de kaart gelijk is ('+esc(t.team)+'). '+(t.gid?'De spelerslijst en de kaarten met deze teamnaam deel je met de andere trainers van dit team.':'Je kaarten en je spelerslijst ziet alleen jij.')+'</p>';
 return h;
}

// ---------- Mijn trainingen ----------
// het gedeelde team waarmee je een training deelt: het gekozen team als dat gedeeld is, anders het eerste gedeelde
function deelTeam(){const T=teamsL();return (T[keuze]&&T[keuze].gid)?T[keuze]:T.find(x=>x.gid)||null;}
// in Mijn team: kort blok met de laatste 3 trainingen; alles staat op de pagina Mijn trainingen (knop in het menu en op Home)
function trHtml(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 return '<div class="mj-k"><h2>Mijn trainingen</h2>'+(L.length?'<button type="button" class="mj-klein" data-a="alletr">Alle trainingen ('+L.length+') &#8250;</button>':'')+'</div>'
  +(L.length?'<ul class="mj-tr" style="margin-top:10px">'+L.slice(0,3).map(x=>'<li><button type="button" class="mj-open" data-tr="'+x.s+x.i+'"><b>'+esc(x.name)+'</b><small>'+esc(x.soort)+(x.t?' · bewaard '+D(x.t):'')+'</small></button></li>').join('')+'</ul>'
   +'<p class="note">Kopie maken, naam wijzigen, delen of verwijderen doe je bij <b>Alle trainingen</b>.</p>'
   :'<p class="mj-geen">Nog geen bewaarde trainingen. Maak een training en kies <b>Bewaar</b>; dan staat hij hier.</p>')
  +'<div class="mj-act"><button type="button" data-a="nieuwm">Nieuwe training mini’s</button><button type="button" data-a="nieuws">Nieuwe training jeugd &amp; senioren</button></div>';
}
function verwijderTr(s,i){
 const k=s==='m'?'vvw.trainingen':'vvw.senioren.bewaard',a=get(k,[]);if(!Array.isArray(a)||!a[i])return;
 const n=a[i].name;a.splice(i,1);put(k,a);
 try{if(s==='m'&&typeof savedUI==='function')savedUI();if(s==='s'&&window.senSavedUI)senSavedUI();}catch(e){}
 try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}
 melding('Training verwijderd: '+n);
}

// ---------- tekenen en knoppen ----------
function teken(){
 const v=$('v_mijn');if(!v||!zichtbaar)return;try{if(window.vvwMijnBalk)vvwMijnBalk();}catch(e){}
 const f=document.activeElement&&v.contains(document.activeElement)&&document.activeElement.name==='n'&&document.activeElement.closest('#mjAdd');
 const ae=document.activeElement,sf=ae&&v.contains(ae)&&ae.closest&&ae.closest('#mjScout')&&ae.name==='x'?[ae.selectionStart,ae.selectionEnd]:null;
 const nf=ae&&ae.closest&&ae.closest('#mjNaam')&&ae.name==='n'?[ae.selectionStart,ae.selectionEnd]:null;
 const otb=v.querySelector('.mj-tabs'),sx=otb?otb.scrollLeft:0;
 const m2=M2(),wie=m2&&m2.waar(v),nw=!!m2;let inh=teamHtml();
 // nog geen team, of een team kiezen: één kaart, met voor trainers hun bewaarde trainingen en oefeningen eronder
 if(nw&&!inh.startsWith('<div class="m2-team">'))inh=vak2(inh)+(alsTrainer()||isBeheerder()?m2.eigen():'');
 v.innerHTML='<div class="mj'+(nw?' m2':'')+'"><section class="'+(nw?'':'card ')+'mj-team">'+(window.vvwOnboarding?vvwOnboarding.kaart():'')+naamVraag()+inh+(!nw&&ingelogdNu()&&window.vvwWieBen?'<div class="mj-act mj-rollen"><button type="button" class="mj-2" data-a="rollen">Mijn rollen</button></div>':'')+'</section></div>'; // trainingen staan onder het tabblad Trainingen (nl.js)
 try{if(window.VVW&&VVW.indeling)VVW.indeling.toepas(v);}catch(e){}
 koppel(v);if(m2)try{vvwMijnBalk();}catch(e){}if(nw){m2.koppel(v,teken);m2.terug(v,wie);}if(f&&$('mjAdd'))$('mjAdd').n.focus();
 if(nf&&$('mjNaam')){const i=$('mjNaam').n;i.focus();try{i.setSelectionRange(nf[0],nf[1]);}catch(e){}}
 // telefoon: tabbalk schuift zijwaarts; positie houden en het gekozen tabblad helemaal in beeld
 const ntb=v.querySelector('.mj-tabs');if(ntb&&ntb.scrollWidth>ntb.clientWidth){ntb.scrollLeft=sx;const a=ntb.querySelector('[aria-selected=true]');
  if(a){const r=a.getBoundingClientRect(),q=ntb.getBoundingClientRect();if(r.left<q.left+10||r.right>q.right-24)ntb.scrollLeft+=r.left-q.left-(q.width-r.width)/2;}}
 if(sf&&$('mjScout')){const x=$('mjScout').x;x.focus();try{x.setSelectionRange(sf[0],sf[1]);}catch(e){}}
}
window.vvwMijnIndelen=()=>{tab='over';form=null;setView('mijn');teken();VVW.indeling.open(!spModus&&alsTrainer()?'mijn2-tr':isOuder(spTeam())?'mijn2-ou':'mijn2-sp');}; // meer.js, nieuwe stijl
window.vvwMijnTeken=()=>{try{teken();}catch(e){}}; // voor Indelen (indeling.js): standaardvolgorde terugzetten
function koppel(v){
 const T=teamsL(),t=T[keuze],l=LL(),P=t?spelers(t):[];
 try{if(t&&t.gid&&!spModus&&window.vvwSpelers)autoSpelers(t);}catch(e){}
 const on=(sel,fn)=>v.querySelectorAll(sel).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 on('[data-a="home"]',()=>{setView('home');scrollTo(0,0);});
 on('[data-a="login"]',()=>{if(window.vvwAcc&&vvwAcc.dlg)vvwAcc.dlg();});
 const nmf=$('mjNaam');if(nmf)nmf.n.oninput=()=>{nmTyp=nmf.n.value;};
 if(nmf)nmf.onsubmit=async e=>{e.preventDefault();const n=nmf.n.value.trim();if(!n){nmf.n.focus();return;}nmf.querySelector('button').disabled=true;
  try{melding(await vvwAcc.naamOveral(n)?'Je naam is opgeslagen':'Je naam is opgeslagen, maar nog niet bij elk team. Probeer het later opnieuw bij Mijn rollen');}catch(x){melding('Opslaan lukte niet, probeer het opnieuw');}teken();};
 // trainer die ook speelt
 on('[data-a="modtr"]',()=>{spModus=false;spForm=false;tab='over';teken();});
 on('[data-m2t]',b=>{M2().dicht('team');kiesTeamRol(alsTrainer()?teamsL():[],b.dataset.m2t,b.dataset.m2r);});
 on('[data-tn]',b=>kiesTeamRol(teamsL(),b.dataset.tn));
 // rolwisselaar (1.54): naar de trainer-, speler- of ouderweergave, met het team dat bij die rol hoort
 on('[data-rseg]',b=>{const r=b.dataset.rseg,TT=teamsL(),per=rolPer(TT);
  const n=r==='tr'?(TT[keuze]||TT[0]||{}).team:(per[r].includes(spTeam())?spTeam():per[r][0]);if(!n)return;
  if(r!=='tr'&&!alsTrainer()){try{localStorage.setItem(SPK,n);}catch(e){}const a=spAanm().find(x=>x.team===n&&(x.rol==='ouder')===(r==='ou'));if(SV())SV().zetRol(a?a.rol:r==='ou'?'ouder':'speler');spForm=false;tab='over';teken();scrollTo(0,0);return;}
  kiesTeamRol(TT,n,r);});
 try{if(window.vvwRooster)vvwRooster.koppel(v,{naamNieuw:()=>{if(t){autoKlaar[t.team]=0;autoSpelers(t);}},t:!spModus&&alsTrainer()?t:null,namen:P.map(p=>p.naam),team:spTeam(),ouders:spAanm(),
  naarRw:n=>{try{localStorage.setItem(SPK,n);}catch(e){}const a=spAanm().find(x=>x.team===n);if(a&&SV())SV().zetRol(a.rol);if(alsTrainer())spModus=true;spForm=false;tab='rw';teken();scrollTo(0,0);}});}catch(e){}
 try{if(window.vvwClub)vvwClub.koppel(v);}catch(e){} // Club (1.59): knoppen van MVP, challenge en Toto (luistert één keer op v)
 on('[data-rl]',b=>kiesTeamRol(teamsL(),(!spModus&&teamsL().length?(teamsL()[keuze]||teamsL()[0]).team:spTeam()),b.dataset.rl));
 // naar de speler- of ouderweergave: een team met die rol kiezen als het huidige team een andere rol heeft
 const naarRol=r=>{spModus=true;tab='over';const A=spAanm(),n=spTeam();
  if(!n||isOuder(n)!==(r==='ouder')){const a=A.find(x=>(x.rol==='ouder')===(r==='ouder'));if(a){try{localStorage.setItem(SPK,a.team);}catch(e){}if(SV())SV().zetRol(a.rol);}else if(SV()&&!A.length)SV().zetRol(r);}
  teken();scrollTo(0,0);};
 on('[data-a="modsp"]',()=>naarRol('speler'));
 on('[data-a="modou"]',()=>naarRol('ouder'));
 on('[data-a="rollen"]',()=>{if(window.vvwWieBen)vvwWieBen.open();});
 // spelers: agenda, positie, doelen, uitleg
 const hier=()=>!spModus&&alsTrainer()&&t?t.team:spTeam();
 on('[data-a="agenda"]',()=>{const n=hier();if(n)agendaAlles({team:n});});
 on('[data-a="meldingen"]',()=>vvwMeer.toonMeldingen());
 on('[data-pos]',b=>{const k=b.dataset.pos;put(SPPK,get(SPPK,'')===k?'':k);teken();});
 v.querySelectorAll('[data-dk]').forEach(c=>c.onchange=()=>{const a=spDoelen(),d=a[+c.dataset.dk];if(!d)return;d.k=c.checked;put(SPDK,a);if(c.checked)melding('Doel gehaald, goed bezig!');teken();});
 on('[data-dw]',b=>{const a=spDoelen();a.splice(+b.dataset.dw,1);put(SPDK,a);teken();});
 const dl=$('mjDoel');if(dl)dl.onsubmit=e=>{e.preventDefault();const x=dl.x.value.trim().replace(/\s+/g,' ').slice(0,80);if(!x){dl.x.focus();return;}const a=spDoelen();if(a.length>=10)return;a.push({x,k:false,t:Date.now()});put(SPDK,a);teken();const n=$('mjDoel');if(n)n.x.focus();};
 on('[data-nr]',b=>{setView(b.dataset.nr);scrollTo(0,0);});
 // spelersversie: team kiezen of wisselen, wedstrijdinfo
 on('[data-a="spwissel"]',()=>{spForm=true;teken();});
 on('[data-spk]',b=>{const n=b.dataset.spk,a=(SV()&&SV().mijnAanm()||[]).find(x=>x.team===n);try{localStorage.setItem(SPK,n);}catch(e){}if(a&&SV())SV().zetRol(a.rol);spForm=false;tab='over';teken();});
 on('[data-spwie]',b=>{spWie=spTeam();SV().zetRol(b.dataset.spwie);teken();});
 on('[data-sprol]',b=>{if(SV())SV().zetRol(b.dataset.sprol);teken();});
 // rijden & wassen
 // plek (optioneel) = selector van de opslaanknop die Bezig/Opgeslagen laat zien (VVW.opslaan in util.js)
 const rwDo=async(f,ok,plek)=>{try{await (plek?VVW.opslaan(plek,async()=>{await f();}):f());if(ok)melding(ok);}catch(x){melding(x&&x.status===403?'Dat mag niet (alleen met akkoord van de trainer)':x&&x.status===401?'Log eerst in op Home bij Mijn account':'Dat lukte niet, probeer het opnieuw');}teken();};
 on('[data-rwrij]',b=>{if(!rwNu)return;const k=b.dataset.rwrij,sel=v.querySelector('[data-rwp="'+k+'"]');rwDo(()=>SV().schrijfIn(rwNu.team,k,'rij',rwMijnNaam(rwNu.team,rwNu.tr),sel?+sel.value:3),'Top, je rijdt! Dank je wel');});
 on('[data-rwwas]',b=>{if(!rwNu)return;rwDo(()=>SV().schrijfIn(rwNu.team,b.dataset.rwwas,'was',rwMijnNaam(rwNu.team,rwNu.tr),0),'Top, jij wast de shirts! Dank je wel');});
 on('[data-rwx]',b=>{if(!rwNu)return;const id=b.dataset.rwx;if(rwZeker!==id){rwZeker=id;teken();return;}rwZeker=null;rwDo(()=>SV().hulpWeg(rwNu.team,id),'Weggehaald');});
 on('[data-rwag]',b=>{if(rwNu)rwAgenda(rwNu.team,b.dataset.rwag);});
 on('[data-a="rwplan"]',()=>{if(!rwNu)return;rwP={team:rwNu.team,rijders:Math.min(8,Math.ceil(rwNodig(rwNu.team,SV().info(rwNu.team)||{})/RWAUTO))};teken();});
 on('[data-a="rwplanx"]',()=>{rwP=null;teken();});
 on('[data-a="rwplanok"]',()=>{if(rwNu)rwPlanZet(rwNu.team);});
 const rwpl=$('mjRwPl');if(rwpl)rwpl.onsubmit=e=>{e.preventDefault();const r=Math.max(1,Math.min(8,+rwpl.r.value||1));if(rwNu)rwPlanMaak(rwNu.team,r);};
 on('[data-a="rwdeel"]',()=>{if(rwNu)vvwWhatsApp(rwTekst(rwNu.team));});
 const rwp=$('mjRwPlus');if(rwp)rwp.onsubmit=e=>{e.preventDefault();const n=rwp.n.value.trim();if(!n){rwp.n.focus();return;}
  if(rwp.s.value==='was'){const a=((SV().hulp(rwNu.team)||{}).l||[]).find(x=>x.soort==='was'&&x.w===rwp.d.value);if(a){melding(a.naam+' wast die dag al');return;}}
  rwDo(()=>SV().schrijfIn(rwNu.team,rwp.d.value,rwp.s.value,n,+rwp.p.value),n+' staat erbij');};
 v.querySelectorAll('form[data-rwv]').forEach(f=>f.onsubmit=e=>{e.preventDefault();if(!rwNu)return;const t2=f.v.value;rwDo(()=>SV().zetVertrek(rwNu.team,f.dataset.rwv,t2),t2?'Vertrektijd bewaard: '+t2:'Vertrektijd gewist, de schatting staat er weer','form[data-rwv="'+VVW.attr(f.dataset.rwv)+'"] button');});
 const rwi=$('mjRwIn');if(rwi)rwi.onsubmit=e=>{e.preventDefault();const p=+rwi.p.value;if(!(p>=1&&p<=30)){rwi.p.focus();return;}rwDo(()=>SV().zetPlekken(rwNu.team,p),'Bewaard: '+p+' plekken nodig','#mjRwIn button');};
 on('[data-a="slmaak"]',async()=>{try{await SV().maakSpelerLink(t.team);melding('Speler-link gemaakt; tik op Delen');}catch(x){melding(x&&x.status===403?'Dat mag niet (alleen trainers van dit team)':'Dat lukte niet, probeer het opnieuw');}teken();});
 on('[data-a="olmaak"]',async()=>{try{await SV().maakSpelerLink(t.team,'ouder');melding('Ouder-link gemaakt; tik op Delen');}catch(x){melding(x&&x.status===403?'Ouder-links staan nog niet aan, of je bent geen trainer van dit team':'Dat lukte niet, probeer het opnieuw');}teken();});
 on('[data-slw]',b=>{if(!t)return;if(b.dataset.slr==='ouder'){vvwWhatsApp('Hoi ouders van '+t.team+'! Open deze link in de app van VV Woudenberg, log in met Google of e-mail en vul je voornaam en die van je kind in. Je ziet dan meteen het programma en geeft op wanneer je kunt rijden of wassen (de link werkt '+(SV().LINKDAGEN||30)+' dagen):\n'+SV().spLink(b.dataset.slw,t.team,'ouder'));return;}vvwWhatsApp('Hoi! Je bent speler van '+t.team+'. Open deze link in de app van VV Woudenberg, log in met Google of e-mail en vul je voornaam in; dan sta je meteen in de spelerslijst:\n'+SV().spLink(b.dataset.slw,t.team,'speler'));});
 on('[data-slx]',async b=>{const c=b.dataset.slx;if(splZeker!=='sl'+c){splZeker='sl'+c;teken();return;}splZeker=null;try{await SV().trekSpelerLinkIn(t.team,c);melding('Speler-link ingetrokken');}catch(x){melding('Dat lukte niet, probeer het opnieuw');}teken();});
 on('[data-a="obverder"]',()=>vvwOnboarding.verder());
 on('[data-a="obweg"]',()=>{vvwOnboarding.weg();teken();});
 on('[data-a="teamlink"]',()=>{if(!t)return;const jg2=jeugdT(t.team);vvwWhatsApp('Hoi '+(jg2?'spelers en ouders':'spelers')+' van '+t.team+'! Open deze link in de app van VV Woudenberg, log in met Google of e-mail en meld je aan als '+(jg2?'speler of ouder':'speler')+'. Ik geef daarna akkoord:\n'+appLink()+'#team='+encodeURIComponent(t.team));});
 on('[data-a="ouderlink"]',()=>{if(!t)return;vvwWhatsApp('Hoi ouders van '+t.team+'! In de app van VV Woudenberg geef je voortaan op wanneer je kunt rijden of de shirts kunt wassen. Open deze link, log in met Google of e-mail en meld je aan als ouder; ik geef daarna akkoord:\n'+appLink()+'#ouders='+encodeURIComponent(t.team));});
 on('[data-a="spannuleer"]',()=>{spForm=false;teken();});
 const spf=$('mjSpForm');if(spf)spf.onsubmit=e=>{e.preventDefault();const n=spf.t.value;if(!n){spf.t.focus();return;}
  if(spf.closest('section')&&!spf.closest('section').querySelector('[data-sprol]')&&SV())SV().zetRol('speler');
  try{localStorage.setItem(SPK,n);}catch(e){}spForm=false;spGehaald={};tab='over';melding(n+' is nu jouw team');try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}teken();scrollTo(0,0);};
 on('[data-spset]',b=>{spSet=+b.dataset.spset;teken();});
 const spa=$('mjSpAan');if(spa)spa.onsubmit=async e=>{e.preventDefault();const n=spa.n.value.trim();if(!n){spa.n.focus();return;}const btn=spa.querySelector('button');btn.disabled=true;
  if(spa.k&&!spa.k.value.trim()){spa.k.focus();btn.disabled=false;return;}try{await SV().aanmelden(spTeam(),n,isOuder(spTeam())?{rol:'ouder',kind:spa.k?spa.k.value.trim():''}:{rol:'speler'});melding('Aangemeld bij '+spTeam()+'; je trainer krijgt het te zien');mijnGehaald=false;vvwAcc.zetNaam(n).catch(()=>{});}catch(x){btn.disabled=false;melding(x&&x.status===403?'Aanmelden lukt niet (is je e-mailadres bevestigd?)':'Aanmelden lukte niet, probeer het opnieuw');}teken();};
 on('[data-a="spaf"]',async()=>{try{await SV().afmelden(spTeam());melding('Aanmelding verwijderd');mijnGehaald=false;try{localStorage.removeItem(SPK);}catch(e){}}catch(x){melding('Dat lukte niet, probeer het opnieuw');}teken();});
 // trainer: aanmeldingen van spelers
 const splDo=async(f,ok)=>{try{await f();if(ok)melding(ok);}catch(x){melding(x&&x.status===403?'Dat mag niet (alleen trainers van dit team)':'Dat lukte niet, probeer het opnieuw');}teken();};
 v.querySelectorAll('[data-nrid]').forEach(i=>{i.onchange=async()=>{const n=SV().nrSchoon(i.value);i.value=n;try{await VVW.opslaan('[data-nrs="'+VVW.attr(i.dataset.nrid)+'"]',()=>SV().zetNr(i.dataset.nrid,n));melding(n?'Rugnummer '+n+' opgeslagen':'Rugnummer gewist');}catch(x){melding(x&&x.status===403?'Rugnummer opslaan kan nog niet (regels worden bijgewerkt)':'Dat lukte niet, probeer het opnieuw');}teken();};});
 on('[data-spok]',b=>splDo(()=>SV().beslis(b.dataset.spok,'ok'),'Akkoord: de speler ziet nu wat je deelt'));
 on('[data-spnee]',b=>splDo(()=>SV().beslis(b.dataset.spnee,'nee'),'Aanmelding geweigerd'));
 on('[data-spweg]',b=>{const id=b.dataset.spweg;if(splZeker!==id){splZeker=id;teken();return;}splZeker=null;splDo(()=>SV().weg(id),'Toegang ingetrokken');});
 const ui=$('mjUit');if(ui&&t)ui.onsubmit=async e=>{e.preventDefault();const n=ui.n.value.trim();if(!n){ui.n.focus();return;}
  try{const u=await SV().nodigUit(t.team,n);vvwWhatsApp(SV().uitTekst(t.team,u));melding('Uitnodiging voor '+n+' gemaakt');}catch(x){melding(x&&x.status===403?'Uitnodigen mag niet (alleen trainers van dit team)':'Uitnodigen lukte niet, probeer het opnieuw');}teken();};
 on('[data-uitw]',b=>{const L=SV().uitnodigingen(t.team),u=L&&L.l.find(x=>x.code===b.dataset.uitw);if(u)vvwWhatsApp(SV().uitTekst(t.team,u));});
 on('[data-uitx]',b=>{const c=b.dataset.uitx;if(splZeker!=='u'+c){splZeker='u'+c;teken();return;}splZeker=null;splDo(()=>SV().trekIn(t.team,c),'Uitnodiging ingetrokken');});
 const spd=$('mjSpDeel');if(spd&&t)spd.onsubmit=e=>{e.preventDefault();splDo(()=>SV().deel(t.team,{bericht:spd.b.value.trim(),opst:spd.o.checked?opstVoorSpelers(t):null}),'Gedeeld met de spelers van '+t.team);};
 on('[data-wp]',b=>{const w=spKomend({team:hier()})[+b.dataset.wp];if(w&&window.VVW_WED)VVW_WED.open(w);});
 on('[data-tk]',b=>{keuze=+b.dataset.tk;try{localStorage.setItem(KK,String(keuze));}catch(e){}form=null;teken();});
 on('[data-a="extra"]',()=>{form={nieuw:true};teken();});
 on('[data-a="wijzig"]',()=>{form={wijzig:keuze};teken();});
 on('[data-a="annuleer"]',()=>{form=null;teken();});
 on('[data-a="ontkoppel"]',b=>{if(form!==false){form=false;teken();return;}form=null;const a=teamsL();const x=a.splice(keuze,1)[0];keuze=0;bewaarTeams(a);melding((x?x.team:'Team')+' is ontkoppeld; de kaarten blijven bewaard');teken();});
 const spT=()=>(spModus||!alsTrainer())&&spTeam()?{team:spTeam()}:t||(spTeam()?{team:spTeam()}:null);
 const wedOpen=()=>{const x=spT();if(x&&window.HM&&HM.kiesTeam)HM.kiesTeam(x.team);setView('home');scrollTo(0,0);};
 on('[data-a="wedstrijden"]',wedOpen);
 on('[data-a="leerlijn"]',()=>l&&l.open({niv:t.niv,vanTeam:true}));
 on('[data-a="kaart"]',()=>l&&l.open({niv:t.niv,nieuw:{naam:'',team:t.team},vanTeam:true}));
 on('[data-a="training"]',()=>{const n=niveaus().find(x=>x.id===t.niv);
  if(n&&n.mini){setView('gen');setTimeout(()=>{const b=document.querySelector('#lv button[aria-label="Level '+n.mini+'"]');if(b)b.click();},50);}else setView('sen');scrollTo(0,0);});
 on('[data-nk]',b=>{const p=P[+b.dataset.nk];if(p&&l)l.open({niv:t.niv||(p.k[0]&&p.k[0].niv),nieuw:{naam:p.naam,team:t.team},vanTeam:true});});
 on('[data-ok]',b=>{const p=P[+b.dataset.ok];if(p&&p.k[0]&&l)l.open({kaart:p.k[0].id,vanTeam:true});});
 on('[data-vg]',b=>{const p=P[+b.dataset.vg];if(p&&p.k[0]&&l)l.open({niv:p.k[0].niv,vergelijk:l.spSleutel(p.k[0]),vanTeam:true});});
 on('[data-sw]',b=>{const p=P[+b.dataset.sw];if(!p)return;const a=teamsL(),x=a[keuze];x.spelers=(x.spelers||[]).filter(n=>String(n).trim().toLowerCase()!==p.naam.toLowerCase());bewaarTeams(a);teken();});
 const add=$('mjAdd');if(add)add.onsubmit=e=>{e.preventDefault();const n=add.n.value.trim().replace(/\s+/g,' ').slice(0,40);if(!n){add.n.focus();return;}
  const a=teamsL(),x=a[keuze];x.spelers=Array.isArray(x.spelers)?x.spelers:[];
  if(P.some(p=>p.naam.toLowerCase()===n.toLowerCase())){melding(n+' staat er al');return;}
  if(x.spelers.length>=MAXS){melding('Maximaal '+MAXS+' spelers in de lijst');return;}
  x.spelers.push(n);x.t=Date.now();bewaarTeams(a);teken();};
 const fm=$('mjForm');
 if(fm){
  const ander=()=>{const a=fm.t.value==='__ander';$('mjAnder').hidden=!a;if(a)fm.a.focus();};
  fm.t.onchange=()=>{ander();const naam=fm.t.value;if(naam&&naam!=='__ander'&&!fm.n.value){const K=l?l.kaarten():[];const k=K.filter(x=>zelfdeTeam(x.team,naam)).sort((a,b)=>(b.datum||'').localeCompare(a.datum||''))[0];const g=(k&&k.niv)||raadNiv(naam);if(g&&[...fm.n.options].some(o=>o.value===g))fm.n.value=g;}};
  fm.onsubmit=e=>{e.preventDefault();let naam=fm.t.disabled?(teamsL()[form.wijzig]||{}).team:fm.t.value==='__ander'?fm.a.value.trim().slice(0,40):fm.t.value;
   if(!naam){(fm.t.value==='__ander'?fm.a:fm.t).focus();return;}
   const a=teamsL(),i=form&&form.wijzig!=null?form.wijzig:-1;
   if(a.some((x,j)=>j!==i&&zelfdeTeam(x.team,naam))){melding(naam+' is al gekoppeld');return;}
   const oud=i>=0?a[i]:{spelers:[]};const x=oud.gid?Object.assign({},oud,{niv:fm.n.value||'',t:Date.now()}):{team:naam,niv:fm.n.value||'',spelers:Array.isArray(oud.spelers)?oud.spelers:[],t:Date.now()};
   if(i>=0)a[i]=x;else{a.push(x);keuze=a.length-1;}
   try{localStorage.setItem(KK,String(keuze));}catch(e){}
   bewaarTeams(a);const klaar=()=>{form=null;melding(i>=0?'Team bijgewerkt':naam+' is nu jouw team');teken();};
   if(i<0){klaar();return;}
   const fo=form;VVW.opslaan('#mjForm button[type="submit"]',VVW.online).then(()=>VVW.wacht(900)).then(()=>{if(form===fo)klaar();});};
 }
 on('[data-tab]',b=>{tab=b.dataset.tab;
  // tabbalk staat vast bovenin: was je al naar beneden gescrold, begin dan bovenaan het nieuwe tabblad
  const tb=document.querySelector('.mj .mj-tabs'),vast=tb&&tb.getBoundingClientRect().top<=parseFloat(getComputedStyle(tb).top||0)+1&&scrollY>0;teken();
  const n=document.querySelector('.mj .mj-tabs');if(!n)return;
  // tabbalk stond vast bovenin: begin bovenaan het nieuwe tabblad (de tabbalk staat bovenaan de kaart)
  if(vast){const c=n.closest('.mj-team')||n.parentElement;scrollTo(0,Math.max(0,c.getBoundingClientRect().top+scrollY-8));}});
 on('[data-a="wedpag"]',()=>{const x=spT();const w=x&&volgendeW(x);if(w&&window.VVW_WED)VVW_WED.open(w);});
 // tegenstander: scoutingnotities en puntenverloop
 const scf=$('mjScout');
 if(scf){const opp=tegVan(volgendeW(t));
  scf.x.oninput=()=>{scDraft={k:skey(opp),x:scf.x.value};};
  scf.onsubmit=e=>{e.preventDefault();if(!opp)return;bewaarScout(opp,scf.x.value);scZeker=null;scDraft=null;melding(scf.x.value.trim()?'Notitie over '+kortNaam(opp)+' bewaard':'Notitie gewist');teken();VVW.opslaan('#mjScout button[type="submit"]',VVW.online);};
  v.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{const x=scf.x,r=x.value.replace(/\s+$/,'');x.value=(r?r+'\n':'')+'• '+b.dataset.tip+': ';scDraft={k:skey(opp),x:x.value};x.focus();try{x.setSelectionRange(x.value.length,x.value.length);}catch(e){}});
  on('[data-a="scweg"]',()=>{const sc=scoutVan(t,opp);if(!sc)return;if(scZeker!==sc.k){scZeker=sc.k;teken();return;}scZeker=null;bewaarScout(opp,'');scDraft=null;melding('Notitie gewist');teken();});}
 const od=v.querySelector('.mj-tg-oud');if(od)od.ontoggle=()=>{scOud=od.open;};
 if(window.HM&&HM.koppelVerloop&&v.querySelector('.mj-tg-uv'))HM.koppelVerloop(v);
 // opstelling per set
 const opZet=f=>{const a=teamsL(),x=a[keuze];if(!x)return;f(x);x.t=Date.now();bewaarTeams(a);opSpelers(x);teken();};
 on('[data-set]',b=>{opSet=+b.dataset.set;opZeker=0;teken();});
 v.querySelectorAll('[data-rol]').forEach(sl=>sl.onchange=()=>opZet(x=>{const k=opKey(opSet);x[k]=Object.assign({},x[k]||{});if(sl.value)x[k][sl.dataset.rol]=sl.value;else delete x[k][sl.dataset.rol];}));
 on('[data-oprot]',b=>opZet(x=>{x.opstR=Object.assign({},x.opstR||{});x.opstR[opSet]=(opRot(x,opSet)-1+ +b.dataset.oprot+6)%6+1;}));
 on('[data-a="opkopie"]',()=>{if(opSet<2)return;opZet(x=>{x[opKey(opSet)]=Object.assign({},x[opKey(opSet-1)]||{});x.opstR=Object.assign({},x.opstR||{});x.opstR[opSet]=opRot(x,opSet-1);});melding('Set '+(opSet-1)+' gekopieerd naar set '+opSet);});
 on('[data-a="opleeg"]',()=>{if(opZeker!==opSet){opZeker=opSet;teken();return;}opZeker=0;opZet(x=>{x[opKey(opSet)]={};if(x.opstR)x.opstR=Object.assign({},x.opstR,{[opSet]:1});});melding('Set '+opSet+' is leeggemaakt');});
 on('[data-a="rotnamen"]',()=>{window.vvwRotNamen={team:t.team+' · set '+opSet,n:Object.assign({},opVan(t,opSet))};try{rotN=opRot(t,opSet);rotF=0;}catch(e){}if(window.vvwJouwPos)vvwJouwPos.team();setView('rot');scrollTo(0,0);});
 on('[data-a="opstposter"]',()=>{if(window.vvwPoster)vvwPoster.opstelling(t,opSet);});
 on('[data-a="opstdeel"]',()=>vvwWhatsApp(opstTekst(t,opSet)));
 on('[data-a="opstalle"]',()=>vvwWhatsApp(opstTekst(t)));
 // training delen: even openen (dan is de tekst er), WhatsApp starten en terug naar Mijn
 on('[data-deel]',b=>{const s=b.dataset.deel,k=s[0],i=+s.slice(1);if(!window.vvwOpenTraining)return;
  const deel=()=>{let tx='';try{tx=k==='m'?miniText()+'\n\nOpenen in de app: '+miniLink():senText()+'\n\nDe app: '+appLink();}catch(e){}
   if(tx)vvwWhatsApp(tx);setView('mijn');scrollTo(0,0);};
  naOpenen(k,i,deel);});
 on('[data-tr]',b=>{const s=b.dataset.tr;if(window.vvwOpenTraining)vvwOpenTraining(s[0],+s.slice(1));});
 // gedeelde trainingen van het team
 on('[data-tdeel]',b=>{const s=b.dataset.tdeel,G=deelTeam();if(!G||!TM())return;const d=get(s[0]==='m'?'vvw.trainingen':'vvw.senioren.bewaard',[])[+s.slice(1)];
  if(TM().deel(G.gid,s[0],d))melding((d.name||'Training')+' staat nu bij '+G.team+' > Trainingen');teken();});
 on('[data-trgo]',b=>{if(t&&t.gid&&TM())TM().open(t.gid,b.dataset.trgo);});
 on('[data-trgw]',b=>{const k='g'+b.dataset.trgw;if(trZeker!==k){trZeker=k;teken();return;}trZeker=null;if(t&&t.gid&&TM()){TM().weg(t.gid,b.dataset.trgw);melding('Weggehaald bij '+t.team);}teken();});
 on('[data-weg]',b=>{const s=b.dataset.weg;if(trZeker!==s){trZeker=s;teken();return;}trZeker=null;verwijderTr(s[0],+s.slice(1));teken();});
 on('[data-a="nieuwm"]',()=>{setView('gen');scrollTo(0,0);});
 on('[data-a="nieuws"]',()=>{setView('sen');scrollTo(0,0);});
 on('[data-a="alleoef"]',()=>{setView('mijnoef');scrollTo(0,0);});
 on('[data-a="alletr"]',()=>{setView('mijntr');scrollTo(0,0);});
}

// ---------- pagina Mijn trainingen (december 2026) ----------
// Eigen pagina (weergave v_mijntr) met al je bewaarde trainingen: Mini's (vvw.trainingen) en Jeugd & Senioren
// (vvw.senioren.bewaard), nieuwste bovenaan. Te openen via het menu rechtsboven, Home en Mijn team.
// Per training: openen, kopie maken, naam wijzigen, delen via WhatsApp, delen met je team en verwijderen.
// Daaronder de trainingen die in je gedeelde teams staan (team.js). Alles blijft in dezelfde opslag als voorheen,
// dus het account (account.js) en het delen met het team werken ongewijzigd.
let trZicht=false,trFilt='alle',trZoek='',trNaam=null,trWeg=null;
const LKEY=s=>s==='m'?'vvw.trainingen':'vvw.senioren.bewaard',LMAX=s=>s==='m'?50:20;
// training openen en daarna fn (bijv. delen). Sinds 1.56 laden Mini's en Jeugd & Senioren pas als ze nodig zijn: is dat
// al gebeurd, dan meteen (delen blijft dan direct na de tik, wat sommige telefoons voor WhatsApp nodig hebben), anders na het laden
const groepVan=k=>k==='m'?['mini','teken']:['sen'];
function naOpenen(k,i,fn){
 const al=!window.VVW||!VVW.geladen||VVW.geladen(groepVan(k)),p=vvwOpenTraining(k,i);
 if(al||!p||!p.then)fn();else p.then(fn);
}
// Mijn trainingen staat open: de soorten trainingen in de lijst alvast stil op de achtergrond laden (dan opent een training direct)
function trVoorladen(){try{if(!window.VVW||!VVW.laad)return;const L=window.vvwMijnLijst?window.vvwMijnLijst():[];
 if(L.some(x=>x.s==='m'))VVW.laad(groepVan('m'),true).catch(()=>{});if(L.some(x=>x.s==='s'))VVW.laad(groepVan('s'),true).catch(()=>{});}catch(e){}}
function trLijstVerversen(s){
 try{if(s==='m'&&typeof savedUI==='function')savedUI();if(s==='s'&&window.senSavedUI)senSavedUI();}catch(e){}
 try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}
 try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}
}
// "Training" -> "Training (kopie)" -> "Training (kopie 2)" ...
function kopieNaam(n,s){
 const basis=String(n||'Training').replace(/\s*\(kopie(?: \d+)?\)$/,'').slice(0,70),namen=new Set(get(LKEY(s),[]).map(x=>x&&x.name));
 let k=basis+' (kopie)',i=2;while(namen.has(k))k=basis+' (kopie '+(i++)+')';return k;
}
function kopieTr(s,i){
 const a=get(LKEY(s),[]);if(!Array.isArray(a)||!a[i])return;
 if(a.length>=LMAX(s)){melding('Je lijst is vol ('+LMAX(s)+' trainingen). Verwijder eerst een oude training.');return;}
 let c;try{c=JSON.parse(JSON.stringify(a[i]));}catch(e){return;}
 delete c.tid;delete c.tteam;c.name=kopieNaam(c.name,s);c.t=Date.now();
 a.unshift(c);if(!put(LKEY(s),a)){melding('Bewaren lukte niet');return;}
 trLijstVerversen(s);melding('Kopie gemaakt: '+c.name);
}
function hernoemTr(s,i,n){
 const a=get(LKEY(s),[]);if(!Array.isArray(a)||!a[i])return false;
 n=String(n||'').trim().replace(/\s+/g,' ').slice(0,80);if(!n)return false;
 a[i].name=n;put(LKEY(s),a);trLijstVerversen(s);melding('Naam gewijzigd');return true;
}
function gedeeldeTeams(){return teamsL().filter(x=>x.gid);}
function trPagina(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'',G=deelTeam();
 const nM=L.filter(x=>x.s==='m').length,nS=L.length-nM;
 if((trFilt==='m'&&!nM)||(trFilt==='s'&&!nS))trFilt='alle';
 const Z=L.filter(x=>trFilt==='alle'||x.s===trFilt);
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 const chip=(k,t,n)=>'<button type="button" data-flt="'+k+'" aria-pressed="'+(trFilt===k)+'">'+t+' <span>'+n+'</span></button>';
 let h='<div class="mj-k"><h2>Mijn trainingen</h2><span class="mj-niv">'+L.length+' bewaard</span></div>'
  +'<p class="note" style="margin:6px 0 0">Al je bewaarde trainingen van Mini’s en Jeugd &amp; Senioren op één plek. Tik op een training om hem te openen.</p>'
  +'<div class="mj-act"><button type="button" data-a="nieuwm">Nieuwe training mini’s</button><button type="button" data-a="nieuws">Nieuwe training jeugd &amp; senioren</button></div>';
 if(L.length){
  if(nM&&nS)h+='<div class="mj-chips" role="group" aria-label="Soort training">'+chip('alle','Alles',L.length)+chip('m','Mini’s',nM)+chip('s','Jeugd &amp; Senioren',nS)+'</div>';
  if(L.length>5)h+='<input type="search" class="mj-zoek" id="mjtZoek" placeholder="Zoek op naam" aria-label="Zoek een training op naam" value="'+esc(trZoek)+'">';
  h+='<ul class="mj-trl">'+Z.map(x=>{const id=x.s+x.i,nm=esc(x.name);
   if(trNaam===id)return '<li><form class="mj-naamf" data-nf="'+id+'"><label for="mjtNaam">Nieuwe naam</label><input id="mjtNaam" name="n" maxlength="80" value="'+nm+'" autocomplete="off">'
    +'<div class="mj-trb"><button type="submit" class="mj-1">Bewaar</button><button type="button" data-a="naamstop">Annuleer</button></div></form></li>';
   return '<li data-z="'+esc(String(x.name).toLowerCase())+'"><button type="button" class="mj-open" data-tr="'+id+'"><b>'+nm+'</b><small>'+esc(x.soort)+(x.t?' · bewaard '+D(x.t):'')+'</small></button>'
    +'<div class="mj-trb">'
    +'<button type="button" class="zl-startk" data-zaaltr="'+id+'" aria-label="Start '+nm+' in de zaalweergave">Start in zaal</button>'
    +'<button type="button" data-kopie="'+id+'" aria-label="Maak een kopie van '+nm+'">Kopie</button>'
    +'<button type="button" data-naam="'+id+'" aria-label="Wijzig de naam van '+nm+'">Naam</button>'
    +'<button type="button" class="mj-wa" data-deel="'+id+'" aria-label="Deel '+nm+' via WhatsApp">WhatsApp</button>'
    +(G?'<button type="button" data-tdeel="'+id+'" aria-label="Deel '+nm+' met de trainers van '+esc(G.team)+'">Team '+esc(G.team)+'</button>':'')
    +'<button type="button" class="mj-del" data-weg="'+id+'" aria-label="Verwijder '+nm+'">'+(trWeg===id?'Zeker weten?':'Verwijder')+'</button>'
    +'</div></li>';}).join('')+'</ul><p class="mj-geen" id="mjtNiets" hidden>Geen training gevonden met deze naam.</p>';
 }else h+='<p class="mj-geen">Nog geen bewaarde trainingen. Maak een training bij Mini’s of Jeugd &amp; Senioren en kies <b>Bewaar</b>; dan staat hij hier, met de nieuwste bovenaan.</p>';
 h+='<p class="note">'+(ingelogd?'&#9729; Je trainingen staan ook in je account, op al je apparaten.':'Deze trainingen staan op dit apparaat. Log in om ze ook op je andere apparaten te hebben.')+'</p>';
 return h;
}
function trTeamsHtml(){
 const T=gedeeldeTeams();if(!T.length||!TM())return '';const D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 return '<h2>Gedeeld in mijn teams</h2><p class="note" style="margin:6px 0 0">Trainingen die jij of andere trainers met je team hebben gedeeld. Openen zet een kopie bij je eigen trainingen.</p>'
  +T.map(t=>{const L=TM().trainingen(t.gid);return '<h3>'+esc(t.team)+'</h3>'
   +(L.length?'<ul class="mj-tr">'+L.map(x=>'<li><button type="button" class="mj-open" data-gid="'+esc(t.gid)+'" data-trgo="'+esc(x.id)+'"><b>'+esc(x.naam)+'</b><small>'+(x.s==='m'?'Mini’s':'Jeugd &amp; Senioren')+(x.door?' · door '+esc(x.door):'')+(x.t?' · '+D(x.t):'')+'</small></button></li>').join('')+'</ul>'
    :'<p class="mj-geen">Nog niets gedeeld met '+esc(t.team)+'. Tik bij een training op <b>Team</b> om hem te delen.</p>');}).join('');
}
// ---- nieuwe stijl (v2.0), ook voor Mijn oefeningen: één regel per stuk; al het andere zit achter de puntjes ----
const b2=()=>!!window.vvwTrain2&&document.documentElement.classList.contains('v2');
const bIco=(n,k)=>vvwTrain2.ico(n,k),bOff=()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
const bNieuw=(m,s,w)=>'<div class="b2-nw"><button type="button" class="v-knop" data-a="'+s+'" aria-label="Nieuwe '+w+' Senioren">'+bIco('plus')+'Senioren</button><button type="button" class="v-knop" data-a="'+m+'" aria-label="Nieuwe '+w+' Mini’s">'+bIco('plus')+'Mini’s</button></div>';
const bRij=(open,id,pl,nm,sub,z,wat)=>'<li class="b2-r" data-z="'+esc(z)+'"><button type="button" class="t2-o" '+open+'>'+pl+'<span class="t2-n"><b>'+nm+'</b><small>'+sub+'</small></span></button>'
 +'<button type="button" class="t2-ik" data-b2="'+id+'" aria-haspopup="dialog" aria-label="'+wat+' '+nm+'">'+bIco('meer','dik')+'</button></li>';
const bRegel=(attr,t,s,k)=>'<button type="button" class="v-regel'+(k?' '+k:'')+'" '+attr+'><span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span></button>';
function bVoet(){let i=false;try{i=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}const o=bOff();
 return '<p class="b2-vt">'+(o?bIco('offl','v-goed')+'Werkt offline. ':'')+(i?'Staat ook in je account.':'Staat alleen op dit apparaat.')+'</p>';}
function trPagina2(){
 const L=window.vvwMijnLijst?window.vvwMijnLijst():[],D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'',nM=L.filter(x=>x.s==='m').length,nS=L.length-nM;
 if((trFilt==='m'&&!nM)||(trFilt==='s'&&!nS))trFilt='alle';
 const Z=L.filter(x=>trFilt==='alle'||x.s===trFilt),chip=(k,t)=>'<button type="button" data-flt="'+k+'" aria-pressed="'+(trFilt===k)+'">'+t+'</button>';
 let h=bNieuw('nieuwm','nieuws','training');
 if(L.length>5)h+='<label class="t2-zoek">'+bIco('zoek')+'<input type="search" id="mjtZoek" autocomplete="off" aria-label="Zoek een training op naam" value="'+esc(trZoek)+'"></label>';
 if(nM&&nS)h+='<div class="t2-th" role="group" aria-label="Soort training">'+chip('alle','Alles')+chip('s','Senioren')+chip('m','Mini’s')+'</div>';
 h+=L.length?'<ul class="v-kaart mj-trl b2-l">'+Z.map(x=>bRij('data-tr="'+x.s+x.i+'"',x.s+x.i,'',esc(x.name),esc(x.soort.replace('Jeugd & Senioren','Senioren'))+(x.t?', '+D(x.t):''),String(x.name).toLowerCase(),'Meer voor')).join('')+'</ul><p class="b2-vt" id="mjtNiets" hidden>Niets gevonden.</p>'+bVoet()
  :'<p class="b2-vt">Nog geen trainingen bewaard.</p>';
 const T=TM()?gedeeldeTeams():[];
 return h+T.map(t=>{const G=TM().trainingen(t.gid);return G.length?'<section class="m3-g"><h2>Gedeeld met '+esc(t.team)+'</h2><div class="v-kaart">'+G.map(x=>bRegel('data-gid="'+esc(t.gid)+'" data-trgo="'+esc(x.id)+'"',esc(x.naam),(x.s==='m'?'Mini’s':'Senioren')+(x.door?', van '+esc(x.door):'')+(x.t?', '+D(x.t):''))).join('')+'</div></section>':'';}).join('');
}
// venster bij een training: dezelfde knoppen als in de oude lijst, dus ook dezelfde afhandeling (trKoppel)
function trMeer(id){
 const x=(window.vvwMijnLijst?vvwMijnLijst():[]).find(y=>y.s+y.i===id);if(!x)return;const nm=esc(x.name),G=deelTeam();
 vvwTrain2.venster(x.name,'<button type="button" class="v-knop geel b2-st" data-zaaltr="'+id+'">Start in zaal</button><div class="v-kaart">'+bRegel('data-deel="'+id+'"','Delen via WhatsApp')
  +(G?bRegel('data-tdeel="'+id+'"','Delen met '+esc(G.team)):'')+bRegel('data-kopie="'+id+'"','Kopie maken')+bRegel('data-b2naam','Naam wijzigen')+bRegel('data-weg="'+id+'"','Verwijderen','','b2-weg')+'</div>',d=>{
  const dicht=()=>d.close(),k=d.querySelector('.t2-di');trKoppel(k);
  k.querySelectorAll('[data-deel],[data-tdeel],[data-kopie]').forEach(b=>{const f=b.onclick;b.onclick=e=>{dicht();f(e);};});
  k.querySelector('[data-zaaltr]').addEventListener('click',()=>setTimeout(dicht,0));
  k.querySelector('[data-weg]').onclick=e=>{const b=e.currentTarget;if(!b.dataset.zeker){b.dataset.zeker=1;b.querySelector('b').textContent='Zeker weten? Tik nog een keer';return;}
   dicht();verwijderTr(id[0],+id.slice(1));try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(x){}trTeken();trFilter();};
  k.querySelector('[data-b2naam]').onclick=()=>{k.innerHTML='<form class="b2-nf"><label for="b2Naam">Nieuwe naam</label><input id="b2Naam" maxlength="80" autocomplete="off" value="'+nm+'"><button type="submit" class="v-knop geel">Bewaar</button></form>';
   const i=k.querySelector('input');i.focus();i.select();k.querySelector('form').onsubmit=e=>{e.preventDefault();if(!hernoemTr(id[0],+id.slice(1),i.value)){i.focus();return;}dicht();trTeken();trFilter();};};});
}
const b2Koppel=(v,meer)=>v.querySelectorAll('[data-b2]').forEach(b=>b.onclick=()=>meer(b.dataset.b2));
function trTeken(){
 const v=$('v_mijntr');if(!v||!trZicht)return;
 const ae=document.activeElement,zk=ae&&ae.id==='mjtZoek'?[ae.selectionStart,ae.selectionEnd]:null;
 if(b2()){v.innerHTML='<div class="b2">'+trPagina2()+'</div>';b2Koppel(v,trMeer);}
 else{const tm=trTeamsHtml();v.innerHTML='<div class="mj mj-trp'+(tm?'':' mj-een')+'"><section class="card">'+trPagina()+'</section>'+(tm?'<section class="card">'+tm+'</section>':'')+'</div>';}
 trKoppel(v);
 if(zk&&$('mjtZoek')){const z=$('mjtZoek');z.focus();try{z.setSelectionRange(zk[0],zk[1]);}catch(e){}}
 const nf=$('mjtNaam');if(nf){nf.focus();nf.select();}
}
function trFilter(){
 const v=$('v_mijntr');if(!v)return;const q=trZoek.trim().toLowerCase();let n=0;
 v.querySelectorAll('.mj-trl>li[data-z]').forEach(li=>{const ok=!q||li.dataset.z.includes(q);li.hidden=!ok;if(ok)n++;});
 const g=$('mjtNiets');if(g)g.hidden=!!n||!q;
}
function trKoppel(v){
 const on=(sel,fn)=>v.querySelectorAll(sel).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 const ss=s=>[s[0],+s.slice(1)];
 on('[data-a="nieuwm"]',()=>{setView('gen');scrollTo(0,0);});
 on('[data-a="nieuws"]',()=>{setView('sen');scrollTo(0,0);});
 on('[data-flt]',b=>{trFilt=b.dataset.flt;trWeg=null;trTeken();trFilter();});
 const z=$('mjtZoek');if(z){z.oninput=()=>{trZoek=z.value;trFilter();};trFilter();}
 on('[data-tr]',b=>{const [s,i]=ss(b.dataset.tr);if(window.vvwOpenTraining)vvwOpenTraining(s,i);});
 on('[data-kopie]',b=>{const [s,i]=ss(b.dataset.kopie);trWeg=null;kopieTr(s,i);trTeken();trFilter();scrollTo({top:0,behavior:'smooth'});});
 on('[data-naam]',b=>{trNaam=b.dataset.naam;trWeg=null;trTeken();});
 on('[data-a="naamstop"]',()=>{trNaam=null;trTeken();trFilter();});
 v.querySelectorAll('[data-nf]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const [s,i]=ss(f.dataset.nf);if(!hernoemTr(s,i,f.n.value)){f.n.focus();return;}
  const id=f.dataset.nf;VVW.opslaan('[data-nf] button[type="submit"]',VVW.online).then(()=>VVW.wacht(900)).then(()=>{if(trNaam!==id)return;trNaam=null;trTeken();trFilter();});});
 on('[data-deel]',b=>{const [k,i]=ss(b.dataset.deel);if(!window.vvwOpenTraining)return;
  naOpenen(k,i,()=>{let tx='';try{tx=k==='m'?miniText()+'\n\nOpenen in de app: '+miniLink():senText()+'\n\nDe app: '+appLink();}catch(e){}
   if(tx&&window.vvwWhatsApp)vvwWhatsApp(tx);setView('mijntr');scrollTo(0,0);});});
 on('[data-tdeel]',b=>{const [k,i]=ss(b.dataset.tdeel),G=deelTeam();if(!G||!TM())return;const d=get(LKEY(k),[])[i];if(!d)return;
  if(TM().deel(G.gid,k,d))melding((d.name||'Training')+' staat nu bij '+G.team);trTeken();trFilter();});
 on('[data-weg]',b=>{const s=b.dataset.weg;if(trWeg!==s){trWeg=s;trTeken();trFilter();return;}trWeg=null;const [k,i]=ss(s);verwijderTr(k,i);try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}trTeken();trFilter();});
 on('[data-trgo]',b=>{if(TM())TM().open(b.dataset.gid,b.dataset.trgo);});
}
window.mijnTrView=function(aan){
 trZicht=aan;if(!aan){trWeg=null;trNaam=null;return;}
 trTeken();trFilter();setTimeout(trVoorladen,600);
 try{if(TM()&&gedeeldeTeams().length)TM().vers();}catch(e){}
};
// ---------- pagina Mijn oefeningen (december 2026) ----------
// Eigen pagina (weergave v_mijnoef) met al je zelf gemaakte oefeningen (eigen.js, vvw.eigen), nieuwste bovenaan, met de tekening.
// Per oefening: bekijken en wijzigen (venster van eigen.js), kopie maken, delen met een link en verwijderen.
let oeZicht=false,oeFilt='alle',oeZoek='',oeWeg=null;
const EIG=()=>window.eigen&&window.eigen.lijst?window.eigen:null;
// Kleine tekening in de lijst: stilstaand plaatje (beginopstelling met looplijnen en balbaan), zonder animatie.
// Waarom (7-12-2026): met animatie liepen er per oefening ~60 SVG-animaties tegelijk; met 20+ oefeningen was de telefoon
// ook in stilstand voortdurend bezig en haperde scrollen. De animatie zie je bij Wijzig. Plaatjes worden onthouden (id+tijd).
const oeDuimC=new Map();
function oeDuim(o,mini){if(!window.eigenSvg)return '';const k=o.id+'|'+(o.tijd||0)+'|'+(mini?1:0);let s=oeDuimC.get(k);
 if(s==null){s=eigenSvg(o,mini).replace(/<(animate|animateMotion|animateTransform|set)\b[^>]*\/>/g,'').replace(/<(animate|animateMotion|animateTransform|set)\b[^>]*>[\s\S]*?<\/\1>/g,'');if(oeDuimC.size>300)oeDuimC.clear();oeDuimC.set(k,s);}return s;}
const oeLijst=()=>{const e=EIG();return e?e.lijst().slice().sort((a,b)=>(b.tijd||0)-(a.tijd||0)):[];};
function oePagina(){
 const L=oeLijst(),D=window.HM&&HM.mijnDatum?HM.mijnDatum:()=>'';
 const nM=L.filter(x=>x.soort==='mini').length,nS=L.length-nM;
 if((oeFilt==='m'&&!nM)||(oeFilt==='s'&&!nS))oeFilt='alle';
 const Z=L.filter(x=>oeFilt==='alle'||(oeFilt==='m')===(x.soort==='mini'));
 let ingelogd=false;try{ingelogd=!!(window.vvwAcc&&vvwAcc.aan());}catch(e){}
 const chip=(k,t,n)=>'<button type="button" data-oflt="'+k+'" aria-pressed="'+(oeFilt===k)+'">'+t+' <span>'+n+'</span></button>';
 let h='<div class="mj-k"><h2>Mijn oefeningen</h2><span class="mj-niv">'+L.length+' gemaakt</span></div>'
  +'<p class="note" style="margin:6px 0 0">Alle oefeningen die je zelf hebt gemaakt of getekend. Tik op een oefening om hem te bekijken of te wijzigen. In een training zet je hem bij <b>Kies zelf</b>.</p>'
  +'<div class="mj-act"><button type="button" data-a="oenieuws">Nieuwe oefening jeugd &amp; senioren</button><button type="button" data-a="oenieuwm">Nieuwe oefening mini’s</button></div>';
 if(L.length){
  if(nM&&nS)h+='<div class="mj-chips" role="group" aria-label="Soort oefening">'+chip('alle','Alles',L.length)+chip('s','Jeugd &amp; Senioren',nS)+chip('m','Mini’s',nM)+'</div>';
  if(L.length>5)h+='<input type="search" class="mj-zoek" id="mjoZoek" placeholder="Zoek in je oefeningen" aria-label="Zoek in je oefeningen" value="'+esc(oeZoek)+'">';
  h+='<ul class="mj-trl mj-oel">'+Z.map(o=>{const nm=esc(o.t||'Oefening'),mini=o.soort==='mini',id=esc(o.id);
   const z=[o.t,o.opzet].concat(o.stappen||[]).join(' ').toLowerCase();
   return '<li data-z="'+esc(z)+'"><button type="button" class="mj-open mj-oe" data-oopen="'+id+'"><span class="mj-oet" aria-hidden="true">'+oeDuim(o,mini)+'</span>'
    +'<span class="mj-oei"><b>'+nm+'</b><small>'+(mini?'Mini’s'+(o.lvl?' level '+o.lvl:''):'Jeugd &amp; Senioren')+' · '+(+o.min||10)+' min'+(o.tijd?' · '+D(o.tijd):'')+'</small>'
    +(o.stappen&&o.stappen[0]?'<small class="mj-oes">'+esc(o.stappen[0])+'</small>':o.opzet?'<small class="mj-oes">'+esc(o.opzet)+'</small>':'')+'</span></button>'
    +'<div class="mj-trb">'
    +'<button type="button" data-oopen="'+id+'" aria-label="Wijzig '+nm+'">Wijzig</button>'
    +'<button type="button" data-okopie="'+id+'" aria-label="Maak een kopie van '+nm+'">Kopie</button>'
    +'<button type="button" class="mj-wa" data-olink="'+id+'" aria-label="Deel '+nm+' met een link">Deel</button>'
    +'<button type="button" class="mj-del" data-oweg="'+id+'" aria-label="Verwijder '+nm+'">'+(oeWeg===o.id?'Zeker weten?':'Verwijder')+'</button>'
    +'</div></li>';}).join('')+'</ul><p class="mj-geen" id="mjoNiets" hidden>Geen oefening gevonden.</p>';
 }else h+='<p class="mj-geen">Nog geen eigen oefeningen. Maak er een met de knoppen hierboven, of kies bij een oefening in een training <b>Eigen versie</b>.</p>';
 h+='<p class="note">'+(ingelogd?'&#9729; Je oefeningen staan ook in je account, op al je apparaten.':'Deze oefeningen staan op dit apparaat. Log in om ze ook op je andere apparaten te hebben.')+'</p>';
 return h;
}
function oePagina2(){
 const L=oeLijst(),nM=L.filter(x=>x.soort==='mini').length,nS=L.length-nM;
 if((oeFilt==='m'&&!nM)||(oeFilt==='s'&&!nS))oeFilt='alle';
 const Z=L.filter(x=>oeFilt==='alle'||(oeFilt==='m')===(x.soort==='mini')),chip=(k,t)=>'<button type="button" data-oflt="'+k+'" aria-pressed="'+(oeFilt===k)+'">'+t+'</button>';
 let h=bNieuw('oenieuwm','oenieuws','oefening');
 if(L.length>5)h+='<label class="t2-zoek">'+bIco('zoek')+'<input type="search" id="mjoZoek" autocomplete="off" aria-label="Zoek in je oefeningen" value="'+esc(oeZoek)+'"></label>';
 if(nM&&nS)h+='<div class="t2-th" role="group" aria-label="Soort oefening">'+chip('alle','Alles')+chip('s','Senioren')+chip('m','Mini’s')+'</div>';
 return h+(L.length?'<ul class="v-kaart mj-oel b2-l">'+Z.map(o=>{const m=o.soort==='mini',id=esc(o.id);return bRij('data-oopen="'+id+'"',id,'<span class="t2-pl" aria-hidden="true">'+oeDuim(o,m)+'</span>',esc(o.t||'Oefening'),(m?'Mini’s'+(o.lvl?' level '+o.lvl:''):'Senioren')+', '+(+o.min||10)+'\u00a0min',[o.t,o.opzet].concat(o.stappen||[]).join(' ').toLowerCase(),'Meer voor');}).join('')+'</ul><p class="b2-vt" id="mjoNiets" hidden>Niets gevonden.</p>'+bVoet()
  :'<p class="b2-vt">Nog geen eigen oefeningen.</p>');
}
function oeMeer(id){
 const o=oeLijst().find(x=>x.id===id),E2=EIG();if(!o||!E2)return;const a=esc(id);
 vvwTrain2.venster(o.t||'Oefening','<div class="v-kaart">'+bRegel('data-oopen="'+a+'"','Wijzigen')+bRegel('data-olink="'+a+'"','Delen met een link')+bRegel('data-okopie="'+a+'"','Kopie maken')+bRegel('data-oweg="'+a+'"','Verwijderen','','b2-weg')+'</div>',d=>{
  const k=d.querySelector('.t2-di');oeKoppel(k);k.querySelectorAll('[data-oopen],[data-olink],[data-okopie]').forEach(b=>{const f=b.onclick;b.onclick=e=>{d.close();f(e);};});
  k.querySelector('[data-oweg]').onclick=e=>{const b=e.currentTarget;if(!b.dataset.zeker){b.dataset.zeker=1;b.querySelector('b').textContent='Zeker weten? Tik nog een keer';return;}
   d.close();E2.weg(id);try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(x){}oeTeken();};});
}
function oeTeken(){
 const v=$('v_mijnoef');if(!v||!oeZicht)return;
 const ae=document.activeElement,zk=ae&&ae.id==='mjoZoek'?[ae.selectionStart,ae.selectionEnd]:null;
 if(b2()){v.innerHTML='<div class="b2">'+oePagina2()+'</div>';b2Koppel(v,oeMeer);}
 else v.innerHTML='<div class="mj mj-een"><section class="card">'+oePagina()+'</section></div>';
 oeKoppel(v);oeFilter();
 if(zk&&$('mjoZoek')){const z=$('mjoZoek');z.focus();try{z.setSelectionRange(zk[0],zk[1]);}catch(e){}}
}
function oeFilter(){
 const v=$('v_mijnoef');if(!v)return;const q=oeZoek.trim().toLowerCase();let n=0;
 v.querySelectorAll('.mj-oel>li[data-z]').forEach(li=>{const ok=!q||li.dataset.z.includes(q);li.hidden=!ok;if(ok)n++;});
 const g=$('mjoNiets');if(g)g.hidden=!!n||!q;
}
function oeKoppel(v){
 const on=(sel,fn)=>v.querySelectorAll(sel).forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 const E2=EIG(),soortVan=id=>{const o=oeLijst().find(x=>x.id===id);return o&&o.soort==='mini'?'mini':'sen';};
 on('[data-a="oenieuws"]',()=>{if(E2)E2.open({soort:'sen'});});
 on('[data-a="oenieuwm"]',()=>{if(E2)E2.open({soort:'mini'});});
 on('[data-oflt]',b=>{oeFilt=b.dataset.oflt;oeWeg=null;oeTeken();});
 const z=$('mjoZoek');if(z)z.oninput=()=>{oeZoek=z.value;oeFilter();};
 on('[data-oopen]',b=>{oeWeg=null;if(E2)E2.open({soort:soortVan(b.dataset.oopen),id:b.dataset.oopen});});
 on('[data-okopie]',b=>{oeWeg=null;if(E2&&E2.kopie(b.dataset.okopie)){oeTeken();scrollTo({top:0,behavior:'smooth'});}});
 on('[data-olink]',b=>{if(E2)E2.link(b.dataset.olink);});
 on('[data-oweg]',b=>{const id=b.dataset.oweg;if(oeWeg!==id){v.querySelectorAll('[data-oweg]').forEach(x=>x.textContent='Verwijder');oeWeg=id;b.textContent='Zeker weten?';return;}oeWeg=null;if(E2)E2.weg(id);try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}oeTeken();});
}
// na bewaren of verwijderen in het venster van eigen.js: de lijst bijwerken
document.addEventListener('close',e=>{if(oeZicht&&e.target&&e.target.id==='eigDlg')setTimeout(oeTeken,0);},true);
window.mijnOefView=function(aan){oeZicht=aan;if(!aan){oeWeg=null;return;}oeTeken();};
window.mijnOefAantal=()=>{try{const e=EIG();return e?e.lijst().length:0;}catch(e){return 0;}};
window.mijnTrAantal=()=>{try{return window.vvwMijnLijst?vvwMijnLijst().length:0;}catch(e){return 0;}};
window.mijnView=function(aan){
 zichtbaar=aan;if(!aan){trZeker=null;if(form===false)form=null;return;}
 if(typeof window.__mijnTeam==='number'){keuze=window.__mijnTeam;window.__mijnTeam=null;form=null;}
 else{const k=+(localStorage.getItem(KK)||0);if(k>=0)keuze=k;}
 teken();
 const l=LL();if(l&&l.mag())l.laad();
 try{if(TM())TM().vers();}catch(e){}
};
// zolang Mijn open staat: elke minuut kijken of een andere trainer van je team iets heeft gewijzigd
setInterval(()=>{if(zichtbaar&&!document.hidden&&TM()&&TM().toegewezen().length)TM().vers();},60e3);
// na nieuwe kaarten, het laden van de Leerlijn of je account: opnieuw tekenen als Mijn open staat
// een onderdeel van Mijn openen vanuit een ander scherm (alles.js): rol 'sp' = als speler of ouder, 'tr' = als trainer
// team en ouder (spel.js) kiezen meteen het goede team; zonder team blijft het laatst gekozen team staan
window.vvwMijnNaar=(t,rol,team,ouder)=>{
 if(team&&rol==='tr'){const i=teamsL().findIndex(x=>x.team===team);if(i>=0){keuze=i;try{localStorage.setItem(KK,String(i));}catch(e){}}}
 else if(team){try{localStorage.setItem(SPK,team);}catch(e){}if(SV())SV().zetRol(ouder?'ouder':'speler');}
 if(alsTrainer())spModus=rol==='sp';spForm=false;form=null;tab=t;setView('mijn');teken();};
window.vvwMijnKeuze=n=>{keuze=n;}; // team.js: de volgorde van de teams is veranderd
window.mijnVerversen=()=>{if(window.vvwHome2)vvwHome2.sein();if(window.vvwSpelBezig&&vvwSpelBezig())return;if(zichtbaar)teken();if(trZicht&&!trNaam){trTeken();trFilter();}};
})();
