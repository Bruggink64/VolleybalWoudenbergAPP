# Browsercontroles, per onderwerp

Nieuwe controle voor een functie in de app? Maak hier een eigen bestand `<onderwerp>.js` in plaats van `tools/controle-pr.js` te verlengen.
`tools/controle-pr.js` laadt alles uit deze map vanzelf. De bestanden lopen tegelijk: open dus altijd een eigen venster.

```js
module.exports=async({b,url,blok,stap,alsTrainer})=>stap('clubscherm opent',async()=>{
 const c=await b.newContext({viewport:{width:390,height:844}});
 try{
  await c.route(blok,r=>r.abort());await c.addInitScript(alsTrainer);
  const p=await c.newPage();await p.goto(url);await p.waitForFunction(()=>window.__appKlaar,null,{timeout:30000});
  if(!await p.evaluate(()=>!!document.getElementById('v_home')))throw new Error('Home ontbreekt');
 }finally{await c.close();}
});
```

Beschikbaar: `b` (browser), `url`, `blok` (adressen van buiten), `stap(naam,functie)` (een fout maakt de controle rood), `alsTrainer`, `naar(p,tabblad)`, `fout(tekst)` en `info`.
Wacht liever op iets (`waitForSelector`, `waitForFunction`) dan een vaste tijd.
