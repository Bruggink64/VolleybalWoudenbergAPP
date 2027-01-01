// mijn2.js – het overzicht van de nieuwe Mijn van v2.0 (fase 4). Alleen met html.v2 (Meer > Nieuwe stijl; uitzetten kan een beheerder bij Meer); mijn.js tekent anders het oude.
// mijn.js houdt het team, de rol, de tabbladen en alle knoppen; rooster.js de trainingen, opkomst, rijden en het prikbord. Dit bestand maakt alleen de inhoud.
// Keuzes van Yannick (31-12): de eigen wedstrijd staat op Home, aan- of afmelden is alleen voor trainingen, en een rij- of wasbeurt is één gewone regel.
(function(){
'use strict';
const esc=VVW.esc,R=()=>window.vvwRooster&&vvwRooster.deel,SV=()=>window.vvwSpelers,H=()=>window.HM;
const aan=()=>document.documentElement.classList.contains('v2')&&!!R();
const PAD={rechts:'M9 5l7 7-7 7',neer:'M5 9l7 7 7-7',bel:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
 wie:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',auto:'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v2M17 16v2',shirt:'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z',
 beker:'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8',kal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',wiel:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
 doel:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',bord:'M4 5h16v14H4zM12 5v14',oog:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 pen:'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',spel:'M7 8h10a4 4 0 0 1 4 4 4 4 0 0 1-7 3h-4a4 4 0 0 1-7-3 4 4 0 0 1 4-4zM7 11v2M6 12h2M16 12h1',vink:'M5 12l5 5 9-10',kruis:'M6 6l12 12M18 6L6 18',vraag:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16v.5'};
const ico=(n,k)=>'<svg class="h2-i'+(k?' '+k:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PAD[n]+'"/></svg>';
const kaart=(h,k)=>h?'<div class="v-kaart'+(k?' '+k:'')+'">'+h+'</div>':'';
const mv=(n,een,meer)=>n+' '+(n===1?een:meer);
const teamNaam=t=>window.vvwKansReken?vvwKansReken.teamNaam(t):t;
const letters=t=>(/^[A-Z]{1,3}(?=\s*\d|$)/.exec(t)||[String(t).slice(0,2)])[0];
const BR=window.matchMedia?matchMedia('(min-width:1000px)'):{matches:false},breed=()=>BR.matches;
if(BR.addEventListener)BR.addEventListener('change',()=>{if(aan()&&window.vvwMijnTeken)vvwMijnTeken();});

// ---------- open en dicht (blijft staan als de pagina opnieuw tekent) ----------
const open={};
const klap=(k,ic,kop,sub,inhoud)=>'<details class="h2-klap" data-m2k="'+k+'"'+(open[k]?' open':'')+'><summary>'+(ic?ico(ic,'m2-ic'):'')+'<span><b>'+kop+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'+ico('neer','h2-pijl')+'</summary>'+(open[k]?'<div class="m2-uit">'+inhoud()+'</div>':'')+'</details>';
const tegel=(tab,ic,naam,groot,sub,k)=>'<button type="button" class="m2-tg" data-tab="'+tab+'"><span>'+naam+ico(ic)+'</span><strong>'+groot+'</strong><small'+(k?' class="v-'+k+'"':'')+'>'+sub+'</small></button>';

// ---------- teamknop: team en rol, met alles om te wisselen achter één tik ----------
const ROL={tr:'Trainer',sp:'Speler',ou:'Ouder'};
// L = [{n:team, r:rol, kind, wacht}], nu = {n,r}
function teamKnop(L,nu,o){
 const rol=x=>x.wacht?'Wacht op akkoord':x.r==='ou'&&x.kind?'Ouder van '+esc(x.kind):ROL[x.r],ik=L.find(x=>x.n===nu.n&&x.r===nu.r)||nu;
 let h='<div class="m2-team"><button type="button" class="m2-tk" data-m2="team" aria-expanded="'+!!open.team+'"><i class="h2-wapen wij" aria-hidden="true">'+esc(letters(nu.n))+'</i><span><b>'+esc(teamNaam(nu.n))+'</b><small>'+rol(ik)+'</small></span><em class="m2-wis">Wissel'+ico('neer','h2-pijl')+'</em></button>';
 if(open.team){const rg=(attr,t,s,cur)=>'<button type="button" class="v-regel" '+attr+(cur?' aria-current="true"':'')+'><span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span>'+(cur?ico('vink'):'')+'</button>';
  h+=kaart(L.map(x=>rg('data-m2t="'+esc(x.n)+'" data-m2r="'+x.r+'"',esc(teamNaam(x.n)),rol(x),x===ik)).join('')+(o.zelf?rg('data-a="modsp"','Ik speel zelf ook',''):'')+(o.extra?rg('data-a="'+o.extra+'"',o.extra==='extra'?'Nog een team trainen':'Ander team',''):'')
   +(o.rollen?rg('data-a="rollen"','Mijn rollen',''):'')+(o.uitleg?'<p class="v-bij m2-noot">Ben je trainer? Vraag de beheerder om een uitnodigingslink.</p>':''),'m2-kies');}
 return h+'</div>';
}

// ---------- stukken die meer rollen gebruiken ----------
const plekV=t=>{const T=H()&&H().S&&H().S.tabel&&H().S.tabel[t],r=T&&T.rij.find(x=>H().isW(x[1]||'')&&H().teamVan(x[1])===t);return r&&+r[0]>0?[r[0],T.rij.length]:null;};
const kansTekst=t=>{const u=window.vvwKans&&vvwKans.uitkomst(t);return !u||u.st!=='ok'?'':u.zeker?'Kampioen!':u.kans+' procent '+vvwKansReken.doel(u);};
const standTegel=t=>{const p=plekV(t);return tegel('stand','beker','Stand',p?p[0]+'e van '+p[1]:'Nog geen',esc(kansTekst(t)||teamNaam(t)));};
function progTegel(t,X){
 const w=X.spKomend({team:t})[0];if(!w)return tegel('prog','kal','Programma','Leeg','Uitslagen');
 const d=new Date(w.t),k=d.toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short'}).replace('.','');
 return tegel('prog','kal','Programma',k[0].toUpperCase()+k.slice(1)+' '+R().hhmm(w.t),(R().isThuis(w)?'Thuis tegen ':'Uit tegen ')+esc(X.kortNaam(X.tegVan(w))));
}
// rijden en wassen op de eerstvolgende speeldag: wat is er nog nodig?
function rwTegels(t,X,wassen){
 if(!X.jeugd(t))return [];const L=X.rwLaad(t),D=X.rwDagen(t);if(!L||!D.length)return [];
 const [k,W]=D[0],n=X.rwNodig(t,SV().info(t)||{}),x=X.rwStand(t,k,W,L,n),nog=x.rijOk?0:Math.ceil((n-x.pl)/X.auto);
 const uit=[x.uit?tegel('rw','auto','Auto’s',x.R.length+' van '+(x.R.length+nog),nog?'Nog '+nog+' nodig':'Genoeg',nog?'let':'goed'):wassen?'':tegel('rw','shirt','Wassen',x.wasOk?esc(x.Wa[0].naam):'Niemand',x.wasOk?'Geregeld':'Nog 1 nodig',x.wasOk?'goed':'let')];
 if(wassen)uit.push(tegel('rw','shirt','Wassen',x.wasOk?esc(x.Wa[0].naam):'Niemand',x.wasOk?'Geregeld':'Schrijf je in',x.wasOk?'goed':'let'));
 return uit.filter(Boolean);
}
const tegels=l=>'<div class="m2-tgs">'+l.filter(Boolean).join('')+'</div>';
// het nieuwste bericht van de trainer; meer berichten staan bij Team > Van de trainer
function bericht(t,extra){
 const L=R().prikL(t).filter(x=>!x.v&&!x.vt),x=L[0],rg=(k,s)=>'<button type="button" class="v-regel m2-ber" data-tab="trn">'+ico('bel')+'<span><b>'+esc(k)+'</b><small>'+esc(s)+'</small></span>'+(L.length>1?ico('rechts'):'')+'</button>';
 return kaart((x?rg(x.x,(x.d||'Trainer')+', '+R().geleden(x.t||0)):'')+(extra?rg(extra,'Focuspunt van je trainer'):''));
}
// eigen rij- of wasbeurt: één gewone regel, met de knoppen achter een tik. dag = alleen deze speeldag
function beurten(t,dag){
 if(!SV().jeugd(t))return '';const L=R().hulpVan(t);if(!L||!L.uid)return '';const v=R().ymd(Date.now());
 return L.l.filter(x=>(dag?x.w===dag:x.w>=v)&&(x.voor||x.uid)===L.uid).sort((a,b)=>a.w.localeCompare(b.w)).slice(0,dag?2:1).map(x=>{const a='data-t="'+esc(t)+'" data-id="'+esc(x.id)+'"',
  wanneer=dag?'':' '+new Date(x.w+'T12:00:00').toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'});
  return '<details class="h2-klap m2-beurt" data-m2k="b'+esc(x.id)+'"'+(open['b'+x.id]?' open':'')+'><summary>'+ico(x.soort==='rij'?'auto':'shirt')+'<span>'+(x.soort==='rij'?'Jij rijdt'+wanneer+(x.plek?', '+mv(+x.plek,'plek','plekken'):''):'Jij wast de shirts'+wanneer)+(x.ruil?'<small>Aangeboden aan het team</small>':'')+'</span>'+ico('neer','h2-pijl')+'</summary>'
   +'<div class="h2-rij"><button type="button" class="v-knop" data-r="rwag" '+a+'>Zet in agenda</button><button type="button" class="v-knop" data-r="ruil" '+a+' data-v="'+(x.ruil?0:1)+'">'+(x.ruil?'Ik kan toch':'Ik kan niet')+'</button></div></details>';}).join('');
}
const supp=(t,B)=>{const r=window.vvwSupporters?vvwSupporters.regel(t,1):'';return r?B('supp','Deel met supporters',kaart(r)):'';};
const totoRegel=()=>{const n=window.vvwToto&&vvwToto.nog?vvwToto.nog():0;return n?kaart('<button type="button" class="v-regel" data-cl="naartoto">'+ico('beker')+'<span><b>Club-Toto</b><small>Nog '+mv(n,'wedstrijd','wedstrijden')+' te voorspellen</small></span>'+ico('rechts')+'</button>'):'';};
const kopT=e=>'<div class="m2-kop"><span><span>Volgende training</span><span>'+esc([e.zaal,e.veld].filter(Boolean).join(', '))+'</span></span><h2>'+esc(R().dagTekst(e.wanneer).replace(/ (\d+ \S+)$/,''))+' '+esc(R().hhmm(e.wanneer))+'</h2>'+(/\d/.test(R().dagTekst(e.wanneer))?'<span>'+esc(new Date(e.wanneer).toLocaleDateString('nl-NL',{day:'numeric',month:'long'}))+'</span>':'')+'</div>';
const trainingVan=t=>R().komend(t).find(x=>x.soort==='t'&&!x.weg);
const kolommen=(l,r)=>'<div class="m2-kol"><div>'+l+'</div><div>'+r+'</div></div>';

// boven het tabblad Trainingen: je eigen trainingen en oefeningen
const eigen=()=>kaart([['alletr','Mijn trainingen',window.mijnTrAantal],['alleoef','Mijn oefeningen',window.mijnOefAantal]].map(([a,n,f])=>'<button type="button" class="v-regel" data-a="'+a+'"><span><b>'+n+'</b><small>'+(n2=>n2?n2+' bewaard':'Nog geen')(f&&f())+'</small></span>'+ico('rechts')+'</button>').join(''));

// ---------- speler ----------
function speler(t,st,X,B){
 const ok=st.status==='ok',r=R();let a='',b='';
 if(!ok)a+=X.aanmeld;
 else{
  const E=r.komend(t),e=trainingVan(t),M=r.aanwIk(),id=r.teamId(t),mij=st.naam||r.voornaam(),TG=window.vvwTeamgenoot;
  a+=r.vervallenHtml(t,E);if(TG)a+=TG.nieuwHtml(t);
  let mvp='';try{mvp=window.vvwClub?vvwClub.mvpBoven(t):'';}catch(x){}a+=B('mvp','Speler van de wedstrijd',mvp);
  if(e){const q=M&&M.l.find(x=>x.ev===e.ev&&x.team===id),stt=q?q.st:'',ev=esc(e.ev),kn=(k,n,w)=>'<button type="button" class="v-knop'+(stt===w?(w==='ja'?' geel':' gekozen'):'')+'" data-r="'+k+'" data-ev="'+ev+'" aria-pressed="'+(stt===w)+'">'+n+'</button>';
   let h=kopT(e);
   if(!(M&&M.fout==='regels')){h+='<div class="h2-rij">'+kn('ikja','Aanwezig','ja')+kn('iknee','Afwezig','nee')+'</div>'+(stt==='nee'?'<button type="button" class="m2-reden" data-r="iknee" data-ev="'+ev+'">Reden: '+esc(q.reden||'nog niet ingevuld')+'<small>Alleen jij en je trainer zien dit</small></button>':'');
    const w=TG&&TG.wie({team:t,id,ev:e.ev,stand:stt,mijn:M,naam:mij});
    if(w){const s=w.n?mv(w.n,'speler komt','spelers komen'):'Nog niemand aangemeld',N=w.namen;
     h+=N.length?'<details class="h2-klap m2-kom" data-m2k="komt"'+(open.komt?' open':'')+'><summary>'+ico('wie','v-goed')+'<span><b>'+s+'</b><small>'+esc(N.length>4?N.slice(0,3).join(', ')+' en '+(N.length-3)+' anderen':N.join(', '))+'</small></span>'+ico('neer','h2-pijl')+'</summary><p>'+esc(N.join(', '))+'</p></details>'
      :'<p class="m2-regel">'+ico('wie',w.n?'v-goed':'')+'<span><b>'+s+'</b><small>'+(stt?'':'Antwoord eerst, dan zie je wie')+'</small></span></p>';}
    if(stt&&window.vvwAlles)h+=vvwAlles.vraag('Wil je het meteen horen als er iets verandert?');}
   a+=B('training','Volgende training','<section class="m2-hoofd" aria-label="Volgende training">'+h+'</section>');}
  else if(!r.tijden(t).length)a+=B('training','Volgende training',kaart('<p class="m2-regel">'+ico('kal')+'<span><b>Nog geen trainingstijden</b><small>Je trainer zet ze erin</small></span></p>','m2-in'));
  if(TG)a+=TG.geefHtml(id,r.geweest(t),M);
  const F=r.focusIk(t);a+=B('bericht','Bericht van je trainer',bericht(t,F&&F.f&&F.f.x));
  a+=B('beurt','Rijden en wassen',kaart(beurten(t),'m2-in'));
  const dv=window.vvwDagvraag&&vvwDagvraag.staat(t);
  if(dv)a+=B('vraag','Wie van ons?',kaart(klap('vraag','wie','Wie van ons?',esc(dv.nieuwUit?'De uitslag is er':dv.stem?'Jij koos '+dv.stem:dv.q[1]),()=>vvwDagvraag.html(t,dv.nieuwUit))));
  b+=B('toto','Club-Toto',totoRegel());
 }
 const T=[standTegel(t),progTegel(t,X)];
 if(ok&&window.vvwSpel){const du=window.vvwDuel&&vvwDuel.lijst(t),q=du&&du.L[0],rl=vvwSpel.spelers(t)||[],ik=du?rl.findIndex(x=>x.uid===du.uid):-1,zet=q&&q.zet&&!q.x.telaat;
  T.push(tegel('spel','spel','Net-duik',ik>=0?(ik+1)+'e':'Speel',zet?(q.x.n===1?esc(q.naam)+' daagt je uit':'Jij bent aan zet'):ik>=0?'In je team':'Haal de hoogste score',zet?'let':''));}
 const D=X.doelen();T.push(tegel('oefen','doel','Mijn doelen',D.length?D.filter(d=>d.k).length+' van '+D.length:'Kies',esc(X.positie()||'Positie en doelen')));
 return kolommen(a,B('tegels','Stand, programma en meer',tegels(T))+b+supp(t,B));
}

// ---------- ouder ----------
function ouder(t,st,X,B){
 const r=R();let a='',b='';
 if(st.status!=='ok')a+=X.aanmeld;
 const A=X.kinderen.filter(k=>k.rol==='ouder'&&k.status==='ok');A.forEach(k=>r.laadInfo(k.team));
 A.map(k=>k.team).filter((n,i,l)=>l.indexOf(n)===i).forEach(n=>{a+=r.vervallenHtml(n,r.komend(n));});
 // alle kinderen, de vroegste wedstrijd bovenaan; i = plek in de lijst van rooster.js koppel (Deel)
 const P=A.map((k,i)=>({k,i,p:r.pasVan(k)})).filter(x=>x.p).sort((x,y)=>x.p.w.t-y.p.w.t),vak=(n,v)=>'<div><span>'+n+'</span><strong>'+esc(v)+'</strong></div>';
 a+=B('pas','Volgende wedstrijd',P.map(({k,i,p})=>{const d=new Date(p.w.t).toLocaleDateString('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'long',day:'numeric',month:'long'});
  return '<section class="m2-hoofd" aria-label="Wedstrijd'+(k.kind?' van '+esc(k.kind):'')+'"><button type="button" class="m2-op" data-r="wed" data-t="'+esc(k.team)+'" data-ev="'+esc(p.e.ev)+'"><span>'+(A.length>1&&k.kind?esc(k.kind)+' speelt '+d:d[0].toUpperCase()+d.slice(1))+', '+(p.thuis?'thuis':'uit')+' tegen '+esc(r.tegenstander(p.w))+'</span><b>'+esc(p.zaal||'Zaal nog niet bekend')+'</b></button>'
   +'<div class="m2-tijd">'+(p.vertrek?vak('Vertrek De Camp',p.vertrek):vak('In de zaal',r.hhmm(p.aanw)))+vak('Begint',r.hhmm(p.w.t))+'</div>'+beurten(k.team,r.ymd(p.w.t))
   +'<div class="h2-rij">'+(p.zaal?'<a class="v-knop" href="'+esc(r.routeUrl(p.zaal))+'" target="_blank" rel="noopener">Route</a>':'')+'<button type="button" class="v-knop" data-r="pas" data-i="'+i+'">Deel</button></div></section>';}).join(''));
 if(st.status==='ok')a+=B('bericht','Bericht van de trainer',bericht(t));
 a+=X.melding;
 b+=B('tegels','Rijden, wassen, stand en programma',tegels((st.status==='ok'?rwTegels(t,X,true):[]).concat(standTegel(t),progTegel(t,X))));
 if(st.status==='ok')b+=B('toto','Club-Toto',totoRegel());
 return kolommen(a,b+supp(t,B));
}

// ---------- trainer ----------
function trainer(t,namen,X,B){
 const r=R(),n=t.team;let a='',b='';
 if(r.online(t)){
  r.laadLijst(n);const EA=r.komend(n),E=EA.filter(x=>!x.weg),e=E.find(x=>x.soort==='t'),L=r.aanwTeam(n),P=r.spelersVan(t,namen);
  a+=r.vervallenHtml(n,EA,true);
  if(e){const S=P.map((p,i)=>({p,i,s:r.statusVan(L,e.ev,p)})),ja=S.filter(x=>x.s&&x.s.st==='ja').length,nee=S.filter(x=>x.s&&x.s.st!=='ja').length,on=P.length-ja-nee,fout=L&&L.fout;
   const wie=()=>'<ul class="m2-wie">'+S.slice().sort((x,y)=>(x.s?x.s.st==='ja'?0:1:2)-(y.s?y.s.st==='ja'?0:1:2)).map(x=>{const j=x.s&&x.s.st==='ja';return '<li><button type="button" data-r="aanw" data-i="'+x.i+'" data-ev="'+esc(e.ev)+'">'+ico(j?'vink':x.s?'kruis':'vraag',j?'v-goed':x.s?'v-mis':'v-let')+'<b>'+esc(x.p.naam)+'</b><small>'+(j?'<span class="rs-sr">Komt</span>':x.s?esc(x.s.reden||'Kan niet'):'Nog niets gezegd')+'</small></button></li>';}).join('')+'</ul><p class="v-bij">Tik op een naam om het te wijzigen.</p>'+r.dubbelHtml(t,namen);
   const tel='<b>'+(P.length?ja+' van '+P.length+' komen':'Nog geen spelers')+'</b><small>'+(fout?'Bijwerken lukt nu niet':!L?'Laden…':[nee?nee+(nee===1?' kan':' kunnen')+' niet':'',on?on+' nog niets gezegd':''].filter(Boolean).join(', ')||'Iedereen heeft geantwoord')+'</small>';
   a+=B('training','Volgende training','<section class="m2-hoofd" aria-label="Volgende training">'+kopT(e)+(P.length&&!breed()?'<details class="h2-klap m2-kom" data-m2k="wie"'+(open.wie?' open':'')+'><summary>'+ico('wie','v-goed')+'<span>'+tel+'</span>'+ico('neer','h2-pijl')+'</summary>'+(open.wie?wie():'')+'</details>':'<p class="m2-regel">'+ico('wie','v-goed')+'<span>'+tel+'</span></p>')
    +(r.vvOpen()===n?r.vervalForm(n,E):'<div class="h2-rij"><button type="button" class="v-knop geel" data-r="maak" data-n="'+(ja||P.length)+'">Training maken</button><button type="button" class="v-knop" data-r="vvopen">Gaat niet door</button></div>')+'</section>');
   if(breed()&&P.length)b+=B('wie','Wie komt er','<section class="v-kaart m2-in"><h2 class="v-kop">Wie komt er '+esc(r.dagTekst(e.wanneer).toLowerCase())+'</h2>'+wie()+'</section>');
  }else a+=B('training','Volgende training','<section class="m2-hoofd"><p class="m2-regel">'+ico('kal')+'<span><b>Geen training gepland</b><small>'+(r.tijden(n).length?'De komende twee weken':'Zet je trainingstijden erin')+'</small></span></p><div class="h2-rij"><button type="button" class="v-knop geel" data-a="training">Training maken</button><button type="button" class="v-knop" data-m2="tijden">Trainingstijden</button></div></section>');
  const typ=r.prikTyp[n]||'',ber=r.prikL(n).filter(x=>!x.v&&!x.vt),bf=r.prikFout();
  a+=B('bericht','Bericht aan het team',kaart('<form class="m2-stuur" data-r="prikf" data-team="'+esc(n)+'" novalidate><input id="m2Ber" name="x" maxlength="280" autocomplete="off" placeholder="Bericht aan het team" aria-label="Bericht aan het team" value="'+esc(typ)+'"><button type="submit" class="v-knop">Plaats</button><label class="rs-sw"'+(typ?'':' hidden')+'><input type="checkbox" name="m" checked> Stuur ook een melding</label></form>'
   +(bf?'<p class="m2-fout" role="alert">'+esc(bf)+'</p>':'')+klap('berichten','',ber.length?mv(ber.length,'bericht','berichten')+' op het prikbord':'Doel van de week','',()=>r.weekHtml(n)+(ber.length?r.prikLijst(n):''))));
 }else a+=B('training','Volgende training','<section class="m2-hoofd"><button type="button" class="v-knop geel" data-a="training">Training maken</button></section>');
 const w=X.spKomend(t)[0],teg=w?X.tegVan(w):'',pl=w&&H().plek(n,teg),op=X.opstelling(t);
 const T=(r.online(t)?rwTegels(n,X,false):[]).concat(tegel('opst','bord','Opstelling',op>=6?'Klaar':op?op+' van 6':'Leeg',op>=6?'Set 1 staat':'Vul set 1 in',op>=6?'goed':''),tegel('teg','oog','Tegenstander',pl?pl[0]+'e van '+pl[1]:w?'Bekijk':'Geen',w?esc(X.kortNaam(teg)):'Nog geen wedstrijd'),tegel('kaar','pen','Spelers',String(namen.length),'Kaarten en doelen'));
 if(T.length%2)T.push(progTegel(n,X));
 a+=B('tegels','Rijden, opstelling en spelers',tegels(T));
 const k=kansTekst(n);if(k)b+=B('kans','Kans van je team',kaart(klap('kans','beker',esc(k[0].toUpperCase()+k.slice(1)),'',()=>vvwKans.html(n,'trainer'))));
 b+=B('toto','Club-Toto',totoRegel());
 b+=supp(n,B);
 b+=B('instellen','Team instellen',kaart(klap('instel','wiel','Team instellen',r.online(t)?'Trainingstijden en meldingen':'',()=>X.instel(r.online(t)?r.ttHtml(n)+r.opkHtml(n,r.komend(n)):''))));
 return kolommen(a,b);
}

// ---------- knoppen en typen ----------
function koppel(v,teken){
 v.querySelectorAll('details[data-m2k]').forEach(d=>d.ontoggle=()=>{const k=d.dataset.m2k;if(!!open[k]===d.open)return;open[k]=d.open;teken();});
 v.querySelectorAll('[data-m2]').forEach(b=>b.onclick=()=>{if(b.dataset.m2==='team')open.team=!open.team;else open.instel=true;teken();
  if(b.dataset.m2==='tijden'){const d=v.querySelector('[data-m2k=instel]');if(d)d.scrollIntoView({block:'start'});}});
 const f=v.querySelector('.m2-stuur');if(f)f.x.oninput=()=>{const t=f.dataset.team;R().prikTyp[t]=f.x.value;f.querySelector('label').hidden=!f.x.value;};
}
// de pagina tekent opnieuw bij nieuwe gegevens: onthoud waar je was (toetsenbord) en wat je typte
function waar(v){
 const e=document.activeElement;if(!e||e===document.body||!v.contains(e))return null;
 let s=e.id?'#'+CSS.escape(e.id):e.tagName.toLowerCase()+[...e.attributes].filter(a=>/^data-|^name$/.test(a.name)).map(a=>'['+a.name+'="'+CSS.escape(a.value)+'"]').join('');
 if(e.tagName==='SUMMARY'&&e.parentNode.dataset.m2k)s='[data-m2k="'+CSS.escape(e.parentNode.dataset.m2k)+'"]>summary';
 let c=null;try{c=[e.selectionStart,e.selectionEnd];}catch(x){}return {s,c};
}
function terug(v,w){
 if(!w||v.contains(document.activeElement))return;const e=v.querySelector(w.s);if(!e)return;e.focus({preventScroll:true});
 if(w.c&&w.c[0]!=null)try{e.setSelectionRange(w.c[0],w.c[1]);}catch(x){}
}
window.vvwMijn2={aan,eigen,teamKnop,speler,ouder,trainer,koppel,waar,terug,dicht:k=>{open[k]=false;}};
})();
