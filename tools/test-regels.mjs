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
const nrP=(tok,id,nr)=>fetch(FS+ROOT+'/teamspeler/ds3_'+id+'?updateMask.fieldPaths=nr',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:{nr:str(nr)}})}).then(r=>r.status);
t('speler zet eigen rugnummer',await nrP(sp2.idToken,sp2.localId,'7'),200);
t('speler zet rugnummer met letters',await nrP(sp2.idToken,sp2.localId,'7a'),403);
t('speler zet rugnummer van 3 cijfers',await nrP(sp2.idToken,sp2.localId,'123'),403);
t('trainer past rugnummer van speler aan',await nrP(tr2.idToken,sp2.localId,'12'),200);
t('andere speler past rugnummer niet aan',await nrP(a.idToken,sp2.localId,'9'),403);
t('speler met akkoord leest spelersinfo',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(sp2.idToken)})).status,200);
t('speler met akkoord leest teamdata',(await fetch(FS+ROOT+'/teamdata/ds3',{headers:H(sp2.idToken)})).status,403);
t('speler met akkoord schrijft spelersinfo',(await fetch(FS+ROOT+'/spelersinfo/ds3',{method:'PATCH',headers:H(sp2.idToken),body:JSON.stringify({fields:{naam:str('DS 3'),bericht:str('hack'),opst:str(''),door:str('S'),tijd:now()}})})).status,403);
t('speler met akkoord leest spelersinfo ander team',(await fetch(FS+ROOT+'/spelersinfo/hs1',{headers:H(sp2.idToken)})).status,403);
const vr=await sign({email:'vreemd@test.nl',password:'geheim123',returnSecureToken:true});
// teamgenoten: tweede speler met akkoord; spelers met akkoord zien elkaars aanmelding (status ok), anderen niet
const sp3a=await sign({email:'speler3@test.nl',password:'geheim123',returnSecureToken:true});
await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:sp3a.localId,emailVerified:true})});
const sp3=await sign({email:'speler3@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
await aanm(sp3.idToken,sp3.localId,'ds3');
await fetch(FS+ROOT+'/teamspeler/ds3_'+sp3.localId+'?updateMask.fieldPaths=status&updateMask.fieldPaths=door&updateMask.fieldPaths=tijd',{method:'PATCH',headers:H(tr2.idToken),body:JSON.stringify({fields:{status:str('ok'),door:str('T'),tijd:now()}})});
const tg=(tok,ok,team)=>fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tok),body:JSON.stringify({structuredQuery:{from:[{collectionId:'teamspeler'}],where:ok?{compositeFilter:{op:'AND',filters:[{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str(team||'ds3')}},{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:str('ok')}}]}}:{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str(team||'ds3')}},limit:50}})});
{const r=await tg(sp2.idToken,true),j=await r.json();t('speler met akkoord ziet teamgenoten',r.status===200&&Array.isArray(j)&&j.filter(x=>x.document).length===2?200:r.status,200);}
t('speler met akkoord vraagt alle aanmeldingen (ook nieuw)',(await tg(sp2.idToken,false)).status,403);
t('speler met akkoord vraagt teamgenoten ander team',(await tg(sp2.idToken,true,'hs1')).status,403);
t('speler met akkoord leest aanmelding teamgenoot',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp3.localId,{headers:H(sp2.idToken)})).status,200);
t('ander vraagt teamgenoten ds3',(await tg(vr.idToken,true)).status,403);
t('ander leest aanmelding van speler',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId,{headers:H(vr.idToken)})).status,403);
t('beheerder ziet alle aanmeldingen',(await fetch(FS+ROOT+'/teamspeler?pageSize=50',{headers:H(adm2.idToken)})).status,200);
t('speler trekt aanmelding in',(await fetch(FS+ROOT+'/teamspeler/ds3_'+sp2.localId,{method:'DELETE',headers:H(sp2.idToken)})).status,200);
t('na intrekken geen spelersinfo meer',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(sp2.idToken)})).status,403);
// uitnodigingen voor trainers: trainer nodigt een collega uit voor zijn eigen team; die koppelt zichzelf aan dat team
const uitn=(tok,code,teamid,extra)=>fetch(FS+ROOT+'/uitnodigingen/'+code,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str('DS 3'),teamid:str(teamid),naam:str('Kim'),door:str('T'),tijd:now()},extra||{})})});
const C1='Abcdefghijklmnop1234',C2='Abcdefghijklmnop5678';
t('trainer nodigt uit voor eigen team',(await uitn(tr2.idToken,C1,'ds3')).status,200);
t('trainer nodigt uit voor ander team',(await uitn(tr2.idToken,C2,'hs1')).status,403);
t('speler maakt uitnodiging',(await uitn(sp2.idToken,C2,'ds3')).status,403);
t('beheerder nodigt uit voor hs1',(await uitn(adm2.idToken,C2,'hs1')).status,200);
const nw=await sign({email:'nieuw@test.nl',password:'geheim123',returnSecureToken:true});
await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:nw.localId,emailVerified:true})});
const nw2=await sign({email:'nieuw@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
t('ingelogde leest uitnodiging met code',(await fetch(FS+ROOT+'/uitnodigingen/'+C1,{headers:H(nw2.idToken)})).status,200);
t('niet-beheerder lijst alle uitnodigingen',(await fetch(FS+ROOT+'/uitnodigingen?pageSize=10',{headers:H(nw2.idToken)})).status,403);
const rolZelf=(tok,uid,teams,code,extra)=>fetch(FS+ROOT+'/rollen/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({officieel:{booleanValue:true},naam:str('Kim'),teams:{arrayValue:{values:teams.map(str)}},teamnamen:str('["DS 3"]'),code:str(code),tijd:now()},extra||{})})});
t('zonder uitnodiging zelf trainer worden',(await rolZelf(nw2.idToken,nw2.localId,['ds3'],'Zzzzzzzzzzzzzzzz0000')).status,403);
t('met uitnodiging ds3 een ander team kiezen',(await rolZelf(nw2.idToken,nw2.localId,['hs1'],C1)).status,403);
t('met uitnodiging twee teams',(await rolZelf(nw2.idToken,nw2.localId,['ds3','hs1'],C1)).status,403);
t('met uitnodiging andermans rol zetten',(await rolZelf(nw2.idToken,sp2.localId,['ds3'],C1)).status,403);
t('met uitnodiging zichzelf aan ds3 koppelen',(await rolZelf(nw2.idToken,nw2.localId,['ds3'],C1)).status,200);
t('nieuwe trainer leest teamdata ds3',(await fetch(FS+ROOT+'/teamdata/ds3',{headers:H(nw2.idToken)})).status,200);
t('nieuwe trainer haalt gebruikte uitnodiging weg',(await fetch(FS+ROOT+'/uitnodigingen/'+C1,{method:'DELETE',headers:H(nw2.idToken)})).status,200);
t('gebruikte (weg) uitnodiging nog eens gebruiken',(await rolZelf(sp2.idToken,sp2.localId,['ds3'],C1)).status,403);
t('met uitnodiging hs1 tweede team toevoegen',(await rolZelf(nw2.idToken,nw2.localId,['ds3','hs1'],C2)).status,200);
t('met uitnodiging hs1 ds3 weghalen en hs1 + mb1',(await rolZelf(nw2.idToken,nw2.localId,['hs1','mb1'],C2)).status,403);
t('aanmelding als trainer met code',(await fetch(FS+ROOT+'/aanmeldingen/'+nw2.localId,{method:'PATCH',headers:H(nw2.idToken),body:JSON.stringify({fields:{naam:str('Kim'),email:str('nieuw@test.nl'),bevestigd:{booleanValue:true},code:str(C1),tijd:now()}})})).status,200);

// ouders (alleen jeugd/mini's) en rijden & wassen (teamhulp)
{const oa=await sign({email:'ouder@test.nl',password:'geheim123',returnSecureToken:true});
 await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:oa.localId,emailVerified:true})});
 const ou=await sign({email:'ouder@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 const ouder={rol:str('ouder'),kind:str('Anna'),naam:str('Mark')};
 t('ouder meldt zich aan bij seniorenteam ds3',(await aanm(ou.idToken,ou.localId,'ds3',ouder)).status,403);
 t('aanmelding met onbekende rol',(await aanm(ou.idToken,ou.localId,'mb1',{rol:str('opa')})).status,403);
 t('ouder meldt zich aan bij mb1',(await aanm(ou.idToken,ou.localId,'mb1',ouder)).status,200);
 t('ouder meldt zich aan bij mini-team l51',(await aanm(ou.idToken,ou.localId,'l51',ouder)).status,200);
 const hulp=(tok,uid,team,id,extra)=>fetch(FS+ROOT+'/teamhulp/'+team+'_'+id+'?currentDocument.exists=false',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),w:str('2026-12-19'),soort:str('rij'),naam:str('Mark (Anna)'),plek:iv(3),uid:str(uid),tijd:now()},extra||{})})});
 t('ouder zonder akkoord schrijft rijden',(await hulp(ou.idToken,ou.localId,'mb1','abcdef1')).status,403);
 t('beheerder geeft ouder akkoord',(await fetch(FS+ROOT+'/teamspeler/mb1_'+ou.localId+'?updateMask.fieldPaths=status&updateMask.fieldPaths=door&updateMask.fieldPaths=tijd',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{status:str('ok'),door:str('A'),tijd:now()}})})).status,200);
 t('ouder met akkoord schrijft rijden',(await hulp(ou.idToken,ou.localId,'mb1','abcdef1')).status,200);
 t('ouder schrijft wassen',(await hulp(ou.idToken,ou.localId,'mb1','abcdef2',{soort:str('was'),plek:iv(0)})).status,200);
 t('ouder schrijft onbekende soort',(await hulp(ou.idToken,ou.localId,'mb1','abcdef3',{soort:str('koken')})).status,403);
 t('ouder schrijft 12 plekken',(await hulp(ou.idToken,ou.localId,'mb1','abcdef3',{plek:iv(12)})).status,403);
 t('ouder schrijft op naam van ander uid',(await hulp(ou.idToken,adm2.localId,'mb1','abcdef3')).status,403);
 t('ouder schrijft met verkeerd document-id',(await hulp(ou.idToken,ou.localId,'mb2','abcdef3',{team:str('mb1')})).status,403);
 t('ouder schrijft extra veld',(await hulp(ou.idToken,ou.localId,'mb1','abcdef3',{tel:str('06')})).status,403);
 t('ouder schrijft voor ander team',(await hulp(ou.idToken,ou.localId,'mc1','abcdef3')).status,403);
 t('trainer ds3 schrijft rijden bij seniorenteam',(await hulp(tr2.idToken,tr2.localId,'ds3','abcdef4')).status,403);
 t('beheerder zet iemand zonder app erbij',(await hulp(adm2.idToken,adm2.localId,'mb1','abcdef5',{naam:str('Oma Joke')})).status,200);
 const hq=(tok,team)=>fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tok),body:JSON.stringify({structuredQuery:{from:[{collectionId:'teamhulp'}],where:{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str(team)}},limit:200}})});
 {const r=await hq(ou.idToken,'mb1'),j=await r.json();t('ouder ziet rij- en wasschema mb1',r.status===200&&Array.isArray(j)&&j.filter(x=>x.document).length===3?200:r.status,200);}
 t('vreemde ziet rij- en wasschema mb1',(await hq(vr.idToken,'mb1')).status,403);
 t('ouder vraagt schema ander team',(await hq(ou.idToken,'mc1')).status,403);
 t('ouder leest teamdata mb1',(await fetch(FS+ROOT+'/teamdata/mb1',{headers:H(ou.idToken)})).status,403);
 t('ouder haalt inschrijving van ander weg',(await fetch(FS+ROOT+'/teamhulp/mb1_abcdef5',{method:'DELETE',headers:H(ou.idToken)})).status,403);
 t('ouder haalt eigen inschrijving weg',(await fetch(FS+ROOT+'/teamhulp/mb1_abcdef2',{method:'DELETE',headers:H(ou.idToken)})).status,200);
 t('ouder wijzigt inschrijving',(await fetch(FS+ROOT+'/teamhulp/mb1_abcdef1?updateMask.fieldPaths=plek',{method:'PATCH',headers:H(ou.idToken),body:JSON.stringify({fields:{plek:iv(4)}})})).status,403);
 t('beheerder haalt inschrijving ouder weg',(await fetch(FS+ROOT+'/teamhulp/mb1_abcdef1',{method:'DELETE',headers:H(adm2.idToken)})).status,200);
 t('beheerder plant beurt voor ouder (voor)',(await hulp(adm2.idToken,adm2.localId,'mb1','abcdef6',{voor:str(ou.localId)})).status,200);
 t('ouder schrijft zelf met voor',(await hulp(ou.idToken,ou.localId,'mb1','abcdef7',{voor:str(ou.localId)})).status,403);
 t('ouder haalt inschrijving zonder voor van ander weg',(await fetch(FS+ROOT+'/teamhulp/mb1_abcdef5',{method:'DELETE',headers:H(ou.idToken)})).status,403);
 t('ouder tikt Kan niet (haalt ingeplande beurt weg)',(await fetch(FS+ROOT+'/teamhulp/mb1_abcdef6',{method:'DELETE',headers:H(ou.idToken)})).status,200);
 t('trainer deelt info met plekken (hulp)',(await fetch(FS+ROOT+'/spelersinfo/mb1',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{naam:str('MB 1'),bericht:str(''),opst:str(''),hulp:str('{"p":8}'),door:str('A'),tijd:now()}})})).status,200);
 {const zet=(tok,uid,team,extra)=>fetch(FS+ROOT+'/teamspeler/'+team+'_'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),teamnaam:str('L5 2'),naam:str('Martine'),uid:str(uid),status:str('ok'),rol:str('ouder'),kind:str('Fenna'),door:str('Beheerder'),tijd:now()},extra||{})})});
  t('beheerder koppelt ouder direct aan l52',(await zet(adm2.idToken,vr.localId,'l52')).status,200);
  t('ouder via beheerder leest spelersinfo l52 (403/404 = geen doc)',[200,404].includes((await fetch(FS+ROOT+'/spelersinfo/l52',{headers:H(vr.idToken)})).status)?200:403,200);
  t('beheerder koppelt ouder aan seniorenteam',(await zet(adm2.idToken,vr.localId,'hs3')).status,403);
  t('trainer koppelt iemand direct met status ok',(await zet(tr2.idToken,vr.localId,'ds3',{rol:str('speler')})).status,403);
  t('ouder koppelt zichzelf direct met status ok',(await zet(ou.idToken,ou.localId,'mc1')).status,403);
  t('beheerder koppelt met verkeerd document-id',(await fetch(FS+ROOT+'/teamspeler/l52_x',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{team:str('l52'),teamnaam:str('L5 2'),naam:str('M'),uid:str(vr.localId),status:str('ok'),rol:str('ouder'),tijd:now()}})})).status,403);}
 t('ouder met akkoord leest spelersinfo mb1',(await fetch(FS+ROOT+'/spelersinfo/mb1',{headers:H(ou.idToken)})).status,200);}

