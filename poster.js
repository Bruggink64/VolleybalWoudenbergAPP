// poster.js – Deelbare clubposters (Matchday, Uitslag en Opstelling) in VV Woudenberg zwart-gele stijl (december 2026).
// Tekent op een <canvas> (1080×1350, 4:5 voor WhatsApp en Instagram; Matchday en Uitslag ook als story 1080×1920, 9:16) met het clublogo uit de kop en Barlow Condensed / Poppins.
// Opent eerst een voorbeeldvenster met "Deel afbeelding" (Web Share API met bestand) en "Download PNG".
(function(){
'use strict';
const esc=VVW.esc;
const W=1080,ZWART='#0b0c0e',KAART='#14171d';
const GEEL='#ffd100';
// hoogte en marge boven: 4:5 = 1350 / 72; story 9:16 = 1920 / 230 (Instagram en WhatsApp leggen boven en onder ~250 px eigen knoppen over de story)
let H=1350,TOP=72,STORY=false;
function formaat(f){STORY=f==='story';H=STORY?1920:1350;TOP=STORY?230:72;}
const RKLEUR={SV:'#38bdf8',DIA:'#fb7185',PL1:'#ffd100',PL2:'#fbbf24',MID1:'#c084fc',MID2:'#a78bfa',LIB:'#34d399'};
const RNAAM={SV:'Spelverdeler',DIA:'Diagonaal',PL1:'Passer-loper',PL2:'Passer-loper',MID1:'Midden',MID2:'Midden',LIB:'Libero'};

let logoP=null,dlg=null;
function laadLogo(){
 if(logoP)return logoP;
 logoP=new Promise(ok=>{
  const el=document.querySelector('header img.logo');
  if(!el||!el.src){ok(null);return;}
  const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=el.src;
 });
 return logoP;
}
async function wachtFonts(){try{if(document.fonts&&document.fonts.ready)await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,600))]);}catch(e){}}

function rr(g,x,y,w,h,r){
 const k=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+k,y);g.arcTo(x+w,y,x+w,y+h,k);
 g.arcTo(x+w,y+h,x,y+h,k);g.arcTo(x,y+h,x,y,k);g.arcTo(x,y,x+w,y,k);g.closePath();
}
function kortTeam(s){
 const HM=window.HM;if(!s)return '';
 if(HM&&HM.isWb(s))return 'Woudenberg '+HM.teamVan(s);
 if(HM&&HM.isX(s))return HM.teamVan(s);
 return String(s).replace(/^volleybalvereniging\s+/i,'').trim();
}
function regels(g,tekst,maxW,maxL){
 const ws=String(tekst||'').split(/[ \t\n]+/).filter(Boolean),out=[];let cur='';
 ws.forEach(w=>{const test=cur?cur+' '+w:w;if(g.measureText(test).width<=maxW||!cur)cur=test;else{out.push(cur);cur=w;}});
 if(cur)out.push(cur);
 if(out.length>maxL){out.length=maxL;out[maxL-1]=out[maxL-1].replace(/.{1,3}$/,'…');}
 return out;
}

