// Zoeken op steekwoorden in oefeningen (Mini's en Jeugd & Senioren).
// - zoekt in alle tekst (titel, leerlijn/thema, uitleg, verloop, aandachtspunten, variatie)
// - meerdere woorden: elke oefening moet ALLE woorden bevatten
// - hoofdletters en accenten maken niet uit; vervoegingen (blokken/blok) en kleine typfouten worden gevonden
// - beste treffers bovenaan: een treffer in de titel telt het zwaarst
// Gebruik: Zoek.run(vraag, lijst, velden) met velden(d) = [[gewicht, tekst], ...] (eerste veld = titel).
(function(){
const STOP=new Set('de het een en van op in met te voor naar aan of bij is die dat om je ze er zo als dan'.split(' '));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const WRE=/[\p{L}\p{N}]+/gu;
const woorden=s=>norm(s).match(WRE)||[];
const EIND=['tjes','jes','ers','ens','en','es','er','je','s','e'];
function stam(w){
 if(w.length>4)for(const e of EIND)if(w.endsWith(e)&&w.length-e.length>=3){w=w.slice(0,-e.length);break;}
 if(/([bdfgklmnprst])\1$/.test(w))w=w.slice(0,-1);
 return w;
}
// Damerau-Levenshtein met plafond (stopt zodra het te veel wordt)
function afstand(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 let p2=null,p=[...Array(b.length+1).keys()];
 for(let i=1;i<=a.length;i++){const c=[i];let rmin=i;
  for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
   if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);
   c[j]=v;if(v<rmin)rmin=v;}
  if(rmin>max)return max+1;p2=p;p=c;}
 return p[b.length];
}
// hoe goed past zoekwoord q (met stam qs) bij woord w in de tekst: 0 = niet
const MEM=new Map();
function past(q,qs,w){
 const k=q+'|'+w;let r=MEM.get(k);if(r!==undefined)return r;
 r=0;
 if(w===q)r=3;
 else if(q.length>=2&&w.startsWith(q))r=2.4;           // blok -> blokken, blokverdediging
 else if(q.length>=4&&stam(w)===qs)r=2.4;              // blokken -> blok
 else if(q.length>=4&&w.includes(q))r=1.6;             // verdediging -> blokverdediging
 else if(q.length>=5&&w[0]===q[0]){const max=q.length>=9?2:1;   // kleine typfout (eerste letter goed)
  if(afstand(q,w,max)<=max||(w.length>q.length&&afstand(q,w.slice(0,q.length),max)<=max)||(qs.length>=5&&afstand(qs,stam(w),max)<=max))r=1.1;}
 if(MEM.size>50000)MEM.clear();
 MEM.set(k,r);return r;
}
// per oefening de woorden per veld, opnieuw berekend als de tekst verandert
const CACHE=new WeakMap();
function index(d,velden){
 const v=velden(d),src=v.map(x=>x[1]||'').join('\u0001');
 let c=CACHE.get(d);
 if(!c||c.src!==src){c={src,v:v.map(([g,t])=>({g,t:String(t||''),w:[...new Set(woorden(t))]}))};CACHE.set(d,c);}
 return c;
}
function vraag(q){
 let t=woorden(q);const zonder=t.filter(w=>!STOP.has(w));if(zonder.length)t=zonder;
 return [...new Set(t)].map(w=>({q:w,qs:stam(w)}));
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// tekst met de gevonden woorden gemarkeerd
function mark(tekst,Q){
 tekst=String(tekst||'');if(!Q||!Q.length)return esc(tekst);
 let uit='',i=0;
 for(const m of tekst.matchAll(WRE)){const w=norm(m[0]);
  if(Q.some(o=>past(o.q,o.qs,w)>0)){uit+=esc(tekst.slice(i,m.index))+'<mark>'+esc(m[0])+'</mark>';i=m.index+m[0].length;}}
 return uit+esc(tekst.slice(i));
}
// kort stukje tekst rond de treffer (als de titel het niet al zegt)
function stukje(c,Q){
 let best=null;
 c.v.slice(1).filter(f=>f.g<3).forEach(f=>{   // leerlijn/thema-veld niet als stukje
  (f.t.match(/[^.!?\n]+[.!?]?/g)||[]).forEach(z=>{const ws=woorden(z);let n=0;
   Q.forEach(o=>{if(ws.some(w=>past(o.q,o.qs,w)>0))n++;});
   if(n&&(!best||n*f.g>best.s))best={s:n*f.g,z:z.trim()};});
 });
 if(!best)return '';
 let z=best.z;
 if(z.length>150){const ws=[...z.matchAll(WRE)].find(m=>Q.some(o=>past(o.q,o.qs,norm(m[0]))>0));
  const s=Math.max(0,(ws?ws.index:0)-50);z=(s?'… ':'')+z.slice(s,s+140).trim()+'…';}
 return mark(z,Q);
}
// zoek: geeft de lijst gesorteerd op relevantie terug, met d, score, titel (html) en stukje (html)
function run(q,lijst,velden){
 const Q=vraag(q);if(!Q.length)return null;
 const uit=[];
 lijst.forEach((d,volg)=>{
  const c=index(d,velden);let tot=0;
  for(const o of Q){let beste=0;
   for(const f of c.v)for(const w of f.w){const s=past(o.q,o.qs,w)*f.g;if(s>beste)beste=s;}
   if(!beste)return;tot+=beste;}
  const titel=c.v[0]?c.v[0].w:[];
  if(Q.every(o=>titel.some(w=>past(o.q,o.qs,w)>=2.4)))tot+=5;   // alle woorden in de titel: extra naar boven
  uit.push({d,score:tot,volg,c});
 });
 uit.sort((a,b)=>b.score-a.score||a.volg-b.volg);
 return uit.map(r=>{const tt=r.c.v[0]?r.c.v[0].t:'',inTitel=Q.every(o=>woorden(tt).some(w=>past(o.q,o.qs,w)>0));
  return {d:r.d,score:r.score,titel:mark(tt,Q),stukje:inTitel?'':stukje(r.c,Q)};});
}
window.Zoek={run,mark,norm};
})();
