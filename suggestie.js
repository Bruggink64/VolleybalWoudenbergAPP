// Suggesties binnen de app.
// Trainers sturen bij elke oefening (knop "Suggestie") of via de kop ("Idee of suggestie") een idee in.
// Het formulier staat in de app zelf; inzendingen gaan naar een eigen Firebase-database (Firestore).
// Werkwijze: Nieuw -> Goedkeuren (= opdracht aan Claude) -> Claude maakt een voorstel als pull request met
// "<!-- suggestie: id -->" (en bij een nieuwe oefening "<!-- oefening: nXX -->") in de beschrijving -> Bekijk voorstel (proefversie in de app) -> Live zetten of Aanpassing doorgeven.
// De beheerder opent de lijst via "Beheer" onderaan het formulier of met #beheer achter de link,
// logt in met Google en keurt suggesties goed of af.
//
// Veiligheid: de apiKey en projectId hieronder zijn geen geheimen (Firebase zet ze altijd in de webpagina).
// Wie wat mag, regelen de beveiligingsregels in Firebase (zie tools/firestore.rules):
// iedereen mag alleen een nieuwe suggestie toevoegen, alleen de beheerder mag de lijst lezen en wijzigen.
//
// Zolang FB leeg is, opent de knop nog het oude Google Formulier.
(function(){
const FB={apiKey:'AIzaSyCrzJ9_EqRrELhFap4Aumte7a4P_Z_eVDY',projectId:'vv-woudenberg-trainersapp'};
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSfW4r07un-M1WLEXwtFc9mlvhTlo5_dnSGVkD_UVD9D4X4hRA/viewform?usp=pp_url&entry.534773472=OEFENING';
const ON=!!(FB.apiKey&&FB.projectId);
const SOORT=['Animatie klopt niet','Tekst aanpassen','Nieuwe oefening','Anders','Fout in de app'];
// via de knop Idee? (ideeknop.js), Meer of de kop: het gaat over de app zelf, niet over één oefening
const SOORTAPP=['Idee voor de app','Fout in de app','Nieuwe oefening','Anders'];
const overApp=oef=>oef==='Algemeen'||oef.startsWith('App: ');
const ST={nieuw:'Nieuw',goedgekeurd:'Goedgekeurd',aanpassen:'Aanpassing gevraagd',live:'Gaat live',afgewezen:'Afgewezen',verwerkt:'Verwerkt',bezig:'In behandeling'};
const BEZIG=['goedgekeurd','aanpassen','live'];
const REPO='Bruggink64/VolleybalWoudenbergAPP';

const css=document.createElement('style');
css.textContent='.sug{font-size:14px;padding:5px 9px;background:none}.sugg{margin-left:auto;align-self:center;font-size:14px;padding:6px 12px;margin-bottom:10px;background:#fff}'
+'dialog.sgd{border:0;border-radius:14px;padding:0;width:min(560px,94vw);max-height:88vh;background:var(--card);color:var(--ink);box-shadow:0 20px 60px rgba(0,0,0,.35)}'
+'dialog.sgd::backdrop{background:rgba(0,0,0,.45)}'
+'.sgd form,.sgd .sgb{padding:14px 16px 16px}'
+'.sgd h2{font:800 19px var(--disp);margin:0 0 4px;display:flex;justify-content:space-between;align-items:center;gap:10px}'
+'.sgd h2 button{font:600 14px var(--disp);padding:6px 12px}'+'.sgd.sgp{width:min(980px,98vw);height:92vh;max-height:92vh;overflow:hidden}.sgd.sgp[open]{display:flex;flex-direction:column}.sgp .sgph{padding-bottom:6px}.sgp .sgpf{flex:1;width:100%;border:0;border-top:1px solid var(--line);background:#fff}'
+'.sgd .sgsub{color:var(--mut);font-size:14px;margin:0 0 12px}'
+'.sgd label{display:block;font-size:14px;font-weight:650;margin:12px 0 5px}'
+'.sgd input,.sgd textarea,.sgd select{font:inherit;width:100%;border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--card);color:var(--ink)}'
+'.sgd textarea{min-height:110px;resize:vertical}'
+'.sgd .sgr{display:flex;flex-wrap:wrap;gap:6px}.sgd .sgr button{flex:1 1 auto}'
+'.sgd .sgf{display:flex;gap:8px;align-items:center;margin-top:16px}.sgd .sgf .sgo{margin-left:auto}'
+'.sgd .sgo{background:var(--acc);color:#1d1d1b;border-color:var(--acc);font-weight:700}'
+'.sgd .lnk{background:none;border:0;color:var(--link);padding:4px 0;font-size:14px}'
+'.sgd .err{color:#c0262d;font-size:14px;margin:10px 0 0;min-height:1em}'
+'.sgd .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
+'.sgd .sgtabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}.sgd .sgtabs button{font-size:14px;padding:6px 10px}'
+'.sgd .sgi{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:10px}'
+'.sgd .sgteams{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.sgd .sgchip{display:inline-flex;align-items:center;gap:4px;background:rgba(255,209,0,.18);border:1px solid #ffd100;border-radius:999px;padding:2px 4px 2px 10px;font-weight:600;font-size:.9em}.sgd .sgchip button{border:0;background:none;padding:0 6px;cursor:pointer;font-size:1.1em;line-height:1;color:inherit}.sgd .sgteams select{width:auto}'
+'.sgd .sgtr .trkop{display:flex;align-items:flex-start;gap:10px}.sgd .trnm{flex:1;min-width:0}.sgd .trnm>b{display:block;font-size:15px}.sgd .trnm small{display:block;color:var(--mut);font-size:14px;overflow-wrap:anywhere}.sgd .trnm .trwarn{color:#f59e0b;font-weight:650}'
+'.sgd .sgtr .trw{flex:0 0 auto;font-size:14px;padding:5px 10px;background:transparent;color:#f87171;border:1px solid rgba(248,113,113,.55);border-radius:8px;box-shadow:none}.sgd .sgtr .trw:hover{background:rgba(248,113,113,.12)}'
+'.sgd label.trsw,.sgd .trsw{position:relative;display:flex;align-items:center;gap:10px;margin:10px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-size:14px;font-weight:650;cursor:pointer}.sgd .trsw small{display:block;color:var(--mut);font-weight:400;font-size:14px}.sgd .trvast{cursor:default}'
+'.sgd .trsw input{position:absolute;opacity:0;width:1px;height:1px;margin:0;padding:0}.sgd .trbox{flex:0 0 auto;width:20px;height:20px;border:2px solid var(--mut);border-radius:5px;display:grid;place-items:center}'
+'.sgd .trsw input:checked+.trbox,.sgd .trvast .trbox{background:var(--acc);border-color:var(--acc)}.sgd .trsw input:checked+.trbox::after,.sgd .trvast .trbox::after{content:"";width:5px;height:10px;border:solid #1d1d1b;border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}'
+'.sgd .trsw input:focus-visible+.trbox{outline:2px solid var(--acc);outline-offset:2px}.sgd .trsw:has(input:checked){border-color:rgba(255,209,0,.5)}.sgd .sgtr .sgteams{margin-top:10px}.sgd .sgtr .sgteams>small{color:var(--mut);font-weight:650}.sgd .sgtr .sgteams select{font-size:14px;padding:5px 28px 5px 10px;min-height:0;height:auto;border-radius:8px}.sgd .sgtr .sgchip{padding:3px 4px 3px 10px}.sgd .sgtr .sgchip button{border:0!important;background:none!important;box-shadow:none!important;min-height:0;min-width:0;padding:0 6px;outline-offset:1px}'
+'.sgd .sgi h3{font:700 14.5px var(--disp);margin:0 0 2px}'
+'.sgd .sgi .m{color:var(--mut);font-size:14px;margin:0 0 6px}'
+'.sgd .sgi p.t{margin:0 0 8px;white-space:pre-wrap;overflow-wrap:anywhere}'
+'.sgd .sgi .sgr button{flex:0 1 auto;font-size:14px;padding:6px 10px}'
+'.sgd .pill{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:1px 8px;background:var(--chip);margin-left:6px;vertical-align:1px}'
+'.sgd .pill.nieuw{background:var(--acc);color:#1d1d1b}.sgd .sgx a{color:var(--link)}.sgd .sgx p+p{margin-top:6px}.sgd .sgo2{margin:0 0 8px}.sgd .sgo2 label{margin-top:0}'
+'.sgd .sgx{border-left:4px solid var(--blue);background:var(--chip);border-radius:8px;padding:8px 10px;margin:0 0 8px}'
+'.sgd .sgx b{display:block;font-size:14px;margin-bottom:2px}.sgd .sgx p{margin:0;white-space:pre-wrap}.sgd .sgx small{color:var(--mut)}';
// grote beheerpagina (december 2026): volledig scherm, zijbalk links (op de telefoon een rij bovenaan)
css.textContent+='dialog.sgd.sgvol{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;border:0!important;border-radius:0!important;outline:0;box-shadow:none!important;overflow:auto;overscroll-behavior:contain}'
+'.sgvol .bhp{padding:0;display:grid;grid-template-columns:240px minmax(0,1fr);grid-template-rows:auto 1fr;min-height:100%}'
+'.sgvol .bhkop{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding:12px 24px;border-bottom:1px solid var(--line)}.sgvol .bhkop>div{flex:1;min-width:0}.sgvol .bhkop h2{margin:0;font-size:21px}.sgvol .bhkop small{color:var(--mut);font-size:14px}.sgvol .bhkop .sgr button{font-size:14px;padding:8px 14px}'
+'.sgvol .bhnav{position:sticky;top:0;z-index:2;align-self:start;display:flex;flex-direction:column;gap:3px;padding:16px 12px}'
+'.sgvol .bhnav button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:none;box-shadow:none;padding:10px 12px;border-radius:8px;font-weight:550;color:var(--ink)}'
+'.sgvol .bhnav button span{flex:1}.sgvol .bhnav button.on{background:var(--chip);font-weight:750;box-shadow:inset 3px 0 0 var(--acc)}'
+'.sgvol .bhnav b{background:var(--acc);color:#1d1d1b;border-radius:999px;font-size:12px;padding:1px 8px}.sgvol .bhnav .lnk{margin-top:14px;color:var(--mut);font-weight:500}'
+'.sgvol .bhmain{padding:22px 28px 48px;min-width:0;border-left:1px solid var(--line)}'
+'.sgvol .bhkop h2{font-size:24px!important;line-height:1}.sgvol .bhvak h2{font-size:18px!important}.sgvol .sgr select{width:auto}.sgvol .bhrij b{color:var(--ink)}'
+'.sgd .bhh1{font:800 24px var(--disp);margin:0 0 14px}'
+'.sgd .bhtels{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:0 0 16px}'
+'.sgd .bhtel{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);box-shadow:none;height:auto}'
+'.sgd .bhtel b{font:800 30px var(--disp);line-height:1.1}.sgd .bhtel small{color:var(--mut);font-size:14px;font-weight:500}.sgd .bhtel.bhgeel{border-color:var(--acc);box-shadow:inset 0 3px 0 var(--acc)}'
+'.sgd .bhtwee{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;align-items:start}'
+'.sgd .bhvak{border:1px solid var(--line);border-radius:12px;padding:14px 16px}.sgd .bhvak h2{font-size:16px;margin:0 0 10px}'
+'.sgd .bhrij{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px;border-radius:8px;background:var(--chip);margin:0 0 8px}.sgd .bhrij>span:first-child{flex:1 1 200px;min-width:0}.sgd .bhrij small{display:block;color:var(--mut);font-size:14px}.sgd .bhrij button{font-size:14px;padding:6px 12px}'
+'.sgd .sgtr>summary.trsum::before{content:none!important;display:none!important}.sgd .sgtr>summary.trsum{list-style:none;display:flex;align-items:center;gap:10px;cursor:pointer;min-height:44px;margin:-4px 0}.sgd .sgtr>summary.trsum::-webkit-details-marker{display:none}.sgd .trsum .trnm{flex:1;min-width:0}.sgd .trsum .trnm>b{display:inline;font-size:15px}.sgd .trtl{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.sgd .trtm{font-size:12px;font-weight:650;border-radius:6px;padding:1px 7px;background:rgba(255,209,0,.14);color:var(--acc)}.sgd .trpijl{flex:0 0 auto;width:9px;height:9px;border:solid var(--mut);border-width:0 2px 2px 0;transform:rotate(45deg);margin:0 6px 4px;transition:transform .15s}.sgd .sgtr[open]>summary .trpijl{transform:rotate(-135deg);margin-bottom:-4px}.sgd .sgtr .trbody{margin-top:8px;border-top:1px solid var(--line);padding-top:8px}.sgd .sgtr .trbody .trkop{margin-top:2px}'
+'.sgd .trnaam{display:flex;gap:8px;align-items:center;margin:10px 0 0}.sgd .trnaam label{flex:1;display:flex;align-items:center;gap:8px;font-weight:650;font-size:14px;min-width:0}.sgd .trnaam input{flex:1;min-width:0;font-size:15px}.sgd .trnaam button{flex:0 0 auto}'
+'.sgd .bhgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px;align-items:start;margin:0 0 14px}.sgd .bhgrid .sgi{margin:0}'
+'.sgd .bhfilt{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 12px}.sgd .bhfilt button{font-size:14px;padding:6px 12px}.sgd .bhfilt button.on{border-color:var(--acc)!important;background:var(--acc)!important;color:#1d1d1b!important}.sgd .bhfilt select,.sgd .bhfilt input{width:auto}'
+'.sgd .bhteam{border:1px solid var(--line);border-radius:12px;padding:12px 14px 2px;margin:0 0 14px}.sgd .bhteam[hidden],.sgd .bhteam [hidden]{display:none!important}.sgd .bhteam h3{font-size:18px;margin:0 0 8px}.sgd .bhteam h3 small{font-size:14px;font-weight:500;color:var(--mut);margin-left:4px}.sgd .bhteam h4{font-size:14px;font-weight:650;color:var(--mut);margin:0 0 6px}.sgd .trtm.and{background:var(--chip);color:var(--mut)}.sgd .trnm small.trook{display:inline;font-size:12px;align-self:center}'
+'.sgd .bhlog{margin:0 0 14px}.sgd .bhlog[hidden],.sgd .bhlog [hidden]{display:none!important}.sgd .bhlog .bhrij b{overflow-wrap:anywhere}.sgd .bhtb{margin-top:12px}.sgd details.bhtb summary{cursor:pointer;font-size:14px;color:var(--mut)}.sgd .bhrol{display:inline-block;margin-left:6px;font-size:11.5px;font-weight:700;border:1px solid currentColor;border-radius:999px;padding:0 8px;vertical-align:2px}'
+'@media (max-width:760px){.sgvol .bhp{grid-template-columns:1fr;grid-template-rows:auto auto 1fr}.sgvol .bhkop{padding:10px 14px}.sgvol .bhkop small{display:none}.sgvol .bhkop h2{font-size:20px!important}.sgvol .bhnav{flex-direction:row;overflow-x:auto;background:var(--card);border-bottom:1px solid var(--line);padding:8px 10px}.sgvol .bhnav button{width:auto;white-space:nowrap;flex:0 0 auto;padding:8px 10px}.sgvol .bhnav button.on{box-shadow:inset 0 -3px 0 var(--acc)}.sgvol .bhnav .lnk{margin:0}.sgvol .bhmain{padding:16px 14px 48px;border-left:0}.sgd .bhgrid,.sgd .bhtwee{grid-template-columns:1fr}.sgd .bhtels{grid-template-columns:1fr 1fr}}'
+'.sgvol .bhg4{display:none}.sgvol .bhsub{display:flex;flex-direction:column;gap:3px}.sgvol .bhsub>small{font-size:14px;font-weight:700;color:var(--mut);padding:14px 12px 2px}'
+'.sgd .bhvw{border:1px solid var(--line);border-radius:12px;margin:0 0 10px;background:var(--card)}.sgd .bhvw>summary{cursor:pointer;font-weight:650;padding:12px 14px;min-height:20px}.sgd .bhvw>div{padding:0 14px 12px}'
+'@media (max-width:760px){.sgvol .bhp:has(>.bhgr){grid-template-rows:none;align-content:start}.sgvol .bhgr{display:contents}'
 +'.sgvol .bhg4{position:sticky;top:0;z-index:2;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:var(--card);border-bottom:1px solid var(--line);padding:0 6px}'
 +'.sgvol .bhg4 button{position:relative;width:100%;min-width:0;justify-content:center;text-align:center;padding:12px 2px;font-size:15px;border-radius:0;background:none!important}.sgvol .bhg4 button span{flex:0 1 auto}.sgvol .bhg4 button b{position:absolute;top:1px;right:2px;font-size:12px;padding:0 6px}'
 +'.sgvol .bhsub{display:none}.sgvol .bhsub.nu:not(.een){display:flex;flex-direction:row;flex-wrap:wrap;gap:8px;padding:12px 14px 0}.sgvol .bhsub>small{display:none}'
 +'.sgvol .bhsub button{border:1px solid var(--line);border-radius:999px;padding:8px 14px;font-size:15px}.sgvol .bhsub button.on{box-shadow:none;border-color:var(--ink)}.sgvol .bhsub .lnk{border-color:transparent}}';
document.head.appendChild(css);

const esc=VVW.esc; // util.js
// meldingen: de gewone toast ligt achter een open dialoog (beheerpagina); daarom ook een melding in de dialoog zelf
let msgT=null;
const msg=t=>{if(typeof window.toast==='function')window.toast(t);
 try{const d=window.dlg||(typeof dlg!=='undefined'?dlg:null);if(!d||!d.open)return;let e=d.querySelector('.sgmsg');
  if(!e){e=document.createElement('div');e.className='sgmsg';e.setAttribute('role','status');e.style.cssText='position:fixed;left:50%;bottom:20px;transform:translateX(-50%);max-width:90vw;background:#111;color:#fff;border:2px solid #facc15;border-radius:10px;padding:10px 14px;z-index:99;font-size:15px;box-shadow:0 4px 18px rgba(0,0,0,.4)';d.appendChild(e);}
  e.textContent=t;e.hidden=false;clearTimeout(msgT);msgT=setTimeout(()=>{e.hidden=true;},4000);}catch(x){}};
const LS={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v);}catch(e){}}};

