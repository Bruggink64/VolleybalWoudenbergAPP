// Houdingen die in de uitleg staan: knielen, zitten, liggen, opdrukhouding, diep zakken, duiken en springen.
// Alleen de speler die onderwerp van de zin is krijgt de houding, en alleen zolang die stap duurt. Bij twijfel gebeurt er niets.
const kl=(x,a,b)=>Math.max(a,Math.min(b,x)),DT=1/60,TRN='#2dd4bf';
// [houding, herkenning]; de eerste treffer in een zin wint
const SOORT=[['spring',/\b(blok|aanvals)?spring(t|en)?\b|\b(blok|aanvals|knie|kikker)?sprong(en)?\b/g],['duik',/\bduikt?\b|\bduiken\b/g],
 ['kniel1',/\bop (één|een|de) knie(?![a-zë])(?! zitten)/g],['kniel',/\bop (de|je|zijn|haar|hun) knieën\b|\bgeknielde?\b/g],
 ['plank',/\bin de plank\b|\bplank tegenover\b|\bopdrukhouding\b/g],['rug',/\bop de rug\b(?! (van|af))/g],['buik',/\b(op|plat op) (de|je|zijn|haar|hun) buik\b(?! over)/g],
 ['lig',/\b(gaat|gaan|ga) [^.,;]{0,40}\bliggen\b|\bliggend\b|\bligt op de grond\b/g],['zit',/\bzittend\b|\b(gaat|gaan|ga) [^.,;]{0,25}\bzitten\b|\bzit(ten)? op de (bank|stoel)\b|\bzitten:|\ber zelf op zitten\b|\bzit met de ogen\b/g],
 ['hurk',/\bgehurkt\b|\bzit (stabiel|laag)\b|\bzakt (diep|door)\b|\bsquats?\b/g]];
