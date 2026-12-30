// rooster.js – Mijn per rol (versie 1.54, december 2026): kaarten voor trainer, speler en ouder bovenaan Mijn.
// mijn.js tekent de pagina en roept hier trainerHtml / spelerHtml / ouderHtml aan (en koppel voor de knoppen).
// Online gegevens (tools/firestore.rules, zie ook spelers.js):
//   spelersinfo/<team>  tt   = trainingstijden [{d:dag 0-6 (0 = zondag), u:'19:00', m:duur in minuten, z:zaal, v:veld}]
//                       prik = prikbord [{i:id, x:tekst, d:door, t:ms, p:1 = vastgepind, m:1 = pushmelding,
//                              v:ev = deze training gaat niet door, r:reden (VERVALT), g:aantal gemailde ouders}]
//   teamdata/<team>     log  = getrainde thema's [{d:'jjjj-mm-dd', n:naam training, th:{thema:minuten}, door}]
//   aanwezig/<team>_<ev>_<uid>  {team, ev (t|w + jjjjmmddhhmm), uid, naam, st ja|nee, reden, door, tijd}
//   focus/<team>_<uid>  {team, uid, naam, x (focuspunt), door, tijd}: alleen de trainers en die speler zelf
//   teamhulp            ruil = beurt aangeboden (spelers.js hulpRuil / hulpOver)
// Zolang de nieuwe regels niet in de Firebase-console staan, geeft Firestore 403: dan verbergen de kaarten zich of
// staat er "nog niet beschikbaar"; trainingstijden en getrainde thema's blijven dan op dit apparaat.
// Voor de zaalweergave (zaal.js): window.vvwRooster.eerstvolgende() en window.vvwTrainingGegeven({team,datum,themas,naam}).
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const TZ={timeZone:'Europe/Amsterdam'};
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const SV=()=>window.vvwSpelers||null,F=()=>window.vvwFire||null,TM=()=>window.vvwTeam||null,HM=()=>window.HM||null;
const st=v=>({stringValue:String(v==null?'':v)}),nuTs=()=>({timestampValue:new Date().toISOString()});
const fv=f=>f?(f.stringValue!=null?f.stringValue:f.timestampValue!=null?f.timestampValue:f.integerValue!=null?f.integerValue:''):'';
const ververs=()=>{try{if(window.mijnVerversen)mijnVerversen();}catch(e){}};
const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
const naamIk=()=>{try{return (localStorage.getItem('vvw.account.naam')||'').trim();}catch(e){return '';}};
const voornaam=()=>naamIk().split(/\s+/)[0]||'';
const DAGEN=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
const hoofd=s=>s?s[0].toUpperCase()+s.slice(1):s;
const ymd=d=>new Date(d).toLocaleDateString('sv-SE',TZ);
const hhmm=d=>new Date(d).toLocaleTimeString('nl-NL',Object.assign({hour:'2-digit',minute:'2-digit'},TZ));
const evKey=(soort,d)=>soort+new Intl.DateTimeFormat('sv-SE',Object.assign({year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false},TZ)).format(new Date(d)).replace(/\D/g,'').slice(0,12);
const dagTekst=d=>{const x=new Date(d),v=ymd(Date.now()),m=ymd(Date.now()+864e5),k=ymd(x);
 return k===v?'Vandaag':k===m?'Morgen':hoofd(x.toLocaleDateString('nl-NL',Object.assign({weekday:'long',day:'numeric',month:'short'},TZ)));};
const seizoenStart=()=>{const d=new Date(),j=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return j+'-08-01';};
const fout403=e=>e&&e.status===403;
// gedeelde teams van deze trainer (vvw.mijnteam met gid, team.js) en de beheerder
const isBeheerder=()=>{try{return localStorage.getItem('vvw.rol')==='beheerder';}catch(e){return false;}};
const trainerTeams=()=>{const a=get('vvw.mijnteam',[]);return Array.isArray(a)?a.filter(x=>x&&x.team&&(x.gid||isBeheerder())):[];};
const online=t=>!!(t&&(t.gid||isBeheerder()));

// ---------- trainingstijden (spelersinfo tt; ook op dit apparaat, vvw.rooster.tt) ----------
const TTK='vvw.rooster.tt';
// melding aan spelers om de opkomst in te vullen: aantal minuten voor de training (0 = uit); de GitHub-taak tools/push-opkomst.mjs verstuurt hem
const OPKMIN=60,OPKMAX=4320; // opkomstmelding: tussen 1 uur en 3 dagen van tevoren (minuten)
const opkOk=o=>(+o>=OPKMIN&&+o<=OPKMAX)?Math.round(+o):0;
const opkTekst=o=>o%1440===0?(o/1440)+(o===1440?' dag':' dagen'):o%60===0?(o/60)+' uur':o+' min';
const ttSchoon=a=>(Array.isArray(a)?a:[]).filter(x=>x&&x.d>=0&&x.d<=6&&/^\d\d:\d\d$/.test(x.u||'')).slice(0,10).map(x=>({d:+x.d,u:x.u,m:Math.max(15,Math.min(240,+x.m||90)),z:String(x.z||'').slice(0,60),v:String(x.v||'').slice(0,30),o:opkOk(x.o)}));
function tijden(team){
 const id=teamId(team),L=get(TTK,{})[id],i=SV()?SV().info(team):null;
 if(L&&L.hier)return ttSchoon(L.l);
 if(i&&i.er&&Array.isArray(i.tt)&&(i.tt.length||!L))return ttSchoon(i.tt);
 return ttSchoon(L?L.l:[]);
}
async function zetTijden(team,l){
 l=ttSchoon(l);const id=teamId(team),A=get(TTK,{});A[id]={l,hier:true,t:Date.now()};put(TTK,A);ververs();
 const f=F(),S=SV();if(!f)return 'hier';
 try{const i=S&&S.info(team),er=!!(i&&i.er);
  await f.schrijf('spelersinfo',id,er?{tt:st(JSON.stringify(l))}:{naam:st(String(team).slice(0,40)),tt:st(JSON.stringify(l)),tijd:nuTs()},er?['tt']:['naam','tt','tijd']);
  A[id]={l,t:Date.now()};put(TTK,A);if(S)try{await S.leesInfo(team);}catch(e){}ververs();return 'online';}
 catch(e){return fout403(e)?'regels':'net';}
}
// komende trainingen (uit de tijden) en wedstrijden (Nevobo via home.js) van een team, oplopend
function komend(team,dagen){
 dagen=dagen||14;const uit=[],nu=Date.now(),T=tijden(team),V=vervallen(team);
 for(let i=0;i<=dagen;i++){const d=new Date(nu+i*864e5);
  T.forEach(x=>{if(d.getDay()!==x.d)return;const [h,m]=x.u.split(':').map(Number);const w=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m);
   if(w.getTime()+(x.m||90)*60e3<nu)return;uit.push({soort:'t',wanneer:w,team,zaal:x.z,veld:x.v,duur:x.m,ev:evKey('t',w),weg:V.find(p=>p.v===evKey('t',w))||null});});}
 const D=HM()&&HM().D;
 if(D&&Array.isArray(D.p))D.p.filter(w=>w.team===team&&w.t>=nu-2*3600e3&&w.t<nu+(dagen+1)*864e5).forEach(w=>uit.push({soort:'w',wanneer:new Date(w.t),team,zaal:[w.zaal,w.plaats].filter(Boolean).join(', '),veld:'',w,ev:evKey('w',w.t)}));
 return uit.sort((a,b)=>a.wanneer-b.wanneer);
}
// de laatste training die in de afgelopen 48 uur is afgelopen (teamgenoot.js: compliment geven)
function geweest(team){
 const nu=Date.now(),V=vervallen(team),uit=[];
 for(let i=0;i<=2;i++){const d=new Date(nu-i*864e5);tijden(team).forEach(x=>{if(d.getDay()!==x.d)return;const [h,m]=x.u.split(':').map(Number),w=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m),ev=evKey('t',w);
  if(w.getTime()+x.m*60e3<=nu&&w>nu-48*36e5&&!V.some(p=>p.v===ev))uit.push({ev,wanneer:w});});}
 return uit.sort((a,b)=>b.wanneer-a.wanneer)[0]||null;
}
const isThuis=w=>{const H=HM();try{return !!(H&&H.isThuis(w));}catch(e){return false;}};
const tegenstander=w=>{const H=HM();if(!w||!H)return '';const t=H.isW(w.a)?w.b:w.a;try{return H.isW(t)?t:String(t||'');}catch(e){return String(t||'');}};
const evTitel=e=>e.soort==='t'?'Training':(isThuis(e.w)?'Thuis':'Uit')+' tegen '+tegenstander(e.w);