// ---------- Firestore en inloggen via de REST-API (geen extra bibliotheek nodig) ----------
const DB='https://firestore.googleapis.com/v1/projects/'+FB.projectId+'/databases/(default)/documents';
const KEY='?key='+encodeURIComponent(FB.apiKey);
const str=v=>({stringValue:String(v)});
const val=f=>f?(f.stringValue!=null?f.stringValue:f.timestampValue!=null?f.timestampValue:''):'';
// tijdslimiet: een stap die blijft hangen (slechte verbinding, geblokkeerde opslag) geeft na een tijd een fout met tijd:true
function opTijd(p,ms,wat){let t;return Promise.race([p,new Promise((_,nee)=>{t=setTimeout(()=>nee(Object.assign(new Error('duurt te lang: '+wat),{tijd:true,code:'timeout',stap:wat})),ms);})]).finally(()=>clearTimeout(t));}
async function api(url,opt){
 opt=opt||{};let ab=null,t=null;
 if(!opt.signal&&typeof AbortController==='function'){ab=new AbortController();opt.signal=ab.signal;t=setTimeout(()=>ab.abort(),20000);}
 let r;try{r=await fetch(url,opt);}
 catch(e){if(ab&&ab.signal.aborted)throw Object.assign(new Error('duurt te lang: online opslag'),{tijd:true,code:'timeout',stap:'online opslag'});throw e;}
 finally{if(t)clearTimeout(t);}const j=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error((j.error&&j.error.message)||('HTTP '+r.status));e.status=r.status;throw e;}
 return j;
}
// inloggen met Google (Firebase Authentication). De Firebase-bibliotheek wordt alleen geladen als iemand
// de beheerpagina opent; trainers die een suggestie sturen hebben hem niet nodig. Firebase onthoudt de inlog op dit apparaat.
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
let fbp=null;
function fb(){
 if(!fbp)fbp=Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js')]).then(async([A,U])=>{
  const app=A.initializeApp({apiKey:FB.apiKey,projectId:FB.projectId,authDomain:FB.projectId+'.firebaseapp.com'},'suggesties');
  const auth=U.getAuth(app);
  await opTijd(new Promise(r=>{const off=U.onAuthStateChanged(auth,()=>{off();r();});}),15000,'inlog controleren');
  return {auth,U};
 });
 // laden van de bibliotheek of de inlogcontrole hangt: na 20 s een fout, en de volgende keer opnieuw proberen
 const p=fbp;
 return opTijd(p,20000,'inlog-bibliotheek laden').catch(e=>{if(fbp===p)fbp=null;throw e;});
}
// mail vanuit de postbus van de vereniging (Cloudflare Worker, tools/mail). Bevestigen en wachtwoord: leeg of storing, dan verstuurt Firebase de mail.
const MAILHULP='https://volleybalapp-mail.yannick-bruggink.workers.dev';
const FBVAN='noreply@'+FB.projectId+'.firebaseapp.com';
// vraag de Worker om te mailen; geen verbinding of een storing = een fout (status 0 of 5xx)
async function mailhulp(pad,body,ms){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||15000);
 try{const r=await fetch(MAILHULP+pad,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal}),j=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(j.fout||'mail'),{status:r.status,code:r.status===429?'auth/too-many-requests':'mail'});return j;}
 finally{clearTimeout(t);}
}
async function stuurBev(auth,U){
 const u=auth.currentUser;
 if(MAILHULP){
  try{const j=await mailhulp('/bevestig',{idToken:await u.getIdToken()});if(j.van)LS.set('vvw.mailvan',j.van);return;}
  catch(e){if(e&&e.status===429)throw e;}
 }
 U.useDeviceLanguage(auth);await U.sendEmailVerification(u);LS.set('vvw.mailvan',null);
}
const AUTH={
 async login(){const {auth,U}=await fb();await U.signInWithPopup(auth,new U.GoogleAuthProvider());},
 // inloggen met e-mail en een zelfgekozen wachtwoord (voor trainers zonder Google-account)
 async mail(adres,ww,nieuw,naam){const {auth,U}=await fb();await (nieuw?U.createUserWithEmailAndPassword:U.signInWithEmailAndPassword)(auth,adres,ww);
  if(nieuw&&naam){try{await AUTH.naam(naam);}catch(e){}} // lukt het niet, dan vraagt het aanmelden bij een team er nog eens om
  // nieuw account met e-mail: meteen een mail om het adres te bevestigen (pas daarna kan de beheerder je als trainer aanwijzen)
  if(nieuw&&auth.currentUser&&!auth.currentUser.emailVerified){try{await stuurBev(auth,U);}catch(e){}}},
 // de naam bij het account zelf (Firebase Authentication): geldt op elk toestel
 async naam(n){const {auth,U}=await fb();if(!auth.currentUser)throw Object.assign(new Error('niet ingelogd'),{status:401});await U.updateProfile(auth.currentUser,{displayName:n});},
 async bevestig(){const {auth,U}=await fb();if(auth.currentUser)await stuurBev(auth,U);},
 // na het klikken op de link in de mail: gegevens opnieuw ophalen en een nieuw token, zodat de regels het zien
 async ververs(){const {auth}=await fb();const u=auth.currentUser;if(!u)return false;await u.reload();if(u.emailVerified)await u.getIdToken(true);return !!u.emailVerified;},
 // nieuw wachtwoord: geeft het adres van de afzender terug
 async reset(adres){
  if(MAILHULP)try{const j=await mailhulp('/wachtwoord',{email:adres});return j.van||FBVAN;}catch(e){if(e&&e.status===429)throw e;}
  const {auth,U}=await fb();U.useDeviceLanguage(auth);await U.sendPasswordResetEmail(auth,adres);return FBVAN;},
 async token(){try{const {auth}=await fb();accNu=(auth.currentUser&&Date.parse(auth.currentUser.metadata&&auth.currentUser.metadata.creationTime))||0;return auth.currentUser?await opTijd(auth.currentUser.getIdToken(),15000,'inlogsleutel vernieuwen'):null;}catch(e){if(e&&e.tijd)throw e;return null;}},
 async logout(){try{const {auth,U}=await fb();await U.signOut(auth);}catch(e){}}
};
async function authed(url,opt){
 const t=await AUTH.token();if(!t){const e=new Error('niet ingelogd');e.status=401;throw e;}
 opt=opt||{};opt.headers=Object.assign({'Authorization':'Bearer '+t},opt.headers||{});
 const j=await api(url,opt);if(geeftMelding(url,opt))seintje(t,collectie(url));
 return j;
}
// ---------- logboek van Beheer (december 2026) ----------
// Elke wijziging in Beheer gaat in één schrijfactie samen met een logregel (beheerlog: wie, wat, wanneer) naar Firestore: alles lukt, of
// niets. Voor de tweede beheerder dwingen de regels dat af (tools/firestore.rules, gelogd). Nieuwe knop in Beheer: gebruik logSchrijf.
const DOCS='projects/'+FB.projectId+'/databases/(default)/documents/';
const wZet=(pad,fields,mask)=>Object.assign({update:{name:DOCS+pad,fields}},mask?{updateMask:{fieldPaths:mask}}:{});
const wWeg=pad=>({delete:DOCS+pad});
const nuV=()=>({timestampValue:new Date().toISOString()});
// stil (seizoenswissel, alleen de beheerder): zonder beheerstempel en zonder seintje, want dan gaan er tientallen schrijfacties vlak na elkaar
async function logSchrijf(tekst,W,stil){
 const u=(await fb()).auth.currentUser;if(!u)throw Object.assign(new Error('niet ingelogd'),{status:401});
 const id=nieuwDocId(),paden=W.map(w=>(w.delete||w.update.name).slice(DOCS.length)),tijd=[{fieldPath:'tijd',setToServerValue:'REQUEST_TIME'}],
  ik=BH.get(u.uid),naam=ik?ik.naam:String(u.displayName||u.email||'').slice(0,80);
 await authed(DB+':commit'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:[
  {update:{name:DOCS+'beheerlog/'+id,fields:{uid:str(u.uid),naam:str(naam),tekst:str(String(tekst).slice(0,300)),doel:{arrayValue:{values:paden.map(str)}}}},updateTransforms:tijd,currentDocument:{exists:false}}].concat(
  stil?[]:[{update:{name:DOCS+'beheerstempel/'+u.uid,fields:{log:str(id)}},updateTransforms:tijd}],W)})});
 LOG=null; // volgende keer opnieuw ophalen
 if(!stil)seinBij(W);
}
// beheerders: BH = tweede beheerder(s), uid -> {naam,door}. hfUid = de beheerder zelf (vast in de regels, op e-mailadres);
// een tweede beheerder kent hem uit 'door'. RES = ik ben zelf de tweede beheerder: suggesties en beheerders alleen bekijken.
let BH=new Map(),hfUid='',RES=false,bhFout='',LOG=null,logFout='',logMeer='',logZoek='';
const isBeh=id=>!!id&&(id===hfUid||BH.has(id));
async function behLaad(){
 const j=await authed(DB+'/beheerders'+KEY+'&pageSize=50');
 BH=new Map((j.documents||[]).map(d=>{const f=d.fields||{};return [d.name.split('/').pop(),{naam:val(f.naam),door:val(f.door)}];}));
 RES=BH.has(ikUid);hfUid=RES?BH.get(ikUid).door:ikUid;LS.set('sgReserve',RES?'1':null);
}
// aanwijzen of weghalen: alleen de beheerder zelf. Bij weghalen ook zijn beheer-meldingen uit
const wBeh=t=>wZet('beheerders/'+t.id,{naam:str(wieT(t)),door:str(ikUid),tijd:nuV()});
const behZet=(t,aan)=>logSchrijf(wieT(t)+(aan?' is nu tweede beheerder':' is geen tweede beheerder meer'),aan?[wBeh(t)]:[wWeg('beheerders/'+t.id),wWeg('pushbeheer/'+t.id)]);
const LOGN=100,logFt=e=>e.status===403?'Het logboek staat nog niet aan (Firestore-regels).':'Logboek laden lukte niet: '+e.message;
async function logLaad(meer){
 const j=await authed(DB+'/beheerlog'+KEY+'&pageSize='+LOGN+'&orderBy='+encodeURIComponent('tijd desc')+(meer&&logMeer?'&pageToken='+encodeURIComponent(logMeer):''));
 const L=(j.documents||[]).map(d=>{const f=d.fields||{};return {uid:val(f.uid),naam:val(f.naam),tekst:val(f.tekst),tijd:val(f.tijd)};});
 LOG=meer&&LOG?LOG.concat(L):L;logMeer=j.nextPageToken||'';
}
// na een jaar gaan logregels vanzelf weg (hooguit één keer per dag kijken, alleen bij de beheerder zelf)
async function logOpruimen(){
 if(RES||Date.now()-(+LS.get('sgLogOp')||0)<864e5)return;LS.set('sgLogOp',String(Date.now()));
 const j=await authed(DB+':runQuery'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'beheerlog'}],
  where:{fieldFilter:{field:{fieldPath:'tijd'},op:'LESS_THAN',value:{timestampValue:new Date(Date.now()-366*864e5).toISOString()}}},limit:200}})});
 const W=(Array.isArray(j)?j:[]).filter(x=>x&&x.document).map(x=>({delete:x.document.name}));
 if(W.length)await authed(DB+':commit'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:W})});
}
function logHtml(){
 if(!LOG&&!logFout)return '<h1 class="bhh1">Logboek</h1><p class="sgsub">Laden...</p>';
 const dag=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long',year:'numeric'});},uur=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});};
 let h='<h1 class="bhh1">Logboek</h1><p class="sgsub">Wie wat wijzigde in Beheer, nieuwste bovenaan. Niemand kan een regel aanpassen; na een jaar gaat hij vanzelf weg. Wat trainers in hun eigen team doen, staat hier niet.</p>';
 if(logFout)return h+'<p class="err">'+esc(logFout)+'</p>';
 if(!LOG.length)return h+'<p class="sgsub">Nog niets gewijzigd sinds het logboek er is.</p>';
 h+='<div class="bhfilt"><input type="search" data-lz placeholder="Zoek op naam of wijziging" aria-label="Zoek in het logboek" value="'+esc(logZoek)+'" style="min-width:240px"></div>';
 const D=new Map();LOG.forEach(x=>{const k=dag(x.tijd);if(!D.has(k))D.set(k,[]);D.get(k).push(x);});
 for(const [k,L] of D)h+='<section class="bhvak bhlog" data-lg><h2>'+esc(k)+'</h2>'+L.map(x=>'<div class="bhrij" data-lr="'+esc((x.naam+' '+x.tekst).toLowerCase())+'"><span><b>'+esc(x.tekst)+'</b><small>'+esc(uur(x.tijd))+' · '+esc(x.naam||'onbekend')+(x.uid!==hfUid?' (tweede beheerder)':'')+'</small></span></div>').join('')+'</section>';
 return h+'<p class="sgsub" data-lleeg hidden>Niets gevonden.</p>'+(logMeer?'<div class="sgr"><button type="button" data-lm>Toon oudere</button></div>':'');
}
// ---------- meldingen meteen (december 2026) ----------
// Na een wijziging waar een melding bij hoort krijgt de verzender (tools/bezorger/) een seintje; die kijkt dan zelf in de database wat er
// nieuw is en stuurt het meteen. Lukt het seintje niet, dan vindt de controle van elk kwartier het. Nieuwe soort melding? Zet hem hier ook bij.
function geeftMelding(url,opt){
 if(!opt||!/^(PATCH|POST)$/.test(opt.method||'')||typeof opt.body!=='string'||/:runQuery/.test(url))return false;
 const b=opt.body,m=/\/documents\/(\w+)\//.exec(url),col=m?m[1]:'',st=x=>new RegExp('"status":\\{"stringValue":"('+x+')"').test(b);
 if(col==='teamspeler')return st('nieuw|ok|nee');                          // aanmelding, en akkoord of weigering daarop
 if(col==='rollen')return b.includes('"officieel":{"booleanValue":true');   // trainer geworden
 if(col==='aanmeldingen')return b.includes('"trainer":')||versAccount();      // trainer-verzoek, nieuw account
 if(col==='spelersinfo')return b.includes('"prik":')&&b.includes('\\"m\\":1'); // prikbord met pushmelding
 if(col==='teamhulp')return /"ruil":\{"booleanValue":true/.test(b);         // rij- of wasbeurt aangeboden
 if(col==='compliment')return true;                                          // compliment van een teamgenoot
 if(col==='liveduel')return true;                                            // uitnodiging om nu live te spelen
 if(col==='duel')return true;                                                // teamgenoot is aan zet in een duel
 if(col==='suggesties')return st('verwerkt');                              // inzender: staat live
 return false;
}
let accNu=0; // tijdstip waarop het ingelogde account is gemaakt
const versAccount=()=>accNu>Date.now()-10*60e3;
// wijzigingen die samen in één schrijfactie gingen (commit)
async function seinBij(W){
 const M=W.filter(w=>w.update).map(w=>[w.update.name.slice(DOCS.length),w.update.fields]).filter(([p,f])=>geeftMelding(DB+'/'+p,{method:'PATCH',body:JSON.stringify({fields:f})}));if(!M.length)return;
 try{const t=await AUTH.token();if(t)M.forEach(([p])=>seintje(t,p.split('/')[0]));}catch(e){}
}
let seinT=0;const seinW=new Set();
const collectie=url=>(/\/documents\/(\w+)\//.exec(url)||[])[1]||'';
function seintje(tok,wat){
 clearTimeout(seinT);seinW.add(wat||''); // meerdere wijzigingen vlak na elkaar: één seintje
 seinT=setTimeout(()=>{const L=[...seinW];seinW.clear();try{fetch(vvwPush.adres+'/nu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({toestel:tok},L.includes('')?{}:{wat:L})),keepalive:true}).catch(()=>{});}catch(e){}},400);
}
const seinAnoniem=wat=>{try{window.vvwAnoniem.sessie().then(s=>seintje(s.tok,wat)).catch(()=>{});}catch(e){}};
// mailmelding via Web3Forms (publieke sleutel; het ontvangende adres staat bij Web3Forms, niet hier)
const MAILKEY='bf125108-ba1e-4acc-a8e0-274d913dd738';
function meld(d){
 try{fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
  body:JSON.stringify({access_key:MAILKEY,subject:'Nieuwe suggestie: '+String(d.oefening).slice(0,80),from_name:'VolleybalApp',
   message:'Oefening: '+d.oefening+'\nSoort: '+d.soort+'\nNaam: '+(d.naam||'(geen)')+'\n\n'+d.tekst+'\n\nBeheren: '+location.origin+location.pathname+'#beheer'})}).catch(()=>{});}catch(e){}
}
// insturen via anoniem.js (onzichtbaar anoniem account met een limiet per minuut, tegen spam)
const nieuwDocId=()=>{const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',r=new Uint8Array(20);crypto.getRandomValues(r);return Array.from(r,x=>a[x%62]).join('');};
function send(d){
 if(!window.vvwAnoniem)return Promise.reject(new Error('anoniem.js ontbreekt'));
 const id=nieuwDocId();
 return window.vvwAnoniem.stuur('suggestie',[{pad:'suggesties/'+id,fields:{
  oefening:str(d.oefening),soort:str(d.soort),tekst:str(d.tekst),naam:str(d.naam),status:str('nieuw'),tijd:{timestampValue:new Date().toISOString()}}}]).then(()=>{seinAnoniem('suggesties');return id;});
}
// ---------- pushmelding (december 2026): wie een suggestie instuurt kan een melding krijgen zodra hij live staat ----------
// Geen account nodig; zie push.js (pushsug) en tools/push-beheer.mjs. Had iemand dit al aangezet, dan gaat een nieuwe suggestie stil mee.
function pushInzender(id){
 try{const P=window.vvwPush;if(!P||!id)return;
  if(P.sugStaatAan()){P.sugErbij(id);return;}
  if(localStorage.getItem('vvw.pushsugnee')||P.kan()!=='ok')return;
  setTimeout(()=>{
   const b=document.createElement('div');b.className='noprint';b.setAttribute('role','status');
   b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9000;width:min(440px,92vw);background:var(--card,#14161a);color:var(--ink,#fff);border:1px solid var(--acc,#ffd100);border-radius:14px;padding:12px 14px;box-shadow:0 12px 34px rgba(0,0,0,.45);font-size:14px';
   const k='border:0;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;';
   b.innerHTML='<div>&#128276; Wil je een melding op je telefoon als je suggestie live staat? Er wordt geen naam bewaard.</div><div style="display:flex;gap:8px;margin-top:10px"><button type="button" data-ja style="'+k+'background:var(--acc,#ffd100);color:#111">Ja, meld mij</button><button type="button" data-nee style="'+k+'background:transparent;color:inherit;border:1px solid var(--line,#444)">Nee, dank je</button></div><div data-fout style="margin-top:6px;color:#f87171;display:none"></div>';
   document.body.appendChild(b);
   b.querySelector('[data-nee]').onclick=()=>{try{localStorage.setItem('vvw.pushsugnee','1');}catch(e){}b.remove();};
   b.querySelector('[data-ja]').onclick=async()=>{try{await P.sugAan(id);b.remove();msg('Gelukt: je krijgt een melding zodra je suggestie live staat.');}
    catch(e){const f=b.querySelector('[data-fout]');f.style.display='block';f.textContent=e&&e.code==='geblokkeerd'?'Meldingen zijn geweigerd of staan uit voor deze app.':'Aanzetten lukte niet. Probeer het later opnieuw.';}};
  },900);}catch(e){}
}
// ---------- melding aan de inzender (december 2026) ----------
// De app onthoudt (alleen op dit apparaat) welke suggesties hier zijn ingestuurd: id, titel en wat de inzender al te zien kreeg.
// Bij openen en bij terugkomen in de app vraagt hij de status van die suggesties op (goedgekeurd, aanpassen, live en verwerkt zijn
// zonder inloggen leesbaar, zie tools/firestore.rules) en toont dan een melding. Er gaat geen naam of ander persoonsgegeven mee.
const MIJN='vvw.mijnsug';
const mijnLees=()=>{try{const a=JSON.parse(LS.get(MIJN)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
const mijnBewaar=a=>LS.set(MIJN,a.length?JSON.stringify(a.slice(-20)):null);
function mijnToevoegen(id,oef){if(!id)return;const a=mijnLees();a.push({id,t:String(oef||'').slice(0,60),n:Date.now(),z:''});mijnBewaar(a);}
function mijnBanner(tekst){
 let b=document.getElementById('vvwSugMelding');
 if(!b){b=document.createElement('div');b.id='vvwSugMelding';b.className='noprint';b.setAttribute('role','status');
  b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9000;width:min(440px,92vw);background:var(--card,#14161a);color:var(--ink,#fff);border:1px solid var(--acc,#ffd100);border-radius:14px;padding:12px 14px;box-shadow:0 12px 34px rgba(0,0,0,.45);display:flex;gap:10px;align-items:flex-start;font-size:14px';
  document.body.appendChild(b);}
 b.innerHTML='<span style="flex:1">'+esc(tekst)+'</span><button type="button" style="border:0;border-radius:8px;padding:6px 10px;font-weight:700;background:var(--acc,#ffd100);color:#111;cursor:pointer">Ok</button>';
 b.querySelector('button').onclick=()=>b.remove();
}
let mijnBezig=false;
async function mijnControle(){
 if(mijnBezig||!ON)return;const a=mijnLees();if(!a.length)return;mijnBezig=true;
 try{
  const nu=Date.now(),meldingen=[];let wijzig=false;const rest=[];
  for(const it of a){
   if(nu-(it.n||0)>45*864e5){wijzig=true;continue;} // na ruim een maand niet meer volgen
   let st='';
   try{const r=await fetch(DB+'/suggesties/'+encodeURIComponent(it.id)+KEY);if(r.ok){const j=await r.json();st=val((j.fields||{}).status);}}catch(e){rest.push(it);continue;}
   // 403/404 = nog nieuw (of verwijderd): niets te melden
   const titel=it.t?' "'+it.t+'"':'';
   if(st==='verwerkt'){meldingen.push('Je suggestie'+titel+' is live in de app. Bedankt!');wijzig=true;continue;}
   if(st==='live'&&it.z!=='live'){meldingen.push('Je suggestie'+titel+' wordt nu live gezet.');it.z='live';wijzig=true;}
   else if(st==='aanpassen'&&it.z!=='aanpassen'&&it.z!=='live'){it.z='aanpassen';wijzig=true;}
   else if(st==='goedgekeurd'&&!it.z){meldingen.push('Je suggestie'+titel+' is goedgekeurd. Claude werkt hem uit.');it.z='goedgekeurd';wijzig=true;}
   rest.push(it);
  }
  if(wijzig)mijnBewaar(rest);
  if(meldingen.length)mijnBanner(meldingen.join(' '));
 }finally{mijnBezig=false;}
}
if(ON){setTimeout(mijnControle,6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(mijnControle,1500);});}
async function list(){
 let out=[],pt='';
 do{const j=await authed(DB+'/suggesties'+KEY+'&pageSize=300&orderBy='+encodeURIComponent('tijd desc')+(pt?'&pageToken='+encodeURIComponent(pt):''));
  (j.documents||[]).forEach(d=>{const f=d.fields||{};out.push({id:d.name.split('/').pop(),oefening:val(f.oefening),soort:val(f.soort),tekst:val(f.tekst),naam:val(f.naam),status:val(f.status)||'nieuw',tijd:val(f.tijd),opmerking:val(f.opmerking)});});
  pt=j.nextPageToken||'';}while(pt&&out.length<3000);
 return out;
}
// alleen de suggesties waar nog iets mee moet (nieuw, goedgekeurd, aanpassen): voor het belletje in de kop.
// Zuinig met het gratis leestegoed van Firebase: niet steeds alle suggesties ophalen.
async function openList(){
 const j=await authed(DB+':runQuery'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'suggesties'}],
  where:{fieldFilter:{field:{fieldPath:'status'},op:'IN',value:{arrayValue:{values:['nieuw','goedgekeurd','aanpassen'].map(v=>({stringValue:v}))}}}},limit:500}})});
 return (Array.isArray(j)?j:[]).filter(r=>r&&r.document).map(r=>{const d=r.document,f=d.fields||{};return {id:d.name.split('/').pop(),status:val(f.status)||'nieuw',opmerking:val(f.opmerking)};});
}
const setFields=(id,o,log)=>log?logSchrijf(log,[wZet('suggesties/'+id,Object.fromEntries(Object.entries(o).map(([k,v])=>[k,str(v)])),Object.keys(o))]):authed(DB+'/suggesties/'+id+KEY+Object.keys(o).map(k=>'&updateMask.fieldPaths='+k).join(''),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,str(v)]))})});
// Suggesties in behandeling (BEZIG) zijn zonder inloggen leesbaar (voor Claude). De naam van de inzender hoort daar niet bij:
// die gaat naar suggestienamen/<id>, dat alleen de beheerder kan lezen, en wordt in de suggestie zelf leeggemaakt.
async function naamApart(it){
 if(!it||!it.naam)return;
 await authed(DB+'/suggestienamen/'+encodeURIComponent(it.id)+KEY,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{naam:str(String(it.naam).slice(0,80))}})});
 await setFields(it.id,{naam:''});
}
async function namen(){const m={};let pt='';
 do{const j=await authed(DB+'/suggestienamen'+KEY+'&pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));
  (j.documents||[]).forEach(d=>{m[d.name.split('/').pop()]=val((d.fields||{}).naam);});pt=j.nextPageToken||'';}while(pt);
 return m;}
const setStatus=async(id,s,log)=>{if(BEZIG.includes(s)){const it=items.find(x=>x.id===id);if(it&&it.naam){try{await naamApart(it);}catch(e){}}}return setFields(id,{status:s},log);};
const remove=(id,log)=>logSchrijf(log,[wWeg('suggesties/'+id),wWeg('suggestienamen/'+id)]);
// trainers: iedereen die in de app heeft ingelogd (aanmeldingen/<uid>, account.js) met zijn rol (rollen/<uid>).
// Alleen de beheerder mag deze lijsten lezen en rollen toekennen (tools/firestore.rules).
async function trainers(){
 const docs=async c=>{let out=[],pt='';do{const j=await authed(DB+'/'+c+KEY+'&pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));out=out.concat(j.documents||[]);pt=j.nextPageToken||'';}while(pt&&out.length<3000);return out;};
 const [A,R]=await Promise.all([docs('aanmeldingen'),docs('rollen')]);const rol={};
 R.forEach(d=>{const f=d.fields||{};let tn=[];try{tn=JSON.parse(val(f.teamnamen)||'[]');}catch(e){tn=[];}
  rol[d.name.split('/').pop()]={nm:val(f.naam),off:!!(f.officieel&&f.officieel.booleanValue),teams:Array.isArray(tn)?tn.filter(x=>typeof x==='string'&&teamId(x)):[]};});
 const L=A.map(d=>{const f=d.fields||{},id=d.name.split('/').pop(),r=rol[id]||{};let tv=[];try{tv=JSON.parse(val(f.trainer)||'[]');}catch(e){tv=[];}tv=Array.isArray(tv)?tv.filter(x=>typeof x==='string'&&teamId(x)&&!(r.teams||[]).some(y=>teamId(y)===teamId(x))):[];
  return {id,naam:r.nm||val(f.naam),email:val(f.email),tijd:val(f.tijd),bevestigd:!f.bevestigd||f.bevestigd.booleanValue!==false,officieel:!!r.off,teams:r.teams||[],code:val(f.code),verzoek:tv};});
 // wie de beheerder net trainer heeft gemaakt (vanuit Spelers) maar nog niet opnieuw heeft ingelogd: alleen in rollen
 R.forEach(d=>{const id=d.name.split('/').pop(),f=d.fields||{},r=rol[id];if(!L.some(x=>x.id===id)&&(r.off||r.teams.length))L.push({id,naam:val(f.naam),email:'',tijd:val(f.tijd),bevestigd:true,officieel:r.off,teams:r.teams,code:''});});
 return L.sort((a,b)=>(b.officieel-a.officieel)||String(a.naam||a.email).localeCompare(String(b.naam||b.email),'nl'));
}
// teams van een trainer (team.js): in rollen/<uid> staan de team-id's (teams, voor de Firestore-regels) en de teamnamen (voor de weergave).
// Team-id = teamnaam zonder spaties, hoofdletters en clubnaam: "DS 3" -> ds3 (zelfde als in mijn.js en team.js).
const teamId=n=>String(n||'').toLowerCase().replace(/v\.?v\.?\s|volleybalvereniging|woudenberg/g,'').replace(/[^a-z0-9]/g,'').slice(0,30);
// rol opslaan; T = teams waarvan de namen van de trainers in het gedeelde teamdocument mee moeten (alleen dat veld; de rest van het team blijft staan)
const rolVelden=(t,aan)=>({officieel:{booleanValue:!!aan},naam:str(String(t.naam||t.email).slice(0,80)),
  teams:{arrayValue:{values:(t.teams||[]).map(n=>str(teamId(n)))}},teamnamen:str(JSON.stringify(t.teams||[])),tijd:nuV()});
const setRol=(t,aan,log,T,extra)=>logSchrijf(log,[wZet('rollen/'+t.id,rolVelden(t,aan))].concat(teamTrainers(T||[]),extra||[]));
function teamTrainers(T){
 return [...new Map(T.filter(teamId).map(n=>[teamId(n),n]))].map(([id,naam])=>{
  const n=TR.filter(x=>(x.officieel||x.id===hfUid)&&(x.teams||[]).some(y=>teamId(y)===id)).map(x=>String(x.naam||x.email).split(/\s+/)[0]).filter(Boolean);
  return wZet('teamdata/'+id,{naam:str(String(naam).slice(0,40)),trainers:str(JSON.stringify(n)),tijd:nuV()},['naam','trainers','tijd']);});
}
// clubteams voor de teamkeuze bij een trainer (uit de homepagina; teams van andere clubs niet)
const clubTeams=()=>{try{const H=window.HM;return H&&H.teams?H.teams().filter(t=>!(H.extraTeam&&H.extraTeam(t))):[];}catch(e){return [];}};
// verwijderen uit de app: aanmelding, rol én alle team-aanmeldingen/ouderkoppelingen (teamspeler) van dit account.
// Diegene wordt in de app vanzelf uitgelogd (verwijderd/<uid>). Het inlogaccount zelf (Firebase Authentication) kan de app niet wissen:
// logt diegene opnieuw in, dan staat hij er weer als Nog geen rol.
// trainer-verzoek (december 2026, wieben.js): veld trainer in aanmeldingen/<uid> weghalen na Toegang geven of Weigeren
const wieT=t=>String(t.naam||t.email||'(geen naam)').slice(0,80);
const verzoekWeg=(t,log)=>logSchrijf(log,[wZet('aanmeldingen/'+t.id,{},['trainer'])]);
// in één schrijfactie, met het signaal voor de app van diegene: bij openen (of binnen 5 minuten) vanzelf uitloggen (account.js verwijderdCheck)
async function trainerWeg(t){
 await logSchrijf(wieT(t)+' uit de app verwijderd',[wWeg('aanmeldingen/'+t.id),wWeg('rollen/'+t.id)].concat(SPL.filter(x=>x.uid===t.id).map(x=>wWeg('teamspeler/'+x.id)),
  BH.has(t.id)?[wWeg('beheerders/'+t.id),wWeg('pushbeheer/'+t.id)]:[],[wZet('verwijderd/'+t.id,{tijd:nuV()})]));
 BH.delete(t.id);SPL=SPL.filter(x=>x.uid!==t.id);}

// ---------- venster ----------
let dlg=null,dichtN=0; // dichtN: hoe vaak het venster is gesloten (admin() ziet zo dat het tijdens het laden dichtging)
function box(){
 if(!dlg){dlg=document.createElement('dialog');dlg.className='sgd noprint';document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  dlg.addEventListener('close',()=>{dichtN++;});}
 return dlg;
}
function show(html){const d=box();d.classList.remove('sgvol');d.innerHTML=html;if(!d.open){d.showModal?d.showModal():d.setAttribute('open','');}return d;}
const close=()=>{if(dlg)dlg.close();if(location.hash==='#beheer')history.replaceState(null,'',location.pathname+location.search);};

// formulier voor trainers
let last=0;
function form(oef,vul){ // vul: {tekst,soort} van de meedenker (meedenk.js)
 const app=overApp(oef),VRAAG=app?'Wat zou je graag willen, of wat kan beter?':'Wat kan beter, of welke oefening mis je?';
 const d=show('<form novalidate><h2>'+(app?'Heb je een idee?':'Suggestie sturen')+' <button type="button" data-x>Sluiten</button></h2>'
  +'<p class="sgsub">'+(app?'De beheerder krijgt meteen bericht. Wordt je idee gebouwd, dan zie je dat hier in de app.':esc(oef))+'</p>'
  +(!vul&&window.vvwMeedenk?'<div class="sgr"><button type="button" data-meedenk>Denk met me mee</button></div>':'')
  +'<label>Soort</label><div class="sgr" role="radiogroup">'+(app?SOORTAPP:SOORT).map((s,i)=>'<button type="button" role="radio" data-s="'+esc(s)+'" aria-checked="'+(i===0)+'" class="'+(i===0?'on':'')+'">'+esc(s)+'</button>').join('')+'</div>'
  +'<label for="sg_t">Je suggestie</label><textarea id="sg_t" maxlength="2000" placeholder="'+VRAAG+'"></textarea>'
  +'<label for="sg_n">Je naam (mag leeg blijven)</label><input id="sg_n" maxlength="80" autocomplete="name">'
  +'<input class="hp" id="sg_w" tabindex="-1" autocomplete="off" aria-hidden="true">'
  +'<p class="err" id="sg_e" role="alert"></p>'
  +'<div class="sgf"><button type="button" class="lnk" data-beheer>Beheer</button><button type="submit" class="sgo">Versturen</button></div></form>');
 const $=s=>d.querySelector(s);
 $('#sg_n').value=LS.get('sug_naam')||'';
 if($('[data-meedenk]'))$('[data-meedenk]').onclick=()=>window.vvwMeedenk(oef);
 d.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{d.querySelectorAll('[data-s]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b);});$('#sg_t').placeholder=b.dataset.s==='Fout in de app'?'Wat ging er mis? Wat deed je, wat zag je en wat had je verwacht?':b.dataset.s==='Nieuwe oefening'?'Welke oefening mis je? Wat doen de spelers?':VRAAG;});
 if(vul){$('#sg_t').value=String(vul.tekst||'').slice(0,2000);const s=[...d.querySelectorAll('[data-s]')].find(b=>b.dataset.s===vul.soort);if(s)s.click();}
 $('[data-x]').onclick=close;
 $('[data-beheer]').onclick=admin;
 $('form').onsubmit=async e=>{
  e.preventDefault();
  const tekst=$('#sg_t').value.trim(),naam=$('#sg_n').value.trim(),soort=(d.querySelector('[data-s].on')||{}).dataset.s||'Anders';
  if(!tekst){$('#sg_e').textContent='Schrijf eerst je suggestie.';$('#sg_t').focus();return;}
  if($('#sg_w').value){close();return;} // ingevuld door een spambot
  if(Date.now()-last<60000){$('#sg_e').textContent='Even wachten, je hebt net al iets verstuurd.';return;}
  const btn=$('.sgo');btn.disabled=true;btn.textContent='Versturen...';
  try{const nid=await send({oefening:oef,soort,tekst,naam});mijnToevoegen(nid,oef);if(window.vvwMeedenk)window.vvwMeedenk.klaar();pushInzender(nid);meld({oefening:oef,soort,tekst,naam});last=Date.now();LS.set('sug_naam',naam);close();msg('Bedankt! Je suggestie is verstuurd.');}
  catch(err){btn.disabled=false;btn.textContent='Versturen';$('#sg_e').textContent=err&&err.status===403?'Versturen lukte niet. Wacht een minuutje en probeer het dan opnieuw.':'Versturen lukte niet. Controleer je internet en probeer het opnieuw.';}
 };
 setTimeout(()=>{const x=$('#sg_t');if(x)x.focus();},30);
}

// beheer: inloggen en de lijst
let trOpen='',sf='nieuw',mRol='alle',mTeam='',trZoek='',filt='overzicht',items=[],AP={},PR={},TR=[],trFout='',ikUid='',CL=[],clFout='',SPL=[],splFout='';
// aanmeldingen van spelers bij een team (spelers.js, tools/firestore.rules teamspeler): de beheerder ziet ze allemaal
async function spelerLijst(){let out=[],pt='';
 do{const j=await authed(DB+'/teamspeler'+KEY+'&pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));
  (j.documents||[]).forEach(d=>{const f=d.fields||{};out.push({id:d.name.split('/').pop(),team:val(f.team),teamnaam:val(f.teamnaam),naam:val(f.naam),uid:val(f.uid)||String(d.name.split('/').pop()).split('_').pop(),status:val(f.status)||'nieuw',door:val(f.door),tijd:val(f.tijd),rol:val(f.rol)||'speler',kind:val(f.kind),nr:val(f.nr)});});
  pt=j.nextPageToken||'';}while(pt&&out.length<3000);
 return out.sort((a,b)=>(a.status==='nieuw'?0:1)-(b.status==='nieuw'?0:1)||String(a.teamnaam).localeCompare(String(b.teamnaam))||String(b.tijd).localeCompare(String(a.tijd)));}
const wieS=x=>(x.naam||'(geen naam)')+(x.rol==='ouder'?' (ouder'+(x.kind?' van '+x.kind:'')+')':'')+' bij '+spTeam(x);
// na elk besluit over een aanmelding: Wacht op jou op Home meteen bijwerken (ook het deel voor trainers, teambeheer.js)
let aanmT=0;
const naAanm=r=>{clearTimeout(aanmT);aanmT=setTimeout(()=>{badge();if(window.vvwTrainerActies)vvwTrainerActies();},300);return r;};
const spelerZet=(x,st)=>logSchrijf((st==='ok'?'Akkoord voor ':'Geweigerd: ')+wieS(x),[wZet('teamspeler/'+x.id,{status:str(st),door:str('Beheerder'),tijd:nuV()},['status','door','tijd'])]).then(naAanm);
const spelerWeg=x=>logSchrijf('Weggehaald: '+wieS(x),[wWeg('teamspeler/'+x.id)]).then(naAanm);
// alleen wie wacht staat open in beeld (december 2026); wat al is afgehandeld zit ingeklapt. Trainer maken gaat via de kaart bij Mensen.
function splHtml(){
 const lbl={nieuw:'Wacht op akkoord',ok:'Akkoord',nee:'Geweigerd'},cls={nieuw:'nieuw',ok:'verwerkt',nee:'afgewezen'};
 const kaart=a=>'<div class="sgi" data-sp="'+esc(a.id)+'"><h3>'+esc(a.naam||'(geen naam)')+' <small>'+(a.rol==='ouder'?'ouder'+(a.kind?' van '+esc(a.kind):'')+' · ':'')+esc(a.teamnaam||a.team)+'</small><span class="pill '+cls[a.status]+'">'+esc(lbl[a.status]||a.status)+'</span></h3>'
    +'<p class="m">'+esc(when(a.tijd))+(a.door&&a.status!=='nieuw'?' · door '+esc(a.door):'')+'</p><div class="sgr">'
    +(a.status!=='ok'?'<button type="button" class="'+(a.status==='nieuw'?'sgo':'')+'" data-sa="ok">'+(a.status==='nieuw'?'Akkoord':'Toch akkoord')+'</button>':'')+(a.status==='nieuw'?'<button type="button" data-sa="nee">Weigeren</button>':'')
    +'<button type="button" data-sa="weg">'+(a.status==='ok'?'Toegang intrekken':'Verwijderen')+'</button>'
    +(a.uid?'<button type="button" style="margin-left:auto" data-smt="'+esc(a.id)+'">Kaart bij Mensen</button>':'')+'</div></div>';
 const W=SPL.filter(a=>a.status==='nieuw'),K=SPL.filter(a=>a.status!=='nieuw');
 return (splFout?'<p class="err">'+esc(splFout)+'</p>':W.length?W.map(kaart).join(''):'<p class="sgsub">Niemand wacht op akkoord.</p>')
  +vouw('af','Al afgehandeld ('+K.length+')',K.length?K.map(kaart).join(''):'')
  +vouw('uspl','Hoe werkt dit?','<p class="sgsub">Spelers en ouders melden zich bij Mijn team aan bij hun team. De trainers van dat team geven normaal akkoord; jij kunt het hier ook. Met akkoord ziet een speler alleen wat de trainers met de spelers delen (bericht en opstelling), nooit spelervolgkaarten of scouting. Traint een speler zelf ook een team? Open zijn <b>Kaart bij Mensen</b> en kies bij Traint het team.</p>');
}
async function clubLijst(){let out=[],pt='';
 do{const j=await authed(DB+'/cluboefeningen'+KEY+'&pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));
  (j.documents||[]).forEach(d=>{const f=d.fields||{};out.push({id:d.name.split('/').pop(),naam:val(f.naam),soort:val(f.soort),data:val(f.data),door:val(f.door),status:val(f.status)||'nieuw',tijd:val(f.tijd)});});
  pt=j.nextPageToken||'';}while(pt&&out.length<3000);
 return out.sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd)));}
const clubZet=(c,st)=>logSchrijf('Club-oefening '+c.naam+': '+({goedgekeurd:'goedgekeurd',nieuw:'verborgen voor de club',afgewezen:'afgewezen'}[st]||st),[wZet('cluboefeningen/'+c.id,{status:str(st)},['status'])]);
const clubWeg=c=>logSchrijf('Club-oefening '+c.naam+' verwijderd',[wWeg('cluboefeningen/'+c.id)]);
function clHtml(){
 const lab={nieuw:'Nieuw',goedgekeurd:'Voor de club zichtbaar',afgewezen:'Afgewezen'};
 return '<p class="sgsub">Oefeningen die trainers met de club willen delen. Na Goedkeuren ziet elke trainer de oefening bij Kies zelf (met de naam van de trainer erbij). Jij kunt hem altijd weer verbergen.</p>'
  +(clFout?'<p class="err">'+esc(clFout)+'</p>':'')
  +(CL.length?CL.map(c=>{const o=window.eigenUitpak?window.eigenUitpak(c.data):null;
   return '<div class="sgi" data-cl="'+esc(c.id)+'"><h3>'+esc(c.naam)+'<span class="pill '+(c.status==='goedgekeurd'?'verwerkt':c.status==='afgewezen'?'afgewezen':'nieuw')+'">'+esc(lab[c.status]||c.status)+'</span></h3>'
    +'<p class="m">'+(c.soort==='mini'?"Mini's":'Jeugd &amp; Senioren')+' · '+esc(c.door||'zonder naam')+' · '+esc(when(c.tijd))+'</p>'
    +(o?'<details><summary>Bekijk de oefening</summary><div style="max-width:360px;margin:8px 0">'+(window.eigenSvg?window.eigenSvg(o,c.soort==='mini'):'')+'</div>'
     +(o.opzet?'<p class="t">'+esc(o.opzet)+'</p>':'')+(o.stappen.length?'<ol>'+o.stappen.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'')
     +(o.aandacht.length?'<p class="m">Aandachtspunten:</p><ul>'+o.aandacht.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
     +(o.variatie?'<p class="m">Variatie: '+esc(o.variatie)+'</p>':'')+'<p class="m">± '+o.min+' min</p></details>':'<p class="err">Deze oefening kan niet gelezen worden.</p>')
    +'<div class="sgr">'+(c.status!=='goedgekeurd'?'<button type="button" class="sgo" data-ca="goedgekeurd">Goedkeuren</button>':'<button type="button" data-ca="nieuw">Verbergen voor de club</button>')
    +(c.status==='nieuw'?'<button type="button" data-ca="afgewezen">Afwijzen</button>':'')+'<button type="button" data-ca="weg">Verwijderen</button></div></div>';}).join('')
   :(clFout?'':'<p class="sgsub">Nog geen gedeelde oefeningen.</p>'));
}
// ---------- foutmeldingen (foutmelder.js, december 2026) ----------
// Eén kaart per fout (zelfde tekst in hetzelfde bestand), met daarin de versies en toestellen waar hij voorkwam.
// Alleen voor de beheerder zelf: een tweede beheerder (sgReserve) ziet het tabblad niet, de regels laten hem de meldingen niet lezen.
let FT=[],ftFout='',ftGezien=0;
const ftMag=()=>LS.get('sgReserve')!=='1';
const FTOE={iphone:'iPhone',ipad:'iPad',android:'Android-telefoon',androidtablet:'Android-tablet',windows:'Windows-pc',mac:'Mac',anders:'ander toestel'};
const FSCH={home:'Home',gen:"Mini's",sen:'Jeugd & Senioren',rot:'5-1 systeem',def:'Verdediging',aanval:'Aanval',mijn:'Mijn',mijntr:'Mijn trainingen',mijnoef:'Mijn oefeningen',leerlijn:'Leerlijn',meer:'Meer',privacy:'Privacyverklaring',historie:'Clubhistorie',toto:'Club-Toto',spel:'Net-duik'};
const ftGet=v=>v&&v.integerValue!=null?+v.integerValue||0:0;
async function foutLijst(max){
 const j=await authed(DB+'/fouten'+KEY+'&pageSize='+(max||300)+'&orderBy='+encodeURIComponent('laatst desc'));
 return (j.documents||[]).map(d=>{const f=d.fields||{},tm=(f.toestellen&&f.toestellen.mapValue&&f.toestellen.mapValue.fields)||{},t={};Object.keys(tm).forEach(k=>{t[k]=ftGet(tm[k]);});
  return {id:d.name.split('/').pop(),fout:val(f.fout),plek:val(f.plek),versie:val(f.versie),scherm:val(f.scherm),browser:val(f.browser),n:ftGet(f.n),t,laatst:Date.parse(val(f.laatst))||0,eerst:Date.parse(d.createTime)||0};});}
const foutWis=id=>authed(DB+'/fouten/'+encodeURIComponent(id)+KEY,{method:'DELETE'});
// bij het openen van Beheer: alles laden en wat 90 dagen niet meer voorkwam opruimen
async function foutLaden(){const L=await foutLijst(),oud=Date.now()-90*864e5;
 L.filter(f=>f.laatst<oud).slice(0,50).forEach(f=>foutWis(f.id).catch(()=>{}));return L.filter(f=>f.laatst>=oud);}
function foutGroepen(){const m=new Map();
 FT.forEach(f=>{const k=f.fout+'|'+f.plek.split(':')[0];if(!m.has(k))m.set(k,{k,fout:f.fout,L:[],n:0,t:{},laatst:0,nieuw:false});
  const g=m.get(k);g.L.push(f);g.n+=f.n;g.laatst=Math.max(g.laatst,f.laatst);if(f.eerst>ftGezien)g.nieuw=true;Object.keys(f.t).forEach(x=>{g.t[x]=(g.t[x]||0)+f.t[x];});});
 return [...m.values()].sort((a,b)=>b.laatst-a.laatst);}
const ftPlek=p=>{const d=p.split(':');return d.length===3?d[0]+', regel '+d[1]+':'+d[2]:'plek onbekend';};
const ftKeer=n=>n+' keer';
const ftToe=t=>Object.keys(t).sort((a,b)=>t[b]-t[a]).map(k=>(FTOE[k]||k)+' ('+t[k]+')').join(', ');
const ftScherm=s=>s?(FSCH[s]||s):'onbekend';
function foutHtml(){
 const V=window.vvwAppVersie&&vvwAppVersie(),nu=V&&V.versie,G=foutGroepen();
 return '<h1 class="bhh1">Foutmeldingen</h1><p class="sgsub">Fouten die de app zelf meldt, zonder naam of account. Elk toestel telt per fout hooguit één keer per dag mee. Met Laat oplossen gaat een fout naar Claude, die hem uitzoekt en de oplossing live zet. Opgelost? Verwijder de melding: komt de fout terug, dan staat hij hier opnieuw. Na 90 dagen zonder herhaling verdwijnt hij vanzelf.</p>'
  +(ftFout?'<p class="err">'+esc(ftFout)+'</p>':'')
  +(G.length?G.map(g=>'<div class="sgi" data-ft="'+esc(g.k)+'"><h3 style="overflow-wrap:anywhere">'+esc(g.fout)+(g.nieuw?'<span class="pill nieuw">Nieuw</span>':'')+'</h3>'
    +'<p class="m">'+ftKeer(g.n)+' · laatst '+esc(when(g.laatst))+(nu&&!g.L.some(f=>f.versie===nu)?' · niet gezien in de nieuwste versie ('+esc(nu)+')':'')+'</p>'
    +'<p class="t">'+esc(ftToe(g.t))+'</p>'
    +'<details><summary>Versies en plek in de code</summary><ul>'+g.L.map(f=>'<li>Versie '+esc(f.versie==='0'?'onbekend':f.versie)+': '+ftKeer(f.n)+', '+esc(ftPlek(f.plek))+'. Laatst op scherm '+esc(ftScherm(f.scherm))+', '+esc(f.browser)+'.</li>').join('')+'</ul></details>'
    +ftStand(g)
    +'<div class="sgr">'+(BEZIG.includes((ftSug(g)||{}).status)?'':'<button type="button" class="sgo" data-fo title="Claude zoekt de oorzaak en zet de oplossing live">Laat oplossen</button>')+'<button type="button" data-fk>Kopiëren</button><button type="button" data-fw>Verwijderen</button></div></div>').join('')
   :(ftFout?'':'<p class="sgsub">Geen fouten gemeld.</p>'));
}
// Laat oplossen: de fout gaat als goedgekeurde suggestie (soort Foutmelding) naar Claude, langs dezelfde weg als andere suggesties.
// Insturen kan volgens de regels alleen als 'nieuw' (hooguit één per minuut); daarna zet de beheerder hem zelf op goedgekeurd.
const FTSOORT='Foutmelding',ftHalf=new Map(); // ftHalf: wel ingestuurd, goedkeuren mislukt; de volgende keer alleen dat nog
const ftSug=g=>items.filter(i=>i.soort===FTSOORT&&i.status!=='nieuw'&&i.status!=='afgewezen'&&i.tekst.includes(g.fout)&&g.L.some(f=>i.tekst.includes(f.plek)))
 .sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd)))[0];
function ftStand(g){const i=ftSug(g),p=i&&PR[i.id];if(!i)return '';
 const nr=p?' (<a href="'+esc(p.url)+'" target="_blank" rel="noopener">PR #'+p.number+'</a>)':'';
 if(i.status==='verwerkt')return '<div class="sgx"><b>Opgelost'+nr+'</b><p>'+esc((p&&p.tekst)||'De oplossing staat live.')+'</p></div>';
 return '<div class="sgx"><b>Doorgegeven aan Claude'+nr+'</b><p>'+(p&&p.open?'De oplossing wordt gecontroleerd en live gezet.':'Claude zoekt de oorzaak en lost de fout op. Hij kijkt elk uur.')+'</p></div>';}
async function foutLaatOplossen(g){
 let it=ftHalf.get(g.k);
 if(!it){
  const u=(await fb()).auth.currentUser;if(!u)throw Object.assign(new Error('niet ingelogd'),{status:401});
  it={id:nieuwDocId(),oefening:('Fout: '+g.fout).slice(0,200),soort:FTSOORT,tekst:foutTekst(g).slice(0,2000),naam:'',status:'nieuw',tijd:new Date().toISOString(),opmerking:''};
  await authed(DB+':commit'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:[
   {update:{name:DOCS+'limiet/'+u.uid,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:'s',setToServerValue:'REQUEST_TIME'}]},
   {update:{name:DOCS+'suggesties/'+it.id,fields:{oefening:str(it.oefening),soort:str(it.soort),tekst:str(it.tekst),naam:str(''),status:str('nieuw'),tijd:{timestampValue:it.tijd}}},currentDocument:{exists:false}}]})});
  ftHalf.set(g.k,it);items.unshift(it);
 }
 await setStatus(it.id,'goedgekeurd','Foutmelding doorgegeven aan Claude: '+g.fout);
 it.status='goedgekeurd';ftHalf.delete(g.k);
}
const foutTekst=g=>'Fout in de app: '+g.fout+'\n'+ftKeer(g.n)+', laatst '+when(g.laatst)+'\nToestellen: '+ftToe(g.t)+'\n'
 +g.L.map(f=>'- versie '+f.versie+', '+f.plek+', '+ftKeer(f.n)+', scherm '+ftScherm(f.scherm)+', '+f.browser).join('\n');
