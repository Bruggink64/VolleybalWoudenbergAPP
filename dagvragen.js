// dagvragen.js – de vragen van "Wie van ons?" en in welke ronde we zitten (december 2026). Gedeeld door de app (dagvraag.js) en de
// meldingentaak (tools/push-beheer.mjs), zodat iedereen op dezelfde dag dezelfde vraag heeft. Getest met tools/test-dagvraag.mjs.
// Alleen vragen waar je blij van wordt als jij het bent. Niets over uiterlijk, niveau, drank of relaties: jeugdteams doen ook mee.
// Een vraag erbij? Zet hem ergens in de lijst met een nieuw, uniek nummer. Verander of hergebruik een nummer nooit.
(function(g){
'use strict';
const L=[
['v1','Wie bel je als je om drie uur ’s nachts met pech staat?'],['v2','Wie redt de bal waar iedereen al op stond te klappen?'],['v3','Wie is altijd als eerste in de zaal?'],
['v4','Wie krijgt de hele bank aan het juichen?'],['v5','Wie zou je meenemen naar een onbewoond eiland?'],['v6','Wie blijft rustig bij 24-24?'],['v7','Wie onthoudt de verjaardag van iedereen?'],
['v8','Wie wint van iedereen met een spelletje op de telefoon?'],['v9','Wie heeft de beste muziek voor in de kleedkamer?'],['v10','Wie duikt voor elke bal, ook als hij uit gaat?'],['v11','Wie kan het beste een nieuw teamlid welkom heten?'],
['v12','Wie houdt het team bij elkaar?'],['v13','Wie zou een wedstrijd kunnen verslaan op televisie?'],['v14','Wie maakt de beste grap op het juiste moment?'],['v15','Wie wil je naast je in het veld als het spannend wordt?'],
['v16','Wie traint stiekem door in de vakantie?'],['v17','Wie wordt later zelf trainer?'],['v18','Wie heeft altijd iets lekkers bij zich?'],['v19','Wie geeft de mooiste high five?'],['v20','Wie kan een dag lang de baas van de club zijn?'],
['v21','Wie helpt altijd met het opruimen van de netten?'],['v22','Wie zou een quiz over volleybal winnen?'],['v23','Wie praat je er weer bovenop na een fout?'],['v24','Wie heeft de meeste energie na twee uur training?'],
['v25','Wie bedenkt het beste teamuitje?'],['v26','Wie zie je over tien jaar nog steeds in deze zaal?'],['v27','Wie slaat de bal op het plafond en lacht er zelf het hardst om?'],['v28','Wie houdt altijd de moed erin bij een achterstand?'],
['v29','Wie zou je een geheim vertellen?'],['v30','Wie bouwt van een kratje en een doek een tent?'],['v31','Wie zegt altijd precies wat het team nodig heeft?'],['v32','Wie heeft de coolste overwinningsdans?'],
['v33','Wie zou een marathon uitlopen zonder te trainen?'],['v34','Wie roept het hardst "los"?'],['v35','Wie is de beste wekker voor een wedstrijd om negen uur?'],['v36','Wie maakt van een slechte dag een goede?'],
['v37','Wie redt een groepsproject op de laatste avond?'],['v38','Wie kan alles repareren met tape?'],['v39','Wie zou je opstellen als het team een lied moet zingen?'],['v40','Wie ziet altijd wie er even hulp nodig heeft?'],
['v41','Wie weet de stand, ook als niemand meer telt?'],['v42','Wie zou het langst op één been kunnen staan?'],['v43','Wie kookt er voor het hele team?'],['v44','Wie neemt de bal die niemand durft?'],
['v45','Wie leert het snelst iets nieuws?'],['v46','Wie krijgt de scheidsrechter aan het lachen?'],['v47','Wie heeft het verhaal waar je naar blijft luisteren?'],['v48','Wie zou een escaperoom in een kwartier oplossen?'],
['v49','Wie gunt een ander altijd het laatste punt?'],['v50','Wie maakt de mooiste foto’s van het team?'],['v51','Wie is op een toernooi het langst wakker?'],['v52','Wie zou je kiezen als aanvoerder voor één dag?'],
['v53','Wie is het vrolijkst op maandag?'],['v54','Wie vindt altijd de weg, ook zonder telefoon?'],['v55','Wie verdient een standbeeld voor de sporthal?'],['v56','Wie geeft de fijnste pass van het team?']];
const TZ={timeZone:'Europe/Amsterdam'},DAG=864e5;
const dag=ms=>new Date(ms).toLocaleDateString('sv-SE',TZ).replace(/-/g,'');
const utc=d=>Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8));
const erbij=(d,n)=>new Date(utc(d)+n*DAG).toISOString().slice(0,10).replace(/-/g,'');
// de ronde van dag d loopt van 16:00 tot 16:00 de volgende dag, Nederlandse tijd
function ronde(ms){const u=+new Date(ms).toLocaleTimeString('en-GB',{...TZ,hour:'2-digit',hour12:false}).slice(0,2);const d=dag(ms);return u%24>=16?d:erbij(d,-1);}
const voor=d=>L[Math.floor(utc(d)/DAG)%L.length];
const tekst=q=>(L.find(x=>x[0]===q)||['',''])[1];
// mini's nooit; senioren tenzij een trainer het uitzet; jeugd pas als een trainer het aanzet. aan = true, false of null (niets ingesteld)
const mini=id=>/^(l|n|cmv)\d/.test(id);
const magTeam=(id,aan)=>!mini(id)&&(aan==null?/^(ds|hs|xr)\d/.test(id):aan===true);
const MIN=5; // zoveel spelers in de app zijn er nodig
const rij=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' en '+a[a.length-1];
// telt de stemmen van één team; namen = voornamen van de spelers (de rest telt niet mee). null = te weinig stemmen om iets te laten zien.
// Bij meer dan drie op gelijke hoogte is s leeg: het team was het niet eens. Wie geen stemmen kreeg, staat nergens.
function telling(stemmen,namen){
 const ok=stemmen.filter(x=>namen.includes(x.s));if(ok.length<3)return null;
 const m={},q={};ok.forEach(x=>{m[x.s]=(m[x.s]||0)+1;q[x.q]=(q[x.q]||0)+1;});
 const top=Math.max(...Object.values(m)),w=Object.keys(m).filter(n=>m[n]===top).sort((a,b)=>a.localeCompare(b,'nl'));
 return {s:w.length>3?'':rij(w),n:ok.length,q:Object.keys(q).sort((a,b)=>q[b]-q[a])[0]};
}
g.vvwDagvragen={L,ronde,voor,erbij,tekst,mini,magTeam,telling,MIN};
})(typeof window==='undefined'?globalThis:window);
