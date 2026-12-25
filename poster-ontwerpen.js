// poster-ontwerpen.js – de ontwerpen van de wedstrijdposters: elk een eigen beeld en een eigen indeling (december 2026).
// poster.js verzamelt de gegevens (d), kiest een ontwerp en levert het gereedschap (K). Alles in zeefdrukstijl: geel, zwart en wit, vlakke kleuren.
// d: naam, team, ww (tegen / wint van / verliest van), zij, groot (tijd of stand), s1, s2, info (dag, plaats of sets, plek), stand, soort (beeld van de tegenstander), links (haan links), mvp
// Regels van de club: de haan is altijd groter dan de tegenstander, geen clublogo's van anderen, geen slogans.
(function(){
'use strict';
const W=1080,M=64,B=W-2*M,GEEL='#ffd100',GEELD='#f0b800',ZW='#0a0a0a',WIT='#fff',DONKER='#2b250b';

function maak(K){
 const {tus,vlak,stip,guts,pas,VET,regels,tekenHaan,tekenBeeld,PATROON,rr}=K;
 const kant=(d,x)=>d.links?x:W-x;
 // haan met het oog op x,y; s = schaal, rot = draaiing (positief = kop omlaag), kijkt altijd naar de tegenstander
 function haan(g,d,x,y,s,kl,bg,r,rot,omgekeerd){g.save();g.translate(x,y);const f=(d.links?1:-1)*(omgekeerd?-1:1);g.scale(f*s,s);g.rotate(rot||0);g.translate(-600,-380);tekenHaan(g,kl,bg,r);g.restore();}
 // beeld van de tegenstander: onderkant op y, midden op x, h hoog
 function beeld(g,d,x,y,h,kl,bg){g.save();g.translate(x,y-h);g.scale(h/1000,h/1000);const kip=d.soort==='kip'&&d.links;g.scale(kip?-1:1,1);g.translate(-500,0);tekenBeeld(g,d.soort,kl,bg);g.restore();}
 const patroon=(g,r,naam,kl,x,y,h)=>{g.save();g.fillStyle=g.strokeStyle=kl;PATROON[naam](g,r,x,y,h);g.restore();};
 const ster=(g,x,y,R,r2,n,draai)=>{const p=[];for(let i=0;i<n*2;i++){const a=(draai||0)+i*Math.PI/n,q=i%2?r2:R;p.push(x+Math.cos(a)*q,y+Math.sin(a)*q);}vlak(g,p);};
 const tekst=(g,t,x,y,kl,al)=>{g.fillStyle=kl;g.textAlign=al||'left';g.textBaseline='alphabetic';g.fillText(t,x,y);};
 const inf=(g,t,x,y,n,maxW,kl,al,vet)=>{do{g.font=(vet?'700 ':'600 ')+n+'px Inter,system-ui,sans-serif';n--;}while(n>20&&g.measureText(t).width>maxW);tekst(g,t,x,y,kl,al);};
 const onder=()=>K.H-(K.STORY?270:0);
 const regel2=d=>(d.team?d.team+' ':'')+d.ww+' '+d.zij;
 function voet(g,d,kl){inf(g,'volleybalwoudenberg.nl',M,onder()-40,24,500,kl);const l=d.logo;if(l&&l.naturalWidth){const h=96,b=h*l.naturalWidth/l.naturalHeight;g.drawImage(l,W-M-b,onder()-30-h,b,h);}}
 // drie tekstblokken; elk wordt van onderen af opgebouwd. hoog() geeft de hoogte, zodat het beeld precies past
 const mvpH=d=>d.mvp?64:0;
 const blok={
  // links: naam over de volle breedte, daaronder de tegenstander en groot de tijd of stand
  breed:{hoog:(g,d)=>540+mvpH(d),teken(g,d,k1,k2){
   let y=onder()-84-mvpH(d);const n=pas(g,d.groot||' ',430,200,80);tekst(g,d.groot,M-4,y-10,k1);const x=M+(d.groot?g.measureText(d.groot).width+32:0);
   const L=K.splits(d.info);L.forEach((t,i)=>inf(g,t,x,y-10-(L.length-1-i)*(L.length>2?48:56)-(L.length>2?0:14),i?34:40,W-M-x-(i===L.length-1?165:0),k2,'left',!i));
   if(d.mvp){pas(g,d.mvp,B-190,52,30);tekst(g,d.mvp,M,y+48,k1);}
   y-=n*.7+50;const n2=pas(g,regel2(d),B,88,38);tekst(g,regel2(d),M,y,k2);y-=n2*.72+30;pas(g,d.naam,B,330,90);tekst(g,d.naam,M-4,y,k1);voet(g,d,k2);}},
  // twee kolommen: links de namen, rechts heel groot de tijd of stand
  kolom:{hoog:(g,d)=>(d.info.length>2?462:416)+mvpH(d),teken(g,d,k1,k2){
   let y=onder()-104-mvpH(d);const bg=d.groot?330:0,bl=B-bg-(bg?36:0);
   if(d.groot){const n=pas(g,d.groot,bg,300,80);tekst(g,d.groot,W-M,y-(d.info.length>2?86:58)+Math.min(0,n*.7-190)/2,k1,'right');}
   const L=d.info.slice();for(let i=L.length-1;i>=0;i--){inf(g,L[i],M,y,i?32:36,i===L.length-1?B-170:bl,k2,'left',!i);y-=46;}
   if(d.mvp){pas(g,d.mvp,B-190,52,30);tekst(g,d.mvp,M,onder()-104,k1);}
   y-=14;const n2=pas(g,regel2(d),bl,62,40),l=regels(g,regel2(d),bl,2).reverse();l.forEach(t=>{tekst(g,t,M,y,k2);y-=n2*.94;});y-=n2*.02+12;pas(g,d.naam,bl,200,70);tekst(g,d.naam,M-3,y,k1);voet(g,d,k2);}},
  // gecentreerd
  midden:{hoog:(g,d)=>650+mvpH(d),teken(g,d,k1,k2){
   let y=onder()-96-mvpH(d);if(d.mvp){pas(g,d.mvp,B-360,48,28);tekst(g,d.mvp,W/2,y+50,k1,'center');}
   inf(g,d.info.slice(1).join('   '),W/2,y,32,B-(d.mvp?0:320),k2,'center');y-=50;inf(g,d.info[0],W/2,y,40,B,k2,'center',true);y-=52;
   const n=pas(g,d.groot||' ',560,180,80);if(d.groot){tekst(g,d.groot,W/2,y,k1,'center');y-=n*.7+34;}
   const n2=pas(g,regel2(d),B,76,38);tekst(g,regel2(d),W/2,y,k2,'center');y-=n2*.72+26;pas(g,d.naam,B,330,90);tekst(g,d.naam,W/2,y,k1,'center');voet(g,d,k2);}}
 };

 // stadje als silhouet met gele lijnen; bij een onbekende plaats een gewoon Hollands dorp (kerk, molen, huizen)
 function stadje(g,r,y,hMax){
  g.lineWidth=5;g.lineJoin='miter';
  for(let laag=0;laag<2;laag++){let x=-30-r()*40;
   while(x<W+20){
    const b=tus(r,78,140),h=hMax*(laag?tus(r,.28,.55):tus(r,.5,1)),t=r(),p=new Path2D(),k=y-h;p.moveTo(x,y+40);
    if(t<.35){p.lineTo(x,k+b*.5);p.lineTo(x+b/2,k);p.lineTo(x+b,k+b*.5);}
    else if(t<.62){const s=b/7;p.lineTo(x,k+s*3);[[0,3],[1,3],[1,2],[2,2],[2,1],[3,1],[3,0],[4,0],[4,1],[5,1],[5,2],[6,2],[6,3],[7,3]].forEach(q=>p.lineTo(x+q[0]*s,k+q[1]*s));}
    else if(t<.72&&!laag){p.lineTo(x,k+h*.35);p.lineTo(x+b*.3,k+h*.35);p.lineTo(x+b*.5,k-h*.25);p.lineTo(x+b*.7,k+h*.35);p.lineTo(x+b,k+h*.35);}
    else{p.lineTo(x,k);p.lineTo(x+b,k);}
    p.lineTo(x+b,y+40);p.closePath();g.fillStyle=ZW;g.fill(p);g.strokeStyle=GEEL;g.stroke(p);
    g.fillStyle=GEEL;const n=2+Math.floor(r()*2),rw=b/(n*2+1);for(let ry=k+b*.62;ry<y-18;ry+=rw*2.1)for(let i=0;i<n;i++)if(r()<.62)g.fillRect(x+rw*(1+i*2),ry,rw,rw*1.25);
    x+=b+(laag?tus(r,6,90):tus(r,-4,14));}}
 }
 function molen(g,r,x,y,h){g.save();g.translate(x,y);g.scale(h/300,h/300);g.fillStyle=ZW;g.strokeStyle=GEEL;g.lineWidth=6;const p=new Path2D('M-62 40 L-38 -170 Q0 -230 38 -170 L62 40 Z');g.fill(p);g.stroke(p);g.translate(0,-176);g.rotate(tus(r,.2,1.3));
  for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle=GEEL;g.fillRect(-4,0,8,170);g.strokeRect(6,34,30,130);for(let q=54;q<160;q+=22)g.fillRect(6,q,30,4);}g.restore();}

 // pixelletters van 5x7 voor het arcadescherm: per teken vijf kolommen (hex, onderste bit = bovenste rij)
 const PIX={};('A7E1111117E B7F49494936 C3E41414122 D7F4141221C E7F49494941 F7F09090901 G3E4149497A H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040 M7F020C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946 S4649494931 T01017F0101 U3F4040403F V1F2040201F W3F4038403F X6314081463 Y0708700807 Z6151494543 '
  +'03E5149453E 100427F4000 24261514946 32141454B31 41814127F10 52745454539 63C4A494930 70171090503 83649494936 9064949291E -0808080808 :0036360000 .0060600000 ,0050300000 /2010080402 &3649552250').split(' ').forEach(t=>PIX[t[0]]=t.slice(1).match(/../g).map(q=>parseInt(q,16)));
 PIX["'"]=[0,5,3,0,0];
 // schrijft t in pixelletters binnen maxW; y = bovenkant; geeft de pixelmaat terug
 function pixels(g,t,x,y,maxW,max,kl,al){
  t=String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s/g,' ').toUpperCase();const n=Math.max(2,Math.min(max,Math.floor(maxW/(t.length*6-1)))),b=(t.length*6-1)*n;
  x=Math.round(al==='right'?x-b:al==='center'?x-b/2:x);g.fillStyle=kl;[...t].forEach((c,i)=>(PIX[c]||[]).forEach((k,j)=>{for(let q=0;q<7;q++)if(k>>q&1)g.fillRect(x+(i*6+j)*n,y+q*n,n,n);}));return n;
 }

 const O={};

 // 1. reuzenhaan boven de stad van de tegenstander, bij volle maan
 O.stad=(g,d,r)=>{
  const h=blok.breed.hoog(g,d),y=onder()-h-26;g.fillStyle=ZW;g.fillRect(0,0,W,K.H);
  const mx=kant(d,tus(r,470,600)),R=Math.min(470,y*.56)*tus(r,.94,1.06),my=Math.max(R*.86,y*.44);
  for(let i=0;i<4;i++){const x=tus(r,0,W),a=tus(r,-.5,.5);g.fillStyle=DONKER;vlak(g,[x-14,y,x+14,y,x+Math.sin(a)*1700+120,y-1500,x+Math.sin(a)*1700-120,y-1500]);}
  g.fillStyle=GEEL;stip(g,mx,my,R);g.fillStyle=GEELD;for(let i=0;i<6;i++){const a=r()*7,q=r()*R*.75;stip(g,mx+Math.cos(a)*q,my+Math.sin(a)*q,tus(r,.05,.15)*R);}
  const s=Math.min(1.25,y/780)*tus(r,.98,1.08);haan(g,d,mx+(d.links?-30:30)*s,y-450*s,s,ZW,GEEL,r,tus(r,-.06,.08));
  stadje(g,r,y,Math.min(210,y*.24));const lx=kant(d,W-190);
  if(d.soort==='bal')molen(g,r,lx,y,270);else{const bh=d.soort==='dom'||d.soort==='cunera'?400:300;g.save();g.lineJoin='round';beeld(g,d,lx,y+8,bh+14,ZW,ZW);beeld(g,d,lx,y,bh,GEEL,ZW);g.restore();}
  g.fillStyle=ZW;g.fillRect(0,y,W,K.H);g.fillStyle=GEEL;g.fillRect(0,y,W,8);blok.breed.teken(g,d,GEEL,WIT);
 };

 // 2. klauw: de muur met de naam van de tegenstander wordt opengehaald, erachter zit de haan
 O.klauw=(g,d,r)=>{
  const h=blok.kolom.hoog(g,d),y=onder()-h;g.fillStyle=GEEL;g.fillRect(0,0,W,K.H);
  const t=d.club.toUpperCase()+'  ',n=tus(r,120,190);g.save();g.translate(W/2,y/2);g.rotate(tus(r,-.12,.12));g.font=VET(n);const tb=g.measureText(t).width;
  for(let j=-9;j<9;j++)for(let x=-1300-((j&1)?tb/2:0);x<1200;x+=tb)tekst(g,t,x,j*n*.82,'#e3a900');g.restore();
  const pad=new Path2D(),rand=new Path2D(),hel=tus(r,150,300)*(d.links?-1:1),c=3;
  const haal=(p,x,b,y0,y1,q)=>{const L=[],R=[];for(let i=0;i<=22;i++){const u=i/22,w=b*Math.pow(Math.sin(Math.PI*Math.min(.98,.06+u*.92)),.55)/2+q,yy=y0+(y1-y0)*u,xx=x+hel*(.5-u)*.8+Math.sin(u*3)*26*(d.links?1:-1),j=i%2?0:12;L.push([xx-w-j,yy]);R.unshift([xx+w+(i%3?0:12),yy+8]);}L.concat(R).forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));p.closePath();};
  const br=tus(r,296,316),st=322,x0=W/2-st;const mt=[];for(let i=0;i<c;i++)mt.push([x0+i*st,br*(i===1?1:.92),-50+[70,-20,60][i]+tus(r,-20,20),y-[60,-10,70][i]]);
  mt.forEach(m=>{haal(rand,m[0],m[1],m[2]-16,m[3]+18,13);haal(pad,m[0],m[1],m[2],m[3],0);});
  g.fillStyle=WIT;g.fill(rand);g.save();g.clip(pad);g.fillStyle=ZW;g.fillRect(0,0,W,y+40);const s=y/770*tus(r,1,1.08);haan(g,d,kant(d,520),y*.45,s,GEEL,ZW,r,0);g.restore();
  g.fillStyle=ZW;const q=tus(r,-26,26);vlak(g,[0,y+q,W,y-q,W,K.H,0,K.H]);blok.kolom.teken(g,d,GEEL,WIT);
 };

 // 3. het oog: van heel dichtbij, met de tegenstander in de pupil
 O.oog=(g,d,r)=>{
  const h=blok.midden.hoog(g,d),y=onder()-h,cx=W/2+(d.links?20:-20),cy=y*.53,R=Math.min(330,y*.37);
  g.fillStyle=ZW;g.fillRect(0,0,W,K.H);g.save();g.beginPath();g.rect(0,0,W,y);g.clip();
  // veren rondom, van buiten naar binnen
  for(let ring=5;ring>=0;ring--){const n=20+ring*5,q=R*(1.14+ring*.34);for(let i=0;i<n;i++){const a=(i+(ring%2)/2)*Math.PI*2/n+tus(r,-.03,.03);g.save();g.translate(cx+Math.cos(a)*q,cy+Math.sin(a)*q);g.rotate(a+(d.links?-.22:.22));
   const l=R*tus(r,.5,.64),b=R*.13,p=new Path2D(`M${-l*.15} 0 C${l*.1} ${-b} ${l*.6} ${-b} ${l} 0 C${l*.6} ${b} ${l*.1} ${b} ${-l*.15} 0 Z`);g.strokeStyle=ZW;g.lineWidth=12;g.stroke(p);g.fillStyle=ring%2?GEEL:GEELD;g.fill(p);guts(g,`M${l*.1} 0 C${l*.4} ${-b*.2} ${l*.6} ${-b*.2} ${l*.9} 0`,9,ZW);g.restore();}}
  g.fillStyle=ZW;stip(g,cx,cy,R*1.16);g.fillStyle=WIT;stip(g,cx,cy,R*1.07);g.fillStyle=ZW;stip(g,cx,cy,R);
  const n=46+Math.floor(r()*24);for(let i=0;i<n;i++){const a=i*Math.PI*2/n,q0=R*tus(r,.6,.7),q1=R*tus(r,.9,.97),c=Math.cos(a),s=Math.sin(a);guts(g,`M${cx+c*q0} ${cy+s*q0} C${cx+c*(q0+20)} ${cy+s*(q0+20)} ${cx+c*(q1-20)} ${cy+s*(q1-20)} ${cx+c*q1} ${cy+s*q1}`,R*.075,GEEL);}
  g.fillStyle=ZW;stip(g,cx,cy,R*.62);beeld(g,d,cx,cy+R*.4,R*.74,GEEL,ZW);
  g.fillStyle=WIT;g.beginPath();g.ellipse(cx+R*.36,cy-R*.4,R*.13,R*.075,.7,0,7);g.fill();
  // wenkbrauw, dreigend naar de snavel toe
  g.save();g.translate(cx,cy);g.scale(d.links?1:-1,1);const br=new Path2D(`M${-R*2.2} ${-R*1.5} C${-R*.9} ${-R*1.25} ${R*.3} ${-R*.85} ${R*1.5} ${-R*.12} C${R*.8} ${-R*.36} ${-R*.2} ${-R*.62} ${-R*1.35} ${-R*.62} C${-R*1.7} ${-R*.8} ${-R*2} ${-R*1.1} ${-R*2.2} ${-R*1.5} Z`);
  g.strokeStyle=GEEL;g.lineWidth=16;g.stroke(br);g.fillStyle=ZW;g.fill(br);[[.0,0],[.12,.02],[.24,.03]].forEach(([q])=>guts(g,`M${-R*(1.5-q)} ${-R*(1.12-q)} C${-R*.6} ${-R*(1-q)} ${R*.1} ${-R*(.76-q*.7)} ${R*(.8-q)} ${-R*(.46-q*.5)}`,12,GEEL));g.restore();
  g.restore();g.fillStyle=GEEL;g.fillRect(0,y,W,K.H);g.fillStyle=ZW;g.fillRect(0,y,W,10);blok.midden.teken(g,d,ZW,ZW);
 };

 // 4. speelkaart: de haan is de heer, de tegenstander ligt op zijn kop
 O.kaart=(g,d,r)=>{
  const y0=K.STORY?190:44,y1=K.STORY?K.H-250:K.H-44,x0=44,b=W-88,h=y1-y0,my=(y0+y1)/2+30,wit=r()<.5,kl=wit?WIT:GEEL;
  g.fillStyle=wit?GEEL:ZW;g.fillRect(0,0,W,K.H);patroon(g,r,['stralen','net','banen'][Math.floor(r()*3)],wit?GEELD:DONKER,W/2,K.H/2,K.H);
  g.fillStyle=kl;rr(g,x0,y0,b,h,56);g.fill();g.save();rr(g,x0+22,y0+22,b-44,h-44,38);g.strokeStyle=ZW;g.lineWidth=6;g.stroke();g.clip();
  const hel=tus(r,26,60)*(d.links?1:-1),bh=360;const rand=(x,dy)=>my+dy+hel*(x/W-.5)*2;
  g.save();g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,rand(W,-bh/2));g.lineTo(0,rand(0,-bh/2));g.closePath();g.clip();patroon(g,r,'zon',wit?GEEL:GEELD,W/2,my-420,my);const s=(my-bh/2-y0)/660;haan(g,d,W/2,y0+300*s+30,s,ZW,kl,r,0);g.restore();
  g.save();g.translate(W/2,rand(W/2,bh/2)+20);g.rotate(Math.PI);const oh=y1-(my+bh/2);g.translate(0,0);g.restore();
  g.save();g.translate(W/2,my+bh/2+30);g.scale(1,-1);const eh=Math.min(oh-90,300);beeld(g,d,0,0,eh,ZW,kl);g.restore();
  g.fillStyle=ZW;vlak(g,[0,rand(0,-bh/2),W,rand(W,-bh/2),W,rand(W,bh/2),0,rand(0,bh/2)]);g.restore();
  g.save();g.translate(W/2,my);g.rotate(Math.atan2(hel*2,W));pas(g,d.naam,850,240,90);tekst(g,d.naam,0,-14,GEEL,'center');const n=pas(g,regel2(d),850,64,34);tekst(g,regel2(d),0,-14+n+8,WIT,'center');
  const n3=pas(g,d.groot||' ',300,96,60),bw=d.groot?g.measureText(d.groot).width+26:0;const it=d.info.slice(0,2);let mb=0;g.font='700 32px Inter,system-ui,sans-serif';it.forEach(t=>mb=Math.max(mb,Math.min(500,g.measureText(t).width)));const lx=-(bw+mb)/2;g.font=VET(n3);if(d.groot)tekst(g,d.groot,lx,-14+n+100,GEEL);it.forEach((t,i)=>inf(g,t,lx+bw,-14+n+62+i*38,30,500,WIT,'left',!i));g.restore();
  // hoeken: teamcode met een balletje, zoals bij een echte kaart
  const hoek=()=>{const t=(d.team||'VVW').split(' ');g.fillStyle=ZW;t.slice(0,2).forEach((q,i)=>{pas(g,q,110,96,40);tekst(g,q,x0+92,y0+128+i*84,ZW,'center');});g.save();g.translate(x0+92-32,y0+146+(t.length>1?84:0));g.scale(.064,.064);tekenBeeld(g,'bal',ZW,kl);g.restore();};
  hoek();g.save();g.translate(W,y0+y1);g.rotate(Math.PI);hoek();g.restore();
  if(d.logo&&d.logo.naturalWidth){const lh=84,lb=lh*d.logo.naturalWidth/d.logo.naturalHeight;g.drawImage(d.logo,x0+50,y1-50-lh,lb,lh);}
  if(d.mvp){pas(g,d.mvp,b,60,30);tekst(g,d.mvp,W/2,y1+70,wit?ZW:GEEL,'center');}
 };

 // 5. arcade: getekend op een kwart van de grootte en teruggebracht tot vier kleuren, dus echte pixels
 O.arcade=(g,d,r)=>{
  const q=4,c=document.createElement('canvas');c.width=W/q;c.height=Math.round(K.H/q);const p=c.getContext('2d',{willReadFrequently:true});p.scale(1/q,1/q);
  const T=K.STORY?210:40,E=onder(),vloer=E-440;p.fillStyle=ZW;p.fillRect(0,0,W,K.H);
  p.fillStyle=GEEL;for(let i=0;i<60;i++)p.fillRect(Math.floor(r()*270)*4,Math.floor(r()*vloer/4)*4,4,4);
  const zx=kant(d,tus(r,380,460)),zr=tus(r,330,400);p.fillStyle='#8a7100';for(let i=0;i<zr*2;i+=36){const dy=i-zr,w=Math.sqrt(Math.max(0,zr*zr-dy*dy));p.fillRect(zx-w,vloer-zr*1.25+dy,w*2,14+i*.02);}
  p.fillStyle=GEEL;p.fillRect(0,vloer,W,8);for(let i=1;i<7;i++)p.fillRect(0,vloer+i*i*11,W,4);p.strokeStyle='#8a7100';p.lineWidth=4;for(let i=-14;i<=14;i++){p.beginPath();p.moveTo(W/2+i*50,vloer+8);p.lineTo(W/2+i*250,vloer+440);p.stroke();}
  // energiebalken: de haan vol, de tegenstander minder (bij een uitslag naar het aantal sets)
  const e1=d.stand?Math.max(.12,d.s1/3):1,e2=d.stand?Math.max(.04,d.s2/3):tus(r,.35,.6),bk=(x,b,e,re)=>{p.fillStyle=WIT;p.fillRect(x,T+8,b,64);p.fillStyle=ZW;p.fillRect(x+8,T+16,b-16,48);p.fillStyle=e>.3?GEEL:'#e11d2e';const w=(b-32)*Math.min(1,e);p.fillRect(re?x+b-16-w:x+16,T+24,w,32);};
  const lb=560,kb=336;bk(d.links?40:W-40-lb,lb,e1,!d.links);bk(d.links?W-40-kb:40,kb,e2,d.links);
  p.save();p.beginPath();p.rect(0,0,W,vloer);p.clip();const s=Math.min(1.12,(vloer-T-168)/800);haan(p,d,kant(d,430),vloer-450*s,s,GEEL,ZW,r,tus(r,-.05,.05));p.restore();
  beeld(p,d,kant(d,W-190),vloer+6,d.soort==='dom'||d.soort==='cunera'?320:230,WIT,ZW);
  p.fillStyle=ZW;p.fillRect(40,vloer+70,W-80,330);p.strokeStyle=GEEL;p.lineWidth=12;p.strokeRect(46,vloer+76,W-92,318);p.lineWidth=4;p.strokeRect(62,vloer+92,W-124,286);
  const pal=[[10,10,10],[255,209,0],[255,255,255],[138,113,0],[225,29,46]],im=p.getImageData(0,0,c.width,c.height),a=im.data;
  for(let i=0;i<a.length;i+=4){let m=1e9,k=0;for(let j=0;j<5;j++){const f=pal[j],e=(a[i]-f[0])**2+(a[i+1]-f[1])**2+(a[i+2]-f[2])**2;if(e<m){m=e;k=j;}}a[i]=pal[k][0];a[i+1]=pal[k][1];a[i+2]=pal[k][2];a[i+3]=255;}
  p.putImageData(im,0,0);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,W,K.H);g.imageSmoothingEnabled=true;
  pixels(g,d.naam+(d.team?' '+d.team:''),kant(d,40),T+88,lb,7,GEEL,d.links?'left':'right');pixels(g,d.club,kant(d,W-40),T+88,kb,7,WIT,d.links?'right':'left');
  const kop=regel2(d),twee=kop.length>30,r1=twee?(d.team?d.team+' ':'')+d.ww:kop;let y=vloer+(twee?100:120);y+=pixels(g,r1,W/2,y,W-160,7,WIT,'center')*7+16;if(twee)y+=pixels(g,d.zij,W/2,y,W-160,6,WIT,'center')*7+16;
  const my=(y+vloer+384)/2-4,gn=d.groot?Math.min(13,Math.floor(400/(d.groot.length*6-1))):0;if(gn)pixels(g,d.groot,100,Math.round(my-gn*3.5),400,gn,GEEL);const lx=100+(gn?(d.groot.length*6-1)*gn+44:0),L=K.splits(d.info).slice(0,3);
  L.forEach((t,i)=>pixels(g,t,lx,Math.round(my-L.length*23+i*46+8),W-90-lx,5,i?WIT:GEEL));if(d.mvp)pixels(g,d.mvp,W/2,vloer+424,W-120,6,GEEL,'center');
  g.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<K.H;y+=8)g.fillRect(0,y,W,2);
 };

 // 6. gevechtsaffiche: de twee tegenover elkaar, alle regels op volle breedte gezet
 O.affiche=(g,d,r)=>{
  const om=r()<.5,ach=om?ZW:GEEL,ink=om?GEEL:ZW;g.fillStyle=ach;g.fillRect(0,0,W,K.H);const T=K.STORY?220:48,E=onder()-(K.STORY?0:0);
  const vol=(t,y,maxN,kl)=>{const n=pas(g,t,B,maxN,30);tekst(g,t,W/2,y+n*.7,kl||ink,'center');return n*.7;};
  g.fillStyle=ink;g.fillRect(M,T,B,96);pas(g,d.info[0].toUpperCase(),B-60,84,40);tekst(g,d.info[0].toUpperCase(),W/2,T+76,ach,'center');
  let y=E-106-(d.mvp?60:0);if(d.mvp){pas(g,d.mvp,B-360,50,28);tekst(g,d.mvp,W/2,E-106,ink,'center');}
  inf(g,d.info.slice(1).join('   '),W/2,y,34,B-(d.mvp?0:300),ink,'center',true);y-=60;
  // regel: strepen links en rechts van de tijd of stand
  const n=pas(g,d.groot||' ',480,210,80);if(d.groot){tekst(g,d.groot,W/2,y,ink,'center');const w=g.measureText(d.groot).width/2+30;for(let i=0;i<4;i++){g.fillStyle=ink;const yy=y-n*.7+i*(n*.7-16)/3;g.fillRect(M,yy,W/2-w-M,16);g.fillRect(W/2+w,yy,W/2-w-M,16);}y-=n*.7+30;}
  const n2=pas(g,regel2(d),B,96,36);tekst(g,regel2(d),W/2,y,om?WIT:ink,'center');y-=n2*.72+26;const n1=pas(g,d.naam,B,330,90);tekst(g,d.naam,W/2,y,ink,'center');y-=n1*.7+30;
  const y0=T+116,h=y-y0,hx=kant(d,h*.5+M-20>420?400:h*.5+M-10),R=Math.min(h/2,350),cy=y0+h/2,R2=R*.5,ox=W-M-R2;
  g.save();g.beginPath();g.rect(M,y0,B,h);g.clip();patroon(g,r,'stralen',om?DONKER:GEELD,hx,cy,K.H);g.fillStyle=ink;stip(g,hx,cy,R);g.beginPath();g.arc(hx,cy,R-12,0,7);g.clip();haan(g,d,hx+(d.links?20:-20),cy-R*.12,R/430,ach,ink,r,0);g.restore();
  g.fillStyle=WIT;stip(g,kant(d,ox),cy+R*.45,R2);g.strokeStyle=ZW;g.lineWidth=12;g.stroke();beeld(g,d,kant(d,ox),cy+R*.45+R2*.62,R2*1.25,ZW,WIT);
  const vx=kant(d,ox-R2*.1),vy=y0+R*.42;g.save();g.translate(vx,vy);g.rotate(tus(r,-.2,.05));g.fillStyle=om?GEEL:ZW;ster(g,0,0,R*.4,R*.29,14,r());g.font=VET(R*.4);tekst(g,'VS',-R*.02,R*.14,om?ZW:GEEL,'center');g.restore();
  voet(g,d,ink);
 };

 // 7. reuzencijfers: de tijd of de stand vult de poster, de haan breekt erdoorheen
 O.cijfers=(g,d,r)=>{
  const h=(d.info.length>2?530:480)+mvpH(d),E=onder(),y=E-h,T=K.STORY?120:20,om=r()<.5,ach=om?GEEL:ZW,cij=om?ZW:GEEL;g.fillStyle=ach;g.fillRect(0,0,W,K.H);
  const vul=(t,x,y0,b,hh,kl)=>{g.save();g.font=VET(400);const m=g.measureText(t);g.translate(x,y0+hh);g.scale(b/m.width,hh/280);tekst(g,t,0,0,kl);g.restore();};
  // cijfers bovenin over de volle breedte; de haan komt van onderen en bedekt alleen het onderste stuk aan zijn kant
  const hh=y-T,ch=hh*.66;vul(d.groot||'VS',24,T+26,W-70,ch,cij);
  const s=hh*tus(r,.6,.64)/804,x=kant(d,tus(r,380,430));
  g.save();g.beginPath();g.rect(0,0,W,y);g.clip();haan(g,d,x,y-450*s,s,WIT,ZW,r,tus(r,-.05,.06));g.restore();
  {const bh=hh*(d.soort==='dom'||d.soort==='cunera'?.36:.26),bx=kant(d,W-170);g.save();if(!om)g.globalAlpha=1;beeld(g,d,bx,y+2,bh,om?ZW:WIT,ach);g.restore();}
  g.fillStyle=om?ZW:GEEL;g.fillRect(0,y,W,K.H);const k1=om?GEEL:ZW,k2=om?WIT:ZW;let yy=E-100-mvpH(d);if(d.mvp){pas(g,d.mvp,B-190,52,30);tekst(g,d.mvp,M,E-96,k1);}
  const inft=d.stand?d.info:[d.info[0]+', '+d.groot].concat(d.info.slice(1));for(let i=inft.length-1;i>=0;i--){inf(g,inft[i],M,yy,i?34:40,B-(i===inft.length-1?170:0),k2,'left',!i);yy-=50;}
  yy-=12;const n2=pas(g,regel2(d),B,84,38);tekst(g,regel2(d),M,yy,k2);yy-=n2*.72+24;const n1=pas(g,d.naam,B,330,90);tekst(g,d.naam,M-4,yy,k1);voet(g,d,k2);
 };

 // 8. waarschuwingsbord
 O.bord=(g,d,r)=>{
  const h=blok.midden.hoog(g,d),y=onder()-h,T=K.STORY?120:0;g.fillStyle=ZW;g.fillRect(0,0,W,K.H);
  const st=tus(r,70,110),re=r()<.5?1:-1;g.save();g.beginPath();g.rect(0,0,W,y);g.clip();g.fillStyle=GEEL;for(let x=-2400;x<3400;x+=st*2)vlak(g,[x,0,x+st,0,x+st+y*re,y,x+y*re,y]);g.restore();
  const R=(y-T)*.94,cx=W/2,top=T+(y-T)*.03+20,ba=top+Math.min(R,900)-60,hb=(ba-top)*.62,drie=(k,j)=>{g.beginPath();g.moveTo(cx,top+k*2);g.lineTo(cx+hb-k*1.75,ba-k);g.lineTo(cx-hb+k*1.75,ba-k);g.closePath();g.lineJoin='round';g.lineWidth=j;g.stroke();g.fill();};
  g.fillStyle=g.strokeStyle=ZW;drie(0,110);g.fillStyle=g.strokeStyle=WIT;drie(0,76);g.fillStyle=g.strokeStyle=ZW;drie(14,50);g.fillStyle=g.strokeStyle=GEEL;drie(62,30);
  g.save();g.beginPath();g.moveTo(cx,top+100);g.lineTo(cx+hb-90,ba-56);g.lineTo(cx-hb+90,ba-56);g.closePath();g.clip();const s=(ba-top)/1010;haan(g,d,cx+(d.links?-30:30),ba-56-425*s,s,ZW,GEEL,r,0);g.restore();
  // onderbordje met de tegenstander
  g.save();const bx=kant(d,W-150),by=T+40;g.fillStyle=ZW;rr(g,bx-108,by-8,216,216,26);g.fill();g.fillStyle=WIT;rr(g,bx-100,by,200,200,20);g.fill();beeld(g,d,bx,by+180,160,ZW,WIT);g.restore();
  g.fillStyle=ZW;g.fillRect(0,y,W,K.H);blok.midden.teken(g,d,GEEL,WIT);
 };

 // 9. popart: zes vlakken, een ervan is de tegenstander
 O.popart=(g,d,r)=>{
  const h=blok.kolom.hoog(g,d),y=onder()-h,kol=r()<.4&&!K.STORY?3:2,rij=kol===3?2:K.STORY?3:2,b=W/kol,hh=y/rij,plek=(r()<.5?0:rij-1)*kol+(d.links?kol-1:0);
  const kl=[[ZW,GEEL],[GEEL,ZW],[ZW,WIT],[WIT,ZW],[ZW,GEELD],[GEELD,WIT],[WIT,'#8a7100']],st=Math.floor(r()*7);
  for(let i=0;i<kol*rij;i++){const x=(i%kol)*b,yy=Math.floor(i/kol)*hh,[ink,ach]=kl[(st+i*(kol===3?2:3))%7];g.save();g.beginPath();g.rect(x,yy,b+1,hh+1);g.clip();g.fillStyle=ach;g.fillRect(x,yy,b+1,hh+1);
   if(i===plek){beeld(g,d,x+b/2,yy+hh*.82,Math.min(b,hh)*.62,ink,ach);}
   else{const s=Math.max(b/860,hh/900)*tus(r,1,1.12);haan(g,d,x+b*(d.links?.46:.54),yy+hh*.42,s,ink,ach,r,0);}g.restore();}
  g.fillStyle=ZW;for(let i=1;i<kol;i++)g.fillRect(i*b-6,0,12,y);for(let i=1;i<rij;i++)g.fillRect(0,i*hh-6,W,12);
  g.fillStyle=ZW;g.fillRect(0,y-6,W,K.H);blok.kolom.teken(g,d,GEEL,WIT);
 };

 // 10. duikvlucht: de haan stort zich op de tegenstander
 O.duik=(g,d,r)=>{
  const h=blok.breed.hoog(g,d),y=onder()-h-10,om=r()<.4,ach=om?ZW:GEEL,ink=om?GEEL:ZW,tx=kant(d,W-170),ty=y-90;g.fillStyle=ach;g.fillRect(0,0,W,K.H);
  g.fillStyle=om?DONKER:GEELD;for(let i=0;i<34;i++){const a=i*Math.PI*2/34+tus(r,-.05,.05);vlak(g,[tx+Math.cos(a)*tus(r,150,330),ty+Math.sin(a)*tus(r,150,330),tx+Math.cos(a-.045)*2200,ty+Math.sin(a-.045)*2200,tx+Math.cos(a+.045)*2200,ty+Math.sin(a+.045)*2200]);}
  const s=y/860*tus(r,.98,1.05),hx=kant(d,500),hy=y*.47;
  // vaartstrepen achter de haan
  for(let i=0;i<16;i++){const x=tus(r,-80,W*.8),yy=tus(r,-160,y*.35),l=tus(r,180,420),k=d.links?1:-1,X=kant(d,x);guts(g,`M${X} ${yy} C${X+k*l*.3} ${yy+l*.28} ${X+k*l*.6} ${yy+l*.56} ${X+k*l} ${yy+l*.93}`,tus(r,8,20),i%3?ink:WIT);}
  haan(g,d,hx,hy,s,ink,ach,r,tus(r,.5,.62));
  g.fillStyle=WIT;ster(g,tx,ty,190,118,13,r());g.fillStyle=ink===GEEL?GEEL:ZW;const bh=d.soort==='dom'||d.soort==='cunera'?230:160;g.save();g.translate(tx,ty+90);g.rotate((d.links?1:-1)*.16);beeld(g,d,0,0,bh,ZW,WIT);g.restore();
  g.fillStyle=WIT;const q=tus(r,20,60)*(d.links?-1:1);vlak(g,[0,y+q-14,W,y-q-14,W,y-q+20,0,y+q+20]);g.fillStyle=om?GEEL:ZW;vlak(g,[0,y+q,W,y-q,W,K.H,0,K.H]);om?blok.breed.teken(g,d,ZW,ZW):blok.breed.teken(g,d,GEEL,WIT);
 };

 // 11. lijnenportret: alleen lijnen die dikker en dunner worden
 O.lijnen=(g,d,r)=>{
  const h=blok.midden.hoog(g,d),y=onder()-h,om=r()<.5,ach=om?ZW:GEEL,ink=om?GEEL:ZW,c=document.createElement('canvas'),q=6;c.width=W/q;c.height=Math.ceil(K.H/q);const p=c.getContext('2d',{willReadFrequently:true});p.fillStyle='#fff';p.fillRect(0,0,c.width,c.height);p.scale(1/q,1/q);
  const s=y/800*tus(r,1,1.14);haan(p,d,kant(d,500),y*.43,s,'#000','#fff',r,tus(r,-.06,.06));const a=p.getImageData(0,0,c.width,c.height).data,ink01=(x,yy)=>{const X=Math.floor(x/q),Y=Math.floor(yy/q);return X<0||Y<0||X>=c.width||Y>=c.height?0:1-a[(Y*c.width+X)*4]/255;};
  g.fillStyle=ach;g.fillRect(0,0,W,K.H);g.fillStyle=ink;const st=16,vorm=Math.floor(r()*3),am=tus(r,18,46),gl=tus(r,170,320),cx=kant(d,tus(r,700,1000)),cy=y*tus(r,.1,.9);
  if(vorm===2){for(let R=st;R<1700;R+=st){const n=Math.ceil(R*6.283/7);g.beginPath();const uit=[],inn=[];for(let i=0;i<=n;i++){const t=i/n*6.2832,co=Math.cos(t),si=Math.sin(t),v=1.3+ink01(cx+co*R,cy+si*R)*5.6;uit.push([cx+co*(R+v),cy+si*(R+v)]);inn.unshift([cx+co*(R-v),cy+si*(R-v)]);}uit.concat(inn).forEach((k,i)=>i?g.lineTo(k[0],k[1]):g.moveTo(k[0],k[1]));g.fill();}}
  else for(let b=-60;b<y+80;b+=st){const bo=[],on=[];for(let x=-6;x<=W+6;x+=6){const yy=b+(vorm?Math.sin(x/gl)*am:(x-W/2)*(d.links?.18:-.18)),v=1.3+ink01(x,yy)*5.6;bo.push([x,yy-v]);on.unshift([x,yy+v]);}vlak(g,bo.concat(on).flat());}
  g.fillStyle=ink;g.fillRect(0,y,W,K.H);blok.midden.teken(g,d,ach,om?ZW:WIT);
  g.save();const ox=kant(d,W-160),R=112,oy=y-R-34;g.fillStyle=ink;stip(g,ox,oy,R+12);g.fillStyle=WIT;stip(g,ox,oy,R);beeld(g,d,ox,oy+62,124,ZW,WIT);g.restore();
 };

 // 12. stripverhaal: oog, klap, tegenstander
 O.strip=(g,d,r)=>{
  const h=blok.kolom.hoog(g,d),y=onder()-h,T=0,a=y*tus(r,.4,.47),k=tus(r,30,80)*(r()<.5?1:-1),mx=kant(d,tus(r,590,660)),v=tus(r,30,80);g.fillStyle=ZW;g.fillRect(0,0,W,K.H);const z=9;
  const vak=(p,f)=>{g.save();g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath();g.clip();f();g.restore();};
  vak([0,0,W,0,W,a+k-z,0,a-k-z],()=>{g.fillStyle=GEEL;g.fillRect(0,0,W,y);patroon(g,r,'stralen',GEELD,W/2,a*.5,y);const s=Math.max(1.9,a/330);haan(g,d,kant(d,420),a*(K.STORY?.6:.5),s,ZW,GEEL,r,0);});
  const m0=a-k+2*k*mx/W;
  const L=[0,a-k+z,mx-z,m0+z,mx-z-v,y-z,0,y-z],R=[mx+z,m0+z,W,a+k+z,W,y-z,mx+z-v,y-z],groot=d.links?L:R,klein=d.links?R:L;
  vak(groot,()=>{g.fillStyle=WIT;g.fillRect(0,0,W,y);const cx=kant(d,290),cy=(a+y)/2+10,q=(y-a)*.62;g.fillStyle=GEEL;ster(g,cx,cy,q*1.25,q*.72,15,r());g.fillStyle=ZW;ster(g,cx,cy,q*.86,q*.56,17,r());const bs=q*.94;g.save();g.translate(cx-bs/2,cy-bs*.58);g.scale(bs/1000,bs/1000);tekenBeeld(g,'bal',WIT,ZW);g.restore();for(let i=0;i<9;i++){const X=kant(d,-20),yy=cy-90+i*22;guts(g,`M${X} ${yy} C${kant(d,40)} ${yy} ${kant(d,90)} ${yy} ${kant(d,tus(r,110,170))} ${yy}`,10,ZW);}});
  vak(klein,()=>{g.fillStyle=ZW;g.fillRect(0,0,W,y);g.fillStyle=g.strokeStyle='#8a7100';PATROON.raster(g,r,0,0,y);});
  vak(klein,()=>{const cx=kant(d,W-195),bh=Math.min(340,(y-a)*.74)*(d.soort==='dom'||d.soort==='cunera'?1.12:.8);g.save();g.translate(cx,y-34);g.rotate((d.links?1:-1)*tus(r,.08,.16));beeld(g,d,0,0,bh,GEEL,ZW);g.restore();});
  blok.kolom.teken(g,d,GEEL,WIT);
 };

 // 13. de hele ren: een rij hanen achter elkaar, de voorste het grootst
 O.roedel=(g,d,r)=>{
  const h=blok.kolom.hoog(g,d),y=onder()-h,om=r()<.5;g.fillStyle=om?GEEL:ZW;g.fillRect(0,0,W,K.H);patroon(g,r,['ringen','stralen','banen'][Math.floor(r()*3)],om?GEELD:DONKER,W/2,y*.5,y);
  const n=4+Math.floor(r()*2),rk=om?[[ZW,GEEL],[WIT,ZW],[ZW,WIT]]:[[GEEL,ZW],[WIT,ZW],[GEELD,ZW]];
  g.save();g.beginPath();g.rect(0,0,W,y);g.clip();for(let i=0;i<n;i++){const u=i/(n-1),s=y/800*(.62+u*.42),[ink,ach]=rk[(n-1-i)%3];haan(g,d,kant(d,840-u*430+tus(r,-14,14)),y*(.2+u*.27),s,ink,ach,r,tus(r,-.05,.05));}g.restore();
  g.fillStyle=om?ZW:GEEL;const q=tus(r,-30,30);vlak(g,[0,y+q,W,y-q,W,K.H,0,K.H]);const ox=kant(d,W-128);g.fillStyle=ZW;stip(g,ox,y-70,112);g.fillStyle=WIT;stip(g,ox,y-70,100);beeld(g,d,ox,y-12,118,ZW,WIT);
  om?blok.kolom.teken(g,d,GEEL,WIT):blok.kolom.teken(g,d,ZW,ZW);
 };
 return O;
}
window.vvwPosterOntwerpen=maak;
})();
