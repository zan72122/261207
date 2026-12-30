// 検証の問い 3：なめらかな見た目の網と、簡略化した当たり判定（密度場を直接読む）を比べる。
//   node tools/slot.mjs --all node bench/collision.mjs   → bench/results/collision.json と標準出力の表
// 三角形の側は「比べる相手」としてここにだけ置く。ゲーム本体は三角形で当たりを取らない。
import fs from 'fs';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';
import {Field} from '../src/core/field.js';import {Mesher} from '../src/core/mc.js';import {rng} from '../src/core/noise.js';
import {SIZE,OX,OY,OZ,buildField,refreshHard} from '../src/game/layout.js';
import {Nav,Walker,moveSphere,bodyBalls,floorAt} from '../src/core/nav.js';import {Body,collideAll} from '../src/core/bodies.js';
const now=()=>performance.now(),T00=now(),NRAY=+(process.env.RAYS||5000),NWALK=+(process.env.WALKS||500),NG=+(process.env.N||64);
const r3=v=>v==null?null:+v.toFixed(3),mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,pct=(a,p)=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*p))]};
const stat=a=>({平均:r3(mean(a)),p95:r3(pct(a,.95)),最大:r3(a.length?Math.max(...a):0)});

/* ---- 三角形の側 ---- */
class Tris{ // 区画ごとの三角形と BVH（真ん中で 2 つに割る。葉は 6 枚まで）
  constructor(F){this.M=new Mesher(F,16);this.M.skin=()=>0;this.ch=[];const m=this.M.m;for(let i=0;i<m**3;i++)this.mesh(i);for(const c of this.ch)this.bvh(c)}
  mesh(id){const M=this.M,m=M.m,r=M.build(id%m,((id/m)|0)%m,(id/m/m)|0),n=r.ni/3,t=new Float32Array(n*9),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
    for(let i=0;i<r.ni;i++)for(let a=0;a<3;a++){const v=M.pos[M.idx[i]*3+a];t[i*3+a]=v;if(v<lo[a])lo[a]=v;if(v>hi[a])hi[a]=v}
    this.ch[id]={t,n,lo,hi,box:null}}
  bvh(c){const{t,n}=c;c.ord=new Uint32Array(n);c.box=new Float32Array(Math.max(1,n*2)*6);c.link=new Int32Array(Math.max(1,n*2)*2);c.nodes=0;if(!n)return;
    const cen=new Float32Array(n*3);for(let i=0;i<n;i++){c.ord[i]=i;for(let a=0;a<3;a++)cen[i*3+a]=(t[i*9+a]+t[i*9+3+a]+t[i*9+6+a])/3}
    const rec=(s,e)=>{const k=c.nodes++,b=c.box,o=c.ord;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,cl=[1e9,1e9,1e9],ch=[-1e9,-1e9,-1e9];
      for(let i=s;i<e;i++){const q=o[i]*9;for(let v=q;v<q+9;v+=3){const x=t[v],y=t[v+1],z=t[v+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}for(let a=0;a<3;a++){const w=cen[o[i]*3+a];if(w<cl[a])cl[a]=w;if(w>ch[a])ch[a]=w}}
      b[k*6]=x0;b[k*6+1]=y0;b[k*6+2]=z0;b[k*6+3]=x1;b[k*6+4]=y1;b[k*6+5]=z1;
      if(e-s<=6){c.link[k*2]=s;c.link[k*2+1]=-(e-s);return k}
      let a=0;if(ch[1]-cl[1]>ch[a]-cl[a])a=1;if(ch[2]-cl[2]>ch[a]-cl[a])a=2;const m=(cl[a]+ch[a])/2;let i=s,j=e-1;while(i<=j){if(cen[o[i]*3+a]<m)i++;else{const w=o[i];o[i]=o[j];o[j]=w;j--}}
      if(i===s||i===e)i=(s+e)>>1;const L=rec(s,i),R=rec(i,e);c.link[k*2]=L;c.link[k*2+1]=R;return k};rec(0,n)}
  dig(b){const s=new Set();this.M.dirty(b,s);const t0=now();for(const i of s)this.mesh(i);const t1=now();for(const i of s)this.bvh(this.ch[i]);return{mesh:t1-t0,bvh:now()-t1,chunks:s.size}}
}
const boxT=(b,o,ox,oy,oz,ix,iy,iz,tm)=>{let a=(b[o]-ox)*ix,c=(b[o+3]-ox)*ix;let t0=a<c?a:c,t1=a<c?c:a;a=(b[o+1]-oy)*iy;c=(b[o+4]-oy)*iy;t0=Math.max(t0,a<c?a:c);t1=Math.min(t1,a<c?c:a);a=(b[o+2]-oz)*iz;c=(b[o+5]-oz)*iz;t0=Math.max(t0,a<c?a:c);t1=Math.min(t1,a<c?c:a);return t1>=Math.max(0,t0)&&t0<tm?Math.max(0,t0):-1};
function triT(t,q,ox,oy,oz,dx,dy,dz){const ax=t[q],ay=t[q+1],az=t[q+2],ex=t[q+3]-ax,ey=t[q+4]-ay,ez=t[q+5]-az,fx=t[q+6]-ax,fy=t[q+7]-ay,fz=t[q+8]-az;
  const px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,det=ex*px+ey*py+ez*pz;if(det>-1e-12&&det<1e-12)return 1e9;const k=1/det,sx=ox-ax,sy=oy-ay,sz=oz-az,u=(sx*px+sy*py+sz*pz)*k;if(u<-1e-6||u>1+1e-6)return 1e9;
  const qx=sy*ez-sz*ey,qy=sz*ex-sx*ez,qz=sx*ey-sy*ex,v=(dx*qx+dy*qy+dz*qz)*k;if(v<-1e-6||u+v>1+1e-6)return 1e9;const w=(fx*qx+fy*qy+fz*qz)*k;return w>1e-5?w:1e9}
const cb=new Float64Array(6);const chunkT=(c,o,i,tm)=>{for(let a=0;a<3;a++){cb[a]=c.lo[a];cb[a+3]=c.hi[a]}return boxT(cb,0,...o,...i,tm)};
function brute(W,o,d,tmax=80){const i=d.map(v=>1/(v||1e-12));let best=tmax;for(const c of W.ch){if(!c.n||chunkT(c,o,i,best)<0)continue;for(let k=0,q=0;k<c.n;k++,q+=9){const t=triT(c.t,q,o[0],o[1],o[2],d[0],d[1],d[2]);if(t<best)best=t}}return best<tmax?best:-1}
const stk=new Int32Array(64);
function bvhRay(W,o,d,tmax=80){const ix=1/(d[0]||1e-12),iy=1/(d[1]||1e-12),iz=1/(d[2]||1e-12),I=[ix,iy,iz],[ox,oy,oz]=o;let best=tmax;const L=[];
  for(const c of W.ch){if(!c.n)continue;const t=chunkT(c,o,I,best);if(t>=0)L.push([t,c])}L.sort((a,b)=>a[0]-b[0]);
  for(const[t0,c]of L){if(t0>=best)break;let n=0;stk[n++]=0;while(n){const k=stk[--n],a=c.link[k*2],b=c.link[k*2+1];if(b<0){for(let i=a;i<a-b;i++){const t=triT(c.t,c.ord[i]*9,ox,oy,oz,d[0],d[1],d[2]);if(t<best)best=t}continue}
      const ta=boxT(c.box,a*6,ox,oy,oz,ix,iy,iz,best),tb=boxT(c.box,b*6,ox,oy,oz,ix,iy,iz,best);if(ta>=0&&tb>=0){if(ta<tb){stk[n++]=b;stk[n++]=a}else{stk[n++]=a;stk[n++]=b}}else if(ta>=0)stk[n++]=a;else if(tb>=0)stk[n++]=b}}
  return best<tmax?best:-1}
// 点から網までの一番近い距離（正確な三角形との距離）
function triD2(t,q,x,y,z){const ax=t[q],ay=t[q+1],az=t[q+2],bx=t[q+3]-ax,by=t[q+4]-ay,bz=t[q+5]-az,cx=t[q+6]-ax,cy=t[q+7]-ay,cz=t[q+8]-az,px=x-ax,py=y-ay,pz=z-az;
  const d1=bx*px+by*py+bz*pz,d2=cx*px+cy*py+cz*pz;const D=(u,v)=>{const X=px-bx*u-cx*v,Y=py-by*u-cy*v,Z=pz-bz*u-cz*v;return X*X+Y*Y+Z*Z};if(d1<=0&&d2<=0)return D(0,0);
  const bb=bx*bx+by*by+bz*bz,cc=cx*cx+cy*cy+cz*cz,bc=bx*cx+by*cy+bz*cz,d3=d1-bb,d4=d2-bc;if(d3>=0&&d4<=d3)return D(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return D(d1/(d1-d3),0);
  const d5=d1-bc,d6=d2-cc;if(d6>=0&&d5<=d6)return D(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return D(0,d2/(d2-d6));const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return D(1-w,w)}const k=1/(va+vb+vc);return D(vb*k,vc*k)}
function meshDist(W,x,y,z,lim=1.5){let best=lim*lim;const bd=(b,o)=>{const a=Math.max(b[o]-x,0,x-b[o+3]),c=Math.max(b[o+1]-y,0,y-b[o+4]),e=Math.max(b[o+2]-z,0,z-b[o+5]);return a*a+c*c+e*e};
  for(const c of W.ch){if(!c.n||bd(c.box,0)>=best)continue;let n=0;stk[n++]=0;while(n){const k=stk[--n];if(bd(c.box,k*6)>=best)continue;const a=c.link[k*2],b=c.link[k*2+1];if(b<0){for(let i=a;i<a-b;i++){const t=triD2(c.t,c.ord[i]*9,x,y,z);if(t<best)best=t}}else{const da=bd(c.box,a*6),db=bd(c.box,b*6);if(da<db){stk[n++]=b;stk[n++]=a}else{stk[n++]=a;stk[n++]=b}}}}
  return Math.sqrt(best)}

/* ---- 視線と掘り ---- */
// 半分は丘の外を回るカメラから、半分は空洞の中から。箱の横腹から土に入る視線（先に野原の草に当たる）は除く
function ray(F,R){for(;;){let o;if(R()<.5){const a=R()*6.283,e=.12+R()*1.0,l=13+R()*13;o=[Math.cos(a)*Math.cos(e)*l,2+Math.sin(e)*l,Math.sin(a)*Math.cos(e)*l]}else{for(;;){o=[OX+1+R()*(SIZE-2),OY+1+R()*17,OZ+1+R()*(SIZE-2)];const v=F.sample(...o);if(v<-.25&&(o[1]<3||R()<.25))break}}
  let d;if(F.inside(...o)){const z=R()*2-1,a=R()*6.283,s=Math.sqrt(1-z*z);d=[s*Math.cos(a),z,s*Math.sin(a)]}else{const p=[(R()-.5)*20,-1+R()*9,(R()-.5)*20];d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];const l=Math.hypot(...d);d=d.map(v=>v/l)}
  if(F.raycast(...o,...d)?.start)continue;return{o,d}}}
function digOnce(F,R,k){for(;;){const{o,d}=ray(F,R),h=F.raycast(...o,...d);if(!h||h.y<-10.5)continue;const n=F.normal(h.x,h.y,h.z);return F.beginDig(h.x-n[0]*.35,h.y-n[1]*.35,h.z-n[2]*.35,1.3,{seed:k})}}
const F=new Field(NG,SIZE,OX,OY,OZ);buildField(F,0);const RD=rng(612);let digs=0;
const W=new Tris(F),nav=new Nav(F);
const out={いつ:new Date().toISOString(),機械:{cpu:os.cpus()[0].model,node:process.version,注:'iPad ではなく、この機械の node で測った値'},格子:NG,視線の数:NRAY,道の組:NWALK,状態:[]};
// 見落としの直し方の案。(1) 最後の一歩は tmax ちょうどで読む (2) 薄い土：表面のすぐ近くで、値が増えてから減った（山をまたいだ）時だけ、山の頂上を読み直す
function raycast2(F,o,d,tmax=80){let t0=0;if(!F.inside(...o)){let a=0,b=tmax;for(const[p,q,lo]of[[o[0],d[0],F.ox],[o[1],d[1],F.oy],[o[2],d[2],F.oz]]){let x=(lo-p)/(q||1e-12),y=(lo+F.size-p)/(q||1e-12);if(x>y)[x,y]=[y,x];a=Math.max(a,x);b=Math.min(b,y)}if(a>b)return null;t0=a+1e-3;tmax=b}
  else{let b=tmax;for(const[p,q,lo]of[[o[0],d[0],F.ox],[o[1],d[1],F.oy],[o[2],d[2],F.oz]])b=Math.min(b,Math.max((lo-p)/(q||1e-12),(lo+F.size-p)/(q||1e-12)));tmax=b}
  const at=t=>F.sample(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t),fin=(lo,hi)=>{for(let q=0;q<10;q++){const m=(lo+hi)/2;if(at(m)>=0)hi=m;else lo=m}return{t:(lo+hi)/2}};
  const min=F.h*.35;let t=t0,v=at(t),pt=t,pv=v,ppt=t,ppv=v;if(v>=0)return{t,start:true};
  for(let k=0;k<400&&t<tmax;k++){ppt=pt;ppv=pv;pt=t;pv=v;t=Math.min(tmax,t+Math.max(min,-v*.7));v=at(t);if(v>=0)return fin(pt,t);
    if(k&&pv>ppv&&pv>v&&pv>-.12){let a=ppt,b=t;for(let q=0;q<7;q++){const m1=a+(b-a)*.382,m2=a+(b-a)*.618,v1=at(m1),v2=at(m2);if(v1>=0)return fin(ppt,m1);if(v2>=0)return fin(ppt,m2);if(v1>v2)b=m2;else a=m1}}}
  return null}

// 正解：同じ場を 4 mm ずつ刻んでたどる（遅いので計測の時だけ）。t と、土の中を通る長さを返す
function fine(F,o,d,tmax=80){const q=raycast2(F,o,d,tmax),end=q?q.t:tmax;let t=0;const at=t=>F.sample(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(!F.inside(...o)){let a=0;for(const[p,v,lo]of[[o[0],d[0],F.ox],[o[1],d[1],F.oy],[o[2],d[2],F.oz]]){const x=(lo-p)/(v||1e-12),y=(lo+F.size-p)/(v||1e-12);a=Math.max(a,Math.min(x,y))}t=a+1e-3}
  for(;t<end+.01;){if(t>1e-9&&!F.inside(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t))return{t:-1,thick:0};const v=at(t);if(v>=0){let e=t;while(e<t+3&&at(e)>=0)e+=.004;return{t,thick:e-t}}t+=v<-.25?-v*.5:.004}return{t:-1,thick:0}}

for(const want of[0,60,200]){
  const dig={網:[],BVH:[],升:[],区画:[],掘り:[]};
  if(want){refreshHard(F,want===60?2:4);while(digs<want){const op=digOnce(F,RD,digs);let t=now();const b=F.stepDig(op,1);dig.掘り.push(now()-t);const q=W.dig(b);dig.網.push(q.mesh);dig.BVH.push(q.bvh);dig.区画.push(q.chunks);t=now();nav.update(b);dig.升.push(now()-t);digs++}}
  const S={掘った回数:want,三角形:W.ch.reduce((a,c)=>a+c.n,0)};
  if(want)S.掘るたび_ms={土の値の書きかえ:stat(dig.掘り),網の部分再生成:stat(dig.網),三角形BVHの作り直し:stat(dig.BVH),歩く升の部分更新:stat(dig.升),区画数の平均:r3(mean(dig.区画)),密度場の視線判定の準備:0};
  {let t=now();for(const c of W.ch)W.bvh(c);t=now();for(let k=0;k<5;k++)for(const c of W.ch)W.bvh(c);S.BVH全体_ms=r3((now()-t)/5)}

  /* a. タップ */
  const R=rng(1000+want),rays=[];for(let i=0;i<NRAY;i++)rays.push(ray(F,R));
  const run=(f,reps)=>{f(rays[0]);for(let i=0;i<300;i++)f(rays[i%NRAY]);let res,ms=[];for(let k=0;k<reps;k++){res=new Array(NRAY);const t=now();for(let i=0;i<NRAY;i++)res[i]=f(rays[i]);ms.push((now()-t)/NRAY*1000)}return[res,r3(Math.min(...ms))]};
  const[ta,ua]=run(q=>brute(W,q.o,q.d),1),[tb,ub]=run(q=>bvhRay(W,q.o,q.d),4),[tc,uc]=run(q=>F.raycast(...q.o,...q.d)?.t??-1,4),[td,ud]=run(q=>raycast2(F,q.o,q.d)?.t??-1,4);
  const cmp=t=>{const df=[],miss=[],far=[];let onlyMesh=0,onlyF=0,both=0,none=0,thick=[],hits=0;for(let i=0;i<NRAY;i++){const a=ta[i],b=t[i];if(a>=0)hits++;if(a<0&&b<0){none++;continue}if(a>=0&&b<0||a>=0&&b-a>.1){if(b<0)onlyMesh++;else far.push(b-a);
        // 見落とした土の厚み：網に入ってから出るまでの長さ
        const{o,d}=rays[i],p=o.map((v,k)=>v+d[k]*(a+1e-4)),e=bvhRay(W,p,d);thick.push(e<0?99:e*1000);continue}
      if(a<0){onlyF++;continue}if(a-b>.1){far.push(b-a);continue}both++;df.push(Math.abs(a-b)*1000)}
    return{当たった視線:hits,一致:both,どちらも空:none,位置のずれ_mm:stat(df),網だけ当たり:onlyMesh,場だけ当たり:onlyF,別の面に当たり_10cm超:far.length,見落とした土の厚み_mm:thick.length?{件数:thick.length,中央:r3(pct(thick,.5)),最大:r3(Math.max(...thick))}:null}};
  // 網との違いを二つに分ける：視線の進め方の見落とし（場どうしの比べ）と、網そのものが場と違う分
  const tf=rays.map(q=>fine(F,q.o,q.d)),skip=t=>{const k=[];for(let i=0;i<NRAY;i++)if(tf[i].t>=0&&(t[i]<0||t[i]-tf[i].t>.05))k.push(tf[i].thick*1000);return{見落とし:k.length,割合:r3(k.length/NRAY*100)+'%',見落とした土を視線が通る長さ_mm:k.length?{中央:r3(pct(k,.5)),最大:r3(Math.max(...k))}:null}};
  let bad=0;for(let i=0;i<NRAY;i++)if(Math.abs(ta[i]-tb[i])>1e-6)bad++;
  S.タップ={一本_us:{網の総当たり:ua,三角形BVH:ub,密度場:uc,密度場_直し案:ud},総当たりとBVHの食い違い:bad,密度場:cmp(tc),密度場_直し案:cmp(td),刻み4mmの場:cmp(tf.map(q=>q.t)),進め方の見落とし:skip(tc),進め方の見落とし_直し案:skip(td)};

  /* b. 足もと */
  {const g=[];let mis=0,n=0,t=0;const pts=[];while(pts.length<NRAY){const x=OX+.4+R()*(SIZE-.8),z=OZ+.4+R()*(SIZE-.8),y=OY+1+R()*20;if(y<9.9&&F.sample(x,y,z)<-.05)pts.push([x,y,z])}
    const a=pts.map(p=>bvhRay(W,p,[0,-1,0]));t=now();const b=pts.map(p=>F.ground(...p));t=now()-t;
    for(let i=0;i<pts.length;i++){n++;if(a[i]<0&&b[i]==null)continue;if(a[i]<0||b[i]==null){mis++;continue}const d=Math.abs(pts[i][1]-a[i]-b[i])*1000;if(d>100)mis++;else g.push(d)}
    S.足もと={点:n,一本_us:r3(t/n*1000),高さのずれ_mm:stat(g),別の床:mis}}

  /* c. 歩く道 */
  {let ms=[];for(let k=0;k<4;k++){const t=now();new Nav(F);ms.push(now()-t)}const N=nav,full=new Nav(F);let same=0,tot=0;for(let c=0;c<N.cnt.length;c++){tot++;if(N.cnt[c]===full.cnt[c]&&N.fy.subarray(c*8,c*8+N.cnt[c]).every((v,i)=>v===full.fy[c*8+i]))same++}
    // 出発点から歩いて行ける所のうちから 2 点を選ぶ（閉じた空洞どうしは、道が無いのが正しい）
    const nodes=[];for(let c=0;c<N.cnt.length;c++)for(let q=0;q<N.cnt[c];q++)nodes.push(c*8+q);
    const pick=()=>N.node(nodes[(R()*nodes.length)|0]);
    const dt=1/60,pm=[],wm=[],balls=new Float64Array(6);let asked=0,noWay=0,arrive=0,arriveEnd=0,frames=0,deep=0,deepW=0,maxPen=0,walks=0,hops=0,sq=0,inHop=[0,0],sqWalk=0,pens=[],lost=[];
    const goOne=(a,b)=>{const w=new Walker(N,a);w.pos[1]=a[1];const t=now();const P=w.go(b);pm.push(now()-t);asked++;if(!P.reached)noWay++;hops+=P.hop.filter(Boolean).length;let n=0,any=false;const end=[...P.end];
      while(!w.done&&n<3000){const t=now();w.step(dt);wm.push(now()-t);n++;
        if(n%3===0&&F.inside(w.pos[0]*1.03,w.pos[1]+1,w.pos[2]*1.03)&&Math.max(Math.abs(w.pos[0]),Math.abs(w.pos[2]))<10.7){frames++;const p=w.pos;bodyBalls(p[0],p[1],p[2],w.n,N.r,N.H,balls);let pen=0;for(let k=0;k<6;k+=3){if(balls[k+1]>9.5)continue;const m=meshDist(W,balls[k],balls[k+1],balls[k+2],1);pen=Math.max(pen,F.sample(balls[k],balls[k+1],balls[k+2])>0?N.r+m:N.r-m)}pens.push(Math.max(0,pen)*1000);const air=w.jump||w.state==='fall';inHop[0]+=air?1:0;if(pen>.05){deep++;any=true;inHop[1]+=air?1:0}if(pen>maxPen)maxPen=pen}}
      walks++;if(any)deepW++;sq+=w.squeezed;if(w.squeezed)sqWalk++;const e=Math.hypot(w.pos[0]-end[0],w.pos[1]-end[1],w.pos[2]-end[2]);if(e<.3){arriveEnd++;if(P.reached)arrive++}else lost.push([a.map(r3),b.map(r3),w.pos.map(r3),end.map(r3)]);return P};
    while(asked<NWALK)goOne(pick(),pick());
    S.歩く={升の全体を作る_ms:r3(Math.min(...ms)),立てる升:nodes.length,部分更新と全体の一致:`${same}/${tot} 列`,道を求める_ms:stat(pm),組:asked,道があった:asked-noWay,道があって着いた:arrive,着いた割合:r3(arrive/Math.max(1,asked-noWay)),道が無く近くまで行けた:arriveEnd-arrive,近くまでの割合:noWay?r3((arriveEnd-arrive)/noWay):null,跳んだ回数:hops,歩く一コマ_us:r3(mean(wm)*1000),調べたコマ:frames,めりこみ_mm:stat(pens),めりこみ5cm以上のコマの割合:r3(deep/Math.max(1,frames)),めりこみ5cm以上のコマの割合_地面を歩く間:r3((deep-inHop[1])/Math.max(1,frames-inHop[0])),めりこみ5cm以上のコマの割合_跳ぶ間:r3(inHop[1]/Math.max(1,inHop[0])),めりこみ5cm以上があった道:deepW,つっかえてふわっと抜けた回数:sq,それがあった道:sqWalk,着けなかった例:lost.slice(0,6)}}

  /* d. 転がる物 */
  {const L=[];while(L.length<40){const inn=R()<.5&&want>0;let p;if(inn){for(;;){p=[(R()-.5)*18,OY+2+R()*14,(R()-.5)*18];if(F.sample(...p)<-.6&&p[1]<F.ground(p[0],9.9,p[2])-1)break}}else{const a=R()*6.283,q=R()*8;p=[Math.cos(a)*q,9.4,Math.sin(a)*q]}L.push(new Body(F,p,.28+R()*.14))}
    const ms=[];let k=0,t40=null;for(;k<3600;k++){const t=now();for(const b of L)b.step(1/60);collideAll(L);const u=now()-t;const aw=L.filter(b=>!b.sleeping).length;if(aw>=36)ms.push(u);if(!aw){t40=k/60;break}}
    const gap=[],o=[0,0,0];let inside=0;for(const b of L){const p=b.p;if(Math.max(Math.abs(p[0]),Math.abs(p[2]))>10.6)continue;inside++;gap.push((meshDist(W,...p)-b.r)*1000)}
    S.転がる物={個数:40,全部動いている時の一コマ_ms:stat(ms),全部止まるまで_s:t40,起きたまま:L.filter(b=>!b.sleeping).length,箱の中で止まった数:inside,浮き_mm:stat(gap.filter(v=>v>=0)),沈み_mm:stat(gap.filter(v=>v<0).map(v=>-v)),すきまの絶対値_mm:stat(gap.map(Math.abs)),土に落ちて抜けた数:L.filter(b=>b.p[1]<OY).length}}
  out.状態.push(S)}
out.かかった秒=r3((now()-T00)/1000);
if(!process.env.DRY)fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'results/collision.json'),JSON.stringify(out,null,1));
if(process.env.FULL)console.log(JSON.stringify(out,null,1));
const row=(n,f)=>console.log('| '+n+' | '+out.状態.map(f).join(' | ')+' |'),s3=q=>`${q.平均} / ${q.p95} / ${q.最大}`;
console.log(`| 項目（${out.機械.cpu}、node、${NG}³） | 0 回 | 60 回 | 200 回 |\n|---|---|---|---|`);
row('網の三角形',s=>s.三角形);
row('タップ 1 本：網の総当たり µs',s=>s.タップ.一本_us.網の総当たり);row('タップ 1 本：三角形 BVH µs',s=>s.タップ.一本_us.三角形BVH);row('タップ 1 本：密度場 µs',s=>s.タップ.一本_us.密度場);row('（直し案の密度場 µs）',s=>s.タップ.一本_us.密度場_直し案);
row('掘るたびの準備：網の部分再生成 ms 平均/95%/最大',s=>s.掘るたび_ms?s3(s.掘るたび_ms.網の部分再生成):'―');row('掘るたびの準備：BVH 作り直し ms',s=>s.掘るたび_ms?s3(s.掘るたび_ms.三角形BVHの作り直し):'―');row('掘るたびの準備：歩く升 ms',s=>s.掘るたび_ms?s3(s.掘るたび_ms.歩く升の部分更新):'―');row('掘るたびの準備：密度場の視線判定',()=>'0（要らない）');
row('タップの位置のずれ mm 平均/95%/最大',s=>s3(s.タップ.密度場.位置のずれ_mm));row('当たり外れの食い違い（網だけ／場だけ／別の面）',s=>{const q=s.タップ.密度場;return`${q.網だけ当たり} / ${q.場だけ当たり} / ${q.別の面に当たり_10cm超}`});row('　直し案では',s=>{const q=s.タップ.密度場_直し案;return`${q.網だけ当たり} / ${q.場だけ当たり} / ${q.別の面に当たり_10cm超}`});
row('視線の進め方だけの見落とし（今の raycast → 直し案）',s=>`${s.タップ.進め方の見落とし.見落とし} → ${s.タップ.進め方の見落とし_直し案.見落とし}`);
row('足もとの高さのずれ mm 平均/95%/最大（別の床）',s=>s3(s.足もと.高さのずれ_mm)+`（${s.足もと.別の床}）`);
row('升の全体を作る ms',s=>s.歩く.升の全体を作る_ms);row('道を求める ms 平均/95%/最大',s=>s3(s.歩く.道を求める_ms));row('道があった組 → 着いた',s=>`${s.歩く.道があった} → ${s.歩く.道があって着いた}（${(s.歩く.着いた割合*100).toFixed(1)}%）`);row('道が無い組 → 一番近くまで行けた',s=>`${s.歩く.組-s.歩く.道があった} → ${s.歩く.道が無く近くまで行けた}`);row('体が 5 cm 以上めりこんだコマ',s=>(s.歩く.めりこみ5cm以上のコマの割合*100).toFixed(1)+'%');row('歩く 1 コマ µs',s=>s.歩く.歩く一コマ_us);
row('転がる物 40 個の 1 コマ ms 平均/95%/最大',s=>s3(s.転がる物.全部動いている時の一コマ_ms));row('止まった後の網とのすきま mm 平均/95%/最大',s=>s3(s.転がる物.すきまの絶対値_mm));
console.log('かかった秒',out.かかった秒);
