// team.js – gedeelde teamgegevens voor trainers van hetzelfde team (december 2026).
// De beheerder kiest bij #beheer > Trainers welk team iemand traint (rollen/<uid>: teams = team-id's, teamnamen = namen).
// Per team staat er één document in Firestore: teamdata/<team-id> (team-id = teamnaam zonder spaties, hoofdletters en
// clubnaam, bijv. "DS 3" -> ds3). Daarin, als JSON-tekst:
//   team       – het team uit Mijn team (mijn.js): niveau, spelers (voornamen), aanwezigheid, opstelling,
//                scoutingnotities per tegenstander (scout)
//   kaarten    – de spelervolgkaarten van dit team (leerlijn.js); verwijderde kaarten blijven 90 dagen als {id,weg:1,t}
//   trainingen – met het team gedeelde trainingen [{id,s:'m'|'s',naam,data,door,t}] (verwijderd: {id,weg:1,t})
//   trainers   – voornamen van de trainers van het team (zet alleen de beheerder), door – wie het laatst iets wijzigde.
// Alleen officiële trainers van dat team en de beheerder kunnen het lezen of wijzigen (tools/firestore.rules, teamdata).
// Op het apparaat blijft alles ook staan (vvw.mijnteam, vvw.spelervolg), zodat Mijn team zonder internet werkt.
// Samenvoegen: per veld van het team een drieweg-vergelijking met de laatst gezien versie (vvw.teamdata.basis),
// kaarten en trainingen per id (nieuwste t wint).
(function(){
'use strict';
const COL='teamdata',TK='vvw.teams.toegewezen',MT='vvw.mijnteam',VK='vvw.spelervolg',BK='vvw.teamdata.basis',TRK='vvw.teamtrainingen',WK='vvw.teamkaartweg',MAXT=5;
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
const J=x=>JSON.stringify(x===undefined?null:x);
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const zelfde=(a,b)=>!!teamId(a)&&teamId(a)===teamId(b);
const OUD=90*864e5; // verwijderde kaarten en trainingen 90 dagen onthouden, zodat ze niet terugkomen van een ander apparaat
const naamIk=()=>{try{return localStorage.getItem('vvw.account.naam')||'';}catch(e){return '';}};
let info={},bezig=null,timer=null,laatst=0,gewijzigd=false;

// teams die de beheerder aan mij heeft gekoppeld (account.js zet ze bij het ophalen van de rol)
function toegewezen(){const a=get(TK,[]);return Array.isArray(a)?a.filter(x=>typeof x==='string'&&teamId(x)).slice(0,10):[];}
const parse=(f,k,d)=>{try{return f&&f[k]&&f[k].stringValue?JSON.parse(f[k].stringValue):d;}catch(e){return d;}};

// per id samenvoegen: nieuwste t wint; verwijderd (weg) telt mee zolang het niet ouder is dan 90 dagen
function perId(a,b){const m=new Map();[].concat(a||[],b||[]).forEach(x=>{if(!x||!x.id)return;const y=m.get(x.id);if(!y||(x.t||0)>(y.t||0)||((x.t||0)===(y.t||0)&&x.weg&&!y.weg))m.set(x.id,x);});
 const nu=Date.now();return [...m.values()].filter(x=>!x.weg||nu-(x.t||0)<OUD).sort((x,y)=>(y.t||0)-(x.t||0));}

// drieweg: b = laatst gezien, l = dit apparaat, r = online
function drieweg(b,l,r){
 if(!r)return l;if(!l)return r;b=b||{};
 const uit={},keys=new Set(Object.keys(l).concat(Object.keys(r)));
 keys.forEach(k=>{
  const lb=J(l[k])===J(b[k]),rb=J(r[k])===J(b[k]);
  if(lb)uit[k]=r[k];else if(rb)uit[k]=l[k];
  else if(k==='spelers'){const B=new Set((b.spelers||[]).map(x=>String(x).toLowerCase()));const R=(r.spelers||[]),L=(l.spelers||[]);
   const wegL=[...B].filter(x=>!L.some(y=>String(y).toLowerCase()===x)),wegR=[...B].filter(x=>!R.some(y=>String(y).toLowerCase()===x));
   const s=[];R.concat(L).forEach(x=>{const lx=String(x).toLowerCase();if(!s.some(y=>String(y).toLowerCase()===lx)&&!wegL.includes(lx)&&!wegR.includes(lx))s.push(x);});uit[k]=s.slice(0,30);}
  else if(k==='aanw'){const per=A=>{const m={};(Array.isArray(A)?A:[]).forEach(x=>{if(x&&typeof x.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&Array.isArray(x.s))m[x.d]=x;});return m;};const B=per(b.aanw),L=per(l.aanw),R=per(r.aanw),d=new Set(Object.keys(L).concat(Object.keys(R)));
   const s=[];d.forEach(x=>{const lv=L[x],rv=R[x],bv=B[x];
    if(bv&&(!lv||!rv))return; // ergens verwijderd
    if(!rv){s.push(lv);return;}if(!lv){s.push(rv);return;}
    if(J(lv)===J(bv)){s.push(rv);return;}if(J(rv)===J(bv)){s.push(lv);return;}
    const n=new Set(rv.s.concat(lv.s));s.push(Object.assign({},rv,lv,{s:[...n]}));});
   uit[k]=s.sort((p,q)=>p.d.localeCompare(q.d)).slice(-60);}
  else if(k==='scout'){ // scoutingnotities per tegenstander: de nieuwste notitie wint (leeg = verwijderd)
   const m=Object.assign({},r.scout||{});Object.keys(l.scout||{}).forEach(q=>{const v=l.scout[q];if(v&&(!m[q]||(v.t||0)>(m[q].t||0)))m[q]=v;});uit[k]=m;}
  else uit[k]=(l.t||0)>=(r.t||0)?l[k]:r[k];
 });
 return uit;
}

// kaarten: van dit apparaat die van dit team, samen met wat online staat
function kaartenSamen(naam,online){
 const all=get(VK,[]);const L=(Array.isArray(all)?all:[]).filter(k=>k&&k.id);
 const wegL=(get(WK,[])||[]).filter(x=>x&&x.id&&zelfde(x.team,naam)).map(x=>({id:x.id,weg:1,t:x.t}));
 const mijn=L.filter(k=>zelfde(k.team,naam)||online.some(o=>o.id===k.id));
 let M=perId(online,mijn.concat(wegL));
 // een kaart die naar een ander team is verplaatst: hier als verwijderd onthouden
 M=M.map(k=>!k.weg&&!zelfde(k.team,naam)?{id:k.id,weg:1,t:k.t||Date.now()}:k);
 // terug naar dit apparaat: nieuwere kaarten erbij, verwijderde weg (alleen als ze nog bij dit team horen en niet nieuwer zijn)
 const byId=new Map(L.map(k=>[k.id,k]));let anders=false;
 M.forEach(k=>{const x=byId.get(k.id);
  if(k.weg){if(x&&zelfde(x.team,naam)&&(x.t||0)<=(k.t||0)){byId.delete(k.id);anders=true;}return;}
  if(!x||(k.t||0)>(x.t||0)){byId.set(k.id,k);anders=true;}});
 return {M,lokaal:anders?[...byId.values()]:null};
}

// de keuze bij Mijn is een plek in de lijst. Verandert de volgorde (gedeelde teams gaan voor), dan schuift de keuze mee met het team;
// anders springt Mijn uit zichzelf naar een ander team. Aanroepen vlak vóór het bewaren van de nieuwe lijst.
function keuzeMee(L2){
 try{const k=localStorage.getItem('vvw.mijnteam.keuze'),x=k!==null&&get(MT,[])[+k];if(!x)return;
  const i=L2.findIndex(y=>y&&zelfde(y.team,x.team)),n=i<0?0:i;if(n===+k)return;
  localStorage.setItem('vvw.mijnteam.keuze',String(n));if(window.vvwMijnKeuze)vvwMijnKeuze(n);}catch(e){}
}
window.vvwTeamKeuze=keuzeMee;
async function syncTeam(F,naam,u){
 const id=teamId(naam),basis=get(BK,{}),trAll=get(TRK,{});
 const doc=await F.lees(COL,id),f=(doc&&doc.fields)||{};
 const rT=parse(f,'team',null),rK=parse(f,'kaarten',[]),rTr=parse(f,'trainingen',[]),trainers=parse(f,'trainers',[]);
 // team
 const lijst=get(MT,[]).filter(x=>x&&typeof x.team==='string'&&x.team);let i=lijst.findIndex(x=>zelfde(x.team,naam));
 let lT=i>=0?Object.assign({},lijst[i]):null;if(lT)delete lT.gid;
 let T=drieweg(basis[id],lT,rT)||{team:naam,niv:'',spelers:[],t:Date.now()};
 T.team=(rT&&rT.team)||naam;
 // kaarten en trainingen
 const K=kaartenSamen(naam,Array.isArray(rK)?rK:[]);
 const Tr=perId(Array.isArray(rTr)?rTr:[],trAll[id]||[]);
 // op dit apparaat zetten
 const nieuw=Object.assign({},T,{gid:id});
 if(i>=0)lijst[i]=nieuw;else lijst.unshift(nieuw);
 // gedeelde teams eerst; maximaal 5 teams
 const L2=lijst.filter(x=>x.gid).concat(lijst.filter(x=>!x.gid)).slice(0,MAXT);
 const voor=J(get(MT,[]));keuzeMee(L2);put(MT,L2);
 if(K.lokaal){put(VK,K.lokaal);try{if(window.vvwLeerlijn&&vvwLeerlijn.herlaad)vvwLeerlijn.herlaad(true);}catch(e){}}
 trAll[id]=Tr;put(TRK,trAll);
 put(WK,(get(WK,[])||[]).filter(x=>!zelfde(x.team,naam)||!K.M.some(k=>k.id===x.id&&k.weg)));
 // online bijwerken als er iets anders is
 const fields={naam:{stringValue:String(T.team).slice(0,40)},team:{stringValue:J(T)},kaarten:{stringValue:J(K.M)},trainingen:{stringValue:J(Tr)},
  door:{stringValue:(naamIk()||String(u.naam||'').split(/\s+/)[0]||'').slice(0,60)},tijd:{timestampValue:new Date().toISOString()}};
 if(!doc||J(rT)!==J(T)||J(rK)!==J(K.M)||J(rTr)!==J(Tr)){
  await F.schrijf(COL,id,fields,['naam','team','kaarten','trainingen','door','tijd']);
  info[id]={trainers,door:fields.door.stringValue,tijd:Date.now()};
 }else info[id]={trainers,door:(f.door&&f.door.stringValue)||'',tijd:f.tijd?Date.parse(f.tijd.timestampValue):0};
 basis[id]=T;put(BK,basis);
 return voor!==J(L2);
}

// teams die niet meer aan mij gekoppeld zijn: uit Mijn team halen (de kaarten blijven op dit apparaat)
function opruimen(){
 const ids=new Set(toegewezen().map(teamId));const L=get(MT,[]);if(!Array.isArray(L))return false;
 const L2=L.filter(x=>!(x&&x.gid&&!ids.has(x.gid)));if(L2.length===L.length)return false;
 keuzeMee(L2);put(MT,L2);const b=get(BK,{}),t=get(TRK,{});Object.keys(b).forEach(k=>{if(!ids.has(k))delete b[k];});Object.keys(t).forEach(k=>{if(!ids.has(k))delete t[k];});put(BK,b);put(TRK,t);
 return true;
}

async function sync(){
 if(bezig)return bezig;
 bezig=(async()=>{
  const F=window.vvwFire;let anders=opruimen();
  if(!F)return;const u=await F.user().catch(()=>null);if(!u)return;
  for(const n of toegewezen()){
   try{if(await syncTeam(F,n,u))anders=true;info[teamId(n)]=Object.assign(info[teamId(n)]||{},{fout:''});}
   catch(e){info[teamId(n)]=Object.assign(info[teamId(n)]||{},{fout:e&&e.status===403?'Geen toegang tot de gedeelde gegevens van dit team (vraag de beheerder).':'Delen met je team lukt nu niet (geen internet?). Wat je hier doet, staat op dit apparaat.'});}
  }
  laatst=Date.now();
  if(anders){try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}}
 })().finally(()=>{bezig=null;try{if(window.mijnVerversen)mijnVerversen();}catch(e){}try{if(window.vvwHomeTeken)vvwHomeTeken();}catch(e){}try{keuzeVeld();}catch(e){}});
 return bezig;
}
// na een wijziging op dit apparaat: even wachten (meerdere tikken achter elkaar) en dan delen
function wijzig(){if(!toegewezen().length)return;gewijzigd=true;clearTimeout(timer);timer=setTimeout(async()=>{timer=null;if(bezig)await bezig;sync();},1500);}
// wijziging meteen delen in plaats van na 1,5 s. true = gedeeld, false = lukte niet, null = er was niets te delen (VVW.online in util.js)
async function nu(){
 if(!gewijzigd)return null;gewijzigd=false;const wacht=!!timer,v=laatst;clearTimeout(timer);timer=null;
 while(bezig)await bezig;
 if(wacht)await sync();
 return (!wacht||laatst>v)&&!toegewezen().some(n=>(info[teamId(n)]||{}).fout);}

// een training delen met het team (kopie van de bewaarde training)
function deel(id,s,data){
 if(!data)return false;const all=get(TRK,{}),L=all[id]||[];
 const naam=String(data.name||'Training').slice(0,80);data=Object.assign({},data);delete data.tid;delete data.tteam;
 const x={id:'tr'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),s,naam,data,door:naamIk(),t:Date.now()};
 all[id]=[x].concat(L);put(TRK,all);wijzig();return x.id;
}
function weg(id,trId){const all=get(TRK,{}),L=all[id]||[];all[id]=L.map(x=>x.id===trId?{id:x.id,weg:1,t:Date.now()}:x);put(TRK,all);wijzig();}
// een gedeelde training openen: als kopie bij mijn bewaarde trainingen zetten (of de kopie die er al staat) en openen
function open(id,trId){
 const x=((get(TRK,{})[id])||[]).find(y=>y.id===trId&&!y.weg);if(!x||!window.vvwOpenTraining)return;
 const k=x.s==='m'?'vvw.trainingen':'vvw.senioren.bewaard',max=x.s==='m'?50:20,a=get(k,[]);const L=Array.isArray(a)?a:[];
 let i=L.findIndex(y=>y&&y.tid===x.id);
 if(i<0){L.unshift(Object.assign({},x.data,{tid:x.id,t:Date.now()}));put(k,L.slice(0,max));i=0;
  try{if(x.s==='m'&&typeof savedUI==='function')savedUI();if(x.s==='s'&&window.senSavedUI)senSavedUI();}catch(e){}
  try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}}
 vvwOpenTraining(x.s,i);
}
// ---- bij het bewaren van een training: "Voor team" ----
// Naast het bewaarveld (Mini's: #sname, Jeugd & Senioren: #s_name) staat een keuzelijst met je gedeelde teams. Kies je een team,
// dan wordt de training na Bewaar meteen met de andere trainers van dat team gedeeld (Mijn team > Trainingen).
// Standaard staat het team klaar dat je bij Mijn team gekozen hebt (als dat gedeeld is), anders je eerste gedeelde team.
const VELD=[['sname','tmKeuzeM'],['s_name','tmKeuzeS']];
const gedeeld=()=>{const a=get(MT,[]);return Array.isArray(a)?a.filter(x=>x&&x.gid&&x.team):[];};
function standaard(){const a=get(MT,[]),G=gedeeld();let k=0;try{k=+(localStorage.getItem('vvw.mijnteam.keuze')||0);}catch(e){}
 const x=Array.isArray(a)?a[k]:null;return x&&x.gid?x.gid:(G[0]?G[0].gid:'');}
