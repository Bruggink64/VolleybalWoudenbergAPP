// Beheer > Back-up (december 2026): een kopie van de database als één bestand op het eigen toestel van de beheerder.
// - Leest alles wat de beheerder volgens tools/firestore.rules mag lezen (LIJST) en schrijft niets. Geen dienst van buiten, geen kosten.
// - Niet in de kopie: wat alleen van één persoon is (trainersopslag, spelervolg: staan ook op het toestel van die trainer),
//   abonnementen op meldingen, limieten en de Toto-voorspellingen.
// - De datum van de laatste kopie staat op dit toestel (vvw.kopie). Bewust geen herinnering (Yannick, 28-12-2026).
// - Bestand: {app, soort:'kopie', tijd, aantal, verzamelingen:{naam:[{id, velden}]}}; velden zijn de ruwe Firestore-velden, zodat ze
//   precies zo terug te zetten zijn.
// - Automatisch: elke nacht naar Google Drive met een Google Apps Script, zie tools/back-up in de repo van Woudenberg. Zelfde LIJST.
(function(){
'use strict';
const LSK='vvw.kopie';
const LIJST=[['aanmeldingen','accounts'],['rollen','rollen'],['teamspeler','spelers en ouders'],['teamdata','teams, kaarten en trainingen'],['spelersinfo','trainingstijden en prikbord'],['teamhulp','rijden en wassen'],['aanwezig','aanwezigheid'],['focus','focuspunten'],
 ['cluboefeningen','club-oefeningen'],['suggesties','suggesties'],['suggestienamen','namen bij suggesties'],['leerlijn','leerlijn'],['uitnodigingen','uitnodigingen'],['spelerlinks','speler-links'],['spelscores','spelscores'],['ouderscores','spelscores ouders'],['spelteams','spelteams'],['spelclub','club-top'],
 ['mvp','MVP-stemmen'],['challenge','thuis-challenge'],['totostand','Toto-stand'],['beheerders','tweede beheerder'],['beheerlog','logboek'],['verwijderd','verwijderde accounts']];
const laatst=()=>{let t=0;try{t=+localStorage.getItem(LSK)||0;}catch(e){}return t;};
const dagen=()=>laatst()?Math.floor((Date.now()-laatst())/864e5):null;
let bezig=false,stap='',uitslag='',fout='';
async function haal(authed,DB,KEY,op){
 const V={};let n=0;const mist=[];
 for(const [col,naam] of LIJST){op(naam);const L=[];let pt='';
  try{do{const j=await authed(DB+'/'+col+KEY+'&pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));
   (j.documents||[]).forEach(d=>L.push({id:d.name.split('/').pop(),velden:d.fields||{}}));pt=j.nextPageToken||'';}while(pt);V[col]=L;n+=L.length;}
  catch(e){if(e&&e.status===403)mist.push(naam);else throw e;}}
 return {V,n,mist};
}
async function maak(authed,DB,KEY,teken){
 if(bezig)return;bezig=true;fout=uitslag='';
 try{const {V,n,mist}=await haal(authed,DB,KEY,x=>{stap=x;teken();});
  if(!n)throw new Error('er kwam niets terug');
  const nu=new Date(),naam='volleybalapp-kopie-'+nu.toLocaleDateString('sv-SE',{timeZone:'Europe/Amsterdam'})+'.json';
  const b=new Blob([JSON.stringify({app:'VolleybalApp',soort:'kopie',tijd:nu.toISOString(),aantal:n,verzamelingen:V})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=naam;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  try{localStorage.setItem(LSK,String(Date.now()));}catch(e){}
  uitslag=naam+' is gedownload: '+n+' gegevens, '+Math.max(1,Math.round(b.size/1024))+' kB.'+(mist.length?' Niet gelukt: '+mist.join(', ')+'.':'');}
 catch(e){fout='De kopie lukte niet: '+(e&&e.message||'onbekende fout')+'. Er is niets gedownload.';}
 finally{bezig=false;stap='';teken();}
}
function html(){
 const esc=VVW.esc,d=dagen();
 return '<h1 class="bhh1">Back-up</h1><p class="sgsub">Eén bestand met alles uit de database: accounts, teams, spelers, kaarten, gedeelde trainingen, aanwezigheid en suggesties. Gaat er iets mis, dan kunnen de gegevens hieruit terug. Elke nacht gaat er vanzelf zo\'n kopie naar de map VolleybalApp back-ups in de Google Drive van Yannick. Die blijft 30 dagen staan. Met de knop maak je er zelf nog een.</p>'
  +'<div class="sgi"><h3>Laatste kopie met de knop op dit toestel: '+(d===null?'nog nooit':d===0?'vandaag':d===1?'gisteren':d+' dagen geleden')+'</h3>'
  +(fout?'<p class="err" role="alert">'+esc(fout)+'</p>':uitslag?'<p role="status">&#10003; '+esc(uitslag)+'</p>':'')
  +'<div class="sgr"><button type="button" class="sgo" data-kop'+(bezig?' disabled':'')+'>'+(bezig?'Ophalen: '+esc(stap)+'&hellip;':'Kopie maken')+'</button></div></div>'
  +'<p class="sgsub">In het bestand staan namen van kinderen en e-mailadressen. Bewaar het op een plek waar alleen jij bij kunt en gooi oude kopieën weg. Niet in de kopie: trainingen die een trainer alleen voor zichzelf bewaarde.</p>';
}
window.vvwKopie={html,maak};
})();
