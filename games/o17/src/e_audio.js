/* ============ 音（その場で合成） ============ */
const AU={c:null,out:null,purr:0,
 on(){if(this.c){if(this.c.state!=='running')this.c.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{const c=this.c=new A();c.resume();const o=this.out=c.createGain();o.gain.value=.55;const cp=c.createDynamicsCompressor();cp.threshold.value=-16;o.connect(cp).connect(c.destination);
  const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nz=n;
  // やわらかい残響
  const ir=c.createBuffer(2,c.sampleRate*1.6,c.sampleRate);for(let k=0;k<2;k++){const e=ir.getChannelData(k);for(let i=0;i<e.length;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/e.length,3)*.5}const cv_=c.createConvolver();cv_.buffer=ir;this.rv=c.createGain();this.rv.gain.value=.35;this.rv.connect(cv_).connect(o);
  // ごろごろ
  const s=c.createBufferSource();s.buffer=n;s.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=230;lp.Q.value=2;const am=c.createGain();am.gain.value=.5;const lf=c.createOscillator();lf.frequency.value=24;const lg=c.createGain();lg.gain.value=.5;lf.connect(lg).connect(am.gain);this.pg=c.createGain();this.pg.gain.value=0;s.connect(lp).connect(am).connect(this.pg).connect(o);s.start();lf.start();this.lf=lf;
  this.nt=c.currentTime+.5;this.st=0}catch(e){this.c=null}},
 tone(f,t0,d,v,ty='sine',wet=.6){const c=this.c;if(!c)return;const t=c.currentTime+t0,o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(this.out);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w).connect(this.rv)}o.start(t);o.stop(t+d+.05)},
 noise(t0,d,v,fr,q=1,ty='bandpass'){const c=this.c;if(!c)return;const t=c.currentTime+t0,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nz;f.type=ty;f.frequency.value=fr;f.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.2);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(f).connect(g).connect(this.out);s.start(t,Math.random()*1.5);s.stop(t+d+.05)},
 mew(k='mew'){const c=this.c;if(!c)return;if(c.currentTime<(this.lm||0))return;this.lm=c.currentTime+.7;const p=rnd(.94,1.08),D={mew:[[0,640],[.09,900],[.22,860],[.42,560]],q:[[0,560],[.12,660],[.30,980]],trill:[[0,480],[.1,560],[.24,820]],happy:[[0,760],[.1,1010],[.28,940],[.5,700]],sleepy:[[0,520],[.3,470],[.6,360]]}[k],t=c.currentTime+.01,d=D[D.length-1][0];
  const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),m=c.createGain();o.type='sawtooth';o2.type='triangle';for(const x of[o,o2]){D.forEach(([a,f],i)=>i?x.frequency.exponentialRampToValueAtTime(f*p,t+a):x.frequency.setValueAtTime(f*p,t))}
  f1.type=f2.type='bandpass';f1.Q.value=3;f2.Q.value=5;f1.frequency.setValueAtTime(900,t);f1.frequency.linearRampToValueAtTime(1500,t+d*.4);f1.frequency.linearRampToValueAtTime(800,t+d);f2.frequency.value=2700;const a=c.createGain();a.gain.value=.35;const b=c.createGain();b.gain.value=.5;o.connect(f1).connect(m);o.connect(f2).connect(a).connect(m);o2.connect(b).connect(m);
  if(k==='trill'){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=27;lg.gain.value=.45;m.gain.value=.55;l.connect(lg).connect(m.gain);l.start(t);l.stop(t+d+.1)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k==='sleepy'?.08:.17,t+.05);g.gain.setValueAtTime(k==='sleepy'?.08:.16,t+d*.55);g.gain.linearRampToValueAtTime(0,t+d+.06);m.connect(g);g.connect(this.out);g.connect(this.rv);for(const x of[o,o2]){x.start(t);x.stop(t+d+.1)}},
 bell(v=.03){this.tone(2637*rnd(.98,1.03),0,.35,v,'sine',.5);this.tone(3951,.012,.25,v*.5,'sine',.5)},
 step(v){this.noise(0,.05,.018+v*.012,300,.8,'lowpass')},pof(v=.2){this.noise(0,.2,v,210,.7,'lowpass');this.tone(96,0,.16,v*.5,'sine',0)},
 swish(){this.noise(0,.22,.05,1500,.7)},rustle(){this.noise(0,.07,.045,3200,1.2);this.noise(.06,.06,.03,2500,1.2)},
 think(l=1){const f=[659,784,988][clamp(floor(l)-1,0,2)];this.tone(f,0,.5,.022,'sine',.9);this.tone(f*1.335,.09,.6,.020,'sine',.9)},
 yes(){[988,1319,1760].forEach((f,i)=>this.tone(f,i*.07,.8,.035,'sine',.8))},
 pop(){this.noise(0,.10,.16,900,.8);this.tone(740,0,.14,.07,'triangle',.4);this.tone(392,.10,.22,.05,'triangle',.5);[1568,1319,1175].forEach((f,i)=>this.tone(f,.22+i*.11,.5,.018,'sine',.9))},
 win(n){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f*(n%2?1:1.1225),i*.085,.9,.055,'triangle'))},
 upd(){const c=this.c;if(!c||!this.pg)return;const br=.62+.38*sin(c.currentTime*3.1);this.pg.gain.setTargetAtTime(this.purr*br*.75,c.currentTime,.09);this.lf.frequency.setTargetAtTime(br>.62?25:22,c.currentTime,.1);
  // しずかなオルゴール
  if(this.nt<c.currentTime-1)this.nt=c.currentTime+.1;while(this.nt<c.currentTime+.25){const S_=[523,587,659,784,880,1047,1175,1319],ch=[[0,2,3],[1,3,5],[2,4,6],[0,3,4]][(this.st>>3)&3],k=this.st&7,t=this.nt-c.currentTime;if(k===0)this.tone(S_[ch[0]]/4,t,2.4,.030,'sine',.6);if(k===0||k===3||k===6||(k===4&&Math.random()<.4)){const f=S_[(ch[(Math.random()*3)|0]+((Math.random()*2)|0))&7];this.tone(f,t,1.5,.017,'sine',.9);this.tone(f*2,t,.6,.004,'sine',.9)}this.st++;this.nt+=.36}}};
stepCb=(f,v)=>AU.step(v);
