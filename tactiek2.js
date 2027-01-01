// tactiek2.js – het nieuwe Tactiek van v2.0 (fase 5): 5-1, Verdediging, Aanval en Goed/fout. Alleen met html.v2 (Meer > Nieuwe stijl, voorlopig alleen beheerders).
// app.js, aanval.js en vergelijk.js tekenen de animaties zoals altijd. Dit bestand zet de keuze erboven en de taak van één speler eronder;
// de lange uitleg staat achter een regel. stijl2.css verbergt wat daardoor dubbel zou staan.
(function(){
'use strict';
const esc=VVW.esc,aan=()=>document.documentElement.classList.contains('v2');
const q=(s,r)=>(r||document).querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const BR=window.matchMedia('(min-width:1000px)');
const PAD={rechts:'M9 5l7 7-7 7',neer:'M5 9l7 7 7-7',boek:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',groep:'M4 18l5-5M9 13l3 3 8-9M15 7h5v5',plek:'M4 5h16M4 5v14h16V5M4 12h16'};
const ico=n=>'<svg class="h2-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PAD[n]+'"/></svg>';
const TAC=['rot','def','aanval','gf'];
const nu=()=>TAC.find(k=>{const e=$('v_'+k);return e&&e.style.display!=='none';});
const hoofd=t=>t.charAt(0).toUpperCase()+t.slice(1);
// alleen schrijven als er iets verandert; de knop die je net gebruikte houdt de focus
function zet(e,h){if(e._h===h)return;const f=document.activeElement,k=f&&e.contains(f)&&f.dataset.tk?'[data-tk="'+f.dataset.tk+'"]'+(f.dataset.k?'[data-k="'+f.dataset.k+'"]':''):'';
 e._h=h;e.innerHTML=h;if(k){const x=q(k,e);if(x)x.focus({preventScroll:true});}}
function vak(v,k,na){let e=q(':scope>.'+k,v);if(!e){e=document.createElement('div');e.className=k+' noprint';if(na)na.after(e);else v.appendChild(e);}return e;}
const regel=(a,i,t,s,extra)=>'<button type="button" class="v-regel" data-tk="'+a+'" '+(extra||'aria-haspopup="dialog"')+'>'+ico(i)+'<span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span>'+(a==='vakken'?'':ico(a==='combi'?'neer':'rechts'))+'</button>';
const knop=(a,k,on,t,lab)=>'<button type="button" data-tk="'+a+'" data-k="'+k+'" aria-pressed="'+!!on+'"'+(lab?' aria-label="'+esc(lab)+'"':'')+'>'+t+'</button>';

// ---------- 5-1 en Verdediging: kies een speler en lees zijn taak ----------
let speler='SV';
function taak(P,k,nm){const o=P[k]||P[Object.keys(P)[0]],m=/^([^:()]{2,40}(?:\([^)]*\))?[^:]{0,20}):\s*(.*)$/.exec(o.role),n=nm?rotNaam(k):'';
 return '<section class="v-kaart tk-sp" aria-label="Taak per speler"><div class="tk-spk" role="group" aria-label="Kies een speler">'
  +Object.keys(P).map(x=>'<button type="button" data-tk="speler" data-k="'+x+'" aria-pressed="'+(x===k)+'" aria-label="'+esc(posNaam(x))+'" style="--sp:'+P[x].c+'">'+x+'</button>').join('')
  +'</div><div class="tk-tk" aria-live="polite"><h2>'+(n?esc(n)+', '+esc(posNaam(k).toLowerCase()):esc(posNaam(k)))+'</h2>'+(m?'<small>'+esc(m[1])+'</small>':'')+'<p>'+esc(hoofd(m?m[2]:o.role))+'</p></div></section>';}
function rot(v){const J=window.vvwJouwPos;v.classList.toggle('tk-ik',!!(J&&J.aan()));
 const wijs=J?'<div class="tk-balk" role="group" aria-label="Wat wil je zien">'+knop('wie','team',!J.aan(),'Hele team')+knop('wie','ik',J.aan(),'Jouw positie')+'</div>':'';
 if(J&&J.aan()){zet(vak(v,'tk-kop',q(':scope>.nl-sys',v)),wijs+J.kies());J.veld(vak(v,'tk-veld',q(':scope>.card',v)));zet(vak(v,'tk-voet'),J.taak());J.start();return;}
 const P=ROT[rotN].players;if(!P[speler])speler='SV';
 zet(vak(v,'tk-kop',q(':scope>.nl-sys',v)),wijs+'<span class="v-bij">Rotatie</span><div class="tk-rot" role="group" aria-label="Rotatie">'+[1,2,3,4,5,6].map(r=>knop('rot',r,r===rotN,r,'Rotatie '+r+', spelverdeler op positie '+[1,6,5,4,3,2][r-1])).join('')+'</div>');
 zet(vak(v,'tk-voet'),taak(P,speler,1)+'<div class="v-kaart">'+regel('uitleg','boek','Hele uitleg van rotatie '+rotN,'Alle spelers en afkortingen')+'</div>');}
const DK={field_defense:[['left_attack','Buiten'],['middle_attack','Midden'],['right_attack','Diagonaal'],['all_three_cycle','Alle drie']],attack_coverage:[['cov_pos4','Buiten'],['cov_mid','Midden'],['cov_pos2','Diagonaal']]};
function def(v){const P=getDef().sc.players,fd=dMode==='field_defense',S={};['SV','PL1','MID1','P1','PL2','LIB'].forEach(k=>{S[k]=P[k];});
 zet(vak(v,'tk-kop',q(':scope>.nl-sys',v)),'<div class="tk-balk" role="group" aria-label="Soort verdediging">'+knop('soort','field_defense',fd,'Zij vallen aan')+knop('soort','attack_coverage',!fd,'Wij vallen aan')+'</div>'
  +'<div class="t2-th" role="group" aria-label="Aanval over">'+DK[dMode].map(([k,t])=>knop('waar',k,k===dSc,t)).join('')+'</div>');
 zet(vak(v,'tk-voet'),taak(S,dInsp)+'<div class="v-kaart">'+(fd?regel('vakken','plek',dAll?'Alleen het vak van deze speler':'Alle vakken laten zien','',''):'')+regel('uitleg','boek','Hele uitleg','Alle spelers en afkortingen')+'</div>');}
// de lange tekst die app.js maakt, zonder de knoppen
function uitleg(k){const van=q('#'+(k==='rot'?'rotTitle':'dTitle')),c=van.closest('.card').cloneNode(true);
 qa('.row,#dCard,.gf-naar,[onclick]',c).forEach(e=>{if(e.matches('.rl'))['onclick','style'].forEach(a=>e.removeAttribute(a));else e.remove();});q('h2',c).remove();qa('[id]',c).forEach(e=>e.removeAttribute('id'));
 vvwTrain2.venster(van.textContent,'<div class="tk-uit">'+c.innerHTML+'</div>');}

// ---------- Aanval: één code groot, de rest achter regels ----------
const HOE={1:'Heel snel, net boven het net',2:'Normaal, een boog van twee meter',3:'Hoog, veilig na een slechte pass'};
let toon=null,combi=null;
function aanval(v){const A=window.__aanval,k=q('.av-uitleg',v);if(!A||!k)return;const c=A.state().gekozen;
 if(toon===null)toon=BR.matches;if(combi===null)combi=BR.matches||/^#aanval=/.test(location.hash);
 v.classList.toggle('tk-toon',toon);v.classList.toggle('tk-combi',combi);
 let e=q('.tk-code',k);if(!e){e=document.createElement('div');e.className='tk-code noprint';e.setAttribute('aria-live','polite');k.prepend(e);}
 zet(e,'<b>'+esc(c)+'</b><span><strong>'+esc(hoofd(A.PLEK[c[0]].naam))+'</strong><small>'+HOE[c[1]]+'</small></span>');
 let d=q('.tk-3d',k);if(!d){d=document.createElement('button');d.type='button';d.className='tk-3d v-knop geel noprint';d.dataset.tk='toon';d.textContent='Bekijk in 3D';q('.av-snel',k).after(d);}
 d.hidden=toon;
 zet(vak(v,'tk-voet',k),'<div class="v-kaart">'+regel('combi','groep','Combinaties','Meer aanvallers tegelijk laten lopen','aria-expanded="'+combi+'"')+regel('codes','boek','Alle plekken en snelheden','Zo werken onze codes')+'</div>');}

// ---------- Goed/fout ----------
function gf(v){const t=q('.gf-beeld',v);if(t)zet(vak(v,'tk-voet',t),'<div class="v-kaart">'+regel('tips','boek','Zo leer je het aan','')+'</div>');}

// ---------- tekenen ----------
function ruim(){qa('.tk-ik').forEach(e=>e.classList.remove('tk-ik'));qa('.tk-kop,.tk-veld,.tk-voet,.tk-code,.tk-3d').forEach(e=>e.remove());const a=$('v_aanval');if(a)a.classList.remove('tk-toon','tk-combi');toon=combi=null;}
let was=false;
function teken(){if(!aan()){if(was)ruim();was=false;return;}was=true;const k=nu();if(!k||!window.vvwTrain2)return;({rot,def,aanval,gf})[k]($('v_'+k));}
document.addEventListener('click',e=>{const b=aan()&&e.target.closest('[data-tk]');if(!b)return;const k=nu(),a=b.dataset.tk,w=b.dataset.k;if(!k)return;
 if(a==='rot'){rotN=+w;rotF=0;rotView();}
 else if(/^(wie|plek|nr|ikrot|ikspeel|ikstap)$/.test(a))vvwJouwPos.doe(a,w);
 else if(a==='speler'){if(k==='rot')speler=w;else inspDef(w);}
 else if(a==='soort'){if(w!==dMode)setDefMode(w);}
 else if(a==='waar')pickDef(w);
 else if(a==='vakken')toggleZones();
 else if(a==='uitleg')uitleg(k);
 else if(a==='toon'){toon=true;teken();const c=q('#avAnim1');c.scrollIntoView({block:'nearest'});const x=q('button',c);if(x)x.focus({preventScroll:true});return;}
 else if(a==='combi'){combi=!combi;teken();if(combi)q('.tk-voet',$('v_aanval')).scrollIntoView({block:'start'});return;}
 else if(a==='codes'){const c=q('#v_aanval .av-meer').cloneNode(true);q('summary',c).remove();vvwTrain2.venster('Alle plekken en snelheden','<div class="tk-uit">'+c.innerHTML+(window.vvwPosUitleg?vvwPosUitleg():'')+'</div>');}
 else if(a==='tips')vvwTrain2.venster('Zo leer je het aan','<div class="tk-uit"><ul>'+$('gfTips').innerHTML+'</ul></div>');
 teken();});
window.addEventListener('hashchange',()=>{if(/^#aanval=/.test(location.hash)){combi=true;teken();}});
['tactiek','scherm','geladen'].forEach(x=>VVW.bij(x,teken));
teken();
})();
