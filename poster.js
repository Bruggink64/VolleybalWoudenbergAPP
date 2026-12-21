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

// ---- Wedstrijdposters: een vaste stijl (linosnede in geel en zwart, een haan, grote cursieve letters), maar elke wedstrijd een eigen compositie.
// Een berekening op datum en teams bepaalt alles, dus geen AI en geen internet: dezelfde wedstrijd geeft dezelfde poster, "Andere poster" telt schud op. ----
function hash(str){let h=2166136261;str=String(str);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const tus=(r,a,b)=>a+r()*(b-a);
const vlak=(g,p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();};
const stip=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
function kies(lijst,sleutel){return lijst[hash(sleutel+'~')%lijst.length];}
// achtergrondpatronen als zeefdruk: vlakke kleur, geen verlopen. cx,cy = waar de haan staat, h = hoogte van het beeldvlak
const PATROON={
 stralen(g,r,cx,cy,h){const n=9+Math.floor(r()*12),d=r()*7,k=tus(r,.35,.6);for(let i=0;i<n;i++){const a=d+i*Math.PI*2/n,b=Math.PI*2/n*k;vlak(g,[cx,cy,cx+Math.cos(a)*2200,cy+Math.sin(a)*2200,cx+Math.cos(a+b)*2200,cy+Math.sin(a+b)*2200]);}},
 raster(g,r,cx,cy,h){const st=tus(r,24,38),a=tus(r,.2,.9),R=tus(r,900,1300),qx=r()<.5?0:W,qy=r()*h;g.translate(qx,qy);g.rotate(a);for(let y=-R;y<R;y+=st)for(let x=-R;x<R;x+=st){const f=1-Math.hypot(x,y)/R;if(f>.04)stip(g,x,y,st*.68*f);}},
 ringen(g,r,cx,cy,h){const st=tus(r,46,100),k=tus(r,.35,.6),qx=tus(r,0,W),qy=tus(r,0,h);g.lineWidth=st*k;for(let i=0;i<34;i++){g.beginPath();g.arc(qx,qy,(i+.5)*st,0,Math.PI*2);g.stroke();}},
 banen(g,r,cx,cy,h){const a=tus(r,-1,1)*.75+(r()<.5?.3:-.3);g.translate(W/2,h/2);g.rotate(a);let x=-1500;while(x<1500){const b=tus(r,14,150);g.fillRect(x,-1800,b,3600);x+=b+tus(r,30,170);}},
 net(g,r,cx,cy,h){const m=tus(r,54,96);g.translate(W/2,h/2);g.transform(1,tus(r,-.3,.3),tus(r,-.25,.25),1,0,0);g.lineWidth=tus(r,6,11);g.beginPath();for(let i=-1600;i<1600;i+=m){g.moveTo(i,-1600);g.lineTo(i,1600);g.moveTo(-1600,i);g.lineTo(1600,i);}g.stroke();},
 zon(g,r,cx,cy,h){const R=tus(r,390,520),n=5+Math.floor(r()*7);g.save();g.beginPath();g.arc(cx+tus(r,-60,120),cy+tus(r,-60,60),R,0,Math.PI*2);g.clip();const y0=cy-R-60,st=(2*R+120)/n,op=r()<.5;for(let i=0;i<n;i++){const b=st*(op?(.95-i/n*.75):(.2+i/n*.75));g.fillRect(-500,y0+i*st,2200,b);}g.restore();},
 snippers(g,r,cx,cy,h){for(let i=0;i<120;i++){g.save();g.translate(r()*W,r()*h);g.rotate(r()*7);const b=tus(r,14,46),k=tus(r,8,20);vlak(g,[-b/2,-k/2,b/2,-k*.3,b*.4,k/2,-b*.45,k*.4]);g.restore();}}
};
const PATRONEN=Object.keys(PATROON).filter(k=>k!=='snippers');
// foto's van de club: personen blijven precies zoals ze zijn, alleen bijgesneden. f = middelpunt van de uitsnede
const FOTO={smash:{src:'img/poster-smash.webp',f:[.5,.42],z:[1,1.04],c:'Foto: John Haket'},klaar:{src:'img/club-klaar.webp',f:[.74,.42],z:[1,1.12]},feest:{src:'img/club-feest.webp',f:[.47,.5],z:[1,1.06]}};
const fotoP={};
function laadFoto(k){return fotoP[k]||(fotoP[k]=new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>{delete fotoP[k];ok(null);};im.src=FOTO[k].src;}));}
// alleen bij teams die op de foto passen (klaar is te breed voor de smalle story): heren bij HS, dames bij DS en dan bij winst
function fotosVoor(team,ctx){const t=String(team||'');if(/^HS\b/i.test(t))return STORY?['smash']:['smash','klaar'];if(/^DS\b/i.test(t)&&ctx==='win')return ['feest'];return [];}
function ontwerp(sleutel,ctx,team,schud){
 const zaad=hash(sleutel+'#'+schud),r=rng(zaad),f=fotosVoor(team,ctx),beurt=(hash(sleutel)+schud)%4;
 // om en om geel, zwart en (als die er is) foto, zodat opeenvolgende posters altijd duidelijk verschillen
 const basis=beurt===3&&f.length?'foto':beurt%2?'zwart':'geel';
 return {zaad,basis,foto:basis==='foto'?f[(hash(sleutel)+(schud>>2))%f.length]:null,patroon:ctx==='win'&&r()<.45?'snippers':PATRONEN[(hash(sleutel+'p')+schud)%PATRONEN.length],
  strook:basis==='geel'?'zwart':r()<.6?'geel':'zwart',dichtbij:basis!=='foto'&&(hash(sleutel+'k')+schud)%3===2,helling:tus(r,34,84)*(r()<.5?-1:1),r};
}
// cursief extra vet laden; lukt dat niet, dan gebruikt het canvas de gewone vette Barlow Condensed
let vetP=null;
function laadVet(){
 return vetP||(vetP=new Promise(ok=>{const t=setTimeout(ok,2500),l=document.createElement('link');l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,900&display=swap';
  l.onload=()=>document.fonts.load('italic 900 80px "Barlow Condensed"').catch(()=>{}).then(()=>{clearTimeout(t);ok();});l.onerror=()=>{clearTimeout(t);vetP=null;ok();};document.head.appendChild(l);}));
}
const VET=n=>'italic 900 '+n+'px "Barlow Condensed",Poppins,sans-serif',TXT=n=>'600 '+n+'px Inter,system-ui,sans-serif';
function pas(g,t,maxW,max,min){let n=max;g.font=VET(n);const w=g.measureText(t).width;if(w>maxW)n=Math.max(min||10,Math.floor(n*maxW/w));g.font=VET(n);return n;}

