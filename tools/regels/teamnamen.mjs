// namenlijst per team: teamgenoten lezen alleen die, de meldingen-taak schrijft hem (tools/teamnamen.mjs)
import { namenPerTeam, teamnamen } from '../teamnamen.mjs';
export default async function({t,sign,H,FS,ROOT,AU,EIG,str,now}){
 const acc=async m=>{const a=await sign({email:m,password:'geheim123',returnSecureToken:true});await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:EIG,body:JSON.stringify({localId:a.localId,emailVerified:true})});
  return sign({email:m,password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');};
 const [sp,ou,vr]=await Promise.all(['tnsp@test.nl','tnou@test.nl','tnvr@test.nl'].map(acc)),pb=await sign({email:'push@test.nl',password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');
 const B=FS+ROOT,zet=(id,f)=>fetch(B+'/teamspeler/'+id,{method:'PATCH',headers:EIG,body:JSON.stringify({fields:{...f,tijd:now()}})});
 await zet('mb7_'+sp.localId,{team:str('mb7'),teamnaam:str('MB 7'),naam:str('Sam'),uid:str(sp.localId),status:str('ok'),rol:str('speler'),nr:str('7')});
 await zet('mb7_'+ou.localId,{team:str('mb7'),teamnaam:str('MB 7'),naam:str('Olga'),uid:str(ou.localId),status:str('ok'),rol:str('ouder'),kind:str('Anna')});
 await zet('mb7_wacht',{team:str('mb7'),teamnaam:str('MB 7'),naam:str('Wachter'),uid:str('wacht'),status:str('nieuw')});
 const lijst=async pad=>{const r=await fetch(B+'/'+pad+'?pageSize=300',{headers:H(pb.idToken)}),j=await r.json();if(j.error)throw new Error(j.error.message);return j.documents||[];};
 const draai=()=>teamnamen({FS:B,H:{...H(pb.idToken),'Content-Type':'application/json'},lijst});
 t('teamnamen: taak maakt lijsten',await draai()>0?1:0,1);
 const lees=async tok=>{const r=await fetch(B+'/teamnamen/mb7',{headers:H(tok)});return [r.status,r.ok?(await r.json()).fields.l.stringValue:''];};
 const [s1,l1]=await lees(sp.idToken);t('teamnamen: speler leest eigen team',s1,200);
 t('teamnamen: alleen voornaam, nummer en kind',l1,'[{"n":"Anna","k":1},{"n":"Sam","nr":"7"}]');
 t('teamnamen: ouder leest eigen team',(await lees(ou.idToken))[0],200);
 t('teamnamen: iemand anders leest niet',(await lees(vr.idToken))[0],403);
 t('teamnamen: speler leest aanmelding van ouder',(await fetch(B+'/teamspeler/mb7_'+ou.localId,{headers:H(sp.idToken)})).status,403);
 t('teamnamen: ouder leest eigen aanmelding',(await fetch(B+'/teamspeler/mb7_'+ou.localId,{headers:H(ou.idToken)})).status,200);
 t('teamnamen: speler vraagt alle teams op',(await fetch(B+'/teamnamen?pageSize=5',{headers:H(sp.idToken)})).status,403);
 t('teamnamen: speler schrijft',(await fetch(B+'/teamnamen/mb7',{method:'PATCH',headers:H(sp.idToken),body:JSON.stringify({fields:{l:str('[]'),tijd:now()}})})).status,403);
 t('teamnamen: tweede keer niets te wijzigen',await draai(),0);
 await fetch(B+'/teamspeler/mb7_'+ou.localId,{method:'DELETE',headers:EIG});await fetch(B+'/pushstatus/teamnamen',{method:'DELETE',headers:EIG});
 await draai();t('teamnamen: wie weg is, staat er niet meer in',(await lees(sp.idToken))[1],'[{"n":"Sam","nr":"7"}]');
 for(const x of ['mb7_'+sp.localId,'mb7_wacht'])await fetch(B+'/teamspeler/'+x,{method:'DELETE',headers:EIG});
 t('teamnamen: leeg zonder leden',Object.keys(namenPerTeam([])).length,0);
}
