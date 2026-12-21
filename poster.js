// poster.js – Deelbare clubposters (Matchday, Uitslag en Opstelling) in VV Woudenberg zwart-gele stijl (december 2026).
// Tekent op een <canvas> (1080×1350, 4:5 voor WhatsApp en Instagram; Matchday en Uitslag ook als story 1080×1920, 9:16) met het clublogo uit de kop en Barlow Condensed / Poppins.
// Opent eerst een voorbeeldvenster met "Deel afbeelding" (Web Share API met bestand) en "Download PNG".
(function(){
'use strict';
const esc=VVW.esc;
const W=1080,ZWART='#0b0c0e',KAART='#14171d';
let GEEL='#ffd100';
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
function letters(s){
 const HM=window.HM;
 if(HM&&HM.isWb(s))return HM.teamVan(s).replace(/\s+/g,'');
 const w=String(s||'').replace(/\s+[A-Z]{1,3}\s*\d+(\s+\d+)?$/,'').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/).filter(Boolean);
 return (w.length>1?w[0][0]+w[1][0]:(w[0]||'?').slice(0,2)).toUpperCase();
}
function regels(g,tekst,maxW,maxL){
 const ws=String(tekst||'').split(/\s+/).filter(Boolean),out=[];let cur='';
 ws.forEach(w=>{const test=cur?cur+' '+w:w;if(g.measureText(test).width<=maxW||!cur)cur=test;else{out.push(cur);cur=w;}});
 if(cur)out.push(cur);
 if(out.length>maxL){out.length=maxL;out[maxL-1]=out[maxL-1].replace(/.{1,3}$/,'…');}
 return out;
}

// ---- Stijlen: elke poster krijgt een eigen achtergrond; de stijl volgt de wedstrijd (winst, verlies, beker, thuis, uit) en is voor dezelfde wedstrijd steeds gelijk ----
function hash(str){let h=2166136261;str=String(str);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const BG={
 strepen(g,r){ // klassiek: schuine shirt-strepen + gele banen
  g.save();g.strokeStyle='rgba(255,255,255,.028)';g.lineWidth=3;
  for(let x=-H;x<W+H;x+=28){g.beginPath();g.moveTo(x,0);g.lineTo(x-H*.45,H);g.stroke();}
  g.fillStyle=GEEL;
  g.beginPath();g.moveTo(W-250,0);g.lineTo(W-212,0);g.lineTo(W-332,310);g.lineTo(W-370,310);g.closePath();g.fill();
  g.globalAlpha=.35;g.beginPath();g.moveTo(W-196,0);g.lineTo(W-184,0);g.lineTo(W-304,310);g.lineTo(W-316,310);g.closePath();g.fill();
  g.globalAlpha=.85;g.beginPath();g.moveTo(150,H);g.lineTo(176,H);g.lineTo(276,H-240);g.lineTo(250,H-240);g.closePath();g.fill();g.restore();
  g.save();g.fillStyle='rgba(255,209,0,.22)';for(let y=64;y<220;y+=18)for(let x=64;x<230;x+=18){g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fill();}g.restore();
 },
 zaallicht(g,r){ // schijnwerpers van boven
  g.save();[[.18,.9],[.5,1.1],[.82,.9]].forEach(([fx,sc],i)=>{
   const x=W*fx,gr=g.createLinearGradient(x,0,x,H*.8*sc);gr.addColorStop(0,'rgba(255,230,140,.20)');gr.addColorStop(1,'rgba(255,209,0,0)');
   g.fillStyle=gr;g.beginPath();g.moveTo(x-30,0);g.lineTo(x+30,0);g.lineTo(x+(fx-.5)*-260+190,H*.8*sc);g.lineTo(x+(fx-.5)*-260-190,H*.8*sc);g.closePath();g.fill();
   g.fillStyle='rgba(255,240,180,.9)';g.beginPath();g.arc(x,10,18,0,Math.PI*2);g.fill();});
  g.restore();
  g.save();g.fillStyle=GEEL;g.globalAlpha=.9;g.fillRect(0,H-14,W,14);g.restore();
 },
 net(g,r){ // volleybalnet-ruiten
  g.save();g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=2;
  for(let x=-40;x<W+40;x+=54){g.beginPath();g.moveTo(x,0);g.lineTo(x+(W/2-x)*.08,H);g.stroke();}
  for(let y=0;y<H;y+=54){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
  g.fillStyle=GEEL;g.fillRect(0,0,W,16);g.globalAlpha=.55;g.fillRect(0,H-16,W,16);g.restore();
 },
 golven(g,r){ // ringen vanuit het midden, als een bal op de vloer
  g.save();const cx=W/2,cy=H*.45;
  for(let i=1;i<=9;i++){g.strokeStyle='rgba(255,209,0,'+(0.22-i*0.02)+')';g.lineWidth=3;g.beginPath();g.arc(cx,cy,i*130,0,Math.PI*2);g.stroke();}
  g.restore();
 },
 banen(g,r){ // bal-trajecten: stippellijnen in bogen
  g.save();g.strokeStyle='rgba(255,209,0,.30)';g.lineWidth=4;g.setLineDash([2,18]);g.lineCap='round';
  for(let i=0;i<7;i++){const y=140+i*(H/8),dx=(r()*2-1)*120;g.beginPath();g.moveTo(-40,y+260);g.quadraticCurveTo(W/2+dx,y-300,W+40,y+200+r()*120);g.stroke();}
  g.setLineDash([]);g.fillStyle=GEEL;[[.12,.3],[.9,.62],[.2,.9]].forEach(([fx,fy])=>{g.beginPath();g.arc(W*fx,H*fy,10,0,Math.PI*2);g.fill();});
  g.restore();
 },
 stippen(g,r){ // grote rasterstippen die uitlopen
  g.save();for(let y=0;y<H;y+=38)for(let x=0;x<W;x+=38){const d=Math.hypot(x-W*.85,y-H*.12)/Math.hypot(W,H),a=Math.max(0,.30-d*.38);if(a>0){g.fillStyle='rgba(255,209,0,'+a+')';g.beginPath();g.arc(x,y,3+a*10,0,Math.PI*2);g.fill();}}
  g.restore();
 },
 confetti(g,r){ // feest bij winst
  g.save();const kl=[GEEL,'#fff','#ffe566','#fbbf24'];
  for(let i=0;i<150;i++){const x=r()*W,y=r()*H,w=8+r()*14,h=4+r()*8;g.save();g.translate(x,y);g.rotate(r()*Math.PI);g.globalAlpha=.25+r()*.55;g.fillStyle=kl[i%kl.length];g.fillRect(-w/2,-h/2,w,h);g.restore();}
  g.restore();
 },
 hoeken(g,r){ // gele hoekdriehoeken, krachtig en eenvoudig
  g.save();g.fillStyle=GEEL;g.beginPath();g.moveTo(0,0);g.lineTo(300,0);g.lineTo(0,300);g.closePath();g.fill();
  g.globalAlpha=.25;g.beginPath();g.moveTo(W,H);g.lineTo(W-420,H);g.lineTo(W,H-420);g.closePath();g.fill();
  g.globalAlpha=1;g.strokeStyle='rgba(255,255,255,.035)';g.lineWidth=3;for(let x=-H;x<W+H;x+=40){g.beginPath();g.moveTo(x,H);g.lineTo(x+H,0);g.stroke();}
  g.restore();
 }
};
const STIJLEN=[['strepen','Klassiek'],['zaallicht','Zaallicht'],['net','Net'],['golven','Impact'],['banen','Baan van de bal'],['stippen','Stippen'],['confetti','Feest'],['hoeken','Hoeken']];
// slimme keuze: welke stijlen passen bij deze wedstrijd; de hash kiest er een, "Andere stijl" bladert door alle stijlen
function kiesStijl(sleutel,ctx,schud){
 const P={win:['confetti','golven','zaallicht'],verlies:['net','strepen','stippen'],gelijk:['hoeken','strepen'],beker:['zaallicht','hoeken','golven'],thuis:['zaallicht','golven','hoeken','stippen'],uit:['banen','net','stippen','strepen'],opst:['net','strepen','hoeken','stippen']};
 const lijst=P[ctx]||P.thuis,h=hash(sleutel);
 if(schud){const i=(STIJLEN.findIndex(x=>x[0]===lijst[h%lijst.length])+schud)%STIJLEN.length;return STIJLEN[i];}
 const id=lijst[h%lijst.length];return STIJLEN.find(x=>x[0]===id);
}
function kies(lijst,sleutel){return lijst[hash(sleutel)%lijst.length];}

function achtergrond(g,logo,label,sub,stijl,zaad){
 // donkere zaalachtergrond met fijne schuine shirt-strepen en gele accentstroken
 g.fillStyle=ZWART;g.fillRect(0,0,W,H);
 const rad=g.createRadialGradient(W*.5,220,40,W*.5,360,820);
 rad.addColorStop(0,'rgba(255,209,0,.13)');rad.addColorStop(.55,'rgba(28,33,44,.45)');rad.addColorStop(1,'rgba(11,12,14,0)');
 g.fillStyle=rad;g.fillRect(0,0,W,H);

 (BG[stijl||'strepen']||BG.strepen)(g,rng(hash(zaad||'x')));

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
 g.fillStyle='rgba(255,255,255,.45)';g.font='600 22px Inter,system-ui,sans-serif';g.textAlign='center';
 g.fillText('VOLLEYBALVERENIGING WOUDENBERG  ·  VOLLEYBALWOUDENBERG.NL',W/2,H-(STORY?300:48));
 return y;
}

// ---- Eigen getekende symbolen (geen clublogo's): de haan van Woudenberg en een herkenbaar beeld van de plaats van de tegenstander, anders een volleybal ----
const PLAATS=[[/utrecht/i,'dom'],[/amersfoort/i,'amersfoort'],[/barneveld/i,'kip'],[/zeist/i,'slot'],[/rhenen/i,'cunera']];
function symboolVoor(naam,plaats){const t=(naam||'')+' '+(plaats||'');const f=PLAATS.find(p=>p[0].test(t));return f?f[1]:'bal';}
function tekenSymbool(g,soort,cx,cy,r,kl){
 g.save();g.translate(cx-r,cy-r);const k=r/50;g.scale(k,k);g.fillStyle=kl;g.strokeStyle=kl;g.lineWidth=4;g.lineCap='round';g.lineJoin='round';
 const P=(...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill();};
 if(soort==='haan'){
  // lijf met staartveren, kam, snavel, lel en poten
  g.beginPath();g.moveTo(30,62);g.quadraticCurveTo(24,40,40,36);g.lineTo(52,36);g.quadraticCurveTo(66,40,64,58);g.quadraticCurveTo(62,76,44,78);g.quadraticCurveTo(32,78,30,62);g.fill();
  P(32,56,10,30,14,22,24,36,18,14,30,26,30,10,40,34); // staart
  g.beginPath();g.arc(58,28,11,0,Math.PI*2);g.fill(); // kop
  P(52,18,54,6,58,12,62,3,64,14,66,10,66,20); // kam
  P(68,26,82,30,68,34); // snavel
  g.beginPath();g.ellipse(66,40,4,7,.2,0,Math.PI*2);g.fill(); // lel
  g.lineWidth=4;g.beginPath();g.moveTo(44,78);g.lineTo(42,92);g.moveTo(54,76);g.lineTo(54,92);g.moveTo(36,93);g.lineTo(46,93);g.moveTo(48,93);g.lineTo(58,93);g.stroke();
  g.globalCompositeOperation='destination-out';g.beginPath();g.arc(61,26,2.4,0,Math.PI*2);g.fill();
 }else if(soort==='kip'){
  g.beginPath();g.moveTo(22,60);g.quadraticCurveTo(26,40,46,40);g.quadraticCurveTo(68,40,72,62);g.quadraticCurveTo(70,80,46,80);g.quadraticCurveTo(26,80,22,60);g.fill();
  P(24,52,10,40,14,56,12,60);g.beginPath();g.arc(66,32,10,0,Math.PI*2);g.fill();P(60,22,64,14,68,22,72,16,73,26);P(74,31,86,35,74,38);
  g.beginPath();g.moveTo(40,80);g.lineTo(40,92);g.moveTo(54,80);g.lineTo(54,92);g.stroke();
  g.globalCompositeOperation='destination-out';g.beginPath();g.arc(68,30,2.2,0,Math.PI*2);g.fill();
 }else if(soort==='dom'||soort==='cunera'||soort==='amersfoort'){
  // kerktoren met open torenspits (Dom, Cuneratoren) / poort-toren (Amersfoort)
  const w=soort==='dom'?22:soort==='cunera'?26:30;
  g.fillRect(50-w/2,36,w,58);g.fillRect(50-w/2-4,30,w+8,8);
  if(soort==='amersfoort'){P(50-w/2-4,30,50,6,50+w/2+4,30);g.globalCompositeOperation='destination-out';g.beginPath();g.arc(50,78,9,Math.PI,0);g.fillRect(41,78,18,16);}
  else{g.fillRect(50-w/2+3,16,w-6,16);P(50-w/2+3,16,50,0,50+w/2-3,16);g.globalCompositeOperation='destination-out';g.fillRect(44,44,4,16);g.fillRect(52,44,4,16);g.fillRect(44,66,12,3);}
 }else if(soort==='slot'){
  g.fillRect(20,50,60,44);g.fillRect(14,36,18,58);g.fillRect(68,36,18,58);
  for(let x=14;x<86;x+=12)g.fillRect(x,28,7,10);g.fillRect(20,42,60,8);
  g.globalCompositeOperation='destination-out';g.beginPath();g.arc(50,80,10,Math.PI,0);g.fillRect(40,80,20,14);g.fillRect(21,56,6,10);g.fillRect(73,56,6,10);
 }else{
  // volleybal: cirkel met drie gebogen naden
  g.lineWidth=4.5;g.beginPath();g.arc(50,50,38,0,Math.PI*2);g.stroke();
  g.beginPath();g.moveTo(50,12);g.quadraticCurveTo(24,40,32,86);g.moveTo(12,40);g.quadraticCurveTo(46,40,84,72);g.moveTo(88,36);g.quadraticCurveTo(52,44,38,86);g.stroke();
 }
 g.restore();
}

function tekenWapen(g,cx,cy,r,tekst,eigen,soort){
 g.save();
 if(eigen){g.shadowColor='rgba(255,209,0,.6)';g.shadowBlur=48;}
 g.fillStyle=eigen?GEEL:'#222631';
 rr(g,cx-r,cy-r,r*2,r*2,38);g.fill();
 g.shadowBlur=0;
 g.strokeStyle=eigen?'#ffe566':'rgba(255,255,255,.16)';g.lineWidth=3;g.stroke();
 g.fillStyle=eigen?'#111':'#f3f4f6';
 if(soort){tekenSymbool(g,soort,cx,cy,r*.74,eigen?'#111':'#9ba1ab');g.restore();return;}
 const fs=tekst.length>4?36:tekst.length>3?42:48;
 g.font='800 '+fs+'px "Barlow Condensed",Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(tekst,cx,cy+2);
 g.restore();
}

async function maakWedstrijdCanvas(opts){
 formaat(opts&&opts.formaat);
 await wachtFonts();const logo=await laadLogo();
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const HM=window.HM,w=opts.w,isUitslag=opts.soort==='uitslag'||typeof w.sa==='number';
 const d=new Date(w.t),thuis=HM?HM.isThuis(w):true;
 const dagStr=HM?HM.dag(d):d.toLocaleDateString('nl-NL'),tijdStr=HM?HM.tijd(d):'';
 const live=HM&&HM.LIVE&&HM.LIVE[HM.liveKey(w)];
 const kop=live?'LIVE STAND':isUitslag?'EINDSTAND':'MATCHDAY';
 const waI=HM?HM.isW(w.a):/woudenberg/i.test(w.a),wbI=HM?HM.isW(w.b):/woudenberg/i.test(w.b);
 const beker=!!(HM&&HM.isBeker&&HM.isBeker(w));
 let uitk=null;const _sa=live?live.stand[0]:w.sa,_sb=live?live.stand[1]:w.sb;
 if((live||isUitslag)&&typeof _sa==='number'&&typeof _sb==='number'&&(waI||wbI)){const o=waI?_sa-_sb:_sb-_sa;uitk=o>0?'win':o<0?'verlies':'gelijk';}
 const ctx=uitk||(beker?'beker':thuis?'thuis':'uit');
 const sleutel=(w.t||'')+'|'+(w.a||'')+'|'+(w.b||'');
 const st=kiesStijl(sleutel,ctx,opts.schud||0);
 const y0=achtergrond(g,logo,kop,dagStr+(tijdStr&&!isUitslag?'  ·  '+tijdStr:''),st[0],sleutel);
 cv._stijl=st[1];

 // grote hoofdkaart
 const kx=64,ky=y0+16,kw=W-128,kh=660;
 g.save();g.fillStyle=KAART;rr(g,kx,ky,kw,kh,36);g.fill();
 g.strokeStyle='rgba(255,209,0,.38)';g.lineWidth=2.5;g.stroke();g.restore();

 // thuis/uit + poule of team bovenin kaart
 const tag=HM&&HM.isBeker&&HM.isBeker(w)?'BEKER  ·  ':'';
 g.fillStyle=GEEL;g.font='800 26px "Barlow Condensed",Poppins,sans-serif';g.textAlign='center';
 g.fillText(tag+(thuis?'THUISWEDSTRIJD':'UITWEDSTRIJD')+(w.team?'  ·  '+String(w.team).toUpperCase():''),W/2,ky+54);

 // twee teams links en rechts
 const wa=HM?HM.isW(w.a):/woudenberg/i.test(w.a),wb=HM?HM.isW(w.b):/woudenberg/i.test(w.b);
 const lx=250,rx=W-250,cy=ky+215;
 tekenWapen(g,lx,cy,wa?96:66,letters(w.a),wa,wa?'haan':symboolVoor(w.a,thuis?'':w.plaats));
 tekenWapen(g,rx,cy,wb?96:66,letters(w.b),wb,wb?'haan':symboolVoor(w.b,thuis?'':w.plaats));

 // midden: score of tijd / VS
 g.textAlign='center';g.textBaseline='middle';
 if(live||isUitslag){
  const sa=live?live.stand[0]:w.sa,sb=live?live.stand[1]:w.sb;
  g.fillStyle='#fff';g.font='800 124px "Barlow Condensed",Poppins,sans-serif';
  g.fillText(sa+' – '+sb,W/2,cy+4);
 }else{
  g.fillStyle=GEEL;g.font='800 92px "Barlow Condensed",Poppins,sans-serif';
  g.fillText(tijdStr||'VS',W/2,cy-4);
  g.fillStyle='#9ba1ab';g.font='700 24px Inter,system-ui,sans-serif';
  g.fillText('AANVANG',W/2,cy+56);
 }

 // teamnamen onder de wapens
 g.font='800 36px "Barlow Condensed",Poppins,sans-serif';
 const tekenNaam=(nm,x,eigen)=>{
  g.fillStyle=eigen?GEEL:'#f3f4f6';
  regels(g,kortTeam(nm).toUpperCase(),310,2).forEach((r,i)=>g.fillText(r,x,cy+132+i*40));
 };
 tekenNaam(w.a,lx,wa);tekenNaam(w.b,rx,wb);

 // plek in de stand als bekend
 if(opts.plekA||opts.plekB){
  g.fillStyle='#9ba1ab';g.font='600 23px Inter,system-ui,sans-serif';
  if(opts.plekA)g.fillText(opts.plekA,lx,cy+218);
  if(opts.plekB)g.fillText(opts.plekB,rx,cy+218);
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
 g.fillStyle='rgba(255,209,0,.1)';rr(g,bx,by,bw,bh,26);g.fill();
 g.strokeStyle='rgba(255,209,0,.35)';g.lineWidth=2;g.stroke();
 if(opts.extra){
  g.fillStyle=GEEL;g.font='800 24px "Barlow Condensed",sans-serif';g.fillText(opts.extraKop||'VOORUITBLIK',W/2,by+40);
  g.fillStyle='#f3f4f6';g.font='600 27px Inter,system-ui,sans-serif';g.fillText(opts.extra,W/2,by+82);
 }else{
  g.fillStyle=GEEL;g.font='800 34px "Barlow Condensed",sans-serif';
  g.fillText(slogan(w,{isUitslag,thuis,live,uitk,beker,sleutel,d}),W/2,by+64);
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
   g.fillStyle='#f3f4f6';g.font='800 46px "Barlow Condensed",Poppins,sans-serif';g.textAlign='center';
   g.fillText(isUitslag?'DANK VOOR DE STEUN!':'WE ZIEN JE IN DE ZAAL',W/2,my+70);
   g.fillStyle='#9ba1ab';g.font='600 26px Inter,sans-serif';g.fillText('Programma, uitslagen en stand in de VV Woudenberg-app',W/2,my+120);
  }
 }
 return cv;
}

// slimme zin onderaan: past bij winst/verlies, setstanden, beker, en hoe dichtbij de wedstrijd is
function slogan(w,c){
 const k=c.sleutel;
 if(c.isUitslag||c.live){
  const nSets=String(w.sets||'').split(/,\s*/).filter(Boolean).length;
  if(c.uitk==='win'){
   if(nSets===5)return kies(['WAT EEN THRILLER! GEWONNEN IN 5 SETS!','NAGELBIJTER, MAAR WE HEBBEN HEM!'],k);
   if(c.beker)return 'DOOR IN DE BEKER!';
   return kies(['SAMEN GEEL & ZWART!','WAT EEN WEDSTRIJD!','DIT SMAAKT NAAR MEER!','GEEL-ZWART FEEST!','DRIE PUNTEN VOOR WOUDENBERG!'],k);
  }
  if(c.uitk==='verlies')return kies(['KOP OMHOOG, WE GAAN DOOR!','VOLGENDE KEER PAKKEN WE ZE!','BEDANKT VOOR DE STEUN!','LEREN, GROEIEN, TERUGKOMEN!'],k);
  if(c.uitk==='gelijk')return 'EEN PUNTENDELING';
  return 'SAMEN GEEL & ZWART!';
 }
 const dagen=Math.round((new Date(c.d).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5);
 if(dagen===0)return c.thuis?'VANDAAG IN DE CAMP!':'VANDAAG: OP NAAR DE UITWEDSTRIJD!';
 if(dagen===1)return c.thuis?'MORGEN IN DE CAMP, KOM LANGS!':'MORGEN UIT, VEEL SUCCES!';
 if(c.beker)return kies(['BEKERKOORTS!','HET BEKERAVONTUUR GAAT DOOR!'],k);
 if(c.thuis)return kies(['KOM AANMOEDIGEN IN DE CAMP!','MAAK LAWAAI IN DE CAMP!','DE CAMP KLEURT GEEL!','JOUW STEUN TELT MEE!'],k);
 return kies(['SUCCES ONDERWEG, WOUDENBERG!','GEEL-ZWART OP REIS!','LAAT ZE ZIEN WAT WE KUNNEN!'],k);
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
 const sl=kiesStijl((t.team||'')+'|'+n,'opst',schud||0);
 const y0=achtergrond(g,logo,'OPSTELLING · '+String(t.team||'TEAM').toUpperCase(),'Set '+n+'  ·  Start in rotatie '+r+' (SV op positie '+svPos+')',sl[0],(t.team||'')+n);
 cv._stijl=sl[1];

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
   +'.pst-f button[aria-pressed=true]{background:var(--acc,#ffd100);color:#111}.pst-b img.st{max-width:270px}.pst-s{width:100%;min-height:42px;border-radius:14px;font-weight:700;border:1px dashed var(--acc,#ffd100);background:transparent;color:var(--ink);cursor:pointer}.pst-s small{opacity:.7;font-weight:600}';
  document.head.appendChild(st);document.body.appendChild(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
 }
 const url=cv.toDataURL('image/png');
 dlg.innerHTML='<div class="pst-h"><b>'+esc(titelTekst||'Clubposter')+'</b><button type="button" class="pst-x" data-px>Sluiten</button></div>'
  +'<div class="pst-b">'+(opnieuw?'<div class="pst-f" role="group" aria-label="Formaat"><button type="button" data-pf="post" aria-pressed="'+(fmt!=='story')+'">Bericht 4:5</button><button type="button" data-pf="story" aria-pressed="'+(fmt==='story')+'">Story 9:16</button></div>':'')
  +'<img'+(fmt==='story'?' class="st"':'')+' alt="'+esc(titelTekst||'Clubposter')+'" src="'+url+'">'
  +(opnieuw&&cv._stijl?'<button type="button" class="pst-s" data-pstijl>🎲 Andere stijl <small>(nu: '+esc(cv._stijl)+')</small></button>':'')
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
 toonPoster(cv,'opstelling-'+sl+'-set'+n+'.png','Opstelling '+t.team+' · Set '+n,(f,sch)=>opstelling(t,n,sch),'post',schud||0);
}

window.vvwPoster={tekenSymbool,wedstrijd,opstelling,maakWedstrijdCanvas,maakOpstellingCanvas};
})();