// verwijderd-signaal: beheerder zet, account zelf leest en wist, anderen niet
{const zet=(tok,uid)=>fetch(FS+ROOT+'/verwijderd/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:{tijd:now()}})});
 t('beheerder zet verwijderd-signaal',(await zet(adm2.idToken,vr.localId)).status,200);
 t('trainer zet verwijderd-signaal',(await zet(tr2.idToken,sp3.localId)).status,403);
 t('account zet eigen signaal',(await zet(sp3.idToken,sp3.localId)).status,403);
 t('ander leest signaal',(await fetch(FS+ROOT+'/verwijderd/'+vr.localId,{headers:H(sp3.idToken)})).status,403);
 t('account leest eigen signaal',(await fetch(FS+ROOT+'/verwijderd/'+vr.localId,{headers:H(vr.idToken)})).status,200);
 t('account zonder signaal leest (bestaat niet)',(await fetch(FS+ROOT+'/verwijderd/'+sp3.localId,{headers:H(sp3.idToken)})).status,404);
 t('account wist eigen signaal',(await fetch(FS+ROOT+'/verwijderd/'+vr.localId,{method:'DELETE',headers:H(vr.idToken)})).status,200);
 t('signaal met extra veld',(await fetch(FS+ROOT+'/verwijderd/'+vr.localId,{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{tijd:now(),x:str('1')}})})).status,403);}