function foutKoppel(d){
 d.querySelectorAll('[data-ft]').forEach(k=>{const g=foutGroepen().find(x=>x.k===k.dataset.ft);if(!g)return;
  k.querySelector('[data-fk]').onclick=async()=>{try{await navigator.clipboard.writeText(foutTekst(g));msg('Gekopieerd');}catch(e){msg('Kopiëren lukte niet');}};
  const o=k.querySelector('[data-fo]');if(o)o.onclick=async()=>{o.disabled=true;o.textContent='Bezig\u2026';
   try{await foutLaatOplossen(g);msg('Doorgegeven aan Claude');}
   catch(e){msg(e.status===403&&!ftHalf.has(g.k)?'Je kunt één fout per minuut doorgeven. Probeer het zo nog eens.':'Doorgeven lukte niet. Probeer het zo nog eens.');}
   const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;badge();};
  const w=k.querySelector('[data-fw]');w.onclick=async()=>{if(!await sure(w))return;w.disabled=true;
   try{for(const f of g.L){await foutWis(f.id);FT=FT.filter(x=>x!==f);}msg('Verwijderd');}catch(e){msg('Verwijderen lukte niet');}
   const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;badge();};});
}
async function admin(stil){
 let tk=null;try{tk=await AUTH.token();}catch(e){if(!stil)msg('Verbinding met de online opslag duurt te lang. Probeer het zo opnieuw.');return;}
 if(!tk)return login();
 if(!stil){show('<div class="sgb"><h2>Suggesties <button type="button" data-x>Sluiten</button></h2><p class="sgsub">Laden...</p></div>');
 dlg.querySelector('[data-x]').onclick=close;}
 const keer=dichtN,weg=()=>!dlg||!dlg.open||keer!==dichtN; // tijdens het laden gesloten: niet opnieuw openen
 if(stil&&weg())return;
 try{items=await list();
  try{const {auth}=await fb();ikUid=(auth.currentUser&&auth.currentUser.uid)||'';}catch(e){}
  try{await behLaad();bhFout='';}catch(e){BH=new Map();RES=false;hfUid=ikUid;bhFout=e.status===403?'De tweede beheerder en het logboek staan nog niet aan (Firestore-regels).':'Beheerders laden lukte niet: '+e.message;}
  logOpruimen().catch(()=>{});
  // namen van inzenders: apart bewaard (alleen beheerder); oudere suggesties in behandeling worden hier meteen omgezet
  try{const nm=await namen();items.forEach(i=>{if(!i.naam&&nm[i.id])i.naam=nm[i.id];});
   if(!RES)for(const i of items)if(BEZIG.includes(i.status)&&i.naam&&!nm[i.id]){try{await naamApart(i);}catch(e){break;}}}catch(e){}
  // aanpassingen.json: oudere verwerkte suggesties met hun aanpassing
  try{AP=await fetch('aanpassingen.json?t='+Date.now()).then(r=>r.ok?r.json():{});}catch(e){AP={};}
  // voorstellen van Claude: pull requests op GitHub met '<!-- suggestie: id -->' in de beschrijving
  PR={};try{const L=await fetch('https://api.github.com/repos/'+REPO+'/pulls?state=all&per_page=60').then(r=>r.ok?r.json():[]);
   L.forEach(p=>{const m=/<!--\s*suggestie:\s*([\w-]+)\s*-->/.exec(p.body||'');if(!m||(p.state==='closed'&&!p.merged_at))return;
    if(PR[m[1]]&&PR[m[1]].number>p.number)return;
    const t=/<!--\s*aanpassing\s*-->([\s\S]*?)<!--\s*\/aanpassing\s*-->/.exec(p.body||'');
    PR[m[1]]={number:p.number,url:p.html_url,open:p.state==='open',merged:!!p.merged_at,sha:p.head.sha,tekst:t?t[1].trim():'',body:p.body||'',datum:p.merged_at||p.updated_at};});}catch(e){}
  // live gezet (pull request gemerged) of oude aanpassing: dan staat de suggestie op Verwerkt
  if(!RES)for(const i of items)if((PR[i.id]&&PR[i.id].merged&&BEZIG.includes(i.status))||(AP[i.id]&&i.status==='goedgekeurd')){try{await setStatus(i.id,'verwerkt');i.status='verwerkt';}catch(e){}}
  try{CL=await clubLijst();clFout='';}catch(e){CL=[];clFout=e.status===403?'De clubbibliotheek staat nog niet aan (Firestore-regels).':'Gedeelde oefeningen laden lukte niet: '+e.message;}
  try{SPL=await spelerLijst();splFout='';}catch(e){SPL=[];splFout=e.status===403?'Aanmelden van spelers staat nog niet aan (Firestore-regels).':'Aanmeldingen laden lukte niet: '+e.message;}
  try{FT=ftMag()?await foutLaden():[];ftFout='';}catch(e){FT=[];ftFout=e.status===403?'Foutmeldingen staan nog niet aan (Firestore-regels).':'Foutmeldingen laden lukte niet: '+e.message;}
  try{UIT=await uitLijst();}catch(e){UIT=[];}
  try{TR=await trainers();trFout='';}catch(e){trFout=e.status===403?'De trainerslijst staat nog niet aan (Firestore-regels).':'Trainerslijst laden lukte niet: '+e.message;}
  try{localStorage.setItem('sgAdmin','1');}catch(e){}
  if(filt==='log')try{await logLaad();logFout='';}catch(e){logFout=logFt(e);}
  if(weg()){badge();return;}
  const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;badge();if(stil===true)msg('Vernieuwd');}
 catch(e){if(weg())return;if(stil){if(stil===true)msg('Vernieuwen lukte niet');return;}if(e.status===403){try{localStorage.removeItem('sgAdmin');localStorage.removeItem('sgReserve');}catch(x){}AUTH.logout();login('Dit Google-account heeft geen toegang tot de suggesties.');}else if(e.status===401){login();}
  else dlg.querySelector('.sgsub').textContent='Laden lukte niet: '+e.message;}
}
function login(err){
 const d=show('<div class="sgb"><h2>Beheer suggesties <button type="button" data-x>Sluiten</button></h2>'
  +'<p class="sgsub">Alleen voor de beheerders van de app. Log in met je Google-account.</p>'
  +'<p class="err" id="sg_e" role="alert">'+esc(err||'')+'</p>'
  +'<div class="sgf"><button type="button" class="sgo">Inloggen met Google</button></div></div>');
 const $=s=>d.querySelector(s);
 $('[data-x]').onclick=close;
 $('.sgo').onclick=async()=>{const b=$('.sgo');b.disabled=true;
  try{await AUTH.login();admin();}
  catch(x){b.disabled=false;$('#sg_e').textContent=/popup-closed|cancelled/.test(x.code||'')?'Inloggen afgebroken.':/popup-blocked/.test(x.code||'')?'De browser blokkeerde het inlogvenster. Sta pop-ups toe en probeer opnieuw.':'Inloggen lukte niet: '+(x.code||x.message);}};
}
function when(t){const d=new Date(t);return isNaN(d)?'':d.toLocaleString('nl-NL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}
const inTab=(i,t)=>t==='alles'||(t==='bezig'?BEZIG.includes(i.status):i.status===t);
function stand(i){const p=PR[i.id];
 if(i.status==='goedgekeurd')return p&&p.open?'Voorstel klaar':'Wordt uitgewerkt';
 if(i.status==='aanpassen')return p&&p.open&&i.opmerking&&p.body.includes(i.opmerking.slice(0,60))?'Voorstel bijgewerkt':'Aanpassing gevraagd';
 return ST[i.status]||i.status;}
function kader(i){const p=PR[i.id],a=AP[i.id];
 if(p&&p.merged)return '<div class="sgx"><b>Aanpassing (live)</b><p>'+esc(p.tekst||'Zie PR #'+p.number)+'</p><small>'+esc(when(p.datum))+' · <a href="'+esc(p.url)+'" target="_blank" rel="noopener">PR #'+p.number+'</a></small></div>';
 if(a)return '<div class="sgx"><b>Aanpassing (live)</b><p>'+esc(a.tekst)+'</p><small>'+esc([a.datum,a.pr?'PR #'+a.pr:''].filter(Boolean).join(' · '))+'</small></div>';
 if(!BEZIG.includes(i.status))return '';
 if(!p||!p.open)return '<div class="sgx"><b>Wordt uitgewerkt</b><p>Claude maakt hier een voorstel voor. Binnen het uur staat het hier, met een proefversie om te bekijken.</p></div>';
 let h='<div class="sgx"><b>Voorstel</b><p>'+esc(p.tekst||'Zie de beschrijving van PR #'+p.number)+'</p>'
  +'<p><button type="button" class="sgo" data-a="prev">Bekijk voorstel</button> <small>(proefversie in de app, nog niet live)</small></p>';
 if(i.status==='live')h+='<p><small>Je hebt op Live zetten gedrukt. Wordt binnen een uur verwerkt.</small></p>';
 else if(i.status==='aanpassen')h+='<p><small>Jouw aanpassing: '+esc(i.opmerking)+'</small></p>';
 return h+'</div>';}
// teams van een trainer: chips met een kruisje, en een keuzelijst om er een team bij te zetten
// ---------- grote beheerpagina: rollen, Overzicht en Teams (december 2026) ----------
// rollen voor het filter bij Mensen. Uitbreidbaar: een andere module (bijv. ouders) kan window.vvwBeheerRol(t,SPL) zetten
// die 'ouder' (of een nieuwe rol uit ROLLEN) teruggeeft, of t.ouder op true zetten.
const ROLLEN=[['alle','Iedereen'],['beheerder','Beheerder'],['trainer','Trainer'],['speler','Speler'],['ouder','Ouder'],['geen','Nog geen rol']];
const ROLKLEUR={beheerder:'#8b5cf6',trainer:'#ca8a04',speler:'#3b82f6',ouder:'#ea580c',geen:'var(--mut)'};
function rolVan(t){if(isBeh(t.id))return 'beheerder';if(t.officieel)return 'trainer';
 try{if(window.vvwBeheerRol){const r=window.vvwBeheerRol(t,SPL);if(r)return r;}}catch(e){}
 const sp=SPL.filter(x=>x.uid===t.id&&x.status!=='nee');
 if(t.ouder||(sp.length&&sp.every(x=>x.rol==='ouder')))return 'ouder';
 return sp.length?'speler':'geen';}
// alle rollen van een account (december 2026): iemand kan tegelijk beheerder, trainer, speler en ouder zijn.
// Het rolfilter bij Mensen telt iemand mee bij elke rol die hij heeft; de kaart toont alle rollen als labels.
function rollenVan(t){const R=[],sp=SPL.filter(x=>x.uid===t.id&&x.status!=='nee');
 if(isBeh(t.id))R.push('beheerder');
 if(t.officieel||(t.id===hfUid&&(t.teams||[]).length))R.push('trainer');
 if(sp.some(x=>x.rol!=='ouder'))R.push('speler');
 if(t.ouder||sp.some(x=>x.rol==='ouder'))R.push('ouder');
 try{if(window.vvwBeheerRol){const x=window.vvwBeheerRol(t,SPL);if(x&&!R.includes(x))R.push(x);}}catch(e){}
 return R.length?R:['geen'];}
const rolNaam=r=>(ROLLEN.find(x=>x[0]===r)||[r,r])[1];
const spTeam=x=>x.teamnaam||x.team;
const teamsVan=t=>(t.teams||[]).concat(SPL.filter(x=>x.uid===t.id&&x.status!=='nee').map(spTeam));
function alleTeams(){const m=new Map();clubTeams().concat(...TR.map(t=>t.teams||[]),SPL.map(spTeam)).forEach(n=>{const id=teamId(n);if(id&&!m.has(id))m.set(id,n);});
 return [...m.values()].sort((a,b)=>String(a).localeCompare(String(b),'nl',{numeric:true}));}
// wie de laatste 14 dagen een account maakte en nog geen rol heeft (geen trainer, niet bij een team aangemeld)
const nieuwAcc=()=>TR.filter(t=>rolVan(t)==='geen'&&!(t.verzoek||[]).length&&t.tijd&&Date.now()-new Date(t.tijd).getTime()<14*864e5);
// ---------- pushmelding voor de beheerder (december 2026) ----------
// Dit apparaat meldt zich aan bij de verzender (push.js, tools/bezorger/); die controleert of dit account beheerder is en stuurt
// een melding bij een nieuwe suggestie, een trainer-verzoek, een nieuw account of een met de club gedeelde oefening.
function pushBeheerHtml(){
 const P=window.vvwPush;if(!P)return '';const k=P.kan();if(k==='uit')return '';
 const aan=P.apparaatStaatAan('pushbeheer');
 let t;
 if(k==='ios-beginscherm')t='Op een iPhone kan dit alleen als de app op je beginscherm staat: tik in Safari op Deel en kies Zet op beginscherm. Open de app daarna vanaf je beginscherm en zet de melding daar aan.';
 else if(k==='nee')t='Deze browser kan geen meldingen ontvangen. Probeer Chrome (Android) of zet de app op je beginscherm (iPhone).';
 else if(k==='geblokkeerd'&&!aan)t='Meldingen staan uit voor deze app. Zet ze aan in de instellingen van je telefoon of browser.';
 else t=aan?'Aan op dit apparaat: je krijgt een melding bij een nieuwe suggestie, trainer-verzoek, nieuw account, aanmelding van een speler of ouder, klaar voorstel of gedeelde oefening. Die komt meestal binnen een minuut, en ’s nachts pas na 7 uur.':'Krijg een melding op dit apparaat bij een nieuwe suggestie, trainer-verzoek, nieuw account, aanmelding van een speler of ouder, klaar voorstel of een met de club gedeelde oefening.';
 const knop=(k==='ok'||(k==='geblokkeerd'&&aan))?'<button type="button" class="'+(aan?'':'sgo')+'" data-pb>'+(aan?'Zet uit':'Toestaan')+'</button>'+(aan?' <button type="button" data-pbt>Proefmelding</button>':''):'';
 return '<section class="bhvak"><h2>&#128276; Meldingen op dit apparaat</h2><p class="sgsub">'+esc(t)+'</p>'+(knop?'<div class="sgr">'+knop+'</div>':'')+'<p class="sgsub" data-pbm></p></section>';
}
function pushBeheerKoppel(d){
 const b=d.querySelector('[data-pb]');if(!b)return;const m=d.querySelector('[data-pbm]');const zeg=x=>{if(m)m.textContent=x;};
 b.onclick=async()=>{b.disabled=true;const aan=b.textContent==='Zet uit';
  try{
   await window.vvwPush[aan?'apparaatUit':'apparaatAan']('pushbeheer');
   draw();
  }catch(e){b.disabled=false;zeg(e&&e.code==='geblokkeerd'?'Meldingen zijn geweigerd. Zet ze aan in de instellingen van je telefoon of browser.':e&&e.status===403?'Opslaan mag nog niet: de Firestore-regels voor meldingen staan nog niet aan.':'Lukte niet: '+(e&&e.message||'onbekende fout'));}};
 const t=d.querySelector('[data-pbt]');
 if(t)t.onclick=async()=>{t.disabled=true;zeg('Even geduld...');try{await vvwPush.test();zeg('Verstuurd. Hij komt binnen een paar seconden, langs dezelfde weg als de echte meldingen.');}catch(e){zeg('Proefmelding lukte niet. Controleer je internet en probeer het opnieuw.');}t.disabled=false;};
}
function ovHtml(){
 const wacht=SPL.filter(x=>x.status==='nieuw'),nw=items.filter(i=>i.status==='nieuw'),vs=items.filter(i=>BEZIG.includes(i.status)&&PR[i.id]&&PR[i.id].open),
  cn=CL.filter(c=>c.status==='nieuw'),nacc=nieuwAcc(),uitg=TR.filter(t=>t.code&&!t.officieel&&t.id!==hfUid);
 const nAcc=TR.filter(t=>t.id!==hfUid).length,nTr=TR.filter(t=>t.id!==hfUid&&t.officieel).length;
 const tel=(n,l,sub,ga,geel)=>'<button type="button" class="bhtel'+(geel&&n?' bhgeel':'')+'" data-ga="'+ga+'"><small>'+l+'</small><b>'+n+'</b><small>'+sub+'</small></button>';
 const rij=(tekst,sub,knop,extra)=>'<div class="bhrij"'+(extra||'')+'><span><b>'+tekst+'</b><small>'+sub+'</small></span>'+knop+'</div>';
 const ak=[];
 TR.filter(t=>(t.verzoek||[]).length&&t.id!==hfUid).forEach(t=>ak.push(rij(esc(t.naam||t.email||'(geen naam)')+' wil trainer worden van '+esc(t.verzoek.join(', ')),'trainer-verzoek'+(t.bevestigd?'':' · e-mailadres nog niet bevestigd'),'<span class="sgr"><button type="button" class="sgo" data-tvok="'+esc(t.id)+'">Toegang geven</button><button type="button" data-tvnee="'+esc(t.id)+'">Weigeren</button></span>')));
 nacc.forEach(t=>ak.push(rij(esc(t.naam||t.email||'(geen naam)')+' heeft een account',esc(when(t.tijd))+' · nog geen rol','<button type="button" class="sgo" data-gm="'+esc(t.id)+'">Bekijken</button>')));
 wacht.forEach(a=>ak.push(rij(esc(a.naam||'(geen naam)')+' wil bij '+esc(spTeam(a)),(a.rol==='ouder'?'ouder'+(a.kind?' van '+esc(a.kind):''):'speler')+' · '+esc(when(a.tijd)),'<span class="sgr"><button type="button" class="sgo" data-sa="ok">Akkoord</button><button type="button" data-sa="nee">Weigeren</button></span>',' data-sp="'+esc(a.id)+'"')));
 vs.forEach(i=>ak.push(rij('Voorstel klaar: '+esc(i.oefening||'Algemeen'),'suggestie van '+esc(i.naam||'zonder naam'),'<button type="button" class="sgo" data-ga="sugg" data-sf="bezig">Bekijken</button>')));
 if(nw.length)ak.push(rij(nw.length+' nieuwe suggestie'+(nw.length===1?'':'s'),'wacht op Goedkeuren of Afwijzen','<button type="button" class="sgo" data-ga="sugg" data-sf="nieuw">Bekijken</button>'));
 if(cn.length)ak.push(rij(cn.length+' oefening'+(cn.length===1?'':'en')+' gedeeld met de club','wacht op goedkeuren','<button type="button" class="sgo" data-ga="club">Bekijken</button>'));
 const fn=foutGroepen().filter(g=>g.nieuw);
 if(fn.length)ak.push(rij(fn.length+' nieuwe fout'+(fn.length===1?'':'en')+' in de app',esc(fn[0].fout.slice(0,80)),'<button type="button" class="sgo" data-ga="fouten">Bekijken</button>'));
 if(uitg.length)ak.push(rij(uitg.length+' uitnodiging'+(uitg.length===1?'':'en')+' niet afgerond','ingelogd met de link, maar nog geen toegang','<button type="button" data-ga="mensen">Bekijken</button>'));
 const zonder=alleTeams().filter(n=>!TR.some(t=>(t.officieel||t.id===hfUid)&&(t.teams||[]).some(y=>teamId(y)===teamId(n))));
 return '<h1 class="bhh1">Overzicht</h1>'+pushBeheerHtml()+'<div class="bhtels">'
  +tel(nAcc,'Accounts',nTr+' trainer'+(nTr===1?'':'s')+' · '+(nAcc-nTr)+' andere','mensen')
  +tel(wacht.length,'Spelers wachten op akkoord',wacht.length?esc([...new Set(wacht.map(spTeam))].join(', ')):'niemand','spelers',1)
  +tel(nw.length+vs.length,'Suggesties',nw.length+' nieuw · '+vs.length+' voorstel klaar','sugg',1)
  +tel(cn.length,'Club-oefeningen nieuw',UIT.length+' open uitnodiging'+(UIT.length===1?'':'en'),'club',1)+'</div>'
  +'<div class="bhtwee"><section class="bhvak"><h2>Vraagt aandacht</h2>'+(ak.length?ak.join(''):'<p class="sgsub">Niets: alles is bijgewerkt.</p>')+'</section>'
  +'<section class="bhvak"><h2>Teams zonder trainer in de app</h2>'+(zonder.length?'<p class="sgsub">Nog niemand aan gekoppeld. Tik op een team om een trainer uit te nodigen.</p><div class="sgr" style="flex-wrap:wrap">'+zonder.map(n=>'<button type="button" data-uv="'+esc(n)+'">'+esc(n)+'</button>').join('')+'</div>':'<p class="sgsub">Elk team heeft een trainer.</p>')+'</section></div>'
  +'<p class="sgsub" style="margin-top:14px">Staat iemand met een account nog niet bij Mensen? Accounts verschijnen pas als die persoon de app opent terwijl hij is ingelogd.</p>';
}
let spNieuw=null; // {team, link, fout}: net gemaakte speler-link (of fout) bij Beheer > Teams
function tmHtml(){
 const L=alleTeams();
 return '<h1 class="bhh1">Teams</h1><p class="sgsub">Per team wie er in de app aan gekoppeld is. Een trainer koppel je bij Mensen (+ Team) of met een uitnodiging.</p>'
  +(L.length?'<div class="bhgrid">'+L.map(n=>{const id=teamId(n),tr=TR.filter(t=>(t.officieel||t.id===hfUid)&&(t.teams||[]).some(y=>teamId(y)===id)),
   sp=SPL.filter(x=>x.team===id||teamId(spTeam(x))===id),ok=sp.filter(x=>x.status==='ok'),nw=sp.filter(x=>x.status==='nieuw'),u=UIT.filter(x=>teamId(x.team)===id);
   return '<div class="sgi"><h3>'+esc(n)+(nw.length?'<span class="pill nieuw">'+nw.length+' wacht</span>':'')+'</h3>'
    +'<p class="m">Trainers: '+(tr.length?esc(tr.map(t=>t.naam||t.email).join(', ')):'<b class="trwarn">nog geen</b>')+'</p>'
    +'<p class="m">Spelers met akkoord ('+ok.filter(x=>x.rol!=='ouder').length+'): '+(ok.some(x=>x.rol!=='ouder')?esc(ok.filter(x=>x.rol!=='ouder').map(x=>x.naam||'?').join(', ')):'nog geen')+'</p>'+(ok.some(x=>x.rol==='ouder')?'<p class="m">Ouders met akkoord: '+ok.filter(x=>x.rol==='ouder').length+'</p>':'')
    +(u.length?'<p class="m">Open uitnodigingen: '+u.length+'</p>':'')
    +'<div class="sgr" style="flex-wrap:wrap"><button type="button" data-tl="'+esc(n)+'">Teamlink delen</button>'+(jeugdNaam(n)?'<button type="button" data-ol="'+esc(n)+'">Ouderlink delen</button>':'')+'<button type="button" data-sl="'+esc(n)+'">Speler-link maken</button></div>'
    +(spNieuw&&spNieuw.team===n?(spNieuw.fout?'<p class="err" role="alert">'+esc(spNieuw.fout)+'</p>':'<div class="sgx"><b>Speler-link voor '+esc(n)+'</b><p style="word-break:break-all"><small>'+esc(spNieuw.link)+'</small></p><div class="sgr"><button type="button" class="sgo" data-slw="'+esc(spNieuw.link)+'" data-slt="'+esc(n)+'">Delen via WhatsApp</button>'+(!RES&&window.vvwMail?vvwMail.knop('speler',spNieuw.code,n):'')+'<button type="button" data-slk="'+esc(spNieuw.link)+'">Kopieer link</button></div></div>'):'')
    +'<div class="sgr"><button type="button" data-uv="'+esc(n)+'">Trainer uitnodigen</button>'+(nw.length?'<button type="button" class="sgo" data-ga="spelers">Aanmeldingen bekijken</button>':'')+'</div></div>';}).join('')+'</div>'
   :'<p class="sgsub">Nog geen teams.</p>');
}
// ouder van een jeugd- of miniteam (december 2026): de beheerder koppelt een account meteen als ouder (teamspeler met
// rol ouder en status ok, tools/firestore.rules), met de voornaam van het kind. Weghalen = de koppeling wissen.
const jeugdNaam=n=>/^(m[a-d]|j[a-d]|x[a-d]|n[0-9]|l[0-9]|cmv)[0-9]{0,3}$/.test(teamId(n));
function ouderTeams(t){
 const O=SPL.filter(x=>x.uid===t.id&&x.rol==='ouder'),ct=clubTeams().filter(jeugdNaam).filter(n=>!O.some(x=>teamId(spTeam(x))===teamId(n)));
 return '<div class="sgteams" data-ot="'+esc(t.id)+'"><small>Ouder van:</small> '
  +(O.length?O.map(x=>'<span class="sgchip">'+esc(spTeam(x))+(x.kind?' ('+esc(x.kind)+')':'')+(x.status==='nieuw'?' · wacht':'')+' <button type="button" data-ox="'+esc(x.id)+'" aria-label="Ouder-koppeling '+esc(spTeam(x))+' weghalen" title="Weghalen">&times;</button></span>').join(' '):'<small>(geen)</small>')
  +(ct.length?' <select data-os aria-label="Ouder van team"><option value="">+ Ouder van team</option>'+ct.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select>'
   +'<input data-ok maxlength="40" placeholder="Voornaam kind" hidden style="width:130px"><button type="button" data-oo hidden>Koppelen</button>':'')
  +'</div>';
}
async function ouderZet(t,team,kind){
 const id=teamId(team),vn=String(t.naam||'').trim().split(/\s+/)[0]||String(t.email||'').split('@')[0]||'Ouder',nu=new Date().toISOString();
 const oud=SPL.find(x=>x.id===id+'_'+t.id);if(oud)await spelerWeg(oud); // bestaande aanmelding (bijv. als speler of nog zonder akkoord) vervangen
 const f={team:str(id),teamnaam:str(String(team).slice(0,40)),naam:str(vn.slice(0,40)),uid:str(t.id),status:str('ok'),rol:str('ouder'),kind:str(String(kind||'').trim().slice(0,40)),door:str('Beheerder'),tijd:{timestampValue:nu}};
 await logSchrijf(wieT(t)+' gekoppeld als ouder van '+kind+' bij '+team,[wZet('teamspeler/'+id+'_'+t.id,f)]);
 SPL=SPL.filter(x=>x.id!==id+'_'+t.id);SPL.push({id:id+'_'+t.id,team:id,teamnaam:String(team),naam:vn,uid:t.id,status:'ok',door:'Beheerder',tijd:nu,rol:'ouder',kind:String(kind||'').trim()});
}
// speler in een team (december 2026): een trainer (of beheerder, ouder) speelt vaak zelf in een ander team. De beheerder
// koppelt meteen als speler (teamspeler met rol speler en status ok, zelfde regel als bij Ouder van team). Weghalen = koppeling wissen.
function spelerTeams(t){
 const S=SPL.filter(x=>x.uid===t.id&&x.rol!=='ouder'&&x.status!=='nee'),bezet=SPL.filter(x=>x.uid===t.id&&x.status!=='nee'),
  ct=clubTeams().filter(n=>!bezet.some(x=>teamId(spTeam(x))===teamId(n)));
 return '<div class="sgteams" data-st="'+esc(t.id)+'"><small>Speelt in:</small> '
  +(S.length?S.map(x=>'<span class="sgchip">'+esc(spTeam(x))+(x.status==='nieuw'?' · wacht':'')+' <button type="button" data-sx="'+esc(x.id)+'" aria-label="Speler-koppeling '+esc(spTeam(x))+' weghalen" title="Weghalen">&times;</button></span>').join(' '):'<small>(geen)</small>')
  +(ct.length?' <select data-ss aria-label="Speler in team voor '+esc(t.naam||t.email)+'"><option value="">+ Speler in team</option>'+ct.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select>':'')
  +'</div>';
}
async function spelerKoppel(t,team){
 const id=teamId(team),nm=String(t.naam||'').trim().replace(/\s+/g,' ')||String(t.email||'').split('@')[0]||'Speler',nu=new Date().toISOString();
 const oud=SPL.find(x=>x.id===id+'_'+t.id);if(oud)await spelerWeg(oud); // eigen aanmelding die nog wacht (of geweigerd was) vervangen
 const f={team:str(id),teamnaam:str(String(team).slice(0,40)),naam:str(nm.slice(0,40)),uid:str(t.id),status:str('ok'),rol:str('speler'),kind:str(''),door:str('Beheerder'),tijd:{timestampValue:nu}};
 await logSchrijf(wieT(t)+' gekoppeld als speler bij '+team,[wZet('teamspeler/'+id+'_'+t.id,f)]);
 SPL=SPL.filter(x=>x.id!==id+'_'+t.id);SPL.push({id:id+'_'+t.id,team:id,teamnaam:String(team),naam:nm.slice(0,40),uid:t.id,status:'ok',door:'Beheerder',tijd:nu,rol:'speler',kind:''});
}
function trTeams(t){
 const ct=clubTeams().filter(x=>!(t.teams||[]).some(y=>teamId(y)===teamId(x)));
 return '<div class="sgteams" data-tt="'+esc(t.id)+'"><small>Traint:</small> '
  +((t.teams||[]).length?t.teams.map(n=>'<span class="sgchip">'+esc(n)+' <button type="button" data-tx="'+esc(n)+'" aria-label="'+esc(n)+' weghalen bij '+esc(t.naam||t.email)+'" title="Weghalen">&times;</button></span>').join(' '):'<small>(nog geen team)</small>')
  +((t.teams||[]).length<10?' <select data-ta aria-label="Team toevoegen voor '+esc(t.naam||t.email)+'"><option value="">'+((t.teams||[]).length?'+ Team':'Maak trainer van…')+'</option>'+ct.map(n=>'<option>'+esc(n)+'</option>').join('')+'<option value="__ander">Andere naam&hellip;</option></select>'
   +'<input data-tan maxlength="40" placeholder="Bijv. MB 1" hidden style="width:110px"><button type="button" data-tok hidden>Toevoegen</button>':'')
  +'</div>';
}
// uitnodigingen voor trainers (december 2026): de beheerder maakt per trainer een link met het team erbij.
// Wie zonder uitnodiging inlogt, is speler: die staat onder Spelers en andere accounts en kan hier toch trainer worden.
let UIT=[],uitNieuw=null;
async function uitLijst(){const j=await authed(DB+'/uitnodigingen'+KEY+'&pageSize=300');
 return (j.documents||[]).map(d=>{const f=d.fields||{};return {code:d.name.split('/').pop(),team:val(f.team),naam:val(f.naam),door:val(f.door),tijd:val(f.tijd)};}).sort((a,b)=>String(b.tijd).localeCompare(String(a.tijd)));}
const uitCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',r=new Uint8Array(20);crypto.getRandomValues(r);return Array.from(r,x=>a[x%a.length]).join('');};
const uitLink=(c,team)=>location.origin+location.pathname+'#uitnodiging='+c+(team?'&t='+encodeURIComponent(team):''); // t: zie onboard.js
const uitMaak=async(team,naam)=>{const code=uitCode();await logSchrijf('Uitnodiging als trainer van '+team+' gemaakt'+(naam?' voor '+naam:''),[wZet('uitnodigingen/'+code,{team:str(String(team).slice(0,40)),teamid:str(teamId(team)),naam:str(String(naam||'').slice(0,60)),door:str('Beheerder'),tijd:nuV()})]);return {code,team,naam,door:'Beheerder',tijd:new Date().toISOString()};};
const uitWeg=(u,klaar)=>logSchrijf('Uitnodiging als trainer van '+(u.team||'?')+(u.naam?' voor '+u.naam:'')+(klaar?' afgerond':' ingetrokken'),[wWeg('uitnodigingen/'+u.code)]);
const uitTekst=u=>'Hoi'+(u.naam?' '+u.naam:'')+'! Je bent uitgenodigd als trainer'+(u.team?' van '+u.team:'')+' in de app van VV Woudenberg. Open deze link en log in met Google of e-mail:\n'+uitLink(u.code,u.team);
function uitHtml(){
 const ct=clubTeams();
 let h='<p class="sgsub" style="margin:0 0 8px">Maak een link voor een nieuwe trainer en stuur die via WhatsApp of mail. Wie de link opent en inlogt, is meteen trainer van dat team (ook trainers kunnen dit zelf bij Mijn team > Spelers). Een link werkt 14 dagen en één keer. Wie zonder uitnodiging inlogt, is speler (of ouder) en staat bij zijn team of bij Overige accounts.</p>'
  +'<div class="sgr" style="flex-wrap:wrap"><input data-un maxlength="60" placeholder="Naam (bijv. Niels)" style="width:150px"><select data-ut><option value="">Kies het team</option>'+ct.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select><button type="button" class="sgo" data-um>Maak link</button></div>';
 if(uitNieuw)h+='<div class="sgx"><b>Link voor '+esc(uitNieuw.naam||'de trainer')+(uitNieuw.team?' ('+esc(uitNieuw.team)+')':'')+'</b><p style="word-break:break-all"><small>'+esc(uitLink(uitNieuw.code,uitNieuw.team))+'</small></p><div class="sgr"><button type="button" class="sgo" data-uw="'+esc(uitNieuw.code)+'">Delen via WhatsApp</button>'+(!RES&&window.vvwMail&&uitNieuw.team?vvwMail.knop('trainer',uitNieuw.code,uitNieuw.team):'')+'<button type="button" data-uk="'+esc(uitNieuw.code)+'">Kopieer link</button></div></div>';
 if(UIT.length)h+='<details style="margin-top:8px"><summary>Openstaande uitnodigingen ('+UIT.length+')</summary>'+UIT.map(u=>'<div class="sgr" style="justify-content:space-between;border-top:1px solid var(--line,#ddd);padding-top:6px;margin-top:6px"><span>'+esc(u.naam||'(geen naam)')+' <small>'+esc(u.team||'geen team')+' · '+esc(when(u.tijd))+(u.door?' · door '+esc(u.door):'')+'</small></span><span class="sgr"><button type="button" data-uw="'+esc(u.code)+'">WhatsApp</button>'+(!RES&&window.vvwMail&&u.team?vvwMail.knop('trainer',u.code,u.team):'')+'<button type="button" data-uk="'+esc(u.code)+'">Kopieer</button><button type="button" data-ux="'+esc(u.code)+'">Intrekken</button></span></div>').join('')+'</details>';
 return vouw('uit','Trainer uitnodigen'+(UIT.length?' ('+UIT.length+' open)':''),h);
}
// naam wijzigen (december 2026): de weergavenaam staat in rollen/<uid>.naam (alleen de beheerder schrijft daar; geen regelwijziging nodig),
// en wint van de naam uit aanmeldingen/<uid> (die de gebruiker zelf bij elke login herschrijft).
// weergavenaam ook in de spelranglijsten: spelscores/ouderscores <team>_<uid> (beheerder mag daar alleen de naam wijzigen, voornaam).
// De Top 3 van de club (spelclub/<uid>) werkt de eigenaar zelf bij als hij de app opent (spel.js naamSync, leest rollen/<uid>.naam).
async function naamDoorzetten(t,nm){
 const vn=String(nm).trim().split(/\s+/)[0].slice(0,30),W=[];if(!vn)return 0;
 const ids=new Set([...(t.teams||[]).map(teamId),...alleTeams().map(teamId)].filter(Boolean)),P=['spelclub/'+t.id]; // spelclub: Top 3 van de club
 for(const col of ['spelscores','ouderscores'])for(const id of ids)P.push(col+'/'+id+'_'+t.id);
 for(const pad of P){try{const d=await authed(DB+'/'+pad+KEY),cur=d&&d.fields&&d.fields.naam&&d.fields.naam.stringValue;
  if(cur!==undefined&&cur!==vn)W.push(wZet(pad,{naam:str(vn)},['naam']));}catch(e){}}
 if(W.length)try{await logSchrijf('Naam in de ranglijst van Net-duik gewijzigd naar '+vn,W);}catch(e){return 0;}
 return W.length;}
const naamRij=t=>'<div class="trnaam"><label>Naam <input type="text" data-nn="'+esc(t.id)+'" maxlength="60" value="'+esc(t.naam||'')+'" placeholder="Voor- en achternaam"></label><button type="button" class="sgo" data-nnok="'+esc(t.id)+'">Opslaan</button></div>';
// g (optioneel) = de groep waarin de kaart staat (teamGroepen): dan alleen de rollen bij dat team, met de andere teams erachter als 'Ook'.
// Iemand kan zo in meer groepen staan; data-trk (groep|uid) maakt elke kaart uniek, data-trid is de persoon.
// inklapbaar blok; blijft open of dicht staan als de pagina opnieuw getekend wordt
const VO=new Set();
const vouw=(id,kop,h)=>h?'<details class="bhvw" data-vw="'+id+'"'+(VO.has(id)?' open':'')+'><summary>'+kop+'</summary><div>'+h+'</div></details>':'';
function trKaart(t,g){
 const u=t.code?UIT.find(x=>x.code===t.code):null;
 const lid=g&&g.leden?g.leden.get(t.id):null,rs=lid?(isBeh(t.id)?['beheerder']:[]).concat(lid.rollen):rollenVan(t),
  hier=lid?(g.id==='mini'?[...lid.teams.values()]:[]):[...new Set(teamsVan(t))],ook=lid?[...new Map(teamsVan(t).map(n=>[teamId(n),n])).entries()].filter(([id])=>!lid.teams.has(id)).map(x=>x[1]):[],
  sub=lid?[lid.kind.length?'ouder van '+lid.kind.join(' en '):'',lid.wacht?'wacht op akkoord':''].filter(Boolean).join(' · '):'';
 const trk=(g?g.id:'')+'|'+t.id,zoek=[t.naam,t.email,sub].concat(lid?[g.naam,...lid.teams.values()]:teamsVan(t)).filter(Boolean).join(' ').toLowerCase();
 const chip=(n,k)=>'<span class="trtm'+(k||'')+'">'+esc(n)+'</span>';
 const sm='<summary class="trsum"><span class="trnm"><b>'+esc(t.naam||'(geen naam)')+rs.map(rv=>'<span class="bhrol" style="color:'+(ROLKLEUR[rv]||'var(--mut)')+'">'+esc(rolNaam(rv))+'</span>').join('')+'</b>'
  +(sub?'<small>'+esc(sub)+'</small>':'')
  +(hier.length||ook.length?'<span class="trtl">'+hier.map(n=>chip(n)).join('')+(ook.length?'<small class="trook">Ook:</small>'+ook.map(n=>chip(n,' and')).join(''):'')+'</span>':'')+'</span><span class="trpijl" aria-hidden="true"></span></summary>';
 const kop='<div class="trkop"><div class="trnm"><small>'+esc(t.email||'nog niet opnieuw ingelogd')
  +(t.id===hfUid?'':(t.bevestigd?'':' · <b class="trwarn">e-mailadres nog niet bevestigd</b>')+(t.email?' · laatst ingelogd '+esc(when(t.tijd)):''))+'</small></div>'
  +(t.id===hfUid?'':'<button type="button" class="trw" data-trw="'+esc(t.id)+'">Verwijderen</button>')+'</div>';
 const tvz=(t.verzoek||[]).length&&t.id!==hfUid?'<div class="sgx" style="margin:6px 0"><b>Wil trainer worden van '+esc(t.verzoek.join(', '))+'</b><div class="sgr"><button type="button" class="sgo" data-tvok="'+esc(t.id)+'">Toegang geven</button><button type="button" data-tvnee="'+esc(t.id)+'">Weigeren</button></div></div>':'';
 const uitn=u&&!t.officieel?'<div class="sgx" style="margin:6px 0"><b>Uitgenodigd'+(u.team?' voor '+esc(u.team):'')+'</b><div class="sgr"><button type="button" class="sgo" data-tg="'+esc(t.id)+'">Toegang geven'+(u.team?' ('+esc(u.team)+')':'')+'</button></div></div>':'';
 const rol=t.id===hfUid?'<div class="trsw trvast"><span class="trbox" aria-hidden="true"></span><span>Beheerder <small>altijd toegang</small></span></div>'
  :'<label class="trsw"><input type="checkbox" data-tr="'+esc(t.id)+'"'+(t.officieel?' checked':'')+'><span class="trbox" aria-hidden="true"></span><span>Officiële trainer <small>'+(t.officieel?'ziet Leerlijn en spelervolg':'nog geen toegang')+'</small></span></label>';
 // de beheerder zelf wijst een tweede beheerder aan; de tweede beheerder kan accounts van beheerders (ook het zijne) alleen bekijken
 const vast=RES&&isBeh(t.id),beh=RES||t.id===hfUid||bhFout?'':BH.has(t.id)
  ?'<div class="sgx bhtb"><b>Tweede beheerder</b><p>Kan mensen, teams, aanmeldingen en club-oefeningen beheren. Alles wat diegene doet, staat in het logboek.</p><div class="sgr"><button type="button" data-bw="'+esc(t.id)+'">Weghalen als beheerder</button></div></div>'
  :'<details class="bhtb"><summary>Tweede beheerder maken</summary><p class="sgsub">Diegene kan dan mensen, teams, aanmeldingen en club-oefeningen beheren als jij er niet bij kunt, en ziet namen en e-mailadressen van alle leden. Suggesties goedkeuren, live zetten en beheerders aanwijzen blijft bij jou. Alles komt in het logboek.</p>'
   +(t.bevestigd&&t.email?'<div class="sgr"><button type="button" data-bz="'+esc(t.id)+'">Maak tweede beheerder</button></div>':'<p class="sgsub">Kan pas als het e-mailadres is bevestigd.</p>')+'</details>';
 if(vast)return '<details class="sgi sgtr" data-trid="'+esc(t.id)+'" data-trk="'+esc(trk)+'" data-z="'+esc(zoek)+'">'+sm+'<div class="trbody"><p class="sgsub">'+esc(t.email)+'<br>Alleen de beheerder zelf kan het account van een beheerder wijzigen.</p></div></details>';
 return '<details class="sgi sgtr" data-trid="'+esc(t.id)+'" data-trk="'+esc(trk)+'" data-z="'+esc(zoek)+'">'+sm+'<div class="trbody">'+kop+naamRij(t)+tvz+uitn+rol+trTeams(t)+spelerTeams(t)+(t.id===hfUid?'':ouderTeams(t))+beh+'</div></details>';
}
// Mensen per team (december 2026, Yannick): elk team een eigen blok met trainers, spelers en (bij jeugd) ouders; alle mini's samen in één blok.
// Wie bij meer teams hoort, staat bij elk van die teams, met alleen de rol(len) die hij daar heeft.
const miniTeam=id=>/^(l[0-9]|n[0-9]|cmv)/.test(id);
const TEAMROL=[['trainer','Trainers'],['speler','Spelers'],['ouder','Ouders']];
function teamGroepen(L){
 const G=new Map(),naam=new Map(alleTeams().map(n=>[teamId(n),n]));
 const zet=(t,n,rol,x)=>{const id=teamId(n);if(!id||(mTeam&&id!==mTeam))return;
  const k=miniTeam(id)?'mini':id;if(!G.has(k))G.set(k,{id:k,naam:k==='mini'?'Mini’s':naam.get(id)||n,soort:k==='mini'?2:jeugdNaam(n)?1:0,leden:new Map()});
  const M=G.get(k).leden;if(!M.has(t.id))M.set(t.id,{t,rollen:[],teams:new Map(),kind:[],wacht:false});
  const l=M.get(t.id);if(!l.rollen.includes(rol))l.rollen.push(rol);l.teams.set(id,naam.get(id)||n);
  if(x){if(x.kind&&!l.kind.includes(x.kind))l.kind.push(x.kind);if(x.status==='nieuw')l.wacht=true;}};
 L.forEach(t=>{if(t.officieel||t.id===hfUid)(t.teams||[]).forEach(n=>zet(t,n,'trainer'));
  SPL.filter(x=>x.uid===t.id&&x.status!=='nee').forEach(x=>zet(t,spTeam(x),x.rol==='ouder'?'ouder':'speler',x));});
 const opRol=TEAMROL.some(r=>r[0]===mRol);
 for(const [k,g] of G){for(const [id,l] of g.leden)if(opRol&&!l.rollen.includes(mRol))g.leden.delete(id);if(!g.leden.size)G.delete(k);}
 return [...G.values()].sort((a,b)=>a.soort-b.soort||String(a.naam).localeCompare(String(b.naam),'nl',{numeric:true}));}
function groepHtml(g){
 const L=[...g.leden.values()],vak=l=>l.rollen.includes(mRol)?mRol:TEAMROL.find(r=>l.rollen.includes(r[0]))[0];
 return '<section class="bhteam" data-trg><h3>'+esc(g.naam)+' <small>'+L.length+(L.length===1?' persoon':' personen')+'</small></h3>'
  +TEAMROL.map(([r,nm])=>{const R=L.filter(l=>vak(l)===r);return R.length?'<div data-trg><h4>'+nm+' ('+R.length+')</h4><div class="bhgrid">'+R.map(l=>trKaart(l.t,g)).join('')+'</div></div>':'';}).join('')+'</section>';}
function trHtml(){
 const pas=t=>(mRol==='alle'||rollenVan(t).includes(mRol))&&(!mTeam||teamsVan(t).some(n=>teamId(n)===mTeam));
 const F=TR.filter(pas),uitg=F.filter(t=>t.code&&!t.officieel&&t.id!==hfUid),G=teamGroepen(F),
  los=F.filter(t=>!uitg.includes(t)&&!G.some(g=>g.leden.has(t.id))),zonder=los.filter(t=>!rollenVan(t).includes('geen')),over=los.filter(t=>!zonder.includes(t));
 const blok=(id,kop,L,uitleg)=>L.length?'<section class="bhteam" data-trg><h3>'+kop+' <small>'+L.length+(L.length===1?' persoon':' personen')+'</small></h3>'+(uitleg||'')+'<div class="bhgrid">'+L.map(t=>trKaart(t,{id})).join('')+'</div></section>':'';
 const tel=r=>r==='alle'?TR.length:TR.filter(t=>rollenVan(t).includes(r)).length;
 return '<h1 class="bhh1">Mensen</h1>'+uitHtml()
  +vouw('umens','Hoe werkt dit?','<p class="sgsub">Iedereen die in de app heeft ingelogd, per team; de mini’s staan bij elkaar. Ouders staan bij het team van hun kind. Wie bij meer teams hoort, staat bij elk van die teams. Vink aan wie officiële trainer is: alleen zij (en jij) zien de Leerlijn en kunnen spelervolgkaarten bewaren. Kies ook welk team iemand traint: trainers van hetzelfde team zien bij <b>Mijn team</b> dezelfde spelers, opstelling, spelervolgkaarten en gedeelde trainingen. Wie een team krijgt, wordt vanzelf officiële trainer. Speelt iemand zelf ook in een team (of is hij ouder)? Kies dat bij <b>+ Speler in team</b> (of <b>+ Ouder van team</b>): akkoord van de trainer is dan niet nodig en bij Mijn wisselt hij met Als trainer / Als speler / Als ouder.</p>')
  +(trFout?'<p class="err">'+esc(trFout)+'</p>':'')
  +'<div class="bhfilt"><input type="search" data-trz placeholder="Zoek op naam, e-mail of team" aria-label="Zoek een trainer of speler" value="'+esc(trZoek)+'" style="min-width:240px">'
  +ROLLEN.map(([r,nm])=>'<button type="button" data-mr="'+r+'" class="'+(r===mRol?'on':'')+'" aria-pressed="'+(r===mRol)+'">'+esc(nm)+' ('+tel(r)+')</button>').join('')
  +'<select data-mt aria-label="Filter op team"><option value="">Alle teams</option>'+alleTeams().map(n=>'<option value="'+esc(teamId(n))+'"'+(teamId(n)===mTeam?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>'
  +blok('uitg','Uitnodiging niet afgerond',uitg)
  +G.map(groepHtml).join('')
  +blok('zonder','Nog zonder team',zonder)
  +blok('over','Overige accounts',over,'<p class="sgsub">Nog geen rol: iemand die is ingelogd maar zich niet bij een team heeft aangemeld. Traint iemand van hen een team? Kies bij <b>Maak trainer van…</b> het team: dan is hij meteen trainer van dat team.</p>')
  +'<p class="sgsub" data-trleeg'+(F.length||trFout?' hidden':'')+'>Niemand gevonden.</p>';
}
// seizoenswissel (seizoen.js): wat dat tabblad van de beheerpagina nodig heeft
const SZ={tr:()=>TR,sp:()=>SPL,ik:()=>hfUid,teams:()=>alleTeams(),teamTrainers:n=>teamTrainers([n]),log:(tekst,W)=>logSchrijf(tekst,W,true),zeg:t=>msg(t),
 rolVelden:(uid,r)=>rolVelden(Object.assign({},TR.find(t=>t.id===uid),{teams:r.teams}),r.off),
 async herlaad(){const [s,t,u]=await Promise.all([spelerLijst(),trainers(),uitLijst()]);SPL=s;TR=t;UIT=u;},
 teken:boven=>{if(!dlg||!dlg.open||filt!=='seizoen')return;const sc=dlg.scrollTop;draw();dlg.scrollTop=boven?0:sc;}};
function draw(){
 if(!dlg||!dlg.open)return; // intussen gesloten (bijvoorbeeld tijdens het opslaan): dicht laten
 if(filt!=='fouten')ftGezien=+LS.get('vvw.foutGezien')||0; // op het tabblad zelf blijft Nieuw staan tot je weggaat
 const n=s=>items.filter(i=>inTab(i,s)).length;
 const rows=items.filter(i=>inTab(i,sf));
 const act=i=>{if(RES)return '';const b=[],p=PR[i.id],vs=BEZIG.includes(i.status)&&p&&p.open;
  if(i.status==='nieuw'||i.status==='afgewezen')b.push('<button type="button" class="sgo" data-a="goedgekeurd" title="Claude werkt de suggestie uit tot een voorstel">Goedkeuren</button>');
  if(vs&&i.status!=='live')b.push('<button type="button" class="sgo" data-a="live">Live zetten</button><button type="button" data-a="opm">Aanpassing doorgeven</button>');
  if(i.status!=='afgewezen'&&i.status!=='verwerkt')b.push('<button type="button" data-a="afgewezen">Afwijzen</button>');
  if(i.status!=='nieuw')b.push('<button type="button" data-a="nieuw">Terug naar nieuw</button>');
  b.push('<button type="button" data-a="weg">Verwijderen</button>');return b.join('');};
 const TABS=[['overzicht','Overzicht',0],['mensen','Mensen',nieuwAcc().length],['teams','Teams',0],...(window.vvwSeizoen&&!RES?[['seizoen','Seizoenswissel',vvwSeizoen.open()]]:[]),['spelers','Aanmeldingen',SPL.filter(x=>x.status==='nieuw').length],
  ['sugg','Suggesties',items.filter(i=>i.status==='nieuw').length],['club','Club-oefeningen',CL.filter(c=>c.status==='nieuw').length],['log','Logboek',0]].concat(ftMag()?[['fouten','Foutmeldingen',foutGroepen().filter(g=>g.nieuw).length],...(window.vvwGebruik?[['gebruik','Gebruik',0]]:[]),...(window.vvwKopie?[['kopie','Back-up',0]]:[])]:[]);
 if(!TABS.some(t=>t[0]===filt))filt='overzicht';
 const sug=()=>'<h1 class="bhh1">Suggesties</h1><div class="sgtabs">'+['nieuw','bezig','verwerkt','afgewezen','alles'].map(t=>'<button type="button" data-sf="'+t+'" class="'+(t===sf?'on':'')+'">'+(ST[t]||'Alles')+' ('+n(t)+')</button>').join('')+'</div>'
  +(RES?'<p class="sgsub">Je kunt meelezen. Goedkeuren, afwijzen en live zetten doet de beheerder zelf.</p>':'')
  +(rows.length?rows.map(i=>'<div class="sgi" data-id="'+esc(i.id)+'"><h3>'+esc(i.oefening||'Algemeen')+'<span class="pill '+esc(i.status)+'">'+esc(stand(i))+'</span></h3>'
    +'<p class="m">'+esc(i.soort)+' · '+esc(i.naam||'zonder naam')+' · '+esc(when(i.tijd))+'</p>'
    +'<p class="t">'+esc(i.tekst)+'</p>'+kader(i)
    +(RES?'':'<div class="sgo2" hidden><label>Wat moet er anders?</label><textarea maxlength="1000"></textarea><div class="sgr" style="margin-top:6px"><button type="button" class="sgo" data-a="opmsend">Versturen</button><button type="button" data-a="opmx">Annuleren</button></div></div>')
    +'<div class="sgr">'+act(i)+'</div></div>').join('')
   :'<p class="sgsub">Geen suggesties in deze lijst.</p>');
 // vier groepen (december 2026): op de telefoon vier knoppen met daaronder de onderdelen van die groep, op de pc kopjes in de zijbalk
 const GR=[['overzicht','Overzicht',['overzicht']],['mensen','Mensen',['mensen','teams','spelers']],['ideeen','Ideeën',['sugg','club']],['systeem','Systeem',['seizoen','log','fouten','gebruik','kopie']]]
  .map(([id,nm,L])=>({id,nm,T:L.map(k=>TABS.find(t=>t[0]===k)).filter(Boolean)})).filter(g=>g.T.length),grNu=GR.find(g=>g.T.some(t=>t[0]===filt));
 const teller=k=>k?'<b>'+k+'</b>':'',som=g=>g.T.reduce((a,t)=>a+t[2],0);
 const body=filt==='overzicht'?ovHtml():filt==='teams'?tmHtml():filt==='seizoen'?vvwSeizoen.html(SZ):filt==='spelers'?'<h1 class="bhh1">Aanmeldingen</h1>'+splHtml():filt==='mensen'?trHtml():filt==='club'?'<h1 class="bhh1">Club-oefeningen</h1>'+clHtml():filt==='log'?logHtml():filt==='fouten'?foutHtml():filt==='gebruik'?vvwGebruik.html():filt==='kopie'?vvwKopie.html():sug();
 if(filt==='fouten'&&FT.length)LS.set('vvw.foutGezien',Math.max(ftGezien,...FT.map(f=>f.eerst)));
 show('<div class="sgb bhp"><div class="bhkop"><div><h2>Beheer</h2><small>VV Woudenberg · '+(RES?'je bent tweede beheerder':'alleen voor de beheerder')+'</small></div><span class="sgr"><button type="button" data-rt>Vernieuwen</button><button type="button" data-x>Sluiten</button></span></div>'
  +'<nav class="bhnav bhgr" aria-label="Beheer"><div class="bhg4">'+GR.map(g=>'<button type="button" data-gr="'+g.T[0][0]+'" class="'+(g===grNu?'on':'')+'" aria-pressed="'+(g===grNu)+'"><span>'+g.nm+'</span>'+teller(som(g))+'</button>').join('')+'</div>'
  +GR.map(g=>'<div class="bhsub'+(g===grNu?' nu':'')+(g.id==='overzicht'?' een':'')+'">'+(g.id==='overzicht'?'':'<small>'+g.nm+'</small>')+g.T.map(([id,nm,k])=>'<button type="button" data-f="'+id+'" class="'+(id===filt?'on':'')+'"'+(id===filt?' aria-current="page"':'')+'><span>'+esc(nm)+'</span>'+teller(k)+'</button>').join('')
   +(g.id==='systeem'?'<button type="button" class="lnk" data-out>Uitloggen</button>':'')+'</div>').join('')+'</nav><main class="bhmain">'+body+'</main></div>');
 dlg.classList.add('sgvol');
 const d=dlg;
 d.querySelector('[data-x]').onclick=close;
 d.querySelector('[data-out]').onclick=async()=>{await AUTH.logout();close();msg('Uitgelogd');};
 d.querySelector('[data-rt]').onclick=()=>{if(window.vvwSeizoen&&vvwSeizoen.bezig()){msg('Even wachten tot de seizoenswissel klaar is');return;}admin(true);};
 if(filt==='seizoen')vvwSeizoen.koppel(SZ,d);
 // Gebruik (gebruik.js) en Back-up (kopie.js): alleen de beheerder zelf
 if(filt==='gebruik'&&!vvwGebruik.klaar())vvwGebruik.laad(authed,DB,KEY,()=>{if(filt==='gebruik')draw();});
 {const kb=d.querySelector('[data-kop]');if(kb)kb.onclick=()=>vvwKopie.maak(authed,DB,KEY,()=>{if(filt==='kopie')draw();});}
 const naar=(f,na)=>{filt=f;draw();dlg.scrollTop=0;if(na)na();if(f==='log')logToon();};
 d.querySelectorAll('[data-f],[data-gr]').forEach(b=>b.onclick=()=>naar(b.dataset.f||b.dataset.gr));
 d.querySelectorAll('[data-vw]').forEach(v=>v.ontoggle=()=>{VO[v.open?'add':'delete'](v.dataset.vw);});
 pushBeheerKoppel(d);
 // logboek: laden bij het openen van het tabblad, zoeken en oudere regels
 const logToon=async meer=>{try{await logLaad(meer);logFout='';}catch(e){logFout=logFt(e);}if(filt!=='log')return;const sc=dlg.scrollTop;draw();dlg.scrollTop=meer?sc:0;};
 const lm=d.querySelector('[data-lm]');if(lm)lm.onclick=()=>{lm.disabled=true;logToon(true);};
 const lz=d.querySelector('[data-lz]');if(lz){const zoek=()=>{const q=logZoek.trim().toLowerCase();d.querySelectorAll('[data-lr]').forEach(x=>{x.hidden=!!q&&!x.dataset.lr.includes(q);});
  d.querySelectorAll('[data-lg]').forEach(g=>{g.hidden=!g.querySelector('[data-lr]:not([hidden])');});d.querySelector('[data-lleeg]').hidden=!!d.querySelector('[data-lr]:not([hidden])');};
  lz.oninput=()=>{logZoek=lz.value;zoek();};zoek();}
 // tweede beheerder aanwijzen of weghalen: twee tikken
 d.querySelectorAll('[data-bz],[data-bw]').forEach(b=>b.onclick=async()=>{const aan=!!b.dataset.bz,t=TR.find(x=>x.id===(b.dataset.bz||b.dataset.bw));if(!t)return;
  if(b.dataset.z!=='1'){b.dataset.z='1';b.textContent=aan?'Zeker weten? '+wieT(t)+' krijgt toegang tot Beheer':'Zeker weten?';return;}
  b.disabled=true;try{await behZet(t,aan);if(aan)BH.set(t.id,{naam:wieT(t),door:ikUid});else BH.delete(t.id);msg(wieT(t)+(aan?' is nu tweede beheerder':' is geen beheerder meer'));}
  catch(e){b.disabled=false;msg(e.status===403?'Dat mag niet (Firestore-regels).':'Opslaan lukte niet');return;}
  const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;});
 foutKoppel(d);
 d.querySelectorAll('[data-ga]').forEach(b=>b.onclick=()=>{if(b.dataset.sf)sf=b.dataset.sf;naar(b.dataset.ga);});
 d.querySelectorAll('[data-sf]:not([data-ga])').forEach(b=>b.onclick=()=>{sf=b.dataset.sf;draw();});
 d.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{mRol=b.dataset.mr;const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;});
 const mt=d.querySelector('[data-mt]');if(mt)mt.onchange=()=>{mTeam=mt.value;const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;};
 // van Overzicht naar de kaart van iemand bij Mensen
 d.querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>{const t=TR.find(x=>x.id===b.dataset.gm);if(!t)return;trOpen=t.id;trZoek=t.naam||t.email||'';mRol='alle';mTeam='';
  naar('mensen',()=>{const k=dlg.querySelector('[data-trid="'+(window.CSS&&CSS.escape?CSS.escape(t.id):t.id)+'"]');if(k){k.open=true;k.scrollIntoView({block:'center'});const sel=k.querySelector('[data-ta]');if(sel)sel.focus();}});});
 // links voor spelers en ouders van elk team (teamlink, ouderlink, speler-link): delen via WhatsApp
 const appUrl=()=>location.origin+location.pathname;
 const wa=tx=>{try{window.open('https://wa.me/?text='+encodeURIComponent(tx),'_blank','noopener');}catch(e){}};
 d.querySelectorAll('[data-tl]').forEach(b=>b.onclick=()=>{const n=b.dataset.tl,j=jeugdNaam(n);wa('Hoi '+(j?'spelers en ouders':'spelers')+' van '+n+'! Open deze link in de app van VV Woudenberg, log in met Google of e-mail en meld je aan als '+(j?'speler of ouder':'speler')+'. De trainer geeft daarna akkoord:\n'+appUrl()+'#team='+encodeURIComponent(n));});
 d.querySelectorAll('[data-ol]').forEach(b=>b.onclick=()=>{const n=b.dataset.ol;wa('Hoi ouders van '+n+'! In de app van VV Woudenberg geef je op wanneer je kunt rijden of de shirts kunt wassen. Open deze link, log in met Google of e-mail en meld je aan als ouder; de trainer geeft daarna akkoord:\n'+appUrl()+'#ouders='+encodeURIComponent(n));});
 d.querySelectorAll('[data-sl]').forEach(b=>b.onclick=async()=>{const n=b.dataset.sl;if(!confirm('Een speler-link maakt iemand meteen speler van '+n+', zonder akkoord van de trainer. Zet hem alleen in een besloten groep. Link maken?'))return;b.disabled=true;
  try{const c=uitCode();await logSchrijf('Speler-link gemaakt voor '+n,[wZet('spelerlinks/'+c,{team:str(String(n).slice(0,40)),teamid:str(teamId(n)),door:str('Beheerder'),tijd:nuV()})]);
   spNieuw={team:n,code:c,link:appUrl()+'#speler='+c+'&t='+encodeURIComponent(n)+'&r=speler'};}
  catch(e){spNieuw={team:n,fout:e&&e.status===403?'Link maken mag niet (Firestore-regels). Zijn de regels voor speler-links gepubliceerd?':'Link maken lukte niet'+(e&&e.status?' (fout '+e.status+')':'')+'. Probeer het opnieuw.'};}
  const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;});
 // een net gemaakte speler-link delen: eigen tik, dus WhatsApp wordt niet door de browser geblokkeerd
 d.querySelectorAll('[data-slw]').forEach(b=>b.onclick=()=>{wa('Hoi! Je bent speler van '+b.dataset.slt+'. Open deze link in de app van VV Woudenberg, log in met Google of e-mail en vul je voornaam in; dan sta je meteen in de spelerslijst:\n'+b.dataset.slw);});
 d.querySelectorAll('[data-slk]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.slk);msg('Link gekopieerd');}catch(e){msg('Kopiëren lukte niet');}});
 // trainer uitnodigen voor een team: naar Mensen met het team al gekozen
 d.querySelectorAll('[data-uv]').forEach(b=>b.onclick=()=>{const tm=b.dataset.uv;VO.add('uit');naar('mensen',()=>{const sel=dlg.querySelector('[data-ut]');if(sel){if(![...sel.options].some(o=>o.value===tm))sel.add(new Option(tm,tm));sel.value=tm;}
  const nm=dlg.querySelector('[data-un]');if(nm){nm.scrollIntoView({block:'center'});nm.focus();}msg('Vul de naam in en tik op Maak link');});});
 d.querySelectorAll('[data-tr]').forEach(c=>c.onchange=async()=>{const t=TR.find(x=>x.id===c.dataset.tr);if(!t)return;c.disabled=true;
  try{await setRol(t,c.checked,wieT(t)+(c.checked?' is nu officiële trainer':' is geen officiële trainer meer'));t.officieel=c.checked;msg(c.checked?(t.naam||t.email)+' is nu officiële trainer':(t.naam||t.email)+' is geen officiële trainer meer');}
  catch(e){c.checked=!c.checked;msg(e.status===403?'Opslaan mag niet (Firestore-regels).':'Opslaan lukte niet');}
  c.disabled=false;const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;});
 // team bij een trainer zetten of weghalen; wie een team krijgt wordt ook officiële trainer
 const zetTeams=async(t,teams,weg)=>{const oud=t.teams||[],oudOff=t.officieel;let ok=false;
  t.teams=teams;if(teams.length&&t.id!==hfUid)t.officieel=true;if(t.id===hfUid)t.officieel=true;
  try{await setRol(t,t.officieel,weg?wieT(t)+' traint '+weg+' niet meer':wieT(t)+' traint nu '+teams.filter(n=>!oud.includes(n)).join(', '),oud.concat(teams));
   msg(weg?weg+' weggehaald bij '+(t.naam||t.email):(t.naam||t.email)+' traint nu '+teams[teams.length-1]+(oudOff||t.id===hfUid?'':' (en is officiële trainer)'));ok=true;}
  catch(e){t.teams=oud;t.officieel=oudOff;msg(e.status===403?'Opslaan mag niet (Firestore-regels).':'Opslaan lukte niet');}
  const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;return ok;};
 // trainer-verzoek: toegang geven (teams erbij, officieel) of weigeren; daarna het verzoek weghalen
 d.querySelectorAll('[data-tvok],[data-tvnee]').forEach(b=>b.onclick=async()=>{const ja=!!b.dataset.tvok,t=TR.find(x=>x.id===(b.dataset.tvok||b.dataset.tvnee));if(!t)return;
  b.disabled=true;const V=t.verzoek||[];
  // eerst de teams toekennen; pas als dat gelukt is het verzoek weghalen (anders zou het verzoek verloren gaan)
  if(ja&&!(await zetTeams(t,(t.teams||[]).concat(V.filter(n=>!(t.teams||[]).some(y=>teamId(y)===teamId(n)))))) ){b.disabled=false;return;}
  try{await verzoekWeg(t,'Trainer-verzoek van '+wieT(t)+(ja?' afgehandeld':' geweigerd')+' ('+V.join(', ')+')');t.verzoek=[];}catch(e){b.disabled=false;msg(e.status===403?'Opslaan mag niet (Firestore-regels).':'Opslaan lukte niet');return;}
  if(ja){const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;}
  else{msg('Trainer-verzoek van '+(t.naam||t.email)+' geweigerd');const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;}});
 d.querySelectorAll('[data-ot]').forEach(w=>{const t=TR.find(x=>x.id===w.dataset.ot);if(!t)return;
  const sel=w.querySelector('[data-os]'),inp=w.querySelector('[data-ok]'),ok=w.querySelector('[data-oo]');
  const koppel=async()=>{const n=sel.value,k=inp.value.trim();if(!n)return;if(!k){inp.focus();msg('Vul de voornaam van het kind in');return;}ok.disabled=true;
   try{await ouderZet(t,n,k);msg((t.naam||t.email)+' is nu ouder van '+k+' in '+n);}catch(e){ok.disabled=false;msg(e.status===403?'Koppelen mag niet (Firestore-regels).':'Koppelen lukte niet');return;}
   const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;};
  if(sel)sel.onchange=()=>{const a=!!sel.value;inp.hidden=!a;ok.hidden=!a;if(a)inp.focus();};
  if(ok)ok.onclick=koppel;if(inp)inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();koppel();}};
  w.querySelectorAll('[data-ox]').forEach(b=>b.onclick=async()=>{const id=b.dataset.ox;if(b.dataset.z!=='1'){b.dataset.z='1';b.textContent='Zeker?';return;}
   try{await spelerWeg(SPL.find(x=>x.id===id));SPL=SPL.filter(x=>x.id!==id);msg('Ouder-koppeling weggehaald');}catch(e){msg('Weghalen lukte niet');}const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;});});
 d.querySelectorAll('[data-st]').forEach(w=>{const t=TR.find(x=>x.id===w.dataset.st);if(!t)return;
  const sel=w.querySelector('[data-ss]');
  if(sel)sel.onchange=async()=>{const n=sel.value;if(!n)return;sel.disabled=true;
   try{await spelerKoppel(t,n);msg((t.naam||t.email)+' speelt nu in '+n);}catch(e){sel.disabled=false;sel.value='';msg(e.status===403?'Koppelen mag niet (Firestore-regels).':'Koppelen lukte niet');return;}
   const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;};
  w.querySelectorAll('[data-sx]').forEach(b=>b.onclick=async()=>{const id=b.dataset.sx;if(b.dataset.z!=='1'){b.dataset.z='1';b.textContent='Zeker?';return;}
   try{await spelerWeg(SPL.find(x=>x.id===id));SPL=SPL.filter(x=>x.id!==id);msg('Speler-koppeling weggehaald');}catch(e){msg('Weghalen lukte niet');}const sc=dlg.scrollTop;draw();dlg.scrollTop=sc;});});
 d.querySelectorAll('[data-tt]').forEach(w=>{const t=TR.find(x=>x.id===w.dataset.tt);if(!t)return;
  const sel=w.querySelector('[data-ta]'),inp=w.querySelector('[data-tan]'),ok=w.querySelector('[data-tok]');
  const voeg=n=>{n=String(n||'').trim().replace(/\s+/g,' ').slice(0,40);if(!teamId(n))return;
   if((t.teams||[]).some(y=>teamId(y)===teamId(n))){msg(n+' staat er al');return;}zetTeams(t,(t.teams||[]).concat(n));};
  if(sel)sel.onchange=()=>{if(sel.value==='__ander'){inp.hidden=false;ok.hidden=false;inp.focus();return;}if(sel.value)voeg(sel.value);};
  if(ok)ok.onclick=()=>voeg(inp.value);if(inp)inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();voeg(inp.value);}};
  w.querySelectorAll('[data-tx]').forEach(b=>b.onclick=()=>{const n=b.dataset.tx;zetTeams(t,(t.teams||[]).filter(y=>y!==n),n);});});
 // uitnodigingen
 const um=d.querySelector('[data-um]');if(um)um.onclick=async()=>{const tm=d.querySelector('[data-ut]').value,nm=d.querySelector('[data-un]').value.trim();if(!tm){d.querySelector('[data-ut]').focus();msg('Kies eerst het team');return;}
  um.disabled=true;try{uitNieuw=await uitMaak(tm,nm);UIT.unshift(uitNieuw);const sc=d.scrollTop;draw();d.scrollTop=sc;msg('Link gemaakt: stuur hem naar '+(nm||'de trainer'));}catch(e){um.disabled=false;msg(e.status===403?'Uitnodigingen staan nog niet aan (Firestore-regels).':'Maken lukte niet');}};
 d.querySelectorAll('[data-uw]').forEach(b=>b.onclick=()=>{const u=UIT.find(x=>x.code===b.dataset.uw);if(u)try{window.open('https://wa.me/?text='+encodeURIComponent(uitTekst(u)),'_blank','noopener');}catch(e){}});
 d.querySelectorAll('[data-uk]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(uitLink(b.dataset.uk,(UIT.find(x=>x.code===b.dataset.uk)||{}).team));msg('Link gekopieerd');}catch(e){msg('Kopiëren lukte niet');}});
 d.querySelectorAll('[data-ux]').forEach(b=>b.onclick=async()=>{const c=b.dataset.ux;if(b.dataset.z!=='1'){b.dataset.z='1';b.textContent='Zeker weten?';return;}
  try{await uitWeg(UIT.find(x=>x.code===c)||{code:c});UIT=UIT.filter(x=>x.code!==c);if(uitNieuw&&uitNieuw.code===c)uitNieuw=null;const sc=d.scrollTop;draw();d.scrollTop=sc;msg('Uitnodiging ingetrokken');}catch(e){msg('Intrekken lukte niet');}});
 d.querySelectorAll('[data-tg]').forEach(b=>b.onclick=async()=>{const t=TR.find(x=>x.id===b.dataset.tg);if(!t)return;const u=UIT.find(x=>x.code===t.code);b.disabled=true;
  const tm=u&&u.team&&!(t.teams||[]).some(y=>teamId(y)===teamId(u.team))?(t.teams||[]).concat(u.team):(t.teams||[]);
  if(tm.length)await zetTeams(t,tm);else{try{await setRol(t,true,wieT(t)+' is nu officiële trainer');t.officieel=true;msg((t.naam||t.email)+' is nu officiële trainer');}catch(e){msg('Opslaan lukte niet');}}
  if(t.officieel&&u){try{await uitWeg(u,1);UIT=UIT.filter(x=>x!==u);}catch(e){}}
  const sc=d.scrollTop;draw();d.scrollTop=sc;});
 d.querySelectorAll('[data-nnok]').forEach(b=>b.onclick=async()=>{const t=TR.find(x=>x.id===b.dataset.nnok);if(!t)return;const inp=b.parentNode.querySelector('[data-nn]'),nm=inp.value.trim().replace(/\s+/g,' ').slice(0,60);
  if(!nm){msg('Vul een naam in');return;}
  const oud=t.naam;t.naam=nm;
  try{let aant=0;await VVW.opslaan('[data-nnok="'+VVW.attr(t.id)+'"]',async()=>{await setRol(t,!!t.officieel,'Naam gewijzigd: '+(oud||t.email||'(geen naam)')+' heet nu '+nm,t.officieel||t.id===hfUid?t.teams:[],BH.has(t.id)?[wBeh(t)]:[]);
   if(BH.has(t.id))BH.get(t.id).naam=wieT(t);
   aant=await naamDoorzetten(t,nm);});
   msg('Naam gewijzigd naar '+nm+(aant?' (ook in '+aant+' ranglijst'+(aant===1?'':'en')+')':''));const sc=d.scrollTop;draw();d.scrollTop=sc;}
  catch(e){t.naam=oud;msg('Naam wijzigen lukte niet');}});
 d.querySelectorAll('[data-trw]').forEach(b=>b.onclick=async()=>{if(!(await sure(b)))return;const t=TR.find(x=>x.id===b.dataset.trw);if(!t)return;
  try{await trainerWeg(t);TR=TR.filter(x=>x!==t);msg('Verwijderd. Diegene wordt vanzelf uitgelogd zodra de app opent of binnen 5 minuten.');draw();}catch(e){msg('Verwijderen lukte niet');}});
 // van een aanmelding naar de kaart van die persoon bij Mensen (daar kies je ook welk team hij traint)
 d.querySelectorAll('[data-smt]').forEach(b=>b.onclick=()=>{const x=SPL.find(y=>y.id===b.dataset.smt);if(!x||!x.uid)return;
  if(!TR.some(t=>t.id===x.uid))TR.push({id:x.uid,naam:x.naam,email:'',tijd:x.tijd,bevestigd:true,officieel:false,teams:[],code:''});
  trOpen=x.uid;trZoek=x.naam||'';mRol='alle';mTeam='';filt='mensen';draw();
  const k=dlg.querySelector('[data-trid="'+(window.CSS&&CSS.escape?CSS.escape(x.uid):x.uid)+'"]');if(k){k.open=true;k.scrollIntoView({block:'center'});const sel=k.querySelector('[data-ta]');if(sel)sel.focus({preventScroll:true});}});
 // trOpen = groep|uid (deze kaart) of alleen een uid (vanaf een andere pagina): dan, of als de kaart uit die groep weg is, de eerste kaart van die persoon
 if(trOpen){const K=[...d.querySelectorAll('details.sgtr')],k=K.find(x=>x.dataset.trk===trOpen)||K.find(x=>x.dataset.trid===trOpen.split('|').pop());if(k){k.open=true;trOpen=k.dataset.trk;}}
 d.querySelectorAll('details.sgtr').forEach(k=>k.addEventListener('toggle',()=>{if(k.open){trOpen=k.dataset.trk;d.querySelectorAll('details.sgtr[open]').forEach(o=>{if(o!==k)o.open=false;});}else if(trOpen===k.dataset.trk)trOpen='';}));
 const trz=d.querySelector('[data-trz]');
 const trFilter=()=>{const q=trZoek.trim().toLowerCase();d.querySelectorAll('[data-trid]').forEach(k=>{k.hidden=!!q&&!(k.dataset.z||'').includes(q);});
  d.querySelectorAll('[data-trg]').forEach(g=>{g.hidden=!g.querySelector('[data-trid]:not([hidden])');});
  const leeg=d.querySelector('[data-trleeg]');if(leeg)leeg.hidden=!!trFout||!!d.querySelector('[data-trid]:not([hidden])');};
 if(trz){trz.oninput=()=>{trZoek=trz.value;trFilter();};trFilter();}
 d.querySelectorAll('[data-sa]').forEach(b=>b.onclick=async()=>{const id=b.closest('[data-sp]').dataset.sp,a=b.dataset.sa,x=SPL.find(y=>y.id===id);if(!x)return;
  if(a==='weg'&&!(await sure(b)))return;b.disabled=true;
  try{if(a==='weg'){await spelerWeg(x);SPL=SPL.filter(y=>y!==x);}else{await spelerZet(x,a);x.status=a;x.door='Beheerder';}
   const sc=d.scrollTop;draw();d.scrollTop=sc;msg(a==='ok'?(x.naam||'Speler')+' ziet nu wat de trainers van '+(x.teamnaam||x.team)+' delen':a==='nee'?'Aanmelding geweigerd':'Verwijderd');}
  catch(e){b.disabled=false;if(e.status===401)login('Log opnieuw in.');else msg(e.status===403?'Dat mag niet (Firestore-regels).':'Opslaan lukte niet');}});
 d.querySelectorAll('[data-ca]').forEach(b=>b.onclick=async()=>{const id=b.closest('[data-cl]').dataset.cl,a=b.dataset.ca,c=CL.find(x=>x.id===id);if(!c)return;
  if(a==='weg'&&!(await sure(b)))return;b.disabled=true;
  try{if(a==='weg'){await clubWeg(c);CL=CL.filter(x=>x!==c);}else{await clubZet(c,a);c.status=a;}
   const sc=d.scrollTop;draw();d.scrollTop=sc;msg(a==='goedgekeurd'?'Alle trainers zien deze oefening nu bij Kies zelf':a==='weg'?'Verwijderd':a==='nieuw'?'Niet meer zichtbaar voor de club':'Afgewezen');}
  catch(e){b.disabled=false;if(e.status===401||e.status===403)login('Log opnieuw in.');else msg('Opslaan lukte niet');}});
 d.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{
  const card=b.closest('.sgi'),id=card.dataset.id,a=b.dataset.a,it=items.find(x=>x.id===id),box=card.querySelector('.sgo2');
  if(a==='prev'){preview(it);return;}
  if(a==='opm'){box.hidden=false;box.querySelector('textarea').focus();return;}
  if(a==='opmx'){box.hidden=true;return;}
  if(a==='weg'&&!(await sure(b)))return;
  let o=null;
  if(a==='opmsend'){const t=box.querySelector('textarea').value.trim();if(!t){box.querySelector('textarea').focus();return;}o={status:'aanpassen',opmerking:t};}
  b.disabled=true;
  const om='Suggestie "'+String(it.oefening||'Algemeen').slice(0,80)+'": ';
  try{if(a==='weg'){await remove(id,om+'verwijderd');items=items.filter(x=>x.id!==id);}
   else if(o){await setFields(id,o,om+'aanpassing doorgegeven');Object.assign(it,o);}
   else{await setStatus(id,a,om+ST[a].toLowerCase());it.status=a;}
   const sc=d.scrollTop;draw();d.scrollTop=sc;
   msg(a==='weg'?'Verwijderd':o?'Aanpassing doorgegeven aan Claude':a==='live'?'Wordt binnen een uur verwerkt':a==='goedgekeurd'?'Claude werkt het uit tot een voorstel':'Op '+ST[a].toLowerCase()+' gezet');}
  catch(e){b.disabled=false;if(e.status===401||e.status===403){login('Log opnieuw in.');}else msg('Opslaan lukte niet');}
 });
}
// proefversie: de app uit het voorstel wordt hier in een venster getoond (zonder een andere site te openen)
let pdlg=null;
const RAW='https://raw.githubusercontent.com/'+REPO+'/';
async function bouwProef(sha,oid){
 const get=f=>fetch(RAW+sha+'/'+f).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.text();});
 let h=await get('index.html');
 const skip=/^(https?:)?\/\//,files=new Set();
 h.replace(/<script\s+src="([^"]+)"[^>]*><\/script>/g,(m,f)=>{if(!skip.test(f))files.add(f);return m;});
 h.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"[^>]*>/g,(m,f)=>{if(!skip.test(f))files.add(f);return m;});
 // bestanden die de app op de achtergrond laadt (<script data-later="...">); suggestie.js blijft weg
 const later=(/<script\s+data-later="([^"]+)"/.exec(h)||[])[1];const lat=later?later.split(/\s+/).filter(Boolean):[];
 lat.forEach(f=>{if(f!=='suggestie.js'&&!skip.test(f))files.add(f);});
 const txt={};await Promise.all([...files].map(async f=>{txt[f]=await get(f);}));
 if(lat.length){const T={};lat.forEach(f=>{T[f]=f==='suggestie.js'||skip.test(f)?'':txt[f];});
  h=h.replace(/<script\s+data-later=/,()=>'<script>window.LAAD_TXT='+JSON.stringify(T).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+';<\/script><script data-later=');}
 h=h.replace(/<script\s+src="([^"]+)"[^>]*><\/script>/g,(m,f)=>skip.test(f)||f==='suggestie.js'?'':'<script>'+txt[f].replace(/<\/script/gi,'<\\/script')+'<\/script>');
 h=h.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"[^>]*>/g,(m,f)=>skip.test(f)?m:'<style>'+txt[f]+'</style>');
 // bij een Jeugd & Senioren-oefening direct de goede oefening tonen
 if(oid){const spring=function(id){try{setView('sen');id=(window.SENWEG||{})[id]||id;var d=SEN.find(function(x){return x.id===id;});if(!d)return;
   senPick(['wu','insp','tech','spel','zes','eind'].indexOf(d.blok),-1);senTake(id);
   setTimeout(function(){var e=document.querySelector('.dr[data-oid="'+id+'"]');if(!e)return;
    var x=e.querySelector('.owexp');if(x&&e.classList.contains('closed'))x.click();
    // de kaart blijft op zijn plek (verplaatsen stopt de animatie); al het andere wordt verborgen
    for(var n=e;n&&n!==document.body;n=n.parentNode){Array.prototype.forEach.call(n.parentNode.children,function(c){if(c!==n&&c.tagName!=='SCRIPT'&&c.tagName!=='STYLE')c.style.display='none';});if(n!==e){n.style.display='block';n.style.maxWidth='900px';n.style.margin='0 auto';n.style.width='100%';}}
    var hd=document.querySelector('header');if(hd)hd.style.display='none';
    Array.prototype.forEach.call(e.querySelectorAll('.tools'),function(t){t.style.display='none';});},300);}catch(e){}};
  // (1.56) Jeugd & Senioren laadt in nieuwere versies pas als het nodig is (VVW.laad); in de proefversie staat alles al klaar
  const wacht=function(f,id){if(window.VVW&&VVW.laad)VVW.laad('sen').then(function(){f(id);},function(){});else f(id);};
  h=h.replace('</body>',()=>'<script>window.addEventListener("load",function(){('+wacht.toString()+')('+spring.toString()+','+JSON.stringify(oid)+');});<\/script></body>');}
 return h;
}
async function preview(it){
 const p=PR[it.id];if(!p)return;
 if(!pdlg){pdlg=document.createElement('dialog');pdlg.className='sgd sgp noprint';document.body.appendChild(pdlg);}
 const oid=(/<!--\s*oefening:\s*([\w-]+)\s*-->/.exec(p.body||'')||[])[1]||(/Jeugd/.test(it.oefening)&&/\[([\w-]{1,8})\]/.exec(it.oefening)||[])[1]||'';
 pdlg.innerHTML='<div class="sgb"><h2>Voorstel bekijken <button type="button" data-px>Sluiten</button></h2><p class="sgsub">Proefversie laden...</p></div>';
 if(!pdlg.open)pdlg.showModal();
 pdlg.querySelector('[data-px]').onclick=()=>pdlg.close();
 try{
  const html=await bouwProef(p.sha,oid);
  pdlg.innerHTML='<div class="sgb sgph"><h2>Voorstel (proefversie, nog niet live) <button type="button" data-px>Sluiten</button></h2>'
   +'<p class="sgsub">'+esc(p.tekst||'')+'</p></div><iframe class="sgpf" title="Proefversie van het voorstel"></iframe>';
  const f=pdlg.querySelector('iframe');f.setAttribute('sandbox','allow-scripts');f.srcdoc=html;
  pdlg.querySelector('[data-px]').onclick=()=>pdlg.close();
 }catch(e){pdlg.querySelector('.sgsub').textContent='De proefversie laden lukte niet ('+e.message+'). Probeer het later opnieuw.';}
}
// verwijderen pas na een tweede tik (geen browservenster)
function sure(b){return new Promise(res=>{if(b.dataset.sure){res(true);return;}b.dataset.sure='1';b.textContent='Zeker weten?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Verwijderen';}res(false);},3000);});}

