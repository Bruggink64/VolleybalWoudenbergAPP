// Live Net-duik-duel (live.js): uitnodiging in Firestore (liveduel) en de kamer in de Realtime Database (tools/database.rules.json)
export default async function({t,sign,H,FS,ROOT,AU,EIG,str,iv,now}){
 const B=FS+ROOT,acc=async m=>{const a=await sign({email:m,password:'geheim123',returnSecureToken:true});await fetch(AU+'projects/vv-woudenberg-trainersapp/accounts:update',{method:'POST',headers:EIG,body:JSON.stringify({localId:a.localId,emailVerified:true})});
  return sign({email:m,password:'geheim123',returnSecureToken:true},'accounts:signInWithPassword');};
 const [a,b,c,ou]=await Promise.all(['lva@test.nl','lvb@test.nl','lvc@test.nl','lvo@test.nl'].map(acc));
 const eig=(pad,f)=>fetch(B+'/'+pad,{method:'PATCH',headers:EIG,body:JSON.stringify({fields:f})}).then(r=>{if(!r.ok)throw new Error(pad+' '+r.status);});
 const club=(u,naam,team,rol)=>eig('spelclub/'+u.localId,{uid:str(u.localId),naam:str(naam),team:str(team),tnaam:str(team.toUpperCase()),rol:str(rol),score:iv(20),tijd:now()});
 await club(a,'Ada','ds7','speler');await club(b,'Bo','l47','speler');await club(ou,'Olga','mb7','ouder');
 const nodig=(u,x)=>fetch(B+'/liveduel/'+a.localId,{method:'PATCH',headers:H(u.idToken),body:JSON.stringify({fields:{a:str(a.localId),b:str(b.localId),an:str('Ada'),bn:str('Bo'),tn:str('DS7'),tijd:now(),...x}})}).then(r=>r.status);
 const q=(u,w)=>fetch(B+':runQuery',{method:'POST',headers:H(u.idToken),body:JSON.stringify({structuredQuery:{from:[{collectionId:'liveduel'}],where:{fieldFilter:{field:{fieldPath:'b'},op:'EQUAL',value:str(w)}},limit:5}})}).then(r=>r.status);
 const wis=u=>fetch(B+'/liveduel/'+a.localId,{method:'DELETE',headers:H(u.idToken)}).then(r=>r.status);
 t('live: onder een andere naam',await nodig(a,{an:str('Cas')}),403);t('live: ander team erbij',await nodig(a,{tn:str('HS1')}),403);t('live: andere naam voor de genodigde',await nodig(a,{bn:str('Sukkel')}),403);t('live: extra veld',await nodig(a,{x:str('y')}),403);
 t('live: namens een ander',await nodig(c,{}),403);t('live: iemand die niet op de lijst staat',await nodig(a,{b:str(c.localId),bn:str('Cas')}),403);t('live: tegen jezelf',await nodig(a,{b:str(a.localId),bn:str('Ada')}),403);
 t('live: een ouder uitnodigen',await nodig(a,{b:str(ou.localId),bn:str('Olga')}),200);t('live: iemand van een ander team',await nodig(a,{}),200);
 t('live: genodigde ziet hem',await q(b,b.localId),200);t('live: een ander niet',await q(c,b.localId),403);t('live: een ander wist hem niet',await wis(c),403);t('live: genodigde wist hem',await wis(b),200);
 // ---- de kamer ----
 const R='http://127.0.0.1:9000/live/'+a.localId,NS='ns=vv-woudenberg-trainersapp-default-rtdb',db=(u,m,pad,data)=>fetch(R+(pad?'/'+pad:'')+'.json?'+NS+(m==='GET'?'':'&x-http-method-override='+m)+(u?'&auth='+u.idToken:''),m==='GET'?{}:{method:'POST',body:JSON.stringify(data)}).then(r=>r.status),nu={'.sv':'timestamp'};
 const s1='1/a/0';
 t('kamer: zonder account',await db(null,'PUT','',{b:b.localId,m:nu}),401);t('kamer: van een ander maken',await db(b,'PUT','',{b:b.localId,m:nu}),401);t('kamer: tegen jezelf',await db(a,'PUT','',{b:a.localId,m:nu}),401);t('kamer: extra gegevens',await db(a,'PUT','',{b:b.localId,m:nu,naam:'Ada'}),401);
 t('kamer: maken',await db(a,'PUT','',{b:b.localId,m:nu}),200);t('kamer: genodigde leest',await db(b,'GET',''),200);t('kamer: buitenstaander leest niet',await db(c,'GET',''),401);t('kamer: alles lezen',await fetch('http://127.0.0.1:9000/live.json?'+NS+'&auth='+a.idToken).then(r=>r.status),401);
 t('kamer: klok',await db(b,'PUT','in/b',nu),200);t('kamer: verkeerde klok',await db(b,'PUT','in/b',5),401);t('kamer: klok van de ander',await db(b,'PUT','in/a',nu),401);
 t('kamer: klaar',await db(b,'PATCH','',{'k/b':1}),200);t('kamer: genodigde start niet',await db(b,'PATCH','',{st:{r:1,z:5,t:Date.now()+3500}}),401);t('kamer: start te ver weg',await db(a,'PATCH','',{st:{r:1,z:5,t:Date.now()+60000}}),401);t('kamer: start',await db(a,'PATCH','',{st:{r:1,z:5,t:Date.now()+3500}}),200);
 t('kamer: twee tikken tegelijk',await db(a,'PATCH','',{['p/'+s1]:'0,229,0,0','p/1/a/1':'90,210,1,0'}),200);t('kamer: tik wijzigen',await db(a,'PATCH','',{['p/'+s1]:'0,100,0,0'}),401);t('kamer: tik van de ander',await db(a,'PATCH','',{'p/1/b/0':'0,229,0,0'}),401);
 t('kamer: setstand uitwisselen',await db(a,'PATCH','',{'k/a':1,'p/999/a/0':'9999,0,9999,0'}),200);
 t('kamer: rare tik',await db(b,'PATCH','',{'p/1/b/0':'hallo'}),401);t('kamer: buitenstaander tikt',await db(c,'PATCH','',{'p/1/b/0':'0,229,0,0'}),401);t('kamer: genodigde tikt',await db(b,'PATCH','',{'p/1/b/0':'0,229,0,0'}),200);
 t('kamer: uitdager vervangt hem halverwege',await db(a,'PUT','',{b:c.localId,m:nu}),401);t('kamer: genodigde stopt',await db(b,'PUT','weg/b',true),200);t('kamer: genodigde wist niet',await db(b,'DELETE','',null),401);t('kamer: uitdager ruimt op',await db(a,'DELETE','',null),200);
}