// meldingen de dag voor een wedstrijd: elk apparaat (ook anoniem) zijn eigen abonnement; alleen de meldingen-taak leest alles
{const ab=(tok,uid,extra)=>fetch(FS+ROOT+'/pushabo/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({sub:str('{"endpoint":"https://x"}'),teams:{arrayValue:{values:[str('ds3')]}},tijd:now()},extra||{})})});
 const an=await sign({returnSecureToken:true}),an2=await sign({returnSecureToken:true});
 t('anoniem apparaat zet eigen abonnement',(await ab(an.idToken,an.localId)).status,200);
 t('abonnement met extra veld',(await ab(an.idToken,an.localId,{naam:str('x')})).status,403);
 t('abonnement voor ander apparaat',(await ab(an.idToken,an2.localId)).status,403);
 t('ander apparaat leest abonnement',(await fetch(FS+ROOT+'/pushabo/'+an.localId,{headers:H(an2.idToken)})).status,403);
 t('ander apparaat vraagt lijst abonnementen',(await fetch(FS+ROOT+'/pushabo?pageSize=10',{headers:H(an2.idToken)})).status,403);
 const pb=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true});
 t('meldingen-taak leest lijst abonnementen',(await fetch(FS+ROOT+'/pushabo?pageSize=10',{headers:H(pb.idToken)})).status,200);
 t('meldingen-taak wist verlopen abonnement',(await fetch(FS+ROOT+'/pushabo/'+an.localId,{method:'DELETE',headers:H(pb.idToken)})).status,200);
 t('meldingen-taak schrijft abonnement',(await ab(pb.idToken,an2.localId)).status,403);}

// pushmelding beheerder en inzender (december 2026): pushbeheer, pushsug, pushstatus + wat de meldingen-taak extra mag lezen
{const sb=(tok,uid,extra)=>fetch(FS+ROOT+'/pushbeheer/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({sub:str('{"endpoint":"https://x"}'),tijd:now()},extra||{})})});
 const si=(tok,uid,ids,extra)=>fetch(FS+ROOT+'/pushsug/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({sub:str('{"endpoint":"https://x"}'),ids:{arrayValue:{values:ids.map(str)}},tijd:now()},extra||{})})});
 const an=await sign({returnSecureToken:true}),an2=await sign({returnSecureToken:true});
 const pb=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 t('beheerder zet eigen push-abonnement',(await sb(adm2.idToken,adm2.localId)).status,200);
 t('anoniem zet beheer-abonnement',(await sb(an.idToken,an.localId)).status,403);
 t('beheer-abonnement met extra veld',(await sb(adm2.idToken,adm2.localId,{x:str('1')})).status,403);
 t('taak leest beheer-abonnementen',(await fetch(FS+ROOT+'/pushbeheer?pageSize=10',{headers:H(pb.idToken)})).status,200);
 t('anoniem leest beheer-abonnementen',(await fetch(FS+ROOT+'/pushbeheer?pageSize=10',{headers:H(an.idToken)})).status,403);
 t('taak schrijft beheer-abonnement',(await sb(pb.idToken,adm2.localId)).status,403);
 t('taak wist verlopen beheer-abonnement',(await fetch(FS+ROOT+'/pushbeheer/'+adm2.localId,{method:'DELETE',headers:H(pb.idToken)})).status,200);
 t('inzender zet eigen abonnement',(await si(an.idToken,an.localId,['s1'])).status,200);
 t('inzender-abonnement voor ander apparaat',(await si(an.idToken,an2.localId,['s1'])).status,403);
 t('inzender-abonnement met 11 ids',(await si(an.idToken,an.localId,Array.from({length:11},(_,i)=>'s'+i))).status,403);
 t('ander apparaat leest inzender-abonnement',(await fetch(FS+ROOT+'/pushsug/'+an.localId,{headers:H(an2.idToken)})).status,403);
 t('taak leest inzender-abonnementen',(await fetch(FS+ROOT+'/pushsug?pageSize=10',{headers:H(pb.idToken)})).status,200);
 t('taak haalt een id weg',(await fetch(FS+ROOT+'/pushsug/'+an.localId+'?updateMask.fieldPaths=ids',{method:'PATCH',headers:H(pb.idToken),body:JSON.stringify({fields:{ids:{arrayValue:{values:[]}}}})})).status,200);
 t('taak wijzigt het abonnement zelf',(await fetch(FS+ROOT+'/pushsug/'+an.localId+'?updateMask.fieldPaths=sub',{method:'PATCH',headers:H(pb.idToken),body:JSON.stringify({fields:{sub:str('x')}})})).status,403);
 t('taak wist inzender-abonnement',(await fetch(FS+ROOT+'/pushsug/'+an.localId,{method:'DELETE',headers:H(pb.idToken)})).status,200);
 const stat=(tok,g)=>fetch(FS+ROOT+'/pushstatus/beheer',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:{gezien:str(g),tijd:now()}})});
 t('taak schrijft meldingstatus',(await stat(pb.idToken,'[]')).status,200);
 t('taak leest meldingstatus',(await fetch(FS+ROOT+'/pushstatus/beheer',{headers:H(pb.idToken)})).status,200);
 t('beheerder schrijft meldingstatus',(await stat(adm2.idToken,'[]')).status,403);
 t('anoniem leest meldingstatus',(await fetch(FS+ROOT+'/pushstatus/beheer',{headers:H(an.idToken)})).status,403);
 t('taak leest alle suggesties (ook nieuw)',(await fetch(FS+ROOT+'/suggesties?pageSize=5',{headers:H(pb.idToken)})).status,200);
 t('taak leest alle club-oefeningen',(await fetch(FS+ROOT+'/cluboefeningen?pageSize=5',{headers:H(pb.idToken)})).status,200);
 t('taak leest aanmeldingen',(await fetch(FS+ROOT+'/aanmeldingen?pageSize=5',{headers:H(pb.idToken)})).status,200);
 t('anoniem leest alle suggesties',(await fetch(FS+ROOT+'/suggesties?pageSize=5',{headers:H(an2.idToken)})).status,403);
 t('anoniem leest aanmeldingen',(await fetch(FS+ROOT+'/aanmeldingen?pageSize=5',{headers:H(an2.idToken)})).status,403);}

