// 色の光に触れる：日だまりですくい、注ぐ。バラ・果実・水・鳩・ドレス・石が、その色をもらう
'use strict';
const TREES=[[-4.15,4.15],[4.2,-4.1],[4.2,4.2]],ARC=[[5,-2.5],[5,0],[5,2.5],[-2.5,5],[0,5],[2.5,5]],PALE=lch(.90,.055,72);
const nrmC=c=>{const m=Math.max(...c);return c.map(x=>x/m);};
// 幾つかの光を合わせた色。平均では灰に寄るので、もとの光の平均の鮮やかさまで戻す
const mixC=L=>{const s=c=>1-Math.min(...c)/Math.max(...c),m=nrmC([0,1,2].map(i=>L.reduce((a,x)=>a+x[i],0)/L.length)),t=L.reduce((a,x)=>a+s(x),0)/L.length*.85,k=clamp(t/Math.max(s(m),.02),1,3);return m.map(x=>1-(1-x)*k).map(x=>Math.max(x,.05));};
Object.assign(Play.prototype,{
  // 床の一点に日を通している開口。染まっていなければ -1
  beamAt(x,z,y=.02){const d=this.W.sunD,tx=(-5-x)/d[0],tz=(-5-z)/d[2],t=Math.min(tx>0?tx:1e9,tz>0?tz:1e9);if(t>1e8)return-1;const h=y+d[1]*t;if(h>6.4||h<.3)return-1;const k=tx<tz?clamp(Math.floor((5-(z+d[2]*t))/2.5),0,3):4+clamp(Math.floor((x+d[0]*t+5)/2.5),0,3),s=this.W.slot[k],u=tx<tz?z+d[2]*t-s.c[2]:x+d[0]*t-s.c[0];return this.at[k]>=0&&Math.abs(u)<.90?k:-1;},
  tint(k){const w=[1,.90,.72];return nrmC(this.SK.s[this.at[k]].tc.map((x,i)=>x*w[i]));},
  // 触れた先が、柱廊の石かどうか
  stoneAt(o,d,near,cand){for(const c of ARC){const a=d[0]*d[0]+d[2]*d[2],t=((c[0]-o[0])*d[0]+(c[1]-o[2])*d[2])/a;if(!(t>.1))continue;const q=v3.mad(o,d,t);if(Math.hypot(q[0]-c[0],q[2]-c[1])<.24+t*.012&&q[1]>.05&&q[1]<3.2)cand('stone',q,t,.1);}
    for(const x of[0,2]){if(!(d[x]>.02))continue;const z=2-x,t=(4.77-o[x])/d[x];if(t<.05)continue;const q=v3.mad(o,d,t),u=((q[z]+5)%2.5+2.5)%2.5-1.25;if(q[1]<.02||q[1]>5.2||Math.abs(q[z])>5)continue;if(q[1]>3.15+Math.sqrt(Math.max(0,.92-u*u))||Math.abs(u)>1.02){cand('stone',q,t,0);continue;}const t2=(7.3-o[x])/d[x],r=v3.mad(o,d,t2);if(r[1]>.02&&r[1]<4.2&&Math.abs(r[z])<7.3)cand('stone',r,t2,0);}},
  // 手の届く立ち位置と向き
  stand(j,x,z,r,cb){const R=this.RG;let a=Math.atan2(R.x-x,R.z-z);const q=NAV.free(x+Math.sin(a)*r,z+Math.cos(a)*r);R.go(q[0],q[1],Math.atan2(x-q[0],z-q[1]),cb||(()=>{j.st='do';j.t=0;j.lock=true;}));},
  base(w){return this.arm.length?'hold':this.glow?'cup':w?'walk':'idle';},
  // ---- 用のはじまり ----
  beginMagic(j){const R=this.RG;
    if(j.k==='fling'){R.goal=null;R.face=wrapA(this.CM.yaw+.35);j.st='do';j.lock=true;return true;}
    if(j.k==='scoop'){this.stand(j,j.v[0],j.v[2],.56);j.c=this.tint(j.s);return true;}
    if(j.k==='pour'){const to=j.to,v=j.v;
      if(to==='rose'){const p=TUB[v],q=NAV.free(p[0],p[1]);j.p=[p[0],.80,p[1]];R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
      else if(to==='tree'){const p=TREES[v],q=NAV.free(p[0]*.72,p[1]*.72);j.p=[p[0],1.95,p[1]];R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
      else if(to==='water'){j.p=[1.875,1.80,1.25];this.stand(j,1.875,1.25,1.64);}
      else if(to==='her'){R.goal=null;R.face=this.CM.yaw;j.p=[R.x,.05,R.z];j.st='do';j.lock=true;}
      else if(to==='bird'){const b=this.BD.b[v];b.tame=true;j.p=v3.add(b.p,[0,.06,0]);this.stand(j,b.p[0],b.p[2],b.p[1]>.3?1.05:.92);}
      else if(to==='floor'){j.p=[v[0],.0,v[2]];this.stand(j,v[0],v[2],.95);}
      else if(to==='slot'){const s=this.W.slot[v],q=this.slotP(v);j.p=this.slotP(v,2.6,.25);R.go(q[0],q[2],Math.atan2(-s.n[0],-s.n[2]),()=>{j.st='do';j.t=0;j.lock=true;});}
      else{j.p=v.slice();const q=NAV.free(clamp(v[0],-4,3.9),clamp(v[2],-4,3.9));R.go(q[0],q[1],Math.atan2(v[0]-q[0],v[2]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
      return true;}
    if(j.k==='tree'){const p=TREES[j.v],q=NAV.free(p[0]*.80,p[1]*.80);R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;});return true;}
    if(j.k==='stone'){let c=ARC[0],b=1e9;for(const a of ARC){const e=Math.hypot(a[0]-j.v[0],a[1]-j.v[2]);if(e<b){b=e;c=a;}}const q=NAV.free(c[0]>4?3.98:c[0],c[1]>4?3.98:c[1]);j.c=c;R.go(q[0],q[1],Math.atan2(c[0]-q[0],c[1]-q[1]),()=>{j.st='do';j.t=0;});return true;}
    return false;},
  // ---- 用のさなか ----
  doMagic(j,dt){const R=this.RG,t=j.t,on=a=>t>=a&&t-dt<a,S=this.S,L=this.LT;
    if(j.k==='fling'){const f=[R.x+Math.sin(R.yaw)*.7,2.9,R.z+Math.cos(R.yaw)*.7];this.pose(t<.45?'cup':t<2.0?'toss':this.base());this.gz=t<.35?R.cup:t<2.4?f:this.CM.e;if(on(.70)){this.free(38,2.6,1.1);R.joy=3;}if(t>(this.q.length?1.7:3.0))this.end();}
    else if(j.k==='scoop'){const p=[j.v[0],.02,j.v[2]];if(t<1.15){this.pose('scoop');this.gz=p;}
      if(on(.30)){L.flow(p,R.cup||[R.x,.4,R.z],[j.c],{dur:1.05,R0:.62,R1:.03,h:.05});S.scoop(this.pan(p));}
      {const f=L.flows[L.flows.length-1];if(f&&t<1.4&&t>.3)f.B=R.cup;}
      if(on(1.0)){this.glow=this.glow||{k:[],c:[],g:0,t:0};if(!this.glow.k.includes(j.s)){this.glow.k.push(j.s);this.glow.c.push(j.c);}this.glow.g=Math.max(this.glow.g,.25);R.joy=2.2;this.note('scoop',j.s);if(j.auto)this.glow.auto=1;}
      if(t>=1.15){this.pose('cup');this.gz=t<2.1?v3.add(R.cup||[R.x,1.1,R.z],[0,.02,0]):this.CM.e;}if(t>(this.q.length?1.5:2.5))this.end();}
    else if(j.k==='pour'){const to=j.to,G=this.glow;if(!G&&!j.c0){this.end();return;}if(G){j.c0=G.c.map(c=>c.slice());}
      const c=j.c0,A=R.cup||[R.x,1.1,R.z],hi=to==='stone'||to==='slot'||to==='tree'&&0,t0=to==='her'?.75:.55;
      if(to==='her'){if(t<2.1){this.pose('shower');this.gz=t<1.0?[R.x+Math.sin(R.yaw)*.4,2.4,R.z+Math.cos(R.yaw)*.4]:null;}else{this.pose('twirl');R.face=null;R.spin=2.7*Math.sin(Math.PI*clamp((t-2.1)/2.6,0,1));this.gz=null;}}
      else{this.pose(t<t0-.1?'cup':t<2.0?hi?'give':'pour':this.base());this.gz=t<2.6?j.p:null;}
      if(on(t0)){if(to==='her'){L.flow(A,j.p,c,{dur:2.1,h:0,R0:.09,R1:.70,w:3.2,tw:.55});L.petals([A[0],A[1]+.05,A[2]],c,22,.75,.75,{r:.14,delay:.9});}else L.flow(A,j.p,c,{dur:1.25,h:to==='her'?.02:hi?.55:to==='tree'?.55:to==='water'?.34:.10,R0:to==='her'?.10:.035,R1:to==='her'?.60:to==='floor'?.22:to==='stone'?.30:.13});this.glow=null;S.pour(this.pan(j.p));R.joy=2.6;}
      {const f=L.flows[L.flows.length-1];if(f&&t>t0&&t<t0+.5&&f.A)f.A=A;}
      if(on(t0+.72))this.give(to,j.v,c,j.p);
      if(t>(to==='her'?4.8:this.q.length?2.1:3.1)){R.spin=0;this.end();}}
    else if(j.k==='tree'){const p=TREES[j.v];this.gz=[p[0],1.65,p[1]];this.pose(this.arm.length?'hold':'reach');if(on(.7)){S.noise(0,.5,2200,3600,.8,.05,this.pan([p[0],1,p[1]]),.4);S.harp(16,.04,.1,0,1.4);L.petals([p[0],1.75,p[1]],[lch(.93,.022,95),lch(.90,.030,85)],9,.35,.5,{r:.42,delay:.9});this.shake=[j.v,this.time];}if(t>2.7)this.end();}
    else if(j.k==='stone'){const c=j.c,q=[c[0]-(c[0]>4?.21:0),1.12,c[1]-(c[1]>4?.21:0)];this.gz=t<1.5?q:v3.add(q,[0,clamp((t-1.5)*.7,0,1.1),0]);this.pose(this.arm.length?'hold':'touch');if(on(.75)){this.W.pour(q,this.last||PALE,.95,.30);S.harp(12,.05,0,this.pan(q),2.2);S.harp(19,.035,.18,this.pan(q),2);S.harp(24,.025,.36,this.pan(q),1.8);this.note('stone',1);}if(t>3.0)this.end();}},
  // 光が届いた先で起こること
  give(to,v,c,p){const W=this.W,L=this.LT,S=this.S,mc=mixC(c);this.last=c[c.length-1];S.bloom(this.pan(p));this.note('pour:'+to,Array.isArray(v)?v.map(x=>+x.toFixed(1)):v);
    const spread=(q,R,g)=>c.forEach((x,i)=>{const a=i*2.1+.6,o=c.length>1?R*.42:0;W.pour([q[0]+Math.sin(a)*o,q[1],q[2]+Math.cos(a)*o],x,R*(c.length>1?.82:1),g);});
    if(to==='rose'){this.roseC[v]={c:c.length>1?mc:c[0],t:0};this.roseB[v]=1;spread([p[0],.02,p[2]],.95,.45);L.petals([p[0],1.0,p[2]],c,9,.7,.7,{r:.25});}
    else if(to==='tree'){this.fruC[v]={c:mc,t:0};L.petals([p[0],1.75,p[2]],c,18,.4,.6,{r:.45,delay:1.2});spread([p[0],.02,p[2]],.9,.35);}
    else if(to==='water'){this.WA.dyeIn(mc);L.petals([p[0],2.0,p[2]],c,10,.9,.8,{r:.15});}
    else if(to==='her'){const d=this.PMd;d.c=mc;d.t=0;d.a=1;d.f=-.25;spread([p[0],.02,p[2]],1.05,.5);L.petals([p[0],.5,p[2]],c,16,1.0,1.4,{r:.55});}
    else if(to==='bird'){const b=this.BD.b[v];b.dyT={c:mc,t:0};b.tame=false;L.petals(v3.add(b.p,[0,.15,0]),c,8,.9,.7);if(b.mode==='sit'){b.trail=c;this.lap(b);}}
    else if(to==='slot'){this.SK.puff[v]=1.3;const s=W.slot[v];L.petals(p,c,26,.7,.9,{r:.35,dir:v3.mul(s.n,.9)});this.later(.5,()=>{});if(this.at[v]>=0)S.lit(this.at[v],8,this.pan(p));}
    else if(to==='floor'){spread([p[0],.02,p[2]],1.45,.75);L.petals([p[0],.12,p[2]],c,10,1.1,1.0,{r:.2});}
    else{spread(p,1.45,1.0);L.petals(p,c,16,.5,.7,{r:.25,dir:v3.mul(v3.nrm(v3.sub([this.RG.x,p[1],this.RG.z],p)),.8)});}},
  // 色をもらった鳩が、中庭をひとまわり
  lap(b){const L=[],a0=Math.atan2(b.p[0],b.p[2]);for(let i=1;i<9;i++){const a=a0-i/8*Math.PI*1.9,r=2.9+.3*_s(i*1.7);L.push([-.2+Math.sin(a)*r,2.1+.7*_s(i*.7),-.2+Math.cos(a)*r]);}const id=this.BD.spot(b,s=>Math.abs(Math.hypot(s[0]-b.p[0],s[2]-b.p[2])-2)),e=this.BD.sp[id];L.push([e[0],e[1]+.5,e[2]],[e[0],e[1],e[2]]);this.BD.fly(b,L,8.2,()=>{b.at=id;b.trail=null;});b.at=id;this.look=b.p;this.lookB=b;this.lookT=6;},
  // 手の光を、花びらにして放つ
  free(n=22,up=1.5,sp=.9){const G=this.glow;if(!G)return;const p=this.RG.cup||[this.RG.x,1.1,this.RG.z];this.LT.petals(p,G.c,n,up,sp,{r:.08,delay:n>30?.35:0});this.S.bloom(this.pan(p));this.last=G.c[G.c.length-1];this.glow=null;this.note('free',n);},
  // 自分から：すくった光を、まだ白い物へ
  target(){const R=this.RG,L=[];const D=(x,z)=>Math.hypot(x-R.x,z-R.z);TUB.forEach((p,i)=>{if(!this.roseC[i]||this.roseC[i].t>60)L.push([D(...p),'rose',i]);});TREES.forEach((p,i)=>{if(!this.fruC[i]||this.fruC[i].t>60)L.push([D(...p)+.8,'tree',i]);});if(!this.WA.tg||!this.WA.tg[2]||this.WA.tg[2].t>30)L.push([D(1.875,1.25)+.5,'water',0]);if(this.PMd.a<.2)L.push([2.6,'her',0]);if(!L.length){const a=R.yaw;return['floor',[clamp(R.x+Math.sin(a)*1.1,-3.8,3.8),0,clamp(R.z+Math.cos(a)*1.1,-3.8,3.8)]];}L.sort((a,b)=>a[0]-b[0]);return L[0].slice(1);},
  spotOf(k){const s=this.W.slot[k];let b=null,bd=1e9;for(let u=.18;u<.86;u+=.08){const p=v3.mix(s.fa,s.fb,u);if(NAV.d(p[0],p[2])<.12||this.beamAt(p[0],p[2])!==k)continue;const d=Math.hypot(p[0]-this.RG.x,p[2]-this.RG.z);if(d<bd){bd=d;b=p;}}return b&&{p:b,d:bd};},
  autoScoop(){let b=null;for(let k=0;k<8;k++)if(this.at[k]>=0){const s=this.spotOf(k);if(s){const w=s.d+(this.lastK===k?4:0)+Math.random()*1.5;if(!b||w<b.w)b={w,k,p:s.p};}}if(!b)return false;this.lastK=b.k;this.begin({k:'scoop',v:[b.p[0],0,b.p[2]],s:b.k,auto:1});return true;},
  // ---- 毎コマ：手の中の光、染まった物の移り変わり ----
  magic(dt){const R=this.RG,W=this.W,L=this.LT,G=this.glow;if(G){G.t+=dt;G.g+=(1-G.g)*(1-Math.exp(-dt*3));const p=R.cup||[R.x,1.1,R.z],r=(.058+.008*G.c.length)*(.3+.7*G.g);L.cup={p:[p[0],p[1]+.010,p[2]],r:r*1.18,c:G.c,yaw:R.yaw};if((this.wisp=(this.wisp||0)-dt)<0&&G.g>.8){this.wisp=1.5;L.flow([p[0],p[1]+.02,p[2]],[p[0],p[1]+.20,p[2]],G.c,{dur:2.8,R0:.055,R1:.018,h:0,w:.5,tw:.6,n:4,fol:1});}for(const f of L.flows)if(f.fol){f.A=[p[0],p[1]+.02,p[2]];f.B=[p[0],p[1]+.20,p[2]];}const m=[0,1,2].map(i=>G.c.reduce((a,x)=>a+x[i],0)/G.c.length);W.hold=[p[0],p[1]+.05,p[2],r];W.holdC=v3.mul(m,.50*G.g*(1+.06*_s(this.time*2.3)));
        if(R.sp>.3&&(this.drip=(this.drip||0)+dt)>.42){this.drip=0;L.petals([p[0],p[1]-.02,p[2]],G.c,1,.1,.25);}}
      else{L.cup=null;W.holdC=W.holdC.map(x=>x*Math.exp(-dt*4));if(W.holdC[0]<.002)W.holdC=[0,0,0];}
    // バラと果実
    this.roseC.forEach((g,i)=>{const o=i*3,b=W.budC;let c=[1,1,1];if(g){g.t+=dt;if(g.t<80)c=g.c.map(x=>lerp(1,x*(.35+.65*x),.88));else if(g.t>110)this.roseC[i]=null;}const k=1-Math.exp(-dt*(g&&g.t<80?.85:.09));for(let a=0;a<3;a++)b[o+a]+=(c[a]-b[o+a])*k;});
    this.fruC.forEach((g,i)=>{const o=i*3,f=W.fruC;if(!g){if(f[o]>=0){f[o]=-1;}return;}g.t+=dt;const c=g.t<80?g.c:OR0;if(f[o]<0)for(let a=0;a<3;a++)f[o+a]=OR0[a];const k=1-Math.exp(-dt*(g.t<80?.8:.12));for(let a=0;a<3;a++)f[o+a]+=(c[a]-f[o+a])*k;if(g.t>115)this.fruC[i]=null;});
    // ドレス
    {const d=this.PMd,P=this.PMo;if(d.a>0){d.t+=dt;d.f+=(1.45-d.f)*(1-Math.exp(-dt*.62));if(d.t>75)d.a=Math.max(0,d.a-dt/28);for(let a=0;a<3;a++)P.dye[a]+=(d.c[a]-P.dye[a])*(P.dye[3]<.03?1:1-Math.exp(-dt*1.3));P.dye[3]+=(d.a-P.dye[3])*(1-Math.exp(-dt*2.4));P.dyF=Math.max(d.f,P.dye[3]>.5&&d.t<6?Math.min(P.dyF,1.45):d.f);}else P.dye[3]*=Math.exp(-dt);}
    // 鳩
    for(const b of this.BD.b){if(b.dyT){b.dyT.t+=dt;const g=b.dyT,a=g.t<55?1:0;b.dye=b.dye||[1,1,1,0];for(let i=0;i<3;i++)b.dye[i]+=(g.c[i]-b.dye[i])*(b.dye[3]<.03?1:1-Math.exp(-dt*2));b.dye[3]+=(a-b.dye[3])*(1-Math.exp(-dt*(a?1.6:.12)));if(!a&&b.dye[3]<.01){b.dyT=null;b.dye=null;}}
      if(b.trail&&b.mode==='fly'){b.tr=(b.tr||0)+dt;if(b.tr>.15){b.tr=0;L.petals([b.p[0]-b.v[0]*.05,b.p[1]+.02,b.p[2]-b.v[2]*.05],b.trail,1,.05,.2);}}}
    if(this.lookB){if(this.lookT>0)this.look=v3.add(this.lookB.p,[0,.1,0]);else this.lookB=null;}
    L.her=R;L.update(dt);this.WA.update(dt);}
});
const OR0=nrmC(lch(.72,.145,55));
