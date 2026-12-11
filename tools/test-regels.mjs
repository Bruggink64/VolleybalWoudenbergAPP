// Test van tools/firestore.rules in de Firebase-emulator. Draait automatisch bij elke pull request (.github/workflows/controle.yml, job regels).
// Lokaal: npx firebase emulators:exec --config tools/firebase-test.json --only firestore,auth --project vv-woudenberg-trainersapp "node tools/test-regels.mjs"
// (met tools/test.rules = tools/firestore.rules waarin BEHEERDER_EMAIL vervangen is door admin@test.nl)
const P='vv-woudenberg-trainersapp',ROOT=`projects/${P}/databases/(default)/documents`;
const FS='http://127.0.0.1:8080/v1/',AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/';
const ADM='accounts:signUp',TR='accounts:signUp';const sign=async(body,ep='accounts:signUp')=>{const r=await fetch(AU+ep+'?key=x',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return r.json();};
const iv=n=>({integerValue:String(n)}),now=()=>({timestampValue:new Date().toISOString()}),str=v=>({stringValue:v});
async function commit(tok,uid,k,docs,extraLimiet){
 const w=[];if(k)w.push({update:{name:ROOT+'/limiet/'+uid,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:k,setToServerValue:'REQUEST_TIME'}]});
 docs.forEach(d=>w.push({update:{name:ROOT+'/'+d.pad,fields:d.fields},currentDocument:{exists:false}}));
 const r=await fetch(FS+ROOT+':commit',{method:'POST',headers:{'Content-Type':'application/json',...(tok?{Authorization:'Bearer '+tok}:{})},body:JSON.stringify({writes:w})});
 return r.status;}
