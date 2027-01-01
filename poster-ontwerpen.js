// poster-ontwerpen.js – de haan en de ontwerpen van de wedstrijdposters (stijl van 1 januari 2027, goedgekeurd door Yannick).
// poster.js verzamelt de gegevens (d), kiest een ontwerp en levert het gereedschap (K). Alles wordt ter plekke getekend: geen AI, geen plaatjes van buiten.
// d: naam, r2 (tegen wie), zij, groot (tijd of stand), info (dag, plaats of sets, plek), stand, soort (beeld van de tegenstander), links (haan links), wb (Woudenberg), mvp, logo, foto
// Regels van de club: de haan is altijd groter dan de tegenstander, geen clublogo's van anderen, geen slogans, personen op foto's alleen bijsnijden.
// Een team van een andere club krijgt geen haan maar een volleybal.
(function(){
'use strict';
const W=1080,M=72,B=W-2*M,GEEL='#ffd100',ZW='#0b0a08',WIT='#fff8e6',LICHT='#ffe26b',AMBER='#f7a600',BRUIN='#5e3000';
const P=d=>new Path2D(d);

// ---- de haan: staand, trots, met een volle staart. Raster van 1000 breed: voeten op (590,988), kam op y=52, snavel naar rechts ----
// een veer: lint langs een bezier, het dikst op plek m (0-1), spits aan het eind
function lint(d,b,m){
 const n=d.match(/-?\d+(\.\d+)?/g).map(Number),L=[],R=[],N=40;
 for(let i=0;i<=N;i++){const t=i/N,u=1-t,f=k=>u*u*u*n[k]+3*u*u*t*n[k+2]+3*u*t*t*n[k+4]+t*t*t*n[k+6],e=k=>3*u*u*(n[k+2]-n[k])+6*u*t*(n[k+4]-n[k+2])+3*t*t*(n[k+6]-n[k+4]);
  const x=f(0),y=f(1),dx=e(0),dy=e(1),l=Math.hypot(dx,dy)||1,w=b*(t<m?.35+.65*Math.sin(t/m*Math.PI/2):Math.pow(Math.max(0,Math.cos((t-m)/(1-m)*Math.PI/2)),.85))/2;L.push([x-dy/l*w,y+dx/l*w]);R.unshift([x+dy/l*w,y-dx/l*w]);}
 const p=new Path2D();L.concat(R).forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));p.closePath();return p;
}
const linten=(l,m)=>l.map(([d,b])=>lint(d,b,m));
let V=null;
function delen(){return V||(V={
 staart:linten([['M400 560 C300 600 190 640 120 790',52],['M395 545 C270 540 130 560 50 710',56],['M390 530 C250 470 80 470 -10 610',60],['M390 515 C250 390 60 360 -50 480',62],['M392 505 C280 310 90 230 -60 330',64],['M398 500 C330 240 150 110 -30 180',66],['M410 500 C390 210 250 30 60 60',66],['M425 505 C450 250 370 70 220 10',58]],.5),
 lijf:P('M762 206 C750 262 764 306 796 356 C844 436 848 540 792 620 C738 694 650 732 560 724 C446 714 366 640 344 548 C336 506 350 458 384 440 C432 478 498 452 546 392 C594 330 622 270 638 194 C654 138 756 138 762 206 Z'),
 dij1:P('M440 660 C440 740 470 790 496 822 C530 800 580 750 590 690 Z'),dij2:P('M540 680 C548 764 590 812 618 846 C656 812 690 750 694 670 Z'),
 poot1:[lint('M492 800 C486 850 470 890 448 940',30,.1)].concat(linten([['M450 926 C480 944 510 960 556 962',20],['M450 926 C470 956 490 972 522 984',20],['M452 926 C430 944 404 958 372 962',18],['M466 880 C448 884 432 880 416 868',15]],.2)),
 poot2:[lint('M616 826 C618 872 610 906 598 956',32,.1)].concat(linten([['M598 942 C634 956 668 970 716 970',21],['M598 942 C622 970 646 986 680 996',21],['M600 942 C574 962 546 974 512 976',19],['M610 898 C592 904 574 900 556 888',16]],.2)),
 vleugel:linten([['M700 606 C620 700 500 712 400 676',70],['M704 590 C620 660 490 668 372 628',74],['M712 566 C630 610 490 622 352 572',84]],.42),
 kraag:linten([['M668 290 C640 370 540 430 430 480',50],['M664 250 C640 370 570 460 470 530',52],['M680 250 C666 390 610 480 524 566',54],['M698 250 C694 400 656 500 586 590',54],['M714 250 C722 400 704 500 654 596',54],['M728 250 C750 380 752 480 724 580',52],['M738 250 C776 360 792 450 786 540',46]],.6),
 nek:P('M760 210 C748 262 758 310 776 344 C740 400 640 410 566 380 C602 330 626 270 638 200 C654 140 756 140 760 210 Z'),
 lel:P('M742 240 C772 258 786 300 770 332 C758 350 738 340 734 316 C730 290 730 262 730 244 Z'),
 kam:P('M752 176 C766 160 770 144 764 128 C756 138 746 144 736 146 C742 118 736 92 720 70 C708 90 700 110 698 132 C690 102 672 76 648 62 C646 88 652 112 664 136 C646 116 624 104 600 100 C606 122 620 142 638 158 C624 156 610 158 598 166 C614 180 632 190 652 194 Z'),
 snavel:[P('M744 168 C776 164 806 182 820 220 C800 210 780 210 754 216 Z'),P('M748 222 C770 218 788 222 800 234 C784 246 764 248 744 242 Z')],
 oog:P('M694 178 C710 176 728 182 742 194 C736 208 718 212 706 204 C698 198 694 188 694 178 Z')});}