let gekozen={}; // keuze per bewaarveld zolang de pagina open is
function keuzeVeld(){
 const G=gedeeld();
 VELD.forEach(([inp,sid])=>{const i=document.getElementById(inp);if(!i)return;let sel=document.getElementById(sid);
  if(!G.length){if(sel&&sel.closest('.tm-keuze'))sel.closest('.tm-keuze').remove();return;}
  const opts='<option value="">Alleen voor mij</option>'+G.map(x=>'<option value="'+x.gid+'">'+String(x.team).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</option>').join('');
  if(!sel){const w=document.createElement('label');w.className='tm-keuze';w.style.cssText='display:flex;gap:8px;align-items:center;margin:6px 0 0;font-size:14px;font-weight:600';
   w.innerHTML='&#128101; Delen met team <select id="'+sid+'" style="width:auto;flex:0 1 auto"></select>';
   const r=i.closest('.row')||i.parentNode;r.parentNode.insertBefore(w,r.nextSibling);sel=w.querySelector('select');
   sel.onchange=()=>{gekozen[sid]=sel.value;};}
  if(sel.dataset.o!==opts){sel.innerHTML=opts;sel.dataset.o=opts;}
  const v=sid in gekozen?gekozen[sid]:standaard();if(sel.value!==v&&[...sel.options].some(o=>o.value===v))sel.value=v;});
}
let kvT=0;new MutationObserver(ms=>{if(kvT||VVW.alleenAnim(ms))return;kvT=setTimeout(()=>{kvT=0;keuzeVeld();},200);}).observe(document.documentElement,{childList:true,subtree:true});
// voor een team (stappen.js: "Voor welk team?"): dat team klaarzetten bij Jeugd & Senioren, of "Alleen voor mij" als het geen gedeeld team is
function kies(s,naam){const sid=s==='m'?'tmKeuzeM':'tmKeuzeS',x=gedeeld().find(y=>zelfde(y.team,naam));gekozen[sid]=x?x.gid:'';keuzeVeld();}
// na Bewaar (app.js saveCur, senioren-app.js senSave): de net bewaarde training (bovenaan de lijst) delen met het gekozen team
function naBewaren(s){
 const sel=document.getElementById(s==='m'?'tmKeuzeM':'tmKeuzeS'),id=sel&&sel.value;if(!id)return '';
 const G=gedeeld().find(x=>x.gid===id);if(!G)return '';
 const k=s==='m'?'vvw.trainingen':'vvw.senioren.bewaard',a=get(k,[]);if(!Array.isArray(a)||!a[0])return '';
 const tid=deel(id,s,Object.assign({},a[0]));if(!tid)return '';
 a[0].tid=tid;a[0].tteam=G.team;put(k,a);try{if(window.vvwAcc)vvwAcc.bewaard();}catch(e){}
 try{if(typeof toast==='function')setTimeout(()=>toast('Bewaard en gedeeld met de trainers van '+G.team),50);}catch(e){}
 return G.team;
}

// een spelervolgkaart is verwijderd (leerlijn.js): bij het team ook als verwijderd zetten
function kaartWeg(k){if(!k||!k.id||!toegewezen().some(n=>zelfde(n,k.team)))return;const L=get(WK,[]);L.push({id:k.id,team:k.team,t:Date.now()});put(WK,L.slice(-200));wijzig();}

window.vvwTeam={nu,
 sync,wijzig,deel,weg,open,kaartWeg,toegewezen,teamId,kies,naBewaren,keuzeVeld,
 trainingen:id=>((get(TRK,{})[id])||[]).filter(x=>!x.weg),
 info:id=>info[id]||{},
 // eens per minuut opnieuw ophalen zolang Mijn open staat (zie mijn.js)
 vers:()=>{if(Date.now()-laatst>60e3)sync();}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&toegewezen().length&&Date.now()-laatst>60e3)sync();});
if(toegewezen().length)setTimeout(sync,1500);
})();
