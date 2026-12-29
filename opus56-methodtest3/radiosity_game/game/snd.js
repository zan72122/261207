// 音：録音は使わず、その場で合成する。掛かった絹の一枚ずつが和音の一音になり、増えるほど静かに重なる
'use strict';
const NOTE=[0,4,7,11,14,16,19,23]; // 変ホ長調の、澄んだ広い和音（半音で数える）
class Snd{
  constructor(){this.ok=false;this.bar=0;this.next=0;this.on=new Array(8).fill(false);}
  start(){if(this.ok){if(this.c.state!=='running')this.c.resume().catch(()=>{});return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{const c=this.c=new AC();this.ok=true;const m=this.m=c.createGain();m.gain.value=.0001;m.gain.exponentialRampToValueAtTime(.85,c.currentTime+2.5);const cp=c.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=3;m.connect(cp);cp.connect(c.destination);
      // 石の中庭の長い響き
      const L=c.sampleRate*3.2|0,b=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<L;i++){const t=i/L,n=Math.random()*2-1;y+=(n-y)*(.62-.5*t);d[i]=y*Math.pow(1-t,3)*(i<1200?i/1200:1);}}const cv=c.createConvolver();cv.buffer=b;this.rv=c.createGain();this.rv.gain.value=.6;this.rv.connect(cv);cv.connect(m);
      const N=c.sampleRate*4|0,nb=this.nb=c.createBuffer(1,N,c.sampleRate),d=nb.getChannelData(0);let p=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;p=.985*p+.06*w;d[i]=p*1.5+w*.05;}
      const loop=(rate,type,f,q,v)=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=rate;const l=c.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(l);l.connect(g);g.connect(m);s.start(0,Math.random()*3);return{g,l};};this.air=loop(1,'lowpass',430,.3,.026);this.fall=loop(1.9,'bandpass',2600,.5,.020);this.fall2=loop(1.3,'bandpass',1150,.9,.016);this.next=c.currentTime+1.2;}catch(e){this.ok=false;}}
  t(){return this.c.currentTime;}
  hz(n){return 155.56*Math.pow(2,n/12);}
  out(g,pan,wet){const c=this.c;let q=g;if(c.createStereoPanner){q=c.createStereoPanner();q.pan.value=clamp(pan||0,-.8,.8);g.connect(q);}q.connect(this.m);const w=c.createGain();w.gain.value=wet;q.connect(w);w.connect(this.rv);}
  // 竪琴：はじいた弦
  harp(n,v=.12,at=0,pan=0,dec=2.2){if(!this.ok)return;const c=this.c,t=this.t()+at,f=this.hz(n),g=c.createGain();g.gain.value=1;for(const[m,a,d]of[[1,1,1],[2.002,.42,.62],[3.004,.20,.40],[4.01,.09,.25]]){const o=c.createOscillator(),q=c.createGain();o.type=m===1?'triangle':'sine';o.frequency.value=f*m;q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v*a,t+.007);q.gain.exponentialRampToValueAtTime(.0001,t+dec*d);o.connect(q);q.connect(g);o.start(t);o.stop(t+dec*d+.05);}this.out(g,pan,.7);}
  noise(at,dur,f0,f1,q,v,pan,wet=.4,type='bandpass'){if(!this.ok)return;const c=this.c,t=this.t()+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.playbackRate.value=1.5;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);s.start(t,Math.random()*2);s.stop(t+dur+.05);this.out(g,pan,wet);}
  step(v,pan){this.noise(0,.10,1500,700,1.0,.045*v,pan,.5);this.noise(.012,.22,3200,2300,.6,.012*v,pan,.3);}
  cloth(v=1,pan=0){this.noise(0,.55,1800,3600,.7,.055*v,pan,.4);this.noise(.12,.6,2600,1500,.8,.030*v,pan,.4);}
  whoosh(pan){this.noise(0,1.7,420,1500,.6,.11,pan,.5);this.noise(.2,1.5,2400,4200,.7,.040,pan,.5);}
  pick(i,pan){this.cloth(1,pan);this.harp(NOTE[i]+12,.10,.05,pan,1.9);this.harp(NOTE[i]+19,.05,.16,pan,1.6);}
  lit(i,n,pan){this.on[i]=true;for(let k=0;k<4;k++)this.harp(NOTE[i]+[0,7,12,16][k]+(k>1?0:0),.12-.02*k,k*.13,pan,3);this.pad([NOTE[i]],5.5,.050);}
  // すくう：下から上へ、水のように。注ぐ：上から下へ。染みて咲く：高い音がぽつぽつと
  scoop(pan){[0,4,7,11,14,19].forEach((n,k)=>this.harp(n+12,.050,k*.085,pan,1.6));this.noise(.05,.9,700,2400,.9,.035,pan,.6);}
  pour(pan){[23,19,16,14,11,7].forEach((n,k)=>this.harp(n+7,.045,k*.10,pan,1.8));this.noise(0,1.3,2600,900,1.1,.045,pan,.6);}
  bloom(pan){[24,31,28,35].forEach((n,k)=>this.harp(n,.030,.12+k*.21+Math.random()*.06,pan,2.4));}
  coo(pan){if(!this.ok)return;const c=this.c,t=this.t();for(const[a,d,f0,f1]of[[0,.28,410,455],[.34,.52,500,430],[.92,.30,430,410]]){const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t+a);o.frequency.linearRampToValueAtTime(f1,t+a+d);l.frequency.value=24;lg.gain.value=9;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t+a);g.gain.exponentialRampToValueAtTime(.030,t+a+.07);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g);o.start(t+a);l.start(t+a);o.stop(t+a+d+.03);l.stop(t+a+d+.03);this.out(g,pan,.8);}}
  wings(pan,n=7,v=1){for(let i=0;i<n;i++)this.noise(i*.085,.085,1100,620,.8,.050*v*(1-i/(n+3)),pan,.5);}
  pad(ns,dur,v){if(!this.ok)return;const c=this.c,t=this.t();for(const n of ns){const g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1300,t+dur*.45);f.frequency.linearRampToValueAtTime(420,t+dur*1.2);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.42);g.gain.linearRampToValueAtTime(.0001,t+dur*1.3);f.connect(g);for(const[d,a]of[[1,.6],[1.0035,.5],[.4995,.35]]){const o=c.createOscillator(),q=c.createGain();o.type='triangle';o.frequency.value=this.hz(n)*d;q.gain.value=a;o.connect(q);q.connect(f);o.start(t);o.stop(t+dur*1.32);}this.out(g,_s(n)*.5,.9);}}
  update(dt,on,fin){if(!this.ok||this.c.state!=='running')return;const t=this.t(),L=[];for(let i=0;i<8;i++)if(on[i])L.push(NOTE[i]);const lv=L.length/8;this.air.g.gain.setTargetAtTime(.022+.014*fin,t,2);
    if(t>this.next-.25){const B=fin>.5?3.2:5.2;this.next=Math.max(this.next,t)+B;const tr=[0,-3,-5,2][this.bar%4]*(lv>.3?1:0);this.pad([-12+tr,...L.slice(0,4).map(n=>n+(n+tr>=12?-12:0)+(tr?0:0))],B,.024+.016*fin);const m=L.length?L:[0,7];const k=fin>.5?12:Math.min(8,2+L.length);for(let i=0;i<k;i++)if(fin>.5||Math.random()<.62)this.harp(m[(i*(this.bar%2?3:1)+this.bar)%m.length]+12+(i%5===4?12:0),(.040+.022*lv)*(fin>.5?1.35:1),i*B/k+(fin>.5?0:Math.random()*.12),_s(i*2.1+this.bar)*.5,2.6);this.bar++;}}
}