// ---------- knoppen in de app ----------
const open=(t,vul)=>ON?form(t,vul):window.open(FORM.replace('OEFENING',encodeURIComponent(t)),'_blank','noopener');
window.vvwSuggestie=open;window.vvwSugVenster={show,close}; // ideeknop.js en meedenk.js
// welke oefening: naam uit de kop, deel uit het tabblad
function label(dr){
 const h=dr.querySelector('h3');
 const deel=dr.closest('#v_sen')?'Jeugd & Senioren':'Mini’s';
 return deel+': '+(h?h.textContent.trim():'onbekend')+(dr.dataset.oid&&dr.dataset.oid.length<=8?' ['+dr.dataset.oid+']':'');
}
function add(root){
 root.querySelectorAll('.dr .tools').forEach(tl=>{
  if(tl.querySelector('.sug'))return;
  const b=document.createElement('button');b.className='sug';b.type='button';b.textContent='Suggestie';
  b.title='Suggestie voor deze oefening: stuur een verbetering of idee';
  b.onclick=()=>open(label(tl.closest('.dr')));
  tl.appendChild(b);
 });
}
// algemene knop in de kop, voor een nieuwe oefening of ander idee
const hd=document.querySelector('header');
if(hd){const g=document.createElement('button');g.className='sugg noprint';g.type='button';g.textContent='Idee of suggestie';
 g.title='Stuur een idee voor de app of een nieuwe oefening';g.onclick=()=>open('Algemeen');hd.appendChild(g);}