// ---- Illustraties in linosnede-stijl, zelf getekend op een raster van 1000x1000. kl = inkt, bg = uitsparing ----
const P=s=>new Path2D(s);
// snede die breed begint en spits uitloopt, zoals een guts in linoleum: M x y C x1 y1 x2 y2 x y
function guts(g,d,b,kl){
 const n=d.match(/-?\d+(\.\d+)?/g).map(Number),L=[],R=[];
 for(let i=0;i<=24;i++){const t=i/24,u=1-t,f=k=>u*u*u*n[k]+3*u*u*t*n[k+2]+3*u*t*t*n[k+4]+t*t*t*n[k+6],e=k=>3*u*u*(n[k+2]-n[k])+6*u*t*(n[k+4]-n[k+2])+3*t*t*(n[k+6]-n[k+4]);
  const x=f(0),y=f(1),dx=e(0),dy=e(1),l=Math.hypot(dx,dy)||1,w=b*Math.pow(Math.sin(Math.PI*Math.pow(t,.62)),.8)/2;L.push([x-dy/l*w,y+dx/l*w]);R.unshift([x+dy/l*w,y-dx/l*w]);}
 g.fillStyle=kl;g.beginPath();L.concat(R).forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();
}
function tekenHaan(g,kl,bg,r){
 const lijn=(d,b)=>{g.strokeStyle=bg;g.lineWidth=b;g.stroke(P(d));},s=(d,b)=>guts(g,d,b,bg);
 g.save();g.lineJoin='round';g.lineCap='round';
 const veer=(x,y,a,l,b)=>{g.save();g.translate(x,y);g.rotate(a);
  const p=P(`M${-l*.1} 0 C${l*.1} ${-b} ${l*.6} ${-b} ${l} 0 C${l*.6} ${b} ${l*.1} ${b} ${-l*.1} 0 Z`);
  g.strokeStyle=bg;g.lineWidth=12;g.stroke(p);g.fillStyle=kl;g.fill(p);
  guts(g,`M${l*.28} 0 C${l*.5} ${-b*.1} ${l*.7} ${-b*.1} ${l*.92} 0`,9,bg);
  guts(g,`M${l*.36} ${-b*.42} C${l*.5} ${-b*.5} ${l*.6} ${-b*.46} ${l*.74} ${-b*.3}`,6,bg);g.restore();};
 g.fillStyle=kl;g.fill(P('M440 380 C350 520 270 700 210 1010 L735 1010 C748 820 720 640 650 500 Z'));
 const rij=7;
 for(let i=0;i<rij;i++){const t=i/(rij-1),y=930-t*545,x0=185+Math.pow(t,.9)*262,x1=738-t*150,n=Math.round(7-t*3.2);
  for(let j=0;j<n;j++){const k=j%2?n-1-(j>>1):(j>>1),u=k/(n-1),a=Math.PI*(.68-.21*u)+t*.08+(r()-.5)*.09;
   veer(x0+(x1-x0)*u+(r()-.5)*12,y+Math.sin(u*Math.PI)*30,a,(300-t*120)*(.88+r()*.26),44-t*11);}}
 [['M596 520 C628 556 636 618 616 668 C602 700 570 694 558 660 C542 612 552 556 572 524 Z',22],['M652 496 C708 520 738 590 726 672 C718 722 680 738 652 706 C614 660 604 578 618 506 Z',24]].forEach(([d,b])=>{lijn(d,b);g.fillStyle=kl;g.fill(P(d));});
 s('M688 540 C708 588 710 640 694 690',13);s('M660 552 C672 596 674 640 664 684',8);
 const kop='M706 322 C742 280 758 226 748 158 C716 178 690 204 674 236 C682 164 670 92 628 26 C584 74 560 134 556 204 C532 136 492 84 430 52 C430 114 442 172 468 224 C424 184 372 164 308 168 C332 214 362 252 402 284 C364 284 326 296 292 322 C340 340 396 356 434 392 C446 440 470 492 522 520 C584 546 654 530 700 486 C756 512 806 512 842 484 C812 456 770 440 726 436 C776 420 830 416 890 432 C860 366 790 318 706 322 Z';
 lijn(kop,22);g.fillStyle=kl;g.fill(P(kop));
 s('M704 330 C640 288 520 286 436 392',15);s('M706 326 C688 362 690 402 728 440',14);s('M724 434 C706 454 700 470 700 492',12);
 s('M768 354 C786 354 802 362 818 380',11);s('M744 470 C772 474 796 480 816 488',7);
 ['M722 192 C700 230 692 262 690 294','M628 74 C614 150 610 220 620 284','M452 84 C490 150 522 214 544 288','M344 188 C400 214 448 256 484 310','M326 318 C376 312 416 326 444 350'].forEach(d=>s(d,15));
 ['M654 128 C648 180 648 230 658 282','M596 136 C584 184 580 230 586 276','M508 178 C526 212 542 246 560 284','M404 214 C444 244 478 274 504 304'].forEach(d=>s(d,8));
 ['M480 408 C492 462 534 498 596 502','M508 400 C522 444 556 470 610 474','M538 396 C550 424 576 442 616 446'].forEach(d=>s(d,11));
 g.fillStyle=bg;g.beginPath();g.arc(632,378,33,0,7);g.fill();g.fillStyle=kl;g.beginPath();g.arc(640,380,19,0,7);g.fill();g.fillStyle=bg;g.beginPath();g.arc(647,373,6,0,7);g.fill();
 g.fillStyle=kl;g.fill(P('M556 326 C610 326 664 344 706 380 C664 368 610 356 550 362 Z'));s('M560 322 C612 320 662 336 700 366',10);
 g.restore();
}
// beelden van de plaats van de tegenstander, onderkant op y=1000
const BEELD={
 dom:g=>[['M330 1000 V600 H670 V1000 Z','M360 590 V330 H640 V590 Z','M405 320 V130 L440 100 H560 L595 130 V320 Z','M430 95 L500 0 L570 95 Z','M318 612 H682 V590 H318 Z','M348 345 H652 V322 H348 Z','M330 590 V555 H350 V590 Z','M650 590 V555 H670 V590 Z','M360 325 V292 H378 V325 Z','M622 325 V292 H640 V325 Z'],
  ['M375 960 V690 C375 650 435 650 435 690 V960 Z','M470 1000 V700 C470 655 530 655 530 700 V1000 Z','M565 960 V690 C565 650 625 650 625 690 V960 Z','M395 565 V410 C395 370 445 370 445 410 V565 Z','M475 565 V410 C475 370 525 370 525 410 V565 Z','M555 565 V410 C555 370 605 370 605 410 V565 Z','M432 310 V175 C432 145 468 145 468 175 V310 Z','M483 310 V175 C483 145 517 145 517 175 V310 Z','M532 310 V175 C532 145 568 145 568 175 V310 Z']],
 cunera:g=>[['M335 1000 V520 H665 V1000 Z','M365 510 V250 H635 V510 Z','M420 240 V120 H580 V240 Z','M425 112 C430 70 485 60 494 0 H506 C515 60 570 70 575 112 Z','M322 530 H678 V508 H322 Z','M352 262 H648 V240 H352 Z','M335 510 L345 460 L357 510 Z','M643 510 L655 460 L665 510 Z'],
  ['M455 1000 V840 C455 790 545 790 545 840 V1000 Z','M400 760 V610 C400 570 470 570 470 610 V760 Z','M530 760 V610 C530 570 600 570 600 610 V760 Z','M410 480 V340 C410 300 480 300 480 340 V480 Z','M520 480 V340 C520 300 590 300 590 340 V480 Z','M446 230 V160 C446 140 484 140 484 160 V230 Z','M516 230 V160 C516 140 554 140 554 160 V230 Z']],
 poort:g=>[['M60 1000 V480 H300 V1000 Z','M700 1000 V480 H940 V1000 Z','M30 490 L180 170 L330 490 Z','M670 490 L820 170 L970 490 Z','M290 1000 V600 H710 V1000 Z','M290 610 L340 470 H660 L710 610 Z','M172 180 V110 H188 V180 Z','M812 180 V110 H828 V180 Z'],
  ['M380 1000 V840 C380 690 620 690 620 840 V1000 Z','M155 640 V570 C155 545 205 545 205 570 V640 Z','M795 640 V570 C795 545 845 545 845 570 V640 Z','M155 830 V760 H205 V830 Z','M795 830 V760 H845 V830 Z','M60 520 H300 V508 H60 Z','M700 520 H940 V508 H700 Z','M400 590 V540 H440 V590 Z','M480 590 V540 H520 V590 Z','M560 590 V540 H600 V590 Z']],
 slot:g=>[['M40 1000 V560 H960 V1000 Z','M20 565 L130 390 H870 L980 565 Z','M360 1000 V470 H640 V1000 Z','M340 480 L500 350 L660 480 Z','M190 400 V300 H240 V400 Z','M760 400 V300 H810 V400 Z'],
  ['M452 1000 V830 H548 V1000 Z','M452 760 V600 H548 V760 Z','M385 760 V600 H425 V760 Z','M575 760 V600 H615 V760 Z'].concat([85,175,265,685,775,865].flatMap(x=>[`M${x} 740 V610 H${x+50} V740 Z`,`M${x} 930 V800 H${x+50} V930 Z`]),['M352 1000 V480 H360 V1000 Z','M640 1000 V480 H648 V1000 Z','M40 580 H352 V570 H40 Z','M648 580 H960 V570 H648 Z'])]
};
function tekenBeeld(g,soort,kl,bg){
 g.save();
 if(BEELD[soort]){const [vol,uit]=BEELD[soort](g);g.fillStyle=kl;vol.forEach(d=>g.fill(P(d)));g.fillStyle=bg;uit.forEach(d=>g.fill(P(d)));}
 else if(soort==='kip'){ // Barnevelder kip
  g.fillStyle=kl;g.fill(P('M90 330 C60 470 120 760 420 850 C640 900 800 760 800 540 C800 450 780 380 790 300 L640 280 C640 420 560 520 440 520 C300 520 180 460 90 330 Z'));
  g.fill(P('M640 330 C620 220 680 150 750 160 C830 170 850 240 830 320 L790 420 H650 Z'));g.fill(P('M835 230 L920 275 L830 300 Z'));
  g.fill(P('M660 190 C640 130 660 100 690 110 C700 70 740 70 750 105 C790 85 810 120 790 170 Z'));g.fill(P('M800 300 C840 330 840 390 805 400 C780 380 780 330 800 300 Z'));
  g.fill(P('M400 830 L390 960 L330 1000 H470 L430 960 L440 830 Z'));g.fill(P('M540 830 L540 960 L480 1000 H620 L575 960 L580 830 Z'));
  g.fillStyle=bg;g.beginPath();g.arc(765,235,15,0,7);g.fill();
  ['M260 560 C340 720 520 760 660 620','M330 570 C400 670 520 700 620 600','M400 575 C450 630 530 640 585 580','M130 420 C180 520 260 560 330 560','M160 520 C220 640 300 700 380 730'].forEach(d=>guts(g,d,18,bg));
 }else{ // volleybal
  g.translate(500,580);g.fillStyle=kl;g.beginPath();g.arc(0,0,410,0,7);g.fill();g.beginPath();g.arc(0,0,410,0,7);g.clip();g.strokeStyle=bg;g.lineWidth=20;
  for(let i=0;i<3;i++){g.save();g.rotate(i*Math.PI*2/3);['M0 0 C150 -60 210 -220 170 -420','M-60 -55 C70 -130 90 -270 40 -430','M-125 -85 C-40 -170 -40 -300 -90 -420'].forEach(d=>g.stroke(P(d)));g.restore();}
 }
 g.restore();
}
const PLAATS=[[/utrecht/i,'dom'],[/amersfoort/i,'poort'],[/barneveld/i,'kip'],[/zeist/i,'slot'],[/rhenen/i,'cunera']];
// geen clublogo's van anderen; is er geen duidelijk beeld van de plaats, dan een volleybal
function symboolVoor(naam,plaats){const t=(naam||'')+' '+(plaats||'');const f=PLAATS.find(p=>p[0].test(t));return f?f[1]:'bal';}