// ---------- aanwezigheid (aanwezig) ----------
let aanwT={},aanwMijn=null,aanwBezig={};
function aanwTeam(team){
 const id=teamId(team),x=aanwT[id];
 if((!x||Date.now()-x.t>60e3)&&!aanwBezig[id]&&F()&&F().vraag){aanwBezig[id]=1;
  F().vraag('aanwezig','team',id,500).then(r=>{aanwT[id]={l:r.map(aDoc),t:Date.now()};}).catch(e=>{aanwT[id]={l:(x&&x.l)||[],t:Date.now(),fout:fout403(e)?'regels':'net'};}).finally(()=>{aanwBezig[id]=0;ververs();});}
 return x||null;
}
const aDoc=d=>{const f=(d&&d.fields)||{};return {id:d.name.split('/').pop(),team:fv(f.team),ev:fv(f.ev),uid:fv(f.uid),naam:fv(f.naam),st:fv(f.st),reden:fv(f.reden),door:fv(f.door),tijd:fv(f.tijd)};};
async function mijnUid(){try{const u=F()&&await F().user();return u?u.uid:'';}catch(e){return '';}}
function aanwIk(){
 if((!aanwMijn||Date.now()-aanwMijn.t>60e3)&&!aanwBezig._ik&&F()&&F().vraag){aanwBezig._ik=1;
  mijnUid().then(uid=>uid?F().vraag('aanwezig','uid',uid,500).then(r=>{aanwMijn={l:r.map(aDoc),t:Date.now(),uid};}):null)
   .catch(e=>{aanwMijn={l:(aanwMijn&&aanwMijn.l)||[],t:Date.now(),fout:fout403(e)?'regels':'net'};}).finally(()=>{aanwBezig._ik=0;ververs();});}
 return aanwMijn;
}
const slug=n=>'x-'+(String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').slice(0,40)||'speler');
async function zetAanw(team,ev,uid,naam,stat,reden){
 const f=F(),id=teamId(team);if(!f)throw new Error('geen verbinding');const doc=id+'_'+ev+'_'+uid;
 if(!stat){await f.wis('aanwezig',doc);}
 else await f.schrijf('aanwezig',doc,{team:st(id),ev:st(ev),uid:st(uid),naam:st(String(naam).slice(0,40)),st:st(stat),reden:st(stat==='nee'?reden||'':''),door:st(voornaam().slice(0,60)),tijd:nuTs()});
 const upd=L=>{if(!L)return;L.l=L.l.filter(a=>a.id!==doc);if(stat)L.l.push({id:doc,team:id,ev,uid,naam,st:stat,reden:stat==='nee'?reden||'':''});};
 upd(aanwT[id]);if(aanwMijn&&aanwMijn.uid===uid)upd(aanwMijn);ververs();
 if(window.vvwTeamgenoot)await vvwTeamgenoot.zet(id,ev,uid,naam,stat==='ja'); // voor teamgenoten: alleen wie komt, nooit wie niet komt of waarom
}
// spelers van het team voor de aanwezigheid: voornamen uit Mijn team plus spelers met akkoord in de app (met uid)
function spelersVan(t,namen){
 const m=new Map(),voeg=(n,uid)=>{n=String(n||'').trim();if(!n)return;const k=n.toLowerCase();const o=m.get(k);if(o){if(uid&&!o.uid)o.uid=uid;}else m.set(k,{naam:n,uid:uid||''});};
 (namen||[]).forEach(n=>voeg(n));(Array.isArray(t.spelers)?t.spelers:[]).forEach(n=>voeg(n));
 const L=SV()&&SV().lijst(t.team);if(L)L.l.filter(a=>a.status==='ok'&&a.rol!=='ouder').forEach(a=>voeg(a.naam,a.uid));
 return [...m.values()].sort((a,b)=>a.naam.localeCompare(b.naam,'nl'));
}
function statusVan(L,ev,p){
 if(!L)return null;const k=p.naam.toLowerCase();
 return L.l.find(a=>a.ev===ev&&p.uid&&a.uid===p.uid)||L.l.find(a=>a.ev===ev&&(a.uid===slug(p.naam)||String(a.naam).toLowerCase()===k))||null;
}

// ---------- focuspunt (focus) ----------
let focT={},focIk={},focBezig={};
function focusTeam(team){
 const id=teamId(team),x=focT[id];
 if((!x||Date.now()-x.t>120e3)&&!focBezig[id]&&F()&&F().vraag){focBezig[id]=1;
  F().vraag('focus','team',id,200).then(r=>{focT[id]={l:r.map(d=>{const f=d.fields||{};return {uid:fv(f.uid),naam:fv(f.naam),x:fv(f.x),door:fv(f.door),tijd:fv(f.tijd)};}),t:Date.now()};})
   .catch(e=>{focT[id]={l:(x&&x.l)||[],t:Date.now(),fout:fout403(e)?'regels':'net'};}).finally(()=>{focBezig[id]=0;ververs();});}
 return x||null;
}
function focusIk(team){
 const id=teamId(team),x=focIk[id];
 if((!x||Date.now()-x.t>120e3)&&!focBezig['ik'+id]&&F()){focBezig['ik'+id]=1;
  mijnUid().then(uid=>uid?F().lees('focus',id+'_'+uid):null).then(d=>{const f=(d&&d.fields)||null;focIk[id]={f:f?{x:fv(f.x),door:fv(f.door),tijd:fv(f.tijd)}:null,t:Date.now()};})
   .catch(e=>{focIk[id]={f:null,t:Date.now(),fout:fout403(e)?'regels':'net'};}).finally(()=>{focBezig['ik'+id]=0;ververs();});}
 return x||null;
}
async function zetFocus(team,uid,naam,x){
 const f=F(),id=teamId(team);if(!f)throw new Error('geen verbinding');
 if(!String(x||'').trim())await f.wis('focus',id+'_'+uid);
 else await f.schrijf('focus',id+'_'+uid,{team:st(id),uid:st(uid),naam:st(String(naam).slice(0,40)),x:st(String(x).trim().slice(0,300)),door:st(voornaam().slice(0,60)),tijd:nuTs()});
 const L=focT[id];if(L){L.l=L.l.filter(a=>a.uid!==uid);if(String(x||'').trim())L.l.push({uid,naam,x:String(x).trim(),door:voornaam(),tijd:new Date().toISOString()});}ververs();
}

// ---------- prikbord (spelersinfo prik) ----------
const prikL=team=>{const i=SV()&&SV().info(team);const a=i&&Array.isArray(i.prik)?i.prik:[];return a.filter(x=>x&&x.i&&x.x).map(x=>x.p&&x.w&&x.w<maandag()?Object.assign({},x,{p:0}):x).sort((a,b)=>(b.p?1:0)-(a.p?1:0)||(b.t||0)-(a.t||0));};
async function prikZet(team,fn){
 const S=SV(),f=F(),id=teamId(team);if(!S||!f)throw new Error('geen verbinding');
 let i=null;try{i=await S.leesInfo(team);}catch(e){}
 const er=!!(i&&i.er),L=fn((i&&Array.isArray(i.prik)?i.prik:[]).slice()).slice(0,20);
 const j=JSON.stringify(L);if(j.length>8000)throw Object.assign(new Error('te lang'),{status:413});
 await f.schrijf('spelersinfo',id,er?{prik:st(j)}:{naam:st(String(team).slice(0,40)),prik:st(j),tijd:nuTs()},er?['prik']:['naam','prik','tijd']);
 try{await S.leesInfo(team);}catch(e){}ververs();
}
const prikNieuw=(team,x,m)=>prikZet(team,L=>[{i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),x:String(x).trim().slice(0,280),d:voornaam().slice(0,40)||'Trainer',t:Date.now(),p:0,m:m?1:0}].concat(L));
const prikPin=(team,i)=>prikZet(team,L=>L.map(x=>x.i===i?Object.assign({},x,{p:x.p?0:1}):x));
const prikWeg=(team,i)=>prikZet(team,L=>L.filter(x=>x.i!==i));
const geleden=t=>{const m=Math.round((Date.now()-t)/60e3);if(m<1)return 'net';if(m<60)return m+' min geleden';const u=Math.round(m/60);if(u<24)return u+' uur geleden';const d=Math.round(u/24);return d===1?'gisteren':d+' dagen geleden';};
// ---------- week in drie tikken (december 2026) ----------
// De trainer kiest waar het team deze week aan werkt en eventueel een kort bericht. Dat is een vastgepind prikbordbericht met w = de maandag
// van die week, zodat het bij spelers en ouders bovenaan Mijn staat en de gewone prikbordmelding uitgaat. Geen nieuwe Firestore-regel nodig.
// De drie voorstellen: het thema dat het langst niet getraind is (log), wat er in de laatste wedstrijd opviel, en iets om samen beter te doen.
const FOCUS={pass:['Laag blijven bij de pass','De bal hoog in het midden passen'],serve:['Serveren op de naad','Elke service over het net'],aanval:['Op tijd klaarstaan voor de aanval','Hoog raken bij de aanval'],
 blok:['Samen springen in het blok','Handen over het net bij het blok'],vral:['Klaar staan voor elke bal in de verdediging','Meer praten in het achterveld'],sv:['Bewegen naar de bal bij de set-up','Een hoge, rustige set-up']},
 FOCUSMINI=['Bewegen naar de bal','Roepen: ik of los','Goed opletten waar de bal komt','Samen drie keer spelen','Snel terug naar je plek','Elkaar aanmoedigen'],
 FOCUSVRIJ=['Meer praten in het veld','Elkaar helpen na een fout','Rustig blijven als het spannend wordt'],
 BERICHT=['Goed gewerkt, tot de volgende training!','Kom je op tijd? Dan beginnen we meteen.'];
const maandag=(t=Date.now())=>{const d=new Date(ymd(t)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);};
const WKKOP='Deze week: ',weekKaal=x=>{let k=String(x).replace(WKKOP,''),b=BERICHT.find(y=>k.endsWith(' '+y))||'';if(b)k=k.slice(0,-b.length-1);return [k.replace(/\.$/,''),b];};
// de week van de eerstvolgende training of wedstrijd: op zondag kies je dus al voor de week erna
const weekVan=team=>{const e=komend(team).find(x=>!x.weg);return maandag(e?e.wanneer:Date.now());};
const weekItem=team=>prikL(team).find(x=>x.w===weekVan(team));
const weekS={}; // wat er gekozen is, per team: {f:tekst, eigen:tekst, b:tekst, open}
function weekVoorstel(team){
 const nr=Math.floor(Date.parse(weekVan(team))/(7*864e5));
 if(/^(L|N|CMV)\s?\d/i.test(team))return [0,1,2].map(i=>[FOCUSMINI[(nr+i*2)%FOCUSMINI.length],'']);
 const uit=[],L=logVan(team),laatst=k=>{const x=L.filter(e=>e.th[k]).pop();return x?x.d:'';},pak=k=>FOCUS[k][nr%FOCUS[k].length];
 const H=window.HM,C=H&&H.club,w=C&&H.D&&H.D.u.filter(x=>x.team===team&&C.uitkomst(x)&&x.t>Date.now()-21*864e5).sort((a,b)=>b.t-a.t)[0];
 const K=KERN.slice().sort((a,b)=>laatst(a).localeCompare(laatst(b))||(KERN.indexOf(a)-nr%KERN.length+KERN.length)%KERN.length-(KERN.indexOf(b)-nr%KERN.length+KERN.length)%KERN.length);
 const reden=k=>{if(!L.length)return '';const d=laatst(k);if(!d)return THN(k)+' is nog niet getraind';const n=Math.floor((Date.now()-Date.parse(d))/(7*864e5));return n>1?THN(k)+' is '+n+' weken niet getraind':'';};
 uit.push([pak(K[0]),reden(K[0])]);
 if(w){const s=C.setsVan(w),krap=s.filter(x=>x[0]<x[1]&&x[1]-x[0]<=3).length,win=C.uitkomst(w)==='win',e=s[0];
  if(krap)uit.push(['Scherp blijven aan het eind van de set','Vorige wedstrijd: '+(krap===1?'een set':krap+' sets')+' nipt verloren']);
  else if(e&&e[0]<e[1])uit.push(['Wakker vanaf het eerste punt','Vorige wedstrijd: de eerste set verloren']);
  else if(win)uit.push(['Volhouden wat goed ging','Vorige wedstrijd gewonnen']);}
 if(uit.length<2)uit.push([pak(K[1]),reden(K[1])]);
 const v=FOCUSVRIJ[nr%FOCUSVRIJ.length];uit.push([v,'']);return uit;
}
function weekHtml(team){
 const S=SV();if(!S||!S.info(team))return '';
 const W=weekS[team]=weekS[team]||{},it=weekItem(team);
 if(it&&!W.open)return '<div class="rs-k rs-wk"><h3>Klaar, je team is bij</h3><p class="rs-mut">Dit staat bij '+esc(team)+' bovenaan Mijn:</p><div class="rs-pin vast"><p>'+esc(it.x)+'</p></div><div class="rs-act"><button type="button" class="rs-2" data-r="wkopen">Aanpassen</button></div></div>';
 const keus=(n,v,sub,aan)=>'<label class="rs-op"><input type="radio" name="'+n+'" value="'+esc(v)+'"'+(aan?' checked':'')+'><span><b>'+esc(v||'Geen bericht')+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></label>';
 const V=weekVoorstel(team),kies=!!(W.f||(W.eigen||'').trim());
 return '<form class="rs-k rs-wk" data-r="wkf" novalidate><h3>Waar werken jullie deze week aan?</h3><p class="rs-mut">Kies er één, of typ zelf iets.</p>'
  +'<fieldset><legend class="rs-sr">Waar werken jullie aan?</legend>'+V.map(x=>keus('f',x[0],x[1],W.f===x[0])).join('')+'<input name="eigen" maxlength="90" autocomplete="off" aria-label="Of typ zelf waar jullie aan werken" placeholder="Of typ het zelf" value="'+esc(W.eigen||'')+'"></fieldset>'
  +'<div class="rs-wk2"'+(kies?'':' hidden')+'><h3>Nog een berichtje erbij?</h3><fieldset><legend class="rs-sr">Bericht</legend>'+BERICHT.map(x=>keus('b',x,'',W.b===x)).join('')+keus('b','','',!W.b)+'</fieldset>'
  +'<div class="rs-act"><button type="submit" class="rs-vol">Zet bij het team</button>'+(it?'<button type="button" class="rs-2" data-r="wkdicht">Niet aanpassen</button>':'')+'</div><p class="rs-mut">Het staat vast bovenaan het prikbord. Wie Teamberichten aan heeft, krijgt een melding.</p></div></form>';
}
// nieuw: het bericht van vorige week blijft staan maar is niet meer vastgepind. Aanpassen houdt hetzelfde id, dus geen tweede melding.
const weekZet=(team,x)=>prikZet(team,L=>{const w=weekVan(team),o=L.find(y=>y.w===w);
 if(o)return L.map(y=>y===o?Object.assign({},y,{x,p:1}):y);
 return [{i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),x,d:voornaam().slice(0,40)||'Trainer',t:Date.now(),p:1,m:1,w}].concat(L.map(y=>y.w?Object.assign({},y,{p:0}):y));});
function prikHtml(team,trainer){
 const L=prikL(team),kop='<div class="rs-kop"><h3>Prikbord '+esc(team)+'</h3>'+(L.some(x=>x.p)?'<span class="rs-bad">Vastgepind</span>':'')+'</div>';
 const it=x=>'<div class="rs-pin'+(x.p?' vast':'')+'"><p>'+esc(x.x)+'</p><small>'+esc(x.d||'Trainer')+' · '+esc(geleden(x.t||0))+'</small>'
  +(trainer?'<span class="rs-pinb"><button type="button" class="rs-kl" data-r="prikpin" data-i="'+esc(x.i)+'" aria-pressed="'+!!x.p+'">'+(x.p?'Losmaken':'Vastpinnen')+'</button><button type="button" class="rs-kl" data-r="prikweg" data-i="'+esc(x.i)+'">'+(zeker==='p'+x.i?'Zeker?':'Weghalen')+'</button></span>':'')+'</div>';
 if(!trainer)return L.length?'<div class="rs-k">'+kop+L.slice(0,4).map(it).join('')+'</div>':'';
 let h='<div class="rs-k">'+kop+(L.length?L.slice(0,6).map(it).join(''):'<p class="rs-mut">Nog geen berichten. Wat je hier plaatst, zien je spelers'+(jeugd(team)?' en hun ouders':'')+' bij Mijn.</p>');
 h+='<form class="rs-prikf" data-r="prikf" novalidate><input name="x" maxlength="280" placeholder="Kort bericht voor spelers'+(jeugd(team)?' en ouders':'')+'" aria-label="Bericht voor het prikbord" autocomplete="off"><button type="submit">Plaats</button>'
  +'<label class="rs-sw"><input type="checkbox" name="m" checked><span aria-hidden="true"></span> Pushmelding sturen</label></form>';
 if(prikFout)h+='<p class="rs-mut rs-rood">'+esc(prikFout)+'</p>';
 return h+'</div>';
}
let prikFout='',zeker=null;
const jeugd=team=>!!(SV()&&SV().jeugd(team));

