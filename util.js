// Gedeelde hulpfuncties voor alle onderdelen van de app (december 2026, versie 1.0).
// Laadt als eerste script. Elk bestand haalt ze hier op (const esc=VVW.esc) in plaats van een eigen kopie.
(function(){
'use strict';
const T={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
window.VVW=Object.assign(window.VVW||{},{
 // tekst veilig in HTML zetten (ook in attributen tussen ' of ")
 esc:s=>String(s==null?'':s).replace(/[&<>"']/g,c=>T[c]),
 // veilig lezen/schrijven in localStorage
 lsGet:(k,d='')=>{try{const v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}},
 lsSet:(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));return true;}catch(e){return false;}},
 get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},
 put:(k,v)=>{try{if(v===undefined||v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}},
 // alleen speler (december 2026): wel een team als speler (Mijn team, vvw.spelerteam), geen trainer of beheerder en
 // niets eigens als trainer op dit apparaat (trainingen, oefeningen, eigen team). Dan geen Trainingen en Oefeningen onder Mijn.
 speler:()=>{try{const L=localStorage;if(L.getItem('vvw.rol')||L.getItem('sgAdmin')==='1'||!L.getItem('vvw.spelerteam'))return false;
  const n=k=>{try{const a=JSON.parse(L.getItem(k)||'[]');return Array.isArray(a)?a.length:0;}catch(e){return 0;}};
  return !(n('vvw.trainingen')+n('vvw.senioren.bewaard')+n('vvw.eigen')+n('vvw.mijnteam'));}catch(e){return false;}}
});
})();