// kl = kleur van de haan, bg = kleur van de naden en het oog, gat = dikte van de naden
function tekenHaan(g,kl,bg,gat){
 const D=delen(),vul=(p,b,zacht)=>{if(b){g.strokeStyle=bg;g.lineWidth=b*2+(zacht||0);g.stroke(p);}g.fillStyle=kl;g.fill(p);if(zacht){g.strokeStyle=kl;g.lineWidth=zacht;g.stroke(p);}};
 g.save();g.lineJoin='round';g.lineCap='round';
 vul(D.dij1);D.poot1.forEach(p=>vul(p));vul(D.dij2,gat);D.poot2.forEach(p=>vul(p));
 D.staart.forEach(p=>vul(p,gat));vul(D.lijf,gat);D.vleugel.forEach(p=>vul(p,gat));D.kraag.forEach(p=>vul(p,gat));vul(D.nek);
 vul(D.lel,gat);vul(D.kam,0,9);D.snavel.forEach(p=>vul(p));
 g.fillStyle=bg;g.fill(D.oog);g.fillStyle=kl;g.beginPath();g.arc(721,194,5.5,0,7);g.fill();g.restore();
}

function maak(K){
 const {tus,stip,tekenBeeld}=K,hoog=d=>d.soort==='dom'||d.soort==='cunera';
 const kant=(d,x)=>d.links?x:W-x,onder=()=>K.H-(K.STORY?250:0),boven=()=>K.STORY?225:0;
 const bol=(g,x,y,R,kl,bg)=>{g.save();g.translate(x-R/.82,y-R*1.16/.82);g.scale(R/410,R/410);tekenBeeld(g,'bal',kl,bg);g.restore();};
 // haan met de voeten midden op x,y en h hoog; kijkt naar de kant van de tegenstander
 function haan(g,d,x,y,h,kl,bg,gat){
  if(!d.wb){bol(g,x,y-h*.34,h*.34,kl,bg);return;}
  g.save();g.translate(x,y);const s=h/945;g.scale(d.links?s:-s,s);g.translate(-590,-988);tekenHaan(g,kl,bg,gat||5);g.restore();}
 // beeld van de tegenstander: onderkant op y, midden op x
 function beeld(g,d,x,y,h,kl,bg){g.save();g.translate(x,y-h*(d.soort==='bal'?.99:1));g.scale(h/1000*(d.soort==='kip'&&d.links?-1:1),h/1000);g.translate(-500,0);tekenBeeld(g,d.soort,kl,bg);g.restore();}
 const bh=(d,laag,hg)=>hoog(d)?hg:laag;

 // ---- letters ----
 const F=(n,w)=>(w||800)+' '+n+'px "Barlow Condensed",Poppins,sans-serif',vlakte=(g,x,y,b,h,k)=>{g.fillStyle=k;g.fillRect(x,y,b,h);};
 const pas=(g,t,mw,n,w)=>{g.font=F(n,w);const b=g.measureText(t).width;if(b>mw)n=Math.floor(n*mw/b);g.font=F(n,w);return n;};
 const tx=(g,t,x,y,kl,al)=>{g.fillStyle=kl;g.textAlign=al||'left';g.textBaseline='alphabetic';g.fillText(t,x,y);};
 const inp=(g,t,x,y,n,mw,kl,al,w)=>{const f=()=>{g.font=(w||600)+' '+n+'px Inter,system-ui,sans-serif';};f();while(n>18&&g.measureText(t).width>mw){n--;f();}tx(g,t,x,y,kl,al);};
 const logo=(g,d,x,y,h)=>{const l=d.logo;if(l&&l.naturalWidth){const b=h*l.naturalWidth/l.naturalHeight;g.drawImage(l,x-b,y-h,b,h);}};
 // tegen wie: op één regel als dat leesbaar past, anders op twee
 const tegen=(g,d,mw,max)=>{const t=(d.kop?d.kop+' ':'')+d.zij;if(pas(g,t,mw,max,700)>=52||!d.kop)return [[t,pas(g,t,mw,max,700)]];return [[d.kop,pas(g,d.kop,mw,54,700)],[d.zij,pas(g,d.zij,mw,60,700)]];};
 const schrijfTegen=(g,L,x,y,kl,al)=>{let yy=y;L.slice().reverse().forEach(([t,n])=>{g.font=F(n,700);tx(g,t,x,yy,kl,al);yy-=n*.98;});return yy+L[0][1]*.98-L[0][1]*.72;}; // geeft de bovenkant terug
 // voet: lijn met daaronder dag, plaats of sets, plek en eventueel de speler van de wedstrijd
 const voetH=d=>(d.info.length>2?190:152)+(d.mvp?48:0);
 function voet(g,d,k1,k2,zonderLijn){const y=onder()-voetH(d);if(!zonderLijn)vlakte(g,M,y,B,3,k1);inp(g,d.info[0],M,y+52,31,B-230,k1,'left',700);let yy=y+94;d.info.slice(1).concat(d.mvp||[]).forEach((t,i,l)=>{inp(g,t,M,yy,27,B-230,d.mvp&&i===l.length-1?k1:k2,'left',d.mvp&&i===l.length-1?700:600);yy+=d.mvp&&i===l.length-2?46:38;});logo(g,d,W-M,onder()-32,100);return y;}
 // tekstblok onderin: naam over de volle breedte, daaronder tegen wie en de tijd of stand
 function blok(g,d,k1,k2,meet,max){
  const y0=onder()-voetH(d)-42,ng=d.groot?pas(g,d.groot,300,150):0,gb=d.groot?g.measureText(d.groot).width+40:0,L=tegen(g,d,B-gb,74),hT=Math.max(ng*.7,L.length>1?L[0][1]*.72+L[1][1]*.98:L[0][1]*.72),nn=pas(g,d.naam,B,max||300),y1=y0-hT-32,top=Math.round(y1-nn*.7);
  if(meet)return top;
  voet(g,d,k1,k2);if(d.groot){g.font=F(ng);tx(g,d.groot,W-M,y0,k1,'right');}schrijfTegen(g,L,M,y0,k2);g.font=F(nn);tx(g,d.naam,M-4,y1,k1);return top;
 }
 const kop=(g,d,k1,k2)=>{const y=boven()+M;inp(g,d.info[0],M,y+28,34,560,k1,'left',700);inp(g,d.info[1]||'',M,y+72,28,560,k2||k1);if(d.groot){pas(g,d.groot,300,150);tx(g,d.groot,W-M,y+92,k1,'right');}return y+110;};
 // onderkant bij ontwerpen met de dag en tijd bovenin
 function staartblok(g,d,k1,k2,meet,zonderGroot){const e=onder(),L=tegen(g,d,B-190,82),x=[d.info[2],d.mvp].filter(Boolean),y2=e-62-x.length*40,hT=L.length>1?L[0][1]*.72+L[1][1]*.98:L[0][1]*.72,nn=pas(g,d.naam,B,300),y1=y2-hT-(x.length?34:50),top=Math.round(y1-nn*.7);if(meet)return top;
  x.forEach((t,i)=>inp(g,t,M,y2+44+i*40,28,B-200,t===d.mvp?k1:k2,'left',t===d.mvp?700:600));schrijfTegen(g,L,M,y2,k2);g.font=F(nn);tx(g,d.naam,M-4,y1,k1);logo(g,d,W-M,e-56,96);return top;}

 // ---- achtergronden ----
 // drukkorrel: fijne spettertjes, zoals echte zeefdruk
 function korrel(g,r){g.save();for(let i=0;i<5200;i++){g.globalAlpha=.05+r()*.1;g.fillStyle=r()<.5?'#000':'#fff';const q=r()*1.5+.4;g.fillRect(r()*W,r()*K.H,q,q);}g.restore();}
 function heuvel(g,y,a,kl,f){g.fillStyle=kl;g.beginPath();g.moveTo(0,K.H);for(let x=0;x<=W;x+=10)g.lineTo(x,y+Math.sin(x/W*3.1+f)*a+Math.sin(x/W*7+f*2)*a*.25);g.lineTo(W,K.H);g.fill();}
 function gras(g,r,y,n){for(let i=0;i<n;i++){const x=r()*W,yy=y+Math.abs(x-W/2)*.03,l=8+r()*22;g.beginPath();g.moveTo(x-3,yy+6);g.quadraticCurveTo(x,yy-l*.6,x+(r()-.5)*16,yy-l);g.quadraticCurveTo(x+2,yy-l*.4,x+4,yy+6);g.fill();}}
 function raster(g,cx,cy,R,kl,y1,st){g.fillStyle=kl;for(let y=0,j=0;y<y1;y+=st*.85,j++)for(let x=(j&1)*st/2;x<W+st;x+=st){const q=1-Math.hypot(x-cx,y-cy)/R;if(q>.02)stip(g,x,y,q*st*.43);}}
 function sterren(g,r,n,y1,vrij){g.fillStyle='#ffe9a3';for(let i=0;i<n;i++){const x=r()*W,y=r()*y1,s=1.2+r()*2.2;if(!vrij||!vrij(x,y))stip(g,x,y,s);}}
 function huizen(g,r,y,hm,lijn,raam){let x=-r()*40;g.lineWidth=4;g.lineJoin='miter';while(x<W){const b=60+r()*70,h=hm*(.45+r()*.55),t=r(),p=new Path2D();p.moveTo(x,y+60);p.lineTo(x,y-h*.55);if(t<.65)p.lineTo(x+b/2,y-h);p.lineTo(x+b,y-h*.55);p.lineTo(x+b,y+60);g.fillStyle=ZW;g.fill(p);g.strokeStyle=lijn;g.stroke(p);g.fillStyle=raam;for(let i=0;i<3;i++)if(r()<.62)g.fillRect(x+12+i*b*.27,y-h*.4+r()*6,9,13);x+=b;}}

 const O={};
 // 1. zonsopgang of avondrood: de haan op een heuvel, de tegenstander ver weg aan de horizon
 O.zon=(g,d,r)=>{
  const hz=blok(g,d,0,0,true)-22,k=[['#e98a00','#f09a00','#f7ab00','#ffbf00',GEEL,LICHT,'#b35f00',BRUIN],['#c25a00','#d97000','#ee8d00','#f7a600','#ffbf00','#ffdf5c','#8a3c00','#4a2200'],['#ffc21a','#ffca1f',GEEL,'#ffdb3d','#ffe26b','#fff0ad','#d18a00','#8a5200']][Math.floor(r()*3)];
  const sx=kant(d,tus(r,540,680)),sy=hz*tus(r,.46,.58),s=Math.max(1,hz/850);vlakte(g,0,0,W,K.H,k[0]);[760,620,490,370,258].forEach((R,i)=>{g.fillStyle=k[i+1];stip(g,sx,sy,R*s*tus(r,.96,1.04));});
  const f=r()*6;heuvel(g,hz-70,34,k[6],f);beeld(g,d,kant(d,W-150),hz-34,bh(d,150,215),k[7],k[3]);heuvel(g,hz-28,22,k[7],r()*6);
  haan(g,d,kant(d,tus(r,490,520)),hz+14,Math.min(hz*.9,(hz-boven())*.98,930),ZW,k[4]);
  g.fillStyle=ZW;g.beginPath();g.moveTo(0,K.H);g.lineTo(0,hz+20);g.bezierCurveTo(300,hz-12,760,hz-8,W,hz+28);g.lineTo(W,K.H);g.fill();gras(g,r,hz+12,70);blok(g,d,GEEL,WIT);
 };
 // 2. goud uit het donker: de haan van dichtbij, lost naar onderen op in rasterstippen
 O.goud=(g,d,r)=>{
  const t=blok(g,d,0,0,true),om=r()<.35,ach=om?GEEL:ZW,ink=om?ZW:GEEL,y1=t-28,h=(y1-boven()*.55)*1.56;vlakte(g,0,0,W,K.H,ach);
  raster(g,kant(d,tus(r,560,760)),y1*tus(r,.35,.6),tus(r,640,780),om?'#eaa800':'#8a5a00',y1,20);
  if(d.wb)haan(g,d,kant(d,tus(r,390,430)),boven()*.55+h+14,h,ink,ach,4);else bol(g,W/2,y1*.56,y1*.42,ink,ach);
  g.fillStyle=ach;const y0=y1-290;for(let y=y0,j=0;y<y1+10;y+=15,j++)for(let x=(j&1)*9;x<W+20;x+=18)stip(g,x,y,Math.min(1.25,(y-y0)/255)*10.5);
  vlakte(g,0,y1,W,K.H,ach);blok(g,d,ink,om?ZW:WIT);
 };
 // 3. veel ruimte: de haan staat op de naam
 O.rust=(g,d,r)=>{
  const k=[[GEEL,ZW,ZW],[ZW,GEEL,WIT],[WIT,ZW,ZW]][Math.floor(r()*3)],top=staartblok(g,d,0,0,true);vlakte(g,0,0,W,K.H,k[0]);
  if(k[0]===WIT){g.fillStyle=GEEL;stip(g,kant(d,tus(r,560,660)),top-370,tus(r,300,340));}
  const yk=kop(g,d,k[1],k[2]);haan(g,d,kant(d,tus(r,490,520)),top+8,Math.min(top-yk-34,900),k[1],k[0]===WIT?GEEL:k[0]);
  beeld(g,d,kant(d,W-M-62),top+2,bh(d,128,190),k[1],k[0]);staartblok(g,d,k[1],k[2]);
 };
 // 4. weerhaan op de torenspits, met de pijl naar de tegenstander
 O.weerhaan=(g,d,r)=>{
  const t=blok(g,d,0,0,true),vl=t-52,x=kant(d,400),h=Math.min(440,(vl-boven()*.7)*.56),v=vl-(vl-boven()*.7-h)+(K.STORY?0:10),mx=kant(d,tus(r,540,590)),R=372,my=v-h*.18;vlakte(g,0,0,W,K.H,'#14110a');
  g.fillStyle=GEEL;stip(g,mx,my,R);g.fillStyle='#f5b800';for(let i=0;i<6;i++){const a=r()*7,q=r()*R*.7;stip(g,mx+Math.cos(a)*q,my+Math.sin(a)*q,16+r()*40);}sterren(g,r,60,vl-60,(a,b)=>Math.hypot(a-mx,b-my)<R+30);
  const top=v+64;g.fillStyle=ZW;g.beginPath();g.moveTo(x,top);g.lineTo(x+(vl-top+60)*.36,vl+60);g.lineTo(x-(vl-top+60)*.36,vl+60);g.fill();g.strokeStyle=GEEL;g.lineWidth=4;for(let y=top+96;y<vl;y+=54){const b=(y-top)*.35;g.beginPath();g.moveTo(x-b,y);g.lineTo(x+b,y);g.stroke();}
  g.fillStyle=ZW;const s=d.links?1:-1;g.fillRect(x-6,v-26,12,110);stip(g,x,v+70,20);g.fillRect(x-230,v+20,460,11);g.fill(P(`M${x+s*290} ${v+25} L${x+s*214} ${v-6} L${x+s*232} ${v+25} L${x+s*214} ${v+56} Z`));g.fill(P(`M${x-s*250} ${v-6} L${x-s*190} ${v+25} L${x-s*250} ${v+56} L${x-s*226} ${v+25} Z`));
  haan(g,d,x,v,h,ZW,GEEL,6);huizen(g,r,vl,110,'#b88a00',GEEL);beeld(g,d,kant(d,W-170),vl+4,bh(d,205,290),GEEL,ZW);vlakte(g,0,vl,W,K.H,ZW);vlakte(g,0,vl,W,5,GEEL);blok(g,d,GEEL,WIT);
 };
 // 5. foto over de volle breedte, alleen bij het team dat erop staat; personen alleen bijgesneden
 O.foto=(g,d)=>{
  const t=blok(g,d,0,0,true,250),f=d.foto,h=t+110,k=Math.max(W/f.naturalWidth,h/f.naturalHeight),fw=f.naturalWidth*k,fh=f.naturalHeight*k;vlakte(g,0,0,W,K.H,ZW);g.save();g.beginPath();g.rect(0,0,W,h);g.clip();g.drawImage(f,(W-fw)*.47,Math.min(0,(h-fh)*.5),fw,fh);g.restore();
  const v=g.createLinearGradient(0,t-230,0,t+110);v.addColorStop(0,'rgba(11,10,8,0)');v.addColorStop(.72,ZW);g.fillStyle=v;g.fillRect(0,t-230,W,345);haan(g,d,kant(d,K.STORY?300:190),t+5,K.STORY?400:270,GEEL,ZW,7);blok(g,d,GEEL,WIT,false,250);
 };
 // 6. reuzencijfers: de tijd of de stand vult het vlak, de haan staat ervoor
 O.cijfers=(g,d,r)=>{
  const k=[[WIT,GEEL,ZW,ZW],[GEEL,'#ffe680',ZW,ZW],[ZW,'#4a3900',GEEL,WIT]][Math.floor(r()*3)],top=staartblok(g,d,0,0,true),y0=boven()+M+108;vlakte(g,0,0,W,K.H,k[0]);
  const T=(d.groot||'VVW').split(/[:-]/),hh=top-y0-22,rij=d.stand||T.length<2?[d.groot||'VVW']:T,ch=(hh-(rij.length-1)*26)/rij.length;
  rij.forEach((t,i)=>{g.save();g.font=F(400);const m=g.measureText(t).width;g.translate(M-8,y0+ch+i*(ch+26));g.scale((B+16)/m,ch/280);tx(g,t,0,0,k[1]);g.restore();});
  const y=boven()+M;inp(g,d.info[0]+(d.stand||!d.groot?'':', '+d.groot),M,y+28,34,B,k[2],'left',700);if(d.info[1])inp(g,d.info[1],M,y+72,28,B,k[3]);
  haan(g,d,kant(d,tus(r,500,540)),top+8,Math.min(hh*.96,900),k[2],k[1]);beeld(g,d,kant(d,W-M-62),top+2,bh(d,128,190),k[2],k[1]);staartblok(g,d,k[2],k[3]);
 };
 // 7. twee helften: geel en zwart wisselen precies op de haan
 O.duo=(g,d,r)=>{
  const t=blok(g,d,0,0,true)-34,h=Math.min(t-boven()-20,900),x=kant(d,tus(r,500,540)),a=tus(r,-170,170),c=x+(d.links?-20:20)+tus(r,-50,50),p=()=>{g.beginPath();g.moveTo(-10,-10);g.lineTo(c+a,-10);g.lineTo(c-a,t);g.lineTo(-10,t);g.closePath();},om=r()<.5,l=om?GEEL:ZW,q=om?ZW:GEEL;
  vlakte(g,0,0,W,t,q);p();g.fillStyle=l;g.fill();haan(g,d,x,t-6,h,l,q);g.save();p();g.clip();vlakte(g,0,0,W,t,l);haan(g,d,x,t-6,h,q,l);g.restore();
  const ox=kant(d,W-120),op=d.links?l:q;beeld(g,d,ox,t,bh(d,140,205),op,op===ZW?GEEL:ZW);vlakte(g,0,t,W,K.H,ZW);vlakte(g,0,t,W,8,GEEL);blok(g,d,GEEL,WIT);
 };
 // 8. kraaien: geluidsgolven uit de snavel rollen over de tegenstander
 O.kraai=(g,d,r)=>{
  const t=blok(g,d,0,0,true)-30,h=Math.min((t-boven()-10),900),x=kant(d,470),y=t-4,s=h/945,bx=x+(d.links?1:-1)*225*s,by=y-766*s,om=r()<.5,ach=om?GEEL:ZW,ink=om?ZW:GEEL;vlakte(g,0,0,W,K.H,ach);
  g.save();g.beginPath();g.rect(0,0,W,t);g.clip();const st=tus(r,58,76),n=22;g.strokeStyle=om?'#f0ae00':'#7a5200';for(let i=1;i<n;i++){g.lineWidth=Math.max(3,st*.5*(1-i/n));g.beginPath();g.arc(bx,by,i*st,0,7);g.stroke();}g.restore();
  haan(g,d,x,y,h,ink,ach);g.save();g.translate(kant(d,W-130),t);g.rotate((d.links?1:-1)*tus(r,.05,.1));beeld(g,d,0,4,bh(d,145,215),ink,ach);g.restore();vlakte(g,0,t,W,K.H,om?ZW:GEEL);om?blok(g,d,GEEL,WIT):blok(g,d,ZW,ZW);
 };
 // 9. drukgang: dezelfde haan drie keer over elkaar, net verschoven zoals bij losse drukgangen
 O.druk=(g,d,r)=>{
  const top=staartblok(g,d,0,0,true),om=r()<.4;vlakte(g,0,0,W,K.H,om?ZW:WIT);const yk=kop(g,d,om?GEEL:ZW,om?WIT:ZW),h=Math.min(top-yk-48,880),s=d.links?1:-1,dx=tus(r,46,64),dy=tus(r,8,26),x=kant(d,450),L=om?['#6b4700',AMBER,GEEL]:['#ffe26b','#ffb800',ZW];
  L.forEach((k,i)=>haan(g,d,x+s*dx*(2-i),top+8-dy*(2-i)*.4,h,k,i===2?(om?ZW:WIT):k,i===2?5:1));
  beeld(g,d,kant(d,W-M-56),top+2,bh(d,122,180),om?GEEL:ZW,om?ZW:WIT);staartblok(g,d,om?GEEL:ZW,om?WIT:ZW);
 };
 // 10. de haan op een reusachtige volleybal
 O.bal=(g,d,r)=>{
  const t=blok(g,d,0,0,true)-24,k=[[AMBER,GEEL,'#c97a00'],[GEEL,WIT,'#e0a800'],['#14110a',GEEL,'#b88a00']][Math.floor(r()*3)],R=tus(r,470,540),yb=t-(t-boven())*.24,cx=kant(d,tus(r,500,540)),h=Math.min(yb-boven()-10,860);vlakte(g,0,0,W,K.H,k[0]);
  if(k[0]==='#14110a')sterren(g,r,90,t);else{g.fillStyle=k[0]===AMBER?'#ffb81f':'#ffdd45';for(let i=0;i<16;i++){const a=i*Math.PI/8+r()*.1;g.beginPath();g.moveTo(cx,yb);g.lineTo(cx+Math.cos(a)*2200,yb+Math.sin(a)*2200);g.lineTo(cx+Math.cos(a+.2)*2200,yb+Math.sin(a+.2)*2200);g.fill();}}
  g.save();g.beginPath();g.rect(0,0,W,t);g.clip();g.translate(cx,yb+R);g.rotate(tus(r,-1,1));bol(g,0,0,R,k[1],k[2]);g.restore();
  const donker=k[0]==='#14110a';if(d.wb)haan(g,d,cx,yb+12,h,donker?WIT:ZW,donker?'#14110a':k[0]);beeld(g,d,kant(d,W-110),t,bh(d,125,190),donker?WIT:ZW,k[0]);vlakte(g,0,t,W,K.H,ZW);blok(g,d,GEEL,WIT);
 };
 // 11. reus: de haan torent boven de stad van de tegenstander uit
 O.reus=(g,d,r)=>{
  const t=blok(g,d,0,0,true)-30,k=r()<.5?['#14110a','#3a2b00','#5c4300',GEEL]:[AMBER,'#ffb81f','#ffc93d',ZW],h=Math.min((t-boven()*.8)*1.2,1120),cx=kant(d,tus(r,470,510)),top=boven()*.8+20;vlakte(g,0,0,W,K.H,k[0]);
  for(let i=0;i<5;i++){const x=tus(r,0,W),a=tus(r,-.45,.45);g.fillStyle=k[1];g.beginPath();g.moveTo(x-16,t);g.lineTo(x+16,t);g.lineTo(x+Math.sin(a)*1800+130,t-1700);g.lineTo(x+Math.sin(a)*1800-130,t-1700);g.fill();}
  g.fillStyle=k[2];stip(g,kant(d,tus(r,580,660)),top+h*.3,tus(r,300,350));g.save();g.beginPath();g.rect(0,0,W,t);g.clip();haan(g,d,cx,top+h,h,k[3],k[3]===ZW?'#ffc93d':'#14110a');huizen(g,r,t,170,'#b88a00',GEEL);beeld(g,d,kant(d,W-165),t,bh(d,190,300),GEEL,ZW);g.restore();vlakte(g,0,t,W,K.H,ZW);vlakte(g,0,t,W,5,GEEL);blok(g,d,GEEL,WIT);
 };
 // 12. retro: brede gekleurde banen uit het jaar van de oprichting (1971)
 O.retro=(g,d,r)=>{
  const top=staartblok(g,d,0,0,true);vlakte(g,0,0,W,K.H,WIT);const kl=r()<.5?[GEEL,AMBER,'#d96f00',BRUIN]:['#d96f00',AMBER,GEEL,LICHT],b=tus(r,58,72),cx=kant(d,tus(r,540,640)),cy=top-tus(r,360,410),R=b*4+tus(r,70,110);
  g.save();g.beginPath();g.rect(0,boven()+M+118,W,top-boven()-M-118);g.clip();g.lineWidth=b+1;kl.forEach((k,i)=>{const q=R-b*(i+.5);g.strokeStyle=k;g.beginPath();g.arc(cx,cy,q,Math.PI,0);g.lineTo(cx+q,K.H);g.stroke();g.beginPath();g.moveTo(cx-q,cy);g.lineTo(cx-q,K.H);g.stroke();});g.restore();
  kop(g,d,ZW);haan(g,d,kant(d,tus(r,490,520)),top+8,Math.min(top-boven()-M-130,860),ZW,WIT);beeld(g,d,kant(d,W-M-56),top+2,bh(d,122,180),ZW,WIT);staartblok(g,d,ZW,ZW);
 };
 // 13. op het veld: de haan aan deze kant van het net, de tegenstander klein aan de overkant
 O.veld=(g,d,r)=>{
  const t=blok(g,d,0,0,true)-30,hz=t-(t-boven())*.3,vx=kant(d,tus(r,640,760)),om=r()<.5,ach=om?ZW:AMBER,vl=om?'#8a5a00':GEEL,ln=om?GEEL:WIT,ink=om?GEEL:ZW;vlakte(g,0,0,W,K.H,ach);raster(g,vx,hz-180,620,om?'#3d2c00':'#ffbe33',hz,24);vlakte(g,0,hz,W,t-hz,vl);
  g.save();g.beginPath();g.rect(0,hz,W,t-hz);g.clip();g.strokeStyle=ln;g.lineWidth=9;[-1500,-620,620,1500].forEach(q=>{g.beginPath();g.moveTo(vx+q*.3,hz);g.lineTo(vx+q*1.5,t+40);g.stroke();});[.2,.62].forEach(q=>{g.beginPath();g.moveTo(0,hz+(t-hz)*q);g.lineTo(W,hz+(t-hz)*q);g.stroke();});g.restore();
  // net in de verte, de tegenstander erachter
  const nx=kant(d,W-175),nh=150,ny=hz-120;beeld(g,d,nx,hz+4,bh(d,170,250),ink,ach);g.strokeStyle=om?'#b88a00':BRUIN;g.lineWidth=2.5;g.beginPath();for(let x=0;x<=W;x+=24){g.moveTo(x,ny);g.lineTo(x,ny+nh*.5);}for(let y=0;y<=3;y++){g.moveTo(0,ny+y*nh/6);g.lineTo(W,ny+y*nh/6);}g.stroke();vlakte(g,0,ny-9,W,11,om?GEEL:WIT);
  const y=t-(t-hz)*.2,h=Math.min(y-boven()-16,900),x=kant(d,450);g.save();g.translate(x,y);g.transform(1,0,(d.links?-1:1)*1.1,-.2,0,0);haan(g,Object.assign({},d),0,0,h,om?'#5c3c00':'#dba900',om?'#5c3c00':'#dba900',1);g.restore();haan(g,d,x,y,h,ink,om?ZW:GEEL);
  vlakte(g,0,t,W,K.H,ZW);if(om)vlakte(g,0,t,W,5,GEEL);blok(g,d,GEEL,WIT);
 };
 Object.keys(O).forEach(n=>{const f=O[n];O[n]=(g,d,r)=>{f(g,d,r);if(n!=='foto')korrel(g,r);};});
 return O;
}
window.vvwPosterOntwerpen=maak;
})();