// ---------- training gaat niet door (december 2026) ----------
// Een vervallen training is een prikbordbericht met v = ev: zo ziet het hele team het, gaat de gewone prikbordmelding uit en is er geen
// nieuwe Firestore-regel nodig. Weghalen van dat bericht = de training gaat weer door. tools/push-opkomst.mjs slaat hem over.
// Bij jeugd en mini's mailt de Worker (tools/mail/worker.js, /vervalt) de ouders met akkoord; de trainer ziet hun adressen niet.
const VERVALT=[['zaal','Zaal niet beschikbaar'],['trainer','Trainer verhinderd'],['weinig','Te weinig spelers'],['vakantie','Vakantie'],['','Andere reden (niet vermelden)']];
const vervallen=team=>{const i=SV()&&SV().info(team);return (i&&Array.isArray(i.prik)?i.prik:[]).filter(x=>x&&x.v);};
const redenTekst=r=>r?(VERVALT.find(x=>x[0]===r)||['',''])[1]:'';
const lang=d=>new Date(d).toLocaleDateString('nl-NL',Object.assign({weekday:'long',day:'numeric',month:'long'},TZ))+' '+hhmm(d);
let vvOpen='',vvBezig='',vvFout='';
async function mailOuders(team,ev,toch){
 const r=await F().mailhulp('/vervalt',toch?{team:teamId(team),ev,toch:true}:{team:teamId(team),ev},60000);
 // onthouden bij het bericht, zodat ook een andere trainer ziet dat de ouders gemaild zijn
 if(!toch&&!r.mis)try{await prikZet(team,L=>L.map(x=>x.v===ev?Object.assign({},x,{g:r.aantal||(r.al?-1:0)}):x));}catch(e){}
 return r;
}
const gemaild=r=>r.al?'de ouders waren al gemaild':r.aantal?r.aantal+(r.aantal===1?' ouder':' ouders')+' gemaild'+(r.mis?', '+r.mis+' niet gelukt':''):'geen ouders om te mailen';
async function laatVervallen(team,e,reden,mail){
 vvBezig=e.ev;vvFout='';ververs();
 try{
  await prikZet(team,L=>L.some(x=>x.v===e.ev)?L:[{i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),x:'Training '+lang(e.wanneer)+' gaat niet door.'+(reden?' Reden: '+redenTekst(reden).toLowerCase()+'.':''),d:voornaam().slice(0,40)||'Trainer',t:Date.now(),p:0,m:1,v:e.ev,r:reden}].concat(L));
  vvOpen='';let t='Staat op het prikbord';
  if(mail)try{t+='; '+gemaild(await mailOuders(team,e.ev));}catch(x){vvFout='De training staat op vervallen, maar de mail aan de ouders is niet verstuurd. Probeer het zo nog eens met Mail de ouders.';}
  melding(t);
 }catch(x){vvFout=fout403(x)?'Dat kan alleen een trainer van dit team.':'Opslaan lukte niet, probeer het opnieuw.';}
 vvBezig='';ververs();
}
async function tochDoor(team,ev){
 vvBezig=ev;vvFout='';ververs();
 try{
  const d=evDatum(ev),komt=d&&d>Date.now();
  await prikZet(team,L=>{const r=L.filter(x=>x.v!==ev);return komt?[{i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),x:'Training '+lang(d)+' gaat toch door.',d:voornaam().slice(0,40)||'Trainer',t:Date.now(),p:0,m:1}].concat(r):r;});
  let t=komt?'De training gaat weer door':'Bericht weggehaald';
  if(komt&&jeugd(team))try{const r=await mailOuders(team,ev,true);if(r.aantal)t+='; '+gemaild(r);}catch(x){vvFout='De training gaat weer door, maar de mail daarover aan de ouders is niet verstuurd. Laat het ze zelf weten.';}
  melding(t);
 }catch(x){vvFout='Opslaan lukte niet, probeer het opnieuw.';}
 vvBezig='';ververs();
}
// regel(s) boven de kaarten: welke komende trainingen niet doorgaan
function vervallenHtml(team,E,trainer){
 const W=E.filter(x=>x.weg);
 let h=W.map(e=>'<div class="rs-k rs-weg"><div class="rs-kop"><div><div class="rs-eb">Training '+esc(team)+'</div><h3 class="rs-groot">'+esc(dagTekst(e.wanneer))+' '+esc(hhmm(e.wanneer))+'</h3>'+(e.weg.r?'<p class="rs-mut">'+esc(redenTekst(e.weg.r))+'</p>':'')+'</div><span class="rs-bad rs-ro">Gaat niet door</span></div>'
  +(trainer?(e.weg.g>0?'<p class="rs-mut">'+e.weg.g+(e.weg.g===1?' ouder is':' ouders zijn')+' gemaild.</p>':'')+'<div class="rs-act">'+(jeugd(team)&&e.weg.g==null?'<button type="button" data-r="vvmail" data-ev="'+esc(e.ev)+'"'+(vvBezig?' disabled':'')+'>Mail de ouders</button>':'')
   +'<button type="button" class="rs-2" data-r="vvtoch" data-ev="'+esc(e.ev)+'"'+(vvBezig?' disabled':'')+'>'+(zeker==='vv'+e.ev?'Zeker weten?':'Gaat toch door')+'</button></div>':'')+'</div>').join('');
 if(trainer&&vvFout)h+='<p class="rs-mut rs-rood" role="alert">'+esc(vvFout)+'</p>';
 return h;
}
function vervalForm(team,E){
 const T=E.filter(x=>x.soort==='t'&&!x.weg&&x.wanneer>Date.now());if(!T.length)return '';
 if(vvOpen!==team)return '<div class="rs-act"><button type="button" class="rs-2" data-r="vvopen">Training gaat niet door&hellip;</button></div>';
 return '<form class="rs-focf rs-vvf" data-r="vvf" novalidate><label>Welke training gaat niet door?<select name="e">'+T.map(x=>'<option value="'+esc(x.ev)+'">'+esc(hoofd(lang(x.wanneer)))+'</option>').join('')+'</select></label>'
  +'<label>Reden<select name="r">'+VERVALT.map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('')+'</select></label>'
  +(jeugd(team)?'<label class="rs-sw"><input type="checkbox" name="m" checked> Ouders ook een mail sturen</label>':'')
  +'<p class="rs-mut">Het komt op het prikbord. Wie Teamberichten aan heeft staan, krijgt een melding.'+(jeugd(team)?' De mail gaat naar ouders met toegang tot dit team.':'')+'</p>'
  +'<div class="rs-act" style="margin:0"><button type="submit"'+(vvBezig?' disabled':'')+'>'+(vvBezig?'Bezig&hellip;':'Training laten vervallen')+'</button><button type="button" class="rs-2" data-r="vvdicht">Annuleren</button></div></form>';
}

// ---------- getrainde thema's (teamdata log; ook op dit apparaat, vvw.rooster.log) ----------
const LGK='vvw.rooster.log';
let logT={},logBezig={};
const logSchoon=a=>{const g=ymd(Date.now()-150*864e5);return (Array.isArray(a)?a:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d||'')&&x.d>=g&&x.th&&typeof x.th==='object').slice(-80);};
function logVan(team){
 const id=teamId(team),t=trainerTeams().find(x=>teamId(x.team)===id),x=logT[id];
 if(t&&online(t)&&(!x||Date.now()-x.t>300e3)&&!logBezig[id]&&F()){logBezig[id]=1;
  F().lees('teamdata',id).then(d=>{let L=[];try{L=JSON.parse(fv(d&&d.fields&&d.fields.log)||'[]');}catch(e){}logT[id]={l:logSchoon(L),t:Date.now()};})
   .catch(e=>{logT[id]={l:(x&&x.l)||[],t:Date.now(),fout:fout403(e)?'regels':'net'};}).finally(()=>{logBezig[id]=0;ververs();});}
 const lok=(get(LGK,{})[id])||[],m=new Map();
 lok.concat((x&&x.l)||[]).forEach(e=>m.set(e.d+'|'+(e.n||''),e));
 return [...m.values()].sort((a,b)=>a.d.localeCompare(b.d));
}
const THN=k=>(window.SENTHN&&SENTHN[k])||k;
const thKey=k=>{k=String(k||'').trim();if(!k)return '';const N=window.SENTHN||{};if(N[k])return k;const f=Object.keys(N).find(x=>N[x].toLowerCase()===k.toLowerCase());return (f||k).slice(0,30);};
async function trainingGegeven(o){
 o=o||{};let team=o.team||'';
 if(!team){const e=eerstvolgende();team=e?e.team:(trainerTeams()[0]||{}).team||'';}
 const id=teamId(team);if(!id)return false;
 const d=o.datum?(/^\d{4}-\d\d-\d\d$/.test(String(o.datum))?String(o.datum):ymd(o.datum)):ymd(Date.now());
 const th={};Object.keys(o.themas||{}).forEach(k=>{const kk=thKey(k),m=Math.round(+o.themas[k]||0);if(kk&&m>0)th[kk]=(th[kk]||0)+m;});
 if(!Object.keys(th).length)return false;
 const e={d,n:String(o.naam||'Training').slice(0,80),th,door:voornaam().slice(0,40)};
 const A=get(LGK,{}),L=(A[id]||[]).filter(x=>!(x.d===e.d&&x.n===e.n));L.push(e);A[id]=logSchoon(L);put(LGK,A);
 const t=trainerTeams().find(x=>teamId(x.team)===id),f=F();
 if(t&&online(t)&&f){try{
  const doc=await f.lees('teamdata',id);let R=[];try{R=JSON.parse(fv(doc&&doc.fields&&doc.fields.log)||'[]');}catch(x){}
  R=logSchoon(R).filter(x=>!(x.d===e.d&&x.n===e.n));R.push(e);let j=JSON.stringify(logSchoon(R));
  while(j.length>29000&&R.length>1){R.shift();j=JSON.stringify(R);}
  await f.schrijf('teamdata',id,{log:st(j),tijd:nuTs()},['log','tijd']);logT[id]={l:logSchoon(R),t:Date.now()};}catch(x){}}
 ververs();return true;
}
const KERN=['pass','serve','aanval','blok','vral','sv'],NIET=['wu','cool','insp','inspspel','blessure'];
function themaHtml(team){
 const L=logVan(team),g4=ymd(Date.now()-28*864e5),R=L.filter(x=>x.d>=g4),som={};
 R.forEach(x=>Object.keys(x.th).forEach(k=>{if(!NIET.includes(k))som[k]=(som[k]||0)+(+x.th[k]||0);}));
 const tot=Object.values(som).reduce((a,b)=>a+b,0),K=Object.keys(som).sort((a,b)=>som[b]-som[a]).slice(0,5);
 let h='<div class="rs-k"><div class="rs-kop"><h3>Getrainde thema’s</h3><span class="rs-bad">Laatste 4 weken</span></div>';
 if(!tot)return h+'<p class="rs-mut">Nog niets bijgehouden. Start een training met <b>Start in zaal</b>; na afloop staan de thema’s hier, voor alle trainers van '+esc(team)+'.</p></div>';
 h+=K.map(k=>{const p=Math.round(som[k]*100/tot);return '<div class="rs-bar"><div><span>'+esc(THN(k))+'</span><b>'+p+'%</b></div><i><em style="width:'+p+'%"></em></i></div>';}).join('');
 // tip: een kernthema dat al 3 weken niet getraind is (alleen als er al minstens 2 weken wordt bijgehouden)
 const g3=ymd(Date.now()-21*864e5),oud=L.length&&L[0].d<=ymd(Date.now()-14*864e5);
 if(oud&&L.some(x=>Object.keys(x.th).some(k=>KERN.includes(k)))){
  const laatst=k=>{const x=L.filter(e=>e.th[k]).pop();return x?x.d:'';};
  const mis=KERN.filter(k=>laatst(k)<g3).sort((a,b)=>laatst(a).localeCompare(laatst(b)))[0];
  if(mis){const l=laatst(mis),w=l?Math.floor((Date.now()-Date.parse(l))/(7*864e5)):0;h+='<p class="rs-tip">Tip: '+esc(THN(mis))+(l?' is '+w+' weken niet getraind':' is nog niet getraind')+'</p>';}
 }
 return h+'<p class="rs-mut" style="margin-top:6px">Uit '+R.length+(R.length===1?' training':' trainingen')+' die in de zaal zijn gegeven.</p></div>';
}

// ---------- eerstvolgende training of wedstrijd van de trainer (voor de zaalweergave) ----------
function eerstvolgende(){
 const nu=Date.now();let best=null;
 trainerTeams().forEach(t=>{const e=komend(t.team,8).find(x=>!x.weg&&x.wanneer.getTime()+((x.duur||90)*60e3)>nu);if(e&&(!best||e.wanneer<best.wanneer))best=e;});
 return best?{team:best.team,wanneer:best.wanneer,soort:best.soort==='t'?'training':'wedstrijd',zaal:best.zaal||'',veld:best.veld||'',duur:best.duur||0}:null;
}

