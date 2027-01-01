// je eigen voornaam verbeteren: bij je aanmelding, in de ranglijst en als trainer; nooit die van een ander en nooit iets anders erbij
export default async function({t,sign,H,FS,ROOT,AU,EIG,str,iv,now}){
 const acc=async m=>{const a=await sign({email:m,password:'geheim123',returnSecureToken:true});await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:EIG,body:JSON.stringify({localId:a.localId,emailVerified:true})});
  return sign({email:m,password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');};
 const [a,b]=await Promise.all(['ensp@test.nl','enan@test.nl'].map(acc)),B=FS+ROOT+'/';
 const eig=(pad,f)=>fetch(B+pad,{method:'PATCH',headers:EIG,body:JSON.stringify({fields:f})});
 const zet=async(tok,pad,f)=>(await fetch(B+pad+'?'+Object.keys(f).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:f})})).status;
 const ts='teamspeler/mb8_'+a.localId,lid={team:str('mb8'),teamnaam:str('MB 8'),uid:str(a.localId),rol:str('speler'),tijd:now()};
 await eig(ts,{...lid,naam:str('Irisvanewijk'),status:str('ok')});
 t('eigen naam: een ander wijzigt hem',await zet(b.idToken,ts,{naam:str('X'),was:str('Irisvanewijk')}),403);
 t('eigen naam: zonder vorige naam',await zet(a.idToken,ts,{naam:str('Iris')}),403);
 t('eigen naam: valse vorige naam',await zet(a.idToken,ts,{naam:str('Iris'),was:str('Sam')}),403);
 t('eigen naam: status erbij',await zet(a.idToken,ts,{naam:str('Iris'),was:str('Irisvanewijk'),status:str('nieuw')}),403);
 t('eigen naam: leeg',await zet(a.idToken,ts,{naam:str(''),was:str('Irisvanewijk')}),403);
 t('eigen naam: streep in de naam',await zet(a.idToken,ts,{naam:str('Iris|Sam'),was:str('Irisvanewijk')}),403);
 t('eigen naam: goed',await zet(a.idToken,ts,{naam:str('Irsi'),was:str('Irisvanewijk')}),200);
 t('eigen naam: tweede keer',await zet(a.idToken,ts,{naam:str('Iris'),was:str('Irisvanewijk|Irsi')}),200);
 // een trainer van het team maakt de naam gelijk aan de spelerslijst; een trainer van een ander team, een verkeerde 'was' of een ouder mag niet
 const c=await acc('entr@test.nl'),rc='rollen/'+c.localId,trainer=x=>eig(rc,{officieel:{booleanValue:true},naam:str('Mark'),teams:{arrayValue:{values:[str(x)]}},tijd:now()});
 await eig(ts,{...lid,naam:str('Alinebeukens'),status:str('ok')});await trainer('mb9');
 t('naam door trainer: ander team',await zet(c.idToken,ts,{naam:str('Aline'),was:str('Alinebeukens')}),403);
 await trainer('mb8');
 t('naam door trainer: valse vorige naam',await zet(c.idToken,ts,{naam:str('Aline'),was:str('Sam')}),403);
 t('naam door trainer: status erbij',await zet(c.idToken,ts,{naam:str('Aline'),was:str('Alinebeukens'),status:str('nee')}),403);
 t('naam door trainer: goed',await zet(c.idToken,ts,{naam:str('Aline'),was:str('Alinebeukens')}),200);
 await eig(ts,{...lid,rol:str('ouder'),kind:str('Anna'),naam:str('Oud'),status:str('ok')});
 t('naam door trainer: niet van een ouder',await zet(c.idToken,ts,{naam:str('Olga'),was:str('Oud')}),403);
 await fetch(B+rc,{method:'DELETE',headers:EIG});
 await eig(ts,{...lid,rol:str('ouder'),kind:str('Anna'),naam:str('Oud'),status:str('nieuw')});
 t('eigen naam: ouder die nog wacht',await zet(a.idToken,ts,{naam:str('Olga'),was:str('Oud')}),200);
 for(const c of ['spelscores','ouderscores']){const p=c+'/mb8_'+a.localId;
  await eig(p,{team:str('mb8'),uid:str(a.localId),naam:str('Irisvanewijk'),score:iv(5),dur:iv(9000),tijd:now()});
  t(c+': eigen naam',await zet(a.idToken,p,{naam:str('Iris')}),200);
  t(c+': naam van een ander',await zet(b.idToken,p,{naam:str('X')}),403);
  t(c+': naam en score',await zet(a.idToken,p,{naam:str('Ier'),score:iv(900)}),403);
  await fetch(B+p,{method:'DELETE',headers:EIG});}
 const r='rollen/'+a.localId;await eig(r,{officieel:{booleanValue:true},naam:str('Irisvanewijk'),teams:{arrayValue:{values:[str('mb8')]}},tijd:now()});
 t('rollen: eigen naam',await zet(a.idToken,r,{naam:str('Iris')}),200);
 t('rollen: naam van een ander',await zet(b.idToken,r,{naam:str('X')}),403);
 t('rollen: naam met extra team',await zet(a.idToken,r,{naam:str('Iris'),teams:{arrayValue:{values:[str('mb8'),str('ds1')]}}}),403);
 t('rollen: naam met officieel',await zet(b.idToken,'rollen/'+b.localId,{naam:str('X'),officieel:{booleanValue:true}}),403);
 for(const x of [ts,r])await fetch(B+x,{method:'DELETE',headers:EIG});
}
