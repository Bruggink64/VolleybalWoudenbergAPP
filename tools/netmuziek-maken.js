// tools/netmuziek-maken.js – maakt netduik.mp3, de muziek onder Net-duik (december 2026). Gebruik: node tools/netmuziek-maken.js   (Playwright en ffmpeg nodig)
// Eigen compositie voor deze app: geen melodie of opname van iemand anders, dus geen rechten of kosten.
// Noten, akkoorden en instrumenten staan hieronder. Verander je tempo of aantal maten, pas dan DUUR en STUK in netmuziek.js aan.
// Het bestand is iets langer dan het stuk: er staat aan beide kanten een stukje van de herhaling (RAND), zodat netmuziek.js zonder naad kan herhalen.
'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const METEN=process.argv.includes('--meten');
async function inBrowser(deel){
const BPM=112,TEL=60/BPM,MATEN=24,DUUR=MATEN*4*TEL,STAART=2.5,RAND=.25,SR=32000;
// melodie: [toon (midi, 0 = rust), tellen]
const A=[[67,1.5],[69,.5],[74,2], [72,1],[69,.5],[72,.5],[65,2], [64,1.5],[67,.5],[72,1],[76,1], [74,3],[0,.5],[69,.5],
 [71,1.5],[74,.5],[79,2], [76,1],[74,.5],[72,.5],[67,2], [69,1],[72,1],[76,1],[74,.5],[72,.5], [74,3.5],[0,.5]];
const B=[[70,2],[67,1],[70,1], [72,2.5],[69,.5],[65,1], [71,1.5],[72,.5],[74,2], [0,1],[74,.5],[76,.5],[74,1],[71,1],
 [79,2],[77,1],[75,1], [77,1.5],[75,.5],[72,2], [76,1],[72,1],[69,1],[76,1], [78,2],[76,.5],[74,.5],[69,1]];
const C=A.slice(0,14).concat([[79,1.5],[77,.5],[75,1],[70,1], [69,1],[72,1],[77,2], [79,4], [0,2],[74,.5],[72,.5],[69,.5],[66,.5]]);
const AKK={G:[43,55,59,62],F:[41,53,57,60],C:[36,55,60,64],D:[38,54,57,62],Em:[40,55,59,64],Am:[45,57,60,64],Eb:[39,55,58,63]};
const LOOP='G F C D Em C Am D Eb F G G Eb F Am D G F C D Eb F G D'.split(' ');
const hz=m=>440*Math.pow(2,(m-69)/12);
function bouw(c,deel){ // deel: 'wijs' of 'rest' om de verhouding te meten
 const som=c.createGain(),galm=c.createConvolver(),nat=c.createGain(),knijp=c.createDynamicsCompressor();
 // vaste ruis (geen Math.random): elke keer precies dezelfde muziek
 let z=7;const ruisje=()=>{z=(z*16807)%2147483647;return z/1073741823.5-1;};
 const ir=c.createBuffer(1,Math.round(c.sampleRate*1.8),c.sampleRate),id=ir.getChannelData(0);for(let i=0;i<id.length;i++)id[i]=ruisje()*Math.pow(1-i/id.length,3);
 galm.buffer=ir;nat.gain.value=.32;knijp.threshold.value=-12;knijp.ratio.value=3;som.connect(knijp);som.connect(galm);galm.connect(nat);nat.connect(knijp);knijp.connect(c.destination);
 const ruis=c.createBuffer(1,c.sampleRate*2,c.sampleRate),rd=ruis.getChannelData(0);for(let i=0;i<rd.length;i++)rd[i]=ruisje();
 // één toon: golven door een filter dat opengaat, met een aanzet en een uitklank
 const toon=(m,t,d,o)=>{const g=c.createGain(),f=c.createBiquadFilter(),e=t+d;f.type='lowpass';f.Q.value=.7;
  f.frequency.setValueAtTime(o.f0,t);f.frequency.linearRampToValueAtTime(o.f1,t+o.in*1.6);f.frequency.linearRampToValueAtTime(o.f0*1.3,e+o.los);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v,t+o.in);g.gain.linearRampToValueAtTime(o.v*o.hou,Math.max(t+o.in+.01,e));g.gain.linearRampToValueAtTime(0,e+o.los);
  f.connect(g);g.connect(som);(o.stem||[-6,6]).forEach(s=>{const q=c.createOscillator();q.type=o.w||'sawtooth';q.frequency.value=hz(m);q.detune.value=s;q.connect(f);q.start(t);q.stop(e+o.los+.02);});};
 const koper={v:.2,in:.05,los:.16,hou:.72,f0:420,f1:2300},hoorn={v:.1,in:.07,los:.2,hou:.75,f0:300,f1:1200},
  fluit={v:.12,in:.06,los:.22,hou:.8,f0:1500,f1:2600,w:'triangle'},vlak={v:.03,in:.22,los:.35,hou:.9,f0:500,f1:1250,stem:[-9,8]},
  bas={v:.15,in:.02,los:.12,hou:.6,f0:260,f1:620},tik={v:.05,in:.008,los:.07,hou:.4,f0:900,f1:2200,stem:[0]};
 const pauk=(m,t,v)=>{const q=c.createOscillator(),g=c.createGain();q.frequency.setValueAtTime(hz(m)*1.5,t);q.frequency.exponentialRampToValueAtTime(hz(m),t+.06);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);q.connect(g);g.connect(som);q.start(t);q.stop(t+.72);};
 const slag=(t,d,v,hoog,groei)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=ruis;s.loop=true;f.type=hoog?'highpass':'bandpass';f.frequency.value=hoog||1900;f.Q.value=.6;
  if(groei){g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.05);}else{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);}
  s.connect(f);f.connect(g);g.connect(som);s.start(t);s.stop(t+d+.06);};
 const wijs=(L,maat,o,hoger,o2,lager)=>{let t=maat*4*TEL;L.forEach(([m,n])=>{const d=n*TEL;if(m){toon(m+hoger,t,d*.88,o);if(o2)toon(m+lager,t,d*.88,o2);}t+=d;});};
 if(deel!=='rest'){wijs(A,0,koper,0,hoorn,-12);wijs(B,8,fluit,12,hoorn,0);wijs(C,16,{...koper,v:.21},0,{...koper,v:.09,f1:3000},12);wijs(C,16,hoorn,-12);}
 if(deel==='wijs')return;
 LOOP.forEach((a,i)=>{const t=i*4*TEL,[b,...h]=AKK[a],zacht=i>=8&&i<16;
  h.forEach(m=>toon(m,t,4*TEL*.96,vlak));
  (zacht?[[0,2],[2,2]]:[[0,1.4],[1.5,.4],[2,.9],[3,.45],[3.5,.45]]).forEach(([n,d])=>toon(b,t+n*TEL,d*TEL,bas));
  const P=[h[0],h[1],h[2],h[1]];for(let k=0;k<(zacht?8:16);k++){const n=k/(zacht?2:4);toon(P[k%4]+12,t+n*TEL,TEL*.16,{...tik,v:k%4?.034:.055});}
  if(!zacht){pauk(b,t,.4);pauk(b,t+1.5*TEL,.22);pauk(b,t+2*TEL,.32);[1,3].forEach(n=>slag(t+n*TEL,.16,.12));slag(t+3.5*TEL,.09,.06);slag(t+3.75*TEL,.09,.07);}else if(i%2===0)pauk(b,t,.22);
  if(i===0||i===8||i===16)slag(t,1.6,.13,5200);
  if(i===7||i===15||i===23){for(let k=0;k<8;k++)pauk(b,t+(2+k/4)*TEL,.1+k*.03);slag(t+2*TEL,2*TEL-.06,.09,4200,true);}
 });
}
 const c=new OfflineAudioContext(1,Math.round((DUUR+STAART)*SR),SR);bouw(c,deel);
 const x=(await c.startRendering()).getChannelData(0),n=Math.round(DUUR*SR),r=Math.round(RAND*SR),y=new Float32Array(n+2*r);
 // de uitklank van het einde komt over het begin heen
 const l=x.slice(0,n);for(let i=n;i<x.length;i++)l[i-n]+=x[i];let top=0;for(const v of l)top=Math.max(top,Math.abs(v));
 for(let i=0;i<y.length;i++)y[i]=l[(i-r+n)%n]*(deel?1:.89/top);
 const u=new Uint8Array(y.buffer);let s='';for(let i=0;i<u.length;i+=30000)s+=String.fromCharCode(...u.subarray(i,i+30000));return btoa(s);
}
(async()=>{
 const b=await chromium.launch();
 try{const maak=async d=>{const p=await b.newPage();return Buffer.from(await p.evaluate(inBrowser,d),'base64');};
  if(METEN){const [w,r]=await Promise.all(['wijs','rest'].map(maak));const rms=(q,a,e)=>{let s=0;for(let i=a;i<e;i++){const v=q.readFloatLE(i*4);s+=v*v;}return Math.sqrt(s/(e-a));};
   for(let i=0;i<3;i++){const n=Math.floor(w.length/12);console.log('stuk '+(i+1)+': melodie '+(20*Math.log10(rms(w,i*n,(i+1)*n)/rms(r,i*n,(i+1)*n))).toFixed(1)+' dB t.o.v. de begeleiding');}return;}
  const uit=path.join(__dirname,'..','netduik.mp3');
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar','32000','-ac','1','-i','-','-map_metadata','-1','-b:a','64k',uit],{input:await maak('')});
  console.log('netduik.mp3: '+Math.round(fs.statSync(uit).size/1024)+' kB');
 }finally{await b.close();}
})();