// pushmelding trainers (december 2026): pushtrainer, en de taak leest teamspeler en rollen
{const pt=(tok,uid,extra)=>fetch(FS+ROOT+'/pushtrainer/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({sub:str('{"endpoint":"https://x"}'),tijd:now()},extra||{})})});
 const an=await sign({returnSecureToken:true});
 const tr2=await sign({email:'trainer@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 const pb=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 t('officiele trainer zet eigen abonnement',(await pt(tr2.idToken,tr.localId)).status,200);
 t('trainer-abonnement met extra veld (teams)',(await pt(tr2.idToken,tr.localId,{teams:{arrayValue:{values:[str('ds3')]}}})).status,403);
 t('trainer-abonnement voor een ander',(await pt(tr2.idToken,an.localId)).status,403);
 t('anoniem zet trainer-abonnement',(await pt(an.idToken,an.localId)).status,403);
 t('ander leest trainer-abonnement',(await fetch(FS+ROOT+'/pushtrainer/'+tr.localId,{headers:H(an.idToken)})).status,403);
 t('taak leest lijst trainer-abonnementen',(await fetch(FS+ROOT+'/pushtrainer?pageSize=10',{headers:H(pb.idToken)})).status,200);
 t('taak leest rol van een trainer',(await fetch(FS+ROOT+'/rollen/'+tr.localId,{headers:H(pb.idToken)})).status,200);
 t('anoniem leest rol van een trainer',(await fetch(FS+ROOT+'/rollen/'+tr.localId,{headers:H(an.idToken)})).status,403);
 const q=tok=>fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tok),body:JSON.stringify({structuredQuery:{from:[{collectionId:'teamspeler'}],where:{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:{stringValue:'nieuw'}}},limit:5}})});
 t('taak vraagt wachtende aanmeldingen',(await q(pb.idToken)).status,200);
 t('anoniem vraagt wachtende aanmeldingen',(await q(an.idToken)).status,403);
 t('taak wist verlopen trainer-abonnement',(await fetch(FS+ROOT+'/pushtrainer/'+tr.localId,{method:'DELETE',headers:H(pb.idToken)})).status,200);}

// trainer-verzoek (wieben.js): veld trainer in je eigen aanmelding; de beheerder mag alleen dat veld weghalen
{const tv=await sign({email:'tv@test.nl',password:'geheim123',returnSecureToken:true});
 const am=(tok,uid,extra,mask)=>fetch(FS+ROOT+'/aanmeldingen/'+uid+(mask?'?'+mask.map(k=>'updateMask.fieldPaths='+k).join('&'):''),{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({naam:str('Tess'),email:str('tv@test.nl'),tijd:now()},extra||{})})});
 t('trainer-verzoek in eigen aanmelding',(await am(tv.idToken,tv.localId,{trainer:str('["DS 3","MB 1"]')})).status,200);
 t('trainer-verzoek te lang',(await am(tv.idToken,tv.localId,{trainer:str('x'.repeat(401))})).status,403);
 t('trainer-verzoek geen tekst',(await am(tv.idToken,tv.localId,{trainer:{integerValue:'3'}})).status,403);
 t('aanmelding bijwerken met mask laat verzoek staan',(await am(tv.idToken,tv.localId,{},['naam','email','tijd','code'])).status,200);
 const d=await (await fetch(FS+ROOT+'/aanmeldingen/'+tv.localId,{headers:H(tv.idToken)})).json();
 t('verzoek staat er nog',d.fields&&d.fields.trainer?200:404,200);
 t('ander zet verzoek in andermans aanmelding',(await fetch(FS+ROOT+'/aanmeldingen/'+tv.localId+'?updateMask.fieldPaths=trainer',{method:'PATCH',headers:H(sp2.idToken),body:JSON.stringify({fields:{trainer:str('["HS 1"]')}})})).status,403);
 t('beheerder wijzigt naam in aanmelding',(await fetch(FS+ROOT+'/aanmeldingen/'+tv.localId+'?updateMask.fieldPaths=naam',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{naam:str('X')}})})).status,403);
 t('beheerder haalt verzoek weg',(await fetch(FS+ROOT+'/aanmeldingen/'+tv.localId+'?updateMask.fieldPaths=trainer',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{}})})).status,200);
 const d2=await (await fetch(FS+ROOT+'/aanmeldingen/'+tv.localId,{headers:H(tv.idToken)})).json();
 t('verzoek is weg, naam staat er nog',!(d2.fields&&d2.fields.trainer)&&d2.fields&&d2.fields.naam?200:500,200);}
