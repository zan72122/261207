// 遊びの芯：雫を受けて → ためて → 注ぐ → 咲く → 隣へうるおいが渡る → 蝶が来て → 葉先の雫がふえる（輪になる）
'use strict';
const BEDZ=[[6.2,3.10,1.35,-.25,-2.0,-8.8],[6.2,2.10,.50,-1.30,-3.3,-8.8]];
const DRIPS=[[-.46,2.10,.62],[.62,2.16,1.78],[-.60,2.08,3.22],[.52,2.12,-1.42],[-.56,2.18,-2.62],[.46,2.10,-4.12],[-.42,2.16,-5.62],[-.74,2.14,-.34],[.76,2.18,-.44]];
const T_={BED:1,SOIL:2,HEAD:3,SPIRE:4,LILY:5,ROSE:6,WIST:7,SMALL:8,VINE:9};
const BASKETS=[[-2.071,3.271,-5.984],[2.031,3.308,-2.994],[-2.054,3.269,-.03],[2.024,3.318,3.011]];
const CAP=12,DROP=.205,LINK=.36; // 受けられる雫の数、一滴のうるおい、咲いたとき隣へ渡るうるおい
const WING=[[[.94,.030,305],[.68,.105,298]],[[.88,.085,78],[.62,.115,48]],[[.86,.060,238],[.56,.100,266]],[[.91,.050,12],[.68,.115,8]],[[.92,.065,102],[.66,.090,82]],[[.88,.055,165],[.58,.075,190]]].map(p=>p.map(c=>oklch(...c)));
const PET=[[[.88,.07,8],[.80,.09,355]],[[.86,.065,300],[.76,.09,290]],[[.93,.05,80],[.87,.075,60]],[[.86,.06,250],[.77,.085,262]]].map(p=>p.map(c=>oklch(...c)));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const vl=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
class Play{
  constructor(E,rig,PM,life,cam,snd,seed=7){Object.assign(this,{E,rig,PM,life,cam,snd});this.r=rng(seed);this.t=0;this.cycle=0;this.phase='play';this.pt=0;this.mode='free';this.mt=0;this.water=0;this.idle=0;this.still=0;this.fall=[];this.mist=[];this.pet=[];this.ri=0;this.k=0;this.kS=0;this.fin=0;this.rain=0;this.chain=0;this.chT=0;this.orbV=0;this.wob=0;this.stat={caught:0,missed:0,pours:0,bloom:0,taps:0,t0:0,finaleAt:0};this.log=[];
    this.beds=[];for(let b=0;b<10;b++){const s=b<5?0:1,i=b%5,z0=BEDZ[s][i],z1=BEDZ[s][i+1];this.beds.push({b,s:s?1:-1,z0,z1,zc:(z0+z1)/2,w:0,vis:0,full:false,fl:[],bed:null,soil:null,wave:null,hue:0,near:[]});}
    for(const B of this.beds)for(const C of this.beds){if(B===C)continue;if(B.s===C.s&&Math.abs(B.b-C.b)===1)B.near.push([C,1]);else if(B.s!==C.s){const ov=Math.min(B.z0,C.z0)-Math.max(B.z1,C.z1);if(ov>.45)B.near.push([C,.35]);}}
    this.arch=[];this.vine=[];for(const o of E.obs){o.o=o.type>2&&o.type<9?0:1;o.bt=9;o.ba=0;o.dl=0;if(o.type===T_.BED)this.beds[o.bed].bed=o;else if(o.type===T_.SOIL)this.beds[o.bed].soil=o;else if(o.type===T_.VINE)this.vine[Math.round(o.a)]=o;else if(o.bed>=0&&o.type>2)this.beds[o.bed].fl.push(o);else if(o.type===T_.ROSE||o.type===T_.WIST){this.arch.push(o);}}
    for(const o of this.arch){const h=(Math.sin(o.p[0]*31.7+o.p[1]*17.3+o.p[2]*11.1)*43758.5)%1;o.th=Math.abs(h);}
    for(const o of this.vine)if(o&&o.b===undefined)o.b=0;
    this.drips=DRIPS.map((p,i)=>({i,p,g:this.r()*.7,rest:0,used:0,wob:9,v:this.vine[i]}));this.actN=5;
    this.fly=[];this.addFly([.4,1.5,2.4],0);this.addFly([-1.2,1.3,.6],2);this.addFly([1.4,1.6,-1.8],1);this.guide=this.fly[0];this.guide.guide=true;
    this.apply(1);}
  hzp(p){return clamp(p[0]/3,-.8,.8);}
  vol(p){return clamp(1.25-vl(p,this.cam.e)/9,.12,1);}
  addFly(p,c){if(this.fly.length>=LIMIT.butterfly)return;const f={p:p.slice(),v:[0,0,0],tg:null,st:'roam',t:this.r()*2,ph:this.r()*6,c:c===undefined?1+(this.r()*5|0):c,s:.066+.014*this.r(),yaw:this.r()*6,pit:0,rol:0,fl:null,n:this.r()*100,glide:0};this.fly.push(f);return f;}
  ripple(x,z,a){const R=this.E.rip,i=this.ri++%LIMIT.ripple;R[i*4]=x;R[i*4+1]=z;R[i*4+2]=.001;R[i*4+3]=a;}
  splash(p,n,v){for(let i=0;i<n&&this.mist.length<60;i++){const a=this.r()*6.28,s=v*(.4+.6*this.r());this.mist.push({p:p.slice(),v:[Math.cos(a)*s*.7,1.0*v+this.r()*v*1.1,Math.sin(a)*s*.7],r:.004+.006*this.r(),t:0});}}
  petal(p,c,v){if(this.pet.length>=LIMIT.petal)return;this.pet.push({p:p.slice(),v:v||[(this.r()-.5)*.4,.2+this.r()*.5,(this.r()-.5)*.4],q:this.r()*6,w:(this.r()-.5)*4,c:c===undefined?this.r()*4|0:c,s:.016+.010*this.r(),n:this.r()*50,t:0,gr:0});}
  set(m,pose,ov){this.mode=m;this.mt=0;if(pose)this.rig.set(pose,ov);}
  // ---- 指で触れた所 ----
  tap(o,d,px){ // o,d = 視線、px = 1m 先での 1 画素の大きさ
    this.idle=0;this.stat.taps++;this.quick=this.t-(this.lastTap===undefined?-9:this.lastTap)<.7;this.lastTap=this.t;const near=(p)=>{const w=v3.sub(p,o),s=v3.dot(w,d);if(s<.05)return[1e9,s];return[v3.len(v3.sub(w,v3.mul(d,s))),s];};
    let bd=null,bs=1e9;for(const q of this.drips){const[a,s]=near(q.p);const l=near([q.p[0],q.p[1]+.35,q.p[2]]);const m=Math.min(a,l[0]+.08);if(m<Math.max(.17,px*s*46)&&s<bs){bs=s;bd=q;}}
    let bf=null,fs=1e9;for(const f of this.fly){const[a,s]=near(f.p);if(a<Math.max(.06,px*s*26)&&s<fs){fs=s;bf=f;}}
    // 姫：頭から裾までの太い棒
    const R=this.rig,P=this.PM.root;let ps=1e9;for(let y=.15;y<1.65;y+=.12){const r=y>1.0?.18:.18+.38*(1-y);const[a,s]=near([P[0],y,P[2]]);if(a<r&&s<ps)ps=s;}
    const fl=d[1]<-1e-3?-o[1]/d[1]:1e9;const fx=o[0]+d[0]*fl,fz=o[2]+d[2]*fl;const okF=fl<1e8&&Math.abs(fx)<1.56&&fz<6.4&&fz>-8.8;
    // 花壇：縁石と草むらを含む箱
    let bt=1e9,bz=0,bb=null;for(const s of[-1,1]){const lo=[s>0?1.5:-3.65,0,-8.8],hi=[s>0?3.65:-1.5,.92,6.2];let a=0,b=1e9;for(let i=0;i<3;i++){const t0=(lo[i]-o[i])/(d[i]||1e-9),t1=(hi[i]-o[i])/(d[i]||1e-9);a=Math.max(a,Math.min(t0,t1));b=Math.min(b,Math.max(t0,t1));}if(a<b&&a<bt){let h=a+.05;const y=o[1]+d[1]*a;if(y>.5&&d[1]<0)h=Math.min(b,a+(y-.45)/-d[1]);bt=a;bz=o[2]+d[2]*h;const si=s>0?1:0;let i=0;while(i<4&&bz<BEDZ[si][i+1])i++;bb=this.beds[si*5+i];}}
    if(bf&&fs<ps+.4&&(!bd||fs<bs)){bf.st='roam';bf.fl=null;bf.t=2.5;bf.v=[bf.v[0]+(this.r()-.5),1.2,bf.v[2]+(this.r()-.5)];bf.join=6;this.snd.flutter(this.hzp(bf.p));this.log.push('蝶');return'fly';}
    if(ps<Math.min(bs-.15,okF?fl:1e9,bt)){this.touchPrincess();return'princess';}
    if(bd){this.ask({k:'drip',q:bd});return'drip';}
    // 花そのものに触れたら、ゆれて花びらがこぼれる
    let bo=null,os=1e9;for(const f of this.E.obs){if(f.type<3||f.type>8)continue;const c=f.type===4?v3.mad(f.p,f.ax,f.r*.65):f.p;const[a,s]=near(c);if(a<(f.type===4?.12:Math.max(.045,f.r*1.1))&&s<os&&s<Math.min(okF?fl:1e9)+.02){os=s;bo=f;}}
    if(bo){this.nod(bo,1);if(bo.bed<0){this.snd.bell(5+(bo.th*6|0),.10,0,this.hzp(bo.p));return'flower';}}
    // つり籠：花びらがこぼれ、近くの蝶が寄っていく
    for(const b of BASKETS){const[a,s]=near(b);if(a<.42&&s<(okF?fl:1e9)){const c=b[0]<0?2:0;for(let i=0;i<9;i++){const w=this.r()*6.28,r=.14+.16*this.r();this.petal([b[0]+Math.cos(w)*r,b[1]+.02-.12*this.r(),b[2]+Math.sin(w)*r],c,[Math.cos(w)*.25,.15,Math.sin(w)*.25]);}for(let i=0;i<3;i++)this.snd.bell(4+i*2,.07,i*.09,this.hzp(b));let n=0;for(const f of this.fly)if(!f.guide&&n<3&&v3.len(v3.sub(f.p,b))<4){n++;f.fl=null;f.st='roam';f.t=1.5;f.v=v3.mul(v3.sub(b,f.p),.6);}return'basket';}}
    if(okF&&fl<bt){this.ripple(fx,fz,.7);this.snd.drip(.05,this.hzp([fx,0,fz]));this.ask({k:'floor',x:fx,z:fz});return'floor';}
    if(bb){this.ask({k:'bed',B:bb,z:bz});return'bed';}
    // 屋根やガラス：いちばん近いつるが揺れて、雫が早く落ちる
    let q=null,qa=1e9;for(const e of this.drips){const w=v3.sub(e.p,o),l=v3.len(w);const a=v3.dot(w,d)/l;if(1-a<qa){qa=1-a;q=e;}}if(q&&qa<.12){q.wob=0;q.g=Math.max(q.g,.86);this.snd.bell(8+this.r()*4|0,.05,0,this.hzp(q.p));}else this.snd.bell(10+this.r()*4|0,.04);return'glass';}
  nod(f,a){f.bt=0;f.ba=a;if(f.o>.5){const c=f.type===T_.LILY?0:f.type===T_.WIST||f.type===T_.SPIRE?1:(this.r()*4|0);for(let i=0;i<3*a;i++)this.petal(v3.mad(f.p,f.ax,f.type===4?f.r*.7:f.r),c);}for(const b of this.fly)if(b.fl===f){b.fl=null;b.st='roam';b.t=.8;b.v[1]+=.8;}}
  // ---- 幼い手でも進むように：返事（ゆれと音）はいつもすぐ。始めた動きは続け、別の頼みは一つだけ覚えておく ----
  ask(a){const m=this.mode,R=this.rig,w=this.water>=1;if(a.k==='drip'){a.q.wob=0;this.snd.bell(7+a.q.i%5,.07,0,this.hzp(a.q.p));}else if(a.k==='bed'){for(const f of a.B.fl)if(Math.abs(f.p[2]-a.z)<.6){f.bt=-.05-this.r()*.15;f.ba=.55;}this.snd.bell(2+a.B.b%5,.07,0,this.hzp([a.B.s*2,.4,a.z]));}
    const pouring=m==='pour'||m==='tilt',going=m==='goDrip'||m==='goBed';if(a.k==='drip'&&(m==='goDrip'||m==='catch')&&this.dq===a.q||a.k==='bed'&&(m==='goBed'||pouring||m==='touch')&&this.tb===a.B){this.next=null;return;}
    if(a.k==='bed'&&this.wish===a.B&&!w&&(m==='goDrip'||m==='catch'))return; // もう、くみに行っている
    const d=R.goal?Math.hypot(R.goal.x-R.x,R.goal.z-R.z):0;const hold=pouring||m==='goBed'&&w&&d<1.2||m==='catch'&&!this.got&&this.mt<3.5||m==='goDrip'&&d<.8||this.quick&&(going||m==='catch');
    if(hold){this.next={...a,t:this.t};return;}this.obey(a);}
  obey(a){this.next=null;this.wish=null;this.inv=0;if(a.k==='drip')this.toDrip(a.q);else if(a.k==='bed')this.toBed(a.B,a.z);else this.walkTo(a.x,a.z);}
  touchPrincess(){const m=this.mode;if(['pour','tilt','touch','catch','goDrip','goBed'].includes(m)||m==='react'&&this.mt<this.rlen*.8&&!this.iv){this.rig.joy=1.4;this.wob=Math.max(this.wob,this.water>=1?.8:0);if(!this.quick)this.snd.bell(4+(this.water|0),.10,0);return;}this.iv=null;this.inv=0;
    // 水をたくさん持っている時に、もう一度さわられたら「うん、行こう」と花壇へ運ぶ
    if(this.water>=5&&this.phase==='play'&&this.t-(this.pq===undefined?-99:this.pq)<9){const B=this.hintBed();if(B){this.pq=-99;this.toBed(B);return;}}this.pq=this.t;this.rig.stop();const R=this.rig,e=this.cam.e;R.face=Math.atan2(e[0]-R.x,e[2]-R.z);R.gaze=e.slice();if(this.water>=1){this.wob=1;this.snd.bell(4+this.water|0,.12,0);this.set('react','carry',{smile:1,squint:.35,browUp:.5,open:.2});this.rlen=1.6;}else{const L=['wave','twirl','curtsy'];const k=L[(this.tp=(this.tp===undefined?-1:this.tp)+1)%3];this.set('react',k);this.rlen=k==='twirl'?1.75:k==='wave'?1.9:1.7;if(k==='twirl')this.rig.spin=0;this.snd.bloom(6+this.tp,0);}}
  walkTo(x,z){this.rig.spin=0;this.set('free',this.water>=1?'carry':'walk');this.rig.gaze=null;this.rig.go(x,z);this.noAuto=0;}
  toDrip(q){if(this.water>=CAP){const B=this.hintBed();if(B)this.toBed(B);return;}const e=this.cam.e;let dx=e[0]-q.p[0],dz=e[2]-q.p[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;let best=null,bs=-9;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a),sx=q.p[0]-x*.43,sz=q.p[2]-z*.43;const lim=this.rig.limX(sz);let s=x*dx+z*dz;if(Math.abs(sx)>lim)s-=(Math.abs(sx)-lim)*9;const far=Math.hypot(sx-this.rig.x,sz-this.rig.z);s-=far*.22;if(s>bs){bs=s;best=[sx,sz,a];}}
    this.rig.spin=0;this.set('goDrip',this.water>=1?'carry':'walk');this.dq=q;q.rest=0;this.rig.gaze=q.p;this.rig.go(best[0],best[1],best[2],()=>{if(this.mode==='goDrip')this.toCatch();});}
  toCatch(){this.set('catch','catch_');this.got=false;this.dq.g=Math.max(this.dq.g,.55);}
  toBed(B,z){let zz=clamp(z===undefined?this.rig.z:z,B.z1+Math.min(.55,(B.z0-B.z1)*.4),B.z0-Math.min(.55,(B.z0-B.z1)*.4));if(zz>-1.25&&zz<.48){const a=Math.abs(zz+1.28)<Math.abs(zz-.50)?-1.28:.50;zz=a;}zz=clamp(zz,-7.8,4.35);const tz=clamp(zz,B.z1+.35,B.z0-.35),x=B.s*.93,tx=B.s*2.15;const pt=[tx,.42,tz];
    this.rig.spin=0;this.set('goBed',this.water>=1?'carry':'walk');this.tb=B;this.pt3=pt;this.rig.gaze=pt;const face=Math.atan2(tx-x,tz-zz);if(this.cam.idle>1.2&&this.phase!=='finale'){const y=-B.s*.62;const cur=wrapA(this.cam.yaw);const alt=wrapA(Math.PI+B.s*.62);const tgt=Math.abs(wrapA(y-cur))<=Math.abs(wrapA(alt-cur))+.3?y:alt;this.cam.guide({yaw:tgt,pitch:.27,dist:Math.min(this.cam.td,3.5),dur:5,k:.9});}
    this.rig.go(x,zz,face,()=>{if(this.mode!=='goBed')return;if(this.water>=1){this.set('pour','pour');}else if(B.full)this.set('touch','smell');else this.set('touch','touch');});}
  // 次に行く所が、画面の上から四分の一〜半分に入る向きを探す
  aim(list){const C=this.cam,E=this.E,R=this.rig,W=E.W||4,H=E.H||3,T=[R.x,list[0].dq?1.40:1.02,R.z];let best=null,bs=-1e9;for(const b of[0,Math.PI])for(let i=-4;i<=4;i++)for(const p of[.02,.11,.20]){const y=b+i*.13,cp=Math.cos(p),d=[Math.sin(y)*cp,Math.sin(p),Math.cos(y)*cp];let L=.4;while(L<3.7&&room(...v3.mad(T,d,L+.2))>=.02)L+=.2;if(L<2.2)continue;const c=lookAt(v3.mad(T,d,L),T,41,W,H);for(const q of list){const n=this.ndc(c,q.p);if(n[2]<.4)continue;const s=(q.s||0)-Math.abs(n[1]-q.y)*2.2-Math.max(0,Math.abs(n[0])-.55)*4-Math.max(0,.16-Math.abs(n[0]))*1.5-Math.abs(wrapA(y-C.yaw))*.42-(3.7-L)*.3;if(s>bs){bs=s;best={q,yaw:y,pitch:p};}}}return best;}
  ndc(c,p){const V=c.V,x=V[0]*p[0]+V[4]*p[1]+V[8]*p[2]+V[12],y=V[1]*p[0]+V[5]*p[1]+V[9]*p[2]+V[13],z=-(V[2]*p[0]+V[6]*p[1]+V[10]*p[2]+V[14]);return[x/z*c.fx/(c.W*.5),y/z*c.fy/(c.H*.5),z];}
  // こちらを向いて笑い、次の雫（水がたまっていれば花壇）へ手を差しのべる。目線もそちらへ開く
  invite(){const R=this.rig,C=this.cam;if(this.phase!=='play')return;let L;const D=this.dry(R.z,Math.sign(R.x)||1);if(this.water>=5){const B=this.hintBed();if(!B)return;L=[{p:[B.s*2.1,.55,clamp(R.z,B.z1+.3,B.z0-.3)],y:-.12}];}else L=this.drips.filter(q=>q.i<this.actN&&q.rest<=0).map(q=>({p:q.p,dq:q,y:.30,s:q.g*.3-Math.abs(Math.hypot(q.p[0]-R.x,q.p[2]-R.z)-1.4)*.10-(D?Math.max(0,q.p[2]-D.z0,D.z1-q.p[2])*.30:0)}));const a=this.aim(L);if(!a)return;
    const n=this.ndc(C.get(this.E.W||4,this.E.H||3),a.q.p),seen=n[2]>.4&&Math.abs(n[0])<.8&&n[1]<.62&&n[1]>-.7;if(C.idle>1&&!seen)C.guide({yaw:a.yaw,pitch:a.pitch,dist:3.7,dur:3.6,k:1.7,home:1,up:a.q.dq?.38:0});if(a.q.dq)a.q.dq.wob=0;R.stop();this.set('react',this.water>=1?'carry':'invite',{smile:.95,browUp:.45});this.rlen=2.7;this.iv=a.q.p;this.ivn=0;}
  hintBed(){let b=null,s=1e9;for(const B of this.beds){if(B.full)continue;const d=Math.hypot(B.s*1.0-this.rig.x,clamp(this.rig.z,B.z1,B.z0)-this.rig.z)*.5+(B.w>0?-.9*B.w:0);if(d<s){s=d;b=B;}}return b;}
  hintDrip(){let b=null,s=1e9;const D=this.wish||this.dry(this.rig.z,1);for(const q of this.drips){if(q.i>=this.actN)continue;const d=Math.hypot(q.p[0]-this.rig.x,q.p[2]-this.rig.z)-q.g*1.4+(q.rest>0?3:0)+(D?Math.max(0,q.p[2]-D.z0,D.z1-q.p[2])*.35:0);if(d<s){s=d;b=q;}}return b;}
  // ---- うるおいと開花 ----
  wet(B,add,cx,cz,soft){const was=B.w;B.w=Math.min(B.w+add,9);if(!B.wave||B.wave.done||Math.hypot(B.wave.x-cx,B.wave.z-cz)>.6){B.wave={x:cx,z:cz,r:0,old:B.vis,done:false,k:soft?.8:1};}else B.wave.done=false;if(!B.full&&B.w>=1&&this.phase!=='turn'){this.flower(B,cx,cz);}return was;}
  // 余った水は土を伝い、まだ乾いているいちばん近い花壇へ届く（どこに注いでも、温室は少しずつうるおう）
  dry(z,s){let b=null,m=1e9;for(const C of this.beds){if(C.full)continue;const d=Math.max(0,z-C.z0,C.z1-z)+(C.s===s?0:1.2)-C.w*.4;if(d<m){m=d;b=C;}}return b;}
  flow(B,a){if(this.phase!=='play')return;const z=this.pt3[2],C=this.dry(z,B.s);if(!C)return;const ez=clamp(z,C.z1+.15,C.z0-.15);this.later(.7,()=>{if(C.full||this.phase!=='play')return;this.wet(C,a,C.s*2.2,ez,true);for(const f of C.fl){f.bt=-Math.hypot(f.p[0]-C.s*2.2,f.p[2]-ez)*.35;f.ba=.7;}this.snd.bell(3+C.b%4,.06,0,this.hzp([C.s*2,0,ez]));});}
  flower(B,cx,cz){B.full=true;this.stat.bloom++;const n=this.beds.filter(b=>b.full).length;this.k=n/10;const now=this.t;this.chain=now-this.chT<3.4?this.chain+1:0;this.chT=now;this.snd.bloom(this.chain*2+n%3,this.hzp([cx,0,cz]));this.log.push(`咲${B.b}@${this.t.toFixed(0)}`);
    for(const f of B.fl)f.dl=.15+Math.hypot(f.p[0]-cx,f.p[2]-cz)*.62+this.r()*.25;for(let i=0;i<10;i++)this.later(.4+i*.12,()=>{const f=B.fl[this.r()*B.fl.length|0];if(f&&f.o>.4)this.petal(v3.mad(f.p,f.ax,.05));});
    // 余った水と、花の息が隣へ渡る：つぼみがふくらみ、足りれば続けて咲く
    const ex=Math.max(0,B.w-1);B.w=1;const NB=B.near.filter(q=>!q[0].full);const same=NB.filter(q=>q[1]===1);for(const[C,k]of NB){const zz=clamp(C.zc,Math.min(C.z0,B.z0)-0,Math.max(C.z0,B.z0));const ez=C.s===B.s?(C.b>B.b?C.z0-.15:C.z1+.15):clamp(B.zc,C.z1+.3,C.z0-.3);const g=LINK*k+(k===1?ex/Math.max(1,same.length):0);this.later(1.25,()=>{if(this.phase==='play'){this.wet(C,g,C.s*2.2,ez,true);for(const f of C.fl)if(!C.full){f.bt=-Math.hypot(f.p[0]-C.s*2.2,f.p[2]-ez)*.35;f.ba=.7;}this.snd.bell(3+C.b%4,.06,0,this.hzp([C.s*2,0,ez]));}});}
    // 蝶が呼ばれて、窓の外からひらりと入ってくる
    const N=n>=9?3:2;for(let i=0;i<N;i++)this.later(1.0+i*.7,()=>{const f=this.addFly([B.s*3.0,1.9+this.r()*.9,B.zc+(this.r()-.5)*1.6]);if(f){f.home=B;f.st='seek';}});
    this.actN=Math.min(9,5+Math.floor(n*.5));if(n===10&&this.phase==='play')this.later(2.6,()=>this.finale());}
  later(s,f){(this.q=this.q||[]).push({t:this.t+s,f});}
  finale(){if(this.phase!=='play')return;this.phase='finale';this.pt=0;this.stat.finaleAt=this.t;this.log.push(`山場@${this.t.toFixed(0)}`);this.fs=0;}
  // ---- 時の流れ ----
  step(dt){this.t+=dt;this.pt+=dt;this.idle+=dt;const E=this.E,R=this.rig;E.time=this.t;if(this.q){const l=this.q.filter(e=>e.t<=this.t);this.q=this.q.filter(e=>e.t>this.t);for(const e of l)e.f();}
    this.acts(dt);if(R.joy>.3&&['goDrip','goBed','catch'].includes(this.mode))R.gaze=this.cam.e;this.phases(dt);this.cam.lift=this.mode==='goDrip'||this.mode==='catch'||this.iv&&this.water<5?.38:0;R.update(dt);this.drops(dt);this.flowers(dt);this.flies(dt);this.petals(dt);this.apply(dt);this.sky(dt);}
  acts(dt){this.mt+=dt;const R=this.rig,m=this.mode;const wp=this.water>=1;if(R.goal||Math.abs(R.tr||0)>.6)this.still=0;else this.still+=dt;
    if(this.next){if(this.t-this.next.t>9)this.next=null;else if(m==='free'||m==='catch'&&this.got&&this.gl<.4||m==='react'&&this.mt>.7){this.obey(this.next);return;}}
    if(m==='free'){const p=wp?'carry':(R.goal?'walk':'idle');if(R.act!==p)R.set(p);this.look(dt);if(this.phase==='play'&&!R.goal&&this.still>.25){if(this.wish){const q=this.hintDrip();if(wp)this.toBed(this.wish);else if(q)this.toDrip(q);this.wish=wp?null:this.wish;return;}
        // 何もされずに水がたまったら、一度だけ自分で注いで見せる。その後は、ときどき振り向いて誘う
        if(this.idle>12&&this.water>=4&&!this.stat.pours){const B=this.hintBed();if(B){this.toBed(B);return;}}// 触っているのに進まない時は、姫のほうから次の一手を見せる
        const st=this.t-(this.prg||0);if(st>13&&this.idle<12&&this.still>.6){this.prg=this.t;const B=this.water>=4?this.hintBed():null,q=this.hintDrip();if(B)this.toBed(B);else if(q)this.toDrip(q);return;}if((this.idle>7||st>7)&&this.t-(this.ivt||0)>10){this.ivt=this.t;this.invite();return;}}if(this.still>.55&&this.water<CAP&&this.phase!=='finale'){let b=null,s=.80;for(const q of this.drips){if(q.i>=this.actN||q.rest>0)continue;const d=Math.hypot(q.p[0]-R.x,q.p[2]-R.z);if(d<s){s=d;b=q;}}if(b&&this.noAuto!==b.i+1)this.toDrip(b);}}
    else if(m==='goDrip'){R.gaze=this.dq.p;if(!R.goal&&this.mt>.3&&R.act!=='catch_')this.toCatch();}
    else if(m==='catch'){const q=this.dq;let g=[q.p[0],q.p[1]-.03,q.p[2]];for(const f of this.fall)if(f.q===q)g=f.p;R.gaze=this.gl>0?R.cup:g;this.gl=(this.gl||0)-dt;
      // 手を雫の真下へ寄せる
      const c=Math.cos(R.yaw),s=Math.sin(R.yaw),ex=q.p[0]-R.cup[0],ez=q.p[2]-R.cup[2];this.ax=clamp((this.mt<.1?0:this.ax)+(ex*c-ez*s)*dt*2.4,-.16,.16);this.az=clamp((this.mt<.1?0:this.az)+(ex*s+ez*c)*dt*2.4,-.14,.16);R.set('catch_',{Lx:.078+this.ax,Rx:-.078+this.ax,Lz:.345+this.az,Rz:.345+this.az,smile:this.gl>0?.95:.42,squint:this.gl>0?.3:0});if(R.goal)this.set('free');if(this.wish&&this.water>=3&&this.gl<.3){const B=this.wish;this.wish=null;this.noAuto=q.i+1;this.toBed(B);return;}if(this.water>=CAP){this.noAuto=q.i+1;this.snd.bloom(8,0);this.set('react','carry',{smile:1,open:.3,browUp:.6});this.rlen=1.5;R.gaze=R.cup;}
      if(q.rest>1.5&&this.mt>2.5){const n=this.hintDrip();this.noAuto=q.i+1;this.set('free');}}
    else if(m==='goBed'){R.gaze=this.pt3;}
    else if(m==='pour'){R.gaze=this.pt3;if(this.mt>.72){this.set('tilt','tilt');this.pw=this.water;this.dye=this.tb.full;this.pd=.75+.10*this.water;this.stat.pours++;this.prg=this.t;this.snd.pour(this.pd+.15,this.hzp(this.pt3));}}
    else if(m==='tilt'){R.gaze=this.pt3;const B=this.tb,u=clamp((this.mt-.28)/this.pd,0,1);const left=this.pw*(1-u);const out=this.water-left;if(out>0){this.water=left;const f=B.full;if(f){this.spare=(this.spare||0)+out;}else this.wet(B,out*DROP,this.pt3[0],this.pt3[2]);this.pn=(this.pn||0)+dt*58;while(this.pn>1){this.pn--;const h=R.cup,j=()=>(this.r()-.5);const T=.46;const to=[this.pt3[0]+j()*.36,.36,this.pt3[2]+j()*.42];this.fall.push({p:[h[0]+j()*.07,h[1]+.01,h[2]+j()*.07],v:[(to[0]-h[0])/T,(to[1]-h[1]+4.9*T*T)/T,(to[2]-h[2])/T],r:.011+.010*this.r(),s:1});}}
      if(u>=1&&this.mt>this.pd+.62){this.water=0;this.orbV=0;const f=B.full;if(this.spare){if(this.dye){// 咲いた花壇に注ぐと、花の色が染めかわる
          const HS=[0,.62,-.55,1.05,-.95];B.hi=((B.hi||0)+1)%5;B.hue=HS[B.hi];const h=B.hue;for(const f of B.fl){const d=Math.hypot(f.p[0]-this.pt3[0],f.p[2]-this.pt3[2])*.5;this.later(d,()=>{f.hue=h+(this.r()-.5)*.25;this.nod(f,.8);});}this.snd.bloom(5,0);}this.flow(B,this.spare*DROP);this.spare=0;}
        this.set('react',f?'delight':'touch');this.rlen=f?2.4:1.0;this.inv=1;this.glad=f;R.gaze=f?v3.add(this.pt3,[0,.35,0]):this.pt3;}}
    else if(m==='touch'){R.gaze=this.pt3;if(this.mt>.55&&!this.tn){this.tn=1;const B=this.tb;let k=0;for(const f of B.fl)if(Math.hypot(f.p[0]-this.pt3[0],f.p[2]-this.pt3[2])<.6&&k++<4)this.nod(f,.8);this.snd.bell(B.full?9:4,.09,0,this.hzp(this.pt3));if(!B.full&&this.phase==='play')this.wish=B;}if(this.mt>(this.tb.full?2.4:1.3)){this.tn=0;this.set('free');}}
    else if(m==='react'){if(this.glad&&this.mt>.9){this.glad=0;const e=this.cam.e;R.face=Math.atan2(e[0]-R.x,e[2]-R.z);R.gaze=e.slice();}
      if(this.iv){const e=this.cam.e,p=this.iv;if(!this.ivn){this.ivn=1;const a=Math.atan2(e[0]-R.x,e[2]-R.z),b=Math.atan2(p[0]-R.x,p[2]-R.z);R.face=b+clamp(wrapA(a-b),-1.15,1.15);R.gaze=e.slice();}else if(this.mt>1.25&&this.ivn===1){this.ivn=2;R.face=Math.atan2(p[0]-R.x,p[2]-R.z);R.gaze=p;}}
      if(R.act==='twirl')R.spin=this.mt<1.5?4.9*sstep(0,.3,this.mt)*sstep(1.6,1.15,this.mt):0;if(this.mt>this.rlen){R.spin=0;this.glad=0;this.iv=null;this.set('free');if(this.inv&&this.phase==='play'){this.inv=0;this.ivt=this.t;this.invite();return;}const h=this.water>=6?this.hintBed():null;if(h)this.lk={p:[h.s*2.1,.5,clamp(R.z,h.z1,h.z0)],t:2};}}
    // 水の玉
    this.orbV+=(this.water-this.orbV)*(1-Math.exp(-dt*(this.mode==='tilt'?20:7)));this.wob*=Math.exp(-dt*2.6);const rr=this.orbV>.02?.0245*Math.cbrt(this.orbV)*1.32:0;const L=this.life;L.wob=this.wob+Math.min(.5,R.sp*.35);L.fillK=clamp(this.orbV/CAP,0,1);const u=R.cup;L.orb=rr>.004?[u[0],u[1]-.012+rr*.86,u[2],rr]:null;}
  look(dt){const R=this.rig;this.lt=(this.lt||0)-dt;if(this.lk){this.lk.t-=dt;R.gaze=this.lk.p;if(this.lk.t<0)this.lk=null;return;}if(R.goal){R.gaze=null;return;}if(this.lt<0){this.lt=1.8+this.r()*2.6;const k=this.r();if(k<.32)R.gaze=this.cam.e.slice();else if(k<.62){let b=null,s=3;for(const f of this.fly){const d=vl(f.p,[R.x,1.4,R.z]);if(d<s){s=d;b=f;}}this.gf=b;R.gaze=b?b.p:null;}else if(k<.8&&this.water>=1)R.gaze=[R.cup[0],R.cup[1],R.cup[2]];else{const q=this.hintDrip();R.gaze=q?q.p:null;}}}
  phases(dt){const R=this.rig,C=this.cam;const free=this.mode==='free'||this.mode==='show';
    if(this.phase==='finale'){const t=this.pt,s=this.fs;const on=(a,n)=>t>a&&s===n;this.fin+=(1-this.fin)*(1-Math.exp(-dt*.55));
      if(on(0,0)){this.fs=1;this.snd.next=0;for(const f of this.fly){f.fl=null;f.st='roam';}if(free||this.mode==='react'||this.mode==='catch'){R.stop();this.set('show',this.water>=1?'carry':'delight',{smile:1});}}
      if(on(1.6,1)){this.fs=2;C.guide({yaw:-.10,pitch:-.20,dist:4.6,up:.95,fov:9,dur:9.8,k:.85});if(this.mode==='show'){R.go(0,clamp(R.z,-2.2,2.6),.25);this.set('show',this.water>=1?'carry':'wonder',{smile:.9,browUp:.8,open:.35});}}
      if(this.fs===2&&this.mode==='show')R.gaze=[R.x+.4+Math.sin(t*.4)*1.2,4.1,R.z-1.6];
      if(on(7.2,2)){this.fs=3;if(this.mode==='show'&&!R.goal){this.set('show',this.water>=1?'carry':'twirl');R.gaze=null;}}
      if(this.fs===3&&this.mode==='show')R.spin=4.2*sstep(7.2,7.8,t)*sstep(11.2,10.3,t);
      if(on(11.2,3)){this.fs=4;R.spin=0;C.guide({yaw:wrapA(C.yaw),pitch:.10,dist:3.4,dur:5,k:.8});if(this.mode==='show'){this.set('show',this.water>=1?'carry':'wave',{smile:1});R.face=Math.atan2(C.e[0]-R.x,C.e[2]-R.z);}}
      if(this.fs===4&&this.mode==='show')R.gaze=C.e;
      if(on(14.4,4)){this.fs=5;if(this.mode==='show'&&this.water<1)this.set('show','curtsy');}
      if(on(16.6,5)){this.fs=6;if(this.mode==='show')this.set('free');}
      if(t<17&&this.r()<dt*13){const f=this.arch[this.r()*this.arch.length|0];if(this.r()<.35)this.petal(f.p,this.r()*2|0,[(this.r()-.5)*.3,.1,(this.r()-.5)*.5]);else this.petal([(this.r()-.5)*2.6,3.4+this.r()*.8,R.z+(this.r()-.5)*5.5],undefined,[0,0,0]);}
      if(t>21){this.phase='after';this.pt=0;this.log.push(`余韻@${this.t.toFixed(0)}`);}}
    else if(this.phase==='after'){this.fin+=(.62-this.fin)*(1-Math.exp(-dt*.12));if(this.r()<dt*1.6)this.petal([(this.r()-.5)*2.6,3.2,R.z+(this.r()-.5)*5],undefined,[0,0,0]);const busy=['pour','tilt','goBed'].includes(this.mode);if(this.pt>42&&!busy){this.phase='turn';this.pt=0;this.ts=0;this.log.push(`通り雨@${this.t.toFixed(0)}`);}}
    else if(this.phase==='turn'){ // 通り雨：花びらが風にのって散り、別の色のつぼみに戻る
      const t=this.pt;this.fin*=Math.exp(-dt*.5);this.rain=sstep(0,1.8,t)*sstep(12.2,9,t);if(this.r()<dt*9*this.rain){this.ripple((this.r()-.5)*2.9,R.z+(this.r()-.5)*7,.5+.4*this.r());if(this.r()<.4)this.snd.drip(.03,this.r()-.5,1.1);}
      if(!this.ts){this.ts=1;this.cycle++;const zz=R.z;if(this.cam.idle>1)this.cam.guide({yaw:wrapA(this.cam.yaw),pitch:-.10,dist:4.2,up:.55,fov:5,dur:6.5,k:.8,home:1});this.fly.forEach((f,i)=>{f.fl=null;f.st='roam';if(i>5)this.later(2+this.r()*5,()=>{f.leave=true;});});if(this.mode==='free'){this.set('react',this.water>=1?'carry':'wonder',{smile:.7});this.rlen=3.2;R.gaze=[R.x,4,R.z+1];}
        const ord=this.beds.slice().sort((a,b)=>Math.abs(b.zc-zz)-Math.abs(a.zc-zz));ord.forEach((B,i)=>{const at=1.2+i*.62;this.later(at,()=>{const c=[0,1,2,3][this.r()*4|0];for(let k=0;k<7;k++){const f=B.fl[this.r()*B.fl.length|0];this.petal(v3.mad(f.p,f.ax,.06),undefined,[-B.s*(.5+this.r()*.6),.9+this.r()*.6,(this.r()-.5)*.8]);}this.snd.bell(9-i%5,.06,0,this.hzp([B.s*2,0,0]));B.full=false;for(const f of B.fl)f.dl=this.r()*.5;});/* 雨の間は葉も土もつややかなまま、花だけ閉じる。土は、日が戻ってから乾いていく */this.later(9.2+i*.16,()=>{B.w=0;B.wave={x:B.s*2.2,z:B.zc,r:0,old:B.vis,done:false,k:.8};});this.later(at+3.2,()=>{B.hue=[0,.62,-.55,1.05,-.95][(B.b*3+this.cycle*2)%5]*(this.cycle%4?1:0);for(const f of B.fl)f.hue=B.hue+(this.r()-.5)*.15;});});this.later(1.5,()=>{this.k=0;});}
      if(t>12.5){this.rain=0;this.ivt=this.t;this.later(.4,()=>{if(this.mode==='free')this.invite();this.snd.bloom(7,0);});this.phase='play';this.pt=0;this.actN=5;for(const q of this.drips){q.g=Math.max(q.g,.4+this.r()*.4);q.rest=0;q.used=0;}this.stat.t0=this.t;this.log.push(`また雫@${this.t.toFixed(0)}`);}}}
  drops(dt){const R=this.rig,n=this.k*10;for(const q of this.drips){q.wob+=dt;if(q.rest>0){q.rest-=dt;continue;}const act=q.i<this.actN||this.phase==='after'||this.phase==='finale'||this.dq===q&&(this.mode==='goDrip'||this.mode==='catch');if(!act){if(q.g<.30)q.g+=dt*.03;continue;}
      const under=this.mode==='catch'&&this.dq===q;let rate=(under?.62:.17)*(1+.07*n);if(under&&this.mt<.35)rate=0;q.g+=dt*rate*(q.g>.8&&!under?1.25:1);
      if(q.g>=1){q.g=0;q.wob=0;q.used+=under?1:.35;if(q.used>=9&&under){q.used=0;q.rest=9;}this.fall.push({p:[q.p[0],q.p[1]-.045,q.p[2]],v:[0,-.12,0],r:.034,q});}}
    const cup=R.cup;const keep=[];for(const f of this.fall){f.v[1]-=9.8*dt*(f.s?1:.62);const y0=f.p[1];f.p=v3.mad(f.p,f.v,dt);
      if(!f.s){const top=cup[1]+.02;const holding=(this.mode==='catch'||this.water>=1&&['free','goDrip','goBed'].includes(this.mode))&&this.water<CAP;if(holding&&y0>=top&&f.p[1]<=top+.02&&Math.hypot(f.p[0]-cup[0],f.p[2]-cup[2])<(this.mode==='catch'?.24:.17)){this.water=Math.min(CAP,this.water+1);this.stat.caught++;this.prg=this.t;this.wob=1;this.gl=.75;if(this.mode==='catch')this.got=true;this.snd.catch_(Math.min(12,this.water-1|0),this.hzp(cup));this.splash([cup[0],cup[1]+.05,cup[2]],4,.8);continue;}
        // 頭や肩に落ちたら、姫がくすっと笑う
        if(y0>1.66&&f.p[1]<=1.66&&Math.hypot(f.p[0]-this.PM.root[0],f.p[2]-this.PM.root[2])<.12){this.splash([f.p[0],1.68,f.p[2]],5,.8);this.snd.drip(.1,0);if(this.mode==='free'){this.rig.gaze=[f.p[0],2.2,f.p[2]+.2];this.set('react','carry',{smile:1,squint:.5,browUp:.6,Ly:1.1,Ry:1.1});this.rlen=.9;if(this.water<1)this.water+=0;}continue;}
        if(f.p[1]<=.012){this.stat.missed++;this.ripple(f.p[0],f.p[2],1);this.splash([f.p[0],.02,f.p[2]],5,1.0);this.snd.drip(.11*this.vol(f.p),this.hzp(f.p));continue;}}
      else if(f.p[1]<.33&&Math.abs(f.p[0])>1.5||f.p[1]<.01){if(this.r()<.16)this.splash([f.p[0],Math.max(f.p[1],.34),f.p[2]],1,.8);continue;}keep.push(f);}this.fall=keep;
    this.mist=this.mist.filter(m=>{m.t+=dt;m.v[1]-=9.8*dt*.8;m.p=v3.mad(m.p,m.v,dt);return m.t<.6&&m.p[1]>0;});const Rp=this.E.rip;for(let i=0;i<16;i++)if(Rp[i*4+2]>0)Rp[i*4+2]=Rp[i*4+2]>3.4?0:Rp[i*4+2]+dt;}
  flowers(dt){this.kS+=(this.k-this.kS)*(1-Math.exp(-dt*.7));const O=this.E.objD;for(const B of this.beds){const w=B.wave;const tgt=clamp(B.w,0,1);if(w&&!w.done){w.r+=dt*(.85*w.k);const far=Math.max(Math.hypot(1.7,B.z0-w.z),Math.hypot(1.7,w.z-B.z1))+.7;if(w.r>far){w.done=true;B.vis=tgt;}for(const o of[B.bed,B.soil])if(o){const i=o.i*20+12;O[i]=Math.pow(w.old,.85);O[i+1]=Math.pow(tgt,.85);O[i+2]=w.r;O[i+3]=clamp(1.2-w.r*.35,0,1)*(B.w>w.old?1:0);O[i+4]=w.x;O[i+5]=w.z;}}else{B.vis+=(tgt-B.vis)*(1-Math.exp(-dt*3));for(const o of[B.bed,B.soil])if(o){const i=o.i*20+12;const v=Math.pow(B.vis,.85);O[i]=v;O[i+1]=v;O[i+2]=99;O[i+3]=0;}}
      for(const f of B.fl){let t=B.full?1:f.type===T_.SMALL?sstep(.45,.8,B.vis):.26*B.vis;if(f.dl>0){f.dl-=dt;t=f.o;}const s=t>f.o?.72:.85;f.o+=clamp(t-f.o,-dt*s,dt*s);}}
    const p=.16+this.kS*.92;for(const f of this.arch){const t=f.th<p?1:clamp((p-f.th)*4+.6,0,.4);f.o+=clamp(t-f.o,-dt*.4,dt*.4);}
    // 水を持っているとき、待っている花壇のつぼみが、こくりと合図する
    this.bk=(this.bk||0)-dt;if(this.water>=3&&this.bk<0&&this.phase==='play'){this.bk=2.4;const B=this.hintBed();if(B){const z=clamp(this.rig.z,B.z1+.3,B.z0-.3);for(const f of B.fl)if(Math.abs(f.p[2]-z)<.8){f.bt=-Math.abs(f.p[2]-z)*.3-this.r()*.1;f.ba=.5;}}}}
  apply(dt){const E=this.E,O=E.objD,fl=this.flags||(this.flags=new Uint8Array(E.nObj));for(const o of E.obs){if(o.type>2&&o.type<9){o.bt+=dt;const i=o.i*20+12;O[i]=o.o;O[i+1]=o.bt>0&&o.bt<2?Math.exp(-o.bt*3.4)*Math.sin(o.bt*13)*o.ba:0;O[i+2]=o.hue||0;fl[o.i]=o.o<.55?1:0;}}for(const q of this.drips)if(q.v)O[q.v.i*20+13]=q.wob<2.4?Math.exp(-q.wob*1.9)*3.2:0;}
  sky(dt){const o=this.E.o,k=this.kS,f=this.fin,r=this.rain;const l=(a,b)=>a+(b-a)*(1-Math.exp(-dt*1.2));o.rain=r;o.sunK=l(o.sunK,.60+.32*k+.22*f-.46*r);o.clear=l(o.clear,clamp(.08+.52*k+.75*f-.9*r,0,1));o.shaft=l(o.shaft,.45+.55*k+1.35*f-.35*r);const m=[.965+.035*k+.03*f-.15*r,.985+.015*k+.01*f-.12*r,1.02-.02*k-.03*f-.07*r];for(let i=0;i<3;i++)o.mood[i]=l(o.mood[i],m[i]);o.warm=l(o.warm,.5*f);o.bow=l(o.bow,sstep(.25,.85,f)*(1-r));const w=this.water;this.E.blob.set([this.PM.root[0],this.PM.root[2],.42,.55,0,0,1,0,0,0,1,0]);}
  // ---- 蝶 ----
  spot(){const c=[];for(const B of this.beds)if(B.full)for(const f of B.fl)if(f.o>.9&&(f.type!==T_.SMALL||this.r()<.3)&&!f.occ)c.push(f);for(const f of this.arch)if(f.o>.9&&this.r()<.12&&f.p[1]>.6)c.push(f);return c.length?c[this.r()*c.length|0]:null;}
  seat(f){const h=f.type===T_.SPIRE?f.r*.78:f.type===T_.LILY?f.r*.75:f.type===T_.WIST?f.r*.4:f.r*.95;const o=f.type===T_.SPIRE?.05:0;return[f.p[0]+f.ax[0]*h-Math.sign(f.p[0])*o,f.p[1]+f.ax[1]*h+.012,f.p[2]+f.ax[2]*h];}
  flies(dt){const R=this.rig,t=this.t,F=this.phase==='finale'&&this.pt>1.2&&this.pt<16;for(let i=this.fly.length-1;i>=0;i--){const f=this.fly[i];f.t-=dt;let tg=null,sp=.95,arrive=.08;
      if(f.leave){tg=[f.p[0]+Math.sign(f.p[0]||1)*2,3.6,f.p[2]-1];sp=1.3;if(f.p[1]>3.1||Math.abs(f.p[0])>3.2){this.fly.splice(i,1);continue;}}
      else if(F&&!f.guide){const a=i*2.4+this.pt*.95,h=clamp((this.pt-1.5-i*.06)*.42,-.2,2.6),rr=.75+.5*Math.sin(i*1.7)+h*.18;tg=[clamp(Math.sin(a)*rr*(.9+.1*h)+R.x*.5,-2.4,2.4),1.0+h+.25*Math.sin(i*3+this.pt),R.z-.4+Math.cos(a)*rr*1.2];sp=1.7;f.st='roam';f.fl=null;}
      else if(f.guide){// 案内の蝶：次に行くとよい所のそばを、やさしく回る
        let g=null;if(this.water>=4||(this.water>=1&&this.idle>9)){const B=this.hintBed();if(B)g=[B.s*1.75,.98,clamp(R.z,B.z1+.4,B.z0-.4)];}else{const q=this.hintDrip();if(q){const dx=q.p[0]-R.x,dz=q.p[2]-R.z,l=Math.hypot(dx,dz),k=l<1?.2/(l||1):0;g=[q.p[0]+dx*k,q.p[1]+.03,q.p[2]+dz*k];}}if(!g||this.phase!=='play')g=[R.x,1.75,R.z];
        // しばらく触れられていないときは、姫のそばへ戻って誘う
        const call=this.idle>7&&(this.t%9)<3.2;if(call){const e=this.cam.e,a=Math.atan2(e[0]-R.x,e[2]-R.z)+.9;g=[R.x+Math.sin(a)*.62,1.62,R.z+Math.cos(a)*.62];}const a=t*1.7;tg=[g[0]+Math.cos(a)*.24,g[1]+Math.sin(a*1.3)*.09,g[2]+Math.sin(a)*.24];sp=1.25;}
      else if(f.join>0){f.join-=dt;const a=t*1.5+i;tg=[R.x+Math.cos(a)*.42,1.45+Math.sin(a*1.4)*.18,R.z+Math.sin(a)*.42];sp=1.4;}
      else if(f.st==='sit'){const s=this.seat(f.fl);f.p=v3.mix(f.p,s,1-Math.exp(-dt*9));f.v=[0,0,0];f.ph+=dt;if(f.t<0||f.fl.o<.8){f.fl.occ=null;f.fl=null;f.st='roam';f.t=2+this.r()*4;f.v=[(this.r()-.5)*.6,.7,(this.r()-.5)*.6];// 飛び立つ羽風で、近くの葉先の雫が早く育つ
          if(this.r()<.5){const q=this.drips[this.r()*this.actN|0];if(q)f.shake=q;}}f.pit*=.9;f.rol*=.9;f.fa=.95+.42*Math.sin(f.ph*1.6);continue;}
      else if(f.st==='seek'&&f.fl){tg=this.seat(f.fl);sp=.95;if(vl(f.p,tg)<.05){f.st='sit';f.t=4+this.r()*7;f.fl.occ=f;f.fl.bt=0;f.fl.ba=.35;continue;}}
      else if(f.shake){tg=[f.shake.p[0],f.shake.p[1]+.05,f.shake.p[2]];if(vl(f.p,tg)<.16){f.shake.wob=0;if(f.shake.rest<=0)f.shake.g=Math.max(f.shake.g,.88);f.shake=null;}}
      else{if(f.t<0){const s=this.spot();if(s){f.fl=s;f.st='seek';}f.t=3+this.r()*4;}const a=t*.55+f.n;tg=[clamp(R.x+Math.sin(a)*1.6+Math.sin(a*2.3)*.4,-2.5,2.5),1.45+Math.sin(a*1.7+f.n)*.5,clamp(R.z+Math.cos(a*.8)*2.2,-8,5)];sp=.8;}
      {const ce=this.cam.e,q=v3.sub(f.p,ce),ql=v3.len(q);if(ql<1.3)f.v=v3.mad(f.v,q,dt*7*(1.3-ql)/(ql||1));}const d=v3.sub(tg,f.p),l=v3.len(d)||1;const w=[Math.sin(t*2.1+f.n)*.45,Math.sin(t*5.3+f.n*2)*.55,Math.cos(t*1.9+f.n*1.3)*.45].map(q=>q*Math.min(1,l*1.6));const des=v3.add(v3.mul(d,sp*Math.min(1,l*2.2)/l),w);f.v=v3.mix(f.v,des,1-Math.exp(-dt*3.2));f.p=v3.mad(f.p,f.v,dt);f.p[1]=Math.max(f.p[1],.25);this.shun(f);f.p[0]=clamp(f.p[0],-3.3,3.3);
      const hs=Math.hypot(f.v[0],f.v[2]);if(hs>.05){const y=Math.atan2(f.v[0],f.v[2]),da=wrapA(y-f.yaw);f.yaw+=da*(1-Math.exp(-dt*5));f.rol+=(clamp(-da*.8,-.6,.6)-f.rol)*(1-Math.exp(-dt*5));}f.pit+=(-clamp(f.v[1]*.35,-.5,.5)-.28-f.pit)*(1-Math.exp(-dt*5));f.ph+=dt*(9.5+f.v[1]*2.5)*Math.PI*2*.9;const gl=Math.sin(t*1.3+f.n)>.82&&f.v[1]<.2?1:0;f.glide+=(gl-f.glide)*(1-Math.exp(-dt*6));f.fa=lerp(.28+.98*Math.sin(f.ph),.42,f.glide);}}
  // 姫の頭・体・ドレスには入らず、まわりをよけて飛ぶ
  shun(f){const R=this.rig,hi=R.id.head,H=v3.add(R.P[hi],m3.v(R.R[hi],[0,.07,.03])),P=this.PM.root,q=v3.sub(f.p,H),l=v3.len(q)||1e-3;if(l<.32){const n=v3.mul(q,1/l);f.p=v3.mad(f.p,n,.32-l);const k=v3.dot(f.v,n);if(k<.15)f.v=v3.mad(f.v,n,.15-k);}
    // 目線と顔のあいだにも入らない
    {const e=this.cam.e,h=v3.sub(H,e),L=v3.len(h),u=v3.mul(h,1/(L||1)),w=v3.sub(f.p,e),s=v3.dot(w,u);if(s>.2&&s<L){const o=v3.mad(w,u,-s),d=v3.len(o)||1e-3,r=.21*s/L+.03;if(d<r){f.p=v3.mad(f.p,o,(r-d)/d*.35);f.v=v3.mad(f.v,o,.25/d*.3);}}}
    const y=f.p[1],dx=f.p[0]-P[0],dz=f.p[2]-P[2],d=Math.hypot(dx,dz)||1e-3,r=y<1.02?lerp(.76,.38,clamp(y/1.02,0,1)):y<1.35?.38:y<1.56?lerp(.38,.2,(y-1.35)/.21):0;if(d<r){const k=(r-d)/d;f.p[0]+=dx*k;f.p[2]+=dz*k;const u=(f.v[0]*dx+f.v[2]*dz)/d;if(u<.12){f.v[0]+=dx/d*(.12-u);f.v[2]+=dz/d*(.12-u);}}}
  petals(dt){const t=this.t;this.pet=this.pet.filter(p=>{p.t+=dt;if(p.gr){p.gr+=dt;return p.gr<5;}const k=1-Math.exp(-dt*2.2);const w=[Math.sin(t*1.4+p.n)*.28,-.42+.16*Math.sin(t*3+p.n*2),Math.cos(t*1.1+p.n*1.7)*.28];p.v=v3.mix(p.v,w,k);p.p=v3.mad(p.p,p.v,dt);p.q+=p.w*dt;const g=Math.abs(p.p[0])>1.55?.40:.006;if(p.p[1]<g){p.p[1]=g;p.gr=.01;}return p.t<16;});}
  // ---- 描くものを並べる ----
  emit(){const L=this.life,t=this.t;L.clear();const WH=[1,1,1];
    for(const q of this.drips){if(q.g<=.03||q.rest>0)continue;const g=q.g,s=.007+.027*Math.pow(g,.75);const w=q.wob<2?Math.exp(-q.wob*2)*Math.sin(q.wob*16)*.010:0;const sg=Math.sin(t*2.1+q.i)*.0015;L.add(0,[q.p[0]+w+sg,q.p[1]-.012-s*1.05,q.p[2]],[0,1,0,.12+.30*g],s,0,1,.35+.65*(g>.3?1:g/.3),WH);}
    for(const f of this.fall){const v=v3.len(f.v),n=v3.mul(f.v,1/(v||1));L.add(0,f.p,[-n[0],-n[1],-n[2],f.s?Math.min(1.8,v*.35):Math.min(.55,v*.10)],f.r,0,1,f.s?.2:.45,WH);}
    for(const m of this.mist)L.add(0,m.p,[0,1,0,.1],m.r,0,1,0,WH);
    for(const f of this.fly){const c=WING[f.c%WING.length];const sit=f.st==='sit';const q=sit&&f.fl?Q.mul(Q.ypr(f.yaw,-.25,0),Q.ax(0,0,1,0)):Q.ypr(f.yaw,f.pit,f.rol);L.add(1,f.p,q,f.s*(f.guide?1.12:1),f.fa||0,sstep(.45,.95,vl(f.p,this.cam.e)),sit?1.57:f.ph,c[0],sit?0:1,c[1]);}
    for(const p of this.pet){const c=PET[p.c%4];const a=p.gr?clamp((5-p.gr)/1.2,0,1):Math.min(1,p.t*5);const q=p.gr?Q.ypr(p.q,0,.05):Q.mul(Q.ypr(p.q,Math.sin(t*2.2+p.n)*.8+.5,Math.cos(t*1.8+p.n)*.7),Q.ax(1,0,0,p.q*.7));L.add(2,p.p,q,p.s,.9,a,0,c[0],0,c[1]);}
    // 日差しの中の細かな塵
    const n=Math.round(10+14*this.kS),e=this.cam.t;for(let i=0;i<n;i++){const a=i*12.99,b=i*7.77;const x=e[0]+((Math.sin(a)*43.7+t*.013*(1+i%3))%1+1)%1*3.6-1.8,y=.35+((Math.sin(b)*31.3+t*.010+Math.sin(t*.3+i)*.02)%1+1)%1*2.6,z=e[2]+((Math.sin(a*b)*17.9+t*.009)%1+1)%1*4.4-2.2;L.add(3,[x,y,z],[0,1,0,0],.0075,0,.22+.30*Math.sin(t*.8+i*2)**2*this.E.o.sunK,0,[1,.92,.74]);}}
}
