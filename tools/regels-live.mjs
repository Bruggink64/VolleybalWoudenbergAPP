// Zet tools/firestore.rules live in Firebase, zonder pc en zonder bewaarde sleutel (.github/workflows/regels-live.yml).
// GitHub bewijst met een kortlevend token dat deze workflow op main draait; Google geeft daarop een toegang van tien minuten die alleen
// regels mag lezen en publiceren. BEHEERDER_EMAIL en PUSH_UID staan niet in de repo: ze komen uit de regels die nu live staan.
// Veiligheid: NIEUW = de SHA-256 van het bestand waar de beheerder akkoord op gaf, OUD = die van de regels die nu live horen te staan.
// Klopt een van de twee niet, dan verandert er niets. Zonder PROEF=0 wordt alleen gekeken. De logs zijn openbaar: nooit regeltekst tonen.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const API='https://firebaserules.googleapis.com/v1/',RE_MAIL=/token\.email == '([^']+)'/,RE_UID=/request\.auth\.uid == '([^']+)'/;
export const sha=t=>createHash('sha256').update(t).digest('hex');
const ruil=(t,a,b)=>t.split(a).join(b);

async function vraag(url,opt,wat){
 const r=await fetch(url,opt);let j={};try{j=await r.json();}catch(e){}
 if(!r.ok)throw new Error(wat+' lukte niet ('+r.status+(j.error&&j.error.status?' '+j.error.status:'')+')');
 return j;
}
const post=(b,h)=>({method:'POST',headers:{'Content-Type':'application/json',...h},body:JSON.stringify(b)});

// GitHub-token -> Google-token -> tijdelijke toegang van het account regels-publiceren
export async function toegang(env){
 const wie='//iam.googleapis.com/'+env.PROVIDER;
 const gh=await vraag(env.ACTIONS_ID_TOKEN_REQUEST_URL+'&audience='+encodeURIComponent('https:'+wie),{headers:{Authorization:'Bearer '+env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}},'Aanmelden bij GitHub');
 const sts=await vraag('https://sts.googleapis.com/v1/token',post({audience:wie,grantType:'urn:ietf:params:oauth:grant-type:token-exchange',requestedTokenType:'urn:ietf:params:oauth:token-type:access_token',
  scope:'https://www.googleapis.com/auth/cloud-platform',subjectTokenType:'urn:ietf:params:oauth:token-type:jwt',subjectToken:gh.value}),'Aanmelden bij Google');
 const a=await vraag('https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/'+env.ACCOUNT+':generateAccessToken',post({scope:['https://www.googleapis.com/auth/firebase'],lifetime:'600s'},{Authorization:'Bearer '+sts.access_token}),'Toegang krijgen');
 return a.accessToken;
}

export async function publiceer({token,project,bestand,oud,nieuw,proef,log=console.log}){
 if(sha(bestand)!==nieuw)throw new Error('tools/firestore.rules is niet de versie waar akkoord op is gegeven. Er is niets veranderd.');
 const H={Authorization:'Bearer '+token},rel='projects/'+project+'/releases/cloud.firestore';
 const live=async()=>{
  const r=await vraag(API+rel,{headers:H},'De huidige regels opvragen'),s=await vraag(API+r.rulesetName,{headers:H},'De huidige regels lezen'),f=(s.source&&s.source.files)||[];
  if(f.length!==1)throw new Error('Onverwacht aantal regelbestanden: '+f.length);
  return {naam:r.rulesetName,file:f[0].name,tekst:f[0].content};};
 const nu=await live(),mail=(RE_MAIL.exec(nu.tekst)||[])[1],uid=(RE_UID.exec(nu.tekst)||[])[1];
 if(!mail||!uid||mail==='BEHEERDER_EMAIL'||uid==='PUSH_UID')throw new Error('De beheerder of de meldingen-taak staat niet in de huidige regels. Er is niets veranderd.');
 if(process.env.GITHUB_ACTIONS)log('::add-mask::'+mail+'\n::add-mask::'+uid);
 const kaal=t=>ruil(ruil(t,mail,'BEHEERDER_EMAIL'),uid,'PUSH_UID'),h=sha(kaal(nu.tekst));
 // OUD en NIEUW gelijk = dezelfde regels nog eens publiceren: verandert niets, maar bewijst dat de hele weg werkt
 if(h===nieuw&&oud!==nieuw){log('Deze regels staan al live.');return 'al';}
 if(h!==oud)throw new Error('In Firebase staan andere regels dan verwacht ('+h.slice(0,12)+'). Er is niets veranderd.');
 const files=[{name:nu.file||'firestore.rules',content:ruil(ruil(bestand,'BEHEERDER_EMAIL',mail),'PUSH_UID',uid)}];
 const t=await vraag(API+'projects/'+project+':test',post({source:{files}},H),'De regels laten nakijken'),fout=(t.issues||[]).filter(x=>x.severity==='ERROR');
 if(fout.length)throw new Error('Firebase keurt de regels af op regel '+fout.map(x=>x.sourcePosition&&x.sourcePosition.line).join(', ')+'. Er is niets veranderd.');
 if(proef){log('Proef: alles klopt, er is niets veranderd.');return 'proef';}
 const zet=naam=>vraag(API+rel,{...post({release:{name:rel,rulesetName:naam}},H),method:'PATCH'},'Publiceren');
 const s=await vraag(API+'projects/'+project+'/rulesets',post({source:{files}},H),'De regels klaarzetten');
 await zet(s.name);
 let na='';try{na=sha(kaal((await live()).tekst));}catch(e){log(e.message);}
 if(na!==nieuw){await zet(nu.naam);throw new Error('Na het publiceren stond er iets anders dan bedoeld. De vorige regels zijn teruggezet.');}
 log('De nieuwe regels staan live en zijn nagekeken.');return 'live';
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const e=process.env;
 try{
  if(!e.PROVIDER)throw new Error('De toegang bij Google is nog niet ingesteld (tools/regels-toegang.sh)');
  for(const k of ['OUD','NIEUW'])if(!/^[0-9a-f]{64}$/.test(e[k]||''))throw new Error(k+' is geen SHA-256');
  await publiceer({token:await toegang(e),project:e.PROJECT,bestand:readFileSync(new URL('./firestore.rules',import.meta.url),'utf8'),oud:e.OUD,nieuw:e.NIEUW,proef:e.PROEF!=='0'});
 }catch(x){console.error('FOUT: '+x.message);process.exitCode=1;}
}
