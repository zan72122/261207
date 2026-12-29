// 遊び：姫が絹を拾って腕に重ね、柱や窓へ放り上げる。日がその色に染まって中庭へ広がり、八枚そろうと、色の光と白い鳩がめぐる
'use strict';
// 絹のはじめの置き場所（床・腰掛け・噴水の縁・窓台）
const LAY=[[[-.4,0,.9],.5],[[-2.55,0,1.7],-.7],[[4.24,.50,.28],.05],[[-1.6,0,-1.9],1.2],[[1.15,.52,.36],-.95],[[1.7,0,-1.7],-.35],[[-.05,.50,4.24],1.55],[[-3.0,0,-.7],.2]];
const DROP=[[-.4,.9],[-2.5,1.6],[2.6,-1.4],[-1.5,-1.8],[.2,2.6],[1.3,-2.4],[-1.7,3.2],[-3.0,-.6],[0,-.9],[-2.9,-2.7],[3.0,-3.0],[-1.2,.1]];
class Play{
  constructor(W,RG,SK,BD,WA,CM,S,LT,PM){Object.assign(this,{W,RG,SK,BD,WA,CM,S,LT,PMo:PM});this.arm=[];this.q=[];this.at=new Array(8).fill(-1);this.phase='play';this.job=null;this.idle=0;this.act=0;this.T=0;this.ft=0;this.time=0;this.sunK=1;this.hung=0;this.plays=0;this.log=[];SK.her=RG;SK.onLit=c=>this.lit(c);SK.onLand=c=>{S.cloth(.35,this.pan(SK.center(c.i)));};RG.onStep=(p,s)=>S.step(Math.min(1,s),this.pan(p));BD.onFly=b=>S.wings(this.pan(b.p),6,b===BD.lead?1:.55);
    LAY.forEach(([p,a],i)=>SK.lay(i,p,a));for(let k=0;k<75;k++)SK.update(1/60);RG.place(-.35,-.55,.10);RG.set('idle');this.greet=1.2;this.glow=null;this.roseC=[null,null,null,null,null];this.roseB=[0,0,0,0,0];this.fruC=[null,null,null];this.PMd={a:0,t:0,f:0,c:[1,1,1]};this.demo=0;}
  pan(p){const V=this.W.V;if(!V)return 0;const e=this.CM.e;const x=V[0]*(p[0]-e[0])+V[4]*(p[1]-e[1])+V[8]*(p[2]-e[2]);return clamp(x*.22,-.7,.7);}
  slotP(k,y=0,n=1.36){const s=this.W.slot[k];return[s.c[0]+s.n[0]*n,y,s.c[2]+s.n[2]*n];}
  note(k,v){this.log.push([+this.time.toFixed(2),k,v]);if(this.log.length>400)this.log.shift();}
  // ---- 触れた所を読む ----
  ray(x,y,w,h){const I=inv4(this.W.VP),q=(z)=>{const a=[x/w*2-1,1-y/h*2,z,1],o=[0,0,0,0];for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[r]+=I[c*4+r]*a[c];return[o[0]/o[3],o[1]/o[3],o[2]/o[3]];};const a=q(-1),b=q(1);return[a,v3.nrm(v3.sub(b,a))];}
  tap(x,y,w,h){this.idle=0;this.auto=0;const[o,d]=this.ray(x,y,w,h),near=(p,r)=>{const t=v3.dot(v3.sub(p,o),d);if(t<.05)return null;const e=v3.len(v3.sub(p,v3.mad(o,d,t)));return e<r+t*.030?{t,e}:null;};let best=null;const cand=(k,v,t,pr)=>{if(!best||t-pr<best.s)best={k,v,s:t-pr,t};};
    for(const c of this.SK.s)if(c.mode==='floor'||c.mode==='fall'&&c.z<.2){let m=null;const p=this.SK.center(c.i);const h=near(p,.50);if(h)cand('pick',c.i,h.t,1.2);}
    for(const b of this.BD.b){const h=near(v3.add(b.p,[0,.08,0]),.13);if(h)cand('bird',b.i,h.t,.4);}
    {const p=[this.RG.bx,.95,this.RG.bz];const t=v3.dot(v3.sub(p,o),d),q=v3.mad(o,d,t);if(t>0&&q[1]>.05&&q[1]<1.78&&Math.hypot(q[0]-p[0],q[2]-p[2])<(q[1]<.9?.42:.24))cand('her',0,t,.2);}
    for(let k=0;k<8;k++){const s=this.W.slot[k],ax=k<4?0:2,t=((k<4?-5:-5)-o[ax])/d[ax];if(!(t>0))continue;const q=v3.mad(o,d,t),u=(q[0]-s.c[0])*s.d[0]+(q[2]-s.c[2])*s.d[2];if(Math.abs(u)<1.25&&q[1]>.35&&q[1]<8.2)cand('slot',k,t,.3);}
    TUB.forEach((p,i)=>{const h=near([p[0],.66,p[1]],.36);if(h)cand('rose',i,h.t,.1);});TREES.forEach((p,i)=>{const h=near([p[0],1.68,p[1]],.50)||near([p[0],.32,p[1]],.26);if(h)cand('tree',i,h.t,.1);});this.stoneAt(o,d,near,cand);{const h=near([1.875,.8,1.25],.62);if(h)cand('water',0,h.t,-.2);}
    if(d[1]<-.01){const t=-o[1]/d[1],q=v3.mad(o,d,t);if(Math.abs(q[0])<5.2&&Math.abs(q[2])<5.2)cand('floor',q,t,0);}
    if(best&&best.k==='floor'||!best){// 何もない所：床の先へ
    }
    this.do_(best?best.k:'sky',best?best.v:null);return best;}
  do_(k,v){this.note('tap:'+k,Array.isArray(v)?v.map(x=>+x.toFixed(2)):v);
    if(this.phase==='fin'){this.finTap(k,v);return;}
    // 絹を抱えていて手がふさがっている時も、色の日だまりは触れれば応える：花びらが舞い、そこに模様が咲く
    if(this.arm.length&&k==='floor'){const s=this.beamAt(v[0],v[2]);if(s>=0){const p=[v[0],.06,v[2]],c=this.tint(s);this.LT.petals(p,[c],9,1.5,.7,{r:.2});this.W.pour(p,c,.85,.35);this.S.harp(NOTE[this.at[s]]+24,.045,0,this.pan(p),1.8);this.note('touch',s);}}
    // 手に光があれば、触れた所へ注ぐ。色の日だまりに触れれば、もう一色すくう
    if(!this.arm.length&&(k==='floor'||this.glow&&k!=='pick'&&k!=='sky')){const s=k==='floor'?this.beamAt(v[0],v[2]):-1,G=this.glow;let n=null;if(s>=0&&(!G||!G.k.includes(s)&&G.k.length<3)&&NAV.d(v[0],v[2])>-.35)n={k:'scoop',v,s};else if(G)n={k:'pour',to:k,v};
      if(n){const J=this.job;if(k==='floor')this.mark=[v[0],v[2],0];if(J&&(J.lock||J.k==='pick'||J.k==='slot'&&this.arm.length)){this.q=[n];return;}this.q=[];this.begin(n);return;}}
    if(k==='sky'&&this.glow&&!(this.job&&this.job.lock)){this.pose('give');this.free(26);return;}
    if(k==='bird'){const b=this.BD.b[v];if(b.mode==='sit'){const i=this.BD.spot(b,s=>Math.abs(Math.hypot(s[0]-b.p[0],s[2]-b.p[2])-2.8));if(i!==null)this.BD.to(b,i);this.look=v3.add(b.p,[0,.3,0]);this.lookT=2.2;}return;}
    if(k==='sky'){this.look=v3.add([this.RG.x,1.4,this.RG.z],v3.mul(v3.nrm(v3.sub(this.CM.t||[0,1,0],this.CM.e)),6));this.look[1]=Math.max(this.look[1],4.2);this.lookT=2.2;return;}
    const j=k==='floor'?{k:'walk',x:v[0],z:v[2]}:{k,v},J=this.job,main=o=>o&&(o.k==='pick'||o.k==='slot');
    if(k==='pick'){const c=this.SK.s[v];c.nod=1;this.S.cloth(.5,this.pan(this.SK.center(v)));}else if(k==='slot'&&this.at[v]>=0){this.SK.puff[v]=Math.max(this.SK.puff[v],.9);this.S.cloth(.7,this.pan(this.slotP(v)));if(!this.arm.length&&!this.q.some(o=>o.k==='pick')&&!(J&&J.k==='pick')){this.look=this.slotP(v,3.2,0);this.lookT=2.2;if(!J){this.RG.joy=1.2;}return;}}
    else if(k==='floor')this.mark=[v[0],v[2],0];
    if(main(j)){// 絹と開口は、触れた順に覚えておいて、一つずつ果たす
      if(J&&main(J)&&J.k===j.k&&J.v===j.v||this.q.some(o=>o.k===j.k&&o.v===j.v))return;if(J&&(J.lock||main(J))){if(this.q.length<4)this.q.push(j);return;}this.begin(j);return;}
    // 手を振る・香りをかぐ等は、大事な用の合間に。床に触れたら、すぐそちらへ
    if(J&&(J.lock||main(J)&&k!=='floor')){if(J.lock&&k==='floor')this.q=[j];else if(!this.q.length&&k!=='her')this.q.push(j);return;}
    if(k==='floor')this.q=[];this.begin(j);}
  begin(j){const R=this.RG;this.wait=-1;if(this.glow&&(j.k==='pick'||j.k==='slot'))this.free(14);if((j.k==='scoop'&&(this.at[j.s]<0||this.arm.length))||(j.k==='pour'&&!this.glow)){if(j.k==='pour'&&j.to!=='bird'&&!this.arm.length)j=j.to==='floor'?{k:'walk',x:j.v[0],z:j.v[2]}:{k:j.to,v:j.v};else if(j.k==='scoop')j={k:'walk',x:j.v[0],z:j.v[2]};else return;}if(j.k==='pick'||j.k==='slot')this.lag=0;this.job=j;j.t=0;j.st='go';const S=this.SK;this.greet=0;
    if(this.beginMagic(j))return;
    if(j.k==='pick'){const c=S.s[j.v];if(c.mode!=='floor'&&c.mode!=='fall'){this.job=null;return;}if(this.arm.length>=4){// 腕がいっぱい：先に一枚掛けてから
        const k=this.nearSlot();if(k>=0){this.q.unshift(j);this.begin({k:'slot',v:k});return;}}
      const p=S.center(j.v),g=c.go?[c.go[0],0,c.go[1]]:p;const d=[R.x-g[0],R.z-g[2]],l=Math.hypot(...d)||1,r=p[1]>.3?.50:.60;let q=NAV.free(g[0]+d[0]/l*r,g[2]+d[1]/l*r);if(p[1]>.3){const f=NAV.free(g[0],g[2]);q=f;}j.p=p;R.go(q[0],q[1],Math.atan2(g[0]-q[0],g[2]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
    else if(j.k==='slot'){const p=this.slotP(j.v),s=this.W.slot[j.v];if(!this.arm.length&&this.at[j.v]<0){j.k='gaze';}R.go(p[0],p[2],Math.atan2(-s.n[0],-s.n[2]),()=>{j.st='do';j.t=0;j.lock=j.k==='slot';});}
    else if(j.k==='walk')R.go(j.x,j.z,undefined,()=>{this.job===j&&(this.job=null);});
    else if(j.k==='her'){R.goal=null;R.face=this.CM.yaw;j.st='do';}
    else if(j.k==='rose'){const p=TUB[j.v],q=NAV.free(p[0],p[1]);R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;});}
    else if(j.k==='water'){const d=[R.x-1.875,R.z-1.25],l=Math.hypot(...d)||1,q=NAV.free(1.875+d[0]/l*1.62,1.25+d[1]/l*1.62);R.go(q[0],q[1],Math.atan2(1.875-q[0],1.25-q[1]),()=>{j.st='do';j.t=0;});}}
  end(){this.job=null;while(this.q.length){const n=this.q.shift();if(n.k==='pick'&&!['floor','fall'].includes(this.SK.s[n.v].mode))continue;if(n.k==='slot'&&!this.arm.length)continue;this.begin(n);if(this.job)return;}}
  nearSlot(){let b=-1,bd=1e9;for(let k=0;k<8;k++)if(this.at[k]<0){const p=this.slotP(k),d=Math.hypot(p[0]-this.RG.x,p[2]-this.RG.z);if(d<bd){bd=d;b=k;}}return b;}
  nearSilk(){let b=-1,bd=1e9;for(const c of this.SK.s)if(c.mode==='floor'){const p=this.SK.center(c.i),d=Math.hypot(p[0]-this.RG.x,p[2]-this.RG.z);if(d<bd){bd=d;b=c.i;}}return b;}
  pose(n,ov){const R=this.RG;const k=n+(ov?JSON.stringify(ov):'');if(this.pk===k)return;this.pk=k;R.set(n,ov);}
  // 開口の光を、いま掛かっている絹と強さから決め直す
  shine(k,g=1,now){const i=this.at[k];if(i<0){this.W.setSlot(k,[g,g,g],[0,0,0],this.W.skyT,now);return;}const L=silkLight(this.W,this.SK.s[i].c);this.W.setSlot(k,v3.mul(L.A,g),v3.mul(L.E,g),v3.mul(L.K,.5+.5*g),now);}
  lit(c){this.at[c.slot]=c.i;this.shine(c.slot);this.hung=this.at.filter(x=>x>=0).length;this.S.lit(c.i,this.hung,this.pan(this.slotP(c.slot)));this.note('lit',[c.slot,c.i]);this.litT=0;
    // 染まった床へ、鳩が一羽降りてくる
    const s=this.W.slot[c.slot],f=v3.mix(s.fa,s.fb,.45),q=NAV.free(f[0],f[2]);const L=this.BD.b.filter(b=>b.mode==='sit'&&b!==this.BD.lead);if(L.length&&Math.hypot(q[0]-this.RG.x,q[1]-this.RG.z)>1.1){const b=L[Math.random()*L.length|0];const id=this.BD.sp.push([q[0],0,q[1],Math.random()*6])-1;setTimeout(()=>{if(b.mode==='sit')this.BD.to(b,id);},1500);}}
  free_(c,go){const k=c.slot;if(k<0||this.at[k]!==c.i)return;this.at[k]=-1;this.SK.drop(c,go);this.shine(k);this.hung=this.at.filter(x=>x>=0).length;this.S.whoosh(this.pan(this.slotP(k)));this.note('loose',[k,c.i]);}
  place(){const used=this.SK.s.map(c=>c.go?c.go:c.mode==='floor'?[this.SK.center(c.i)[0],this.SK.center(c.i)[2]]:null).filter(Boolean);let b=DROP[0],bs=-1;for(const p of DROP){const m=Math.min(9,...used.map(u=>Math.hypot(u[0]-p[0],u[1]-p[1])),1.2*Math.hypot(this.RG.x-p[0],this.RG.z-p[1]))+Math.random()*.4;if(m>bs){bs=m;b=p;}}return b;}
  guide(o){if(this.CM.idle>2.2)this.CM.guide(o);}
  update(dt){this.time+=dt;if(this.dl&&this.dl.length){const q=this.dl.filter(a=>this.time>=a[0]);this.dl=this.dl.filter(a=>this.time<a[0]);for(const a of q)a[1]();}this.idle+=dt;const R=this.RG,S=this.SK,C=this.CM,W=this.W;const carry=this.arm.length>0;R.carry=carry?1:0;let gz=null;this.lookT=Math.max(0,(this.lookT||0)-dt);if(this.lookT>0&&this.look)gz=this.look;this.litT=(this.litT===undefined?99:this.litT)+dt;
    const j=this.job;if(j){j.t+=dt;if(this.phase!=='fin')this[j.st==='go'?'going':'doing'](j,dt);}
    if(!this.job||this.job.k!=='pick'&&this.job.k!=='slot')this.lag=(this.lag||0)+dt;   // 絹に関わらずに過ぎた時間
    if(!this.job&&this.phase!=='fin'){this.rest(dt);}else if(this.phase!=='fin')this.calm=0;
    if(this.phase==='fin')this.finale(dt);else if(this.phase==='after')this.after(dt);else if(this.hung===8&&!this.job&&this.litT>4.6)this.enter();
    if(this.gz)gz=this.gz;this.gz=null;R.gaze=gz;
    // 白いバラ：染まった光が届くと開く
    TUB.forEach((p,i)=>{let v=.12;for(let k=0;k<8;k++)if(this.at[k]>=0){const s=W.slot[k],d=v3.sub(s.fb,s.fa),t=clamp(v3.dot(v3.sub([p[0],0,p[1]],s.fa),d)/v3.dot(d,d),0,1),D=v3.len(v3.sub([p[0],0,p[1]],v3.mad(s.fa,d,t)));v+=.55*Math.exp(-D*D/2.6)*sstep(1,6,s.t);}v+=this.hung*.035;if(this.roseC[i]&&this.roseC[i].t<90)v=1;if(this.phase==='fin'&&this.ft>9)v=1.2;v=Math.min(1,v);W.bud[i]+=(v-W.bud[i])*(1-Math.exp(-dt*(v>W.bud[i]?(this.roseC[i]?1.1:.55):.10)));});
    // 露出：絹が増えて暗くなる分だけ、瞳が慣れるようにそっと補う
    const e=EXP0*(1+.16*this.hung/8);W.exp+=(e-W.exp)*(1-Math.exp(-dt*.5));this.magic(dt);W.sunK+=(this.sunK-W.sunK)*(1-Math.exp(-dt*1.1));if(Math.abs(W.sunK-this.sunK)<.002)W.sunK=this.sunK;
    if(this.mark){this.mark[2]+=dt;if(this.mark[2]>1)this.mark=null;}for(const c of S.s)if(c.nod>0){c.nod=Math.max(0,c.nod-dt*1.1);c.hint=c.mode==='floor'?Math.sin(Math.PI*c.nod)*.9:0;}
    for(const c of S.s){const g=c.gt===undefined?1:c.gt;c.g=(c.g===undefined?1:c.g)+(g-(c.g===undefined?1:c.g))*(1-Math.exp(-dt*2.2));}
    this.S.update(dt,S.s.map(c=>c.mode==='hung'),this.phase==='fin'&&this.ft>3?1:0);}
  going(j){const R=this.RG;this.pose(this.base(1));if(j.k==='pour'&&j.p&&R.left<2.5)this.gz=j.p;if(j.k==='pour'&&j.to==='bird'){const b=this.BD.b[j.v];if(b.mode!=='sit'){b.tame=false;j.to='floor';j.v=[b.p[0],0,b.p[2]];j.p=[clamp(b.p[0],-4.2,4.2),0,clamp(b.p[2],-4.2,4.2)];}}if(j.k==='pick'){const c=this.SK.s[j.v],p=this.SK.center(j.v);this.gz=p;if(c.mode==='carry')this.end();}else if(j.k==='slot'||j.k==='gaze'){const p=this.slotP(j.v,3.2,0);if(R.left<3)this.gz=p;}
    if(!R.goal&&j.k!=='walk'&&j.t>.2&&j.st==='go'&&R.sp<.06&&j.t>14)this.end();if(j.t>30)this.end();}
  doing(j,dt){const R=this.RG,S=this.SK,t=j.t;const on=(a)=>t>=a&&t-dt<a;
    if(j.k==='scoop'||j.k==='pour'||j.k==='tree'||j.k==='stone'){this.doMagic(j,dt);return;}
    if(j.k==='pick'){const c=S.s[j.v];const hi=j.p[1]>.3;if(c.mode==='fall'&&c.t<9&&!j.h){j.t=0;this.pose(this.arm.length?'hold':'idle');this.gz=S.center(j.v);return;}j.h=1;if(t<.95){this.pose(hi?'pick2':'pick');this.gz=S.center(j.v);}if(on(.72)){S.take(c,this.arm.length);this.arm.push(c.i);this.S.pick(c.i,this.pan(R.cup||[R.x,1,R.z]));this.note('pick',c.i);R.joy=1.5;}if(t>.98){this.pose('hold');this.gz=t<1.7?v3.add(R.cup||[R.x,1,R.z],[0,-.1,0]):null;}if(t>(this.q.length?1.30:1.75))this.end();}
    else if(j.k==='slot'){const s=W_s(this.W,j.v),old=this.at[j.v];
      if(!this.arm.length&&j.c===undefined){this.end();return;}
      if(t<.55){this.pose('ready');this.gz=this.slotP(j.v,6.0,0);}
      if(on(.55)){if(old>=0)this.free_(S.s[old],this.place());}
      if(t>=.55&&t<1.9)this.pose('toss');if(on(.68)){j.c=this.arm.pop();const c=S.s[j.c];S.fly(c,j.v);this.S.whoosh(this.pan(this.slotP(j.v)));this.note('toss',[j.v,j.c]);this.guide({yaw:YAW0+(j.v<4?.30:-.10),pitch:.02,dist:7.4,home:true,dur:6.2,k:.9,up:1.75,fov:4});}
      if(t<3.4)this.gz=this.slotP(j.v,t<1.9?6.2:5.0-1.2*(t-1.9),0);if(t>=1.9)this.pose(this.arm.length?'hold':'wonder');if(on(2.4)&&!this.arm.length)R.joy=2.4;if(on(3.0))R.face=wrapA(R.yaw+(j.v<4?-1:1)*1.9);if(t>3.0){const q=this.W.slot[j.v];this.gz=v3.add(v3.mix(q.fa,q.fb,.4),[0,.2,0]);if(!this.arm.length)this.pose('idle');}if(t>2.7&&(this.q.length||t>4.4))this.end();}
    else if(j.k==='gaze'){// 何も持たずに開口へ：光に手をかざす
      this.pose('light');this.gz=v3.add([R.x,1.5,R.z],[W_s(this.W,j.v).n[0]*-2,1.1,W_s(this.W,j.v).n[2]*-2]);if(t>2.8)this.end();}
    else if(j.k==='her'){this.gz=this.CM.e;const n=this.tapN=j.n||(j.n=1+((this.tapN||0)%3));if(this.arm.length){if(on(dt))R.joy=2;if(t>1.8)this.end();}else if(n===1){this.pose('wave');if(t>1.9)this.end();}else if(n===2){this.pose('curtsy');if(t>1.8)this.end();}else{this.pose('twirl');R.face=null;R.spin=t<2.3?2.9*Math.sin(Math.PI*clamp(t/2.3,0,1)):0;if(on(.1))this.S.cloth(1.2,0);if(t>2.5){R.spin=0;this.end();}}}
    else if(j.k==='rose'){const p=TUB[j.v];this.gz=[p[0],.72,p[1]];this.pose(this.arm.length?'hold':'smell');if(on(.6))this.S.harp(24,.04,0,0,1.4);if(t>2.6)this.end();}
    else if(j.k==='water'){this.gz=[1.875,.42,1.25];this.pose(this.arm.length?'hold':'touch');if(on(.7)){this.S.noise(0,.5,900,2200,1.2,.06,0,.6);this.S.harp(19,.04,.1,0,1.2);}if(t>2.4)this.end();}}
  later(d,f){(this.dl=this.dl||[]).push([this.time+d,f]);}
  // ---- 手持ちぶさたの時 ----
  rest(dt){const R=this.RG,C=this.CM;this.calm=(this.calm||0)+dt;const carry=this.arm.length>0;const it=Math.min(this.idle,this.calm);if(it<.2)this.wait=-1;this.pose(this.base());
    if(this.glow){// 光を手にしている：中をのぞき、注ぐ先を目で誘う。しばらく待っても触れられなければ、自分で注いで見せる
      const G=this.glow,cy=(it-1.2)%5.2,T=this.tgt=this.tgt||this.target();this.gz=it<1.2||cy>3.3?R.cup:cy>2.3?C.e:T[0]==='floor'?T[1]:T[0]==='her'?R.cup:T[0]==='rose'?[TUB[T[1]][0],.8,TUB[T[1]][1]]:T[0]==='tree'?[TREES[T[1]][0],1.7,TREES[T[1]][1]]:[1.875,1.5,1.25];
      if(it>(G.auto?1.3:8.5)||this.lag>12&&it>2.2){const n=T;this.tgt=null;if(this.phase==='play'&&G.auto&&this.demo===1){this.pose('give');this.free(28);R.joy=2.6;this.look=[R.x+Math.sin(R.yaw)*.8,2.1,R.z+Math.cos(R.yaw)*.8];this.lookT=2;}else this.begin({k:'pour',to:n[0],v:n[1],auto:1});}return;}
    this.tgt=null;if(this.phase==='after'&&it>6.5&&!carry&&!R.goal){if(this.autoScoop())return;}
    if(this.greet>0){this.greet-=dt*.25;if(this.time>1.0&&this.time<3.4){this.pose('wave');this.gz=C.e;}else if(this.time<1)this.gz=C.e;}
    // 色の日差しへ入ったら、自分の袖が染まるのに気づく
    const k=this.beam();if(k!==this.bk){this.bk=k;if(k>=0&&!this.seen?.[k]&&it>.4){(this.seen=this.seen||{})[k]=1;const p=[clamp(R.x+Math.sin(R.yaw)*.56,-4,4),0,clamp(R.z+Math.cos(R.yaw)*.56,-4,4)];if(!carry&&this.demo<2&&this.phase==='play'){this.demo++;this.begin({k:'scoop',v:p,s:k,auto:1});return;}this.dye=2.4;R.joy=2;}}if(this.dye>0){this.dye-=dt;if(!carry)this.pose('light');this.gz=this.dye>1.2&&R.hR?R.hR:null;return;}
    // 次の一手をそっと示す
    const c=this.phase==='after'?-1:carry?-1:this.nearSilk(),s=this.phase==='after'?-1:carry?this.nearSlot():-1;for(const q of this.SK.s)q.hint=0;const cy=(it-6)%10;
    if(it>6&&cy<3.6&&(c>=0||s>=0)){const p=c>=0?v3.add(this.SK.center(c),[0,.15,0]):this.slotP(s,3.4,0);this.gz=cy>2.6?C.e:p;const d=Math.atan2(p[0]-R.x,p[2]-R.z);if(cy<.3)R.face=c>=0?d+.35:d;if(c>=0){this.pose('invite');this.SK.s[c].hint=sstep(0,.6,cy)*sstep(3.4,2.4,cy);}else this.SK.wind=.9;}
    else if(it>1.2&&!this.gz){const b=this.BD.lead,d=v3.len(v3.sub(b.p,[R.x,1,R.z]));const u=(this.time*.11)%1;if(u<.34)this.gz=C.e;else if(u>.62&&u<.86&&d<5)this.gz=v3.add(b.p,[0,.1,0]);}
    if(it>3.2&&s>=0&&this.wait!==s){this.wait=s;const p=this.slotP(s,0,1.75),n=this.W.slot[s].n;if(Math.hypot(p[0]-R.x,p[2]-R.z)>.9)R.go(p[0],p[2],Math.atan2(-n[0],-n[2]),()=>{});}
    if(R.goal){this.pose(this.base(1));}
    if((it>(this.auto?3.6:12)||this.lag>10&&it>2.4||this.lag>14&&it>.6)&&this.phase!=='after'){// 見ているだけの人のために、姫が自分で続ける
      if(c>=0&&this.arm.length<1)this.begin({k:'pick',v:c});else if(s>=0)this.begin({k:'slot',v:s});if(this.job)this.auto=1;}
    if(carry&&it>40&&s<0){/* 掛ける所が無い */}}
  beam(){const p=[this.RG.bx,1.1,this.RG.bz],d=this.W.sunD,tx=(-5-p[0])/d[0],tz=(-5-p[2])/d[2],t=Math.min(tx,tz);if(!(t>0))return-1;const y=p[1]+d[1]*t;if(y>6.3||y<.6)return-1;const k=tx<tz?clamp(Math.floor((5-(p[2]+d[2]*t))/2.5),0,3):4+clamp(Math.floor((p[0]+d[0]*t+5)/2.5),0,3);const s=this.W.slot[k],u=tx<tz?(p[2]+d[2]*t)-s.c[2]:(p[0]+d[0]*t)-s.c[0];return this.at[k]>=0&&Math.abs(u)<.8?k:-1;}
  // ---- 山場 ----
  enter(){this.phase='fin';this.ft=0;this.job=null;this.q=[];this.plays++;this.note('finale',this.plays);if(this.glow)this.free(14);const R=this.RG,q=NAV.free(-1.55,.55);R.go(q[0],q[1],.75);this.fk=0;for(let k=0;k<8;k++){this.SK.s[this.at[k]].gt=.40;this.shine(k,.40);}this.sunK=.92;this.SK.wind=.25;}
  finale(dt){const t=this.ft+=dt,R=this.RG,S=this.SK,C=this.CM,B=this.BD,b=B.lead;const on=a=>t>=a&&t-dt<a;
    if(R.goal)this.pose('walk');
    // 目線：まず、よく染まる内側の壁と床を見せ、放った花びらとともに、ゆっくり窓の側へ回りこむ
    const st=t<9.4?0:t<20.8?1:2,turn=sstep(0,1,(t-9.4)/11.4);const cam=st===0?{yaw:-2.35+.10*_s(t*.35),pitch:.12,dist:6.4,fov:7,up:.55}:st===1?{yaw:-2.35+3.10*turn,pitch:.10+.03*_s(turn*3.14),dist:lerp(6.4,8.2,_s(turn*3.14)),up:.55,fov:4}:{yaw:.62,pitch:.03,dist:2.9};if(C.idle>3&&(!C.cine||C.cine.st!==st))C.guide({...cam,home:true,k:st===0?.35:st===1?1.5:.9,st});if(C.cine&&C.cine.st===0)C.cine.k=lerp(.32,.95,sstep(.3,5,t));if(C.cine&&st===1){C.cine.yaw=cam.yaw;C.cine.dist=cam.dist;C.cine.pitch=cam.pitch;}
    // 薄い雲が日をかすめ、晴れると、色が端から順に中庭を染め上げる
    for(let k=0;k<8;k++)if(on(3.2+k*.82)){const c=S.s[this.at[k]];c.gt=1;this.shine(k,1.04);S.puff[k]=.9;this.S.lit(c.i,8,this.pan(this.slotP(k)));}
    if(on(3.2)){this.sunK=1.10;S.wind=.6;}
    this.W.ga=.92*sstep(4,11.5,t);const PT=this.LT;PT.swirl=sstep(10.1,11.8,t)*(1-sstep(19.2,22.2,t));
    if(!R.goal&&t<8.4){this.pose('wonder');const k=clamp((t-3.2)/.82,0,7.9)|0;this.gz=v3.mix(this.slotP(k,4,0),this.slotP(Math.min(7,k+1),4,0),clamp((t-3.2)/.82-k,0,1));if(t>2.5)R.face=t<9.4?Math.atan2(this.gz[0]-R.x,this.gz[2]-R.z)*.55:.75;}
    if(on(7.2)&&!R.goal)R.face=-2.35+.95;
    // 姫が八色の光を両手にすくい、高く放る。光は花びらになって、鳩とともに中庭をめぐる
    if(t>=8.4&&t<11.2&&!R.goal){const L=[0,1,2,3,4,5,6,7].map(k=>this.tint(k)),q=[R.x+Math.sin(R.yaw)*.55,.02,R.z+Math.cos(R.yaw)*.55];this.pose(t<9.65?'scoop':t<10.0?'cup':'toss');this.gz=t<9.8?q:[R.x+Math.sin(R.yaw)*1.0,3.6,R.z+Math.cos(R.yaw)*1.0];
      if(on(8.7)){for(let i=0;i<3;i++)PT.flow(q,R.cup||q,[L[i],L[i+3],L[(i+6)%8]],{dur:1.15,R0:1.05+.2*i,R1:.04,h:.06});this.S.scoop(0);}if(on(9.4)){this.glow={k:[-1],c:[L[0],L[2],L[5]],g:.3,t:0};R.joy=2;}
      if(on(10.2)){this.glow=null;const p=R.cup||[R.x,1.8,R.z];PT.petals(p,L,120,3.3,2.0,{r:.12,delay:.5});this.S.pour(0);this.S.bloom(0);R.joy=3;const d=this.PMd;Object.assign(d,{c:this.tint(this.bk2()),t:0,a:.85,f:-.25});}}
    if(on(10.4)){// 白い鳩が中庭をひとめぐり
      const L=[];const n=11;for(let i=0;i<=n;i++){const a=2.6-i/n*2*Math.PI*1.06,r=3.35+.25*_s(i*1.7);L.push([-.35+Math.sin(a)*r,2.5+1.1*_s(i*.62-.4)+.35*_s(i*1.9),-.35+Math.cos(a)*r]);}L.push([.4,2.5,1.6]);b.glide=true;b.even=true;b.tame=true;this.loop=L;B.fly(b,[...L,()=>0].slice(0,-1),10.2,null);b.end=()=>{b.mode='fly';};R.joy=3;}
    if(on(11.6))B.b.slice(1).forEach((o,i)=>{if(o.mode!=='sit')return;const L=[];const s0=o.p.slice();for(let q=1;q<8;q++){const a=q/8*Math.PI*2+i*1.3,r=2.4+.35*i;L.push([-.3+Math.sin(a)*r,3.6+.45*i+.5*_s(q+i),-.3+Math.cos(a)*r]);}const id=B.spot(o,x=>Math.random()),e=B.sp[id];L.push([e[0],e[1]+.5,e[2]],[e[0],e[1],e[2]]);this.later(i*.26,()=>{B.fly(o,L,7.5+i*.5,()=>{o.at=id;});o.at=id;});});
    if(t>=11.2&&t<20.6){this.gz=v3.add(b.p,[0,.05,0]);if((this.trl=(this.trl||0)+dt)>.16){this.trl=0;const k=clamp(((t-10.4)/10.2*8)|0,0,7);PT.petals([b.p[0]-b.v[0]*.05,b.p[1]+.03,b.p[2]-b.v[2]*.05],[this.tint(k)],1,.05,.2);}this.pose(t<12.4?'delight':t<17.4?'twirl':'perch');const a=Math.atan2(b.p[0]-R.x,b.p[2]-R.z);if(t<18){const d=wrapA(a-R.yaw);R.face=null;R.spin+=(clamp(d*1.1,-1.5,1.5)-R.spin)*Math.min(1,dt*3);}else{R.spin=0;if(on(18)||!R.face)R.face=.62;}
      for(let k=0;k<8;k++){const p=this.slotP(k,b.p[1],.5);if(Math.hypot(p[0]-b.p[0],p[2]-b.p[2])<.9)S.puff[k]=Math.max(S.puff[k],.8);}}
    if(on(20.0)){const h=this.hand().p;B.fly(b,[v3.mix(b.p,h,.55).map((x,i)=>x+(i===1?.25:0)),v3.add(h,[.10,.16,.12]),h],1.25,()=>{b.mode='hand';b.t=0;b.nt=1;this.S.coo(0);});}
    if(b.mode==='fly'&&t>20&&b.path){b.path[b.path.length-1]=this.hand().p;}
    if(t>=20.6){R.spin=0;this.pose('perch');this.gz=t<24.8?v3.add(b.p,[0,.10,0]):C.e;if(on(22.4)||on(25.2))R.joy=2.2;if(on(24.4))this.S.coo(0);}
    if(on(27.2)){const i=B.spot(b,(s,i)=>i===2||i===14?0:9);b.tame=false;B.to(b,i===null?0:i);this.phase='after';this.aT=0;this.nextLoose=16;this.sunK=1.0;this.pose('wave');this.CM.cine&&(this.CM.cine=null);this.CM.idle>3&&this.CM.guide({yaw:YAW0,pitch:.13,dist:5.6,home:true,dur:5,k:.6});this.idle=0;this.calm=0;this.note('after',1);}}
  // 山場でドレスに着る色：八色のうち、いちばん淡い紅から藤色に近い光
  bk2(){let b=0,v=-1;for(let k=0;k<8;k++)if(this.at[k]>=0){const c=this.tint(k),s=Math.min(c[0],c[2]*1.15)/(c[1]+.15)-.25*Math.abs(c[0]-c[2]);if(s>v){v=s;b=k;}}return b;}
  // 山場のあいだに触れた所からは、その場の色の花びらが舞い上がる
  finTap(k,v){let p=k==='floor'?[v[0],.1,v[2]]:k==='stone'?v:k==='slot'?this.slotP(v,2.4,.35):k==='bird'?this.BD.b[v].p:k==='rose'?[TUB[v][0],.9,TUB[v][1]]:k==='tree'?[TREES[v][0],1.7,TREES[v][1]]:k==='water'?[1.875,1.9,1.25]:k==='her'?[this.RG.x,1.2,this.RG.z]:null;if(!p)return;if(k==='floor')this.mark=[v[0],v[2],0];if(k==='slot')this.SK.puff[v]=1.1;if(k==='bird')this.S.coo(0);let b=0,bd=1e9;for(let i=0;i<8;i++){const s=this.W.slot[i],c=v3.mix(s.fa,s.fb,.5),d=k==='slot'?+(i!==v):Math.hypot(c[0]-p[0],c[2]-p[2]);if(this.at[i]>=0&&d<bd){bd=d;b=i;}}this.LT.petals(p,[this.tint(b)],7,1.5,.8,{r:.15});this.S.harp(NOTE[this.at[b]]+24,.045,0,this.pan(p),1.6);}
  hand(){const R=this.RG,h=R.P[R.arm.r.h],k=R.P[R.id.middle_01_r]||h,y=R.yaw;return{p:[lerp(h[0],k[0],.95),Math.max(h[1],k[1])+.028,lerp(h[2],k[2],.95)],yaw:y-1.15};}
  // ---- 余韻：風が一枚ずつ絹をほどく ----
  after(dt){this.aT+=dt;this.W.ga=.92*(1-sstep(10,20,this.aT));this.LT.swirl=0;if(this.aT>this.nextLoose){this.nextLoose=this.aT+5.5+Math.random()*3.5;const L=this.SK.s.filter(c=>c.mode==='hung');if(L.length){const c=L[Math.random()*L.length|0];this.SK.puff[c.slot]=1.5;const k=c.slot;this.later(.9,()=>{if(c.mode==='hung'&&c.slot===k){this.free_(c,this.place());this.look=v3.add(this.slotP(k,3,.6),[0,0,0]);this.lookT=2.5;}});}
      if(8-L.length>=6||!L.length||this.aT>90){this.phase='play';this.W.ga=0;this.sunK=1;this.seen={};this.note('again',1);}}}
}
const W_s=(W,k)=>W.slot[k],TUB=[[4.35,-1.25],[4.35,3.75],[-1.25,4.35],[2.85,4.35],[-4.42,-4.42]],EXP0=.455,YAW0=.10;
