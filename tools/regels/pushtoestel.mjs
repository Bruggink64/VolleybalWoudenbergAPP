// één document per toestel voor de meldingen: alleen de verzender (het vaste account) komt erbij, en alleen met geldige velden
export default async function({t,sign,H,FS,ROOT,EIG,str,adm2}){
 const inlog=m=>sign({email:m,password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword'),pb=await inlog('push@test.nl'),eigen=await sign({returnSecureToken:true});
 const L=a=>({arrayValue:{values:a.map(str)}}),pad=id=>FS+ROOT+'/pushtoestel/'+id,goed={sub:str('{}'),acc:str(''),res:str(''),soorten:L(['wed','nieuws']),volg:L(['ds1']),uit:L([]),akk:L([]),sug:L([]),spel:L([]),tijd:{timestampValue:new Date().toISOString()}};
 const zet=async(tok,f,id=eigen.localId)=>(await fetch(pad(id),{method:'PATCH',headers:H(tok),body:JSON.stringify({fields:{...goed,...f}})})).status,lees=async(tok,id=eigen.localId)=>(await fetch(pad(id),{headers:H(tok)})).status;
 t('pushtoestel: verzender maakt en leest',await zet(pb.idToken,{})+' '+await lees(pb.idToken),'200 200');
 for(const [n,tok] of [['het toestel zelf',eigen.idToken],['de beheerder',adm2.idToken]]){t('pushtoestel: '+n+' leest niet',await lees(tok),403);t('pushtoestel: '+n+' schrijft niet',await zet(tok,{}),403);}
 for(const [n,f] of [['naam erbij',{naam:str('Sam')}],['onbekende soort',{soorten:L(['wed','anders'])}],['te veel teams',{volg:L([...'abcdefghijk'])}],['te lang abonnement',{sub:str('x'.repeat(2001))}],['tijd als tekst',{tijd:str('nu')}]])t('pushtoestel: '+n+' mag niet',await zet(pb.idToken,f),403);
 // de verzender kijkt of een account beheerder is, maar kan de lijst niet opvragen of wijzigen
 const bh=FS+ROOT+'/beheerders/';await fetch(bh+'ptbeheer',{method:'PATCH',headers:EIG,body:JSON.stringify({fields:{naam:str('Test')}})});
 t('beheerders: verzender leest er één',(await fetch(bh+'ptbeheer',{headers:H(pb.idToken)})).status,200);
 t('beheerders: verzender krijgt geen lijst',(await fetch(bh.slice(0,-1),{headers:H(pb.idToken)})).status,403);
 t('beheerders: verzender schrijft niet',(await fetch(bh+'ptbeheer',{method:'PATCH',headers:H(pb.idToken),body:JSON.stringify({fields:{naam:str('X')}})})).status,403);
 for(const u of [bh+'ptbeheer',pad(eigen.localId)])await fetch(u,{method:'DELETE',headers:EIG});
}