// speler-links (december 2026): trainer maakt een link voor zijn eigen team; wie hem heeft wordt meteen speler (status ok)
{
 const SL1='Speler1234567890Abc',SL2='Speler1234567890Abd';
 const sl=(tok,code,teamid)=>fetch(FS+ROOT+'/spelerlinks/'+code,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:{team:str('DS 3'),teamid:str(teamid),door:str('T'),tijd:now()}})});
 t('trainer maakt speler-link eigen team',(await sl(tr2.idToken,SL1,'ds3')).status,200);
 t('trainer maakt speler-link ander team',(await sl(tr2.idToken,SL2,'hs1')).status,403);
 t('speler maakt speler-link',(await sl(sp2.idToken,SL2,'ds3')).status,403);
 t('beheerder maakt speler-link hs1',(await sl(adm2.idToken,SL2,'hs1')).status,200);
 const nv=await sign({email:'linkspeler@test.nl',password:'geheim123',returnSecureToken:true});
 await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:nv.localId,emailVerified:true})});
 const nv2=await sign({email:'linkspeler@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 const via=(tok,uid,team,code,extra)=>fetch(FS+ROOT+'/teamspeler/'+team+'_'+uid+'?currentDocument.exists=false',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),teamnaam:str('DS 3'),naam:str('Lotte'),uid:str(uid),status:str('ok'),door:str('Speler-link'),code:str(code),rol:str('speler'),tijd:now()},extra||{})})});
 t('ingelogde leest speler-link met code',(await fetch(FS+ROOT+'/spelerlinks/'+SL1,{headers:H(nv2.idToken)})).status,200);
 t('niet-beheerder lijst alle speler-links',(await fetch(FS+ROOT+'/spelerlinks?pageSize=10',{headers:H(nv2.idToken)})).status,403);
 t('status ok zonder code',(await fetch(FS+ROOT+'/teamspeler/ds3_'+nv2.localId+'?currentDocument.exists=false',{method:'PATCH',headers:H(nv2.idToken),body:JSON.stringify({fields:{team:str('ds3'),teamnaam:str('DS 3'),naam:str('Lotte'),uid:str(nv2.localId),status:str('ok'),tijd:now()}})})).status,403);
 t('met code van ander team',(await via(nv2.idToken,nv2.localId,'ds3',SL2)).status,403);
 t('met verzonnen code',(await via(nv2.idToken,nv2.localId,'ds3','Verzonnen123456789Z')).status,403);
 t('met code als ouder',(await via(nv2.idToken,nv2.localId,'ds3',SL1,{rol:str('ouder'),kind:str('Bo')})).status,403);
 t('met code voor andermans uid',(await via(nv2.idToken,sp2.localId,'ds3',SL1)).status,403);
 t('met code en eigen uid: meteen speler',(await via(nv2.idToken,nv2.localId,'ds3',SL1)).status,200);
 t('trainer ziet de speler met status ok',(await fetch(FS+ROOT+'/teamspeler/ds3_'+nv2.localId,{headers:H(tr2.idToken)})).status,200);
 t('speler leest spelersinfo na link',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(nv2.idToken)})).status,200);
 t('speler leest teamdata niet',(await fetch(FS+ROOT+'/teamdata/ds3',{headers:H(nv2.idToken)})).status,403);
 t('trainer trekt speler-link in',(await fetch(FS+ROOT+'/spelerlinks/'+SL1,{method:'DELETE',headers:H(tr2.idToken)})).status,200);
 const nv3=await sign({email:'linkspeler2@test.nl',password:'geheim123',returnSecureToken:true});
 await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:nv3.localId,emailVerified:true})});
 const nv4=await sign({email:'linkspeler2@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 t('na intrekken werkt de link niet meer',(await via(nv4.idToken,nv4.localId,'ds3',SL1)).status,403);
}
// minispel Net-duik (spel.js): spelscores met weekscore, ouderscores, spelteams, pushspel
{
 const WK=Math.floor((Date.now()-345600000)/604800000);
 const SC=(tok,uid,team,score,dur,extra,col='spelscores',wk=WK,wsc=score)=>fetch(FS+ROOT+'/'+col+'/'+team+'_'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),uid:str(uid),naam:str('Sanne'),score:iv(score),wk:iv(wk),wscore:iv(wsc),dur:iv(dur),tijd:now()},extra||{})})});
 const gs=await sign({email:'gamer@test.nl',password:'geheim123',returnSecureToken:true});
 await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:gs.localId,emailVerified:true})});
 const g2=await sign({email:'gamer@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 t('speler zonder akkoord zet score',(await SC(g2.idToken,g2.localId,'ds3',10,5000)).status,403);
 await fetch(FS+ROOT+'/teamspeler/ds3_'+g2.localId,{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{team:str('ds3'),teamnaam:str('DS 3'),naam:str('Sanne'),uid:str(g2.localId),status:str('ok'),tijd:now()}})});
 t('speler met akkoord zet score',(await SC(g2.idToken,g2.localId,'ds3',10,5000)).status,200);
 t('score te snel (valsspelen)',(await SC(g2.idToken,g2.localId,'ds3',50,5000)).status,403);
 t('lagere score zonder nieuwe weekscore',(await SC(g2.idToken,g2.localId,'ds3',10,5000,null,'spelscores',WK,5)).status,403);
 t('hogere score',(await SC(g2.idToken,g2.localId,'ds3',20,9000,null,'spelscores',WK,15)).status,200);
 t('weekscore alleen hoger (alltime blijft 20)',(await SC(g2.idToken,g2.localId,'ds3',20,9000,null,'spelscores',WK,18)).status,200);
 t('alltime verlagen',(await SC(g2.idToken,g2.localId,'ds3',5,9000)).status,403);
 t('weekscore hoger dan alltime',(await SC(g2.idToken,g2.localId,'ds3',20,9000,null,'spelscores',WK,25)).status,403);
 t('verkeerde week',(await SC(g2.idToken,g2.localId,'ds3',30,12000,null,'spelscores',WK-1)).status,403);
 t('weekscore te snel',(await SC(g2.idToken,g2.localId,'ds3',20,3000,null,'spelscores',WK,19)).status,403);
 t('score voor ander team',(await SC(g2.idToken,g2.localId,'hs1',3,5000)).status,403);
 t('score met e-mail erbij',(await SC(g2.idToken,g2.localId,'ds3',30,12000,{email:str('x@y.nl')})).status,403);
 t('score met andere naam bij update',(await SC(g2.idToken,g2.localId,'ds3',30,12000,{naam:str('Anders')})).status,403);
 // oud 1.39-document zonder wk/wscore moet bijgewerkt kunnen worden
 const OW=(body)=>fetch(FS+ROOT+'/spelscores/ds3_'+g2.localId,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({fields:body})});
 const oudNaam=str('Sanne'),oudTijd=now();
 await fetch(FS+ROOT+'/spelscores/ds3_'+g2.localId,{method:'DELETE',headers:{Authorization:'Bearer owner'}});
 await OW({team:str('ds3'),uid:str(g2.localId),naam:oudNaam,score:iv(14),dur:iv(9000),tijd:oudTijd});
 t('oud document zonder wk bijwerken',(await SC(g2.idToken,g2.localId,'ds3',27,12000)).status,200);
 await fetch(FS+ROOT+'/spelscores/ds3_'+g2.localId,{method:'DELETE',headers:{Authorization:'Bearer owner'}});
 await OW({team:str('ds3'),uid:str(g2.localId),naam:oudNaam,score:iv(20),wk:iv(WK),wscore:iv(18),dur:iv(9000),tijd:now()});
 const qo=(tok,col,team)=>fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tok),body:JSON.stringify({structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str(team)}},limit:50}})});
 t('teamgenoot leest ranglijst',(await qo(g2.idToken,'spelscores','ds3')).status,200);
 t('ranglijst ander team',(await qo(g2.idToken,'spelscores','hs1')).status,403);
 t('beheerder past naam aan',(await fetch(FS+ROOT+'/spelscores/ds3_'+g2.localId+'?updateMask.fieldPaths=naam',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{naam:str('Sanne B')}})})).status,200);
 t('beheerder past score aan',(await fetch(FS+ROOT+'/spelscores/ds3_'+g2.localId+'?updateMask.fieldPaths=score',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{score:iv(999)}})})).status,403);
 // ouders
 const og=await sign({email:'ouderspel@test.nl',password:'geheim123',returnSecureToken:true});
 await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:og.localId,emailVerified:true})});
 const o2=await sign({email:'ouderspel@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 await fetch(FS+ROOT+'/teamspeler/mb1_'+o2.localId,{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{team:str('mb1'),teamnaam:str('MB 1'),naam:str('Mark'),uid:str(o2.localId),status:str('ok'),rol:str('ouder'),kind:str('Lisa'),tijd:now()}})});
 t('ouder zet score op ouderlijst',(await SC(o2.idToken,o2.localId,'mb1',10,5000,{naam:str('Mark')},'ouderscores')).status,200);
 t('ouder zet score op spelerslijst',(await SC(o2.idToken,o2.localId,'mb1',10,5000,null,'spelscores')).status,403);
 t('speler zet score op ouderlijst',(await SC(g2.idToken,g2.localId,'ds3',10,5000,null,'ouderscores')).status,403);
 t('ouder leest ouderlijst',(await qo(o2.idToken,'ouderscores','mb1')).status,200);
 t('ouder leest spelerslijst van eigen team',(await qo(o2.idToken,'spelscores','mb1')).status,200);
 t('ouder leest spelerslijst ander team',(await qo(o2.idToken,'spelscores','ds3')).status,403);
 t('speler leest ouderlijst',(await qo(g2.idToken,'ouderscores','ds3')).status,403);
 // teamscores en melding bij teamrecord
 const TS={team:str('ds3'),naam:str('DS 3'),totaal:iv(20),aantal:iv(1),wtotaal:iv(15),waantal:iv(1),rec:iv(20),recnaam:str('Sanne'),wk:iv(WK),tijd:now()};
 const ts=(tok,f)=>fetch(FS+ROOT+'/spelteams/ds3',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:f})});
 t('speler schrijft teamscore',(await ts(g2.idToken,TS)).status,403);
 t('beheerder schrijft teamscore',(await ts(adm2.idToken,TS)).status,403);
 const pt=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true});
 await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:pt.localId,emailVerified:true})});
 const pt2=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 t('meldingen-taak schrijft teamscore',(await ts(pt2.idToken,TS)).status,200);
 const CL=(tok,uid,sc,extra)=>fetch(FS+ROOT+'/spelclub/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({uid:str(uid),naam:str('Sanne'),team:str('ds3'),tnaam:str('DS 3'),score:iv(sc),tijd:now()},extra||{})})});
 t('speler leest eigen (nog niet bestaand) scoredocument',(await fetch(FS+ROOT+'/spelscores/ds3_nieuwdoc_'+g2.localId,{headers:H(g2.idToken)})).status,404);
 t('ouder leest eigen (nog niet bestaand) ouderdocument',(await fetch(FS+ROOT+'/ouderscores/mb1_nieuwdoc_'+o2.localId,{headers:H(o2.idToken)})).status,404);
 t('club-top: eigen score',(await CL(g2.idToken,g2.localId,20)).status,200);
 t('club-top: hogere score dan teamscore',(await CL(g2.idToken,g2.localId,25)).status,403);
 t('club-top: lagere score',(await CL(g2.idToken,g2.localId,10)).status,403);
 t('club-top: andermans document',(await CL(g2.idToken,'iemandanders',20)).status,403);
 t('club-top: extra veld',(await CL(g2.idToken,g2.localId,20,{email:str('x@y.nl')})).status,403);
 t('club-top: ander team zonder score',(await CL(g2.idToken,g2.localId,20,{team:str('hs1')})).status,403);
 t('club-top: ouder via ouderscores',(await CL(o2.idToken,o2.localId,10,{team:str('mb1'),tnaam:str('MB 1'),naam:str('Mark')})).status,200);
 t('club-top: ouder met te hoge score',(await CL(o2.idToken,o2.localId,15,{team:str('mb1'),tnaam:str('MB 1'),naam:str('Mark')})).status,403);
 t('club-top: met rol',(await CL(g2.idToken,g2.localId,20,{rol:str('speler')})).status,200);
 t('club-top: ongeldige rol',(await CL(g2.idToken,g2.localId,20,{rol:str('koning')})).status,403);
 t('club-top: beheerder past naam aan',(await fetch(FS+ROOT+'/spelclub/'+g2.localId+'?updateMask.fieldPaths=naam',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{naam:str('Jochem')}})})).status,200);
 t('club-top: beheerder past score aan',(await fetch(FS+ROOT+'/spelclub/'+g2.localId+'?updateMask.fieldPaths=score',{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{score:iv(999)}})})).status,403);
 t('club-top: speler past andermans naam aan',(await fetch(FS+ROOT+'/spelclub/'+g2.localId+'?updateMask.fieldPaths=naam',{method:'PATCH',headers:H(o2.idToken),body:JSON.stringify({fields:{naam:str('X')}})})).status,403);
 t('score met rol trainer-veld toegestaan',(await SC(g2.idToken,g2.localId,'ds3',20,9000,{rol:str('speler'),naam:str('Sanne B')},'spelscores',WK,19)).status,200);
 t('score met ongeldige rol',(await SC(g2.idToken,g2.localId,'ds3',20,9000,{rol:str('koning'),naam:str('Sanne B')},'spelscores',WK,19)).status,403);
 const RA=(tok,uid,col,doc,f)=>fetch(FS+ROOT+'/'+col+'/'+doc+'?updateMask.fieldPaths=rol&updateMask.fieldPaths=tijd',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:f})});
 t('eigen score: rol aanvullen',(await RA(g2.idToken,g2.localId,'spelscores','ds3_'+g2.localId,{rol:str('speler'),tijd:now()})).status,200);
 t('andermans score: rol aanvullen',(await RA(o2.idToken,o2.localId,'spelscores','ds3_'+g2.localId,{rol:str('speler'),tijd:now()})).status,403);
 t('rol aanvullen met score aanpassen',(await fetch(FS+ROOT+'/spelscores/ds3_'+g2.localId+'?updateMask.fieldPaths=rol&updateMask.fieldPaths=score',{method:'PATCH',headers:H(g2.idToken),body:JSON.stringify({fields:{rol:str('speler'),score:iv(900)}})})).status,403);
 t('club-top: leest iedereen ingelogd',(await fetch(FS+ROOT+'/spelclub/'+g2.localId,{headers:H(a.idToken)})).status,403);
 t('club-top: speler leest',(await fetch(FS+ROOT+'/spelclub/'+g2.localId,{headers:H(g2.idToken)})).status,200);
 t('speler leest teamscore',(await fetch(FS+ROOT+'/spelteams/ds3',{headers:H(g2.idToken)})).status,200);
 t('onbevestigde (anoniem) leest teamscore',(await fetch(FS+ROOT+'/spelteams/ds3',{headers:H(a.idToken)})).status,403);
 t('teamscore met extra veld',(await ts(pt2.idToken,Object.assign({email:str('x')},TS))).status,403);
 t('meldingen-taak leest alle scores',(await fetch(FS+ROOT+'/spelscores',{headers:H(pt2.idToken)})).status,200);
 const PS=(tok,uid,extra)=>fetch(FS+ROOT+'/pushspel/'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({sub:str('{}'),teams:{arrayValue:{values:[str('ds3')]}},tijd:now()},extra||{})})});
 t('apparaat meldt zich aan voor recordmelding',(await PS(a.idToken,a.localId)).status,200);
 t('aanmelden op andermans apparaat',(await PS(a.idToken,'ander')).status,403);
 t('recordmelding met extra veld',(await PS(a.idToken,a.localId,{naam:str('x')})).status,403);
 t('meldingen-taak leest recordabonnement',(await fetch(FS+ROOT+'/pushspel/'+a.localId,{headers:H(pt2.idToken)})).status,200);
}

