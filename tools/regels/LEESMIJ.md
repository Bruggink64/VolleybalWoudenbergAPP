# Tests van de Firestore-regels, per onderwerp

Nieuwe tests voor `tools/firestore.rules`? Maak hier een eigen bestand `<onderwerp>.mjs` in plaats van `tools/test-regels.mjs` te verlengen.
Dat bestand laadt alles uit deze map vanzelf, op alfabet, en draait bij elke pull request.

```js
export default async function({t,sign,H,FS,ROOT,adm2}){
 const a=await sign({returnSecureToken:true});
 t('anoniem leest iets',(await fetch(FS+ROOT+'/iets/x',{headers:H(a.idToken)})).status,403);
}
```

Beschikbaar: `t(naam,kreeg,verwacht)`, `sign`, `commit`, `H(token)`, `P`, `FS`, `AU`, `ROOT`, `EIG` (eigenaar, regels gelden niet), `str`, `iv`, `now`, en de accounts `adm2` (beheerder), `tr2` (trainer) en `sp2` (speler).
Gebruik eigen document-id's en ruim op wat andere tests in de weg kan zitten.