const NIET=/^(\d+\. |stap \d+: )?(welk|als |kan |variant|volgende ronde|wissel af|gewonnen)|\?|^[^,]*\b(laatst is|kwijt is)|pakt een kaart|sprong(ballen|bal|service|float)|voorsprong|volgende rondes|mag niet|najagen|na twee sprong|laag rond|op de knie zitten|van de rug af/i;
const ONTKEN=/\b(niet|zonder|geen)\b[^,.]{0,22}$/i,DING=/\b(ballen|bal|pass|ze|ruimte|pionnen|pion)\b [^,.;]{0,18}$/i,GROEP=/\b(iedereen|allemaal|alle (drie|vier|spelers)|beide(n| spelers)?|drietal|tweetal|de spelers|blokkeerders|keepers|spelers|samen|team|nummers \d)\b/i;
const VZ=/\b(naar|op|tegen|van|voor|bij|achter|langs|aan|met|door|tussen|richting|over|om|dan|als|onder|naast)\s+(de |het )?$/i,ALG=/\b(de|die|deze|het|een|kind) (volgende |geknielde |speler|blokkeerder|middenblokker|aanvaller|aanvallers|spelverdeler|passer|verdediger|eerste|keeper|dekking|\d)|\b(hij|zij|je|wie|andere)\b/i;
const trainer=a=>String(a.it.color).toLowerCase()===TRN||/^(T|TR|TRN)$/i.test(a.it.label||a.it.tag||'');
const naam=a=>{const l=String(a.it.label||a.it.tag||'');return {SV:'SV|[Ss]pelverdeler|[Ss]etter',LIB:'LIB|[Ll]ibero',MID:'MID|[Mm]iddenblok(ker|keerder)',MB:'MB|[Mm]iddenblok(ker|keerder)'}[l.toUpperCase()]||(String(a.it.color).toLowerCase()===TRN?'[Tt]rainer|TRN'+(l?'|'+l.replace(/[^\w]/g,'\\$&'):''):l.replace(/[^\w]/g,'\\$&'));};
export function springOp(a,t,tijd,d=.3,h=.45){const s={a:t-d,b:t+d+.04,top:t+.02,h};a.spr.push(s);a.spr.sort((p,q)=>p.a-q.a);const L=s.b-s.a;for(let j=Math.max(0,Math.round(s.a/DT));j<=Math.min(tijd.length-1,Math.round(s.b/DT));j++){const u=(tijd[j]-s.a)/L;a.l[j]=Math.max(a.l[j],4*h*u*(1-u));}return s;}
// vult per speler a.st (houdingen met sterkte per beeld), a.duik en a.wens (sprongen die in de tekst staan)
export function standen(model,S,tijd,T,naarF){const N=tijd.length,cap=model.stapTekst||model.cap;S.forEach(a=>{a.st=[];a.duik=[];a.wens=[];});if(!cap)return;
 const mini=!!model.mini,stap=[];for(let i=0;i<N;i+=3){const c=String(cap(kl(naarF(tijd[i]),0,.999))||''),l=stap[stap.length-1];if(l&&l.c===c)l.t1=tijd[i];else stap.push({c,t0:tijd[i],t1:tijd[i]});}
 const weg=(a,s)=>{let l=0;for(let i=Math.round(s.t0/DT)+6;i<=s.t1/DT;i+=6)l+=Math.hypot(a.x[i]-a.x[i-6],a.z[i]-a.z[i-6]);return l;};
 const L=[];let L0='';
 for(const s of stap){if(!s.c||/terug naar de begin/i.test(s.c)||s.t1-s.t0<.5)continue;const sp=S.filter(a=>a.zie[Math.round((s.t0+s.t1)/2/DT)]&&!trainer(a));
  const vorig=L0;L0=s.c.replace(/^(\d+\.|Stap \d+:) */,'');const dubbel=vorig===L0;
  for(const z0 of s.c.replace(/^(\d+\.|Stap \d+:) */,'').split(/[.;!](?= |$)/)){const z=z0.replace(/^[^?]*\? /,' ');if(!z.trim()||NIET.test(z.trim()))continue;const had=new Set();
   for(const [k,re] of SOORT)for(const m of z.matchAll(re)){if(k==='lig'&&(had.has('rug')||had.has('buik'))||k==='buik'&&had.has('rug'))continue;const voor=z.slice(0,m.index),na=z.slice(m.index+m[0].length);
    if(ONTKEN.test(voor)||k==='spring'&&/spring(t|en)$/.test(m[0])&&/^ op\b(?! (pos|de|het|één))/i.test(na)||k==='kniel'&&/handen en $/.test(voor)||k==='spring'&&(/^ (weg|terug|van|op de rug|over de|door)/.test(na)&&/springt?$/.test(m[0])&&DING.test(voor)||DING.test(voor)&&/springt$/.test(m[0]))||k==='duik'&&/(onder het net|naast|^ ?bal)/.test(na.slice(0,40)))continue;
    had.add(k);
    // onderwerp: de laatste naam voor het werkwoord, anders de eerste naam vlak erna
    const wie=[];for(const a of S){const q=naam(a);if(!q)continue;const r=new RegExp('(^|[^\\w])('+q+')(?![\\w])','g');let g;while(g=r.exec(z)){const p=g.index+g[1].length,eind=p+g[2].length;if(z[p-1]==='('||VZ.test(z.slice(0,p)))continue;wie.push({a,p,eind});}}
    let L1=wie.filter(w=>w.eind<=m.index).sort((u,v)=>v.p-u.p),doe=null;
    // het blok springt al vanzelf mee met de aanval
    if(k==='spring'&&/blok(kers)?\)? ?$|buitenblok\w* $/.test(voor)&&!/middenblok\w* $/.test(voor))continue;
    const al=ALG.exec(voor.slice(L1[0]?L1[0].eind:0)),gr=GROEP.exec(voor),team=[...voor.matchAll(/\bteam ([A-Z])\b/gi)].pop(),haak=/(\w+) \($/.exec(voor)||/(\w+), die [^,]*$/.exec(voor),eerst=/^\s*(weer |nu |en |daarna )*(lig|ga|spring|duik|pak|zit|glij)\b/i.test(z)||/\b(ga|en duik|en lig)\b/i.test(voor.slice(-25)+m[0])||/^\s*"?\w+!?"?: (duik|spring)/i.test(z);
    if(haak&&S.some(a=>a.it.label===haak[1]||a.it.tag===haak[1]))doe=S.filter(a=>(a.it.label||a.it.tag)===haak[1]);
    else if(team&&sp.some(a=>String(a.it.label||a.it.tag||'').startsWith(team[1].toUpperCase())))doe=sp.filter(a=>String(a.it.label||a.it.tag||'').startsWith(team[1].toUpperCase()));
    else if(L1.length&&!(gr&&gr.index>L1[0].p)&&!al){doe=[L1[0].a];for(let q=1;q<L1.length;q++)if(/^( en |, )$/.test(z.slice(L1[q].eind,L1[q-1].p)))doe.push(L1[q].a);else break;}
    else if(gr||/^\s*(tegelijk|samen)/.test(na)||/samen $/.test(voor)){const K=/keepers/i.test(voor)?sp.filter(a=>/^K/.test(a.it.label||a.it.tag||'')):[];
     doe=K.length?K:/beide/i.test(gr?gr[0]:'')&&sp.length>2?sp.length===4&&mini?sp:sp.filter(a=>/^[AB]$/.test(a.it.label||a.it.tag||'')):sp.length>4&&!mini&&!/iedereen|allemaal|alle/i.test(voor)?[]:sp;}
    else if(!al){const v=wie.filter(w=>w.p>=m.index&&w.p-m.index-m[0].length<22).sort((u,w)=>u.p-w.p);if(v.length&&/t$|end$/.test(m[0]))doe=[v[0].a];}
    if(!doe){ // geen naam: wie in deze stap in beweging is
     const d=sp.map(a=>[weg(a,s),a]).filter(v=>v[0]>.6).sort((u,v)=>v[0]-u[0]);doe=eerst?(d.length?d.map(v=>v[1]):sp.length<=4?sp:null):/blok\w*sprong/i.test(m[0])&&!d.length?sp.filter(a=>a.nd[Math.round((s.t0+s.t1)/2/DT)]<1.5).slice(0,2):d.length&&d.length<=3?d.map(v=>v[1]):d.length&&al?[d[0][1]]:sp.length===1?sp:null;
     if(doe&&al&&!/en$/.test(m[0]))doe=doe.slice(0,1);}
    if(!doe||!doe.length)continue;
    const aantal=/\b(tien keer|drie|3) /.test(voor.slice(-12)+m[0]+na.slice(0,3))?3:/\btwee /.test(voor.slice(-7))?2:1;
    if(doe.length>1&&!/en$|sprong|liggend|zittend|knie|buik|rug|samen|tegelijk/.test(m[0])&&!gr&&!eerst&&!team&&L1.length===0)doe=doe.slice(0,1);
    for(const a of doe)L.push({a,z,dubbel,zt:/op zitten|op de bal/.test(z)&&k==='zit'?.2:0,k:k==='lig'?(/vang|gooi|speelt/.test(z)?'rug':'buik'):k,t0:s.t0,t1:s.t1,n:aantal,blok:/bloksprong|blok/.test(z),bank:/op de (bank|stoel)/.test(z),samen:doe.length>1});}}}
 for(const e of L){const a=e.a;
  if(e.k==='spring'){if(!a.wens.some(w=>w.t0===e.t0))a.wens.push(e);continue;}
  if(e.k==='duik'){if(!a.duik.some(w=>w.t0===e.t0)&&!trainer(a))a.duik.push(e);continue;}
  const v=a.st.find(w=>w.k===e.k&&e.t0-w.t1<2.6);if(v){v.t1=Math.max(v.t1,e.t1);continue;}a.st.push(e);}
 for(const a of S)for(const e of a.st)e.w=sterkte(a,e.t0-.2,e.t1+(e.k==="hurk"?0:/\b(gaat|gaan|ga)\b/.test(e.z)?1.9:.55),tijd);}