// ---------- speeltijd- en wisselhelper (alleen op dit apparaat, vvw.rooster.wissel) ----------
const WK='vvw.rooster.wissel';
const VELDROL=[['PL1','PL'],['MID1','MID'],['DIA','DIA'],['PL2','PL'],['LIB','LIB'],['SV','SV']];
let wisSel=null;
function wisStaat(t,P){
 const A=get(WK,{}),id=teamId(t.team);let W=A[id];
 if(!W||W.d!==ymd(Date.now()))W={d:ymd(Date.now()),set:1,sets:{},sec:{},loopt:0};
 const O=window.vvwMijnOpst;
 [1,2,3,4].forEach(n=>{if(W.sets[n])return;const o=O?O.opVan(t,n):{},v={};
  VELDROL.forEach(([k])=>{let nm=o[k]||(k==='LIB'?o.MID2:'');if(nm&&P.some(p=>p.naam===nm))v[k]=nm;});
  const vrij=P.map(p=>p.naam).filter(n=>!Object.values(v).includes(n));VELDROL.forEach(([k])=>{if(!v[k]&&vrij.length)v[k]=vrij.shift();});
  W.sets[n]={v,w:0};});
 return W;
}
function wisBewaar(t,W){const A=get(WK,{});A[teamId(t.team)]=W;put(WK,A);}
function wisTel(W){ // speeltijd bijtellen tot nu (alleen spelers in het veld van de lopende set)
 if(!W.loopt)return;const nu=Date.now(),s=(nu-W.loopt)/1000;Object.values(W.sets[W.set].v).forEach(n=>{W.sec[n]=(W.sec[n]||0)+s;});W.loopt=nu;
}
const mmss=s=>{s=Math.round(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function wisselHtml(t,P){
 if(!P.length)return '';
 const W=wisStaat(t,P);const nu=W.loopt?Date.now():0,sec=n=>(W.sec[n]||0)+(nu&&Object.values(W.sets[W.set].v).includes(n)?(nu-W.loopt)/1000:0);
 const S=W.sets[W.set],inVeld=Object.values(S.v),bank=P.map(p=>p.naam).filter(n=>!inVeld.includes(n));
 let h='<div class="rs-k"><div class="rs-kop"><div><h3>Speeltijd- &amp; wisselhelper</h3><p class="rs-mut">Tik op een veldspeler en daarna op een bankspeler om te wisselen.</p></div></div>';
 h+='<div class="rs-sets" role="group" aria-label="Kies de set">'+[1,2,3,4].map(n=>'<button type="button" data-r="wset" data-n="'+n+'" aria-pressed="'+(W.set===n)+'">Set '+n+'</button>').join('')+'</div>';
 h+='<div class="rs-veld">'+VELDROL.map(([k,r])=>{const n=S.v[k]||'';return '<button type="button" class="rs-vs'+(wisSel===k?' sel':'')+'" data-r="wveld" data-k="'+k+'"'+(n?'':' disabled')+'><small>'+r+'</small><b>'+esc(n||'-')+'</b><i data-wt="'+esc(n)+'">'+(n?mmss(sec(n)):'')+'</i></button>';}).join('')+'</div>';
 h+='<div class="rs-eb">Wisselbank</div><div class="rs-bank">'+(bank.length?bank.map(n=>'<button type="button" data-r="wbank" data-n="'+esc(n)+'"'+(wisSel?'':' aria-disabled="true"')+'>'+esc(n)+' <i data-wt="'+esc(n)+'">'+mmss(sec(n))+'</i></button>').join(''):'<span class="rs-mut">Iedereen staat in het veld.</span>')+'</div>';
 h+='<div class="rs-act"><button type="button" data-r="wklok">'+(W.loopt?'&#10074;&#10074; Pauzeer klok':'&#9654; Start klok')+'</button><button type="button" class="rs-2" data-r="wnul">'+(zeker==='wnul'?'Zeker weten?':'Opnieuw beginnen')+'</button><span class="rs-mut">Wissels set '+W.set+': '+(S.w||0)+'</span></div>';
 return h+'<p class="rs-mut">Speeltijd telt alleen als de klok loopt. Alles blijft op dit apparaat.</p></div>';
}
setInterval(()=>{const e=document.querySelectorAll('.rs-k [data-wt]');if(!e.length)return;const A=get(WK,{});
 const W=Object.values(A).find(x=>x&&x.loopt);if(!W)return;const nu=Date.now(),inV=Object.values(W.sets[W.set].v);
 e.forEach(x=>{const n=x.getAttribute('data-wt');if(!n)return;const s=(W.sec[n]||0)+(inV.includes(n)?(nu-W.loopt)/1000:0);const t=mmss(s);if(x.textContent!==t)x.textContent=t;});},5000);

// ---------- trainer: kaarten ----------
let ttOpen=false,ttFout='',focSel='';
function trainerHtml(t,namen){
 if(!t||!online(t))return '';
 const team=t.team,P=spelersVan(t,namen),EA=komend(team),E=EA.filter(x=>!x.weg),e=E[0],L=aanwTeam(team);
 const S=SV();if(S&&!S.lijst(team)&&!trGehaald[team]){trGehaald[team]=1;S.laadLijst(team);}
 let h='<div class="rs">'+vervallenHtml(team,EA,true);
 // eerstvolgende actie
 if(e){const tel={ja:0,nee:0,on:0};P.forEach(p=>{const a=statusVan(L,e.ev,p);if(!a)tel.on++;else tel[a.st==='ja'?'ja':'nee']++;});
  const n=tel.ja||P.length;
  h+='<div class="rs-k rs-hero"><div class="rs-kop"><div><div class="rs-eb">Eerstvolgende '+(e.soort==='t'?'training':'wedstrijd')+' · '+esc(team)+'</div>'
   +'<h3 class="rs-groot">'+esc(dagTekst(e.wanneer))+' '+esc(hhmm(e.wanneer))+' · '+esc(evTitel(e))+'</h3>'+(e.zaal?'<p class="rs-mut">'+esc(e.zaal)+'</p>':'')+'</div>'+(e.veld?'<span class="rs-bad rs-acc">'+esc(e.veld)+'</span>':'')+'</div>';
  if(L&&L.fout==='regels')h+='<p class="rs-mut">Aanwezigheid bijhouden is nog niet beschikbaar.</p>';
  else h+='<div class="rs-tel"><span><i class="g"></i>'+tel.ja+' aanwezig</span><span><i class="r"></i>'+tel.nee+' afwezig</span><span><i class="o"></i>'+tel.on+' onbekend</span></div>';
  h+='<div class="rs-act">'+(e.soort==='t'||!e.w?'<button type="button" class="rs-vol" data-r="maak" data-n="'+n+'">Maak training voor '+n+' spelers</button>':'<button type="button" class="rs-vol" data-r="wed" data-ev="'+esc(e.ev)+'">Zaal, route en live stand</button>')+'</div>'+vervalForm(team,E)+'</div>';
   h+=weekHtml(team);
 }else h+='<div class="rs-k rs-hero"><div class="rs-eb">Eerstvolgende actie · '+esc(team)+'</div><p>Geen training of wedstrijd in de komende twee weken. Zet hieronder je trainingstijden, dan staat je eerstvolgende training hier.</p></div>';
 h+=opkHtml(team,E);
 // aanwezigheid
 if(e&&!(L&&L.fout==='regels')){
  h+='<div class="rs-k"><div class="rs-kop"><div><h3>Aanwezigheid '+esc(team)+'</h3><p class="rs-mut">'+esc(dagTekst(e.wanneer))+' '+esc(hhmm(e.wanneer))+'. Tik op een speler om de status te wisselen.</p></div><span class="rs-bad">'+P.length+' spelers</span></div>';
  if(!L)h+='<p class="rs-mut">Laden&hellip;</p>';
  else if(!P.length)h+='<p class="rs-mut">Nog geen spelers. Zet je spelers bij Kaarten of laat ze zich aanmelden.</p>';
  else h+='<div class="rs-chips">'+P.map((p,i)=>{const a=statusVan(L,e.ev,p),c=a?(a.st==='ja'?'g':'r'):'o';
   return '<button type="button" class="rs-chip" data-r="aanw" data-i="'+i+'" data-ev="'+esc(e.ev)+'" title="'+(a?(a.st==='ja'?'Aanwezig':'Afwezig'+(a.reden?' ('+esc(a.reden)+')':'')):'Onbekend')+'"><i class="'+c+'"></i>'+esc(p.naam)+(a&&a.reden?' <small>'+esc(a.reden)+'</small>':'')+'</button>';}).join('')+'</div>';
  if(L&&L.fout==='net')h+='<p class="rs-mut">Laden lukte niet (geen internet?).</p>';
  // focuspunt per speler (alleen spelers met de app: alleen die speler ziet het)
  const FL=focusTeam(team),AP=P.filter(p=>p.uid);
  if(AP.length&&!(FL&&FL.fout==='regels')){
   if(!AP.some(p=>p.uid===focSel))focSel=AP[0].uid;const cur=FL&&FL.l.find(x=>x.uid===focSel);
   h+='<details class="rs-det"'+(focOpen?' open':'')+' data-r="focdet"><summary>Focuspunt per speler</summary><form class="rs-focf" data-r="focf" novalidate><label>Speler<select name="u">'+AP.map(p=>'<option value="'+esc(p.uid)+'"'+(p.uid===focSel?' selected':'')+'>'+esc(p.naam)+(FL&&FL.l.some(x=>x.uid===p.uid)?' ✓':'')+'</option>').join('')+'</select></label>'
    +'<label>Focuspunt<textarea name="x" rows="2" maxlength="300" placeholder="Bijv. hoog blijven met de buitenhand bij het blok">'+esc(cur?cur.x:'')+'</textarea></label><div class="rs-act" style="margin:0"><button type="submit">Bewaar</button></div></form>'
    +'<p class="rs-mut">Alleen deze speler en de trainers zien het focuspunt.</p></details>';}
  h+='</div>';
 }
 h+=wisselHtml(t,P);
 h+='<div class="rs-2k">'+prikHtml(team,true)+themaHtml(team)+'</div>';
 h+=ttHtml(team);
 return h+'</div>';
}
let opkFout='';
// kaart "Automatische opkomstmelding": de trainer kiest per trainingstijd of en hoeveel uur of dagen van tevoren spelers een melding krijgen (tools/push-opkomst.mjs)
function opkHtml(team,E){
 const T=tijden(team);
 let h='<div class="rs-k" data-r="opkkaart"><div class="rs-kop"><div><h3>Automatische opkomstmelding</h3><p class="rs-mut">Spelers met de melding aan krijgen vanzelf een melding om hun opkomst in te vullen, als ze dat nog niet hebben gedaan.</p></div></div>';
 if(!T.length)return h+'<p class="rs-mut">Zet eerst je trainingstijden (bijvoorbeeld dinsdag en donderdag), dan kun je hier per training instellen wanneer de melding gaat.</p><div class="rs-act"><button type="button" data-r="opktt">Trainingstijden instellen</button></div></div>';
 h+=T.map((x,i)=>{const o=x.o,an=!!o,eh=o%1440===0?1440:60,n=o?o/eh:1;
  let vol='';if(an){const ev=(E||[]).find(z=>z.soort==='t'&&z.wanneer.getDay()===x.d&&hhmm(z.wanneer)===x.u&&z.wanneer.getTime()-o*60e3>Date.now());
   vol=ev?'<small class="rs-mut">Eerstvolgende melding: '+esc(dagTekst(new Date(ev.wanneer.getTime()-o*60e3)).toLowerCase())+' '+esc(hhmm(ev.wanneer.getTime()-o*60e3))+'</small>':'<small class="rs-mut">Voor de eerstvolgende training is dat moment al voorbij; de melding gaat bij de training erna.</small>';}
  return '<div class="rs-opkr" data-i="'+i+'"><label class="rs-opkt"><span class="rs-sw2"><input type="checkbox" data-r="opkaan" data-i="'+i+'"'+(an?' checked':'')+'><span aria-hidden="true"></span></span><b>'+hoofd(DAGEN[x.d])+' '+esc(x.u)+'</b></label>'
   +(an?'<div class="rs-opkw"><input type="number" data-r="opkn" min="1" max="72" value="'+n+'" aria-label="Aantal"><select data-r="opke" aria-label="Uren of dagen"><option value="60"'+(eh===60?' selected':'')+'>uur</option><option value="1440"'+(eh===1440?' selected':'')+'>'+(n===1&&eh===1440?'dag':'dagen')+'</option></select><span>van tevoren</span></div>'+vol:'<small class="rs-mut">Uit: spelers krijgen geen automatische melding.</small>')+'</div>';}).join('');
 if(opkFout)h+='<p class="rs-mut rs-rood">'+esc(opkFout)+'</p>';
 return h+'<p class="rs-mut">Je kunt 1 uur tot 3 dagen van tevoren kiezen. De melding komt meestal binnen een kwartier na dat moment. Valt het tussen 23 en 7 uur, dan komt hij meestal na 7 uur. Spelers zetten hem zelf aan bij Meer &gt; Meldingen &gt; Opkomst invullen.</p></div>';
}
let trGehaald={},focOpen=false;
function ttHtml(team){
 const T=tijden(team),A=get(TTK,{})[teamId(team)];
 let h='<details class="rs-k rs-det" data-r="ttdet"'+(ttOpen||!T.length?' open':'')+'><summary><b>Trainingstijden '+esc(team)+'</b>'+(T.length?' <span class="rs-mut">'+T.map(x=>DAGEN[x.d].slice(0,2)+' '+x.u).join(', ')+'</span>':'')+'</summary>';
 h+=T.length?'<ul class="rs-tt">'+T.map((x,i)=>'<li><span><b>'+hoofd(DAGEN[x.d])+' '+esc(x.u)+'</b> <small>'+x.m+' min'+(x.z?' · '+esc(x.z):'')+(x.v?' · '+esc(x.v):'')+'</small>'+(x.o?'<small>Opkomstmelding '+opkTekst(x.o)+' van tevoren</small>':'')+'</span><button type="button" class="rs-kl" data-r="ttweg" data-i="'+i+'" aria-label="Haal deze trainingstijd weg">&times;</button></li>').join('')+'</ul>':'<p class="rs-mut">Nog geen trainingstijden.</p>';
 h+='<form class="rs-ttf" data-r="ttf" novalidate><select name="d" aria-label="Dag">'+[1,2,3,4,5,6,0].map(d=>'<option value="'+d+'">'+hoofd(DAGEN[d])+'</option>').join('')+'</select>'
  +'<input type="time" name="u" value="19:00" aria-label="Begintijd"><select name="m" aria-label="Duur">'+[60,75,90,105,120].map(m=>'<option value="'+m+'"'+(m===90?' selected':'')+'>'+m+' min</option>').join('')+'</select>'
  +'<input name="z" maxlength="60" placeholder="Zaal (bijv. De Camp)" aria-label="Zaal"><input name="v" maxlength="30" placeholder="Veld (bijv. Veld 3)" aria-label="Veld"><button type="submit">Toevoegen</button></form>';
 if(A&&A.hier&&ttFout)h+='<p class="rs-mut rs-rood">'+esc(ttFout)+'</p>';
 return h+'<p class="rs-mut">Spelers'+(jeugd(team)?' en ouders':'')+' zien de trainingen bij Mijn en kunnen zich aan- of afmelden.</p></details>';
}

// ---------- speler: kaarten ----------
function rolVanMij(team,naam){
 const i=SV()&&SV().info(team),O=window.vvwMijnOpst;if(!i||!i.opst||!O||!naam)return null;
 const o=O.opVan(i.opst,1),k=Object.keys(o).find(x=>String(o[x]).toLowerCase()===String(naam).toLowerCase());
 const r=k&&O.ROLLEN.find(x=>x[0]===k);return r?{k,naam:r[1],opst:o}:null;
}
const POSN={SV:'Spelverdeler',PL:'Passer-loper',MID:'Midden',DIA:'Diagonaal',LIB:'Libero'};
function spelerHtml(team){
 const S=SV();if(!S)return '';const sta=S.status(team);if(sta.status!=='ok')return '';
 const EA=komend(team),E=EA.filter(x=>!x.weg),e=E[0],M=aanwIk();
 const TG=window.vvwTeamgenoot,id=teamId(team),mij=sta.naam||voornaam();
 let h='<div class="rs">'+vervallenHtml(team,EA);
 if(e){const a=M&&M.l.find(x=>x.ev===e.ev&&x.team===teamId(team)),stt=a?a.st:'';
  h+='<div class="rs-k rs-hero"><div class="rs-kop"><div><div class="rs-eb">Eerstvolgende '+(e.soort==='t'?'training':'wedstrijd')+' · '+esc(team)+'</div><h3 class="rs-groot">'+esc(dagTekst(e.wanneer))+' '+esc(hhmm(e.wanneer))+' · '+esc(evTitel(e))+'</h3>'
   +(e.zaal||e.veld?'<p class="rs-mut">'+esc([e.zaal,e.veld].filter(Boolean).join(' · '))+'</p>':'')+'</div>'+(stt?'<span class="rs-bad '+(stt==='ja'?'rs-gr':'rs-ro')+'">'+(stt==='ja'?'Aanwezig':'Afwezig')+'</span>':'')+'</div>';
  if(M&&M.fout==='regels')h+='<p class="rs-mut">Aan- en afmelden is nog niet beschikbaar.</p>';
  else{h+='<div class="rs-jn"><button type="button" class="rs-ja" data-r="ikja" data-ev="'+esc(e.ev)+'" aria-pressed="'+(stt==='ja')+'">Aanwezig</button><button type="button" class="rs-nee" data-r="iknee" data-ev="'+esc(e.ev)+'" aria-pressed="'+(stt==='nee')+'">Afwezig</button></div>';
   if(stt==='nee')h+='<div class="rs-red"><span class="rs-mut">Reden (alleen jij en je trainer zien dit): '+esc(a.reden||'nog niet ingevuld')+'</span><button type="button" class="rs-kl" data-r="iknee" data-ev="'+esc(e.ev)+'">Reden wijzigen</button></div>';
   if(TG)h+=TG.komtHtml({team,id,ev:e.ev,soort:e.soort,stand:stt,mijn:M,naam:mij});
   if(stt&&window.vvwAlles)h+=vvwAlles.vraag('Wil je het meteen horen als er iets verandert?');}
  if(e.w)h+='<div class="rs-act"><button type="button" class="rs-2" data-r="wed" data-t="'+esc(team)+'" data-ev="'+esc(e.ev)+'">Zaal, route en live stand</button><button type="button" class="rs-2" data-tab="teg">Over de tegenstander</button></div>';
  const d=E[1];if(d)h+='<p class="tg-daarna"><b>Daarna: '+esc(dagTekst(d.wanneer).toLowerCase())+' '+esc(hhmm(d.wanneer))+'</b><small>'+esc([evTitel(d),TG?TG.kortTekst(id,d.ev):''].filter(Boolean).join('. '))+'</small></p>';
  h+='</div>';
 }
 if(TG)h+=TG.geefHtml(id,geweest(team),M);
 // (1.92) prikbord en focuspunt direct onder de eerstvolgende training of wedstrijd, daarna de basisrol
 const ik=(sta.naam||voornaam()),rol=rolVanMij(team,ik),pos=get('vvw.sppositie','');
 h+=prikHtml(team,false);let k='';
 // een vak zonder inhoud staat er niet: dan lijkt het of er niets te halen valt (december 2026)
 const FI=focusIk(team);
 if(FI&&FI.f&&FI.f.x)k+='<div class="rs-k"><h3>Focuspunt van je trainer</h3><div class="rs-pin"><p>'+esc(FI.f.x)+'</p><small>'+esc(FI.f.door||'Trainer')+(FI.f.tijd?' · '+esc(new Date(FI.f.tijd).toLocaleDateString('nl-NL',Object.assign({weekday:'long',day:'numeric',month:'short'},TZ))):'')+'</small></div></div>';
 if(rol||POSN[pos])k+='<div class="rs-k"><h3>'+(rol?'Je basisrol: '+esc(rol.naam):'Je positie: '+esc(POSN[pos]))+'</h3>'
  +'<p class="rs-mut">'+(rol?'Zo staat het in de opstelling van set 1 die je trainer deelt.':'Dit is de positie die je zelf koos.')+'</p>'
  +'<div class="rs-act"><button type="button" class="rs-2" data-r="rot">Open 5-1 animatie &#8250;</button></div></div>';
 if(M&&!M.fout){const g=seizoenStart(),L=M.l.filter(x=>x.team===teamId(team)&&x.ev.slice(1,9)>=g.replace(/-/g,'')&&x.ev.slice(1,9)<=ymd(Date.now()).replace(/-/g,'')),ja=L.filter(x=>x.st==='ja').length;
  if(L.length)k+='<div class="rs-k"><div class="rs-kop" style="margin:0;align-items:center"><h3>Jouw opkomst dit seizoen</h3><b style="font:800 20px var(--disp);white-space:nowrap">'+Math.round(ja*100/L.length)+'% ('+ja+' van '+L.length+')</b></div></div>';}
 if(k)h+='<div class="rs-2k">'+k+'</div>';
 if(TG)h+=TG.eerderHtml(id);
 h+=takenHtml([{team,rol:'speler',naam:sta.naam,kind:''}],'Mijn taken &amp; diensten');
 return h+'</div>';
}

// ---------- rij- en wasbeurten (taken & diensten, rooster met Bied aan en Overnemen) ----------
let hulpGehaald={};
function hulpVan(team){const S=SV(),L=S.hulp(team);if((!L||Date.now()-L.t>60e3)&&!hulpGehaald[team]){hulpGehaald[team]=1;S.laadHulp(team).then(()=>{hulpGehaald[team]=0;});}return L;}
const dagW=w=>{const d=new Date(w+'T12:00:00');return isNaN(d)?w:hoofd(d.toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'}));};
function takenHtml(A,titel,nu){ // nu: het team waar je in zit; daar gaat de knop onderaan heen. Een tik op een kaart opent het team van die kaart
 const S=SV();if(!S)return '';const J=A.filter(a=>S.jeugd(a.team));if(!J.length)return '';
 const v=ymd(Date.now());let mijn=[],aanbod=[],fout='';
 J.forEach(a=>{const L=hulpVan(a.team);if(!L)return;if(L.fout==='regels')fout='regels';
  L.l.filter(x=>x.w>=v).forEach(x=>{const o=Object.assign({team:a.team,a},x);if((x.voor||x.uid)===L.uid)mijn.push(o);else if(x.ruil)aanbod.push(o);});});
 const uniek=(l)=>l.filter((x,i)=>l.findIndex(y=>y.id===x.id)===i).sort((p,q)=>p.w.localeCompare(q.w));mijn=uniek(mijn);aanbod=uniek(aanbod);
 const wat=x=>x.soort==='rij'?'&#128663; Rijden'+(x.plek?' ('+x.plek+' pl.)':''):'&#128085; Wassen';
 let h='<div class="rs-k"><div class="rs-kop"><div><h3>'+titel+'</h3><p class="rs-mut">Kun je niet? Bied je beurt aan; een andere ouder of speler van het team kan hem overnemen.</p></div>'+(mijn.length?'<span class="rs-bad">'+mijn.length+' gepland</span>':'')+'</div>';
 if(window.vvwRwStand)h+=J.map(a=>a.team).filter((n,i,l)=>l.indexOf(n)===i).map(n=>{const x=vvwRwStand(n);const k=J.filter(a=>a.team===n&&a.rol==='ouder'&&a.kind).map(a=>a.kind).join(' en ');return x?'<button type="button" class="mj-rwkort" data-r="rwtab" data-t="'+esc(n)+'">'+(k||J.length>1?'<small>'+esc(n+(k?' · '+k:''))+'</small>':'')+x+'</button>':'';}).join('');
 h+=mijn.length?'<div class="rs-eb" style="margin:14px 0 6px">Jouw beurten</div><ul class="rs-tk">'+mijn.map(x=>'<li><span><b>'+wat(x)+'</b><small>'+esc(dagW(x.w))+' · '+esc(x.team)+(x.ruil?' · <em>aangeboden</em>':'')+'</small></span><button type="button" class="rs-kl'+(x.ruil?'':' rs-1')+'" data-r="ruil" data-t="'+esc(x.team)+'" data-id="'+esc(x.id)+'" data-v="'+(x.ruil?0:1)+'">'+(x.ruil?'Aanbod intrekken':'Bied aan')+'</button></li>').join('')+'</ul>'
  :'<p class="rs-mut">Je staat nergens ingeschreven. Schrijf je in bij Rijden &amp; wassen.</p>';
 if(aanbod.length)h+='<div class="rs-eb" style="margin-top:10px">Aangeboden door anderen</div><ul class="rs-tk">'+aanbod.map(x=>'<li><span><b>'+wat(x)+'</b><small>'+esc(dagW(x.w))+' · '+esc(x.team)+' · van '+esc(x.naam)+'</small></span><button type="button" class="rs-kl rs-1" data-r="over" data-t="'+esc(x.team)+'" data-id="'+esc(x.id)+'">Overnemen</button></li>').join('')+'</ul>';
 if(fout==='regels')h+='<p class="rs-mut">Ruilen is nog niet beschikbaar.</p>';
 const doel=(J.find(a=>a.team===nu)||J[0]).team;
 return h+'<div class="rs-act"><button type="button" class="rs-2" data-r="rwtab" data-t="'+esc(doel)+'">Naar Rijden &amp; wassen'+(J.some(a=>a.team!==doel)?' van '+esc(doel):'')+' &#8250;</button></div></div>';
}

// ---------- ouder: wedstrijdpas per kind, gezinsagenda, rij- en wasrooster ----------
const mini=n=>/^(l\d|n\d|cmv)/i.test(String(n||'').trim());
function pasVan(a){
 const E=komend(a.team,21).filter(x=>x.soort==='w');const e=E[0];if(!e)return null;
 const w=e.w,i=SV().info(a.team)||{},thuis=isThuis(w),dk=ymd(w.t),aanw=new Date(w.t-(mini(a.team)?20:50)*60e3),eigen=i.hulp&&i.hulp.v&&i.hulp.v[dk];
 const L=SV().hulp(a.team),R=L?L.l.filter(x=>x.w===dk&&x.soort==='rij').map(x=>x.naam):[];
 return {e,w,thuis,aanw,vertrek:!thuis&&eigen?eigen:'',rijders:R,zaal:[w.zaal,w.plaats].filter(Boolean).join(', ')};
}
const routeUrl=z=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(z);
function pasTekst(a,p){
 return 'Wedstrijd '+a.team+(a.kind?' ('+a.kind+')':'')+'\n'+dagTekst(p.w.t)+' '+hhmm(p.w.t)+': '+(p.thuis?'thuis tegen ':'uit bij ')+tegenstander(p.w)
  +'\n'+(p.vertrek?'Vertrek De Camp '+p.vertrek+'\n':'')+'Aanwezig '+hhmm(p.aanw)+(p.zaal?'\n'+p.zaal+'\nRoute: '+routeUrl(p.zaal):'');
}
function ouderHtml(A,nu){
 const S=SV();if(!S)return '';A=(A||[]).filter(a=>a.rol==='ouder'&&a.status==='ok');if(!A.length)return '';
 A.forEach(a=>{if(!S.info(a.team)&&!infoGehaald[a.team]){infoGehaald[a.team]=1;S.leesInfo(a.team).then(ververs).catch(()=>{});}if(S.jeugd(a.team))hulpVan(a.team);});
 // (1.92) één blok: eerst de wedstrijdpas per kind (de vroegste bovenaan), daaronder wat er verder nog is deze week
 let h='<div class="rs">';const PAS=A.map((a,i)=>({a,i,p:pasVan(a)})).filter(x=>x.p).sort((x,y)=>x.p.w.t-y.p.w.t);
 PAS.forEach(({a,i,p})=>{
  h+='<div class="rs-k rs-hero"><div class="rs-kop"><div><div class="rs-eb">Wedstrijdpas · '+esc(a.kind||a.naam||'')+' ('+esc(a.team)+')</div><h3 class="rs-groot">'+esc(dagTekst(p.w.t))+' · '+(p.thuis?'thuis tegen ':'uit bij ')+esc(tegenstander(p.w))+'</h3></div><span class="rs-bad rs-acc">'+(p.thuis?'Thuis':'Uit')+'</span></div>'
   +'<div class="rs-pas"><div><span>Verzamelen</span><b>'+esc(p.vertrek?p.vertrek+' · De Camp':hhmm(p.aanw)+' · in de zaal')+'</b></div><div><span>Aanvang</span><b>'+esc(hhmm(p.w.t))+'</b></div>'
   +'<div><span>Sporthal</span><b>'+esc(p.zaal||'Nog niet bekend')+'</b></div><div><span>Rijden</span><b>'+(p.thuis?'Niet nodig':p.rijders.length?esc(p.rijders.join(', ')):'Nog niemand')+'</b></div></div>'
   +'<div class="rs-jn">'+(p.zaal?'<a class="rs-2b" href="'+esc(routeUrl(p.zaal))+'" target="_blank" rel="noopener">Route openen</a>':'<span></span>')+'<button type="button" class="rs-vol" data-r="pas" data-i="'+i+'">Deel pas</button></div>'
   +'<div class="rs-act"><button type="button" class="rs-2" data-r="wed" data-t="'+esc(a.team)+'" data-ev="'+esc(p.e.ev)+'">Wedstrijd en live stand</button></div></div>';});
 // gezinsagenda: komende 7 dagen, alle kinderen samen
 const G=[];A.forEach(a=>komend(a.team,7).forEach(e=>{if(!PAS.some(x=>x.a===a&&x.p.e.ev===e.ev))G.push(Object.assign({a},e));}));G.sort((x,y)=>x.wanneer-y.wanneer);
 const kids=A.map(a=>esc(a.kind||a.naam||'')+' · '+esc(a.team));
 h+='<div class="rs-k"><div class="rs-kop"><div><h3>Gezinsagenda</h3><p class="rs-mut">'+(PAS.length?'Wat er verder is in de komende 7 dagen':'De komende 7 dagen')+(A.length>1?', voor al je kinderen':'')+'.</p></div></div><div class="rs-kids">'+kids.map(k=>'<span class="rs-bad">'+k+'</span>').join('')+'</div>';
 h+=G.length?'<ul class="rs-ag">'+G.map(e=>'<li><b>'+esc(dagTekst(e.wanneer))+'<small>'+esc(hhmm(e.wanneer))+'</small></b><span>'+esc(e.a.kind||'')+' <small>('+esc(e.team)+')</small><br>'+(e.weg?'<s>'+esc(evTitel(e))+'</s> <span class="rs-bad rs-ro">Gaat niet door</span>':esc(evTitel(e))+(e.zaal?' <small>· '+esc(e.zaal)+'</small>':''))+'</span></li>').join('')+'</ul>'
  :'<p class="rs-mut">'+(PAS.length?'Verder geen':'Geen')+' trainingen of wedstrijden.</p>';
 h+='</div>';
 A.map(a=>a.team).filter((n,i,l)=>l.indexOf(n)===i).forEach(n=>{h+=prikHtml(n,false);});
 h+=takenHtml(A,'Rij- &amp; wasrooster',nu);
 return h+'</div>';
}
// staat de volgende wedstrijd van dit team al bovenaan Mijn? Dan laat mijn.js het blok Volgende wedstrijd weg.
function toontWed(team,ouders){
 if(ouders)return ouders.some(a=>a.rol==='ouder'&&a.status==='ok'&&a.team===team&&pasVan(a));
 const e=komend(team).find(x=>!x.weg);return !!(e&&e.w);
}
let infoGehaald={};

// ---------- meldingen: Rij- & wasbeurt en Teamberichten (push.js zetSoort) ----------
const MELD=[{id:'rij',naam:'Rij- & wasbeurt',uitleg:'Melding als iemand van je team een rij- of wasbeurt aanbiedt.'},{id:'opk',naam:'Opkomst invullen',uitleg:'Melding vlak voor een training als je nog niet hebt laten weten of je erbij bent (als je trainer dat heeft aangezet).'},{id:'prik',naam:'Teamberichten (Prikbord)',uitleg:'Melding bij een nieuw bericht van de trainer op het prikbord.'},{id:'cmp',naam:'Complimenten',uitleg:'Melding als een teamgenoot je na een training een compliment geeft.'},{id:'wvo',naam:'Wie van ons?',uitleg:'Elke dag om vier uur de uitslag van gisteren en een nieuwe vraag over je team.'},{id:'duel',naam:'Aan zet in een duel',uitleg:'Melding als iemand je uitdaagt voor Net-duik, ook live, of als jij aan de beurt bent.'}];
function mijnTeams(){
 const S=SV(),A=(S&&S.mijnAanm&&S.mijnAanm())||[],T=trainerTeams().map(x=>x.team);
 return A.filter(a=>a.status==='ok').map(a=>a.team).concat(T).filter((n,i,a)=>n&&a.indexOf(n)===i);
}
const spelerTeams=()=>{const S=SV(),A=(S&&S.mijnAanm&&S.mijnAanm())||[];return A.filter(a=>a.status==='ok'&&a.rol!=='ouder').map(a=>a.team);};
const vanSpeler=id=>['opk','cmp','wvo'].includes(id); // alleen voor wie zelf speelt
const meldZicht=id=>vanSpeler(id)?spelerTeams().length>0:mijnTeams().length>0;
async function zetMelding(id,aan){
 const P=window.vvwPush;if(!P||!P.zetSoort)throw new Error('geen push');
 try{await P.zetSoort(id,aan,vanSpeler(id)?spelerTeams():mijnTeams());melding((MELD.find(m=>m.id===id)||{}).naam+(aan?' staat aan':' staat uit'));}
 catch(e){melding(e&&e.code==='regels'?'Deze melding is nog niet beschikbaar':e&&e.code==='geblokkeerd'?'Meldingen zijn geweigerd. Zet ze aan in de instellingen van je telefoon.':e&&e.code==='ios-beginscherm'?'Zet de app eerst op je beginscherm (Deel > Zet op beginscherm)':'Aanzetten lukte niet, probeer het opnieuw');throw e;}
}
const meldAan=id=>{const P=window.vvwPush;return !!(P&&P.soortAan&&P.soortAan(id));};
// in Meer (meer.js): window.vvwMeer.meldingen is een lijst; zie de uitleg bovenin meer.js
function hangIn(){
 const M=(window.vvwMeer=window.vvwMeer||{meldingen:[]});
 MELD.forEach(m=>{if(M.meldingen.some(x=>x&&x.id===m.id))return;
  M.meldingen.push({id:m.id,titel:m.naam,uitleg:m.uitleg,aan:()=>meldAan(m.id),zet:a=>zetMelding(m.id,a),
   zichtbaar:()=>meldZicht(m.id),kan:()=>{const P=window.vvwPush;return !!(P&&P.zetSoort&&P.kan()!=='uit');}});});
 if(M.ververs)M.ververs();return true;
}
hangIn();

// ---------- knoppen ----------
function koppel(v,ctx){
 ctx=ctx||{};
 const on=(r,fn)=>v.querySelectorAll('[data-r="'+r+'"]').forEach(b=>b.onclick=e=>{e.preventDefault();fn(b);});
 const doe=async(f,ok,plek)=>{try{await (plek?VVW.opslaan(plek,async()=>{await f();}):f());if(ok)melding(ok);}catch(e){melding(fout403(e)?'Dat kan nog niet (de nieuwe regels staan nog niet aan)':e&&e.status===401?'Log eerst in bij Mijn account':'Dat lukte niet, probeer het opnieuw');}ververs();};
 const t=ctx.t,P=t?spelersVan(t,ctx.namen):[];
 on('maak',b=>{const n=+b.dataset.n||12,niv=t&&t.niv||'';
  if(/^cmv/.test(niv)){if(typeof setView==='function')setView('gen');}
  else{const zet=()=>setTimeout(()=>{const s=document.getElementById('s_n');if(s){s.value=String(Math.max(+s.min||0,Math.min(+s.max||40,n)));s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));}},300);
   // (1.56) Jeugd & Senioren laadt misschien eerst (VVW.naView in index.html)
   if(window.VVW&&VVW.naView)VVW.naView('sen',zet).catch(()=>{});else if(typeof setView==='function'){setView('sen');zet();}}
  scrollTo(0,0);});
 on('wed',b=>{const n=b.dataset.t||(t&&t.team),e=n&&komend(n,21).find(x=>x.soort==='w'&&(!b.dataset.ev||x.ev===b.dataset.ev));if(e&&window.VVW_WED)VVW_WED.open(e.w);});
 on('aanw',b=>{const p=P[+b.dataset.i];if(!p||!t)return;const L=aanwTeam(t.team),a=statusVan(L,b.dataset.ev,p),nxt=!a?'ja':a.st==='ja'?'nee':'';
  const uid=a?a.uid:(p.uid||slug(p.naam));
  doe(async()=>{if(a&&a.uid!==uid)await zetAanw(t.team,b.dataset.ev,a.uid,p.naam,'');await zetAanw(t.team,b.dataset.ev,uid,p.naam,nxt,'');});});
 v.querySelectorAll('[data-r="focdet"]').forEach(d=>d.ontoggle=()=>{focOpen=d.open;});
 v.querySelectorAll('form[data-r="focf"]').forEach(f=>{f.u.onchange=()=>{focSel=f.u.value;ververs();};
  f.onsubmit=e=>{e.preventDefault();const p=P.find(x=>x.uid===f.u.value);if(!p||!t)return;doe(()=>zetFocus(t.team,p.uid,p.naam,f.x.value),f.x.value.trim()?'Focuspunt voor '+p.naam+' bewaard':'Focuspunt gewist','form[data-r="focf"] button');};});
 // wisselhelper
 const W=()=>t?wisStaat(t,P):null;
 on('wset',b=>{const w=W();if(!w)return;wisTel(w);w.set=+b.dataset.n;wisSel=null;wisBewaar(t,w);ververs();});
 on('wveld',b=>{wisSel=wisSel===b.dataset.k?null:b.dataset.k;ververs();});
 on('wbank',b=>{const w=W();if(!w||!wisSel)return;wisTel(w);const S=w.sets[w.set];S.v[wisSel]=b.dataset.n;S.w=(S.w||0)+1;wisSel=null;wisBewaar(t,w);ververs();});
 on('wklok',()=>{const w=W();if(!w)return;if(w.loopt){wisTel(w);w.loopt=0;}else w.loopt=Date.now();wisBewaar(t,w);ververs();});
 on('wnul',()=>{if(zeker!=='wnul'){zeker='wnul';ververs();return;}zeker=null;const A=get(WK,{});delete A[teamId(t.team)];put(WK,A);wisSel=null;ververs();});
 // prikbord
 v.querySelectorAll('form[data-r="prikf"]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const x=f.x.value.trim();if(!x||!t){f.x.focus();return;}const btn=f.querySelector('button');btn.disabled=true;prikFout='';
  try{await prikNieuw(t.team,x,f.m.checked);melding(f.m.checked?'Geplaatst; abonnees krijgen binnen een paar minuten een melding':'Geplaatst op het prikbord');}
  catch(er){prikFout=fout403(er)?'Het prikbord is nog niet beschikbaar (de nieuwe regels staan nog niet aan).':'Plaatsen lukte niet, probeer het opnieuw.';}ververs();});
 on('wkopen',()=>{const it=weekItem(t.team);if(it)weekS[t.team]={open:1,eigen:weekKaal(it.x)[0],b:weekKaal(it.x)[1]};ververs();});
 on('wkdicht',()=>{weekS[t.team]={};ververs();});
 v.querySelectorAll('form[data-r="wkf"]').forEach(f=>{
  // de keuze meteen onthouden: de pagina tekent soms opnieuw terwijl je bezig bent
  const stap=()=>{const W=weekS[t.team];f.querySelector('.rs-wk2').hidden=!(W.f||(W.eigen||'').trim());};
  f.onchange=e=>{const W=weekS[t.team];if(e.target.name==='f'){W.f=e.target.value;W.eigen=f.eigen.value='';}else if(e.target.name==='b')W.b=e.target.value;stap();};
  f.eigen.oninput=()=>{const W=weekS[t.team];W.eigen=f.eigen.value;if(W.eigen.trim()){W.f='';f.querySelectorAll('[name=f]').forEach(r=>{r.checked=false;});}stap();};
  f.onsubmit=e=>{e.preventDefault();const W=weekS[t.team],k=((W.eigen||'').trim()||W.f||'').replace(/[.!]+$/,'');if(!k)return;
   doe(async()=>{await weekZet(t.team,WKKOP+k+'.'+(W.b?' '+W.b:''));weekS[t.team]={};},'Staat bij het team','.rs-wk [type=submit]');};});
 on('prikpin',b=>doe(()=>prikPin(t.team,b.dataset.i)));
 on('prikweg',b=>{const k='p'+b.dataset.i;if(zeker!==k){zeker=k;ververs();return;}zeker=null;const q=t&&vervallen(t.team).find(x=>x.i===b.dataset.i);if(q)return tochDoor(t.team,q.v);doe(()=>prikWeg(t.team,b.dataset.i),'Bericht weggehaald');});
 // training gaat niet door
 on('vvopen',()=>{if(!t)return;vvOpen=t.team;vvFout='';ververs();});
 on('vvdicht',()=>{vvOpen='';ververs();});
 v.querySelectorAll('form[data-r="vvf"]').forEach(f=>f.onsubmit=x=>{x.preventDefault();if(!t||vvBezig)return;const e=komend(t.team).find(y=>y.ev===f.e.value);if(e)laatVervallen(t.team,e,f.r.value,!!(f.m&&f.m.checked));});
 on('vvtoch',b=>{const k='vv'+b.dataset.ev;if(zeker!==k){zeker=k;ververs();return;}zeker=null;if(t)tochDoor(t.team,b.dataset.ev);});
 on('vvmail',async b=>{if(!t||vvBezig)return;vvBezig=b.dataset.ev;vvFout='';ververs();
  try{melding(hoofd(gemaild(await mailOuders(t.team,b.dataset.ev))));}catch(x){vvFout='Mailen lukt nu niet. Probeer het later opnieuw.';}vvBezig='';ververs();});
 // trainingstijden
 v.querySelectorAll('[data-r="ttdet"]').forEach(d=>d.ontoggle=()=>{ttOpen=d.open;});
 v.querySelectorAll('form[data-r="ttf"]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();if(!t)return;if(!/^\d\d:\d\d$/.test(f.u.value)){f.u.focus();return;}
  const l=tijden(t.team).concat([{d:+f.d.value,u:f.u.value,m:+f.m.value,z:f.z.value.trim(),v:f.v.value.trim()}]).sort((a,b)=>((a.d+6)%7)-((b.d+6)%7)||a.u.localeCompare(b.u));ttOpen=true;
  let r='net';await VVW.opslaan('form[data-r="ttf"] button',async()=>{r=await zetTijden(t.team,l);return r==='online';});ttFout=r==='online'?'':r==='regels'?'Bewaard op dit apparaat. Delen met je team kan nog niet (de nieuwe regels staan nog niet aan).':'Bewaard op dit apparaat; delen lukte niet (geen internet?).';
  melding(r==='online'?'Trainingstijd bewaard':'Trainingstijd bewaard op dit apparaat');ververs();});
 // automatische opkomstmelding (kaart opkHtml): aan/uit, aantal en eenheid per trainingstijd
 const opkZet=async(i,o)=>{if(!t)return;const l=tijden(t.team);if(!l[i])return;l[i].o=opkOk(o);const r=await zetTijden(t.team,l);
  opkFout=r==='online'?'':r==='regels'?'Bewaard op dit apparaat. Delen met je team kan nog niet (de nieuwe regels staan nog niet aan).':'Bewaard op dit apparaat; delen lukte niet (geen internet?).';
  melding(l[i].o?'Spelers krijgen '+opkTekst(l[i].o)+' van tevoren een melding':'Opkomstmelding uit');ververs();};
 v.querySelectorAll('[data-r="opkaan"]').forEach(c=>c.onchange=()=>opkZet(+c.dataset.i,c.checked?1440:0));
 v.querySelectorAll('[data-r="opkn"],[data-r="opke"]').forEach(c=>c.onchange=()=>{const rij=c.closest('.rs-opkr'),n=Math.max(1,Math.round(+rij.querySelector('[data-r="opkn"]').value)||1),e=+rij.querySelector('[data-r="opke"]').value;
  const o=n*e;if(o<OPKMIN||o>OPKMAX){opkFout='Kies tussen 1 uur en 3 dagen van tevoren.';ververs();return;}opkFout='';opkZet(+rij.dataset.i,o);});
 on('opktt',()=>{ttOpen=true;ververs();setTimeout(()=>{const d=v.querySelector('[data-r="ttdet"]');if(d&&d.scrollIntoView)d.scrollIntoView({behavior:'smooth',block:'center'});},50);});
 on('ttweg',async b=>{if(!t)return;const l=tijden(t.team);l.splice(+b.dataset.i,1);ttOpen=true;const r=await zetTijden(t.team,l);ttFout=r==='online'?'':ttFout;ververs();});
 // speler
 const ik=async(ev,stt,reden)=>{const team=ctx.team;if(!team)return;const uid=await mijnUid();if(!uid){melding('Log eerst in bij Mijn account');return;}
  const S=SV(),s2=S.status(team),naam=(s2.naam||voornaam()||'Speler');await doe(()=>zetAanw(team,ev,uid,naam,stt,reden),stt==='ja'?'Fijn, je bent aangemeld':stt==='nee'?'Afgemeld':'');};
 on('ikja',b=>{ik(b.dataset.ev,'ja','');});
 on('iknee',b=>{if(ctx.team)opkOpen(teamId(ctx.team),b.dataset.ev,'nee');}); // venster met de reden: pas afgemeld als die er is
 on('rot',()=>{const team=ctx.team,S=SV(),r=team&&rolVanMij(team,(S.status(team).naam||voornaam()));if(r)window.vvwRotNamen={team:team+' · set 1',n:Object.assign({},r.opst)};if(typeof setView==='function')setView('rot');scrollTo(0,0);});
 // taken, ruilen
 on('ruil',b=>doe(()=>SV().hulpRuil(b.dataset.t,b.dataset.id,b.dataset.v==='1'),b.dataset.v==='1'?'Aangeboden aan het team':'Aanbod ingetrokken'));
 on('over',b=>{const team=b.dataset.t,S=SV(),s2=S.status(team),naam=S.toonNaam({rol:s2.rol,naam:s2.naam||voornaam(),kind:s2.kind})||voornaam()||'Ouder';
  doe(()=>S.hulpOver(team,b.dataset.id,naam,3),'Overgenomen, dank je wel!');});
 on('rwtab',b=>{if(ctx.naarRw)ctx.naarRw(b.dataset.t);});
 // ouder: pas delen
 on('pas',b=>{const A=(ctx.ouders||[]).filter(a=>a.rol==='ouder'&&a.status==='ok'),a=A[+b.dataset.i],p=a&&pasVan(a);if(!p)return;const tx=pasTekst(a,p);
  if(navigator.share)navigator.share({title:'Wedstrijd '+a.team,text:tx}).catch(()=>{});else if(window.vvwWhatsApp)vvwWhatsApp(tx);});
}