// 1.54 Mijn per rol (rooster.js): trainingstijden en prikbord (spelersinfo tt/prik), getrainde thema's (teamdata log),
// aanwezigheid (aanwezig), focuspunt (focus), ruilen van rij- en wasbeurten (teamhulp ruil) en meldingenkeuze (pushabo keuze)
{const ver=async(email)=>{const x=await sign({email,password:'geheim123',returnSecureToken:true});
  await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer owner'},body:JSON.stringify({localId:x.localId,emailVerified:true})});
  return sign({email,password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');};
 const s1=await ver('spelerrooster@test.nl');
 await fetch(FS+ROOT+'/teamspeler/ds3_'+s1.localId,{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{team:str('ds3'),teamnaam:str('DS 3'),naam:str('Sanne'),uid:str(s1.localId),status:str('ok'),rol:str('speler'),door:str('A'),tijd:now()}})}).then(r=>t('beheerder koppelt speler aan ds3',r.status,200));
 const pa=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 const mask=(col,id,tok,fields,m)=>fetch(FS+ROOT+'/'+col+'/'+id+'?'+m.map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',headers:H(tok),body:JSON.stringify({fields})}).then(r=>r.status);
 // spelersinfo: tt en prik los schrijven
 t('trainer zet trainingstijden (tt)',await mask('spelersinfo','ds3',tr2.idToken,{tt:str('[{"d":2,"u":"19:00"}]')},['tt']),200);
 t('trainer zet prikbord (prik)',await mask('spelersinfo','ds3',tr2.idToken,{prik:str('[{"i":"a","x":"Veld 3"}]')},['prik']),200);
 t('trainer maakt spelersinfo met alleen prik en tijd',await mask('spelersinfo','hs9x',adm2.idToken,{prik:str('[]'),tijd:now()},['prik','tijd']),200);
 t('trainer maakt spelersinfo zonder tijd',await mask('spelersinfo','hs9y',adm2.idToken,{prik:str('[]')},['prik']),403);
 t('prik te lang',await mask('spelersinfo','ds3',tr2.idToken,{prik:str('x'.repeat(8001))},['prik']),403);
 t('tt te lang',await mask('spelersinfo','ds3',tr2.idToken,{tt:str('x'.repeat(2001))},['tt']),403);
 t('prik als getal',await mask('spelersinfo','ds3',tr2.idToken,{prik:iv(3)},['prik']),403);
 t('spelersinfo met onbekend veld',await mask('spelersinfo','ds3',tr2.idToken,{focus:str('x')},['focus']),403);
 t('speler zet prikbord',await mask('spelersinfo','ds3',s1.idToken,{prik:str('[]')},['prik']),403);
 t('trainer zet prikbord ander team',await mask('spelersinfo','hs1',tr2.idToken,{prik:str('[]'),tijd:now()},['prik','tijd']),403);
 t('volledig bericht delen blijft werken (met mask)',await mask('spelersinfo','ds3',tr2.idToken,{naam:str('DS 3'),bericht:str('Hoi'),opst:str(''),door:str('T'),tijd:now()},['naam','bericht','opst','door','tijd','hulp']),200);
 {const r=await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(s1.idToken)}),j=await r.json();t('speler leest tt en prik (blijven staan na delen)',r.status===200&&j.fields&&j.fields.tt&&j.fields.prik?200:r.status,200);}
 t('meldingen-taak leest spelersinfo (prikbord)',(await fetch(FS+ROOT+'/spelersinfo?pageSize=50',{headers:H(pa.idToken)})).status,200);
 t('vreemde leest spelersinfo',(await fetch(FS+ROOT+'/spelersinfo/ds3',{headers:H(vr.idToken)})).status,403);
 // teamdata log
 t('trainer bewaart getrainde thema\'s (log)',await mask('teamdata','ds3',tr2.idToken,{log:str('[{"d":"2026-12-15","th":{"pass":20}}]'),tijd:now()},['log','tijd']),200);
 t('log te lang',await mask('teamdata','ds3',tr2.idToken,{log:str('x'.repeat(30001)),tijd:now()},['log','tijd']),403);
 t('speler schrijft log',await mask('teamdata','ds3',s1.idToken,{log:str('[]'),tijd:now()},['log','tijd']),403);
 t('trainer schrijft log ander team',await mask('teamdata','hs1',tr2.idToken,{log:str('[]'),tijd:now()},['log','tijd']),403);
 // aanwezigheid
 const AW=(tok,team,ev,uid,extra)=>fetch(FS+ROOT+'/aanwezig/'+team+'_'+ev+'_'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),ev:str(ev),uid:str(uid),naam:str('Sanne'),st:str('ja'),door:str('Sanne'),tijd:now()},extra||{})})}).then(r=>r.status);
 const EV='t202612221900',EV2='w202612261430';
 t('speler meldt zich aanwezig',await AW(s1.idToken,'ds3',EV,s1.localId),200);
 t('speler meldt zich af met reden',await AW(s1.idToken,'ds3',EV2,s1.localId,{st:str('nee'),reden:str('Werk')}),200);
 t('speler: reden bij aanwezig',await AW(s1.idToken,'ds3',EV,s1.localId,{reden:str('Werk')}),403);
 t('speler: onbekende reden',await AW(s1.idToken,'ds3',EV2,s1.localId,{st:str('nee'),reden:str('Zin')}),403);
 t('speler: onbekende status',await AW(s1.idToken,'ds3',EV,s1.localId,{st:str('misschien')}),403);
 t('speler: verkeerd ev',await AW(s1.idToken,'ds3','x2026',s1.localId),403);
 t('speler: extra veld',await AW(s1.idToken,'ds3',EV,s1.localId,{tel:str('06')}),403);
 t('speler: tijd van gisteren',await AW(s1.idToken,'ds3',EV,s1.localId,{tijd:{timestampValue:new Date(Date.now()-864e5).toISOString()}}),403);
 t('speler meldt ander aan',await AW(s1.idToken,'ds3',EV,sp3.localId),403);
 t('speler meldt zich aan bij ander team',await AW(s1.idToken,'hs1',EV,s1.localId),403);
 t('vreemde meldt zich aanwezig',await AW(vr.idToken,'ds3',EV,vr.localId),403);
 t('verkeerd document-id',(await fetch(FS+ROOT+'/aanwezig/ds3_'+EV+'_iemand',{method:'PATCH',headers:H(s1.idToken),body:JSON.stringify({fields:{team:str('ds3'),ev:str(EV),uid:str(s1.localId),naam:str('S'),st:str('ja'),tijd:now()}})})).status,403);
 t('trainer zet speler aanwezig',await AW(tr2.idToken,'ds3',EV,sp3.localId,{naam:str('Eva')}),200);
 t('trainer zet speler zonder app afwezig',await AW(tr2.idToken,'ds3',EV,'x-noa',{naam:str('Noa'),st:str('nee'),reden:str('Geblesseerd')}),200);
 t('trainer ander team',await AW(tr2.idToken,'hs1',EV,'x-noa',{naam:str('Noa')}),403);
 const AQ=(tok,veld,w)=>fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tok),body:JSON.stringify({structuredQuery:{from:[{collectionId:'aanwezig'}],where:{fieldFilter:{field:{fieldPath:veld},op:'EQUAL',value:str(w)}},limit:100}})});
 {const r=await AQ(tr2.idToken,'team','ds3'),j=await r.json();t('trainer ziet aanwezigheid van zijn team (met redenen)',r.status===200&&j.filter(x=>x.document).length===4?200:r.status,200);}
 {const r=await AQ(s1.idToken,'uid',s1.localId),j=await r.json();t('speler ziet eigen aanwezigheid',r.status===200&&j.filter(x=>x.document).length===2?200:r.status,200);}
 t('speler vraagt aanwezigheid van het team (reden is privé)',(await AQ(s1.idToken,'team','ds3')).status,403);
 t('speler leest afmelding van teamgenoot',(await fetch(FS+ROOT+'/aanwezig/ds3_'+EV+'_x-noa',{headers:H(s1.idToken)})).status,403);
 t('vreemde vraagt aanwezigheid',(await AQ(vr.idToken,'team','ds3')).status,403);
 t('speler wist andermans aanwezigheid',(await fetch(FS+ROOT+'/aanwezig/ds3_'+EV+'_'+sp3.localId,{method:'DELETE',headers:H(s1.idToken)})).status,403);
 t('trainer wist aanwezigheid (terug naar onbekend)',(await fetch(FS+ROOT+'/aanwezig/ds3_'+EV+'_x-noa',{method:'DELETE',headers:H(tr2.idToken)})).status,200);
 t('speler wist eigen aanwezigheid',(await fetch(FS+ROOT+'/aanwezig/ds3_'+EV2+'_'+s1.localId,{method:'DELETE',headers:H(s1.idToken)})).status,200);
 // focuspunt
 const FO=(tok,team,uid,extra)=>fetch(FS+ROOT+'/focus/'+team+'_'+uid,{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str(team),uid:str(uid),naam:str('Sanne'),x:str('Hoog blijven bij het blok'),door:str('T'),tijd:now()},extra||{})})}).then(r=>r.status);
 t('speler leest eigen focuspunt dat nog niet bestaat',(await fetch(FS+ROOT+'/focus/ds3_'+s1.localId,{headers:H(s1.idToken)})).status,404);
 t('trainer zet focuspunt',await FO(tr2.idToken,'ds3',s1.localId),200);
 t('trainer zet focuspunt te lang',await FO(tr2.idToken,'ds3',s1.localId,{x:str('x'.repeat(301))}),403);
 t('trainer zet focuspunt met extra veld',await FO(tr2.idToken,'ds3',s1.localId,{st:str('x')}),403);
 t('trainer zet focuspunt ander team',await FO(tr2.idToken,'hs1',s1.localId),403);
 t('speler zet eigen focuspunt',await FO(s1.idToken,'ds3',s1.localId),403);
 t('speler leest eigen focuspunt',(await fetch(FS+ROOT+'/focus/ds3_'+s1.localId,{headers:H(s1.idToken)})).status,200);
 t('teamgenoot leest focuspunt van ander',(await fetch(FS+ROOT+'/focus/ds3_'+s1.localId,{headers:H(sp3.idToken)})).status,403);
 t('teamgenoot vraagt niet-bestaand focuspunt van ander',(await fetch(FS+ROOT+'/focus/ds3_'+vr.localId,{headers:H(sp3.idToken)})).status,403);
 t('trainer leest focuspunt',(await fetch(FS+ROOT+'/focus/ds3_'+s1.localId,{headers:H(tr2.idToken)})).status,200);
 {const r=await fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(tr2.idToken),body:JSON.stringify({structuredQuery:{from:[{collectionId:'focus'}],where:{fieldFilter:{field:{fieldPath:'team'},op:'EQUAL',value:str('ds3')}},limit:50}})});t('trainer vraagt focuspunten van zijn team',r.status,200);}
 t('speler wist focuspunt',(await fetch(FS+ROOT+'/focus/ds3_'+s1.localId,{method:'DELETE',headers:H(s1.idToken)})).status,403);
 // rijden en wassen ruilen (mb1: jeugd)
 const o1=await ver('ouderruil1@test.nl'),o2r=await ver('ouderruil2@test.nl'),o3=await ver('ouderruil3@test.nl');
 const kop=(uid,kind)=>fetch(FS+ROOT+'/teamspeler/mb1_'+uid,{method:'PATCH',headers:H(adm2.idToken),body:JSON.stringify({fields:{team:str('mb1'),teamnaam:str('MB 1'),naam:str('Ouder'),uid:str(uid),status:str('ok'),rol:str('ouder'),kind:str(kind),door:str('A'),tijd:now()}})});
 await kop(o1.localId,'Lotte');await kop(o2r.localId,'Fleur');
 const HU=(tok,uid,id,extra)=>fetch(FS+ROOT+'/teamhulp/mb1_'+id+'?currentDocument.exists=false',{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:Object.assign({team:str('mb1'),w:str('2026-12-26'),soort:str('rij'),naam:str('Kim (Lotte)'),plek:iv(3),uid:str(uid),tijd:now()},extra||{})})}).then(r=>r.status);
 t('ouder schrijft rijden in',await HU(o1.idToken,o1.localId,'ruil001'),200);
 t('ouder schrijft in met ruil true',await HU(o1.idToken,o1.localId,'ruil002',{ruil:{booleanValue:true}}),403);
 t('ouder schrijft wassen in',await HU(o1.idToken,o1.localId,'ruil003',{soort:str('was'),plek:iv(0)}),200);
 const RU=(tok,id,fields,m)=>mask('teamhulp','mb1_'+id,tok,fields,m);
 t('andere ouder neemt beurt over die niet is aangeboden',await RU(o2r.idToken,'ruil001',{uid:str(o2r.localId),naam:str('Bas (Fleur)'),ruil:{booleanValue:false},tijd:now()},['uid','naam','ruil','tijd']),403);
 t('andere ouder biedt beurt van ander aan',await RU(o2r.idToken,'ruil001',{ruil:{booleanValue:true},tijd:now()},['ruil','tijd']),403);
 t('ouder biedt eigen beurt aan',await RU(o1.idToken,'ruil001',{ruil:{booleanValue:true},tijd:now()},['ruil','tijd']),200);
 t('ouder wijzigt dag bij aanbieden',await RU(o1.idToken,'ruil001',{ruil:{booleanValue:true},w:str('2026-12-27'),tijd:now()},['ruil','w','tijd']),403);
 t('vreemde neemt aangeboden beurt over',await RU(o3.idToken,'ruil001',{uid:str(o3.localId),naam:str('X'),plek:iv(3),ruil:{booleanValue:false},tijd:now()},['uid','naam','plek','ruil','tijd']),403);
 t('andere ouder neemt over op naam van een ander',await RU(o2r.idToken,'ruil001',{uid:str(o3.localId),naam:str('X'),plek:iv(3),ruil:{booleanValue:false},tijd:now()},['uid','naam','plek','ruil','tijd']),403);
 t('andere ouder neemt over en laat aanbod staan',await RU(o2r.idToken,'ruil001',{uid:str(o2r.localId),naam:str('Bas (Fleur)'),plek:iv(4),ruil:{booleanValue:true},tijd:now()},['uid','naam','plek','ruil','tijd']),403);
 t('andere ouder neemt over en wijzigt soort',await RU(o2r.idToken,'ruil001',{uid:str(o2r.localId),naam:str('Bas (Fleur)'),soort:str('was'),ruil:{booleanValue:false},tijd:now()},['uid','naam','soort','ruil','tijd']),403);
 t('meldingen-taak leest aangeboden beurten',(await fetch(FS+ROOT+':runQuery',{method:'POST',headers:H(pa.idToken),body:JSON.stringify({structuredQuery:{from:[{collectionId:'teamhulp'}],limit:50}})})).status,200);
 t('andere ouder neemt aangeboden beurt over',await RU(o2r.idToken,'ruil001',{uid:str(o2r.localId),naam:str('Bas (Fleur)'),plek:iv(4),ruil:{booleanValue:false},tijd:now()},['uid','naam','plek','ruil','tijd']),200);
 t('oude eigenaar trekt aanbod in na overname',await RU(o1.idToken,'ruil001',{ruil:{booleanValue:false},tijd:now()},['ruil','tijd']),403);
 t('nieuwe eigenaar haalt beurt weg',(await fetch(FS+ROOT+'/teamhulp/mb1_ruil001',{method:'DELETE',headers:H(o2r.idToken)})).status,200);
 t('ouder biedt wasbeurt aan en trekt in',(await RU(o1.idToken,'ruil003',{ruil:{booleanValue:true},tijd:now()},['ruil','tijd']))===200&&(await RU(o1.idToken,'ruil003',{ruil:{booleanValue:false},tijd:now()},['ruil','tijd']))===200?200:403,200);
 // ouder: aanwezigheid voor het kind (eigen uid) en focus niet
 t('ouder meldt kind af',await AW(o1.idToken,'mb1','w202612261000',o1.localId,{naam:str('Lotte'),st:str('nee'),reden:str('Anders')}),200);
 // pushabo keuze
 const an=await sign({returnSecureToken:true});
 const AB=(extra)=>fetch(FS+ROOT+'/pushabo/'+an.localId,{method:'PATCH',headers:H(an.idToken),body:JSON.stringify({fields:Object.assign({sub:str('{"endpoint":"https://x"}'),teams:{arrayValue:{values:[str('mb1')]}},tijd:now()},extra||{})})}).then(r=>r.status);
 const lst=a=>({arrayValue:{values:a.map(str)}});
 t('abonnement met meldingenkeuze',await AB({keuze:lst(['wed','prik','rij'])}),200);
 t('abonnement met alleen prikbord',await AB({keuze:lst(['prik'])}),200);
 t('abonnement met onbekende keuze',await AB({keuze:lst(['spam'])}),403);
 t('abonnement met keuze als tekst',await AB({keuze:str('prik')}),403);
 t('abonnement met te veel keuzes',await AB({keuze:lst(['wed','prik','rij','wed'])}),403);
 t('abonnement zonder keuze (oude app)',await AB(),200);
}
