// 密度場。f>0 が土、f<0 が空気。値はおよそ「表面までの距離（m）」で、±CLAMP に丸めてある。
// 描画の網・タップ判定・足もと・カメラ・転がる物の当たり判定は、全部この一つの場を読む。
import {vnoise} from './noise.js';
export const CLAMP=1.4;
const clampf=v=>v>CLAMP?CLAMP:v<-CLAMP?-CLAMP:v;
export class Field{
  constructor(n,size,ox,oy,oz){
    this.n=n;this.s=n+1;this.h=size/n;this.size=size;this.ox=ox;this.oy=oy;this.oz=oz;
    this.d=new Float32Array(this.s**3);
    this.hard=new Float32Array(this.s**3).fill(-9); // 掘れない石の形。掘ったあとの値はこれを下回らない
  }
  fill(fn){const{s,h,ox,oy,oz,d}=this;let i=0;for(let z=0;z<s;z++)for(let y=0;y<s;y++)for(let x=0;x<s;x++)d[i++]=clampf(fn(ox+x*h,oy+y*h,oz+z*h))}
  inside(x,y,z){const m=1e-4,S=this.size;return x>this.ox+m&&y>this.oy+m&&z>this.oz+m&&x<this.ox+S-m&&y<this.oy+S-m&&z<this.oz+S-m}
  sample(px,py,pz){
    const{s,h,n,d}=this;let x=(px-this.ox)/h,y=(py-this.oy)/h,z=(pz-this.oz)/h;
    x=x<0?0:x>n-1e-4?n-1e-4:x;y=y<0?0:y>n-1e-4?n-1e-4:y;z=z<0?0:z>n-1e-4?n-1e-4:z;
    const xi=x|0,yi=y|0,zi=z|0,u=x-xi,v=y-yi,w=z-zi,i=xi+s*(yi+s*zi),ss=s*s;
    const a=d[i]+(d[i+1]-d[i])*u,b=d[i+s]+(d[i+s+1]-d[i+s])*u,c=d[i+ss]+(d[i+ss+1]-d[i+ss])*u,e=d[i+ss+s]+(d[i+ss+s+1]-d[i+ss+s])*u;
    const p=a+(b-a)*v,q=c+(e-c)*v;return p+(q-p)*w}
  // 空気の側を向いた単位法線
  normal(x,y,z,out=[0,0,0],e=this.h*.6){
    let a=this.sample(x-e,y,z)-this.sample(x+e,y,z),b=this.sample(x,y-e,z)-this.sample(x,y+e,z),c=this.sample(x,y,z-e)-this.sample(x,y,z+e);
    const l=Math.hypot(a,b,c)||1;out[0]=a/l;out[1]=b/l;out[2]=c/l;return out}
  // 視線を進めて最初の表面を返す。距離に近い値を持つので、空いた所は大またで進める
  raycast(ox,oy,oz,dx,dy,dz,tmax=80,t0=0){
    let t=t0,pt=t0,pv=-1;const min=this.h*.35;
    // 箱の外から来る視線は、箱に入る所まで飛ばす
    let a=t0,b=tmax;for(const[o,dd,lo]of[[ox,dx,this.ox],[oy,dy,this.oy],[oz,dz,this.oz]]){
      const hi=lo+this.size;if(Math.abs(dd)<1e-9){if(o<lo||o>hi)return null;continue}
      let t1=(lo-o)/dd,t2=(hi-o)/dd;if(t1>t2){const q=t1;t1=t2;t2=q}a=Math.max(a,t1);b=Math.min(b,t2)}
    if(a>b)return null;t=pt=a+1e-3;
    for(let k=0;k<400&&t<b;k++){
      const v=this.sample(ox+dx*t,oy+dy*t,oz+dz*t);
      if(v>=0){if(k===0)return{t,x:ox+dx*t,y:oy+dy*t,z:oz+dz*t,start:true};
        let lo=pt,hi=t;for(let q=0;q<10;q++){const m=(lo+hi)/2;if(this.sample(ox+dx*m,oy+dy*m,oz+dz*m)>=0)hi=m;else lo=m}
        t=(lo+hi)/2;return{t,x:ox+dx*t,y:oy+dy*t,z:oz+dz*t}}
      pt=t;t+=Math.max(min,-v*.7)}
    return null}
  // 足もとの高さ：y から下へ
  ground(x,y,z,depth=20){const h=this.raycast(x,y,z,0,-1,0,depth);return h&&!h.start?h.y:null}
  region(cx,cy,cz,r){const{h,n}=this,f=v=>Math.max(0,Math.min(n,v));
    return[f(Math.floor((cx-r-this.ox)/h)),f(Math.floor((cy-r-this.oy)/h)),f(Math.floor((cz-r-this.oz)/h)),f(Math.ceil((cx+r-this.ox)/h)),f(Math.ceil((cy+r-this.oy)/h)),f(Math.ceil((cz+r-this.oz)/h))]}
  // 一口分の掘り。始める時に元の値を写しておき、半径を育てながら何度でも掛け直せる（掛け直しても深くなりすぎない）
  beginDig(cx,cy,cz,r,{k=.55,rough=.1,seed=0,sy=1}={}){
    const R=r*(1+rough)+k+this.h,b=this.region(cx,cy,cz,R),{s,h}=this;
    const nx=b[3]-b[0]+1,ny=b[4]-b[1]+1,nz=b[5]-b[2]+1,snap=new Float32Array(nx*ny*nz),dist=new Float32Array(nx*ny*nz);let q=0;
    for(let z=b[2];z<=b[5];z++)for(let y=b[1];y<=b[4];y++)for(let x=b[0];x<=b[3];x++,q++){
      const px=this.ox+x*h-cx,py=(this.oy+y*h-cy)/sy,pz=this.oz+z*h-cz;
      snap[q]=this.d[x+s*(y+s*z)];
      dist[q]=Math.sqrt(px*px+py*py+pz*pz)+(rough?vnoise(px*1.7+seed,py*1.7+cx,pz*1.7+cz)*rough*r:0)}
    return{b,snap,dist,r,k}}
  stepDig(op,frac){
    const{b,snap,dist,k}=op,r=op.r*frac,kk=k*Math.min(1,frac*1.5)+1e-3,{s,d,hard}=this;let q=0,removed=0;
    for(let z=b[2];z<=b[5];z++)for(let y=b[1];y<=b[4];y++){let i=b[0]+s*(y+s*z);for(let x=b[0];x<=b[3];x++,q++,i++){
      const o=dist[q]-r,a=snap[q];let v;const e=Math.abs(a-o);
      if(e>=kk)v=a<o?a:o;else{const t=(kk-e)/kk;v=(a<o?a:o)-t*t*kk*.25}
      if(v<-CLAMP)v=-CLAMP;const hv=hard[i];if(v<hv)v=hv;
      if(v<d[i]){if(d[i]>0&&v<=0)removed++;d[i]=v}}}
    op.removed=(op.removed||0)+removed;return b}
  dig(cx,cy,cz,r,o){const op=this.beginDig(cx,cy,cz,r,o);return this.stepDig(op,1)}
}
