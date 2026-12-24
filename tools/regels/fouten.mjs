// automatische foutmeldingen (foutmelder.js): tellers ophogen via een anoniem account, alleen de beheerder leest en wist
export default async function({t,sign,H,FS,ROOT,str,iv,adm2,tr2}){
 const F0={fout:str('TypeError: x is undefined'),plek:str('app.js:12:34'),versie:str('1.82.0'),scherm:str('mijn'),toestel:str('iphone'),browser:str('Safari 26 als app')};
 const plus=(k,n)=>({fieldPath:k,increment:iv(n)});
 const FM=async(o={})=>{const u=o.u||await sign({returnSecureToken:true}),f={...F0,...(o.f||{})},id=o.id||'0123456789abcdef',tt=o.tel||f.toestel.stringValue;
  const w=[];if(!o.zonder)w.push({update:{name:ROOT+'/limiet/'+u.localId,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:'f',setToServerValue:'REQUEST_TIME'}]});
  w.push({update:{name:ROOT+'/fouten/'+id,fields:f},updateMask:{fieldPaths:Object.keys(f)},updateTransforms:[plus('n',o.n||1),plus('toestellen.'+tt,o.tn||1),{fieldPath:'laatst',setToServerValue:'REQUEST_TIME'}]});
  return (await fetch(FS+ROOT+':commit',{method:'POST',headers:H(u.idToken),body:JSON.stringify({writes:w})})).status;};
 const u1=await sign({returnSecureToken:true});
 t('fout: zonder limiet-stempel',await FM({zonder:1}),403);
 t('fout: eerste melding',await FM({u:u1}),200);
 t('fout: hetzelfde account binnen 10 s',await FM({u:u1}),403);
 t('fout: zelfde fout, ander toestel telt op',await FM({f:{toestel:str('windows'),browser:str('Chrome 143')}}),200);
 t('fout: zelfde fout, weer een iPhone',await FM(),200);
 t('fout: teller met 5 tegelijk',await FM({n:5}),403);
 t('fout: toestelteller met 5 tegelijk',await FM({tn:5}),403);
 t('fout: teller van een ander toestel',await FM({tel:'mac'}),403);
 t('fout: nieuwe melding begint niet bij 1',await FM({id:'aaaaaaaaaaaaaaaa',n:7}),403);
 t('fout: tekst van een bestaande fout wijzigen',await FM({f:{fout:str('anders')}}),403);
 t('fout: extra veld (naam)',await FM({f:{naam:str('Jan')},id:'bbbbbbbbbbbbbbbb'}),403);
 t('fout: te lange tekst',await FM({f:{fout:str('x'.repeat(201))},id:'bbbbbbbbbbbbbbbb'}),403);
 t('fout: onbekend toestel',await FM({f:{toestel:str('jan')},id:'bbbbbbbbbbbbbbbb'}),403);
 t('fout: vreemd id',await FM({id:'jan'}),403);
 const FU=FS+ROOT+'/fouten/0123456789abcdef';
 t('fout: anoniem leest',(await fetch(FU,{headers:H(u1.idToken)})).status,403);
 t('fout: trainer leest',(await fetch(FU,{headers:H(tr2.idToken)})).status,403);
 t('fout: trainer wist',(await fetch(FU,{method:'DELETE',headers:H(tr2.idToken)})).status,403);
 {const r=await fetch(FS+ROOT+'/fouten?pageSize=300&orderBy=laatst%20desc',{headers:H(adm2.idToken)}),d=((await r.json()).documents||[])[0]||{fields:{}},m=d.fields.toestellen?d.fields.toestellen.mapValue.fields:{};
  t('fout: beheerder ziet lijst',r.status,200);t('fout: samen geteld',+((d.fields.n||{}).integerValue||0),3);t('fout: iPhones geteld',+((m.iphone||{}).integerValue||0),2);}
 t('fout: beheerder wist',(await fetch(FU,{method:'DELETE',headers:H(adm2.idToken)})).status,200);
}