// ---- Elke poster uniek: een vaste berekening op de wedstrijd (geen AI, geen internet) bepaalt stijl, vlakverdeling, tint, hoeken en de veren van de haan.
// Dezelfde wedstrijd geeft steeds dezelfde poster; "Andere poster" telt schud op en geeft weer een nieuwe. ----
function hash(str){let h=2166136261;str=String(str);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const tus=(r,a,b)=>a+r()*(b-a);
const vlak=(g,p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();};
const stip=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
const BG={
 strepen(g,r){ // schuine shirt-strepen + gele banen
  const st=tus(r,20,46),hel=tus(r,-.6,.6),sp=r()<.5;
  g.strokeStyle='rgba(255,255,255,.035)';g.lineWidth=tus(r,2,6);
  for(let x=-H;x<W+H;x+=st){g.beginPath();g.moveTo(x,0);g.lineTo(x+H*hel,H);g.stroke();}
  g.fillStyle=GEEL;if(sp){g.translate(W,0);g.scale(-1,1);}
  let x=tus(r,20,70);const n=2+Math.floor(r()*3),h=tus(r,220,420);
  for(let i=0;i<n;i++){const b=tus(r,10,46);g.globalAlpha=i?tus(r,.25,.7):1;vlak(g,[x,0,x+b,0,x+b-h*.38,h,x-h*.38,h]);x+=b+tus(r,10,26);}
  g.globalAlpha=.85;const bx=W-tus(r,60,240),bb=tus(r,18,50),bh=tus(r,140,260);vlak(g,[bx,H,bx+bb,H,bx+bb+bh*.4,H-bh,bx+bh*.4,H-bh]);
 },
 zaallicht(g,r){ // schijnwerpers van boven
  const n=2+Math.floor(r()*4);
  for(let i=0;i<n;i++){
   const x=W*(i+.5)/n+tus(r,-60,60),doel=x+tus(r,-380,380),l=H*tus(r,.6,.95),b=tus(r,110,240),gr=g.createLinearGradient(x,0,doel,l);
   gr.addColorStop(0,'rgba(255,230,140,.26)');gr.addColorStop(1,'rgba(255,209,0,0)');g.fillStyle=gr;vlak(g,[x-24,0,x+24,0,doel+b,l,doel-b,l]);
   g.fillStyle='rgba(255,240,180,.9)';stip(g,x,8,tus(r,12,22));
  }
  g.fillStyle=GEEL;g.fillRect(0,H-14,W,14);
 },
 net(g,r){ // volleybalnet dat schuin door beeld hangt
  const m=tus(r,40,84),hk=tus(r,-.16,.16);g.translate(W/2,H/2);g.rotate(hk);
  g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2.5;const R=H;
  for(let a=-R;a<R;a+=m){g.beginPath();g.moveTo(a,-R);g.lineTo(a,R);g.moveTo(-R,a);g.lineTo(R,a);g.stroke();}
  g.fillStyle=GEEL;g.globalAlpha=.9;g.fillRect(-R,H/2-tus(r,70,130),2*R,tus(r,14,30));g.globalAlpha=.4;g.fillRect(-R,-H/2+tus(r,20,60),2*R,10);
 },
 golven(g,r){ // ringen, als een bal die op de vloer stuitert
  const cx=W*tus(r,-.05,1.05),cy=H*tus(r,0,1),st=tus(r,60,130),dik=tus(r,3,12);
  for(let i=1;i<=14;i++){g.strokeStyle='rgba(255,209,0,'+Math.max(.03,.32-i*.022)+')';g.lineWidth=dik;g.beginPath();g.arc(cx,cy,i*st,0,Math.PI*2);g.stroke();}
  g.fillStyle=GEEL;stip(g,cx,cy,st*.4);
 },
 banen(g,r){ // baan van de bal: stippellijnen in bogen
  g.lineCap='round';const n=4+Math.floor(r()*4);
  for(let i=0;i<n;i++){
   const y1=tus(r,H*.1,H),y2=tus(r,H*.1,H),top=Math.min(y1,y2)-tus(r,200,700);
   g.setLineDash([2,tus(r,14,24)]);g.strokeStyle='rgba(255,209,0,'+tus(r,.25,.6)+')';g.lineWidth=tus(r,4,9);
   g.beginPath();g.moveTo(-20,y1);g.quadraticCurveTo(W*tus(r,.25,.75),top,W+20,y2);g.stroke();
   g.setLineDash([]);g.fillStyle=GEEL;stip(g,r()<.5?tus(r,14,50):W-tus(r,14,50),tus(r,H*.1,H*.95),tus(r,9,20));
  }
 },
 stippen(g,r){ // rasterstippen die uitlopen vanuit een willekeurige hoek
  const cx=W*(r()<.5?0:1),cy=H*tus(r,0,1),st=tus(r,30,48),str=tus(r,.45,.75);
  for(let y=st/2;y<H;y+=st)for(let x=st/2;x<W;x+=st){const a=1-Math.hypot(x-cx,y-cy)/(H*str);if(a>0){g.fillStyle='rgba(255,209,0,'+(.1+a*.5)+')';stip(g,x,y,2+a*st*.32);}}
 },
 confetti(g,r){ // feest bij winst
  const kl=[GEEL,'#fff','#ffe566','#f59e0b'],n=90+Math.floor(r()*130),rond=r();
  for(let i=0;i<n;i++){g.save();g.translate(r()*W,r()*H);g.rotate(r()*Math.PI);g.globalAlpha=tus(r,.35,.95);g.fillStyle=kl[Math.floor(r()*4)];const b=tus(r,8,24),h=tus(r,5,13);if(r()<rond*.6)stip(g,0,0,h*.8);else g.fillRect(-b/2,-h/2,b,h);g.restore();}
 },
 hoeken(g,r){ // grote gele hoekvlakken
  const sp=r()<.5;if(sp){g.translate(W,0);g.scale(-1,1);}
  g.fillStyle=GEEL;vlak(g,[0,0,tus(r,180,320),0,0,tus(r,180,420)]);
  g.globalAlpha=.3;vlak(g,[0,0,tus(r,330,370),0,0,tus(r,430,640)]);
  g.globalAlpha=.9;vlak(g,[W,H,W-tus(r,120,300),H,W,H-tus(r,120,420)]);
  g.globalAlpha=.3;vlak(g,[W,H,W-tus(r,310,560),H,W,H-tus(r,430,640)]);
 }
};
const STIJLEN=['strepen','zaallicht','net','golven','banen','stippen','confetti','hoeken'];
// welke stijlen passen bij deze wedstrijd; na "Andere poster" mogen alle stijlen (confetti alleen bij winst)
const PAST={win:['confetti','golven','zaallicht'],verlies:['net','strepen','stippen'],gelijk:['hoeken','strepen'],beker:['zaallicht','hoeken','golven'],thuis:['zaallicht','golven','hoeken','stippen'],uit:['banen','net','stippen','strepen'],opst:['net','strepen','hoeken','stippen']};
const VLAK=['duel','reus','diagonaal','stralen'];
function ontwerp(sleutel,ctx,schud){
 const h=hash(sleutel),lijst=PAST[ctx]||PAST.thuis;let stijl=lijst[h%lijst.length];
 if(schud){const alle=STIJLEN.filter(s=>s!=='confetti'||ctx==='win');stijl=alle[(alle.indexOf(stijl)+schud)%alle.length];}
 return {stijl,vlak:VLAK[((h>>>8)+(schud||0))%VLAK.length],zaad:hash(sleutel+'#'+(schud||0))};
}
function kies(lijst,sleutel){return lijst[hash(sleutel+'~')%lijst.length];}

function achtergrond(g,logo,label,sub,ont){
 // donkere zaalachtergrond met een eigen tint en lichtvlek, daarna de gekozen stijl
 const r=rng(ont.zaad);
 g.fillStyle=ZWART;g.fillRect(0,0,W,H);
 g.fillStyle='hsla('+Math.round(tus(r,195,410))+',55%,30%,.2)';g.fillRect(0,0,W,H);
 const lx=W*tus(r,.15,.85),ly=tus(r,100,520),rad=g.createRadialGradient(lx,ly,40,lx,ly,820);
 rad.addColorStop(0,'rgba(255,209,0,.17)');rad.addColorStop(1,'rgba(255,209,0,0)');
 g.fillStyle=rad;g.fillRect(0,0,W,H);
 g.save();(BG[ont.stijl]||BG.strepen)(g,r);g.restore();
 // rustig donker vlak achter logo en datum, zodat de tekst altijd leesbaar blijft
 g.save();g.translate(W/2,TOP+100);g.scale(1,.42);const dk=g.createRadialGradient(0,0,120,0,0,400);
 dk.addColorStop(0,'rgba(11,12,14,.85)');dk.addColorStop(1,'rgba(11,12,14,0)');g.fillStyle=dk;g.fillRect(-400,-400,800,800);g.restore();

 // logo + clubnaam bovenaan
 let y=TOP;
 if(logo&&logo.naturalWidth){
  const lh=92,lw=lh*(logo.naturalWidth/logo.naturalHeight);
  g.drawImage(logo,(W-lw)/2,y,lw,lh);y+=lh+22;
 }else{
  g.fillStyle=GEEL;g.font='800 32px Poppins,Inter,sans-serif';g.textAlign='center';
  g.fillText('VV WOUDENBERG',W/2,y+44);y+=72;
 }
 // gele badge (MATCHDAY / UITSLAG / OPSTELLING)
 g.font='800 28px "Barlow Condensed",Poppins,sans-serif';
 const pill=String(label||'MATCHDAY').toUpperCase(),pw=Math.max(220,g.measureText(pill).width+56);
 g.fillStyle=GEEL;rr(g,(W-pw)/2,y,pw,50,25);g.fill();
 g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.fillText(pill,W/2,y+26);
 y+=78;
 if(sub){
  g.fillStyle='#c9ced8';g.font='600 26px Inter,system-ui,sans-serif';g.fillText(sub,W/2,y);y+=44;
 }
 // voettekst
 g.fillStyle='rgba(11,12,14,.8)';rr(g,W/2-390,H-(STORY?300:48)-22,780,44,22);g.fill();
 g.fillStyle='rgba(255,255,255,.6)';g.font='600 22px Inter,system-ui,sans-serif';g.textAlign='center';
 g.fillText('VOLLEYBALVERENIGING WOUDENBERG  ·  VOLLEYBALWOUDENBERG.NL',W/2,H-(STORY?300:48));
 return y;
}

// ---- Eigen getekende symbolen (geen clublogo's): de haan van Woudenberg tegenover een herkenbaar beeld van de plaats van de tegenstander, anders een volleybal ----
const PLAATS=[[/utrecht/i,'dom'],[/amersfoort/i,'poort'],[/barneveld/i,'kip'],[/zeist/i,'slot'],[/rhenen/i,'cunera']];
function symboolVoor(naam,plaats){const t=(naam||'')+' '+(plaats||'');const f=PLAATS.find(p=>p[0].test(t));return f?f[1]:'bal';}
// kl = kleur, gat = kleur van ramen/oog, r = toeval voor de veren, sp = spiegelen (kijkt naar het midden)
function tekenSymbool(g,soort,cx,cy,s,kl,gat,r,sp){
 g.save();g.translate(cx,cy);g.scale((sp?-1:1)*s/50,s/50);g.translate(-50,-50);
 g.fillStyle=kl;g.strokeStyle=kl;g.lineCap='round';g.lineJoin='round';
 if(soort==='haan'){
  r=r||Math.random;
  // staart: 5 tot 8 gebogen sikkelveren, elke keer anders
  const n=5+Math.floor(r()*4),wijd=tus(r,.85,1.2);
  for(let i=0;i<n;i++){
   const a=-2.0-wijd*1.35*i/(n-1),l=tus(r,36,48),ex=38+Math.cos(a)*l,ey=56+Math.sin(a)*l,k=tus(r,12,20),b=tus(r,7,10);
   const mx=(38+ex)/2+Math.sin(a)*-k,my=(56+ey)/2+Math.cos(a)*k-10;
   g.beginPath();g.moveTo(42,48);g.quadraticCurveTo(mx,my-b,ex,ey+4);g.quadraticCurveTo(mx+3,my+b,40,64);g.closePath();g.fill();
  }
  // poten, stevig uit elkaar
  g.lineWidth=5;g.beginPath();g.moveTo(48,76);g.lineTo(43,94);g.lineTo(34,96);g.moveTo(43,94);g.lineTo(52,96);g.moveTo(62,76);g.lineTo(68,94);g.lineTo(60,96);g.moveTo(68,94);g.lineTo(78,95);g.stroke();
  // rode kam en lel
  g.fillStyle='#e11d2e';[[59,10,5.5],[66,5,6.5],[74,8,5.5]].forEach(c=>stip(g,c[0],c[1],c[2]));g.fillRect(58,9,18,9);
  g.beginPath();g.ellipse(78,35,4.5,8,0,0,Math.PI*2);g.fill();
  // borst vooruit
  g.fillStyle=kl;g.beginPath();g.moveTo(58,20);g.bezierCurveTo(54,40,46,46,34,48);g.bezierCurveTo(28,66,38,82,56,82);g.bezierCurveTo(78,82,88,64,82,48);g.bezierCurveTo(79,40,78,34,79,22);g.closePath();g.fill();
  stip(g,68.5,21,11);
  // snavel, oog met strenge wenkbrauw, vleugel
  g.fillStyle=kl===GEEL?'#f59e0b':GEEL;if(kl!==GEEL){g.strokeStyle='#111';g.lineWidth=2;}else{g.strokeStyle='#b45309';g.lineWidth=1;}
  g.beginPath();g.moveTo(78,16);g.lineTo(93,24);g.lineTo(78,29);g.closePath();g.fill();g.stroke();
  g.fillStyle=gat;stip(g,72,21,2.6);g.strokeStyle=gat;g.lineWidth=2.4;g.beginPath();g.moveTo(66,15);g.lineTo(76,18.5);g.stroke();
  g.lineWidth=3;g.beginPath();g.moveTo(44,54);g.bezierCurveTo(46,72,60,74,70,62);g.moveTo(49,55);g.bezierCurveTo(52,65,60,67,67,58);g.stroke();
 }else if(soort==='kip'){
  g.beginPath();g.moveTo(16,46);g.quadraticCurveTo(34,56,54,46);g.quadraticCurveTo(58,40,58,30);g.lineTo(78,32);g.quadraticCurveTo(82,80,50,82);g.quadraticCurveTo(20,82,16,46);g.fill();
  stip(g,68,29,10);stip(g,64,18,4);stip(g,70,17,4);vlak(g,[76,25,87,30,76,34]);
  g.lineWidth=4;g.beginPath();g.moveTo(44,80);g.lineTo(44,94);g.moveTo(56,80);g.lineTo(56,94);g.stroke();
  g.fillStyle=gat;stip(g,71,28,2.2);
 }else if(soort==='dom'){ // Domtoren: twee vierkante lagen en een open achtkant
  g.fillRect(33,58,34,38);g.fillRect(36,34,28,22);g.fillRect(41,14,18,18);vlak(g,[41,13,50,2,59,13]);
  g.fillStyle=gat;[38,46.5,55].forEach(x=>g.fillRect(x,64,7,22));[40,53].forEach(x=>g.fillRect(x,38,7,15));[44,51.5].forEach(x=>g.fillRect(x,17,4.5,14));
 }else if(soort==='cunera'){ // Cuneratoren
  g.fillRect(34,56,32,40);g.fillRect(37,32,26,22);g.fillRect(42,18,16,12);vlak(g,[42,17,50,3,58,17]);
  g.fillStyle=gat;g.fillRect(45,64,10,24);g.fillRect(42,37,5,14);g.fillRect(53,37,5,14);g.fillRect(48,20,4,9);
 }else if(soort==='poort'){ // Koppelpoort: twee torens met poort ertussen
  g.fillRect(12,40,20,54);g.fillRect(68,40,20,54);vlak(g,[9,40,22,14,35,40]);vlak(g,[65,40,78,14,91,40]);g.fillRect(30,50,40,44);vlak(g,[30,50,50,34,70,50]);
  g.fillStyle=gat;g.beginPath();g.arc(50,76,12,Math.PI,0);g.lineTo(62,94);g.lineTo(38,94);g.closePath();g.fill();g.fillRect(19,52,6,12);g.fillRect(75,52,6,12);
 }else if(soort==='slot'){ // Slot Zeist: breed landhuis met schilddak
  g.fillRect(10,50,80,38);vlak(g,[8,50,20,32,80,32,92,50]);g.fillRect(40,42,20,46);vlak(g,[37,43,50,28,63,43]);g.fillRect(24,24,6,12);g.fillRect(70,24,6,12);
  g.fillStyle=gat;[16,27,66,77].forEach(x=>{g.fillRect(x,56,7,11);g.fillRect(x,72,7,11);});g.fillRect(45,68,10,20);g.fillRect(45,50,10,10);
 }else{ // volleybal
  g.lineWidth=5;g.beginPath();g.arc(50,50,40,0,Math.PI*2);g.stroke();g.lineWidth=4;
  for(let i=0;i<3;i++){g.save();g.translate(50,50);g.rotate(i*Math.PI*2/3);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(20,-14,16,-36);g.moveTo(-9,-7);g.quadraticCurveTo(4,-20,-3,-40);g.stroke();g.restore();}
 }
 g.restore();
}
// het duel in de kaart: vier vlakverdelingen; de haan is altijd groter en feller dan de tegenstander. Geeft de tekstkleur voor de naam onder de haan terug.
function tekenDuel(g,kx,ky,kw,cy,ont,kanten){
 const r=rng(ont.zaad^0x5bd1e995),h=476;let geelVlak=false;
 kanten.forEach(k=>{
  if(!k.haan)return;const rechts=k.x>W/2;
  g.save();rr(g,kx,ky,kw,660,36);g.clip();
  if(ont.vlak==='diagonaal'){
   geelVlak=true;const a=tus(r,322,334),b=tus(r,336,356),e=x=>rechts?kx+kw-x:kx+x,om=r()<.5;
   g.fillStyle=GEEL;vlak(g,[e(0),ky,e(om?b:a),ky,e(om?a:b),ky+h,e(0),ky+h]);
   g.globalAlpha=.35;vlak(g,[e((om?b:a)+10),ky,e((om?b:a)+tus(r,18,32)),ky,e((om?a:b)+18),ky+h,e((om?a:b)+10),ky+h]);
  }else if(ont.vlak==='stralen'){
   const n=10+Math.floor(r()*12),draai=r()*7,gr=g.createRadialGradient(k.x,cy,60,k.x,cy,330);gr.addColorStop(0,'rgba(255,209,0,.75)');gr.addColorStop(1,'rgba(255,209,0,0)');g.fillStyle=gr;
   for(let i=0;i<n;i++){const a=draai+i*Math.PI*2/n,b=Math.PI/n*.5;vlak(g,[k.x,cy,k.x+Math.cos(a-b)*340,cy+Math.sin(a-b)*340,k.x+Math.cos(a+b)*340,cy+Math.sin(a+b)*340]);}
   const on=g.createLinearGradient(0,cy+60,0,cy+125);on.addColorStop(0,'rgba(20,23,29,0)');on.addColorStop(1,KAART);g.fillStyle=on;g.fillRect(kx,cy+60,kw,300);
   const bo=g.createLinearGradient(0,ky+66,0,ky+110);bo.addColorStop(0,KAART);bo.addColorStop(1,'rgba(20,23,29,0)');g.fillStyle=bo;g.fillRect(kx,ky,kw,110);
   g.fillStyle=KAART;stip(g,k.x,cy,108);g.strokeStyle=GEEL;g.lineWidth=6;g.stroke();
  }
  g.restore();
 });
 kanten.forEach(k=>{
  const rechts=k.x>W/2;
  if(!k.haan){
   g.save();g.fillStyle='#222631';if(ont.vlak==='stralen'||ont.vlak==='reus')stip(g,k.x,cy+14,62);else{rr(g,k.x-62,cy-48,124,124,30);g.fill();}
   g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=3;g.stroke();g.restore();
   tekenSymbool(g,k.soort,k.x,cy+14,42,'#9ba1ab','#222631',r,rechts);return;
  }
  const kant=tus(r,-.06,.06);g.save();g.translate(k.x,cy);g.rotate(kant);
  if(ont.vlak==='duel'){
   g.save();g.shadowColor='rgba(255,209,0,.6)';g.shadowBlur=48;g.fillStyle=GEEL;rr(g,-102,-102,204,204,42);g.fill();g.restore();
   tekenSymbool(g,'haan',0,2,80,'#111',GEEL,r,rechts);
  }else if(ont.vlak==='diagonaal')tekenSymbool(g,'haan',0,-6,tus(r,104,114),'#111',GEEL,r,rechts);
  else if(ont.vlak==='stralen')tekenSymbool(g,'haan',0,0,82,GEEL,'#111',r,rechts);
  else{
   const gl=g.createRadialGradient(0,0,20,0,0,190);gl.addColorStop(0,'rgba(255,209,0,.38)');gl.addColorStop(1,'rgba(255,209,0,0)');g.fillStyle=gl;g.fillRect(-190,-190,380,380);
   tekenSymbool(g,'haan',0,-8,tus(r,108,118),GEEL,'#111',r,rechts);
  }
  g.restore();
 });
 // m = verschuiving van de tekst in het midden, weg van het gele vlak
 const hk=kanten.filter(k=>k.haan);
 return {naam:geelVlak?'#111':GEEL,m:geelVlak&&hk.length===1?(hk[0].x<W/2?1:-1):0};
}

async function maakWedstrijdCanvas(opts){
 formaat(opts&&opts.formaat);
 await wachtFonts();const logo=await laadLogo();
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const HM=window.HM,w=opts.w,isUitslag=opts.soort==='uitslag'||typeof w.sa==='number';
 const d=new Date(w.t),thuis=HM?(w.plaats==null?HM.isW(w.a):HM.isThuis(w)):true; // uitslag heeft geen plaats: eerstgenoemde speelt thuis
 const dagStr=HM?HM.dag(d):d.toLocaleDateString('nl-NL'),tijdStr=HM?HM.tijd(d):'';
 const live=HM&&HM.LIVE&&HM.LIVE[HM.liveKey(w)];
 const kop=live?'LIVE STAND':isUitslag?'EINDSTAND':'MATCHDAY';
 const waI=HM?HM.isW(w.a):/woudenberg/i.test(w.a),wbI=HM?HM.isW(w.b):/woudenberg/i.test(w.b);
 const beker=!!(HM&&HM.isBeker&&HM.isBeker(w));
 let uitk=null;const _sa=live?live.stand[0]:w.sa,_sb=live?live.stand[1]:w.sb;
 if((live||isUitslag)&&typeof _sa==='number'&&typeof _sb==='number'&&(waI||wbI)){const o=waI?_sa-_sb:_sb-_sa;uitk=o>0?'win':o<0?'verlies':'gelijk';}
 const ctx=uitk||(beker?'beker':thuis?'thuis':'uit');
 const sleutel=(w.t||'')+'|'+(w.a||'')+'|'+(w.b||'');
 const ont=ontwerp(sleutel,ctx,opts.schud||0);
 const y0=achtergrond(g,logo,kop,dagStr+(tijdStr&&!isUitslag?'  ·  '+tijdStr:''),ont);

 // grote hoofdkaart
 const kx=64,ky=y0+16,kw=W-128,kh=660;
 g.save();g.fillStyle=KAART;rr(g,kx,ky,kw,kh,36);g.fill();
 g.strokeStyle='rgba(255,209,0,.38)';g.lineWidth=2.5;g.stroke();g.restore();

 // twee teams links en rechts
 const wa=HM?HM.isW(w.a):/woudenberg/i.test(w.a),wb=HM?HM.isW(w.b):/woudenberg/i.test(w.b);
 const lx=250,rx=W-250,cy=ky+215;
 // haan voor Woudenberg; een gevolgd team van een andere club krijgt gewoon het beeld van zijn plaats
 const haanA=HM?HM.isWb(w.a):wa,haanB=HM?HM.isWb(w.b):wb,ver=thuis?'':w.plaats;
 const duel=tekenDuel(g,kx,ky,kw,cy,ont,[{x:lx,haan:haanA,soort:symboolVoor(w.a,ver)},{x:rx,haan:haanB,soort:symboolVoor(w.b,'')}]),naamKl=duel.naam,mx=W/2+duel.m*48;

 // thuis/uit + poule of team bovenin kaart
 const tag=HM&&HM.isBeker&&HM.isBeker(w)?'BEKER  ·  ':'';
 g.fillStyle=GEEL;g.font='800 26px "Barlow Condensed",Poppins,sans-serif';g.textAlign='center';
 g.fillText(tag+(thuis?'THUISWEDSTRIJD':'UITWEDSTRIJD')+(w.team?'  ·  '+String(w.team).toUpperCase():''),W/2+duel.m*185,ky+54);

 // midden: score of tijd / VS
 g.textAlign='center';g.textBaseline='middle';
 if(live||isUitslag){
  const sa=live?live.stand[0]:w.sa,sb=live?live.stand[1]:w.sb;
  g.fillStyle='#fff';g.font='800 124px "Barlow Condensed",Poppins,sans-serif';
  g.fillText(sa+' – '+sb,mx,cy+4);
 }else{
  g.fillStyle=GEEL;g.font='800 92px "Barlow Condensed",Poppins,sans-serif';
  g.fillText(tijdStr||'VS',mx,cy-4);
  g.fillStyle='#9ba1ab';g.font='700 24px Inter,system-ui,sans-serif';
  g.fillText('AANVANG',mx,cy+56);
 }

 // teamnamen onder de wapens
 g.font='800 36px "Barlow Condensed",Poppins,sans-serif';
 const tekenNaam=(nm,x,eigen,haan)=>{
  g.fillStyle=haan?naamKl:eigen?GEEL:'#f3f4f6';
  regels(g,kortTeam(nm).toUpperCase().replace(/ (\d+)$/,'\u00a0$1'),290,2).forEach((r,i)=>g.fillText(r,x,cy+132+i*40));
 };
 tekenNaam(w.a,lx,wa,haanA);tekenNaam(w.b,rx,wb,haanB);

 // plek in de stand als bekend
 if(opts.plekA||opts.plekB){
  g.fillStyle='#9ba1ab';g.font='600 23px Inter,system-ui,sans-serif';
  const pk=h=>h&&naamKl!==GEEL?'#3a3000':'#9ba1ab';
  if(opts.plekA){g.fillStyle=pk(haanA);g.fillText(opts.plekA,lx,cy+218);}
  if(opts.plekB){g.fillStyle=pk(haanB);g.fillText(opts.plekB,rx,cy+218);}
 }

 // scheidslijn onderin kaart
 g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=2;
 g.beginPath();g.moveTo(kx+48,ky+476);g.lineTo(kx+kw-48,ky+476);g.stroke();

 // onderkant kaart: setstanden (bij uitslag/live) of sporthal + prognose (bij programma)
 if(live||isUitslag){
  const sets=live?(live.sets||[]).map(s=>s[0]+'-'+s[1]):String(w.sets||'').split(/,\s*/).filter(Boolean);
  if(sets.length){
   g.fillStyle='#9ba1ab';g.font='700 22px "Barlow Condensed",sans-serif';g.fillText('SETSTANDEN',W/2,ky+518);
   const sw=154,gap=16,totW=sets.length*sw+(sets.length-1)*gap,sx0=(W-totW)/2;
   sets.forEach((s,i)=>{
    const sx=sx0+i*(sw+gap),sy=ky+544,[a,b]=s.split('-').map(Number),onsW=(wa&&a>b)||(wb&&b>a);
    g.fillStyle=onsW?'rgba(255,209,0,.18)':'#1e222b';rr(g,sx,sy,sw,74,18);g.fill();
    g.strokeStyle=onsW?GEEL:'rgba(255,255,255,.12)';g.lineWidth=2;g.stroke();
    g.fillStyle='#9ba1ab';g.font='700 18px Inter,sans-serif';g.fillText('SET '+(i+1),sx+sw/2,sy+23);
    g.fillStyle=onsW?GEEL:'#fff';g.font='800 32px "Barlow Condensed",sans-serif';g.fillText(s,sx+sw/2,sy+53);
   });
  }else{
   const win=(wa&&w.sa>w.sb)||(wb&&w.sb>w.sa);
   g.fillStyle=win?GEEL:'#e5e7eb';g.font='800 40px "Barlow Condensed",sans-serif';
   g.fillText(win?'OVERWINNING VOOR WOUDENBERG!':'BEDANKT VOOR DE STEUN!',W/2,ky+565);
  }
 }else{
  const hal=opts.zaal||[w.zaal,w.plaats].filter(Boolean).join(', ')||(thuis?'Sporthal De Camp, Woudenberg':'Speellocatie volgt');
  g.fillStyle='#9ba1ab';g.font='700 21px "Barlow Condensed",sans-serif';g.fillText('SPEELLOCATIE',W/2,ky+520);
  g.fillStyle='#fff';g.font='700 30px Inter,system-ui,sans-serif';
  regels(g,hal,kw-96,2).forEach((r,i)=>g.fillText(r,W/2,ky+562+i*38));
 }

 // extra balk onder de kaart (bijv. prognose of aanmoediging)
 const bx=64,by=ky+kh+34,bw=W-128,bh=124;
 g.fillStyle='#231f10';rr(g,bx,by,bw,bh,26);g.fill();
 g.strokeStyle='rgba(255,209,0,.35)';g.lineWidth=2;g.stroke();
 if(opts.extra){
  g.fillStyle=GEEL;g.font='800 24px "Barlow Condensed",sans-serif';g.fillText(opts.extraKop||'VOORUITBLIK',W/2,by+40);
  g.fillStyle='#f3f4f6';g.font='600 27px Inter,system-ui,sans-serif';g.fillText(opts.extra,W/2,by+82);
 }else{
  g.fillStyle=GEEL;g.font='800 34px "Barlow Condensed",sans-serif';
  g.fillText(haanA||haanB?slogan(w,{isUitslag,thuis,live,uitk,beker,sleutel,d}):'SUCCES, '+kortTeam(wa?w.a:w.b).toUpperCase()+'!',W/2,by+64);
 }
 // story: extra ruimte onder de balk voor de speler van de wedstrijd (MVP) of een uitnodiging
 if(STORY){
  const my=by+bh+40;
  if(opts.mvp){
   g.fillStyle=KAART;rr(g,bx,my,bw,200,30);g.fill();g.strokeStyle=GEEL;g.lineWidth=3;g.stroke();
   g.fillStyle=GEEL;g.font='800 30px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillText('🏆  SPELER VAN DE WEDSTRIJD',W/2,my+56);
   g.fillStyle='#fff';g.font='800 72px "Barlow Condensed",Poppins,sans-serif';g.fillText(String(opts.mvp).toUpperCase().slice(0,22),W/2,my+130);
   if(opts.mvpTekst){g.fillStyle='#9ba1ab';g.font='600 24px Inter,sans-serif';g.fillText(String(opts.mvpTekst).slice(0,50),W/2,my+178);}
  }else{
   g.fillStyle=KAART;rr(g,bx,my,bw,170,30);g.fill();
   g.fillStyle='#f3f4f6';g.font='800 46px "Barlow Condensed",Poppins,sans-serif';g.textAlign='center';
   g.fillText(isUitslag?'DANK VOOR DE STEUN!':'WE ZIEN JE IN DE ZAAL',W/2,my+70);
   g.fillStyle='#9ba1ab';g.font='600 26px Inter,sans-serif';g.fillText('Programma, uitslagen en stand in de VV Woudenberg-app',W/2,my+120);
  }
 }
 return cv;
}

// slimme zin onderaan: past bij winst/verlies, het aantal sets, beker, en hoe dichtbij de wedstrijd is
function slogan(w,c){
 const k=c.sleutel;
 if(c.live)return 'NU BEZIG: KOM OP, GEEL-ZWART!';
 if(c.isUitslag){
  const lang=w.sa+w.sb===5;
  if(c.uitk==='win'){
   if(lang)return kies(['WAT EEN THRILLER! GEWONNEN IN 5 SETS!','NAGELBIJTER, MAAR WE HEBBEN HEM!'],k);
   if(c.beker)return 'BEKERWINST VOOR WOUDENBERG!';
   return kies(['DE HAAN KRAAIT VICTORIE!','SAMEN GEEL & ZWART!','WAT EEN WEDSTRIJD!','DIT SMAAKT NAAR MEER!','GEEL-ZWART FEEST!','KUKELEKUUU, GEWONNEN!'],k);
  }
  if(c.uitk==='verlies')return lang?'GESTREDEN TOT DE LAATSTE BAL!':kies(['KOP OMHOOG, WE GAAN DOOR!','VOLGENDE KEER PAKKEN WE ZE!','BEDANKT VOOR DE STEUN!','DE HAAN KOMT TERUG!'],k);
  return 'SAMEN GEEL & ZWART!';
 }
 const dagen=Math.round((new Date(c.d).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5),camp=c.thuis&&(!w.zaal||/camp/i.test(w.zaal));
 if(dagen===0)return camp?'VANDAAG IN DE CAMP!':'VANDAAG IS HET ZOVER!';
 if(dagen===1)return camp?'MORGEN IN DE CAMP, KOM LANGS!':'MORGEN IS HET ZOVER!';
 if(c.beker)return kies(['BEKERKOORTS!','TIJD VOOR EEN BEKERSTUNT!'],k);
 if(camp)return kies(['KOM AANMOEDIGEN IN DE CAMP!','MAAK LAWAAI IN DE CAMP!','DE CAMP KLEURT GEEL!','JOUW STEUN TELT MEE!','DE HAAN STAAT KLAAR!'],k);
 return kies(['SUCCES ONDERWEG, WOUDENBERG!','GEEL-ZWART OP REIS!','LAAT ZE ZIEN WAT WE KUNNEN!','DE HAAN GAAT OP PAD!'],k);
}

function posVan(r){
 const ROT1={SV:1,PL1:2,MID1:3,DIA:4,PL2:5,LIB:6};
 try{if(typeof rotPos==='function'){const p=rotPos(r);if(Object.keys(p).length===6)return p;}}catch(e){}
 return ROT1;
}
function startPos(r){const p=Object.assign({},posVan(r));if('LIB' in p&&!('MID2' in p)){p.MID2=p.LIB;delete p.LIB;}return p;}

async function maakOpstellingCanvas(t,setNr,schud){
 formaat('post');
 await wachtFonts();const logo=await laadLogo();
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const O=window.vvwMijnOpst,n=setNr||1,o=O?O.opVan(t,n):(t.opst||{}),r=O?O.opRot(t,n):1;
 const svPos=[1,6,5,4,3,2][r-1]||1;
 const ont=ontwerp((t.team||'')+'|'+n+'|'+r,'opst',schud||0);
 const y0=achtergrond(g,logo,'OPSTELLING · '+String(t.team||'TEAM').toUpperCase(),'Set '+n+'  ·  Start in rotatie '+r+' (SV op positie '+svPos+')',ont);

 // volleybalveld
 const vx=90,vy=y0+18,vw=W-180,vh=670;
 g.save();
 const vloer=g.createLinearGradient(vx,vy,vx,vy+vh);
 vloer.addColorStop(0,'#1c324e');vloer.addColorStop(1,'#132238');
 g.fillStyle=vloer;rr(g,vx,vy,vw,vh,34);g.fill();
 g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;rr(g,vx+28,vy+38,vw-56,vh-76,8);g.stroke();

 // net bovenaan + gele netband
 g.fillStyle=GEEL;rr(g,vx+12,vy+24,vw-24,22,11);g.fill();
 g.fillStyle='#111';g.font='800 17px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText('NET',W/2,vy+35);

 // 3-meterlijn
 const y3=vy+38+(vh-76)*0.36;
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3.5;g.setLineDash([14,10]);
 g.beginPath();g.moveTo(vx+30,y3);g.lineTo(vx+vw-30,y3);g.stroke();g.setLineDash([]);
 g.fillStyle='rgba(255,255,255,.65)';g.font='700 18px Inter,sans-serif';g.fillText('3 m',vx+62,y3-14);

 const p=startPos(r),opPos={};Object.keys(p).forEach(k=>opPos[p[k]]=k);
 const tekenSpeler=(k,pos,cx,cy)=>{
  const kl=RKLEUR[k]||'#94a3b8',nm=o[k]||'–',srv=pos===1;
  // zone-nummer
  if(pos){g.fillStyle='rgba(255,255,255,.22)';g.font='800 22px "Barlow Condensed",sans-serif';g.fillText('POS '+pos,cx,cy-76);}
  // rond shirtje
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=18;
  g.fillStyle=kl;g.beginPath();g.arc(cx,cy-18,46,0,Math.PI*2);g.fill();g.restore();
  g.strokeStyle='#0b0c0e';g.lineWidth=4;g.stroke();
  g.fillStyle='#111';g.font='800 28px "Barlow Condensed",Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(k,cx,cy-17);
  if(srv){
   g.fillStyle=GEEL;g.beginPath();g.arc(cx+36,cy-50,15,0,Math.PI*2);g.fill();
   g.strokeStyle='#111';g.lineWidth=3;g.stroke();
  }
  // naambalkje
  g.font='800 28px Inter,system-ui,sans-serif';
  const nw=Math.min(250,Math.max(130,g.measureText(nm).width+34));
  g.fillStyle='rgba(11,12,14,.86)';rr(g,cx-nw/2,cy+38,nw,44,14);g.fill();
  g.strokeStyle=kl;g.lineWidth=2;g.stroke();
  g.fillStyle='#fff';g.fillText(nm.length>14?nm.slice(0,13)+'…':nm,cx,cy+61);
  g.fillStyle='#cbd5e1';g.font='600 19px Inter,sans-serif';
  g.fillText(srv?'Serveert':(RNAAM[k]||k),cx,cy+100);
 };

 const xs=[vx+vw*.2,W/2,vx+vw*.8];
 [4,3,2].forEach((pos,i)=>tekenSpeler(opPos[pos],pos,xs[i],vy+175));
 [5,6,1].forEach((pos,i)=>tekenSpeler(opPos[pos],pos,xs[i],vy+465));
 g.restore();

 // libero / wisselbank onder het veld
 const bx=90,by=vy+vh+26,bw=W-180,bh=132;
 g.fillStyle=KAART;rr(g,bx,by,bw,bh,28);g.fill();
 g.strokeStyle='rgba(52,211,153,.45)';g.lineWidth=2;g.stroke();
 g.fillStyle='#34d399';g.beginPath();g.arc(bx+74,by+bh/2,38,0,Math.PI*2);g.fill();
 g.fillStyle='#111';g.font='800 26px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('LIB',bx+74,by+bh/2+1);
 g.textAlign='left';
 g.fillStyle='#fff';g.font='800 30px Inter,system-ui,sans-serif';
 g.fillText('Libero: '+(o.LIB||'Nog niet gekozen'),bx+136,by+48);
 g.fillStyle='#9ba1ab';g.font='600 23px Inter,system-ui,sans-serif';
 g.fillText(o.LIB?'Valt achterin in voor '+(o.MID2||'Midden 2'):'5-1 systeem · VV Woudenberg',bx+136,by+88);
 return cv;
}

function toonPoster(cv,bestandsnaam,titelTekst,opnieuw,fmt,schud){
 if(!dlg){
  dlg=document.createElement('dialog');dlg.id='vvwPosterDlg';dlg.className='noprint';dlg.setAttribute('aria-label','Deelbare poster');
  const st=document.createElement('style');
  st.textContent='#vvwPosterDlg{border:0;padding:0;border-radius:24px;width:min(460px,94vw);max-height:92vh;background:var(--card,#14161a);color:var(--ink,#fff);box-shadow:0 24px 70px rgba(0,0,0,.6);overflow:hidden}'
   +'#vvwPosterDlg[open]{display:flex;flex-direction:column}#vvwPosterDlg::backdrop{background:rgba(0,0,0,.65);backdrop-filter:blur(6px)}'
   +'.pst-h{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--line)}'
   +'.pst-h b{font:800 22px var(--nl-d,Poppins,sans-serif);text-transform:uppercase}.pst-x{border:0;border-radius:10px;padding:7px 12px;background:var(--chip);color:var(--ink);font-weight:700;cursor:pointer}'
   +'.pst-b{padding:14px 16px;overflow:auto;min-height:0;display:flex;flex-direction:column;align-items:center;gap:12px}'
   +'.pst-b img{width:100%;max-width:360px;height:auto;border-radius:16px;box-shadow:0 12px 34px rgba(0,0,0,.45);border:1px solid rgba(255,209,0,.3);display:block}'
   +'.pst-a{display:flex;gap:8px;width:100%;flex-wrap:wrap}.pst-a button{flex:1 1 150px;min-height:46px;border-radius:14px;font-weight:700;border:1px solid var(--line);background:var(--chip);color:var(--ink);cursor:pointer}'
   +'.pst-a .pst-1{background:var(--acc,#ffd100);color:#111;border:0}'
   +'.pst-f{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--chip);width:100%}.pst-f button{flex:1;min-height:40px;border:0;border-radius:10px;background:transparent;color:var(--ink);font-weight:700;cursor:pointer}'
   +'.pst-f button[aria-pressed=true]{background:var(--acc,#ffd100);color:#111}.pst-b img.st{max-width:270px}.pst-s{width:100%;min-height:42px;border-radius:14px;font-weight:700;border:1px dashed var(--acc,#ffd100);background:transparent;color:var(--ink);cursor:pointer}';
  document.head.appendChild(st);document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
 }
 const url=cv.toDataURL('image/png');
 dlg.innerHTML='<div class="pst-h"><b>'+esc(titelTekst||'Clubposter')+'</b><button type="button" class="pst-x" data-px>Sluiten</button></div>'
  +'<div class="pst-b">'+(opnieuw&&fmt?'<div class="pst-f" role="group" aria-label="Formaat"><button type="button" data-pf="post" aria-pressed="'+(fmt!=='story')+'">Bericht 4:5</button><button type="button" data-pf="story" aria-pressed="'+(fmt==='story')+'">Story 9:16</button></div>':'')
  +'<img'+(fmt==='story'?' class="st"':'')+' alt="'+esc(titelTekst||'Clubposter')+'" src="'+url+'">'
  +(opnieuw?'<button type="button" class="pst-s" data-pstijl>🎲 Andere poster</button>':'')
  +'<div class="pst-a"><button type="button" class="pst-1" data-pdeel>Deel afbeelding</button><button type="button" data-pdown>Download PNG</button></div>'
  +'<p class="note" style="margin:0;text-align:center">'+(fmt==='story'?'Klaar voor je WhatsApp-status of Instagram-story (1080×1920).':'Klaar voor WhatsApp of Instagram (1080×1350).')+'</p>'
  +'<p class="note pst-tip" style="margin:0;text-align:center;opacity:.8">Lukt delen of downloaden niet? Houd de afbeelding ingedrukt en kies Afbeelding downloaden of Delen.</p></div>';
 dlg.querySelector('[data-px]').onclick=()=>dlg.close();
 if(opnieuw)dlg.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{if(b.dataset.pf!==(fmt||'post'))opnieuw(b.dataset.pf,schud||0);});
 if(opnieuw){const sb=dlg.querySelector('[data-pstijl]');if(sb)sb.onclick=()=>opnieuw(fmt||'post',(schud||0)+1);}
 const melding=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
 // het bestand alvast maken: iPhone/Safari staat delen alleen toe direct na de tik, niet na het wachten op toBlob
 let blob=null,file=null;
 const maakBlob=()=>new Promise(ok=>{try{cv.toBlob(b=>ok(b||null),'image/png');}catch(e){ok(null);}});
 const klaar=maakBlob().then(b=>{blob=b;if(b)try{file=new File([b],bestandsnaam,{type:'image/png'});}catch(e){}return b;});
 // Chrome op Android (zeker als app op het beginscherm) downloadt een grote data:-link vaak niet; een blob:-link wel
 const download=async()=>{
  const b=blob||await klaar;
  let href=url,bu=null;
  if(b&&window.URL&&URL.createObjectURL){try{bu=URL.createObjectURL(b);href=bu;}catch(e){}}
  try{
   const a=document.createElement('a');a.href=href;a.download=bestandsnaam;a.rel='noopener';a.style.display='none';
   document.body.appendChild(a);a.click();a.remove();
   melding('Afbeelding gedownload. Niets gezien? Houd de afbeelding ingedrukt om hem op te slaan.');
  }catch(e){melding('Houd de afbeelding ingedrukt om hem op te slaan.');}
  if(bu)setTimeout(()=>{try{URL.revokeObjectURL(bu);}catch(e){}},60000);
 };
 dlg.querySelector('[data-pdown]').onclick=()=>{download();};
 dlg.querySelector('[data-pdeel]').onclick=async()=>{
  // nog niet klaar (alleen als je heel snel tikt): even wachten; Android geeft daar ruim tijd voor
  if(!file)await klaar;
  if(file&&navigator.share){
   let mag=true;try{if(navigator.canShare)mag=navigator.canShare({files:[file]});}catch(e){mag=false;}
   if(mag){
    // alleen het bestand: met een titel erbij delen sommige Android-apps (bijv. WhatsApp) alleen de tekst of weigeren ze
    try{await navigator.share({files:[file]});return;}
    catch(e){
     if(e&&e.name==='AbortError')return;
     try{await navigator.share({files:[file],title:titelTekst||'VV Woudenberg'});return;}catch(e2){if(e2&&e2.name==='AbortError')return;}
    }
   }
  }
  await download();
 };
 if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');}
}

async function wedstrijd(w,extra,fmt,schud){
 if(!w)return;
 fmt=fmt||(extra&&extra.formaat)||'post';
 const o=Object.assign({w},extra||{},{formaat:fmt,schud:schud||0});
 const cv=await maakWedstrijdCanvas(o);
 const isU=o.soort==='uitslag'||typeof w.sa==='number';
 const sl=String(w.team||'woudenberg').toLowerCase().replace(/[^a-z0-9]+/g,'-');
 toonPoster(cv,(isU?'uitslag-':'matchday-')+sl+(fmt==='story'?'-story':'')+'.png',isU?'Uitslag-poster':'Matchday-poster',(f,sch)=>wedstrijd(w,extra,f,sch),fmt,schud||0);
}

async function opstelling(t,setNr,schud){
 if(!t)return;
 const n=setNr||1,cv=await maakOpstellingCanvas(t,n,schud||0);
 const sl=String(t.team||'team').toLowerCase().replace(/[^a-z0-9]+/g,'-');
 toonPoster(cv,'opstelling-'+sl+'-set'+n+'.png','Opstelling '+t.team+' · Set '+n,(f,sch)=>opstelling(t,n,sch),null,schud||0);
}

window.vvwPoster={wedstrijd,opstelling,maakWedstrijdCanvas,maakOpstellingCanvas};
})();