function sterkte(a,t0,t1,tijd){const N=tijd.length,w=new Float32Array(N);for(let i=0;i<N;i++)w[i]=tijd[i]>=t0&&tijd[i]<=t1&&a.v0[i]<.6&&a.l[i]<.03?1:0;
 // een houding korter dan een halve seconde leest niet: weglaten
 for(let i=0,s=-1;i<=N;i++){if(i<N&&w[i]&&s<0)s=i;if((i===N||!w[i])&&s>=0){if(i-s<36)w.fill(0,s,i);s=-1;}}
 for(let k=0;k<2;k++){const q=Float32Array.from(w),r=12;let s=0;for(let i=-r;i<=r;i++)s+=q[kl(i,0,N-1)];for(let i=0;i<N;i++){w[i]=s/(2*r+1);s+=q[Math.min(N-1,i+r+1)]-q[Math.max(0,i-r)];}}
 // half gaan zitten of liggen is lelijker dan blijven staan
 if(Math.max(...w)<.8)w.fill(0);return w;}
// de duik zelf: bij het balcontact, of zonder bal aan het eind van de loopweg
export function duikOp(a,e,t,tijd){e.t=t;e.w=Float32Array.from(tijd,x=>{const s=x-t,u=(p,q,y)=>{y=kl((y-p)/(q-p),0,1);return y*y*(3-2*y);};return u(-.42,.02,s)*(1-u(.6,1.35,s));});e.k='duik';a.st.push(e);}
export const aankomst=(a,e)=>{let l=0;const q=[];for(let i=Math.round(e.t0/DT);i<Math.min(a.x.length-1,e.t1/DT);i++){l+=Math.hypot(a.x[i+1]-a.x[i],a.z[i+1]-a.z[i]);q.push(l);}if(l<.5)return e.t0+Math.min(1,(e.t1-e.t0)*.45);return e.t0+q.findIndex(v=>v>l*.9)*DT;};
// [afstand voor het lijf, hoogte] van de bal per houding
export const RAAK={kniel:{pass:[.6,.5],set:[.17,1.62],vang:[.42,.78],hou:[.34,.72]},kniel1:{pass:[.6,.55],set:[.17,1.62],vang:[.42,.8],hou:[.34,.76]},zit:{pass:[.55,.55],set:[.16,1.2],vang:[.42,.62],hou:[.32,.52]},
 rug:{pass:[-.28,.66],set:[-.3,.68],vang:[-.24,.62],hou:[-.16,.38]},buik:{pass:[.7,.34],set:[.62,.42],vang:[.7,.24],hou:[.66,.16]},plank:{pass:[.9,.2],set:[.9,.2],vang:[.9,.2],hou:[.9,.14]},duik:{pass:[1.3,.36],set:[1.3,.42],vang:[1.3,.3],hou:[1.0,.2]}};
