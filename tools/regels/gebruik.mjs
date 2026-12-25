// tellen welke schermen gebruikt worden (gebruik.js): alleen +1 per keer, via een anoniem account; de beheerder leest
export default async function({t,sign,H,FS,ROOT,iv,adm2,tr2}){
 const stuur=async(ids,{n=1,rol='gast',zonder,extra,u}={})=>{u=u||await sign({returnSecureToken:true});const w=zonder?[]:[{update:{name:ROOT+'/limiet/'+u.localId,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:'g',setToServerValue:'REQUEST_TIME'}]}];
  ids.forEach(id=>w.push({update:{name:ROOT+'/gebruik/'+id,fields:extra||{}},updateMask:{fieldPaths:Object.keys(extra||{})},updateTransforms:[{fieldPath:rol,increment:iv(n)}]}));
  return (await fetch(FS+ROOT+':commit',{method:'POST',headers:H(u.idToken),body:JSON.stringify({writes:w})})).status;};
 const u=await sign({returnSecureToken:true}),acht=['home','mijn-over','meer','toto','rot','def','aanval','spel'].map(s=>'2026w52_'+s);
 t('gebruik: acht schermen tegelijk',await stuur(acht,{u}),200);
 t('gebruik: zelfde account binnen een minuut',await stuur(['2026w52_home'],{u}),403);
 t('gebruik: tweede toestel telt op',await stuur(['2026w52_home'],{rol:'speler'}),200);
 t('gebruik: nog een gast',await stuur(['2026w52_home']),200);
 t('gebruik: zonder limiet-stempel',await stuur(['2026w52_home'],{zonder:1}),403);
 t('gebruik: 5 tegelijk erbij',await stuur(['2026w52_home'],{n:5}),403);
 t('gebruik: aftrekken',await stuur(['2026w52_home'],{n:-1}),403);
 t('gebruik: onbekende rol',await stuur(['2026w52_home'],{rol:'jan'}),403);
 t('gebruik: extra veld met tekst',await stuur(['2026w52_home'],{extra:{naam:{stringValue:'Jan'}}}),403);
 t('gebruik: vreemd scherm',await stuur(['2026w52_Jan Jansen']),403);
 const L=tok=>fetch(FS+ROOT+'/gebruik/2026w52_home',{headers:H(tok)});
 t('gebruik: gast leest',(await L(u.idToken)).status,403);t('gebruik: trainer leest',(await L(tr2.idToken)).status,403);
 const r=await L(adm2.idToken),f=((await r.json()).fields)||{};t('gebruik: beheerder leest',r.status,200);t('gebruik: goed geteld',(f.gast||{}).integerValue+'/'+(f.speler||{}).integerValue,'2/1');
}
