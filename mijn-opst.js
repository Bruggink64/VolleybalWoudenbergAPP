// Opstelling 5-1 per set (december 2026: vier sets) — losgetrokken uit mijn.js.
// Set 1 staat in opst (zo bleef de oude basisopstelling gewoon werken), set 2-4 in opst2, opst3, opst4.
// De beginrotatie per set staat in opstR={1:3,2:1,...} (1 = SV op positie 1).
(function(){
'use strict';
const esc=VVW.esc;
const ROLLEN=[['SV','Spelverdeler'],['DIA','Diagonaal'],['PL1','Passer-loper 1'],['PL2','Passer-loper 2'],['MID1','Midden 1'],['MID2','Midden 2'],['LIB','Libero']];
const SETS=4,SVPOS=[1,6,5,4,3,2];
const opKey=n=>n===1?'opst':'opst'+n;
const opVan=(t,n)=>t[opKey(n)]||{};
const opRot=(t,n)=>{const r=+((t.opstR||{})[n]);return r>=1&&r<=6?r:1;};
const opAantal=o=>ROLLEN.filter(([k])=>o[k]).length;

function opstHtml(t,P,opSet,opZeker){
 if(opSet<1||opSet>SETS)opSet=1;
 const o=opVan(t,opSet),namen=P.map(p=>p.naam),r=opRot(t,opSet);
 let h='<h3 style="margin-top:4px">Opstelling 5-1 per set</h3><p class="note">Kies een set, kies met de pijltjes in welke rotatie je begint en tik op een plek in het veld om de speler te kiezen. Zo zie je tijdens de wedstrijd in één oogopslag wie waar start.</p>'
  +'<div class="mj-chips mj-sets" role="group" aria-label="Kies de set">'+[1,2,3,4].map(n=>{const a=opAantal(opVan(t,n));
   return '<button type="button" data-set="'+n+'" aria-pressed="'+(n===opSet)+'">Set '+n+(a?' <small>'+a+'/7</small>':'')+'</button>';}).join('')+'</div>';
 h+=veldHtml(o,r,namen);
 if(!namen.length)h+='<p class="mj-geen">Zet eerst je spelers bij Overzicht.</p>';
 const n=opAantal(o),vorig=opSet>1?opVan(t,opSet-1):null,alle=[1,2,3,4].filter(i=>opAantal(opVan(t,i))).length;
 h+='<div class="mj-act"><button type="button" data-a="wedmod">Wedstrijdmodus (langs de lijn)</button><button type="button" class="mj-2" data-a="rotnamen"'+(n?'':' disabled')+'>Bekijk set '+opSet+' in de rotaties</button><button type="button" class="mj-2" data-a="opstposter"'+(n?'':' disabled')+'>&#128248; Deel als afbeelding</button><button type="button" class="mj-2" data-a="opstdeel"'+(n?'':' disabled')+'>Deel set '+opSet+' (tekst)</button>'
  +(alle>1?'<button type="button" class="mj-2" data-a="opstalle">Deel alle sets</button>':'')+'</div>'
  +'<div class="mj-act" style="margin-top:0">'+(vorig?'<button type="button" class="mj-2" data-a="opkopie"'+(opAantal(vorig)?'':' disabled')+'>Kopieer van set '+(opSet-1)+'</button>':'')
  +(n?'<button type="button" class="mj-2" data-a="opleeg">'+(opZeker===opSet?'Zeker weten?':'Set '+opSet+' leegmaken')+'</button>':'')+'</div>';
 return h;
}

const ROT1={SV:1,PL1:2,MID1:3,DIA:4,PL2:5,LIB:6};
function posVan(r){try{if(typeof rotPos==='function'){const p=rotPos(r);if(Object.keys(p).length===6)return p;}}catch(e){}return ROT1;}
// bij de start van een set staat MID2 op het opstellingsbriefje; de libero valt daarna in op die plek achterin
function startPos(r){const p=Object.assign({},posVan(r));if('LIB' in p&&!('MID2' in p)){p.MID2=p.LIB;delete p.LIB;}return p;}
const RKLEUR={SV:'#38bdf8',DIA:'#fb7185',PL1:'#ffd100',PL2:'#fbbf24',MID1:'#c084fc',MID2:'#a78bfa',LIB:'#34d399'};

function veldHtml(o,r,namen,ro){
 const p=startPos(r),opPos={};Object.keys(p).forEach(k=>opPos[p[k]]=k);
 const dubbel={};ROLLEN.forEach(([k])=>{if(o[k])dubbel[o[k]]=(dubbel[o[k]]||0)+1;});
 const RN=Object.fromEntries(ROLLEN);
 const speler=(k,pos,extra)=>{const nm=o[k]||'',srv=pos===1;
  return '<label class="mj-plek'+(nm?' vol':'')+'" style="--rk:'+(RKLEUR[k]||'#94a3b8')+'">'+(pos?'<span class="mj-zn" aria-hidden="true">'+pos+'</span>':'')
  +'<span class="mj-shirt">'+k.replace(/\d$/,'<sub>$&</sub>')+(srv?'<i class="mj-bal" title="Serveert"></i>':'')+'</span>'
  +'<b class="mj-nm2">'+(nm?esc(nm):ro?'&ndash;':'+ Kies')+'</b>'
  +'<span class="mj-rl">'+(srv?'Serveert':esc(RN[k]||''))+(nm&&dubbel[nm]>1?' <em class="mj-dub">2x</em>':'')+'</span>'
  +(extra||'')
  +(ro?'</label>':'<select data-rol="'+k+'" aria-label="'+esc((pos?'Positie '+pos+', ':'')+(RN[k]||k))+'"><option value="">&mdash; leeg &mdash;</option>'
  +namen.concat(nm&&!namen.includes(nm)?[nm]:[]).map(x=>'<option'+(nm===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>');};
 const libTag=k=>k==='MID2'&&('MID2' in p)&&o.LIB?'<span class="mj-lv">&#8644; '+esc(o.LIB)+' (LIB)</span>':'';
 let h='<div class="mj-rotkies">'+(ro?'':'<button type="button" data-oprot="-1" aria-label="Vorige rotatie">&#8249;</button>')+'<span><small>Begint in</small><b>Rotatie '+r+'</b><small>SV op '+SVPOS[r-1]+'</small></span>'+(ro?'':'<button type="button" data-oprot="1" aria-label="Volgende rotatie">&#8250;</button>')+'</div>';
 h+='<div class="mj-veld"><div class="mj-net" aria-hidden="true"><i></i><span></span><i></i></div><div class="mj-court">'
  +'<div class="mj-rij">'+[4,3,2].map(n=>speler(opPos[n],n,libTag(opPos[n]))).join('')+'</div>'
  +'<div class="mj-3m" aria-hidden="true"><span>3 m</span></div>'
  +'<div class="mj-rij">'+[5,6,1].map(n=>speler(opPos[n],n,libTag(opPos[n]))).join('')+'</div></div>';
 const bank=ROLLEN.map(([k])=>k).filter(k=>!(k in p));
 if(bank.length)h+='<div class="mj-bank"><span class="mj-bk">Bank</span>'+bank.map(k=>speler(k,0,k==='LIB'?'<span class="mj-lv">valt achterin in</span>':'')).join('')+'</div>';
 return h+'</div>';
}

function opstSetTekst(t,n){
 const o=opVan(t,n),r=opRot(t,n);let s='Set '+n+' (begint in rotatie '+r+', SV op '+SVPOS[r-1]+')\n'+ROLLEN.filter(([k])=>o[k]).map(([k,m])=>m+': '+o[k]).join('\n');
 try{if(typeof rotPos==='function'){const p=startPos(r),v=Object.keys(p).sort((a,b)=>p[a]-p[b]);s+='\nBeginopstelling: '+v.map(k=>'Pos '+p[k]+' '+(o[k]||k)).join(', ')+(o.LIB?'\nLibero '+o.LIB+' valt achterin in voor '+(o.MID2||'MID2'):'');}}catch(e){}
 return s;
}

function opstTekst(t,n){
 const L=n?[n]:[1,2,3,4].filter(i=>opAantal(opVan(t,i)));
 return 'Opstelling '+t.team+' (5-1)\n\n'+L.map(i=>opstSetTekst(t,i)).join('\n\n')+'\n\nBekijk de rotaties in de app: '+location.href.split('#')[0];
}

window.vvwMijnOpst={ROLLEN,SETS,SVPOS,opKey,opVan,opRot,opAantal,opstHtml,veldHtml,opstTekst};
})();