// de app tekent oefeningen telkens opnieuw: knoppen toevoegen zodra er iets verandert
add(document);
new MutationObserver(ms=>{if(!VVW.alleenAnim(ms))add(document);}).observe(document.body,{childList:true,subtree:true});
// icoon in de kop voor de beheerder: toont hoeveel acties klaarstaan (nieuw, of voorstel dat op jou wacht); alleen zichtbaar als je als beheerder bent ingelogd
let bb=null;
async function badge(){
 try{let ok=false;try{ok=localStorage.getItem('sgAdmin')==='1';}catch(e){}
  if(!ok||!ON)return;
  if(!(await AUTH.token())){if(bb)bb.style.display='none';return;}
  if(!bb){const h=document.querySelector('header');if(!h)return;
   bb=document.createElement('button');bb.type='button';bb.className='sugg noprint';bb.style.display='none';bb.title='Beheer: acties die op jou wachten';bb.onclick=()=>admin();h.appendChild(bb);}
  const its=await openList();let P={};
  try{const L=await fetch('https://api.github.com/repos/'+REPO+'/pulls?state=open&per_page=60').then(r=>r.ok?r.json():[]);
   L.forEach(p=>{const m=/<!--\s*suggestie:\s*([\w-]+)\s*-->/.exec(p.body||'');if(m)P[m[1]]=p.body||'';});}catch(e){}
  const nw=[],vs=[];for(const i of its){if(i.status==='nieuw')nw.push(i);
   else if(i.status==='goedgekeurd'&&P[i.id]!=null)vs.push(i);
   else if(i.status==='aanpassen'&&P[i.id]!=null&&i.opmerking&&P[i.id].includes(i.opmerking.slice(0,60)))vs.push(i);}
  // wat er nog meer op de beheerder wacht (voor Home, 1.60): trainer-verzoeken, aanmeldingen, club-oefeningen
  const ac=[],mv=(n,e,m)=>n+' '+(n===1?e:m);
  const res=LS.get('sgReserve')==='1'; // suggesties zijn voor de beheerder zelf
  if(vs.length&&!res)ac.push({t:mv(vs.length,'voorstel klaar','voorstellen klaar')+' om te bekijken',s:'Live zetten of Aanpassing doorgeven',n:vs.length,ga:'sugg',sf:'bezig'});
  if(nw.length&&!res)ac.push({t:mv(nw.length,'nieuwe suggestie','nieuwe suggesties'),s:'wacht op Goedkeuren of Afwijzen',n:nw.length,ga:'sugg',sf:'nieuw'});
  try{if(!ikUid){const {auth}=await fb();ikUid=(auth.currentUser&&auth.currentUser.uid)||'';}}catch(e){}
  if(res&&!hfUid)try{await behLaad();}catch(e){}
  try{const tr=(await trainers()).filter(t=>t.id!==(hfUid||ikUid)&&(t.verzoek||[]).length);
   if(tr.length)ac.push({t:mv(tr.length,'trainer-verzoek','trainer-verzoeken'),s:tr.slice(0,3).map(t=>t.naam||t.email||'?').join(', '),n:tr.length,ga:'overzicht'});}catch(e){}
  try{const sp=(await spelerLijst()).filter(x=>x.status==='nieuw');
   if(sp.length)ac.push({t:mv(sp.length,'aanmelding wacht','aanmeldingen wachten')+' op akkoord',s:[...new Set(sp.map(spTeam))].slice(0,3).join(', '),n:sp.length,ga:'spelers'});}catch(e){}
  try{const cl=(await clubLijst()).filter(c=>c.status==='nieuw');
   if(cl.length)ac.push({t:mv(cl.length,'oefening gedeeld','oefeningen gedeeld')+' met de club',s:'wacht op goedkeuren',n:cl.length,ga:'club'});}catch(e){}
  try{const gz=+LS.get('vvw.foutGezien')||0,nf=(ftMag()?await foutLijst(10):[]).filter(f=>f.eerst>gz).length;
   if(nf)ac.push({t:mv(nf,'nieuwe fout','nieuwe fouten')+' in de app',s:'automatisch gemeld',n:nf,ga:'fouten'});}catch(e){}
  const n=ac.reduce((a,x)=>a+x.n,0);
  (window.vvwActies=window.vvwActies||{}).beheer=ac;
  bb.textContent='\u{1F514} '+n;bb.style.display='';bb.style.background=n>0?'#ffd100':'';
  // (1.54) aantal open punten ook voor de pagina Meer (meer.js: Clubbeheer met 'N open')
  window.vvwBeheerOpen=n;try{window.dispatchEvent(new CustomEvent('vvwbeheeropen',{detail:n}));window.dispatchEvent(new Event('vvwacties'));}catch(e){}
 }catch(e){if(e&&(e.status===401||e.status===403)&&bb)bb.style.display='none';}
}
window.vvwBeheerBadge=badge; // account.js: zodra blijkt dat je beheerder bent
badge();setInterval(()=>{if(!document.hidden)badge();},300000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(window.__sgBadgeT||0)>300000){window.__sgBadgeT=Date.now();badge();}});
// de lijst ververst zichzelf elke 5 minuten zolang het beheervenster openstaat (niet tijdens het typen of de proefversie)
setInterval(()=>{try{if(!document.hidden&&dlg&&dlg.open&&dlg.querySelector('[data-rt]')&&!dlg.querySelector('.sgo2:not([hidden])')&&!(pdlg&&pdlg.open)&&!(window.vvwSeizoen&&vvwSeizoen.bezig()))admin('auto');}catch(e){}},300000);
// online bewaren voor de beheerder (tabblad Aanval, aanval.js): één eigen document per Google-account.
// Wie mag lezen en schrijven staat in tools/firestore.rules (alleen de beheerder, alleen zijn eigen document).
if(ON)window.vvwFire={
 tok:()=>AUTH.token(), // inlogbewijs voor de live database (live.js)
 login:()=>AUTH.login(),logout:()=>AUTH.logout(),mail:(a,w,n,naam)=>AUTH.mail(a,w,n,naam),zetNaam:n=>AUTH.naam(n),reset:a=>AUTH.reset(a),bevestig:()=>AUTH.bevestig(),mailVan:()=>LS.get('vvw.mailvan')||FBVAN,
 // mail door de Worker laten versturen als deze gebruiker (mail.js, rooster.js)
 mailhulp:async(pad,o,ms)=>{const t=await AUTH.token();if(!t)throw Object.assign(new Error('niet ingelogd'),{status:401});return mailhulp(pad,Object.assign({idToken:t},o),ms);},ververs:()=>AUTH.ververs(),
 // hangt de inlogcontrole (tijd:true), dan de fout doorgeven: niet stilletjes uitloggen
 async user(){try{const {auth}=await fb();const u=auth.currentUser;return u?{uid:u.uid,email:u.email||'',naam:u.displayName||'',bevestigd:!!u.emailVerified}:null;}catch(e){if(e&&e.tijd)throw e;return null;}},
 async lees(col,id){try{return await authed(DB+'/'+col+'/'+encodeURIComponent(id)+KEY);}catch(e){if(e.status===404)return null;throw e;}},
 // mask: alleen deze velden wijzigen (de rest van het document blijft staan), bijv. bij de gedeelde teamgegevens (team.js)
 schrijf:(col,id,fields,mask)=>authed(DB+'/'+col+'/'+encodeURIComponent(id)+KEY+(mask||[]).map(k=>'&updateMask.fieldPaths='+k).join(''),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields})}),
 wis:(col,id)=>authed(DB+'/'+col+'/'+encodeURIComponent(id)+KEY,{method:'DELETE'}),
 // meerdere wijzigingen in één schrijfactie (alles of niets), bijv. uitnodiging inwisselen (account.js): w = [{update:{name,fields}} | {delete:name}]
 pad:(col,id)=>'projects/'+FB.projectId+'/databases/(default)/documents/'+col+'/'+id,
 commit:async w=>{const j=await authed(DB+':commit'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:w})});seinBij(w);return j;},
 lijst:(col,n,orde)=>authed(DB+'/'+col+KEY+'&pageSize='+(n||300)+(orde?'&orderBy='+encodeURIComponent(orde):'')),
 // documenten waarvan veld = waarde (bijv. aanmeldingen van spelers voor één team, spelers.js)
 // documenten waarvan alle velden gelijk zijn aan de waarden ({team:'ds3',status:'ok'}), bijv. teamgenoten (spelers.js)
 vraagEn:async(col,o,n)=>{const j=await authed(DB+':runQuery'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:col}],
  where:{compositeFilter:{op:'AND',filters:Object.keys(o).map(k=>({fieldFilter:{field:{fieldPath:k},op:'EQUAL',value:{stringValue:String(o[k])}}}))}},limit:n||200}})});
  return (Array.isArray(j)?j:[]).filter(r=>r&&r.document).map(r=>r.document);},
 vraag:async(col,veld,waarde,n)=>{const j=await authed(DB+':runQuery'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:col}],
  where:{fieldFilter:{field:{fieldPath:veld},op:'EQUAL',value:{stringValue:String(waarde)}}},limit:n||200}})});
  return (Array.isArray(j)?j:[]).filter(r=>r&&r.document).map(r=>r.document);}
};
// clubbibliotheek (eigen.js): een trainer deelt een eigen oefening met de club (status nieuw); de beheerder keurt goed
// in het tabblad Club. Goedgekeurde oefeningen zijn zonder inloggen te lezen. Regels: tools/firestore.rules (cluboefeningen).
if(ON)window.vvwClub={
 async deel(o){
  if(!window.vvwAnoniem)throw new Error('anoniem.js ontbreekt');
  await window.vvwAnoniem.stuur('club',[{pad:'cluboefeningen/'+o.id,fields:{
   naam:str(o.naam),soort:str(o.soort),data:str(o.data),door:str(o.door),status:str('nieuw'),tijd:{timestampValue:new Date().toISOString()}}}]);
  seinAnoniem('cluboefeningen');
  try{fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({access_key:MAILKEY,subject:'Oefening gedeeld met de club: '+String(o.naam).slice(0,80),from_name:'VolleybalApp',
    message:'Oefening: '+o.naam+'\nVoor: '+(o.soort==='mini'?"Mini's":'Jeugd & Senioren')+'\nGedeeld door: '+o.door+'\n\nBekijken en goedkeuren: '+location.origin+location.pathname+'#beheer (tabblad Club)'})}).catch(()=>{});}catch(e){}
 },
 async goedgekeurd(){
  const j=await api(DB+':runQuery'+KEY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'cluboefeningen'}],
   where:{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:{stringValue:'goedgekeurd'}}},limit:300}})});
  return (Array.isArray(j)?j:[]).filter(r=>r.document).map(r=>{const f=r.document.fields||{};return {id:r.document.name.split('/').pop(),naam:val(f.naam),soort:val(f.soort),data:val(f.data),door:val(f.door)};});
 }
};
// beheer direct openen met #beheer achter de link
const hash=()=>{if(ON&&location.hash==='#beheer')admin();};
// de app stond al open (tik op een melding): #beheer meteen uit het adres halen. Anders gaat terug.js bij Sluiten een stap terug
// naar #beheer en opent het venster opnieuw. Bij het opstarten doet terug.js dit zelf.
window.addEventListener('hashchange',()=>{if(!ON||location.hash!=='#beheer')return;history.replaceState(history.state,'',location.pathname+location.search);admin();});hash();
// knop Beheer in het menu (nl.js): direct openen, zonder #beheer in het adres. Met location.hash kwam er een extra stap in de
// geschiedenis; terug.js gaat bij Sluiten een stap terug, kwam dan weer op #beheer uit en opende het venster opnieuw.
window.vvwBeheer=(ga,sfk)=>{if(!ON)return;if(ga){filt=ga;if(sfk)sf=sfk;}admin();};
})();