// de stand van het lichaam, in maten van een speler van gewone lengte:
// heup [hoogte, naar voren], kanteling heup en borst, voeten [zij, hoogte, voor, kanteling], kant van de knie, handen in rust [zij, hoogte, voor], richting vingers, handpalm
export const POSE={
 kniel:{h:[.5,0],q:[.04,.05],v:[[.11,.075,-.37,2.95],[.11,.075,-.37,2.95]],p:[0,0,1],a:[.24,.62,.22],f:[0,-.7,.7],m:[-.4,-.5,-.6]},
 kniel1:{h:[.5,0],q:[.04,.05],v:[[.13,.08,.36,0],[.1,.075,-.37,2.95]],p:[0,.25,1],a:[.22,.66,.24],f:[0,-.6,.8],m:[-.4,-.6,-.6]},
 zit:{h:[.14,0],q:[-.12,.22],v:[[.15,.08,.56,0],[.15,.08,.56,0]],p:[0,1,.15],a:[.2,.5,.36],f:[0,-.3,1],m:[-.2,-1,-.2]},
 rug:{h:[.13,.3],q:[-1.5,.06],v:[[.12,.08,.82,0],[.12,.08,.82,0]],p:[0,1,.2],a:[.33,.07,.12],f:[.1,0,1],m:[0,-1,0]},
 buik:{h:[.14,-.25],q:[1.5,-.16],v:[[.11,.08,-1.06,2.9],[.11,.08,-1.06,2.9]],p:[0,-1,0],a:[.28,.05,.62],f:[-.2,0,1],m:[0,-1,0]},
 plank:{h:[.42,-.2],q:[1.26,0],v:[[.1,.12,-1.0,1.35],[.1,.12,-1.0,1.35]],p:[0,-1,.2],a:[.22,.05,.36],f:[-.1,0,1],m:[0,-1,0]},
 duik:{h:[.15,.3],q:[1.46,-.2],v:[[.13,.14,-.5,2.75],[.13,.14,-.5,2.75]],p:[0,-1,0],a:[.25,.07,1.1],f:[-.1,0,1],m:[0,-1,0]}};
