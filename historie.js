// historie.js – Clubhistorie (1.71, december 2026): eindstanden van alle Woudenberg-teams per seizoen, uit de PDF's van de Nevobo.
// De gegevens staan in historie-data.js (window.VVWHIST), gemaakt door tools/historie.py; na elk seizoen in mei opnieuw draaien.
// setView('historie') (app.js) roept histView aan. Laadt pas als het nodig is (groep hist in index.html). Link: #historie.
// window.vvwHistTeam='DS 1' vóór setView('historie') opent meteen het verloop van dat team.
// Drie tabbladen: Seizoenen (alle teams van één seizoen), Teams (verloop met klassenladder) en Erelijst (eerste plaatsen en promoties).
(function(){
'use strict';
const esc=VVW.esc,H=window.VVWHIST||[],$=id=>document.getElementById(id);
const SZ=[...new Set(H.map(x=>x.s))]; // nieuwste eerst
const SOORT={DS:'Dames',HS:'Heren',MA:'Meisjes A',MB:'Meisjes B',MC:'Meisjes C',JA:'Jongens A',JB:'Jongens B',JC:'Jongens C'};
const isMini=t=>t[0]==='N',isSen=t=>/^[DH]S/.test(t);
const naam=t=>{const [a,n]=t.split(' ');return isMini(t)?'Level '+a[1]+', team '+n:SOORT[a]+' '+n;};
const GROEP=[['Senioren',isSen],['Jeugd',t=>!isSen(t)&&!isMini(t)],['Mini’s',isMini]];
const LADDER={sen:['','4e klasse','3e klasse','2e klasse','1e klasse','Promotiekl.','3e divisie','2e divisie'],jeugd:['','','3e klasse','2e klasse','1e klasse','Hoofdklasse','Topklasse']};
const kort=s=>'’'+s.slice(2,4)+'-’'+s.slice(7);
const helft=x=>x.h?(x.h===1?'1e helft':'2e helft'):'';
const plek=x=>x.i+1,st=x=>x.r[x.i][3];
// wat er bijzonder was: kampioen, promotie, degradatie of eerste zonder titel
function badge(x){
 const s=st(x);
 if(s==='K')return ['k','🏆 Kampioen'];
 if(s==='P')return ['p',plek(x)===1?'▲ Eerste en promotie':'▲ Promotie'];
 if(s==='D')return ['d','▼ Degradatie'];
 if(plek(x)===1)return ['e',s==='BM'?'Eerste, buiten mededinging':'Eerste'];
 return null;
}
const tag=x=>{const b=badge(x);return b?'<span class="hi-b '+b[0]+'">'+b[1]+'</span>':'';};
const LET={K:'Kampioen',P:'Promotie',D:'Degradatie',BM:'Buiten mededinging'};
function tabel(x){
 return '<table><thead><tr><th>#</th><th class="hm-sn">Team</th><th title="gespeeld">G</th><th title="punten">P</th></tr></thead><tbody>'
  +x.r.map((r,i)=>'<tr'+(i===x.i?' class="eigen"':'')+'><td>'+(i+1)+'</td><td class="hm-sn">'+esc(r[0])+(LET[r[3]]?' <small>'+LET[r[3]]+'</small>':'')+'</td><td>'+r[1]+'</td><td><b>'+r[2]+'</b></td></tr>').join('')+'</tbody></table>'
  +(x.s==='2021-2022'&&x.r.some((r,i)=>i&&r[2]>x.r[i-1][2])?'<p class="hi-n">Door corona speelde niet elk team evenveel wedstrijden. De Nevobo telde daarom de punten per wedstrijd.</p>':'');
}
// één eindstand; tik erop voor de hele stand. kop = wat er vet staat, sub = de regel eronder
const rij=(x,kop,sub)=>'<details class="hi-r"><summary><span class="hi-p'+(plek(x)===1?' een':'')+'">'+plek(x)+'<small>van '+x.r.length+'</small></span>'
 +'<span class="hi-t"><b>'+esc(kop)+'</b><small>'+esc(sub)+'</small>'+tag(x)+'</span><i aria-hidden="true"></i></summary><div class="hm-stand hi-st">'+tabel(x)+'</div></details>';
const sub=(...a)=>a.filter(Boolean).join(' · ');

let tab='seizoen',sz=SZ[0],team='HS 1';

function seizoenen(){
 const L=H.filter(x=>x.s===sz);
 return '<div class="hi-chips" role="group" aria-label="Kies een seizoen">'+SZ.map(s=>'<button type="button" data-sz="'+s+'" aria-pressed="'+(s===sz)+'">'+kort(s)+'</button>').join('')+'</div>'
  +GROEP.map(([g,f])=>{const l=L.filter(x=>f(x.t));
   if(!l.length)return g==='Mini’s'?'<section class="hi-g"><h3>Mini’s</h3><p class="hi-n">De Nevobo heeft voor dit seizoen geen eindstanden van onze mini’s geplaatst.</p></section>':'';
   return '<section class="hi-g"><h3>'+g+'</h3>'+l.map(x=>rij(x,naam(x.t),sub(x.k,helft(x)))).join('')+'</section>';}).join('');
}

// de klassenladder: per seizoen (jeugd: per helft) een bolletje met de eindplek op de hoogte van de klasse
function ladder(L){
 const sen=isSen(L[0].t),N=LADDER[sen?'sen':'jeugd'],S=SZ.slice().reverse(),n=S.length*(sen?1:2);
 const kol=x=>S.indexOf(x.s)*(sen?1:2)+(x.h===2?1:0);
 let hi=Math.max(...L.map(x=>x.l)),lo=Math.min(...L.map(x=>x.l));if(hi===lo){if(N[lo-1])lo--;else hi++;}
 const P=L.slice().sort((a,b)=>kol(a)-kol(b)).map(x=>({x,c:kol(x)+.5,r:hi-x.l+.5})),R=hi-lo+1;
 return '<div class="hi-lad'+(sen?'':' hi-jg')+'" style="--r:'+R+'" role="img" aria-label="Verloop van '+esc(naam(L[0].t))+': '+esc(P.map(p=>p.x.s+(p.x.h?' '+helft(p.x):'')+' '+p.x.k+' '+plek(p.x)+'e').join(', '))+'">'
  +'<div class="hi-ly">'+Array.from({length:R},(_,i)=>'<span>'+N[hi-i]+'</span>').join('')+'</div>'
  +'<div class="hi-lp"><svg viewBox="0 0 '+n+' '+R+'" preserveAspectRatio="none"><polyline points="'+P.map(p=>p.c+','+p.r).join(' ')+'"/></svg>'
  +P.map(p=>{const b=badge(p.x);return '<span class="hi-lb '+(b?b[0]:'')+'" style="left:'+(100*p.c/n)+'%;top:'+(100*p.r/R)+'%">'+plek(p.x)+'</span>';}).join('')+'</div>'
  +'<div class="hi-lx">'+S.map(s=>'<span>'+kort(s)+'</span>').join('')+'</div></div>'
  +'<p class="hi-n">Het getal is de eindplek in de poule. Hoger in beeld is een hogere klasse.'+(sen?'':' Jeugd speelt twee competities per seizoen: 1e en 2e helft.')+'</p>';
}
function teams(){
 const T=[...new Set(H.map(x=>x.t))],vol=['DS','HS','MA','JA','MB','JB','MC','JC','N6','N5','N4','N3','N2'],w=t=>vol.indexOf(t.split(' ')[0])*10+ +t.split(' ')[1];
 T.sort((a,b)=>w(a)-w(b));if(!T.includes(team))team='HS 1';
 const L=H.filter(x=>x.t===team);
 return '<label class="hi-kies"><span>Team</span><select id="hiTeam">'+GROEP.map(([g,f])=>'<optgroup label="'+g+'">'+T.filter(f).map(t=>'<option value="'+t+'"'+(t===team?' selected':'')+'>'+naam(t)+'</option>').join('')+'</optgroup>').join('')+'</select></label>'
  +(isMini(team)?'':'<section class="hi-k">'+ladder(L)+'</section>')
  +'<section class="hi-g"><h3>'+naam(team)+' per seizoen</h3>'+L.map(x=>rij(x,x.s+(x.h?', '+helft(x):''),x.k)).join('')+'</section>'
  +(isSen(team)?'':'<p class="hi-n">Bij jeugd en mini’s wisselen de spelers bijna elk seizoen van team. Je ziet hier dus het verloop van het team, niet van één groep spelers.</p>');
}
function erelijst(){
 const L=H.filter(x=>plek(x)===1||st(x)==='K'||st(x)==='P');
 return SZ.map(s=>{const l=L.filter(x=>x.s===s);return l.length?'<section class="hi-g"><h3>'+s+'</h3>'+l.map(x=>rij(x,naam(x.t),sub(x.k,helft(x)))).join('')+'</section>':'';}).join('');
}

const TABS=[['seizoen','Seizoenen',seizoenen],['team','Teams',teams],['ere','Erelijst',erelijst]];
function teken(){
 const v=$('v_historie');if(!v)return;
 const n=f=>H.filter(f).length,kpi=(g,t)=>'<div><b>'+g+'</b><span>'+t+'</span></div>';
 v.innerHTML='<div class="hi"><div><div class="cl-eb">'+SZ[SZ.length-1].slice(0,4)+' tot '+SZ[0].slice(5)+'</div><h2>Clubhistorie</h2></div>'
  +'<div class="hm-kpi">'+kpi(n(x=>st(x)==='K'),'keer kampioen')+kpi(n(x=>plek(x)===1),'keer eerste in de poule')+kpi(n(x=>st(x)==='P'),'keer promotie zonder titel')+kpi(H.length,'eindstanden')+'</div>'
  +'<div class="cl-seg" role="tablist" aria-label="Clubhistorie">'+TABS.map(t=>'<button type="button" role="tab" data-ht="'+t[0]+'" aria-selected="'+(t[0]===tab)+'">'+t[1]+'</button>').join('')+'</div>'
  +TABS.find(t=>t[0]===tab)[2]()
  +'<p class="hi-n">Bron: <a href="https://www.nevobo.nl/kenniscentrum/nationale-en-regionale-competitie/" target="_blank" rel="noopener">eindstanden van de Nevobo</a>. Teams die daar niet in staan, ontbreken ook hier.</p></div>';
}
document.addEventListener('click',e=>{const b=e.target.closest('#v_historie button');if(!b)return;
 const d=b.dataset,sel=d.ht?'[data-ht="'+d.ht+'"]':d.sz?'[data-sz="'+d.sz+'"]':'';if(!sel)return;
 if(d.ht)tab=d.ht;else sz=d.sz;teken();const f=$('v_historie').querySelector(sel);if(f)f.focus({preventScroll:true});});
document.addEventListener('change',e=>{if(e.target.id!=='hiTeam')return;team=e.target.value;teken();$('hiTeam').focus({preventScroll:true});});
window.histView=on=>{if(!on)return;const t=window.vvwHistTeam;window.vvwHistTeam=null;
 if(t&&H.some(x=>x.t===t)){tab='team';team=t;}teken();};
})();
