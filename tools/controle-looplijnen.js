// tools/controle-looplijnen.js – zoekt in de Jeugd & Senioren-animaties naar wat je op stilstaande plaatjes niet ziet:
// NET = iemand loopt door het net (langs de paal is goed), BOTS = twee spelers lopen onderweg door elkaar heen. Ook tijdens het doordraaien.
// Gebruik: node tools/controle-looplijnen.js. Onder het net door mag, als de tekst dat zegt.
'use strict';
const path=require('path');
global.window={};const R=path.join(__dirname,'..');require(R+'/senioren.js');const SO=require(R+'/senioren-obj.js');
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let o=[];
for(const d of window.SEN){if(d.geenTek)continue;const team=['zes','eind'].includes(d.blok);
 const ac=d.p.filter(p=>!['#2dd4bf','#f87171'].includes(p[1])&&!SO.kind(d,p)&&!(p[0]==='P'&&p[1]==='#fb923c')).map(p=>p[0]);const ord=team||d.vast||d.allen?[]:(d.door||ac);const st=n=>d.p.find(p=>p[0]===n)[2][0];
 const dest={};ord.forEach((n,i)=>{dest[n]=i<ord.length-1?st(ord[i+1]):ord.length>1?[55,420]:st(n);});
 const T=d.p.filter(p=>!SO.kind(d,p)).map(p=>{const q=p[2];let v;if(q.length===4)v=dest[p[0]]?[...q,q[3],dest[p[0]]]:[...q,q[3],q[3]];else v=dest[p[0]]&&D(q[6],q[0])<8?[...q.slice(0,6),dest[p[0]]]:q.slice(0,7);return [p[0],v,q.length];});
 for(const [n,v,L] of T)for(let k=1;k<7;k++){const a=v[k-1]||v[v.length-1],b=v[k]||a;if((a[1]-340)*(b[1]-340)<0){const x=a[0]+(b[0]-a[0])*(340-a[1])/(b[1]-a[1]);if(x>95&&x<465)o.push(d.id+' NET '+n+' stap'+k+' x'+Math.round(x)+(k===6?' (doordraaien/terug)':''));}}
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)for(let k=1;k<6;k++){const A=T[i][1],B=T[j][1];const g=(v,k)=>v[Math.min(k,v.length-1)];let m=1e9;for(let u=0;u<=1;u+=.1){const f=(V)=>{const a=g(V,k-1),b=g(V,k);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];};m=Math.min(m,D(f(A),f(B)));}
  if(m<13){o.push(d.id+' BOTS '+T[i][0]+'/'+T[j][0]+' stap'+k+' '+Math.round(m));break;}}
}
const g={};o.forEach(x=>{const i=x.split(' ')[0];(g[i]=g[i]||[]).push(x.slice(i.length+1));});for(const i in g){const d=SEN2(i);console.log(i+' "'+d.t+'" '+g[i].join('; '));}
function SEN2(i){return window.SEN.find(d=>d.id===i);}
console.log(Object.keys(g).length+' oefeningen met een melding');