const sug=()=>({pad:'suggesties/s'+Math.random().toString(36).slice(2,12),fields:{oefening:str('x'),soort:str('Anders'),tekst:str('hoi'),naam:str(''),status:str('nieuw'),tijd:now()}});
const live=(a)=>({pad:'liveverloop/_competitie_wedstrijden_x_1_0_'+a+'_0',fields:{w:str('/competitie/wedstrijden/x/1'),s:iv(0),a:iv(a),b:iv(0),t:now()}});
const club=()=>({pad:'cluboefeningen/c'+Math.random().toString(36).slice(2,7).padEnd(5,'a'),fields:{naam:str('x'),soort:str('sen'),data:str('d'),door:str('Jan'),status:str('nieuw'),tijd:now()}});
let fouten=0;process.on('exit',()=>{console.log(fouten?fouten+' regel-test(s) fout':'Alle regel-tests goed');if(fouten)process.exitCode=1;});
const t=(n,got,exp)=>{if(got!==exp)fouten++;console.log((got===exp?'OK  ':'FOUT')+' '+n+' -> '+got+' (verwacht '+exp+')');};
const ad=await sign({email:'x'+Date.now()+'@t.nl',password:'xxxxxx',returnSecureToken:true});
const a=await sign({returnSecureToken:true});
t('suggestie zonder login (oude manier, direct POST)',(await fetch(FS+ROOT+'/suggesties',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:sug().fields})})).status,403);
t('suggestie anoniem zonder limiet-stempel',await commit(a.idToken,a.localId,null,[sug()]),403);
t('suggestie anoniem met stempel',await commit(a.idToken,a.localId,'s',[sug()]),200);
t('tweede suggestie binnen 60 s',await commit(a.idToken,a.localId,'s',[sug()]),403);
t('club-oefening (ander veld) direct erna',await commit(a.idToken,a.localId,'c',[club()]),200);
t('live stand',await commit(a.idToken,a.localId,'l',[live(1)]),200);
t('live stand binnen 2 s',await commit(a.idToken,a.localId,'l',[live(2)]),403);
await new Promise(r=>setTimeout(r,2300));
t('live stand na 2,3 s',await commit(a.idToken,a.localId,'l',[live(2)]),200);
await new Promise(r=>setTimeout(r,2300));
t('dubbele live stand (bestaat al)',await commit(a.idToken,a.localId,'l',[live(2)]),409);
t('limiet van een ander account schrijven',await (async()=>{const b=await sign({returnSecureToken:true});return commit(b.idToken,a.localId,'s',[]);})(),403);
t('limiet lezen',(await fetch(FS+ROOT+'/limiet/'+a.localId,{headers:{Authorization:'Bearer '+a.idToken}})).status,403);
// e-mail niet bevestigd: officieel via rollen -> leerlijn lezen geweigerd
const adm=await sign({email:'admin@test.nl',password:'geheim123',returnSecureToken:true},ADM);
await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:adm.localId,emailVerified:true})});
const adm2=await sign({email:'admin@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
const tr=await sign({email:'trainer@test.nl',password:'geheim123',returnSecureToken:true},TR);
const rol=await fetch(FS+ROOT+'/rollen/'+tr.localId,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+adm2.idToken},body:JSON.stringify({fields:{officieel:{booleanValue:true},naam:str('T'),teams:{arrayValue:{values:[str('ds3')]}},tijd:now()}})});
t('beheerder zet rol',rol.status,200);
await fetch(FS+ROOT+'/leerlijn/inhoud',{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+adm2.idToken},body:JSON.stringify({fields:{n:str('{}'),tijd:now()}})});
t('onbevestigde trainer leest leerlijn',(await fetch(FS+ROOT+'/leerlijn/inhoud',{headers:{Authorization:'Bearer '+tr.idToken}})).status,403);
t('onbevestigde trainer leest teamdata',(await fetch(FS+ROOT+'/teamdata/ds3',{headers:{Authorization:'Bearer '+tr.idToken}})).status,403);
t('aanmelding met bevestigd=true terwijl niet bevestigd',(await fetch(FS+ROOT+'/aanmeldingen/'+tr.localId,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tr.idToken},body:JSON.stringify({fields:{naam:str('T'),email:str('trainer@test.nl'),bevestigd:{booleanValue:true},tijd:now()}})})).status,403);
t('aanmelding met bevestigd=false',(await fetch(FS+ROOT+'/aanmeldingen/'+tr.localId,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tr.idToken},body:JSON.stringify({fields:{naam:str('T'),email:str('trainer@test.nl'),bevestigd:{booleanValue:false},tijd:now()}})})).status,200);
await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:tr.localId,emailVerified:true})});
const tr2=await sign({email:'trainer@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
t('bevestigde trainer leest leerlijn',(await fetch(FS+ROOT+'/leerlijn/inhoud',{headers:{Authorization:'Bearer '+tr2.idToken}})).status,200);
t('bevestigde trainer schrijft teamdata ds3',(await fetch(FS+ROOT+'/teamdata/ds3',{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tr2.idToken},body:JSON.stringify({fields:{naam:str('DS 3'),tijd:now()}})})).status,200);
// spelers (spelers.js): aanmelden bij een team, akkoord van de trainer, gedeelde info lezen
const H=tok=>({'Content-Type':'application/json',Authorization:'Bearer '+tok});
const sp=await sign({email:'speler@test.nl',password:'geheim123',returnSecureToken:true});
const aanm=(tok,uid,team,extra)=>fetch(FS+ROOT+'/teamspeler/'+team+'_'+uid+'?currentDocument.exists=false',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),teamnaam:str('DS 3'),naam:str('Sanne'),uid:str(uid),status:str('nieuw'),tijd:now()},extra||{})})});
t('onbevestigde speler meldt zich aan',(await aanm(sp.idToken,sp.localId,'ds3')).status,403);
await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:sp.localId,emailVerified:true})});
const sp2=await sign({email:'speler@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
t('speler meldt zich aan met status ok',(await aanm(sp2.idToken,sp2.localId,'ds3',{status:str('ok')})).status,403);
t('speler meldt zich aan',(await aanm(sp2.idToken,sp2.localId,'ds3')).status,200);
t('speler zet eigen status op ok',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId+'?updateMask.fieldPaths=status',{method:'PATCH',headers:H(sp2.idToken),body:JSON.stringify({fields:{status:str('ok')}})})).status,403);
t('speler leest eigen aanmelding',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId,{headers:H(sp2.idToken)})).status,200);
await fetch(FS+ROOT+'/spelersinfo/ds3',{method:'PATCH',headers:H(tr2.idToken),body:JSON.stringify({fields:{naam:str('DS 3'),bericht:str('Zaterdag 15:45 verzamelen'),opst:str(''),door:str('T'),tijd:now()}})}).then(r=>t('trainer deelt info met spelers',r.status,200));
t('speler zonder akkoord leest spelersinfo',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(sp2.idToken)})).status,403);
const q=await fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tr2.idToken),body:JSON.stringify({structuredQuery:{from:[{collectionId:'teamspeler'}],where:{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str('ds3')}},limit:50}})});
const qj=await q.json();t('trainer ziet aanmeldingen van zijn team',q.status===200&&Array.isArray(qj)&&qj.filter(r=>r.document).length===1?200:q.status,200);
const q2=await fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tr2.idToken),body:JSON.stringify({structuredQuery:{from:[{collectionId:'teamspeler'}],where:{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str('hs1')}},limit:50}})});
t('trainer vraagt aanmeldingen van ander team',q2.status,403);
t('speler leest teamdata',(await fetch(FS+ROOT+'/teamdata/ds3',{headers:H(sp2.idToken)})).status,403);
t('trainer geeft akkoord',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId+'?updateMask.fieldPaths=status&updateMask.fieldPaths=door&updateMask.fieldPaths=tijd',{method:'PATCH',headers:H(tr2.idToken),body:JSON.stringify({fields:{status:str('ok'),door:str('T'),tijd:now()}})})).status,200);
t('trainer wijzigt naam van speler',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId+'?updateMask.fieldPaths=naam',{method:'PATCH',headers:H(tr2.idToken),body:JSON.stringify({fields:{naam:str('X')}})})).status,403);
t('speler met akkoord leest spelersinfo',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(sp2.idToken)})).status,200);
t('speler met akkoord leest teamdata',(await fetch(FS+ROOT+'/teamdata/ds3',{headers:H(sp2.idToken)})).status,403);
t('speler met akkoord schrijft spelersinfo',(await fetch(FS+ROOT+'/spelersinfo/ds3',{method:'PATCH',headers:H(sp2.idToken),body:JSON.stringify({fields:{naam:str('DS 3'),bericht:str('hack'),opst:str(''),door:str('S'),tijd:now()}})})).status,403);
t('speler met akkoord leest spelersinfo ander team',(await fetch(FS+ROOT+'/spelersinfo/hs1',{headers:H(sp2.idToken)})).status,403);
const vr=await sign({email:'vreemd@test.nl',password:'geheim123',returnSecureToken:true});
t('ander leest aanmelding van speler',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId,{headers:H(vr.idToken)})).status,403);
t('beheerder ziet alle aanmeldingen',(await fetch(FS+ROOT+'/teamspeler?pageSize=50',{headers:H(adm2.idToken)})).status,200);
t('speler trekt aanmelding in',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId,{method:'DELETE',headers:H(sp2.idToken)})).status,200);
t('na intrekken geen spelersinfo meer',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(sp2.idToken)})).status,403);