// ---------- opkomst vanuit de melding: #opkomst=<team-id>.<ev>[.ja|.nee] (tools/push-opkomst.mjs, knoppen in sw.js) ----------
// Tik op Ja in de melding: meteen aangemeld. Nee: eerst een reden kiezen, pas dan bewaard. Tik op de melding zelf (iPhone kent geen
// knoppen in een webmelding): dit venster met Ja en Nee. De reden is ook in de regels afgeschermd: alleen de speler zelf en de trainers.
const REDENEN=['Geblesseerd','Werk'],REDENMAX=80; // of zelf typen (Anders); firestore.rules: max 80 tekens
let opkDlg=null,opkV=null; // opkV = {id, ev, stap: laden|vraag|reden|ja|nee|inlog|geen|voorbij|fout, team, naam, uid, opnieuw}
const evDatum=ev=>{const m=/^[tw](\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(ev);return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]):null;};
function opkTeken(){
 const V=opkV;if(!V)return;
 if(!opkDlg){opkDlg=document.createElement('dialog');opkDlg.className='rs-dlg noprint';opkDlg.setAttribute('aria-labelledby','rsOpkT');document.body.appendChild(opkDlg);
  opkDlg.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)opkKlik(b.dataset.o,b.dataset.v);else if(e.target===opkDlg)opkDlg.close();});
  opkDlg.addEventListener('submit',e=>{e.preventDefault();const V=opkV,i=opkDlg.querySelector('#rsRed'),x=i?i.value.replace(/\s+/g,' ').trim():'';if(!V||!i)return;if(x.length<2){i.focus();return;}opkBewaar(V,'nee',x);});
  opkDlg.addEventListener('close',()=>{opkV=null;});}
 const d=evDatum(V.ev),knop=(o,t,k,v)=>'<button type="button" data-o="'+o+'"'+(v?' data-v="'+v+'"':'')+(k?' class="'+k+'"':'')+'>'+t+'</button>',sluit='<div class="rs-act">'+knop('sluit','Sluiten','rs-2')+'</div>';
 const janee='<div class="rs-jn">'+knop('ja','Ja, ik kom','rs-ja')+knop('nee','Nee','rs-nee')+'</div>';
 const S={laden:['Kom je naar de training?','<p class="rs-mut">Even geduld&hellip;</p>'],
  vraag:['Kom je naar de training?',janee],
  reden:['Waarom kom je niet?','<p class="rs-mut">Kies een reden, dan ben je afgemeld. Alleen jij en je trainer zien de reden.</p><div class="rs-act">'+REDENEN.map(r=>knop('reden',r,'',r)).join('')+knop('typ','Anders&hellip;')+'</div><div class="rs-act">'+knop('ja','Ik kom toch wel','rs-2')+'</div>'],
  typ:['Waarom kom je niet?','<form novalidate><label class="rs-mut" for="rsRed">Typ je reden. Alleen jij en je trainer zien die.</label><input id="rsRed" name="x" maxlength="'+REDENMAX+'" autocomplete="off" enterkeyhint="done" placeholder="Bijv. toetsweek"><div class="rs-act"><button type="submit">Meld me af</button>'+knop('nee','Terug','rs-2')+'</div></form>'],
  ja:['Fijn, je bent aangemeld','<div class="rs-act">'+knop('sluit','Klaar')+knop('nee','Toch niet','rs-2')+'</div>'],
  nee:['Je bent afgemeld','<p class="rs-mut">Reden: '+esc(V.reden||'')+'</p><p class="rs-mut">Alleen jij en je trainer zien dit.</p><div class="rs-act">'+knop('sluit','Klaar')+knop('ja','Ik kom toch wel','rs-2')+'</div>'],
  inlog:['Log eerst in','<p class="rs-mut">Log in, daarna geef je bij Mijn aan of je komt.</p><div class="rs-act">'+knop('inlog','Inloggen')+knop('sluit','Sluiten','rs-2')+'</div>'],
  geen:['Dit team hoort niet bij jouw account','<p class="rs-mut">Aan- en afmelden kan alleen als speler van dit team.</p>'+sluit],
  voorbij:['Deze training is al geweest',sluit],
  vervalt:['Deze training gaat niet door','<p class="rs-mut">Je hoeft je niet aan of af te melden.</p>'+sluit],
  fout:['Dat lukte niet','<p class="rs-mut">Je antwoord is niet bewaard. Heb je internet? Probeer het dan opnieuw.</p><div class="rs-act">'+knop('opnieuw','Probeer opnieuw')+knop('sluit','Sluiten','rs-2')+'</div>']}[V.stap];
 opkDlg.innerHTML='<div class="rs" aria-live="polite"><div><div class="rs-eb">'+esc(V.team||V.id.toUpperCase())+(d?' · '+esc(dagTekst(d))+' '+esc(hhmm(d)):'')+'</div><h3 id="rsOpkT" class="rs-groot">'+S[0]+'</h3></div><div>'+S[1]+'</div></div>';
 if(!opkDlg.open){try{opkDlg.showModal();}catch(e){opkDlg.setAttribute('open','');}}
}
function opkStap(V,stap){if(opkV!==V)return;V.stap=stap;opkTeken();}
async function opkBewaar(V,stat,reden){
 V.opnieuw=()=>opkBewaar(V,stat,reden);opkStap(V,'laden');
 try{await zetAanw(V.team,V.ev,V.uid,V.naam,stat,reden);V.reden=reden;opkStap(V,stat);}
 catch(e){opkStap(V,e&&e.status===401?'inlog':'fout');}
}
function opkKlik(o,w){
 const V=opkV;if(!V)return;
 if(o==='sluit')opkDlg.close();
 else if(o==='ja')opkBewaar(V,'ja','');
 else if(o==='nee')opkStap(V,'reden');
 else if(o==='typ'){opkStap(V,'typ');const i=opkDlg.querySelector('#rsRed');if(i)i.focus();}
 else if(o==='reden')opkBewaar(V,'nee',w);
 else if(o==='opnieuw'&&V.opnieuw)V.opnieuw();
 else if(o==='inlog'){opkDlg.close();if(window.vvwAcc&&vvwAcc.dlg)vvwAcc.dlg();}
}
async function opkOpen(id,ev,antw){
 const V=opkV={id,ev,stap:'laden'};opkTeken();V.opnieuw=()=>opkOpen(id,ev,antw);
 const d=evDatum(ev);if(!d||d.getTime()+90*60e3<Date.now())return opkStap(V,'voorbij');
 try{
  for(let i=0;i<50&&!(F()&&SV());i++)await new Promise(k=>setTimeout(k,200)); // bij een koude start laden suggestie.js en spelers.js nog
  const u=await F().user();if(!u)return opkStap(V,'inlog');
  const zoek=()=>(SV().mijnAanm()||[]).find(a=>a.id===id&&a.status==='ok'&&a.rol!=='ouder');
  let a=zoek();if(!a){await SV().laadMijn();a=zoek();}
  if(!a)return opkStap(V,navigator.onLine===false?'fout':'geen');
  V.uid=u.uid;V.team=a.team;V.naam=a.naam||voornaam()||'Speler';
  try{await SV().leesInfo(a.team);}catch(e){}
  if(vervallen(a.team).some(x=>x.v===ev))return opkStap(V,'vervalt');
 }catch(e){return opkStap(V,'fout');}
 if(opkV!==V)return;
 if(antw==='ja')opkBewaar(V,'ja','');else opkStap(V,antw==='nee'?'reden':'vraag');
}

