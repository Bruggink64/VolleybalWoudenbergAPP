// Onzichtbaar anoniem inloggen (december 2026), tegen spam in de gratis database.
// Wie zonder account iets naar Firebase stuurt (een suggestie, een oefening delen met de club, een live stand),
// krijgt op de achtergrond een anoniem Firebase-account. Niemand merkt hiervan iets; er wordt niets over de persoon bewaard.
// Elke inzending gaat samen met een tijdstempel in limiet/<uid> naar Firestore (één schrijfactie, "commit").
// De regels (tools/firestore.rules) laten per anoniem account maar één suggestie of club-oefening per minuut toe
// en één live stand per 2 seconden. Firebase zelf staat maximaal 100 nieuwe anonieme accounts per uur per internetadres toe.
// Dit bestand gebruikt geen Firebase-bibliotheek (alleen fetch), zodat het klein blijft en los staat van het
// gewone inloggen met Google of e-mail (account.js en suggestie.js).
(function(){
'use strict';
const KEY='AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY',PROJ='vv-woudenberg-trainersapp';
const ROOT='projects/'+PROJ+'/databases/(default)/documents';
const LSK='vvw.anoniem';
const lees=()=>{try{return JSON.parse(localStorage.getItem(LSK)||'null');}catch(e){return null;}};
const bewaar=v=>{try{localStorage.setItem(LSK,JSON.stringify(v));}catch(e){}};
async function post(url,body,form){
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?body:JSON.stringify(body)});
 const j=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error((j.error&&j.error.message)||('HTTP '+r.status));e.status=r.status;throw e;}
 return j;
}
let bezig=null;
// een geldig token: bewaard, ververst, of een nieuw anoniem account
async function sessie(){
 if(bezig)return bezig;
 bezig=(async()=>{
  let s=lees();
  if(s&&s.tok&&s.exp>Date.now()+60e3)return s;
  if(s&&s.ref){
   try{const j=await post('https://securetoken.googleapis.com/v1/token?key='+KEY,'grant_type=refresh_token&refresh_token='+encodeURIComponent(s.ref),true);
    s={uid:j.user_id,tok:j.id_token,ref:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000};bewaar(s);return s;}catch(e){}
  }
  const j=await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+KEY,{returnSecureToken:true});
  s={uid:j.localId,tok:j.idToken,ref:j.refreshToken,exp:Date.now()+(+j.expiresIn||3600)*1000};bewaar(s);return s;
 })();
 try{return await bezig;}finally{bezig=null;}
}
const veld={suggestie:'s',club:'c',live:'l'};
// docs: [{pad:'suggesties/<id>', fields:{...}}]; soort: 'suggestie' | 'club' | 'live'
async function stuur(soort,docs){
 const k=veld[soort];if(!k)throw new Error('onbekende soort');
 try{return await viaLimiet(k,docs);}
 catch(e){
  // overgang: zolang anoniem inloggen in Firebase nog niet aan staat of de nieuwe regels er nog niet zijn,
  // de oude manier (zonder account). Met de nieuwe regels weigert Firebase die, dus dan telt alleen de nieuwe manier.
  if(e&&e.status&&e.status!==400&&e.status!==403)throw e;
  for(const d of docs){const i=d.pad.lastIndexOf('/');
   const r=await fetch('https://firestore.googleapis.com/v1/'+ROOT+'/'+d.pad.slice(0,i)+'?key='+KEY+'&documentId='+encodeURIComponent(d.pad.slice(i+1)),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:d.fields})});
   if(!r.ok){const f=new Error('HTTP '+r.status);f.status=r.status;throw f;}}
  return true;}
}
async function viaLimiet(k,docs){
 let s=await sessie();
 const body=()=>({writes:[{update:{name:ROOT+'/limiet/'+s.uid,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:k,setToServerValue:'REQUEST_TIME'}]}]
  .concat(docs.map(d=>({update:{name:ROOT+'/'+d.pad,fields:d.fields},currentDocument:{exists:false}})))});
 const doe=()=>fetch('https://firestore.googleapis.com/v1/'+ROOT+':commit?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.tok},body:JSON.stringify(body())});
 let r=await doe();
 // token verlopen of account weg (bijv. opgeruimd in Firebase): één keer opnieuw met een nieuw account
 if(r.status===401){bewaar(null);s=await sessie();r=await doe();}
 if(!r.ok){const j=await r.json().catch(()=>({}));const e=new Error((j.error&&j.error.message)||('HTTP '+r.status));e.status=r.status;throw e;}
 return true;
}
// live standen: in een rij, minstens 2,2 seconden na elkaar (de regel staat er één per 2 seconden toe)
let rij=Promise.resolve(),vorige=0;
function live(docs){
 rij=rij.then(async()=>{const w=vorige+2200-Date.now();if(w>0)await new Promise(r=>setTimeout(r,w));
  try{await stuur('live',docs);}catch(e){}finally{vorige=Date.now();}});
 return rij;
}
window.vvwAnoniem={stuur,live,sessie};
})();
