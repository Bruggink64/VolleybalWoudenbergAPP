// seizoen.js – seizoenswissel in Beheer (december 2026).
// De beheerder zet alle leden in één keer over naar hun nieuwe team: per team (of per persoon) kiezen, de lijst controleren,
// en dan pas overzetten. Alle openstaande uitnodigings-, speler- en ouder-links vervallen; terugdraaien kan op hetzelfde apparaat.
// Geen eigen Firestore-regels: het zijn dezelfde wijzigingen die de beheerder bij Mensen per persoon doet (teamspeler, rollen,
// uitnodigingen, spelerlinks). Het tabblad staat in suggestie.js, dat ook de verbinding levert (B, zie beheer()).
// Wat bij het team hoort (opstelling, prikbord, spelervolgkaarten, scores) blijft bij het team.
//
// Per persoon: van = de aanmeldingen (teamspeler, status ok) nu, naar = straks; rolVan/rolNaar = de teams als trainer.
// Eén persoon gaat in één schrijfactie. Alleen als een nieuw document hetzelfde id heeft als een bestaand (ouder: kind A van MC 1 naar
// MB 1, kind B van MB 1 naar MA 1) zijn het er twee: de regels staan overschrijven niet toe, dus eerst wissen en dan maken.
// Elke schrijfactie komt met een regel in het logboek van Beheer (B.log). Alleen de beheerder zelf ziet dit tabblad, de tweede beheerder niet.
// Het wissellogboek (LOG, op dit apparaat) houdt bij wat er moet gebeuren, zodat een afgebroken wissel verder kan en terug kan.
(function(){
'use strict';
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
const jeugd=n=>/^(m[a-d]|j[a-d]|x[a-d]|n[0-9]|l[0-9]|cmv)[0-9]{0,3}$/.test(teamId(n)); // zelfde als jeugdTeam in tools/firestore.rules
const laag=s=>String(s||'').trim().toLowerCase(),eerste=s=>laag(s).split(/\s+/)[0];
const DOOR='Seizoenswissel',STOP='-',BLIJF='=';

// ---------- rekenen (los van scherm en database; tools/test-seizoen.mjs) ----------
// d = {tr:[{id,naam,officieel,teams}], sp:[{id,team,teamnaam,naam,uid,status,rol,kind,nr}], ik}
// rijen: één per persoon per team per rol
function rijen(d){
 const R=[],namen=new Map(d.tr.map(t=>[t.id,t.naam||t.email||'']));
 d.sp.filter(x=>x.status==='ok'&&x.uid).forEach(x=>R.push({k:x.id,uid:x.uid,rol:x.rol==='ouder'?'ouder':'speler',team:x.teamnaam||x.team,tid:x.team,naam:namen.get(x.uid)||x.naam||'(geen naam)',vn:x.naam||'',kind:x.kind||'',doc:x}));
 d.tr.filter(t=>t.officieel||t.id===d.ik).forEach(t=>(t.teams||[]).forEach(n=>R.push({k:'T|'+t.id+'|'+teamId(n),uid:t.id,rol:'trainer',team:n,tid:teamId(n),naam:t.naam||t.email||'(geen naam)'})));
 return R;
}
// het kind van een ouder in hetzelfde team, als dat zelf een account heeft (alleen als er precies één met die voornaam is)
function kindRij(r,R){if(r.rol!=='ouder'||!r.kind)return null;const K=R.filter(x=>x.rol==='speler'&&x.tid===r.tid&&eerste(x.vn)===eerste(r.kind));return K.length===1?K[0]:null;}
// c = {t:{team-id: keuze}, p:{rij: keuze}}; keuze = teamnaam, STOP, BLIJF of leeg (persoon: volgt het team)
// Een trainer gaat niet vanzelf met zijn team mee; een ouder volgt zijn kind.
function doel(r,c,R){
 const p=c.p[r.k];let v=p||'';
 if(!v&&r.rol==='trainer')v=BLIJF;
 if(!v){const kr=kindRij(r,R);if(kr&&c.p[kr.k])v=c.p[kr.k];}
 if(!v)v=c.t[r.tid]||BLIJF;
 if(v===BLIJF||teamId(v)===r.tid)return {team:r.team};
 if(v===STOP)return {team:''};
 if(r.rol==='ouder'&&!jeugd(v))return {team:'',senior:v}; // ouders bestaan alleen bij jeugd en mini's
 return {team:v};
}
const docSleutel=x=>[x.team,x.rol==='ouder'?'ouder':'speler',laag(x.kind)].join('|');
function plan(d,c){
 const R=rijen(d),P=new Map(),fouten=[];
 const van=u=>{if(!P.has(u))P.set(u,{uid:u,naam:'',van:[],naar:[],rolVan:null,rolNaar:null,stappen:[]});return P.get(u);};
 R.forEach(r=>{
  const p=van(r.uid),z=doel(r,c,R),id=teamId(z.team);p.naam=p.naam||r.naam;
  const st={rol:r.rol,kind:r.kind||'',van:r.team,naar:z.team,senior:z.senior||'',anders:id!==r.tid};p.stappen.push(st);
  if(r.rol==='trainer'){
   const t=d.tr.find(x=>x.id===r.uid);if(!p.rolVan){p.rolVan={off:!!t.officieel,teams:[...t.teams]};p.rolNaar={off:!!t.officieel,teams:[]};}
   if(z.team&&!p.rolNaar.teams.some(n=>teamId(n)===id))p.rolNaar.teams.push(z.team);return;}
  const x=r.doc,o={team:x.team,teamnaam:x.teamnaam||x.team,naam:x.naam||'Lid',rol:r.rol,kind:x.kind||'',nr:r.rol==='speler'?x.nr||'':''};
  p.van.push(o);if(!z.team)return;
  const n=Object.assign({},o,{team:id,teamnaam:st.anders?String(z.team).slice(0,40):o.teamnaam}),al=p.naar.find(y=>y.team===id);
  if(!al){p.naar.push(n);return;}
  // twee aanmeldingen van dezelfde persoon in hetzelfde nieuwe team: er kan er maar één zijn
  if(al.rol!==n.rol)fouten.push(p.naam+' komt als speler én als ouder in '+z.team+'. Kies voor één van de twee een ander team of Stopt.');
  else if(n.rol==='ouder'&&laag(al.kind)!==laag(n.kind)){al.kind=[al.kind,n.kind].filter(Boolean).join(' en ');
   if(al.kind.length>40)fouten.push('De namen van de kinderen van '+p.naam+' in '+z.team+' zijn samen te lang. Regel deze ouder bij Mensen.');}
 });
 const L=[...P.values()].filter(p=>{
  // geen team meer als trainer: dan ook geen officiële trainer meer (behalve de beheerder zelf)
  if(p.rolNaar&&!p.rolNaar.teams.length&&p.uid!==d.ik)p.rolNaar.off=false;
  const spA=p.van.map(docSleutel).sort().join()!==p.naar.map(docSleutel).sort().join(),rolA=!!p.rolVan&&p.rolVan.teams.map(teamId).join()!==p.rolNaar.teams.map(teamId).join();
  if(!rolA){p.rolVan=p.rolNaar=null;}
  if(!spA){p.van=[];p.naar=[];}
  p.stappen=p.stappen.filter(s=>s.anders);return spA||rolA;});
 return {L,fouten,sleutel:JSON.stringify(L.map(p=>[p.uid,p.van,p.naar,p.rolVan,p.rolNaar]).sort())};
}
const omgekeerd=L=>L.map(p=>Object.assign({},p,{van:p.naar,naar:p.van,rolVan:p.rolNaar,rolNaar:p.rolVan}));
// wat er voor één persoon nog moet gebeuren, gerekend vanaf wat er nu echt staat (live = al zijn teamspeler-documenten, ook wachtend):
// wis = weg, dub = eerst weg en dan opnieuw maken, zet = maken
function stappen(p,live){
 const doet=new Map(p.naar.map(x=>[x.team,x])),nu=new Map(live.map(x=>[x.team,x])),goed=x=>{const y=nu.get(x.team);return !!y&&y.status==='ok'&&docSleutel(y)===docSleutel(x);};
 const zet=p.naar.filter(x=>!goed(x)),wis=p.van.filter(x=>!doet.has(x.team)&&nu.has(x.team)).map(x=>x.team),dub=zet.filter(x=>nu.has(x.team)).map(x=>x.team);
 return {wis,dub,zet};
}
// staat iemand er nog precies zo bij als in deze lijst (voor terugdraaien: intussen door iemand anders gewijzigd = overslaan)
const zoals=(A,live)=>A.every(x=>live.some(y=>y.status==='ok'&&docSleutel(y)===docSleutel(x)));
// namen van vertrokken spelers uit de spelerslijst van het oude team (teamdata.team.spelers), behalve als er nog een speler met die naam is
function zonderNamen(spelers,weg,blijft){const w=new Set(weg.map(laag)),b=new Set(blijft.map(laag));return (Array.isArray(spelers)?spelers:[]).filter(n=>!w.has(laag(n))||b.has(laag(n)));}
const REKEN={teamId,jeugd,rijen,doel,plan,omgekeerd,stappen,zoals,zonderNamen,DOOR,STOP,BLIJF};
if(typeof window==='undefined'){globalThis.vvwSeizoenReken=REKEN;return;}

// ---------- scherm ----------
const esc=VVW.esc,CK='vvw.seizoen.keuze',LOG='vvw.seizoen.log';
const keuze=()=>{const x=VVW.get(CK,null)||{};return {t:x.t||{},p:x.p||{},extra:Array.isArray(x.extra)?x.extra:[]};};
const bewaar=c=>VVW.put(CK,c);
const log=()=>{const x=VVW.get(LOG,null);return x&&Array.isArray(x.L)?x:null;};
// het logboek is de enige weg terug: lukt bewaren niet, dan ook niet beginnen
const zetLog=x=>{try{localStorage.setItem(LOG,JSON.stringify(x));return true;}catch(e){return false;}};
let stap='kies',bezig=null,open=new Set(),links=null,verschil='';
const datum=t=>new Date(t).toLocaleString('nl-NL',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
const mv=(n,e,m)=>n+' '+(n===1?e:m);
const data=B=>({tr:B.tr(),sp:B.sp(),ik:B.ik()});
const css=document.createElement('style');
css.textContent='.szt{border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:0 0 10px}.szt.an{border-color:var(--acc)}'
+'.szr{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding:7px 0}.szr>span:first-child{flex:1 1 170px;min-width:0}.szr b{color:var(--ink)}.szr small{display:block;color:var(--mut);font-size:12.5px}'
+'.sgd .szr select,.sgd .szr input{width:auto;flex:0 1 210px;min-width:0;font-size:14px;min-height:40px}.szt details .szr{border-top:1px solid var(--line)}.szt summary{cursor:pointer;color:var(--mut);font-size:13.5px;padding:8px 0;min-height:24px}'
+'.szk h3{font-size:17px;margin:0 0 4px}.szk ul{list-style:none;margin:0;padding:0}.szk li{padding:6px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}.szk li small{color:var(--mut)}'
+'.szb{height:10px;border-radius:9px;background:var(--chip);overflow:hidden;margin:10px 0}.szb i{display:block;height:100%;background:var(--acc)}'
+'.szf{position:sticky;bottom:0;background:var(--card);padding:12px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--line)}';
document.head.appendChild(css);

function opties(B,c,huidig,extra){
 const m=new Map();B.teams().concat(c.extra).forEach(n=>{const id=teamId(n);if(id&&!m.has(id))m.set(id,n);});
 if(huidig&&![STOP,BLIJF].includes(huidig)&&!m.has(teamId(huidig)))m.set(teamId(huidig),huidig);
 return extra.map(([v,t])=>'<option value="'+esc(v)+'"'+(v===huidig?' selected':'')+'>'+esc(t)+'</option>').join('')
  +'<optgroup label="Naar team">'+[...m].sort((a,b)=>String(a[1]).localeCompare(String(b[1]),'nl',{numeric:true})).map(([id,n])=>'<option value="'+esc(n)+'"'+(huidig&&teamId(huidig)===id?' selected':'')+'>'+esc(n)+'</option>').join('')+'</optgroup><option value="__ander">Andere teamnaam&hellip;</option>';
}
const rolTekst=r=>r.rol==='ouder'?'ouder'+(r.kind?' van '+r.kind:''):r.rol;
function kiesHtml(B){
 const d=data(B),c=keuze(),R=rijen(d),G=new Map(),wacht=d.sp.filter(x=>x.status==='nieuw').length,P=plan(d,c);
 R.forEach(r=>{if(!G.has(r.tid))G.set(r.tid,{id:r.tid,naam:r.team,l:[]});G.get(r.tid).l.push(r);});
 const L=[...G.values()].sort((a,b)=>jeugd(a.naam)-jeugd(b.naam)||String(a.naam).localeCompare(String(b.naam),'nl',{numeric:true}));
 const ord={speler:0,ouder:1,trainer:2};
 return '<p class="sgsub">Kies per team waar de spelers volgend seizoen spelen. Gaat iemand ergens anders heen, open dan het team en kies het bij die persoon. Er verandert nog niets: je controleert eerst de hele lijst. Je keuzes blijven op dit apparaat staan, dus je kunt later verder.</p>'
  +'<p class="sgsub">Ouders gaan met hun kind mee. <b>Trainers blijven bij hun team</b>, tenzij je bij de trainer iets anders kiest. Opstelling, prikbord en spelervolgkaarten blijven bij het team.</p>'
  +(wacht?'<div class="sgx"><b>'+mv(wacht,'aanmelding wacht','aanmeldingen wachten')+' nog op akkoord</b><p>Die gaan niet mee. Handel ze eerst af bij Aanmeldingen spelers.</p></div>':'')
  +(L.length?L.map(g=>{const t=c.t[g.id]||'',n=x=>g.l.filter(r=>r.rol===x).length,eigen=g.l.filter(r=>c.p[r.k]).length,sp=n('speler')+n('ouder');
   return '<section class="szt'+(t||eigen?' an':'')+'"><div class="szr"><span><b>'+esc(g.naam)+'</b><small>'+[[n('speler'),'speler','spelers'],[n('ouder'),'ouder','ouders'],[n('trainer'),'trainer','trainers']].filter(x=>x[0]).map(x=>mv(...x)).join(' · ')+'</small></span>'
    +(sp?'<select data-szt="'+esc(g.id)+'" aria-label="Nieuw team voor de spelers van '+esc(g.naam)+'">'+opties(B,c,t,[['','Blijft '+g.naam],[STOP,'Hele team stopt']])+'</select>':'')+'</div>'
    +'<details data-szo="'+esc(g.id)+'"'+(open.has(g.id)?' open':'')+'><summary>Per persoon'+(eigen?' ('+eigen+' apart gekozen)':'')+'</summary>'
    +g.l.sort((a,b)=>ord[a.rol]-ord[b.rol]||a.naam.localeCompare(b.naam,'nl',{numeric:true})).map(r=>{const v=c.p[r.k]||'',z=doel(r,Object.assign({},c,{p:Object.assign({},c.p,{[r.k]:''})}),R).team;
     return '<div class="szr"><span><b>'+esc(r.naam)+'</b><small>'+esc(rolTekst(r))+'</small></span><select data-szp="'+esc(r.k)+'" aria-label="Nieuw team voor '+esc(r.naam)+'">'
      +opties(B,c,v,[['',r.rol==='trainer'?'Blijft '+r.team:z?(teamId(z)===r.tid?'Blijft '+z:'Mee naar '+z):'Stopt (met het team)']].concat(r.rol==='trainer'?[]:[[BLIJF,'Blijft zelf bij '+r.team]],[[STOP,r.rol==='trainer'?'Stopt als trainer van '+r.team:'Stopt']]))+'</select></div>';}).join('')+'</details></section>';}).join('')
   +'<div class="szf"><button type="button" class="sgo" data-szn'+(P.L.length?'':' disabled')+'>Lijst controleren</button><span class="sgsub" style="margin:0">'+(P.L.length?mv(P.L.length,'persoon verandert','personen veranderen'):'Nog niets gekozen')+'</span>'+(P.L.length?'<button type="button" class="lnk" data-szw>Keuzes wissen</button>':'')+'</div>'
   :'<p class="sgsub">Er staat nog niemand in een team.</p>');
}
function controleHtml(B){
 const d=data(B),P=plan(d,keuze()),G=new Map(),stop=[];
 P.L.forEach(p=>p.stappen.forEach(s=>{const x={p,s};if(!s.naar){stop.push(x);return;}const k=teamId(s.naar);if(!G.has(k))G.set(k,{naam:s.naar,l:[]});G.get(k).l.push(x);}));
 const opNaam=(a,b)=>a.p.naam.localeCompare(b.p.naam,'nl',{numeric:true}),off=P.L.filter(p=>p.rolVan&&p.rolVan.off&&!p.rolNaar.off),
  rij=({p,s},w)=>'<li><b>'+esc(p.naam)+'</b> <small>'+esc(rolTekst(s))+' · '+(w?'':'komt van ')+esc(s.van)+(s.senior?' · kind gaat naar '+esc(s.senior)+', ouders horen daar niet bij':'')+'</small></li>';
 return '<p class="sgsub">Controleer wie waar naartoe gaat. Wie hier niet staat, blijft waar hij is.</p>'
  +(verschil?'<p class="err" role="alert">'+esc(verschil)+'</p>':'')
  +P.fouten.map(f=>'<p class="err" role="alert">'+esc(f)+'</p>').join('')
  +(off.length?'<div class="sgx"><b>Geen officiële trainer meer</b><p>'+esc(off.map(p=>p.naam).join(', '))+(off.length===1?' heeft':' hebben')+' straks geen team meer en '+(off.length===1?'ziet':'zien')+' de Leerlijn en spelervolgkaarten niet meer.</p></div>':'')
  +'<div class="sgx"><b>Uitnodigingslinks vervallen</b><p>'+(links==null?'Links tellen…':links<0?'Tellen lukte niet, maar alle links met een code vervallen.':links?(links===1?'De ene link die nu openstaat (trainer, speler of ouder) werkt':'Alle '+links+' links die nu openstaan (trainers, spelers en ouders) werken')+' daarna niet meer. Maak nieuwe bij Teams.':'Er staan nu geen links open.')+' De gewone teamlink heeft geen code: die blijft werken, maar daar is altijd akkoord nodig.</p></div>'
  +'<div class="bhgrid">'+[...G.values()].sort((a,b)=>a.naam.localeCompare(b.naam,'nl',{numeric:true})).map(g=>'<section class="sgi szk"><h3>'+esc(g.naam)+' <small>'+'+'+g.l.length+'</small></h3><ul>'+g.l.sort(opNaam).map(x=>rij(x)).join('')+'</ul></section>').join('')
  +(stop.length?'<section class="sgi szk"><h3>Stopt <small>'+stop.length+'</small></h3><p class="m">Weg bij dit team; het account blijft bestaan.</p><ul>'+stop.sort(opNaam).map(x=>rij(x,1)).join('')+'</ul></section>':'')+'</div>'
  +'<div class="szf"><button type="button" class="sgo" data-szg'+(P.fouten.length||!P.L.length?' disabled':'')+'>Zet '+mv(P.L.length,'persoon','personen')+' over</button><button type="button" data-szk>Terug naar kiezen</button></div>';
}
function klaarHtml(L){
 const n=L.mis.length,gelukt=L.L.length-n-(L.over||[]).length,terug=L.fase==='terug';
 return '<section class="bhvak" style="margin-bottom:14px"><h2>'+(L.fase==='bezig'?'Seizoenswissel niet afgemaakt':L.fase==='terugbezig'?'Terugdraaien niet afgemaakt':terug?'Seizoenswissel teruggedraaid':'Laatste seizoenswissel')+'</h2>'
  +'<p class="sgsub">'+esc(datum(L.t))+' · '+(['bezig','terugbezig'].includes(L.fase)?gelukt+' van '+mv(L.L.length,'persoon','personen')+' klaar':mv(gelukt,'persoon','personen')+(terug?' terug in het oude team':' overgezet'))+(L.links&&!terug?' · '+mv(L.links,'link','links')+' vervallen':'')+'.'+(terug?' Vervallen links komen niet terug.':'')+'</p>'
  +(n?'<p class="err">Nog niet gelukt: '+esc(L.L.filter(p=>L.mis.includes(p.uid)).map(p=>p.naam).join(', '))+'</p>':'')
  +(L.over&&L.over.length?'<p class="sgsub">Overgeslagen, want intussen gewijzigd: '+esc(L.L.filter(p=>L.over.includes(p.uid)).map(p=>p.naam).join(', '))+'</p>':'')
  +(L.los&&L.los.length?'<p class="sgsub">Niet bijgewerkt: '+esc(L.los.join(', '))+'. De teams zelf kloppen wel.</p>':'')
  +'<div class="sgr">'+(['bezig','terugbezig'].includes(L.fase)?'<button type="button" class="sgo" data-szv>Ga verder</button>':'')+(L.fase==='klaar'||L.fase==='bezig'?'<button type="button" data-szu>Terugdraaien</button>':'')+'</div></section>';
}
function html(B){
 const kop='<h1 class="bhh1">Seizoenswissel</h1>',L=log();
 if(bezig)return kop+'<section class="bhvak"><h2>'+esc(bezig.wat)+'</h2><p class="sgsub" data-szst role="status">'+esc(bezig.tekst)+'</p><div class="szb"><i style="width:'+bezig.pct+'%"></i></div><p class="sgsub">Houd de app open tot dit klaar is.</p></section>';
 // eerst een afgebroken wissel afmaken of terugdraaien, dan pas opnieuw kiezen
 if(L&&['bezig','terugbezig'].includes(L.fase))return kop+klaarHtml(L);
 return kop+(stap==='controle'?controleHtml(B):(L?klaarHtml(L):'')+kiesHtml(B));
}

// ---------- uitvoeren ----------
const voortgang=(B,tekst,pct)=>{bezig.tekst=tekst;bezig.pct=Math.round(pct);const e=document.querySelector('[data-szst]');if(e){e.textContent=tekst;e.nextElementSibling.firstChild.style.width=bezig.pct+'%';}};
async function herhaal(f,n){for(let i=1;;i++){try{return await f();}catch(e){if(i>=n||(e&&(e.status===401||e.status===403||e.status===400)))throw e;await VVW.wacht(600*i);}}}
const S=v=>({stringValue:String(v)});
function velden(x){return {team:S(x.team),teamnaam:S(String(x.teamnaam).slice(0,40)),naam:S(String(x.naam).slice(0,40)),status:S('ok'),rol:S(x.rol),kind:S(String(x.kind||'').slice(0,40)),door:S(DOOR),tijd:{timestampValue:new Date().toISOString()}};}
// regel in het logboek van Beheer: wie van welk team naar welk team
function logTekst(p,terug){
 const L=(D,rol)=>[...D.map(x=>x.teamnaam+(x.rol==='ouder'?' (ouder)':'')),...(rol?rol.teams.map(n=>n+' (trainer)'):[])].join(', ')||'geen team';
 return 'Seizoenswissel'+(terug?' teruggedraaid':'')+': '+(p.naam||'(geen naam)')+' van '+L(p.van,p.rolVan)+' naar '+L(p.naar,p.rolNaar);
}
async function persoon(B,p,live,half,terug){
 const F=window.vvwFire,{wis,dub,zet}=stappen(p,live),pad=t=>F.pad('teamspeler',t+'_'+p.uid),W=[],Z=zet.map(x=>({update:{name:pad(x.team),fields:Object.assign(velden(x),{uid:S(p.uid)})}}));
 if(p.rolNaar)Z.push({update:{name:F.pad('rollen',p.uid),fields:B.rolVelden(p.uid,p.rolNaar)}});
 wis.concat(dub).forEach(t=>W.push({delete:pad(t)}));
 const tekst=logTekst(p,terug);
 if(dub.length){half(true);await B.log(tekst+' (stap 1 van 2)',W);await herhaal(()=>B.log(tekst,Z),4);half(false);}
 else if(W.length+Z.length)await B.log(tekst,W.concat(Z));
 // rugnummer: mag volgens de regels niet bij het aanmaken door de beheerder, wel erna. Lukt het niet, dan vult de speler het zelf in
 for(const x of zet)if(x.nr)try{await F.schrijf('teamspeler',x.team+'_'+p.uid,{nr:S(x.nr)},['nr']);}catch(e){}
}
async function linksWeg(B){
 const F=window.vvwFire;let n=0;
 for(const col of ['uitnodigingen','spelerlinks'])for(let i=0;i<50;i++){
  const j=await F.lijst(col,100),D=(j&&j.documents)||[];if(!D.length)break;
  for(let k=0;k<D.length;k+=20){const G=D.slice(k,k+20);await B.log('Seizoenswissel: '+mv(G.length,'openstaande link','openstaande links')+(col==='uitnodigingen'?' voor trainers':' voor spelers en ouders')+' vervallen',G.map(x=>({delete:x.name})));}
  n+=D.length;}
 return n;
}
async function telLinks(){const F=window.vvwFire;let n=0;for(const col of ['uitnodigingen','spelerlinks'])n+=((await F.lijst(col,300)).documents||[]).length;return n;}
// spelerslijst (teamdata.team.spelers): vertrokken spelers eruit; in hun nieuwe team zet mijn.js autoSpelers ze er vanzelf bij
async function lijstOp(B,id,naam,weg,blijft){
 const F=window.vvwFire,d=await F.lees('teamdata',id);let T=null;try{T=JSON.parse(d.fields.team.stringValue);}catch(e){}
 if(!T||!Array.isArray(T.spelers))return;const n=zonderNamen(T.spelers,weg,blijft);if(n.length===T.spelers.length)return;
 T.spelers=n;T.t=Date.now();
 // updateTime: heeft een trainer het team net gewijzigd, dan mislukt dit en lezen we opnieuw (herhaal)
 await B.log('Seizoenswissel: spelerslijst van '+naam+' bijgewerkt',[{update:{name:F.pad('teamdata',id),fields:{team:S(JSON.stringify(T)),tijd:{timestampValue:new Date().toISOString()}}},updateMask:{fieldPaths:['team','tijd']},currentDocument:{updateTime:d.updateTime}}]);
}
async function voerUit(B,L){
 const terug=L.fase==='terugbezig';bezig={wat:terug?'Terugdraaien':'Leden overzetten',tekst:'Voorbereiden…',pct:2};B.teken();
 try{
  if(!terug&&!L.linksKlaar){L.links=(L.links||0)+await herhaal(()=>linksWeg(B),3);L.linksKlaar=true;zetLog(L);}
  await B.herlaad();const live=B.sp(),tr=B.tr(),Q=(terug?omgekeerd(L.L):L.L).filter(p=>L.mis.includes(p.uid));let i=0,klaar=0,stop=null;
  L.over=L.over||[];
  const af=p=>{L.mis=L.mis.filter(x=>x!==p.uid);zetLog(L);};
  const werk=async()=>{while(i<Q.length&&!stop){const p=Q[i++],mijn=live.filter(x=>x.uid===p.uid);
   try{
    const rol=((tr.find(t=>t.id===p.uid)||{}).teams||[]).map(teamId).join(),rolZ=x=>!x||x.teams.map(teamId).join()===rol;
    // terugdraaien: alleen wie er nog zo bij staat als na de wissel (of halverwege bleef steken)
    if(terug&&!L.half.includes(p.uid)&&!(zoals(p.van,mijn)&&rolZ(p.rolVan))){if(!(zoals(p.naar,mijn)&&rolZ(p.rolNaar)))L.over.push(p.uid);af(p);}
    else{await herhaal(()=>persoon(B,p,mijn,h=>{L.half=L.half.filter(x=>x!==p.uid).concat(h?[p.uid]:[]);zetLog(L);},terug),1);af(p);}
   }catch(e){if(e&&e.status===401)stop=e;}
   voortgang(B,(++klaar)+' van '+Q.length,5+80*klaar/Q.length);}};
  await Promise.all([werk(),werk(),werk(),werk()]);
  // namen van de trainers per team en de spelerslijsten van de oude teams
  voortgang(B,'Teams bijwerken…',88);L.los=[];await B.herlaad();
  const A=terug?omgekeerd(L.L):L.L,tt=new Map();A.forEach(p=>p.rolVan&&p.rolVan.teams.concat(p.rolNaar.teams).forEach(n=>tt.set(teamId(n),n)));
  for(const [,n] of tt)try{await herhaal(()=>B.log('Seizoenswissel: namen van de trainers bij '+n+' bijgewerkt',B.teamTrainers(n)),2);}catch(e){L.los.push('trainersnamen '+n);}
  const weg=new Map();A.filter(p=>!L.mis.includes(p.uid)&&!L.over.includes(p.uid)).forEach(p=>p.van.filter(x=>x.rol==='speler'&&!p.naar.some(y=>y.team===x.team&&y.rol==='speler')).forEach(x=>{if(!weg.has(x.team))weg.set(x.team,{n:x.teamnaam,l:[]});weg.get(x.team).l.push(x.naam);}));
  for(const [id,x] of weg)try{const bl=B.sp().filter(y=>y.team===id&&y.status==='ok'&&y.rol!=='ouder').map(y=>y.naam);for(let k=0;;k++)try{await lijstOp(B,id,x.n,x.l,bl);break;}catch(e){if(k>2)throw e;await VVW.wacht(400);}}catch(e){L.los.push('spelerslijst '+x.n);}
  if(!L.mis.length){L.fase=terug?'terug':'klaar';if(!terug)VVW.put(CK,{t:{},p:{},extra:[]});}
  zetLog(L);bezig=null;stap='kies';
  B.zeg(L.mis.length?mv(L.mis.length,'persoon is','personen zijn')+' nog niet gelukt. Tik op Ga verder.':terug?'Alles staat weer zoals voor de wissel':'Klaar: iedereen staat in het nieuwe team');
 }catch(e){bezig=null;zetLog(L);B.zeg(e&&e.status===401?'Je bent uitgelogd. Log opnieuw in en tik op Ga verder.':'De verbinding viel weg. Tik op Ga verder.');}
 B.teken();
}
window.addEventListener('beforeunload',e=>{if(bezig){e.preventDefault();e.returnValue='';}});

function koppel(B,d){
 const alle=(q,f)=>d.querySelectorAll(q).forEach(f),een=(q,f)=>{const b=d.querySelector(q);if(b)b.onclick=()=>f(b);};
 const kies=(sel,soort,k)=>{sel.onchange=()=>{
  const zet=v=>{const c=keuze();if(v)c[soort][k]=v;else delete c[soort][k];bewaar(c);B.teken();};
  if(sel.value!=='__ander'){zet(sel.value);return;}
  // een team dat nog niet in de lijst staat (bijv. nog niet bij de Nevobo)
  const w=document.createElement('span');w.className='sgr';w.innerHTML='<input maxlength="40" placeholder="Bijv. MB 2" aria-label="Naam van het nieuwe team"><button type="button" class="sgo">Kies</button>';
  sel.replaceWith(w);const i=w.firstChild,ok=()=>{const n=i.value.trim().replace(/\s+/g,' ');if(!teamId(n)){i.focus();return;}const c=keuze();if(!c.extra.concat(B.teams()).some(x=>teamId(x)===teamId(n))){c.extra.push(n);bewaar(c);}zet(n);};
  w.lastChild.onclick=ok;i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok();}};i.focus();};};
 alle('[data-szt]',s=>kies(s,'t',s.dataset.szt));alle('[data-szp]',s=>kies(s,'p',s.dataset.szp));
 alle('[data-szo]',x=>x.addEventListener('toggle',()=>{x.open?open.add(x.dataset.szo):open.delete(x.dataset.szo);}));
 const zeker=(b,f)=>{if(b.dataset.z!=='1'){b.dataset.z='1';b.textContent='Zeker weten?';return;}b.disabled=true;f();};
 een('[data-szw]',b=>zeker(b,()=>{bewaar({t:{},p:{},extra:[]});B.teken();}));
 een('[data-szn]',()=>{stap='controle';links=null;verschil='';B.teken(true);telLinks().then(n=>{links=n;},()=>{links=-1;}).then(()=>{if(stap==='controle'&&!bezig)B.teken();});});
 een('[data-szk]',()=>{stap='kies';B.teken(true);});
 een('[data-szg]',b=>zeker(b,async()=>{
  // vlak voor het begin opnieuw ophalen: is er iets veranderd sinds de controle, dan eerst opnieuw laten kijken
  const oud=plan(data(B),keuze());b.textContent='Lijst nakijken…';
  try{await B.herlaad();}catch(e){B.zeg('Ophalen lukte niet. Controleer je internet; er is niets veranderd.');B.teken();return;}
  const nu=plan(data(B),keuze());
  if(nu.sleutel!==oud.sleutel||nu.fouten.length){verschil='De leden zijn intussen veranderd. Kijk de lijst nog een keer na; er is nog niets overgezet.';B.teken(true);return;}
  verschil='';const L={t:Date.now(),fase:'bezig',L:nu.L,mis:nu.L.map(p=>p.uid),half:[],over:[],links:0};
  if(!zetLog(L)){B.zeg('Dit apparaat kan geen gegevens bewaren, dus terugdraaien zou niet kunnen. Er is niets veranderd.');B.teken();return;}
  voerUit(B,L);}));
 een('[data-szv]',()=>voerUit(B,log()));
 een('[data-szu]',b=>zeker(b,()=>{const L=log();L.fase='terugbezig';L.mis=L.L.map(p=>p.uid);L.over=[];zetLog(L);voerUit(B,L);}));
}
window.vvwSeizoen={html,koppel,bezig:()=>!!bezig,open:()=>{const L=log();return L&&['bezig','terugbezig'].includes(L.fase)?1:0;}};
})();