// link uit een melding (#mijn of #opkomst=...): Mijn openen
function hash(){
 const m=/^#opkomst=([a-z0-9]{1,30})\.(t\d{12})(?:\.(ja|nee))?$/.exec(location.hash);if(!m&&location.hash!=='#mijn')return;
 // uit het adres halen, anders zou herladen het antwoord nog een keer bewaren
 try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
 setTimeout(()=>{try{if(typeof setView==='function'){setView('mijn');scrollTo(0,0);}}catch(e){}
  if(m)opkOpen(m[1],m[2],m[3]);},400);} // na setView: dat sluit open vensters (terug.js)
window.addEventListener('hashchange',hash);hash();

// ---------- stijl ----------
(function css(){
 if(document.getElementById('rsCss'))return;const s=document.createElement('style');s.id='rsCss';
 s.textContent='.rs{display:grid;gap:12px;margin:0 0 14px;min-width:0}.rs-k{border:1px solid var(--line);border-radius:16px;padding:14px 16px;background:var(--card);min-width:0}'
 +'.rs-hero{border-color:rgba(255,209,0,.55);background:linear-gradient(180deg,rgba(255,209,0,.07),transparent 70%),var(--card)}'
 +'.rs-weg{border-color:rgba(239,68,68,.5)}.rs-vvf{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}.rs .rs-focf .rs-sw{display:flex}'
 +'.rs h3{margin:0;font:800 18px/1.2 var(--disp);text-transform:none}.rs-groot{font-size:21px!important;text-transform:uppercase;letter-spacing:.01em;margin-top:4px!important}'
 +'.rs-kop{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 0 10px}.rs-kop>div{min-width:0}'
 +'.rs-eb{font:700 11.5px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}'
 +'.rs-mut{color:var(--mut);font-size:14px;margin:4px 0 0}.rs-rood{color:#ef4444}'
 +'.rs-bad{flex:none;display:inline-block;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700;background:var(--chip);color:var(--ink);white-space:nowrap}'
 +'.rs-acc{background:rgba(255,209,0,.16);color:var(--acc)}.rs-gr{background:rgba(34,197,94,.16);color:#22c55e}.rs-ro{background:rgba(239,68,68,.16);color:#ef4444}'
 +'.rs-tel{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}.rs-tel span{display:inline-flex;align-items:center;gap:6px;background:var(--chip);border-radius:10px;padding:7px 12px;font-weight:700;font-size:14px}'
 +'.rs i.g,.rs i.r,.rs i.o{display:inline-block;width:9px;height:9px;border-radius:50%;flex:none}.rs i.g{background:#22c55e}.rs i.r{background:#ef4444}.rs i.o{background:#f59e0b}'
 +'.rs-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 0}.rs-act button,.rs-jn button,.rs-jn a,.rs-prikf button,.rs-ttf button{border:0;border-radius:10px;background:var(--acc);color:#1d1d1b;font:700 14px var(--disp);padding:10px 14px;cursor:pointer;text-decoration:none;text-align:center}'
 +'.rs-act .rs-2,.rs-2b{background:var(--chip)!important;color:var(--ink)!important;border:1px solid var(--line)!important}.rs-vol{flex:1 1 100%;font-size:15px!important;padding:12px 14px!important}'
 +'.rs-chips{display:flex;flex-wrap:wrap;gap:8px}.rs-chip{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:7px 14px;font-weight:600;font-size:14.5px;cursor:pointer}.rs-chip small{color:var(--mut);font-weight:500;font-size:11.5px}'
 +'.rs-sets{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}.rs-sets button{border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:6px 14px;font-weight:700;font-size:14px}.rs-sets button[aria-pressed=true]{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}'
 +'.rs-veld{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:10px;border-radius:12px;background:#3f495f;border:2px solid #fff;border-top-width:4px;border-top-color:#ffd100}'
 +'.rs-vs{display:grid;justify-items:center;gap:1px;min-width:0;padding:8px 4px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(11,18,32,.55);color:#fff;cursor:pointer}.rs-vs.sel{outline:3px solid #ffd100;background:rgba(255,209,0,.2)}'
 +'.rs-vs small{font:800 10px var(--disp);letter-spacing:.1em;color:#ffd100}.rs-vs b{font:800 15px var(--disp);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rs-vs i,.rs-bank i{font-style:normal;font-size:11px;opacity:.75}'
 +'.rs-bank{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.rs-bank button{border:1px dashed var(--line);background:var(--chip);color:var(--ink);border-radius:999px;padding:6px 12px;font-weight:600;font-size:14px}.rs-bank button[aria-disabled=true]{opacity:.6}'
 +'.rs .rs-eb+.rs-bank,.rs-veld+.rs-eb{margin-top:10px}'
 +'.rs-2k{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}@media(min-width:760px){.rs-2k{grid-template-columns:repeat(2,minmax(0,1fr))}}'
 +'.rs-pin{border-radius:10px;padding:10px 12px;background:rgba(255,209,0,.08);border-left:3px solid var(--acc);margin:0 0 8px}.rs-pin:not(.vast){background:var(--chip);border-left-color:var(--line)}.rs-pin p{margin:0;font-size:14.5px;overflow-wrap:anywhere}.rs-pin small{display:block;color:var(--mut);font-size:14px;margin-top:4px}'
 +'.rs-pinb{display:flex;gap:6px;margin-top:6px}.rs-kl{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:5px 10px;font-size:14px;font-weight:600;cursor:pointer}.rs-kl.rs-1,.rs-kl[aria-pressed=true]{background:var(--acc);color:#1d1d1b;border-color:var(--acc)}'
 +'.rs-wk fieldset{border:0;margin:10px 0 0;padding:0;display:grid;gap:8px;min-width:0}.rs-wk2 h3{margin-top:18px}.rs-op{display:block;position:relative;cursor:pointer}.rs-op input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}.rs-op>span{display:block;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--chip)}.rs-op b{display:block;font-size:15.5px;line-height:1.3;font-weight:650}.rs-op small{display:block;font-size:14px;color:var(--mut);margin-top:2px}.rs-op input:checked+span{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}.rs-op input:focus-visible+span{outline:2px solid var(--acc);outline-offset:2px}.rs-wk [name=eigen]{width:100%;min-height:46px;padding:10px 14px;border-radius:12px}'
 +'.rs-prikf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.rs-prikf input[name=x]{flex:1 1 180px;min-width:0}.rs-sw{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600;cursor:pointer;flex:1 1 100%}'
 +'.rs input,.rs select,.rs textarea{font:inherit;font-size:16px;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);box-sizing:border-box;max-width:100%}.rs textarea{width:100%}'
 +'.rs-sw input{width:auto;accent-color:var(--acc)}'
 +'.rs-bar{margin:0 0 8px}.rs-bar>div{display:flex;justify-content:space-between;font-size:14px;font-weight:600;margin-bottom:4px}.rs-bar i{display:block;height:8px;border-radius:4px;background:var(--chip);overflow:hidden}.rs-bar em{display:block;height:100%;background:var(--acc)}'
 +'.rs-tip{display:inline-block;margin:8px 0 0;border-radius:999px;padding:5px 12px;font-size:14px;font-weight:700;background:rgba(245,158,11,.16);color:#f59e0b}'
 +'.rs-det summary{cursor:pointer;font-weight:650}.rs-det[open] summary{margin-bottom:8px}.rs-tt,.rs-tk{list-style:none;margin:0;padding:0;display:grid;gap:6px}.rs-tt li,.rs-tk li{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--chip)}'
 +'.rs-tt small,.rs-tk small{display:block;color:var(--mut);font-size:14px}.rs-tk em{color:#f59e0b;font-style:normal;font-weight:700}'
 +'.rs-opkr{padding:10px 0;border-top:1px solid var(--bd,rgba(127,127,127,.25))}.rs-opkt{display:flex;align-items:center;gap:10px;cursor:pointer}.rs-opkw{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 2px 2px}.rs-opkw input{width:72px;flex:none;margin:0}.rs-opkw select{width:auto;flex:none;margin:0}.rs-opkr small{display:block;margin-top:4px}.rs-ttf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}.rs-ttf input[name=z],.rs-ttf input[name=v]{grid-column:span 3}@media(min-width:620px){.rs-ttf{grid-template-columns:repeat(6,minmax(0,1fr))}.rs-ttf input[name=z]{grid-column:span 2}.rs-ttf input[name=v]{grid-column:span 1}}'
 +'.rs-focf{display:grid;gap:8px}.rs-focf label{display:grid;gap:4px;font-size:14px;font-weight:650}.rs-det{margin-top:12px}'
 +'.rs-jn{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.rs-jn .rs-ja,.rs-jn .rs-nee{background:var(--chip);color:var(--ink);border:1px solid var(--line)}.rs-jn .rs-ja[aria-pressed=true]{background:#22c55e;color:#06281c;border-color:#22c55e}.rs-jn .rs-nee[aria-pressed=true]{background:#ef4444;color:#fff;border-color:#ef4444}'
 +'.rs-chip{max-width:100%;overflow-wrap:anywhere;text-align:left}.rs-dlg{overflow-wrap:anywhere;width:min(420px,92vw);box-sizing:border-box;padding:20px;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink)}.rs-dlg::backdrop{background:rgba(0,0,0,.6)}.rs-dlg:focus{outline:0;box-shadow:none}.rs-dlg .rs{margin:0}.rs-dlg button{min-height:48px}.rs-dlg input{width:100%;box-sizing:border-box;margin:10px 0 0;font-size:16px}.rs-dlg .rs-jn .rs-ja{background:#22c55e;color:#06281c;border-color:#22c55e}'
 +'.mj .rs .rs-k>h3:first-child{margin-top:0}.rs-2k>:only-child{grid-column:1/-1}'
 +'.rs-red{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}.rs-red .rs-mut{flex:1 1 100%;margin:0}'
 +'.rs-opk{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:10px;margin-top:12px;border-top:1px solid var(--line)}.rs-opk b{font:800 20px var(--disp)}'
 +'.rs-pas{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 0}.rs-pas div{background:var(--chip);border-radius:10px;padding:8px 10px;min-width:0}.rs-pas span{display:block;font-size:11.5px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;font-weight:700}.rs-pas b{display:block;font-size:14px;overflow-wrap:anywhere}'
 +'.rs-kids{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.rs-ag{list-style:none;margin:0;padding:0;display:grid;gap:6px}.rs-ag li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;align-items:start;border-bottom:1px solid var(--line);padding:6px 0}.rs-ag li:last-child{border-bottom:0}.rs-ag b{font:700 14px var(--disp)}.rs-ag b small{display:block;color:var(--acc);font-size:14px}.rs-ag span small{color:var(--mut)}'
 +'.rs-sw2{position:relative;flex:none;width:48px;height:28px;cursor:pointer}.rs-sw2 input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}.rs-sw2 span{position:absolute;inset:0;border-radius:999px;background:var(--line);transition:.2s}.rs-sw2 span::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}.rs-sw2 input:checked+span{background:var(--acc)}.rs-sw2 input:checked+span::after{left:23px;background:#1d1d1b}.rs-sw2 input:focus-visible+span{outline:2px solid var(--acc);outline-offset:2px}'
 +'.rs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
 // rolwisselaar bovenaan Mijn (mijn.js rolSeg)
 +'.mj .rs-seg{display:flex;gap:4px;padding:4px;margin:0 0 12px;border-radius:14px;background:var(--chip);border:1px solid var(--line);min-width:0}'
 +'.mj .rs-seg button{flex:1 1 auto;min-width:0;border:0;border-radius:10px;background:none;color:var(--mut);font:700 14px var(--disp);padding:10px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}'
 +'.mj .rs-seg button[aria-pressed=true]{background:var(--acc);color:#1d1d1b}@media(max-width:440px){.mj .rs-seg button{font-size:14px;padding:9px 4px}}';
 document.head.appendChild(s);
})();

window.vvwRooster={trainerHtml,spelerHtml,ouderHtml,toontWed,koppel,eerstvolgende,komend,geweest,tijden,zetTijden,trainingGegeven,mijnTeams,meldingen:MELD,hangIn};
window.vvwTrainingGegeven=o=>trainingGegeven(o);
})();