function achtergrond(g,logo,label,sub,ont){
 // achtergrond van de opstellingsposter: zwart met een rustig geel patroon, per opstelling anders
 g.fillStyle=ZWART;g.fillRect(0,0,W,H);
 g.save();g.fillStyle=g.strokeStyle='#241f08';PATROON[ont.patroon](g,ont.r,W/2,300,H);g.restore();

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

async function maakWedstrijdCanvas(opts){
 formaat(opts&&opts.formaat);
 const w=opts.w,HM=window.HM,isUitslag=opts.soort==='uitslag'||typeof w.sa==='number';
 const live=HM&&HM.LIVE&&HM.LIVE[HM.liveKey(w)],stand=!!(live||isUitslag),d=new Date(w.t);
 const wbA=HM?HM.isWb(w.a):/woudenberg/i.test(w.a),wbB=HM?HM.isWb(w.b):/woudenberg/i.test(w.b);
 // wij = Woudenberg, of een gevolgd team van een andere club
 const wijA=wbA||(!wbB&&(HM?HM.isW(w.a):true)),wij=wijA?w.a:w.b,zij=wijA?w.b:w.a,wb=wbA||wbB;
 const thuis=HM?(w.plaats==null?wijA:HM.isThuis(w)):true; // uitslag heeft geen plaats: eerstgenoemde speelt thuis
 const beker=!!(HM&&HM.isBeker&&HM.isBeker(w));
 let s1=live?live.stand[0]:w.sa,s2=live?live.stand[1]:w.sb;if(!wijA)[s1,s2]=[s2,s1];
 const uitk=stand&&typeof s1==='number'?(s1>s2?'win':s1<s2?'verlies':'gelijk'):null;
 const sleutel=(w.t||'')+'|'+(w.a||'')+'|'+(w.b||''),team=HM?HM.teamVan(wij):String(w.team||'');
 const o=ontwerp(sleutel,live?null:uitk,wb?team:'',opts.schud||0),r=o.r;
 const [,logo,foto]=await Promise.all([Promise.all([wachtFonts(),laadVet()]),laadLogo(),o.foto?laadFoto(o.foto):null]);
 if(o.basis==='foto'&&!foto)o.basis='geel';
 if(STORY)o.dichtbij=false; // op de story is de haan al bijna beeldvullend
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const zin=wb?slogan(w,{isUitslag,thuis,live,uitk,beker,sleutel,d}):'Succes, '+team.replace(/ (\d+)$/,'\u00a0$1')+'!';

 // tekst eerst opmeten: de strook onderin wordt precies zo hoog als nodig
 const M=64,B=W-2*M,naam=wb?'WOUDENBERG':kortTeam(wij).toUpperCase(),opSchuin=Math.abs(o.helling);
 const n1=pas(g,naam,B,330,90),h1=n1*.7;
 const ww=live?'tegen':uitk==='win'?'wint van':uitk==='verlies'?'verliest van':'tegen';
 const zijN=kortTeam(zij).replace(/ (\d+)$/,'\u00a0$1');
 const r2=(wb?team+' ':'')+ww+' '+zijN;let n2=pas(g,r2,B,88,60),l2=regels(g,r2,B,2);
 const mvp=STORY&&opts.mvp?'Speler van de wedstrijd: '+String(opts.mvp).slice(0,24):'';
 const onder=STORY?270:0,tekstH=h1+26+l2.length*n2*.92+40+150+(o.basis==='foto'?70:0)+(mvp?66:0);
 const top=H-onder-84-tekstH-44-opSchuin/2; // midden van de schuine rand
 const rand=x=>top+o.helling*(x/W-.5);

 // beeldvlak
 const GEELD='#f0b800',ZW='#0a0a0a',opGeel=o.basis!=='zwart',inkt=opGeel?ZW:GEEL,grond=opGeel?GEEL:ZW,links=wijA;
 const beeldH=top+opSchuin,sch=Math.min(STORY?.96:1.12,(beeldH-TOP*.55)/860)*(o.basis==='foto'?(STORY?.64:.8):1)*tus(r,.97,1.06);
 g.fillStyle=grond;g.fillRect(0,0,W,H);
 g.save();g.fillStyle=g.strokeStyle=opGeel?GEELD:'#2b250b';PATROON[o.patroon](g,r,links?480*sch:W-480*sch,beeldH*.45,beeldH);g.restore();
 if(o.basis==='foto'){
  // foto aan de kant van de tegenstander, schuin afgesneden; de haan kraait eroverheen
  const f=FOTO[o.foto],x1=tus(r,400,450),x2=x1-tus(r,90,170),e=x=>links?x:W-x;
  g.save();g.beginPath();g.moveTo(e(x1),0);g.lineTo(e(W),0);g.lineTo(e(W),beeldH);g.lineTo(e(x2),beeldH);g.closePath();g.clip();
  const bw=W-x2,bx=links?x2:0,k=Math.max(bw/foto.naturalWidth,beeldH/foto.naturalHeight)*tus(r,f.z[0],f.z[1]),fw=foto.naturalWidth*k,fh=foto.naturalHeight*k;
  const px=Math.min(bx,Math.max(bx+bw-fw,bx+bw*.56-fw*f.f[0])),py=Math.min(0,Math.max(beeldH-fh,beeldH*.45-fh*f.f[1]));
  g.drawImage(foto,px,py,fw,fh);g.restore();
  g.fillStyle=ZW;vlak(g,[e(x1-9),0,e(x1+9),0,e(x2+9),beeldH,e(x2-9),beeldH]);
 }else{
  // beeld van de tegenstander: klein, op de rand van de strook, aan de overkant
  const soort=wb?symboolVoor(zij,thuis?'':w.plaats):'bal',bh=(soort==='dom'||soort==='cunera'?330:soort==='poort'||soort==='slot'?265:235)*tus(r,.94,1.06),x=links?W-M-bh*.5-(bh>300?40:0):M+bh*.5+(bh>300?40:0);
  g.save();g.translate(x-bh/2,rand(x)-bh+ (soort==='bal'?-6:Math.abs(o.helling)*bh/W+4));g.scale(bh/1000,bh/1000);if(!links){g.translate(1000,0);}else if(soort==='kip'){g.translate(1000,0);g.scale(-1,1);}
  if(!links)g.translate(-1000,0);tekenBeeld(g,soort,inkt,grond);g.restore();
 }
 // de haan: groot, vooraan, kijkt de tegenstander aan; soms van heel dichtbij, dan valt de kam deels buiten beeld
 g.save();if(o.dichtbij&&wb)g.translate(links?-215*sch:215*sch,beeldH*.16);const hs=o.dichtbij&&wb?sch*1.32:sch;
 g.translate(links?tus(r,-120,-70)*sch-(o.basis==='foto'?70:0):W+tus(r,70,120)*sch+(o.basis==='foto'?70:0),(o.dichtbij&&wb?beeldH-1000*hs+tus(r,150,190)*hs-beeldH*.16+60:beeldH-1000*sch+tus(r,110,150)*sch));g.scale((links?1:-1)*hs,hs);
 if(wb)tekenHaan(g,o.basis==='foto'?ZW:inkt,grond,r);else{g.translate(180,60);g.scale(.8,.8);tekenBeeld(g,'bal',inkt,grond);}
 g.restore();

 // strook met tekst
 const sg=o.strook==='geel',st=sg?GEEL:ZW,t1=sg?ZW:GEEL,t2=sg?ZW:'#fff';
 g.fillStyle=o.basis==='zwart'&&!sg?GEEL:ZW;vlak(g,[0,rand(0)-14,W,rand(W)-14,W,H,0,H]);
 if(o.basis==='geel'&&!sg){g.fillStyle='#fff';vlak(g,[0,rand(0)-14,W,rand(W)-14,W,rand(W)+2,0,rand(0)+2]);}
 g.fillStyle=st;vlak(g,[0,rand(0),W,rand(W),W,H,0,H]);
 g.textAlign='left';g.textBaseline='alphabetic';
 let y=top+opSchuin/2+44+h1;
 g.fillStyle=t1;g.font=VET(n1);g.fillText(naam,M-n1*.02,y);y+=26;
 g.fillStyle=t2;g.font=VET(n2);l2.forEach(l=>{y+=n2*.86;g.fillText(l,M,y);y+=n2*.06;});y+=40;
 // tijd of stand groot, daarnaast de gegevens
 const groot=stand?s1+'-'+s2:(HM?HM.tijd(d):'')||'';
 g.fillStyle=t1;g.font=VET(200);let gx=M;if(groot){g.fillText(groot,M-4,y+140);gx+=g.measureText(groot).width+34;}
 const dag=HM?HM.dag(d):d.toLocaleDateString('nl-NL'),info=[];
 if(stand){
  const sets=(live?(live.sets||[]).map(s=>s.slice()):String(w.sets||'').split(/,\s*/).filter(Boolean).map(s=>s.split('-').map(Number))).map(s=>(wijA?s[0]+'-'+s[1]:s[1]+'-'+s[0]));
  info.push(live?'Nu bezig':dag);if(sets.length){const t=sets.join('  ');info.push(t);}
 }else{
  info.push(dag);info.push(opts.zaal||[w.zaal,w.plaats].filter(Boolean).join(', ')||(thuis?'De Camp, Woudenberg':'Locatie volgt'));
 }
 const pl=p=>(/^#(\d+)/.exec(p||'')||[])[1],pw=pl(wijA?opts.plekA:opts.plekB),pz=pl(wijA?opts.plekB:opts.plekA);
 if(pw&&pz)info.push('Nummer '+pw+' tegen nummer '+pz);
 const ih=info.length>2?48:56;g.fillStyle=t2;
 info.forEach((t,i)=>{let n=i?34:40;const f=()=>{g.font=(i?'600 ':'700 ')+n+'px Inter,system-ui,sans-serif';};f();while(n>22&&g.measureText(t).width>W-M-gx-(i===info.length-1?170:0)){n--;f();}g.fillText(t,gx,y+140-(info.length-1-i)*ih-(info.length>2?0:14));});
 y+=150;
 if(o.basis==='foto'){y+=62;g.fillStyle=t1;pas(g,zin,B-190,58,34);g.fillText(zin,M,y);y+=8;}
 if(mvp){y+=58;g.fillStyle=t1;pas(g,mvp,B,54,34);g.fillText(mvp,M,y);}
 // onderregel
 g.fillStyle=sg?'rgba(0,0,0,.72)':'rgba(255,255,255,.7)';g.font=TXT(24);const vy=H-onder-40;
 const cr=o.basis==='foto'&&FOTO[o.foto].c;g.fillText('volleybalwoudenberg.nl'+(cr?'     '+cr:''),M,vy);
 if(logo&&logo.naturalWidth){const lh=100,lw=lh*logo.naturalWidth/logo.naturalHeight;g.drawImage(logo,W-M-lw,vy+8-lh,lw,lh);}

 // de zin aan de kant van de tegenstander
 if(o.basis!=='foto'){
  let n=78;const mw=STORY?250:330;g.font=VET(n);let L=regels(g,zin,mw,5);
  while(n>44&&(L.length>4||L.some(l=>g.measureText(l).width>mw))){n-=2;g.font=VET(n);L=regels(g,zin,mw,5);}
  g.fillStyle=inkt;g.textAlign=links?'right':'left';L.forEach((l,i)=>g.fillText(l,links?W-M:M,TOP+n*.7-10+i*n*.92));
 }
 return cv;
}

// slimme zin onderaan: past bij winst/verlies, het aantal sets, beker, en hoe dichtbij de wedstrijd is
function slogan(w,c){
 const k=c.sleutel;
 if(c.live)return 'Nu bezig: kom op, geel-zwart!';
 if(c.isUitslag){
  const lang=w.sa+w.sb===5;
  if(c.uitk==='win'){
   if(lang)return kies(['Wat een thriller! Gewonnen in 5 sets!','Nagelbijter, maar we hebben hem!'],k);
   if(c.beker)return 'Bekerwinst voor Woudenberg!';
   return kies(['De haan kraait victorie!','Samen geel & zwart!','Wat een wedstrijd!','Dit smaakt naar meer!','Geel-zwart feest!','Kukelekuuu, gewonnen!'],k);
  }
  if(c.uitk==='verlies')return lang?'Gestreden tot de laatste bal!':kies(['Kop omhoog, we gaan door!','Volgende keer pakken we ze!','Bedankt voor de steun!','De haan komt terug!'],k);
  return 'Samen geel & zwart!';
 }
 const dagen=Math.round((new Date(c.d).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5),camp=c.thuis&&(!w.zaal||/camp/i.test(w.zaal));
 if(dagen===0)return camp?'Vandaag in De Camp!':'Vandaag is het zover!';
 if(dagen===1)return camp?'Morgen in De Camp, kom langs!':'Morgen is het zover!';
 if(c.beker)return kies(['Bekerkoorts!','Tijd voor een bekerstunt!'],k);
 if(camp)return kies(['Kom aanmoedigen in De Camp!','Maak lawaai in De Camp!','De Camp kleurt geel!','Jouw steun telt mee!','De haan staat klaar!'],k);
 return kies(['Succes onderweg, Woudenberg!','Geel-zwart op reis!','Laat ze zien wat we kunnen!','De haan gaat op pad!'],k);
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
 const ont=ontwerp((t.team||'')+'|'+n+'|'+r,null,'',schud||0);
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
