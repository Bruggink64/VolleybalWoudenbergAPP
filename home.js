// Homepagina: welkomstbericht, snelkoppelingen en het programma en de uitslagen van VV Woudenberg.
// De wedstrijden komen rechtstreeks uit de openbare RSS-feeds van de Nevobo (volleybal.nl);
// er is geen account of sleutel nodig. De laatste gegevens worden in de browser bewaard,
// zodat de pagina zonder internet de vorige stand laat zien.
(function(){
// ---- aanpassen ----
const CLUB='CKL8Z3K';                 // verenigingscode van VV Woudenberg bij de Nevobo
const WELKOM_TITEL='Welkom';   // met de voornaam erachter als iemand is ingelogd: "Welkom, Yannick!"
const WELKOM_TEKST='Fijn dat je er bent! Of je nu speelt, traint, fluit, aanmoedigt of als ouder langs de lijn staat: hier vind je alles van Volleybalvereniging Woudenberg. Zie wie er deze week speelt, hoe onze teams het deden en volg wedstrijden live. Trainers stellen hier in een paar tikken een training samen. Veel volleybalplezier!';
const WELKOM_KORT_TR='Zie wie er deze week speelt, volg wedstrijden live of stel snel een training samen.'; // op de telefoon
const WELKOM_KORT_SP='Zie wie er deze week speelt en volg wedstrijden live.'; // alleen speler of ouder: geen trainingen
// niet ingelogd en geen trainer (VVW.speler): korte link naar Mijn account om als trainer in te loggen (1.30.1)
const trLog=()=>{let uit=false;try{uit=localStorage.getItem('vvw.account')!=='1';}catch(e){}
 return uit&&window.VVW&&VVW.speler&&VVW.speler()?'<p class="nl-held-p nl-trlog"><a href="#" onclick="if(window.vvwAcc&&vvwAcc.dlg)vvwAcc.dlg();return false;">Trainer? Log in om de trainingen te zien &#8250;</a></p>':'';};
const kortTekst=()=>window.VVW&&VVW.speler&&VVW.speler()?WELKOM_KORT_SP:WELKOM_KORT_TR;
const AANTAL=8;                       // aantal wedstrijden per lijst voordat "Meer tonen" verschijnt
// teams van andere clubs die we volgen: Nevobo-verenigingscode, team (soort/nummer), naam in de app,
// en hoe de naam in de Nevobo-gegevens eruitziet. Ze staan apart in de teamkeuze en tellen niet mee bij "Alle teams".
const EXTRA=[
 {club:'CKL7S2R',team:'heren/1',naam:'Keistad HS 1',herken:/keistad\s+hs\s*1$/i}   // AVV Keistad Amersfoort, Superdivisie
];
// -------------------

const FEED='https://api.nevobo.nl/export/vereniging/'+CLUB+'/';
const LSK='vvw_home_v2',TEAMK='vvw_home_team',STK='vvw_home_stand_v9',FAVK='vvw.favteams';
// competitiestand: plek van elk team in de poules van onze teams (JSON-API van de Nevobo)
const API='https://api.nevobo.nl';
const $=id=>document.getElementById(id);
const esc=VVW.esc; // util.js
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const TZ={timeZone:'Europe/Amsterdam'};
// datumopmaak: één keer een Intl-opmaker maken en hergebruiken (toLocaleDateString met opties maakt er elke keer een nieuwe,
// dat was bij honderden wedstrijden een merkbaar deel van het tekenen van Home)
const FMT={dag:new Intl.DateTimeFormat('nl-NL',{...TZ,weekday:'long',day:'numeric',month:'long'}),tijd:new Intl.DateTimeFormat('nl-NL',{...TZ,hour:'2-digit',minute:'2-digit'}),key:new Intl.DateTimeFormat('sv-SE',TZ)};
const dag=d=>FMT.dag.format(d);
const tijd=d=>FMT.tijd.format(d);
const dagKey=d=>FMT.key.format(d);
const isWb=s=>/woudenberg/i.test(s);
// gevolgd team van een andere club, bijv. "AVV Keistad HS 1"
const isX=s=>EXTRA.find(e=>e.herken.test(String(s).trim()))||null;
const extraTeam=t=>EXTRA.some(e=>e.naam===t);
// "eigen" team: van Woudenberg of een gevolgd team
const isW=s=>isWb(s)||!!isX(s);
// "Vallei Finance Group Woudenberg DS 1" -> "DS 1", "AVV Keistad HS 1" -> "Keistad HS 1"
const teamVan=s=>{const x=isX(s);if(x)return x.naam;const m=/woudenberg\s+(.+)$/i.exec(s);return m?m[1].trim():s.trim();};
// thuiswedstrijd: Woudenberg speelt thuis in Woudenberg, een gevolgd team als het als eerste genoemd wordt
const isThuis=w=>extraTeam(w.team)?!!isX(w.a):/woudenberg/i.test(w.plaats||'');
const teamPad=e=>'/competitie/teams/'+e.club.toLowerCase()+'/'+e.team;

function parse(xml,soort){
 const d=new DOMParser().parseFromString(xml,'text/xml');
 if(d.querySelector('parsererror'))throw new Error('Onleesbare feed');
 return Array.from(d.querySelectorAll('item')).map(it=>{
  const t=(it.querySelector('title')||{}).textContent||'',ds=(it.querySelector('description')||{}).textContent||'';
  const st=(it.getElementsByTagName('nevobo:status')[0]||{}).textContent||'';
  const w={t:Date.parse((it.querySelector('pubDate')||{}).textContent||''),url:(u=>/^https:\/\//i.test(u)?u:'')(((it.querySelector('link')||{}).textContent||'').trim()),status:st.trim()};
  if(soort==='p'){
   const m=/^[^:]+:\d\d:\s*(.+?)\s+-\s+(.+)$/.exec(t)||/^(.+?)\s+-\s+(.+)$/.exec(t);
   if(!m)return null;w.a=m[1].trim();w.b=m[2].replace(/,\s*Uitslag:.*$/,'').trim(); // net gespeeld: uitslag staat al in de titel
   const loc=/Speellocatie:\s*(.+)$/.exec(ds);
   if(loc){w.adres=loc[1].trim();const p=loc[1].split(',').map(x=>x.trim());w.zaal=p[0];const pc=/\d{4}\s?[A-Z]{2}\s+(.+)$/.exec(p[p.length-1]);w.plaats=pc?pc[1].trim():'';}
  }else{
   const m=/^(.+?)\s+-\s+(.+?),\s*Uitslag:\s*(\d+)-(\d+)/.exec(t);
   if(!m)return null;w.a=m[1].trim();w.b=m[2].trim();w.sa=+m[3];w.sb=+m[4];
   const s=/Setstanden:\s*(.+)$/.exec(ds);w.sets=s?s[1].trim():'';
  }
  w.team=isW(w.a)?teamVan(w.a):teamVan(w.b);
  return isNaN(w.t)?null:w;
 }).filter(Boolean);
}

const rss=u=>fetch(u,{cache:'no-cache'}).then(x=>{if(!x.ok)throw new Error(x.status);return x.text();});
async function laad(){
 const r=await Promise.all(['programma','resultaten'].map(f=>rss(FEED+f+'.rss')));
 const data={p:parse(r[0],'p'),u:parse(r[1],'u'),bij:Date.now()};
 // gevolgde teams van andere clubs; lukt dat niet, dan de vorige gegevens van die teams houden
 await Promise.all(EXTRA.map(async e=>{
  const pad='https://api.nevobo.nl/export/team/'+e.club+'/'+e.team+'/';
  let p,u;try{const x=await Promise.all([rss(pad+'programma.rss'),rss(pad+'resultaten.rss')]);p=parse(x[0],'p');u=parse(x[1],'u');}
  catch(err){p=D?D.p.filter(w=>w.team===e.naam):[];u=D?D.u.filter(w=>w.team===e.naam):[];}
  data.p.push(...p.filter(w=>w.team===e.naam));data.u.push(...u.filter(w=>w.team===e.naam));
 }));
 put(LSK,data);return data;
}

// ---- stand ----
// "Vallei Finance Group Woudenberg DS 1" -> "valleifinancegroupwoudenbergds1"
const sleutel=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const seizoen=()=>{const n=new Date(),y=n.getFullYear();return n.getMonth()>=6?y+'-'+(y+1):(y-1)+'-'+y;};
async function allePaginas(pad){
 const uit=[];let url=API+pad;
 for(let i=0;url&&i<30;i++){
  const r=await fetch(url,{headers:{Accept:'application/ld+json'},cache:'no-cache'});if(!r.ok)throw new Error(r.status);
  const d=await r.json();uit.push(...(d['hydra:member']||[]));
  const nx=d['hydra:view']&&d['hydra:view']['hydra:next'];url=nx?API+nx:null;
 }
 return uit;
}
async function laadStand(){
 const eigen=(await allePaginas('/competitie/pouleindelingen?vereniging=/relatiebeheer/verenigingen/'+CLUB.toLowerCase()+'&seizoen=/seizoenen/'+seizoen()))
  .concat(...(await Promise.all(EXTRA.map(e=>allePaginas('/competitie/pouleindelingen?team='+teamPad(e)+'&seizoen=/seizoenen/'+seizoen()).catch(()=>[])))));
 const poules=Array.from(new Set(eigen.map(m=>m.poule))).filter(p=>!/beker/i.test(p)); // alleen de competitie, geen beker
 const groepen=[];for(let i=0;i<poules.length;i+=8)groepen.push(poules.slice(i,i+8));
 const leden=(await Promise.all(groepen.map(g=>allePaginas('/competitie/pouleindelingen?'+g.map(p=>'poule[]='+encodeURIComponent(p)).join('&'))))).flat();
 const perPoule={};leden.forEach(m=>{(perPoule[m.poule]=perPoule[m.poule]||[]).push(m);});
 // naam en laatste wijziging van elke poule, voor de standtabel onderaan
 const info={};await Promise.all(poules.map(p=>fetch(API+p,{headers:{Accept:'application/ld+json'}}).then(x=>x.ok?x.json():null).then(d=>{if(d)info[p]={naam:d.omschrijving||'',bij:Date.parse(d.laatsteUpdate||'')||0};}).catch(()=>{})));
 // tabel[eigen team] = stand van de poule die het laatst is bijgewerkt (na de winterstop de nieuwe poule)
 const tabel={};
 Object.keys(perPoule).forEach(p=>{const l=perPoule[p].slice().sort((a,b)=>(a.positie||99)-(b.positie||99)),i=info[p]||{naam:'',bij:0};
  l.filter(m=>isW(m.omschrijving||'')).forEach(o=>{const t=teamVan(o.omschrijving);
   if(!tabel[t]||i.bij>=tabel[t].bij)tabel[t]={poule:p,naam:i.naam,bij:i.bij,rij:l.map(m=>[m.positie,m.omschrijving,m.gespeeld,m.punten,m.setsVoor,m.setsTegen,m.puntenVoor,m.puntenTegen,statusVan(m)])};});});
 // r[eigen team]["naam tegenstander"] = [plek, aantal teams]
 const r={};
 Object.keys(perPoule).forEach(p=>{
  const l=perPoule[p];
  l.filter(m=>isW(m.omschrijving||'')).forEach(o=>{
   const t=teamVan(o.omschrijving),k=r[t]=r[t]||{};
   l.forEach(m=>{const n=sleutel(m.omschrijving||''),oud=k[n];
    if(+m.positie&&!oud)k[n]=[+m.positie,l.length];});
  });
 });
 // bekerwedstrijden van onze teams herkennen: "tijdstip|team", bijv. "1794756600000|DS 3"
 const bekerP=Array.from(new Set(eigen.map(m=>m.poule))).filter(p=>/beker/i.test(p));
 const eigenId={};eigen.forEach(m=>{eigenId[m['@id']]=teamVan(m.omschrijving||'');});
 const bg=[];for(let i=0;i<bekerP.length;i+=8)bg.push(bekerP.slice(i,i+8));
 const bw=(await Promise.all(bg.map(g=>allePaginas('/competitie/wedstrijden?'+g.map(p=>'poule[]='+encodeURIComponent(p)).join('&')).catch(()=>[])))).flat();
 const beker=[];bw.forEach(w=>{const t=Date.parse(w.tijdstip||'');(w.teams||[]).forEach(id=>{if(eigenId[id]&&t)beker.push(t+'|'+eigenId[id]);});});
 // vorm van de tegenstanders: laatste 5 uitslagen in de poule van elk eigen team (W/G/V)
 const vorm={};
 try{
  const pp=Array.from(new Set(Object.keys(tabel).map(t=>tabel[t].poule)));
  const naamVan={};Object.keys(perPoule).forEach(p=>perPoule[p].forEach(m=>{naamVan[m['@id']]=m.omschrijving||'';}));
  const pg=[];for(let i=0;i<pp.length;i+=8)pg.push(pp.slice(i,i+8));
  const pw=(await Promise.all(pg.map(g=>allePaginas('/competitie/wedstrijden?status=gespeeld&'+g.map(p=>'poule[]='+encodeURIComponent(p)).join('&')).catch(()=>[])))).flat();
  const perT={};
  pw.forEach(w=>{const e=w.eindstand,t=w.teams||[];if(!e||t.length!==2||!w.tijdstip)return;
   [0,1].forEach(i=>{const n=sleutel(naamVan[t[i]]||'');if(!n)return;const a=e[i],b=e[1-i];
    (perT[w.poule+'|'+n]=perT[w.poule+'|'+n]||[]).push([Date.parse(w.tijdstip),a>b?'W':a<b?'V':'G']);});});
  Object.keys(tabel).forEach(t=>{const p=tabel[t].poule,v=vorm[t]={};
   Object.keys(perT).forEach(k=>{if(k.indexOf(p+'|')===0)v[k.slice(p.length+1)]=perT[k].sort((x,y)=>x[0]-y[0]).slice(-5).map(x=>x[1]).join('');});});
 }catch(e){}
 const data={r,tabel,beker,eigenId,vorm,bij:Date.now()};put(STK,data);return data;
}
// (1.59) losse versies met de stand als invoer, zodat het rekenwerk voor Home zonder de pagina te testen is
const isBekerIn=(St,w)=>!!(St&&St.beker&&St.beker.indexOf(w.t+'|'+w.team)>=0);
const isBeker=w=>isBekerIn(S,w);
function plekIn(St,team,naam){
 const k=St&&St.r&&St.r[team];if(!k)return null;const n=sleutel(naam);
 if(k[n])return k[n];
 const alt=Object.keys(k).find(x=>x.endsWith(n)||n.endsWith(x));return alt?k[alt]:null;
}
const bekerTag=w=>isBeker(w)?'<em class="hm-beker">Beker</em>':'';
// naam net anders geschreven (bijv. met of zonder sponsor): plekIn zoekt ook op het eind van de naam
function plek(team,naam){return plekIn(S,team,naam);}
function rang(w,naam){
 const p=plek(w.team,naam);if(!p)return '';
 return ' <span class="hm-r" title="'+p[0]+'e van '+p[1]+' in de competitie">#'+p[0]+'</span>';
}

// kampioen / promotiewedstrijden (PD) / promotie / degradatie, zoals op volleybal.nl (velden kampioen, status en virtueleStatus van de Nevobo)
function statusVan(m){
 if(m.buitenMededinging&&m.buitenMededinging.waarde)return 'bm';
 const w=(m.status&&m.status.waarde)||m.virtueleStatus||'';
 if(m.kampioen)return 'kampioen';
 return /^(promotie|promotiewedstrijden|degradatie|degradatiewedstrijden)$/.test(w)?w:'';
}
const STATUS={kampioen:['Kampioen','🏆'],promotie:['Promotie','▲'],promotiewedstrijden:['Promotiewedstrijden (PD)','PD'],degradatie:['Degradatie','▼'],degradatiewedstrijden:['Degradatiewedstrijden','▼?'],bm:['Buiten mededinging','bm']};
function legenda(rij){
 const g=[];rij.forEach(r=>{const s=r[8];if(s&&s!=='bm'&&STATUS[s]&&g.indexOf(s)<0)g.push(s);});
 return g.length?'<p class="hm-leg">'+g.map(s=>'<span class="hm-st-'+s+'"><i>'+STATUS[s][1]+'</i> '+STATUS[s][0]+'</span>').join('')+'</p>':'';
}
// naar de Clubhistorie (historie.js), eventueel meteen bij één team
const histKnop=(tekst,team)=>'<button type="button" class="hm-hist noprint" data-hist="'+esc(team||'')+'">'+esc(tekst)+'<span aria-hidden="true">&#8250;</span></button>';
function stand(team){
 const t=team&&S&&S.tabel&&S.tabel[team];if(!t||!t.rij.length)return '';
 return '<section class="card hm-stand"><h3>Stand'+(t.naam?' <span>'+esc(t.naam)+'</span>':'')+'</h3><table><thead><tr><th>#</th><th class="hm-sn">Team</th><th title="gespeeld">G</th><th title="punten">P</th><th title="sets voor–tegen">Sets</th><th title="punten voor–tegen (gescoorde ballen)">Ptn</th></tr></thead><tbody>'
  +t.rij.map(r=>{const st=r[8]&&STATUS[r[8]]?r[8]:'';return '<tr class="'+(isW(r[1]||'')&&teamVan(r[1])===team?'eigen ':'')+(st&&st!=='bm'?'hm-st-'+st:'')+'"'+(st?' title="'+STATUS[st][0]+'"':'')+'><td>'+esc(r[0]||'')+'</td><td class="hm-sn">'+naam(r[1]||'')+(st&&st!=='bm'?' <i class="hm-ic" aria-hidden="true">'+STATUS[st][1]+'</i>':'')+'</td><td>'+esc(r[2]??'')+'</td><td><b>'+esc(r[3]??'')+'</b></td><td>'+esc((r[4]??'')+'–'+(r[5]??''))+'</td><td>'+(r[6]==null?'':esc(r[6]+'–'+r[7]))+'</td></tr>';}).join('')
  +'</tbody></table>'+legenda(t.rij)+(extraTeam(team)?'':histKnop('Eerdere seizoenen',team))+'</section>';
}

let S=null,D=null,meerP=false,meerU=false,fout='',tab='p';
function teams(){
 const s=new Set();if(D){D.p.forEach(w=>s.add(w.team));D.u.forEach(w=>s.add(w.team));}
 const v=x=>{const m=/^([A-Z]+)\s*(\d*)/.exec(x)||[];return [m[1]||x,+(m[2]||0)];};
 const volg='DS HS DR HR MA JA MB JB MC JC XC MD JD XD N5 N6 CMV'.split(' ');
 return Array.from(s).sort((x,y)=>{const a=v(x),b=v(y),ia=volg.indexOf(a[0]),ib=volg.indexOf(b[0]);
  return (ia<0?99:ia)-(ib<0?99:ib)||String(a[0]).localeCompare(b[0])||a[1]-b[1];});
}
// eigen teams zonder sponsornaam: "Vallei Finance Group Woudenberg DS 1" -> "Woudenberg DS 1"
const naam=(s,w)=>(isX(s)?'<b>'+esc(s)+'</b>':isWb(s)?'<b>Woudenberg '+esc(teamVan(s))+'</b>':esc(s))+(w?rang(w,s):'');

// ---- live standen ----
// Tijdens een wedstrijd houdt de teller (DWF) de stand bij; de Nevobo zet die op .../live.
// Alleen als dat wordt bijgehouden is er iets te zien. Elke 20 seconden opnieuw opvragen.
let LIVE={},vandaag=null;
const liveKey=w=>w.t+'|'+w.team;
async function wedstrijdenVandaag(){
 const dk=dagKey(new Date());
 if(vandaag&&vandaag.dag===dk&&Date.now()-vandaag.bij<30*60e3)return vandaag.w;
 const dt='&datum[after]='+dk+'&datum[before]='+dk+'T23:59:59';
 const l=(await allePaginas('/competitie/wedstrijden?vereniging=/relatiebeheer/verenigingen/'+CLUB.toLowerCase()+dt))
  .concat(...(await Promise.all(EXTRA.map(e=>allePaginas('/competitie/wedstrijden?team='+teamPad(e)+dt).catch(()=>[])))));
 // alleen wedstrijden met een digitaal wedstrijdformulier (mini's hebben dat niet, hun .../live geeft altijd 404) die nog niet gespeeld zijn
 // (1.59) alle wedstrijden van vandaag ook bewaren (met sporthal en veld als de Nevobo dat geeft), voor "Vandaag in De Camp"
 vandaag={dag:dk,bij:Date.now(),alle:l.map(m=>({t:Date.parse(m.tijdstip||''),teams:m.teams||[],hal:m.sporthal||'',veld:veldVan(m)})),w:l.filter(m=>m.urlDwf&&!(m.status&&m.status.waarde==='gespeeld')).map(m=>({id:m['@id'],t:Date.parse(m.tijdstip||''),teams:m.teams||[]}))};return vandaag.w;
}
// ---- puntenverloop ----
// De Nevobo geeft alleen de huidige stand, geen lijst met punten. Daarom bouwt de app het verloop zelf op:
// bij elke peiling die een andere stand geeft, komt er een punt bij. Bewaard in de browser (per wedstrijd, 1 dag),
// zodat het verloop blijft staan als de app even dicht is geweest. Punten die tussen twee peilingen vallen, komen samen binnen.
const VLK='vvw_live_verloop';
function bewaarVerloop(k,d){
 const alle=get(VLK,{}),nu=Date.now();
 Object.keys(alle).forEach(x=>{if(nu-(alle[x].bij||0)>24*3600e3)delete alle[x];});
 const raw=(d.sets||[]).map(x=>[+(x&&x[0])||0,+(x&&x[1])||0]);
 let i=-1;raw.forEach((x,j)=>{if(x[0]||x[1])i=j;});
 // alle gespeelde sets zijn al gewonnen door iemand: de volgende set (0-0) is begonnen
 const gew=(+d.stand[0]||0)+(+d.stand[1]||0);
 if(i<0||gew>i)i=Math.max(0,Math.min(gew,raw.length?raw.length-1:gew));
 const cur=raw[i]||[0,0],r=alle[k]||{sets:{}};r.bij=nu;
 const l=r.sets[i]||(r.sets[i]=[]),laatst=l[l.length-1];
 if(!laatst||laatst[0]!==cur[0]||laatst[1]!==cur[1]){
  // stand ging omlaag (correctie van de teller): punten die niet meer kloppen weghalen
  while(l.length&&(l[l.length-1][0]>cur[0]||l[l.length-1][1]>cur[1]))l.pop();
  l.push([cur[0],cur[1],nu]);
 }
 const veranderd=!laatst||laatst[0]!==cur[0]||laatst[1]!==cur[1];
 alle[k]=r;put(VLK,alle);
 return {set:i,sets:r.sets,cur,veranderd};
}
// ---- verloop delen tussen apparaten (Firebase, hetzelfde gratis project als de suggesties) ----
// Elk apparaat met de live stand open zet elke nieuwe stand in de verzameling "liveverloop" (alleen toevoegen,
// zie tools/firestore.rules). Wie de pagina later opent, haalt eerst op wat anderen al zagen.
const FS='https://firestore.googleapis.com/v1/projects/vv-woudenberg-trainersapp/databases/(default)/documents';
const FSKEY='?key=AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY';
const fsId=(id,s,a,b)=>id.replace(/\//g,'_')+'_'+s+'_'+a+'_'+b;
// via anoniem.js (onzichtbaar anoniem account, tegen spam; zie tools/firestore.rules)
function deelStand(id,s,a,b){
 if(!/^\/competitie\/wedstrijden\//.test(id)||id.length>200||!window.vvwAnoniem)return;
 const iv=n=>({integerValue:String(n)});
 window.vvwAnoniem.live([{pad:'liveverloop/'+fsId(id,s,a,b),fields:{w:{stringValue:id},s:iv(s),a:iv(a),b:iv(b),t:{timestampValue:new Date().toISOString()}}}]);
}
async function haalGedeeld(id){
 const r=await fetch(FS+':runQuery'+FSKEY,{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({structuredQuery:{from:[{collectionId:'liveverloop'}],where:{fieldFilter:{field:{fieldPath:'w'},op:'EQUAL',value:{stringValue:id}}},limit:400}})});
 if(!r.ok)return [];
 const j=await r.json().catch(()=>[]);
 return (Array.isArray(j)?j:[]).map(x=>x.document&&x.document.fields).filter(Boolean)
  .map(f=>({s:+f.s.integerValue,a:+f.a.integerValue,b:+f.b.integerValue,t:Date.parse(f.t.timestampValue)||0}));
}
// gedeelde standen samenvoegen met de eigen: op volgorde van het aantal punten, en alleen standen die bij elkaar passen
function voegSamen(k,lijst){
 const alle=get(VLK,{}),r=alle[k];if(!r)return null;
 lijst.forEach(x=>{const l=r.sets[x.s]||(r.sets[x.s]=[]);if(!l.some(p=>p[0]===x.a&&p[1]===x.b))l.push([x.a,x.b,x.t]);});
 Object.keys(r.sets).forEach(i=>{
  const l=r.sets[i].sort((p,q)=>(p[0]+p[1])-(q[0]+q[1])||p[2]-q[2]),uit=[];
  l.forEach(p=>{const v=uit[uit.length-1];if(!v||(p[0]>=v[0]&&p[1]>=v[1]&&p[0]+p[1]>v[0]+v[1]))uit.push(p);});
  r.sets[i]=uit;
 });
 alle[k]=r;put(VLK,alle);return r.sets;
}
// gedeelde standen (uit Firebase) omzetten naar sets met punten in volgorde, voor een gespeelde wedstrijd
function bouwSets(lijst){
 const sets={};
 lijst.forEach(x=>{const l=sets[x.s]||(sets[x.s]=[]);if(!l.some(p=>p[0]===x.a&&p[1]===x.b))l.push([x.a,x.b,x.t]);});
 Object.keys(sets).forEach(i=>{
  const l=sets[i].sort((p,q)=>(p[0]+p[1])-(q[0]+q[1])||p[2]-q[2]),uit=[];
  l.forEach(p=>{const v=uit[uit.length-1];if(!v||(p[0]>=v[0]&&p[1]>=v[1]&&p[0]+p[1]>v[0]+v[1]))uit.push(p);});
  sets[i]=uit;
 });
 return sets;
}
// puntenverloop bij een uitslag: pas laden als iemand erop tikt
const UIT={};
const VERLOOP_SINDS=Date.parse('2026-11-28T00:00:00+01:00');   // vanaf deze dag worden punten bijgehouden
async function laadUitslagVerloop(w){
 const k=liveKey(w);UIT[k]={open:true,laadt:true};tekenAlles();
 try{
  const dk=dagKey(new Date(w.t)),dt='&datum[after]='+dk+'&datum[before]='+dk+'T23:59:59';
  const l=(await allePaginas('/competitie/wedstrijden?vereniging=/relatiebeheer/verenigingen/'+CLUB.toLowerCase()+dt))
   .concat(...(await Promise.all(EXTRA.map(e=>allePaginas('/competitie/wedstrijden?team='+teamPad(e)+dt).catch(()=>[])))));
  const op=l.filter(m=>Date.parse(m.tijdstip||'')===w.t);
  const m=op.find(m=>S&&S.eigenId&&(m.teams||[]).some(id=>S.eigenId[id]===w.team))||op[0];
  const sets=m?bouwSets(await haalGedeeld(m['@id'])):{};
  const n=Object.keys(sets).map(Number).filter(i=>sets[i].length);
  UIT[k]={open:true,v:n.length?{set:Math.max(...n),sets}:null};
 }catch(e){UIT[k]={open:true,fout:true};}
 tekenAlles();
}
function uitslagVerloop(w){
 if(!(w.t>=VERLOOP_SINDS)||!w.sets)return '';
 const k=liveKey(w),u=UIT[k];
 if(!u||!u.open)return '<button type="button" class="hm-uv-knop" data-k="'+esc(k)+'">Puntenverloop bekijken</button>';
 const dicht='<button type="button" class="hm-uv-knop open" data-k="'+esc(k)+'">Puntenverloop verbergen</button>';
 if(u.laadt)return dicht+'<p class="hm-vb-noot hm-uv">Puntenverloop laden…</p>';
 if(u.fout)return dicht+'<p class="hm-vb-noot hm-uv">Het puntenverloop kon niet worden geladen. Probeer het later opnieuw.</p>';
 if(!u.v)return dicht+'<p class="hm-vb-noot hm-uv">Van deze wedstrijd is geen puntenverloop bijgehouden.</p>';
 const sets=String(w.sets).split(/,\s*/).map(x=>x.split('-').map(Number)).filter(x=>x.length===2&&!isNaN(x[0]));
 const kz=setKeuze[k]!=null?setKeuze[k]:u.v.set;
 return dicht+'<div class="hm-sets hm-uv">'+sets.map((x,i)=>'<button type="button" class="hm-set'+(i===kz?' gekozen':'')+'" data-k="'+esc(k)+'" data-s="'+i+'" aria-pressed="'+(i===kz)+'"><small>Set '+(i+1)+'</small>'+x[0]+'-'+x[1]+'</button>').join('')+'</div>'
  +verloopBlok(w,{set:u.v.set,sets:u.v.sets},k,true);
}
const gehaald={};let verborgenSinds=0,verborgen=0;
async function haalVerloop(id,k){
 gehaald[id]=Date.now();
 try{
  const sets=voegSamen(k,await haalGedeeld(id));
  if(sets&&LIVE[k]&&LIVE[k].v){LIVE[k]={...LIVE[k],v:{...LIVE[k].v,sets}};teken();}
 }catch(e){}
}
// gekozen set per wedstrijd (tik op een set-blokje) en of de uitleg bij "N eerder" open staat
const setKeuze={},eerderOpen={};
// knoppen bij het puntenverloop (ook gebruikt door Mijn team > Tegenstander, mijn.js)
const tekenAlles=()=>{teken();try{if(window.mijnVerversen)mijnVerversen();}catch(e){}};
function koppelVerloop(el){
 el.querySelectorAll('.hm-uv-knop').forEach(b=>b.onclick=()=>{const k=b.dataset.k,u=UIT[k];if(u&&u.open){u.open=false;tekenAlles();return;}if(u&&(u.v||u.laadt)){u.open=true;tekenAlles();return;}const w=D&&D.u.find(x=>liveKey(x)===k);if(w)laadUitslagVerloop(w);});
 el.querySelectorAll('.hm-set[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=+b.dataset.s,v=(LIVE[k]&&LIVE[k].v)||(UIT[k]&&UIT[k].v);setKeuze[k]=(setKeuze[k]===i||(setKeuze[k]==null&&v&&v.set===i))?null:i;tekenAlles();});
 el.querySelectorAll('.hm-pn-voor[data-k]').forEach(b=>b.onclick=()=>{eerderOpen[b.dataset.k]=!eerderOpen[b.dataset.k];tekenAlles();});
}
function verloopBlok(w,v,k,klaar){
 if(!v||!v.sets)return '';
 const kz=setKeuze[k];
 let i=kz!=null?kz:v.set,l=v.sets[i];
 // nieuwe set nog op 0-0: laat het verloop van de vorige set zien
 let vorige=false;if(kz==null&&(!l||l.length<2&&!(l[0]&&(l[0][0]||l[0][1])))&&v.sets[i-1]&&v.sets[i-1].length>1){i--;l=v.sets[i];vorige=true;}
 if(kz!=null&&kz!==v.set)vorige=true;
 if(klaar)vorige=false;
 if(!l||!l.length||!(l[l.length-1][0]+l[l.length-1][1]))
  return kz!=null||klaar?'<div class="hm-vb"><div class="hm-vb-kop"><b>Punten set '+(i+1)+'</b></div><p class="hm-vb-noot">Van deze set zijn geen punten bijgehouden.</p></div>':'';
 // begint het bijhouden bij bijv. 0-1 of 3-0, dan is ook bekend wie die eerste punten maakte
 if((l[0][0]===0)!==(l[0][1]===0))l=[[0,0,l[0][2]]].concat(l);
 const wijA=isW(w.a),eerste=l[0],e=l[l.length-1];
 const wie=t=>esc(isWb(t)?'Woudenberg '+teamVan(t):teamVan(t)),wij=wie(wijA?w.a:w.b),zij=wie(wijA?w.b:w.a);
 // wie maakte elk punt (bolletje geel = wij, rood = zij): w = wij, z = zij, ? = onbekend (beide teams scoorden tussen twee peilingen; geen bolletje, maar breekt wel een reeks)
 const pn=[];
 for(let j=1;j<l.length;j++){
  const da=l[j][0]-l[j-1][0],db=l[j][1]-l[j-1][1],wd=wijA?da:db,zd=wijA?db:da;
  if(wd>0&&zd===0)for(let x=0;x<wd;x++)pn.push('w');
  else if(zd>0&&wd===0)for(let x=0;x<zd;x++)pn.push('z');
  else for(let x=0;x<da+db;x++)pn.push('?');
 }
 // reeksen: punten op rij voor hetzelfde team
 let rk=0,rkW=0,rkZ=0,run=0,vorig='';
 pn.forEach(c=>{run=c===vorig&&c!=='?'?run+1:1;vorig=c;if(c==='w')rkW=Math.max(rkW,run);if(c==='z')rkZ=Math.max(rkZ,run);});
 rk=vorig&&vorig!=='?'?run:0;
 const reeks=!klaar&&rk>=3?'<p class="hm-vb-reeks '+vorig+'">'+(vorig==='w'?wij:zij)+' maakt '+rk+' punten op rij</p>':'';
 const al=eerste[0]+eerste[1];
 const bol=pn.length?'<div class="hm-vb-pn" aria-label="Punten in volgorde">'+(al?'<button type="button" class="hm-pn-voor" data-k="'+esc(k)+'" aria-expanded="'+!!eerderOpen[k]+'">'+al+' eerder</button>':'')
   +pn.filter(c=>c!=='?').map(c=>'<i class="'+c+'"></i>').join('')+'</div>':'';
 return '<div class="hm-vb"><div class="hm-vb-kop"><b>Punten set '+(i+1)+(vorige?' (afgelopen), '+e[0]+'-'+e[1]:'')+'</b></div>'
  +'<div class="hm-vb-leg"><span><i class="w"></i>'+wij+'</span><span><i class="z"></i>'+zij+'</span></div>'
  +bol
  +(al&&eerderOpen[k]?'<p class="hm-vb-eerder">Deze '+al+' punten ('+wij+' '+(wijA?eerste[0]:eerste[1])+', '+zij+' '+(wijA?eerste[1]:eerste[0])+') zijn gespeeld voordat het bijhouden begon. De volgorde is daarom niet bekend.</p>':'')
  +reeks
  +((rkW>1||rkZ>1)?'<p class="hm-vb-noot">Langste reeks: '+wij+' '+rkW+', '+zij+' '+rkZ+'.</p>':'')
  +(al>0?'<p class="hm-vb-noot">Bijgehouden vanaf '+eerste[0]+'-'+eerste[1]+' ('+tijd(new Date(eerste[2]))+').</p>':'')
  +'</div>';
}
let liveBezig=false,livePeil=0;
async function checkLive(){
 if(liveBezig||!D||document.hidden)return;
 // tijdens een live wedstrijd elke 10 seconden, anders elke 20 seconden
 if(!Object.keys(LIVE).length&&Date.now()-livePeil<19000)return;
 livePeil=Date.now();
 const el=$('v_home');if(!el||!el.offsetParent)return;
 const nu=Date.now(),loopt=t=>t<=nu+5*60e3&&t>=nu-3*3600e3;
 let nieuw={};
 if(D.p.some(w=>loopt(w.t))&&S&&S.eigenId){
  liveBezig=true;
  try{
   const l=(await wedstrijdenVandaag()).filter(m=>loopt(m.t));
   await Promise.all(l.map(async m=>{
    const team=m.teams.map(id=>S.eigenId[id]).find(Boolean);if(!team)return;
    const r=await fetch(API+m.id+'/live',{cache:'no-cache'}).catch(()=>null);if(!r||r.status!==200)return;
    const d=await r.json().catch(()=>null);if(!d||!d.stand)return;
    d.stand=[+d.stand[0]||0,+d.stand[1]||0]; // van buiten: alleen getallen verder de pagina in
    const k=m.t+'|'+team,sets=(d.sets||[]).map(x=>[+(x&&x[0])||0,+(x&&x[1])||0]).filter(x=>x[0]||x[1]);
    const v=bewaarVerloop(k,d);
    if(v.veranderd)deelStand(m.id,v.set,v.cur[0],v.cur[1]);
    nieuw[k]={stand:d.stand,sets,v:{set:v.set,sets:v.sets}};
    // bij openen (en na 2 minuten op de achtergrond) eerst ophalen wat andere apparaten al zagen
    if(!gehaald[m.id]||verborgenSinds>gehaald[m.id])setTimeout(()=>haalVerloop(m.id,k),0);
   }));
  }catch(e){nieuw=LIVE;}
  finally{liveBezig=false;}
 }
 // wedstrijden waarvan de uitslag al binnen is, niet meer als live tonen
 Object.keys(nieuw).forEach(k=>{if(D.u.some(w=>liveKey(w)===k))delete nieuw[k];});
 if(JSON.stringify(nieuw)!==JSON.stringify(LIVE)){LIVE=nieuw;teken();}
}
function liveBlok(lijst){
 const l=lijst.filter(w=>LIVE[liveKey(w)]).sort((a,b)=>a.t-b.t);if(!l.length)return '';
 return '<section class="card hm-live"><h3><i class="hm-puls"></i>Nu live</h3>'+l.map(w=>{const v=LIVE[liveKey(w)],n=v.sets.length;
  return '<a class="hm-w" href="'+esc(w.url)+'" data-wk="'+esc(liveKey(w))+'" target="_blank" rel="noopener"><span class="hm-s hm-ls">'+v.stand[0]+'–'+v.stand[1]+'</span>'
   +'<span class="hm-m"><span class="hm-ts">'+naam(w.a,w)+' <i>–</i> '+naam(w.b,w)+'</span>'
   +'<span class="hm-z">'+bekerTag(w)+'</span>'
   +'</span></a>'
   +'<div class="hm-sets">'+v.sets.map((x,i)=>{const k=liveKey(w),gek=setKeuze[k]!=null?setKeuze[k]===i:(v.v&&v.v.set===i);
     return '<button type="button" class="hm-set'+(i===n-1?' nu':'')+(gek?' gekozen':'')+'" data-k="'+esc(k)+'" data-s="'+i+'" aria-pressed="'+gek+'"><small>Set '+(i+1)+'</small>'+x[0]+'-'+x[1]+'</button>';}).join('')+'</div>'
   +verloopBlok(w,v.v,liveKey(w));}).join('')
  +'</section>';
}

function programma(lijst){
 const nu=Date.now()-2*3600e3,rest=lijst.filter(w=>w.t>=nu).sort((a,b)=>a.t-b.t);
 if(!rest.length)return '<p class="hm-leeg">Geen wedstrijden gepland.</p>';
 const toon=meerP?rest.slice(0,AANTAL*4):rest.slice(0,AANTAL);let h='',dk='';
 toon.forEach(w=>{const d=new Date(w.t),k=dagKey(d);
  if(k!==dk){dk=k;h+='<h4 class="hm-dag">'+esc(dag(d))+'</h4>';}
  const thuis=isThuis(w);
  h+='<a class="hm-w" href="'+esc(w.url)+'" data-wk="'+esc(liveKey(w))+'" target="_blank" rel="noopener"><span class="hm-t">'+esc(tijd(d))+'</span>'
   +'<span class="hm-m"><span class="hm-ts">'+naam(w.a,w)+' <i>–</i> '+naam(w.b,w)+'</span>'
   +'<span class="hm-z">'+(LIVE[liveKey(w)]?'<em class="hm-livetag">Live '+LIVE[liveKey(w)].stand.join('–')+'</em>':'')+bekerTag(w)+(thuis?'<em class="hm-thuis">Thuis</em>':'<em class="hm-uit">Uit</em>')+esc([w.zaal,w.plaats].filter(Boolean).join(', '))+'</span></span></a>';});
 if(rest.length>toon.length||meerP)h+='<button type="button" class="hm-meer" data-m="p">'+(meerP?'Minder tonen':'Meer tonen ('+(rest.length-toon.length)+' meer)')+'</button>';
 return h;
}
function uitslagen(lijst){
 const rest=lijst.slice().sort((a,b)=>b.t-a.t);
 if(!rest.length)return '<p class="hm-leeg">Nog geen uitslagen.</p>';
 const toon=meerU?rest.slice(0,AANTAL*4):rest.slice(0,AANTAL);let h='',dk='';
 toon.forEach(w=>{const d=new Date(w.t),k=dagKey(d);
  if(k!==dk){dk=k;h+='<h4 class="hm-dag">'+esc(dag(d))+'</h4>';}
  const res=uitkomst(w);
  h+='<div class="hm-wrij"><a class="hm-w" href="'+esc(w.url)+'" target="_blank" rel="noopener"><span class="hm-s '+res+'">'+w.sa+'–'+w.sb+'</span>'
   +'<span class="hm-m"><span class="hm-ts">'+naam(w.a,w)+' <i>–</i> '+naam(w.b,w)+'</span>'
   +(w.sets||isBeker(w)?'<span class="hm-z">'+bekerTag(w)+esc(w.sets||'')+'</span>':'')+'</span></a>'
   +'<button type="button" class="hm-pst noprint" data-upst="'+esc(liveKey(w))+'" aria-label="Deel uitslag-poster van '+esc(w.team)+'" title="Deel uitslag-poster"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M12 4v11M8 8l4-4 4 4"/></svg></button></div>'+uitslagVerloop(w);});
 if(rest.length>toon.length||meerU)h+='<button type="button" class="hm-meer" data-m="u">'+(meerU?'Minder tonen':'Meer tonen ('+(rest.length-toon.length)+' meer)')+'</button>';
 return h;
}
// mini-teams (L1 t/m L5) tellen niet mee in de clubcijfers
const mini=t=>/^L\d/i.test(t);
// 'win', 'gelijk' (2-2 bij vaste sets), 'verlies', of '' bij een onderling duel
function uitkomst(w){const wa=isW(w.a),wb=isW(w.b);if(wa&&wb)return '';
 const ons=wa?w.sa:w.sb,zij=wa?w.sb:w.sa;return ons>zij?'win':ons<zij?'verlies':'gelijk';}
function tegel(b,kort,lang){return '<div><b>'+b+'</b><span>'+(lang?'<i>'+lang+'</i>':'')+kort+'</span></div>';}
function weekStat(team){
 if(!D)return '';const nu=Date.now();
 if(!team){
  const wk=D.p.filter(w=>!mini(w.team)&&!extraTeam(w.team)&&w.t>=nu-2*3600e3&&w.t<nu+7*864e5);
  const thuis=wk.filter(isThuis).length;
  const vorig=D.u.filter(w=>!mini(w.team)&&!extraTeam(w.team)&&w.t>=nu-7*864e5&&uitkomst(w)),win=vorig.filter(w=>uitkomst(w)==='win').length;
  return '<div class="hm-stats">'+tegel(wk.length,'komende 7 dagen','wedstrijden de ')+tegel(thuis,'thuis','daarvan ')+tegel(win+'/'+vorig.length,'gewonnen',null).replace('</span>','<i> afgelopen week</i></span>')+'</div>'
   +'<p class="hm-uitleg">Zonder de mini’s. Kies een team voor de cijfers van het seizoen.</p>';
 }
// seizoen van één team
 return teamKaart(team);
}

// ---- Home 1.59: club op Home (Vandaag in De Camp, Kraker van het weekend, Stunt & Team van de week, Club-seizoensteller) ----
// Alles komt uit de gegevens die Home al heeft: programma en uitslagen (D), de stand (S) en de live standen (LIVE).
// Het rekenwerk staat in kleine functies zonder pagina (D, S en de tijd als invoer); tools/controle-pr.js test ze met nep-gegevens.
const CAMP='/accommodatie/sporthallen/de-camp';
const FMTWD=new Intl.DateTimeFormat('en-US',{...TZ,weekday:'short'});
// dag van de week in Nederland: 0 = zondag ... 6 = zaterdag
const wdag=t=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(FMTWD.format(new Date(t)));
// dagen rond een tijdstip, steeds om 12:00 UTC gerekend (dan valt zomer- en wintertijd nooit op een andere dag)
const middag=nu=>Date.parse(dagKey(new Date(nu))+'T12:00:00Z');
// komend weekend (vrijdag, zaterdag, zondag) als dagsleutels "jjjj-mm-dd"; op zaterdag en zondag het weekend van nu
function weekendDagen(nu){
 const m=middag(nu),uit=[];
 for(let i=0;i<7;i++){const t=m+i*864e5,w=wdag(t);if(w===5||w===6||w===0)uit.push(dagKey(new Date(t)));if(w===0)break;}
 return uit;
}
// de afgelopen week: maandag t/m zondag vóór vandaag (op maandag dus het weekend van gisteren)
function vorigeWeek(nu){
 const m=middag(nu);let i=1;while(i<8&&wdag(m-i*864e5)!==0)i++;
 const uit=[];for(let j=i;j<i+7;j++)uit.push(dagKey(new Date(m-j*864e5)));return uit.reverse();
}
// veld uit de Nevobo-gegevens van een wedstrijd, als dat er is ("1", "Veld 2", of een link die op het nummer eindigt)
function veldVan(m){
 let v=m&&(m.veld!=null?m.veld:m.speelveld!=null?m.speelveld:m.veldnummer);
 if(v&&typeof v==='object')v=v.naam||v.omschrijving||v.nummer||'';
 v=String(v==null?'':v).trim();if(v.includes('/'))v=v.split('/').filter(Boolean).pop()||'';
 if(/^\d{1,2}$/.test(v))return 'Veld '+v;
 return v.length&&v.length<=12?v.replace(/^veld[-\s_]*/i,'Veld '):'';
}
const onsVan=w=>isW(w.a)?w.a:w.b,tegenVan=w=>isW(w.a)?w.b:w.a;
// thuis in De Camp: Woudenberg speelt thuis (programma: plaats Woudenberg; uitslag: als eerste genoemd), geen gevolgd team van een andere club
function inCamp(w){
 if(extraTeam(w.team))return false;
 if(w.zaal&&!/camp/i.test(w.zaal))return false;
 return w.plaats!=null?/woudenberg/i.test(w.plaats||''):isWb(w.a);
}
// tijdlijn van vandaag: alle thuiswedstrijden in De Camp met hun status
// status: 'klaar' (uitslag bekend of al lang begonnen), 'live' (stand van de teller), 'bezig' (begonnen, geen live stand), 'straks'
// welke: andere keuze van wedstrijden dan thuis in De Camp (clubtv.js toont ook de uitwedstrijden van vandaag)
function campLijst(D,nu,live,info,welke){
 if(!D)return [];welke=welke||inCamp;const dk=dagKey(new Date(nu)),vandaagIs=w=>dagKey(new Date(w.t))===dk;live=live||{};
 const per={};
 D.p.filter(w=>vandaagIs(w)&&welke(w)).forEach(w=>{per[liveKey(w)]={w};});
 D.u.filter(w=>vandaagIs(w)&&welke(w)).forEach(w=>{const k=liveKey(w);per[k]={w:per[k]?{...per[k].w,...w}:w,u:w};});
 return Object.keys(per).map(k=>{const x=per[k],w=x.w,lv=live[k],i=info?info(w):null;
  if(i&&i.hal&&i.hal!==CAMP)return null; // toch in een andere zaal
  const r={w,k,veld:i&&i.veld||''};
  if(x.u){r.st='klaar';r.uit=[x.u.sa,x.u.sb];r.res=uitkomst(x.u);}
  else if(lv){r.st='live';r.stand=lv.stand;const s=lv.sets&&lv.sets[lv.sets.length-1];r.set=s||null;}
  else if(w.t>nu)r.st='straks';
  else if(nu-w.t<2.5*3600e3)r.st='bezig';
  else r.st='klaar';
  return r;}).filter(Boolean).sort((a,b)=>a.w.t-b.w.t||String(a.w.team).localeCompare(b.w.team));
}
// stand en punten van een team in de poule van een eigen team: {plek, n, punten}
function standVan(St,team,naam){
 const p=plekIn(St,team,naam);if(!p)return null;
 const t=St&&St.tabel&&St.tabel[team],n=sleutel(naam);
 const r=t&&(t.rij.find(r=>sleutel(r[1]||'')===n)||t.rij.find(r=>{const x=sleutel(r[1]||'');return x&&(x.endsWith(n)||n.endsWith(x));}));
 return {plek:p[0],n:p[1],punten:r&&r[3]!=null?+r[3]:null};
}
// Kraker van het weekend: de spannendste competitiewedstrijd van komend weekend volgens de stand
function kraker(D,S,nu){
 if(!D||!S)return null;const dagen=weekendDagen(nu);let best=null;
 D.p.forEach(w=>{
  if(w.t<=nu||dagen.indexOf(dagKey(new Date(w.t)))<0||mini(w.team)||extraTeam(w.team)||isBekerIn(S,w)||(isW(w.a)&&isW(w.b)))return;
  const a=standVan(S,w.team,onsVan(w)),b=standVan(S,w.team,tegenVan(w));if(!a||!b||a.plek===b.plek)return;
  const n=Math.max(a.n,b.n),hoog=Math.min(a.plek,b.plek),laag=Math.max(a.plek,b.plek),d=laag-hoog;
  let soort,uitleg,score;
  if(hoog===1&&laag===2){soort='Topper';uitleg='Nummer 1 tegen nummer 2 van de poule.';score=100;}
  else if(n>=5&&hoog>=n-1){soort='Degradatiekraker';uitleg='De onderste twee van de poule spelen tegen elkaar.';score=92;}
  else if(laag<=3&&d===1){soort='Duel om de top';uitleg='Nummer '+hoog+' tegen nummer '+laag+'. Wie blijft bij de top?';score=86;}
  else if(n>=6&&hoog>=n-2&&d<=2){soort='Degradatiekraker';uitleg='Nummer '+hoog+' tegen nummer '+laag+' van '+n+'. Belangrijk onderin.';score=78;}
  else if(d<=2){soort='Spannend duel';uitleg='Nummer '+hoog+' tegen nummer '+laag+'. Ze staan dicht bij elkaar.';score=60-10*d-2*hoog;}
  else return;
  if(a.punten!=null&&b.punten!=null){const dp=Math.abs(a.punten-b.punten);
   if(dp<=6){score+=6-dp;uitleg+=dp===0?' Ze hebben evenveel punten.':' Het verschil is '+dp+(dp===1?' punt.':' punten.');}}
  if(!best||score>best.score||(score===best.score&&w.t<best.w.t))best={w,ons:a,zij:b,soort,uitleg,score};
 });
 return best;
}
// Stunt & Team van de week (over de afgelopen week): grootste verrassing, krapste 5-setter, langst ongeslagen
function weekStunts(D,S,nu){
 if(!D)return null;const dagen=vorigeWeek(nu);
 const wk=D.u.filter(w=>dagen.indexOf(dagKey(new Date(w.t)))>=0&&!mini(w.team)&&!extraTeam(w.team)&&uitkomst(w));
 let stunt=null,krap=null,reeks=null;
 wk.forEach(w=>{
  if(uitkomst(w)!=='win'||isBekerIn(S,w))return;
  const a=plekIn(S,w.team,onsVan(w)),b=plekIn(S,w.team,tegenVan(w));if(!a||!b)return;
  const d=a[0]-b[0];if(d<=0)return;
  const sm=Math.abs(w.sa-w.sb);
  if(!stunt||d>stunt.verschil||(d===stunt.verschil&&sm>stunt.sm))stunt={w,verschil:d,ons:a[0],zij:b[0],n:b[1],sm};
 });
 wk.forEach(w=>{
  const ss=setsVan(w);if(ss.length<5)return;
  const tot=Math.abs(ss.reduce((s,x)=>s+x[0]-x[1],0)),l=ss[ss.length-1],laatst=Math.abs(l[0]-l[1]),win=uitkomst(w)==='win';
  if(!krap||tot<krap.tot||(tot===krap.tot&&(laatst<krap.laatst||(laatst===krap.laatst&&win&&!krap.win))))krap={w,tot,laatst,win,sets:ss};
 });
 // langst ongeslagen: per team de huidige reeks zonder verlies in de competitie (minstens 3), het team moet afgelopen week gespeeld hebben
 const teams={};wk.forEach(w=>{teams[w.team]=1;});
 Object.keys(teams).forEach(t=>{
  const g=D.u.filter(w=>w.team===t&&uitkomst(w)&&!isBekerIn(S,w)).sort((a,b)=>a.t-b.t);
  let n=0,W=0;for(let i=g.length-1;i>=0&&uitkomst(g[i])!=='verlies';i--){n++;if(uitkomst(g[i])==='win')W++;}
  if(n>=3&&(!reeks||n>reeks.n||(n===reeks.n&&W>reeks.W)))reeks={team:t,n,W};
 });
 return stunt||krap||reeks?{stunt,krap,reeks,dagen}:null;
}
// Club-seizoensteller: alle uitslagen van het seizoen samen, zonder de mini's en de gevolgde teams van andere clubs
function seizoenTeller(D,S){
 if(!D||!D.u.length)return null;let sets=0,punten=0,winst=0,n=0,metSets=0;
 D.u.forEach(w=>{if(mini(w.team)||extraTeam(w.team))return;n++;
  const wa=isW(w.a),wb=isW(w.b),ss=(w.sets||'').split(',').map(x=>/(\d+)\s*-\s*(\d+)/.exec(x)).filter(Boolean).map(m=>[+m[1],+m[2]]);
  if(ss.length)metSets++;
  // onderling duel: beide teams zijn van ons
  if(wa&&wb){sets+=w.sa+w.sb;winst++;ss.forEach(x=>{punten+=x[0]+x[1];});return;}
  const ons=wa?w.sa:w.sb,zij=wa?w.sb:w.sa;sets+=ons;if(ons>zij)winst++;
  ss.forEach(x=>{punten+=wa?x[0]:x[1];});
 });
 if(!n)return null;
 const kamp=S&&S.tabel?Object.keys(S.tabel).filter(t=>!mini(t)&&!extraTeam(t)).filter(t=>{
  const r=S.tabel[t].rij.find(r=>isW(r[1]||'')&&teamVan(r[1])===t);return r&&(+r[0]===1||r[8]==='kampioen');}).sort():null;
 return {sets,punten,winst,n,metSets,kamp};
}
// ---- weergave ----
const dagNaam=t=>{const s=dag(new Date(t)).split(' ')[0];return s.charAt(0).toUpperCase()+s.slice(1);};
const kortN=s=>esc(isX(s)?s:isWb(s)?teamVan(s):s);
function campVeld(w){
 if(!vandaag||vandaag.dag!==dagKey(new Date())||!S||!S.eigenId)return null;
 const m=vandaag.alle&&vandaag.alle.find(m=>m.t===w.t&&m.teams.some(id=>S.eigenId[id]===w.team));
 return m?{veld:m.veld,hal:m.hal}:null;
}
// veld en zaal van vandaag één keer per half uur ophalen, alleen op dagen met thuiswedstrijden
let campHaal=0;
function haalCamp(l){
 if(!l.length||!S||!S.eigenId||Date.now()-campHaal<30*60e3)return;campHaal=Date.now();
 wedstrijdenVandaag().then(()=>teken()).catch(()=>{});
}
function campBlok(){
 const nu=Date.now(),l=campLijst(D,nu,LIVE,campVeld);haalCamp(l);if(!l.length)return '';
 const nLive=l.filter(x=>x.st==='live'||x.st==='bezig').length,volg=l.find(x=>x.st==='straks');
 const stat=x=>x.st==='live'?'<span class="hm-tl-st tl-live"><span><i class="hm-puls" aria-hidden="true"></i>Live '+x.stand.join('–')+'</span>'+(x.set?'<small>set '+x.set[0]+'-'+x.set[1]+'</small>':'')+'</span>'
  :x.st==='bezig'?'<span class="hm-tl-st tl-bezig">Bezig</span>'
  :x.st==='straks'?'<span class="hm-tl-st">Straks</span>'
  :x.uit?'<span class="hm-tl-st tl-klaar tl-'+(x.res||'')+'">'+x.uit[0]+'–'+x.uit[1]+'</span>':'<span class="hm-tl-st tl-klaar">Afgelopen</span>';
 return '<section class="card hm-camp" aria-label="Vandaag in De Camp"><div class="hm-ck"><h3>Vandaag in De Camp</h3><span class="hm-ck-s">'+l.length+(l.length===1?' thuiswedstrijd':' thuiswedstrijden')+(nLive?' · <b>'+nLive+' nu bezig</b>':'')+'</span></div>'
  +'<ol class="hm-tl">'+l.map(x=>{const w=x.w;
   return '<li class="hm-tl-i tl-'+x.st+'"><button type="button" data-cw="'+esc(x.k)+'"><span class="hm-tl-t">'+esc(tijd(new Date(w.t)))+'</span><span class="hm-tl-d" aria-hidden="true"></span>'
    +'<span class="hm-tl-m"><span class="hm-tl-ts">'+naam(w.a)+' <i>–</i> '+naam(w.b)+'</span>'+(x.veld?'<small>'+esc(x.veld)+'</small>':'')+'</span>'+stat(x)+'</button></li>';}).join('')+'</ol>'
  +(volg?'<p class="hm-camp-tip">Blijf na je eigen wedstrijd en moedig <b>'+esc(volg.w.team)+'</b> aan om '+esc(tijd(new Date(volg.w.t)))+'.</p>':'')+'</section>';
}
function krakerBlok(){
 const k=kraker(D,S,Date.now());if(!k)return '';const w=k.w,thuis=isThuis(w),wijA=isW(w.a);
 const kant=(nm,s,wij)=>'<div class="hm-kr-team'+(wij?' wij':'')+'"><span class="hm-kr-p">#'+s.plek+'</span><b>'+kortN(nm)+'</b><small>'+(s.punten!=null?s.punten+' punten':s.plek+'e van '+s.n)+'</small></div>';
 return '<section class="card hm-kr" aria-label="Kraker van het weekend"><div class="hm-ck"><h3>Kraker van het weekend</h3><span class="hm-kr-soort">'+esc(k.soort)+'</span></div>'
  +'<div class="hm-kr-vs">'+(wijA?kant(w.a,k.ons,true)+'<span class="hm-kr-x">–</span>'+kant(w.b,k.zij):kant(w.a,k.zij)+'<span class="hm-kr-x">–</span>'+kant(w.b,k.ons,true))+'</div>'
  +'<p class="hm-kr-u">'+esc(k.uitleg)+'</p>'
  +'<div class="hm-kr-b"><span>'+esc(dagNaam(w.t))+' '+esc(tijd(new Date(w.t)))+' · '+(thuis?'thuis':'uit')+(w.zaal?' · '+esc(w.zaal):'')+'</span><button type="button" class="hm-kr-k" data-cw="'+esc(liveKey(w))+'">Naar de wedstrijd</button></div></section>';
}
function stuntBlok(){
 const nu=Date.now(),wd=wdag(nu);if(wd<1||wd>5)return ''; // maandag t/m vrijdag, over de week ervoor
 const s=weekStunts(D,S,nu);if(!s)return '';
 const rij=(ic,kop,tekst,w)=>'<li>'+(w?'<button type="button" data-cw="'+esc(liveKey(w))+'">':'<div>')+'<span class="hm-sw-ic" aria-hidden="true">'+ic+'</span><span class="hm-sw-t"><small>'+kop+'</small><b>'+tekst+'</b></span>'+(w?'<i aria-hidden="true">&#8250;</i></button>':'</div>')+'</li>';
 let h='';
 if(s.stunt){const w=s.stunt.w;h+=rij('&#9889;','Stunt van de week',esc(w.team)+' won met '+(isW(w.a)?w.sa+'-'+w.sb:w.sb+'-'+w.sa)+' van '+esc(tegenVan(w))+' <em>#'+s.stunt.zij+' tegen #'+s.stunt.ons+', '+s.stunt.verschil+(s.stunt.verschil===1?' plek':' plekken')+' hoger</em>',w);}
 if(s.krap){const w=s.krap.w,l=s.krap.sets[s.krap.sets.length-1];h+=rij('&#9201;','Krapste 5-setter',esc(w.team)+' '+(s.krap.win?'won':'verloor')+' met '+(isW(w.a)?w.sa+'-'+w.sb:w.sb+'-'+w.sa)+' van '+esc(tegenVan(w))+' <em>vijfde set '+l[0]+'-'+l[1]+', '+(s.krap.tot===0?'evenveel punten':'maar '+s.krap.tot+(s.krap.tot===1?' punt':' punten')+' verschil')+' in de hele wedstrijd</em>',w);}
 if(s.reeks)h+=rij('&#128293;','Team van de week',esc(s.reeks.team)+' is al '+s.reeks.n+' wedstrijden ongeslagen'+(s.reeks.W===s.reeks.n?' <em>allemaal gewonnen</em>':''));
 const van=s.dagen[0],tot=s.dagen[6],dm=k=>{const d=new Date(k+'T12:00:00Z');return d.getUTCDate()+' '+KORTMND[d.getUTCMonth()];};
 return '<section class="card hm-sw" aria-label="Stunt en Team van de week"><div class="hm-ck"><h3>Stunt &amp; Team van de week</h3><span class="hm-ck-s">'+dm(van)+' – '+dm(tot)+'</span></div><ul>'+h+'</ul></section>';
}
function tellerBlok(){
 if(!D)return '';const t=seizoenTeller(D,S);if(!t)return '';const f=new Intl.NumberFormat('nl-NL');
 const kpi=(b,s,x)=>'<div><b data-tel="'+b+'">'+f.format(b)+'</b><span>'+s+'</span>'+(x?'<small>'+x+'</small>':'')+'</div>';
 return B('teller','Club-seizoensteller','<section class="card hm-kpis" aria-label="Club-seizoensteller"><div class="hm-ck"><h3>Club-seizoensteller</h3><span class="hm-ck-s">Seizoen '+esc(seizoen())+' · heel VV Woudenberg</span></div><div class="hm-kpi">'
  +kpi(t.winst,'wedstrijden gewonnen','van '+t.n)+kpi(t.sets,'sets gewonnen')+(t.metSets?kpi(t.punten,'punten gescoord'):'')
  +(t.kamp?kpi(t.kamp.length,t.kamp.length===1?'team op kampioenskoers':'teams op kampioenskoers',t.kamp.length?esc(t.kamp.slice(0,4).join(', ')+(t.kamp.length>4?' …':'')):''):'')+'</div><p class="hm-uitleg">Zonder de mini’s. Kampioenskoers: nu eerste in de stand of al kampioen.</p>'+histKnop('Clubhistorie: eerdere seizoenen en kampioenen')+'</section>');
}
// volgorde: Vandaag in De Camp (op speeldagen) bovenaan, dan Stunt & Team van de week en de Kraker; op de pc twee naast elkaar
// (bij drie blokken staat De Camp over de hele breedte)
const B=(id,n,h)=>window.VVW&&VVW.indeling?VVW.indeling.blok('home',id,n,h):h; // Indelen (1.61, indeling.js)
function clubBlok(){
 if(!D)return '';const l=[campBlok(),stuntBlok(),krakerBlok()].filter(Boolean);if(!l.length)return '';
 return B('club','Vandaag in De Camp, Kraker en Stunt','<div class="hm-club n'+l.length+'">'+l.join('')+'</div>');
}

// ---- statistieken per team ----
// Alles wordt bij elke weergave opnieuw berekend uit de uitslagen (D) en de stand (S): niets staat vast in de code.
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'–';
const gem=(a,b)=>b?(Math.round(10*a/b)/10).toString().replace('.',','):'';
const sleutelNaam=w=>sleutel(isW(w.a)?w.b:w.a);
function setsVan(w){const own=isW(w.a);
 return (w.sets||'').split(',').map(x=>/(\d+)\s*-\s*(\d+)/.exec(x)).filter(Boolean).map(m=>own?[+m[1],+m[2]]:[+m[2],+m[1]]);}
function teamStats(team){
 if(!D)return null;
 const g=D.u.filter(w=>w.team===team&&uitkomst(w)&&!isBeker(w)).sort((a,b)=>a.t-b.t);if(!g.length)return null; // alleen competitie, geen beker
 const st={g,n:g.length,W:0,G:0,V:0,sv:0,st:0,pv:0,pt:0,aantalSets:0,vijf:0,vijfW:0,schoon:0,schoonV:0,eerstW:0,eerstWV:0,eerstV:0,eerstVW:0,metSets:0,eerstTel:0,tel:{},thuis:{n:0,W:0,pv:0,pt:0,s:0},uit:{n:0,W:0,pv:0,pt:0,s:0},maand:{}};
 let reeks=0,langst=0,lw=0;
 g.forEach(w=>{const own=isW(w.a),u=uitkomst(w),ons=own?w.sa:w.sb,zij=own?w.sb:w.sa,ss=setsVan(w),k=own?st.thuis:st.uit;
  if(u==='win')st.W++;else if(u==='gelijk')st.G++;else st.V++;
  st.sv+=ons;st.st+=zij;k.n++;if(u==='win')k.W++;
  if(u==='win'&&zij===0)st.schoon++;if(u==='verlies'&&ons===0)st.schoonV++;
  if(u==='win'){lw++;if(lw>langst)langst=lw;}else lw=0;
  if(ss.length){st.metSets++;st.aantalSets+=ss.length;
   ss.forEach(x=>{st.pv+=x[0];st.pt+=x[1];k.pv+=x[0];k.pt+=x[1];k.s++;const key=x[0]+'-'+x[1];st.tel[key]=(st.tel[key]||0)+1;});
   if(ss.length>=5){st.vijf++;if(u==='win')st.vijfW++;}
   st.eerstTel++;const e=ss[0];
   if(e[0]>e[1]){st.eerstW++;if(u==='verlies')st.eerstWV++;}else{st.eerstV++;if(u==='win')st.eerstVW++;}}
  const m=FMT.key.format(new Date(w.t)).slice(0,7),o=st.maand[m]=st.maand[m]||{n:0,W:0};o.n++;if(u==='win')o.W++;});
 st.langst=langst;
 // huidige reeks
 const l=g[g.length-1],lu=uitkomst(l);for(let i=g.length-1;i>=0&&uitkomst(g[i])===lu;i--)reeks++;
 st.reeks=reeks;st.reeksSoort=lu;
 const top=Object.keys(st.tel).sort((a,b)=>st.tel[b]-st.tel[a])[0];st.top=top&&st.tel[top]>=2?[top,st.tel[top]]:null;
 return st;
}
const bol=(u,t)=>'<i class="hm-v '+u+'"'+(t?' title="'+esc(t)+'"':'')+'>'+(u==='win'?'W':u==='gelijk'?'G':'V')+'</i>';
const bolL=x=>x.split('').map(c=>bol(c==='W'?'win':c==='V'?'verlies':'gelijk')).join('');
function volgende(team){
 return D.p.filter(w=>w.team===team&&w.t>=Date.now()-2*3600e3).sort((a,b)=>a.t-b.t)[0]||null;
}
function standRij(team,naam){
 const t=S&&S.tabel&&S.tabel[team];if(!t)return null;const n=sleutel(naam);
 return t.rij.find(r=>sleutel(r[1]||'')===n)||t.rij.find(r=>{const x=sleutel(r[1]||'');return x.endsWith(n)||n.endsWith(x);})||null;
}
function volgBlok(team){
 const v=volgende(team);if(!v)return '';
 const opp=isW(v.a)?v.b:v.a,p=plek(team,opp),thuis=isThuis(v),k=S&&S.vorm&&S.vorm[team],f=k&&(k[sleutel(opp)]||k[Object.keys(k).find(x=>x.endsWith(sleutel(opp))||sleutel(opp).endsWith(x))||'']);
 return '<div class="hm-next"><span class="hm-nl">Volgende</span><span class="hm-nt"><b>'+esc(dag(new Date(v.t)))+' '+esc(tijd(new Date(v.t)))+'</b> '+(thuis?'<em class="hm-thuis">Thuis</em>':'<em class="hm-uit">Uit</em>')+'</span>'
  +'<span class="hm-no">'+esc(opp)+(p?' <span class="hm-r" title="'+p[0]+'e van '+p[1]+'">#'+p[0]+'</span>':'')+'</span>'+(f?'<span class="hm-nf" title="Vorm tegenstander (laatste 5)">'+bolL(f)+'</span>':'')+'</div>';
}
const kv=(a,b,t)=>(b===''||b==null)?'':'<div class="hm-kv"'+(t?' title="'+esc(t)+'"':'')+'><span>'+a+'</span><b>'+b+'</b></div>';
const bar=(p,tekst)=>'<span class="hm-bar"><i style="width:'+p+'%"></i></span><b>'+tekst+'</b>';
let meerStat=false,statTab='sets';
const MAANDEN=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
function statSectie(team,st){
 if(statTab==='sets'){
  if(!st.metSets)return '<p class="hm-leeg">Geen setstanden beschikbaar.</p>';
  return '<div class="hm-kvs">'
   +kv('Gewonnen sets',pct(st.sv,st.sv+st.st)+' <i>('+st.sv+'–'+st.st+')</i>')
   +kv('5-setters',st.vijf?st.vijf+' <i>('+st.vijfW+' gewonnen)</i>':'0')
   +kv('Punten per set','<i>gescoord/tegen</i> '+gem(st.pv,st.aantalSets)+' / '+gem(st.pt,st.aantalSets))
   +kv('Gem. verschil per set',(st.pv>=st.pt?'+':'−')+gem(Math.abs(st.pv-st.pt),st.aantalSets))
   +(st.top?kv('Vaakst voorkomende setstand',esc(st.top[0])+' <i>('+st.top[1]+'×)</i>'):'')
   +kv('Winst zonder setverlies',st.schoon)
   +kv('Verlies zonder setwinst',st.schoonV)
   +kv('Eerste set gewonnen, wedstrijd verloren',st.eerstWV+' <i>van '+st.eerstW+'</i>')
   +kv('Eerste set verloren, wedstrijd gewonnen',st.eerstVW+' <i>van '+st.eerstV+'</i>')
   +kv('Langste winstreeks',st.langst)
   +'</div>';
 }
 if(statTab==='thuis'){
  const r=(naam,k)=>k.n?'<div class="hm-th"><span>'+naam+'</span>'+bar(Math.round(100*k.W/k.n),pct(k.W,k.n)+' <i>('+k.W+'/'+k.n+')</i>')+(k.s?'<small>'+gem(k.pv,k.s)+' punten per set voor, '+gem(k.pt,k.s)+' tegen</small>':'')+'</div>':'';
  return r('Thuis gewonnen',st.thuis)+r('Uit gewonnen',st.uit)||'<p class="hm-leeg">Nog niets te laten zien.</p>';
 }
 if(statTab==='tegen'){
  const v=volgende(team);if(!v)return '<p class="hm-leeg">Geen volgende wedstrijd gepland.</p>';
  const opp=isW(v.a)?v.b:v.a,n=sleutel(opp),p=plek(team,opp),mijn=standRij(team,'woudenberg'+team),zij=standRij(team,opp);
  const eigen=S&&S.tabel&&S.tabel[team]&&S.tabel[team].rij.find(r=>isW(r[1]||'')&&teamVan(r[1])===team);
  const heen=D.u.filter(w=>w.team===team&&uitkomst(w)&&!isBeker(w)&&(sleutelNaam(w)===n||sleutelNaam(w).endsWith(n)||n.endsWith(sleutelNaam(w)))).sort((a,b)=>a.t-b.t)[0];
  const k=S&&S.vorm&&S.vorm[team],f=k&&(k[n]||k[Object.keys(k).find(x=>x.endsWith(n)||n.endsWith(x))||'']);
  const di=eigen&&zij?(eigen[3]-zij[3]):null;
  const ow=heen?(isW(heen.a)?[heen.sa,heen.sb]:[heen.sb,heen.sa]):null;
  return '<div class="hm-kvs"><div class="hm-kv hm-kv1"><span>Tegenstander</span><b>'+esc(opp)+'</b></div>'
   +kv('Plek in de competitie',p?'#'+p[0]+' <i>van '+p[1]+'</i>':'')
   +kv('Vorm (laatste 5)',f?'<span class="hm-nf">'+bolL(f)+'</span>':'')
   +kv('Heenronde',ow?(ow[0]>ow[1]?'gewonnen':ow[0]<ow[1]?'verloren':'gelijk')+' <i>'+ow[0]+'–'+ow[1]+(heen.sets?' ('+esc(heen.sets)+')':'')+'</i>':'')
   +kv('Punten in de stand',di==null?'':(di===0?'gelijk':Math.abs(di)+' punt'+(Math.abs(di)===1?'':'en')+(di>0?' voor':' achter'))+' <i>op de tegenstander</i>')
   +'</div>';
 }
 if(statTab==='verloop'){
  const ms=Object.keys(st.maand).sort();if(ms.length<2)return '<p class="hm-leeg">Nog te weinig maanden om een verloop te tonen.</p>';
  return '<p class="hm-uitleg">Percentage gewonnen wedstrijden per maand</p><div class="hm-grafiek">'+ms.map(m=>{const o=st.maand[m],p=Math.round(100*o.W/o.n);
   return '<div title="'+o.W+' van '+o.n+' gewonnen"><b>'+p+'%</b><span class="hm-st"><i style="height:'+Math.max(p,3)+'%"></i></span><em>'+MAANDEN[+m.slice(5)-1]+'</em><small>'+o.W+'/'+o.n+'</small></div>';}).join('')+'</div>';
 }
 // vergelijk met andere Woudenberg-teams
 const rij=teams().filter(t=>!mini(t)&&(!extraTeam(t)||t===team)).map(t=>[t,teamStats(t)]).filter(x=>x[1]);
 rij.sort((a,b)=>b[1].W/b[1].n-a[1].W/a[1].n||b[1].n-a[1].n);
 return '<p class="hm-uitleg">Percentage gewonnen wedstrijden dit seizoen, zonder de mini’s'+(extraTeam(team)?', met '+esc(team)+' ter vergelijking':'')+'</p><div class="hm-vgl">'
  +rij.map(x=>'<div'+(x[0]===team?' class="eigen"':'')+'><span>'+esc(x[0])+'</span>'+bar(Math.round(100*x[1].W/x[1].n),pct(x[1].W,x[1].n)+' <i>('+x[1].W+'/'+x[1].n+')</i>')+'</div>').join('')+'</div>';
}
function teamKaart(team){
 const st=teamStats(team),nu=Date.now();
 if(!st)return '<div class="hm-vorm"><span>Nog geen uitslagen dit seizoen</span></div>'+(D?volgBlok(team):'');
 const g=st.g.slice().reverse(),vorm=g.slice(0,5).reverse().map(w=>bol(uitkomst(w),w.a+' – '+w.b+': '+w.sa+'-'+w.sb)).join('');
 const rs=st.reeks>=2?st.reeks+(st.reeksSoort==='win'?' gewonnen':st.reeksSoort==='verlies'?' verloren':' gelijk')+' op rij':'';
 const tabs=[['sets','Sets & punten'],['thuis','Thuis & uit'],['tegen','Tegenstander'],['verloop','Verloop'],['teams','Teams']];
 return '<div class="hm-stats hm-team">'+tegel(st.n,'gespeeld')+tegel(st.W,'gewonnen')+(st.G?tegel(st.G,'gelijk'):'')+tegel(st.V,'verloren')+tegel(st.sv+'–'+st.st,'sets')+(st.metSets?tegel(st.vijf,'5-setters'):'')+'</div>'
  +'<div class="hm-vorm"><span>Laatste '+Math.min(5,st.n)+'</span>'+vorm+(rs?'<span class="hm-reeks">'+rs+'</span>':'')+'</div>'
  +volgBlok(team)
  +'<button type="button" class="hm-meerstat" aria-expanded="'+meerStat+'">'+(meerStat?'Minder statistieken':'Meer statistieken')+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'
  +(meerStat?'<section class="card hm-ms"><div class="hm-stab" role="tablist">'+tabs.map(t=>'<button type="button" role="tab" data-s="'+t[0]+'" aria-selected="'+(statTab===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+statSectie(team,st)+'</section>':'');
}

// stuiterende volleybal in het welkomstblok (staat stil bij "minder beweging")
// de bal uit het clublogo (zelfde tekening als favicon.svg); draait tijdens het stuiteren
const BAL='<div class="hm-bal" aria-hidden="true"><svg viewBox="6 6 52 52"><defs><clipPath id="hmG0"><path d="M32.00 32.00 L31.35 32.76 L30.74 33.57 L30.19 34.41 L29.69 35.28 L29.24 36.18 L28.85 37.10 L28.51 38.05 L28.24 39.02 L28.02 40.00 L27.87 40.99 L27.78 42.00 L27.75 43.00 L27.78 44.00 L27.87 45.01 L28.02 46.00 L28.24 46.98 L28.51 47.95 L28.85 48.90 L29.24 49.82 L29.69 50.72 L30.19 51.59 L30.74 52.43 L31.35 53.24 L32.00 54.00 L30.72 53.96 L29.45 53.85 L28.18 53.67 L26.93 53.41 L25.69 53.08 L24.48 52.67 L23.29 52.20 L22.13 51.66 L21.00 51.05 L19.91 50.38 L18.86 49.65 L17.86 48.85 L16.90 48.00 L16.00 47.10 L15.15 46.14 L14.35 45.14 L13.62 44.09 L12.95 43.00 L12.34 41.87 L11.80 40.71 L11.33 39.52 L10.92 38.31 L10.59 37.07 L10.33 35.82 L10.15 34.55 L10.04 33.28 L10.00 32.00 L10.04 30.72 L10.15 29.45 L10.33 28.18 L10.59 26.93 L10.92 25.69 L11.33 24.48 L11.80 23.29 L12.34 22.13 L12.95 21.00 L13.94 20.82 L14.93 20.69 L15.94 20.63 L16.94 20.63 L17.95 20.70 L18.94 20.82 L19.93 21.01 L20.91 21.25 L21.86 21.56 L22.80 21.92 L23.71 22.34 L24.60 22.82 L25.45 23.35 L26.28 23.93 L27.06 24.56 L27.80 25.23 L28.50 25.96 L29.16 26.72 L29.76 27.52 L30.32 28.36 L30.82 29.23 L31.27 30.13 L31.66 31.05 L32.00 32.00Z"/></clipPath><clipPath id="hmG1"><path d="M32.00 32.00 L31.66 31.05 L31.27 30.13 L30.82 29.23 L30.32 28.36 L29.76 27.52 L29.16 26.72 L28.50 25.96 L27.80 25.23 L27.06 24.56 L26.28 23.93 L25.45 23.35 L24.60 22.82 L23.71 22.34 L22.80 21.92 L21.86 21.56 L20.91 21.25 L19.93 21.01 L18.94 20.82 L17.95 20.70 L16.94 20.63 L15.94 20.63 L14.93 20.69 L13.94 20.82 L12.95 21.00 L13.62 19.91 L14.35 18.86 L15.15 17.86 L16.00 16.90 L16.90 16.00 L17.86 15.15 L18.86 14.35 L19.91 13.62 L21.00 12.95 L22.13 12.34 L23.29 11.80 L24.48 11.33 L25.69 10.92 L26.93 10.59 L28.18 10.33 L29.45 10.15 L30.72 10.04 L32.00 10.00 L33.28 10.04 L34.55 10.15 L35.82 10.33 L37.07 10.59 L38.31 10.92 L39.52 11.33 L40.71 11.80 L41.87 12.34 L43.00 12.95 L44.09 13.62 L45.14 14.35 L46.14 15.15 L47.10 16.00 L48.00 16.90 L48.85 17.86 L49.65 18.86 L50.38 19.91 L51.05 21.00 L50.72 21.95 L50.32 22.87 L49.88 23.77 L49.37 24.64 L48.82 25.48 L48.21 26.28 L47.55 27.04 L46.85 27.77 L46.11 28.44 L45.33 29.07 L44.51 29.65 L43.65 30.18 L42.77 30.66 L41.85 31.08 L40.92 31.44 L39.96 31.75 L38.98 31.99 L38.00 32.18 L37.00 32.30 L35.99 32.37 L34.99 32.37 L33.99 32.31 L32.99 32.18 L32.00 32.00Z"/></clipPath><clipPath id="hmG2"><path d="M32.00 32.00 L32.99 32.18 L33.99 32.31 L34.99 32.37 L35.99 32.37 L37.00 32.30 L38.00 32.18 L38.98 31.99 L39.96 31.75 L40.92 31.44 L41.85 31.08 L42.77 30.66 L43.65 30.18 L44.51 29.65 L45.33 29.07 L46.11 28.44 L46.85 27.77 L47.55 27.04 L48.21 26.28 L48.82 25.48 L49.37 24.64 L49.88 23.77 L50.32 22.87 L50.72 21.95 L51.05 21.00 L51.66 22.13 L52.20 23.29 L52.67 24.48 L53.08 25.69 L53.41 26.93 L53.67 28.18 L53.85 29.45 L53.96 30.72 L54.00 32.00 L53.96 33.28 L53.85 34.55 L53.67 35.82 L53.41 37.07 L53.08 38.31 L52.67 39.52 L52.20 40.71 L51.66 41.87 L51.05 43.00 L50.38 44.09 L49.65 45.14 L48.85 46.14 L48.00 47.10 L47.10 48.00 L46.14 48.85 L45.14 49.65 L44.09 50.38 L43.00 51.05 L41.87 51.66 L40.71 52.20 L39.52 52.67 L38.31 53.08 L37.07 53.41 L35.82 53.67 L34.55 53.85 L33.28 53.96 L32.00 54.00 L31.35 53.24 L30.74 52.43 L30.19 51.59 L29.69 50.72 L29.24 49.82 L28.85 48.90 L28.51 47.95 L28.24 46.98 L28.02 46.00 L27.87 45.01 L27.78 44.00 L27.75 43.00 L27.78 42.00 L27.87 40.99 L28.02 40.00 L28.24 39.02 L28.51 38.05 L28.85 37.10 L29.24 36.18 L29.69 35.28 L30.19 34.41 L30.74 33.57 L31.35 32.76 L32.00 32.00Z"/></clipPath></defs><circle cx="32" cy="32" r="25.2" fill="#ffffff" stroke="#8a8a8a" stroke-width="1.2"/><g class="hm-rol"><g transform="translate(64 0) scale(-1 1)"><g clip-path="url(#hmG0)"><rect width="64" height="64" fill="#e8101a"/><circle cx="44.100" cy="43.000" r="31.166" fill="#ffffff"/><circle cx="44.100" cy="43.000" r="23.760" fill="#1e90ff"/></g><g clip-path="url(#hmG1)"><rect width="64" height="64" fill="#1e90ff"/><circle cx="16.424" cy="36.979" r="31.166" fill="#ffffff"/><circle cx="16.424" cy="36.979" r="23.760" fill="#ffd100"/></g><g clip-path="url(#hmG2)"><rect width="64" height="64" fill="#ffd100"/><circle cx="35.476" cy="16.021" r="31.166" fill="#ffffff"/><circle cx="35.476" cy="16.021" r="23.760" fill="#e8101a"/></g></g><circle cx="32" cy="32" r="22.0" fill="none" stroke="#9a9a9a" stroke-width="0.8"/></g></svg><i></i></div>';
// ---- Mijn trainingen en Mijn team (ook gebruikt door mijn.js) ----
// Bewaarde trainingen van Mini's (vvw.trainingen) en Jeugd & Senioren (vvw.senioren.bewaard) samen, nieuwste eerst.
// Nieuwe trainingen hebben een tijd (t); oudere zonder tijd komen daarna, in de volgorde van hun eigen lijst.
const KORTMND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
function mijnLijst(){
 const M=get('vvw.trainingen',[]),J=get('vvw.senioren.bewaard',[]),L=[];
 (Array.isArray(M)?M:[]).forEach((x,i)=>{if(!x||!x.code)return;const m=/^t([1-5])-/.exec(x.code);L.push({s:'m',i,name:x.name||'Training',t:+x.t||0,soort:'Mini’s'+(m?' level '+m[1]:'')+(x.tteam?' · gedeeld met '+x.tteam:'')});});
 (Array.isArray(J)?J:[]).forEach((x,i)=>{if(!x)return;const n=Array.isArray(x.items)?x.items.filter(y=>y&&y.id).length:0;L.push({s:'s',i,name:x.name||'Training',t:+x.t||0,soort:'Jeugd & Senioren'+(n?', '+n+(n===1?' oefening':' oefeningen'):'')+(x.tteam?' · gedeeld met '+x.tteam:'')});});
 const met=L.filter(x=>x.t).sort((a,b)=>b.t-a.t),zonder=L.filter(x=>!x.t);
 // zonder tijd: om en om uit beide lijsten (beide staan al met de nieuwste bovenaan)
 const zm=zonder.filter(x=>x.s==='m'),zs=zonder.filter(x=>x.s==='s'),z=[];for(let k=0;k<Math.max(zm.length,zs.length);k++){if(zm[k])z.push(zm[k]);if(zs[k])z.push(zs[k]);}
 return met.concat(z);
}
const mijnDatum=t=>{if(!t)return '';const d=new Date(t);return d.getDate()+' '+KORTMND[d.getMonth()];};
const mijnTeams=()=>{const a=get('vvw.mijnteam',[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.team==='string'&&x.team):[];};
// geeft een Promise: sinds 1.56 laden Mini's en Jeugd & Senioren pas als ze nodig zijn (VVW.naView in index.html)
function openTraining(s,i){
 if(!window.__appKlaar||typeof setView!=='function'){window.__wilTr=[s,i];try{toast('Even laden...');}catch(e){}setView(s==='m'?'gen':'sen');return Promise.resolve();}
 const laad=()=>{if(s==='m'){if(typeof loadSaved==='function')loadSaved(i);}else if(window.senLoad)window.senLoad(i);window.scrollTo(0,0);};
 if(window.VVW&&VVW.naView)return VVW.naView(s==='m'?'gen':'sen',laad,{tr:[s,i]}).catch(()=>{});
 setView(s==='m'?'gen':'sen');laad();return Promise.resolve();
}
window.vvwOpenTraining=openTraining;
window.vvwMijnLijst=mijnLijst;
// Top 3 van de club bij Net-duik (Home en tabblad Spel): alleen voor ingelogde gebruikers, voornaam + team (spelclub/<uid>).
// Dicht: alleen de beste drie. Alle scores tonen klapt de hele lijst open; die wordt pas dan opgehaald (zuinig met Firebase).
const TOPN=3,TOPALLES=300;
const ct={l:null,alles:false,open:false,bezig:false,t:0,ik:''}; // alles: l is de volledige lijst
async function ctLaad(alles,nu){
 const f=window.vvwFire;if(!f||!f.user||!f.lijst||ct.bezig)return false;
 if(!nu&&Date.now()-ct.t<(alles?300000:60000)&&(!alles||ct.alles))return true;
 ct.bezig=true;ct.t=Date.now();let ok=false;
 try{
  const u=await f.user(),had=!!(ct.l&&ct.l.length);
  if(!u||!u.bevestigd){ct.l=null;ct.alles=ct.open=false;}
  else{
   const j=await f.lijst('spelclub',alles?TOPALLES:TOPN+1,'score desc');ct.ik=u.uid;ct.alles=alles; // eentje extra: dan weten we of er meer is
   ct.l=((j&&j.documents)||[]).map(x=>{const q=x.fields||{};return {id:x.name.split('/').pop(),n:(q.naam||{}).stringValue||'',t:(q.tnaam||{}).stringValue||'',r:(q.rol||{}).stringValue||'',s:+((q.score||{}).integerValue||0)};}).filter(x=>x.n&&x.s>0);
   ok=true;
  }
  if(had!==!!(ct.l&&ct.l.length))teken(); // het blok op Home verschijnt of verdwijnt
 }catch(e){}
 ct.bezig=false;ctTeken();return ok;
}
function ctHtml(){
 if(!ct.l)return '<p class="note">Laden&hellip;</p>';
 if(!ct.l.length)return '<p class="note">Nog geen scores. Wie haalt de eerste?</p>';
 const L=ct.open?ct.l:ct.l.slice(0,TOPN);
 return '<ol class="ct-l">'+L.map((x,i)=>{const ik=x.id===ct.ik;return '<li'+(ik?' class="ik"':'')+'><span class="ct-p">'+(['&#129351;','&#129352;','&#129353;'][i]||i+1)+'</span><b>'+esc(x.n)+(ik?' (jij)':'')+'</b><small>'+esc(x.t)+(x.r?' &middot; '+esc(x.r):'')+'</small><i>'+x.s+'</i></li>';}).join('')+'</ol>'
  +(ct.l.length>TOPN?'<button type="button" class="hm-meer" data-ct aria-expanded="'+ct.open+'">'+(ct.open?'Alleen de top 3 tonen':'Alle scores tonen')+'</button>':'');
}
const ctKop=()=>ct.open?'Alle scores van de club':'Top 3 van de club';
function ctTeken(){document.querySelectorAll('[data-ctkop]').forEach(e=>{e.textContent=ctKop();});document.querySelectorAll('.ct').forEach(e=>{const h=ctHtml();if(e.__h===h)return;const foc=e.contains(document.activeElement);e.innerHTML=h;e.__h=h;if(foc){const b=e.querySelector('[data-ct]');if(b)b.focus({preventScroll:true});}});}
document.addEventListener('click',async e=>{
 const b=e.target.closest&&e.target.closest('.ct [data-ct]');if(!b)return; // alleen de ranglijst: het clubscherm (clubtv.js) heeft ook knoppen met data-ct
 const vak=b.closest('.ct');
 if(ct.open){ // dicht: bij een lange lijst terug naar het begin van het blok
  ct.open=false;ctTeken();
  if(vak.getBoundingClientRect().top<90)vak.scrollIntoView({block:'center'});
  return;
 }
 b.disabled=true;b.textContent='Laden\u2026';
 while(ct.bezig)await new Promise(r=>setTimeout(r,100)); // er wordt net ververst
 if(await ctLaad(true)){ct.open=true;ctTeken();}
 else{document.querySelectorAll('.ct').forEach(x=>{x.__h='';});ctTeken();try{toast('De scores konden niet geladen worden. Probeer het zo nog eens.');}catch(x){}}
});
// ook voor het tabblad Spel (spel.js); nieuw() na een eigen betere score
window.vvwClubTop={html:()=>{ctLaad(ct.open);return '<h3 data-ctkop>'+ctKop()+'</h3><div class="ct">'+ctHtml()+'</div>';},nieuw:()=>ctLaad(ct.open,true)};
function topBlok(){
 ctLaad(ct.open);
 const toto=B('toto','Club-Toto',window.vvwToto?vvwToto.homeKaart():''); // Club-Toto (1.59, club.js): blok met link naar de Toto
 if(!ct.l||!ct.l.length)return toto;
 return toto+B('top3','Top 3 van de club','<section class="card hm-top noprint"><div class="hm-top-k"><h4 data-ctkop>'+ctKop()+'</h4></div><div class="ct">'+ctHtml()+'</div></section>');
}
function mijnBlok(llOk){
 const L=mijnLijst(),T=mijnTeams(),nE=(()=>{const a=get('vvw.eigen',[]);return Array.isArray(a)?a.filter(x=>x&&x.id).length:0;})();
 const SP=(()=>{try{return localStorage.getItem('vvw.spelerteam')||'';}catch(e){return '';}})(); // spelersversie van Mijn team (mijn.js)
 if(!L.length&&!T.length&&!llOk&&!nE&&!SP)return '';
 let h='<section class="card hm-mijn noprint"><div class="hm-mijn-k"><h3>Mijn</h3><button type="button" class="hm-mijn-al" data-v="mijn">Mijn team &#8250;</button></div>';
 if(T.length)h+='<div class="hm-mijn-t">'+T.map((t,k)=>'<button type="button" data-mt="'+k+'"><span class="hm-mijn-ic" aria-hidden="true">&#9733;</span><span><b>Mijn team</b><small>'+esc(t.team)+'</small></span><i aria-hidden="true">&#8250;</i></button>').join('')+'</div>';
 else if(!llOk&&SP)h+='<div class="hm-mijn-t"><button type="button" data-v="mijn"><span class="hm-mijn-ic" aria-hidden="true">&#9733;</span><span><b>Mijn team</b><small>'+esc(SP)+'</small></span><i aria-hidden="true">&#8250;</i></button></div>';
 else if(llOk)h+='<div class="hm-mijn-t"><button type="button" data-v="mijn"><span class="hm-mijn-ic" aria-hidden="true">+</span><span><b>Mijn team</b><small>Koppel je team: spelers, kaarten en Leerlijn bij elkaar</small></span><i aria-hidden="true">&#8250;</i></button></div>';
 if(window.VVW&&VVW.speler&&VVW.speler())return h+'</section>'; // alleen speler: geen trainingen en oefeningen
 h+='<div class="hm-mijn-k"><h4>Mijn trainingen'+(L.length>3?' <span>('+L.length+')</span>':'')+'</h4>'+(L.length?'<button type="button" class="hm-mijn-al" data-v="mijntr">Alle trainingen &#8250;</button>':'')+'</div>';
 h+=L.length?'<ul class="hm-mijn-l">'+L.slice(0,3).map(x=>'<li><button type="button" data-tr="'+x.s+x.i+'"><b>'+esc(x.name)+'</b><small>'+esc(x.soort)+(x.t?' · '+mijnDatum(x.t):'')+'</small></button></li>').join('')+'</ul>'
  :'<p class="hm-leeg">Nog geen bewaarde trainingen. Maak een training bij Mini’s of Jeugd &amp; Senioren en kies Bewaar; dan staat hij hier.</p>';
 h+='<div class="hm-mijn-k"><h4>Mijn oefeningen'+(nE?' <span>('+nE+')</span>':'')+'</h4><button type="button" class="hm-mijn-al" data-v="mijnoef">'+(nE?'Alle oefeningen':'Oefening maken')+' &#8250;</button></div>';
 return h+'</section>';
}

// ---- "next level" (december 2026): groot beeld van de zaal met begroeting, en de eerstvolgende wedstrijd uitgelicht ----
function groet(){const u=+new Date().toLocaleString('nl-NL',{...TZ,hour:'numeric',hour12:false});return u<6?'Goedenacht':u<12?'Goedemorgen':u<18?'Goedemiddag':'Goedenavond';}
// (1.92) trainers: meteen een training maken, zoals de tekst in de banner belooft. Mini-team = Mini's, anders Jeugd & Senioren;
// zonder team de laatst gekozen soort (nl.js trainenNaar)
function maakBlok(){
 if(window.VVW&&VVW.speler&&VVW.speler())return '';
 return '<div class="hm-maak noprint"><button type="button" class="hm-maak-1" data-maak="1">Training maken</button><button type="button" data-maak="0">Mijn trainingen</button></div>';
}
function maakTik(b){
 if(b.dataset.maak!=='1'){setView('mijntr');window.scrollTo(0,0);return;}
 let T=[];try{T=JSON.parse(localStorage.getItem('vvw.teams.toegewezen')||'[]');}catch(e){}
 const t=Array.isArray(T)&&T.length===1?String(T[0]):'',k=t?(/^(L|N|CMV)\s?\d/i.test(t)?'gen':'sen'):'';
 if(window.vvwNav)vvwNav.trainen(k||undefined);else setView(k||'sen');
}
function heldBlok(naam){
 const v=(naam||'').trim().split(/\s+/)[0];
 // (1.16) banner met drie echte clubfoto's (ongewijzigd, alleen bijgesneden en verkleind) achter schuine stroken
 const f=(k,src,alt,x)=>'<figure class="nl-f nl-f'+k+'">'+(k===2?'<picture><source media="(min-width:1000px)" srcset="img/club-smash-pc.webp">':'')+'<img src="img/'+src+'" alt="'+alt+'" decoding="async"'+(k===2?' fetchpriority="high"':' loading="eager"')+'>'+(k===2?'</picture>':'')+'</figure>';
 const K=window.vvwKerst; // kerstjasje (kerst.js), leeg na de feestdagen
 return '<section class="nl-held nl-held2" aria-label="Welkom"><div class="nl-collage">'
  +f(1,'club-klaar.webp','Heren van Woudenberg klaar voor de pass')
  +f(2,'club-smash.webp','Aanvaller nummer 5 van Woudenberg slaat de bal')
  +f(3,'club-feest.webp','Speelsters van Woudenberg juichen na een gewonnen set')
  +'<i class="nl-st nl-st1"></i><i class="nl-st nl-st2"></i><i class="nl-st nl-st3"></i><i class="nl-st nl-st4"></i><i class="nl-st nl-st5"></i>'
  +'<i class="nl-stip nl-stip1"></i><i class="nl-stip nl-stip2"></i><i class="nl-vonk"></i>'
  +'</div>'+(K?K.held():'')
  +'<div class="nl-held-t"><img class="nl-logo" alt="" aria-hidden="true" width="360" height="248">'+(K?K.muts():'')+'<div><span class="nl-datum">'+esc(dag(new Date()))+(K?K.wens():'')+'</span>'
  +'<h2 class="nl-groet">'+(v?esc(groet())+',<br><span>'+esc(v)+'</span>':'Welkom bij<br><span>Woudenberg</span>')+'</h2>'
  +'<p class="nl-held-p">'+esc(kortTekst())+'</p>'+trLog()+'</div></div></section>';
}
const letters=s=>{const w=String(s).replace(/\s+[A-Z]{1,3}\s*\d+(\s+\d+)?$/,'').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/).filter(Boolean);return (w.length>1?w[0][0]+w[1][0]:(w[0]||'?').slice(0,2)).toUpperCase();};
function spotBlok(team){
 if(!D)return '';
 const fav=get(FAVK,[]).filter(t=>typeof t==='string');
 const kand=team?[team]:fav.length?fav:null;
 const nu=Date.now()-2*3600e3;
 const v=D.p.filter(w=>w.t>=nu&&(kand?kand.includes(w.team):(!extraTeam(w.team)&&!mini(w.team)))).sort((a,b)=>a.t-b.t)[0];
 if(!v)return '';
 const ons=isW(v.a)?v.a:v.b,opp=isW(v.a)?v.b:v.a,tm=v.team,d=new Date(v.t),thuis=isThuis(v),p=plek(tm,opp),pw=plek(tm,ons);
 const ymd=x=>x.toLocaleDateString('en-CA',TZ),vd=ymd(new Date()),dd=ymd(d),n=Math.round((Date.parse(dd)-Date.parse(vd))/864e5);
 const lv=LIVE[liveKey(v)],lst=lv?(isW(v.a)?lv.stand:lv.stand.slice().reverse()):null; // stand is thuis–uit; links staat altijd Woudenberg
 const tel=lv?'<b class="nl-tel nl-live">'+lst.join('–')+'</b><small>live</small>'
  :dd===vd?'<b class="nl-tel">'+esc(tijd(d))+'</b><small>vandaag</small>':(n===1?'<b class="nl-tel">1</b><small>dag</small>':n>1?'<b class="nl-tel">'+n+'</b><small>dagen</small>':'<b class="nl-tel">'+esc(tijd(d))+'</b><small>&nbsp;</small>');
 const kort=t=>esc(String(t).replace(/^.*woudenberg\s+/i,''));
 return '<section class="nl-spot" aria-label="'+(lv?'Wedstrijd nu live':'Volgende wedstrijd')+'"><div class="nl-spot-k"><span class="nl-pil">'+(lv?'<i class="hm-puls" style="width:8px;height:8px;margin-right:6px"></i>Nu live':'Volgende wedstrijd')+'</span><span class="nl-wanneer">'+esc(dag(d))+' · '+esc(tijd(d))+' · '+(thuis?'thuis':'uit')+'</span></div>'
  +'<div class="nl-vs"><div><span class="nl-wapen nl-wij">'+kort(tm)+'</span><b>Woudenberg</b><span class="nl-sub">'+(pw?pw[0]+'e van '+pw[1]:esc(tm))+'</span></div>'
  +'<div class="nl-mid">'+tel+'</div>'
  +'<div><span class="nl-wapen">'+esc(letters(opp))+'</span><b>'+esc(opp)+'</b><span class="nl-sub">'+(p?p[0]+'e van '+p[1]:'&nbsp;')+'</span></div></div>'
  +'<div class="nl-spot-b"><button type="button" class="nl-k1" data-spot="'+esc(liveKey(v))+'">Wedstrijd bekijken</button>'
  +'<button type="button" class="nl-k2" data-spst="'+esc(liveKey(v))+'" title="Deel Matchday-poster">Poster</button>'
  +(v.adres?'<a class="nl-k2" href="https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(v.adres)+'" target="_blank" rel="noopener">Route</a>':'')+'</div></section>';
}
function teken(){
 const naam=(()=>{try{return localStorage.getItem('vvw.account.naam')||'';}catch(e){return '';}})();
 const el=$('v_home');if(!el)return;
 // favoriete teams (ster naast de keuzelijst): snel kiezen met een knop; zonder keuze opent de app op de eerste favoriet
 const fav=get(FAVK,[]).filter(t=>typeof t==='string').slice(0,10);if(fav.length&&localStorage.getItem(TEAMK)===null)put(TEAMK,fav[0]);
 const team=get(TEAMK,''),f=l=>team?l.filter(w=>w.team===team):l.filter(w=>!extraTeam(w.team)),ts=teams();
 const o=t=>'<option'+(t===team?' selected':'')+'>'+esc(t)+'</option>',ex=ts.filter(extraTeam);
 const opt='<option value="">Alle teams</option>'+ts.filter(t=>!extraTeam(t)).map(o).join('')+(ex.length?'<optgroup label="Andere clubs">'+ex.map(o).join('')+'</optgroup>':'');
 // Leerlijn alleen voor officiële trainers en de beheerder (rol uit account.js)
 let llOk=false;try{llOk=!!localStorage.getItem('vvw.rol');}catch(e){}
 const hb=heldBlok(naam),oudH=el.querySelector(':scope>.nl-top>.nl-held');
 const html='<div class="nl-top">'+hb+spotBlok(team)+maakBlok()+'</div><div id="hm_acties" class="noprint"></div><div id="hm_meld" class="noprint"></div>'+(window.VVW&&VVW.indeling?VVW.indeling.knop('home'):'')+'<section class="card hm-uitn noprint" id="hm_uitn" style="display:none"></section>'+clubBlok()+tellerBlok()+topBlok()+B('welkom','Welkom en snelknoppen','<section class="hm-welkom">'+BAL+'<h2>'+esc(WELKOM_TITEL)+(naam?', <span class="hm-naam">'+esc(naam)+'</span>':'')+'!</h2><p class="hm-lang">'+esc(WELKOM_TEKST)+'</p><p class="hm-kort">'+esc(kortTekst())+'</p>'
  +'<div class="hm-snel"><button type="button" data-v="gen">Training mini’s</button><button type="button" data-v="sen">Training jeugd &amp; senioren</button>'+(window.VVW&&VVW.speler&&VVW.speler()?'<button type="button" data-v="mijn">Mijn team</button>':'<button type="button" data-v="mijntr">Mijn trainingen</button><button type="button" data-v="mijnoef">Mijn oefeningen</button>')
  +'<button type="button" data-v="rot">5-1 rotaties</button><button type="button" data-v="def">Verdediging</button><button type="button" data-v="aanval">Aanval</button>'+(llOk?'<button type="button" data-v="leerlijn">Leerlijn</button>':'')+'</div>'+(llOk?'<button type="button" class="hm-llk" data-v="leerlijn">Leerlijn per niveau &#8250;</button>':'')+'</section>')
  +B('wedstrijden','Team, programma en uitslagen','<div class="hm-kop"><label for="hm_team">Team</label><select id="hm_team" aria-label="Team">'+opt+'</select><button type="button" id="hm_ver" class="hm-ver" aria-label="Vernieuwen" title="Vernieuwen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/></svg><span>Vernieuwen</span></button>'
  +(team?'<button type="button" id="hm_fav" class="hm-ver hm-favknop'+(fav.includes(team)?' aan':'')+'" aria-pressed="'+fav.includes(team)+'" title="'+(fav.includes(team)?'Geen favoriet meer':'Markeer als favoriet')+'" aria-label="'+(fav.includes(team)?'Geen favoriet meer':'Markeer als favoriet')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg><span>Favoriet</span></button>':'')+'</div>'
  +(fav.length?'<div class="hm-favs" aria-label="Favoriete teams">'+fav.map(t=>'<button type="button" data-fav="'+esc(t)+'" aria-pressed="'+(t===team)+'">&#9733; '+esc(t)+'</button>').join('')+'<button type="button" data-fav="" aria-pressed="'+(!team)+'">Alle teams</button>'+'</div>':'')
  +weekStat(team)
  +(D?liveBlok(f(D.p)):'')
  +'<div class="hm-seg" role="tablist"><button type="button" role="tab" data-t="p" aria-selected="'+(tab==='p')+'">Programma</button><button type="button" role="tab" data-t="u" aria-selected="'+(tab==='u')+'">Uitslagen</button></div>'
  +'<div class="hm-cols" data-tab="'+tab+'"><section class="card hm-lijst hm-p"><h3>Programma</h3>'+(D?programma(f(D.p)):'<p class="hm-leeg">Wedstrijden laden…</p>')+'</section>'
  +'<section class="card hm-lijst hm-u"><h3>Uitslagen</h3>'+(D?uitslagen(f(D.u)):'<p class="hm-leeg">Uitslagen laden…</p>')+'</section></div>')
  +B('stand','Stand',stand(team))
  +'<section class="card hm-acc noprint" id="hm_acc" style="display:none"></section>'
  +(fout?'<p class="note hm-bron">'+esc(fout)+'.</p>':'');
 // De grote zaal bovenaan blijft staan als hij niet verandert: opnieuw tekenen (elke keer dat de wedstrijden of
 // live standen binnenkomen) zou de animatie van de zaal opnieuw laten beginnen en dat haperde bij het laden.
 // schermpositie vasthouden: alles onder de zaal wordt hieronder vervangen; zonder dit sprong de pagina op de telefoon
 // na een tik (of na het automatisch verversen) een stuk omhoog (de browser raakte zijn houvast kwijt)
 const zichtbaar=el.offsetParent!==null,y0=window.scrollY;
 if(oudH&&oudH.dataset.k===hb){
  const t=document.createElement('div');t.innerHTML=html;
  const top=el.querySelector(':scope>.nl-top'),nTop=t.querySelector(':scope>.nl-top');
  [...top.children].forEach(c=>{if(c!==oudH)c.remove();});[...nTop.children].forEach(c=>{if(!c.classList.contains('nl-held'))top.appendChild(c);});
  [...el.children].forEach(c=>{if(c!==top)c.remove();});nTop.remove();el.append(...t.childNodes);
 }else{el.innerHTML=html;const h=el.querySelector('.nl-held');if(h)h.dataset.k=hb;}
 try{if(window.VVW&&VVW.indeling)VVW.indeling.toepas(el);}catch(e){}
 {const lg=el.querySelector('.nl-logo:not([src])'),bl=document.querySelector('header .logo');if(lg&&bl)lg.src=bl.src;}
 if(window.vvwKerst&&vvwKerst.leg)vvwKerst.leg(); // liggende sneeuw op de nieuwe kaart (kerst.js)
 if(zichtbaar&&Math.abs(window.scrollY-y0)>1)window.scrollTo(0,y0);
 el.querySelectorAll('.hm-mijn [data-tr]').forEach(b=>b.onclick=()=>openTraining(b.dataset.tr[0],+b.dataset.tr.slice(1)));
 el.querySelectorAll('.hm-mijn [data-mt]').forEach(b=>b.onclick=()=>{window.__mijnTeam=+b.dataset.mt;setView('mijn');window.scrollTo(0,0);});
 el.querySelectorAll('.hm-mijn [data-v]').forEach(b=>b.onclick=()=>{setView(b.dataset.v||'mijn');window.scrollTo(0,0);});
 el.querySelectorAll('.hm-snel button,.hm-llk').forEach(b=>b.onclick=()=>{setView(b.dataset.v);window.scrollTo(0,0);});
 $('hm_team').onchange=e=>{put(TEAMK,e.target.value);meerP=meerU=false;teken();};
 el.querySelectorAll('[data-maak]').forEach(b=>b.onclick=()=>maakTik(b));
 $('hm_ver').onclick=ververs;
 if(window.vvwAcc)vvwAcc.ui();
 if($('hm_fav'))$('hm_fav').onclick=()=>{const L=get(FAVK,[]),i=L.indexOf(team);if(i<0)L.push(team);else L.splice(i,1);put(FAVK,L.slice(0,10));
  try{toast(i<0?team+' staat nu bij je favorieten':team+' is geen favoriet meer');}catch(e){}if(window.vvwAcc)vvwAcc.bewaard();teken();};
 el.querySelectorAll('.hm-favs button').forEach(b=>b.onclick=()=>{put(TEAMK,b.dataset.fav);meerP=meerU=false;teken();});
 el.querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>{window.vvwHistTeam=b.dataset.hist||null;if(typeof setView==='function')setView('historie');scrollTo(0,0);});
 el.querySelectorAll('.hm-meerstat').forEach(b=>b.onclick=()=>{meerStat=!meerStat;teken();});
 el.querySelectorAll('.hm-stab button').forEach(b=>b.onclick=()=>{statTab=b.dataset.s;teken();});
 el.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{const w=D&&D.p.find(x=>liveKey(x)===b.dataset.spot);if(w&&window.VVW_WED)window.VVW_WED.open(w);else if(w)window.open(w.url,'_blank','noopener');});
 el.querySelectorAll('[data-spst]').forEach(b=>b.onclick=()=>{const w=D&&D.p.find(x=>liveKey(x)===b.dataset.spst);if(!w)return;if(!window.vvwPoster){try{toast('Even laden...');}catch(e){}return;}
  const pa=plek(w.team,w.a),pb=plek(w.team,w.b);vvwPoster.wedstrijd(w,{plekA:pa?'#'+pa[0]+' van '+pa[1]:'',plekB:pb?'#'+pb[0]+' van '+pb[1]:''});});
 el.querySelectorAll('[data-upst]').forEach(b=>b.onclick=()=>{const w=D&&D.u.find(x=>liveKey(x)===b.dataset.upst);if(!w)return;if(!window.vvwPoster){try{toast('Even laden...');}catch(e){}return;}
  const pa=plek(w.team,w.a),pb=plek(w.team,w.b);vvwPoster.wedstrijd(w,{soort:'uitslag',plekA:pa?'#'+pa[0]+' van '+pa[1]:'',plekB:pb?'#'+pb[0]+' van '+pb[1]:''});});
 koppelVerloop(el);
 el.querySelectorAll('.hm-seg button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;teken();});
 el.querySelectorAll('.hm-meer').forEach(b=>b.onclick=()=>{if(b.dataset.m==='p')meerP=!meerP;else meerU=!meerU;teken();});
 // (1.59) Vandaag in De Camp, Kraker en Stunt: tik opent de wedstrijdpagina (programma of uitslag)
 el.querySelectorAll('[data-cw]').forEach(b=>b.onclick=()=>{const k=b.dataset.cw,w=D&&(D.u.find(x=>liveKey(x)===k)||D.p.find(x=>liveKey(x)===k));if(!w)return;
  const p=D.p.find(x=>liveKey(x)===k),v=p&&w!==p?{...p,...w}:w;
  if(window.VVW_WED)window.VVW_WED.open(v);else if(v.url)window.open(v.url,'_blank','noopener');});
 // tik op een wedstrijd uit het programma: de wedstrijdpagina (wedstrijd.js) openen; is die er (nog) niet, dan de Nevobo-site
 el.querySelectorAll('.hm-w[data-wk]').forEach(a=>a.onclick=e=>{const w=D&&D.p.find(x=>liveKey(x)===a.dataset.wk);
  if(w&&window.VVW_WED){e.preventDefault();window.VVW_WED.open(w);}});
 if(window.VVW_WED)window.VVW_WED.ververs();
 vulActies();
}
// Wacht op jou (1.60): wat voor de beheerder (suggestie.js) of de trainer (teambeheer.js) openstaat, bovenaan Home.
// De lijsten komen uit window.vvwActies (zelf gezet door die bestanden, alleen voor wie ze mag zien).
function vulActies(){
 if(window.vvwAlles)vvwAlles.home(); // meldingen aanzetten of een uitnodiging plakken (alles.js)
 const el=$('hm_acties');if(!el)return;
 const A=window.vvwActies||{},L=[].concat((A.beheer||[]).map(x=>({...x,w:'b'})),(A.beheer||[]).some(x=>x.ga==='spelers')?[]:(A.trainer||[]).map(x=>({...x,w:'t'})));
 if(!L.length){el.innerHTML='';return;}
 el.innerHTML='<section class="card hm-act" aria-label="Wacht op jou"><div class="hm-act-k"><h3>&#128276; Wacht op jou <span>'+L.reduce((n,x)=>n+(x.n||1),0)+'</span></h3></div><ul>'
  +L.map((x,i)=>'<li><button type="button" data-ac="'+i+'"><span><b>'+esc(x.t)+'</b><small>'+esc(x.s||'')+'</small></span><i aria-hidden="true">&#8250;</i></button></li>').join('')+'</ul></section>';
 el.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.ac];
  try{if(x.w==='b'&&window.vvwBeheer)vvwBeheer(x.ga,x.sf);else if(x.w==='t'&&window.vvwTeamBeheer)vvwTeamBeheer(x.ga);}catch(e){}});
}
window.addEventListener('vvwacties',()=>{try{vulActies();}catch(e){}});
let bezig=false;
async function ververs(){
 if(bezig)return;bezig=true;fout='';const b=$('hm_ver');if(b){b.disabled=true;b.classList.add('laadt');}
 laadStand().then(x=>{S=x;if(!bezig)teken();}).catch(()=>{});
 try{D=await laad();}
 catch(e){fout=D?'Geen verbinding, dit is de stand van '+new Date(D.bij).toLocaleString('nl-NL',{...TZ,weekday:'short',hour:'2-digit',minute:'2-digit'}):'De wedstrijden konden niet worden geladen. Probeer het later opnieuw';}
 finally{bezig=false;teken();}
}

// voor de wedstrijdpagina (wedstrijd.js)
window.HM={teams,extraTeam,volgBlok,stand,kiesTeam:t=>{put(TEAMK,t);meerP=meerU=false;teken();},mijnDatum,get D(){return D;},get S(){return S;},get LIVE(){return LIVE;},API,CLUB,EXTRA,allePaginas,teamPad,isW,isWb,isX,teamVan,naam,esc,dag,tijd,dagKey,isThuis,isBeker,bekerTag,liveKey,plek,sleutel,verloopBlok,bolL,mini,seizoen,uitslagVerloop,koppelVerloop,VERLOOP_SINDS,ververs,STATUS,
 club:{inCamp,campVeld,campLijst,kraker,weekStunts,seizoenTeller,weekendDagen,vorigeWeek,veldVan,wdag}};
D=get(LSK,null);S=get(STK,null);teken();ververs().then(checkLive);
setInterval(checkLive,10000);
// uitslagen elke 5 minuten opnieuw ophalen zolang de homepagina open staat; de statistieken worden daarna vanzelf opnieuw berekend
let stilBezig=false;
async function stil(){
 const el=$('v_home');if(stilBezig||bezig||document.hidden||!el||!el.offsetParent||!D||Date.now()-D.bij<5*60e3-5000)return;
 stilBezig=true;try{D=await laad();fout='';teken();}catch(e){}finally{stilBezig=false;}
}
setInterval(stil,60000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){verborgen=Date.now();return;}if(verborgen&&Date.now()-verborgen>120e3)verborgenSinds=Date.now();checkLive();stil();});
// zonder gedeelde training in de link start de app op de homepagina
if(!location.hash.slice(1)&&typeof setView==='function')setView('home');
window.vvwHomeTeken=()=>{try{teken();}catch(e){}};
})();
