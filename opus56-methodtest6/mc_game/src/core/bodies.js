// 転がる物の当たり判定。体は球ひとつ、相手は密度場ひとつ。三角形の網は読まない。
// 箱の中は F、箱の外の野原は layout.js の ground(x,z)。境目は同じ式なのでつながる。
import {ground} from '../game/layout.js';
export const GRAV=9.8;
const inBox=(F,x,z)=>x>F.ox&&z>F.oz&&x<F.ox+F.size&&z<F.oz+F.size;
// 土なら正、空気なら負（箱の外の野原も同じ約束で返す）
export function density(F,x,y,z){if(inBox(F,x,z))return F.sample(x,y,z);const v=(ground(x,z)-y)*.78;return v>1.4?1.4:v<-1.4?-1.4:v}
// 空気の側を向いた単位法線を out に入れ、1 m あたりの値の変わり方（傾きの大きさ）を返す
export function gradient(F,x,y,z,out,e=F.h*.5){
  let a,b,c,k;
  if(inBox(F,x,z)){a=F.sample(x-e,y,z)-F.sample(x+e,y,z);b=F.sample(x,y-e,z)-F.sample(x,y+e,z);c=F.sample(x,y,z-e)-F.sample(x,y,z+e);k=.5/e}
  else{const q=.15,g=ground(x,z);a=(g-ground(x+q,z))/q;c=(g-ground(x,z+q))/q;b=1;k=.78}
  const l=Math.sqrt(a*a+b*b+c*c);if(l<1e-6){out[0]=0;out[1]=1;out[2]=0;return 0}
  out[0]=a/l;out[1]=b/l;out[2]=c/l;return l*k}
const N=[0,1,0],M=[0,1,0];
// 球（中心 x,y,z・半径 r）が土に入りこんだ深さ（m）。触れていなければ 0。押し戻す向きを out に入れる。
// 中心の法線で一番近い面の方へ当たりを付け、球の表面のその点で場を読み直して深さを決める。
export function contact(F,x,y,z,r,out){
  const v=density(F,x,y,z);if(v<-(r*1.3+.05))return 0;            // 傾きは最大でも 1.3 くらい。遠ければここで終わる
  let g=gradient(F,x,y,z,N);
  if(v>0){out[0]=N[0];out[1]=N[1];out[2]=N[2];return r+Math.min(1.5,v/Math.max(.4,g))}
  let best=0;
  const probe=(nx,ny,nz)=>{const cx=x-nx*r,cy=y-ny*r,cz=z-nz*r,w=density(F,cx,cy,cz);
    if(w<=-.12)return;const k=gradient(F,cx,cy,cz,M);const p=w/Math.max(.45,k);if(p>best){best=p;out[0]=M[0];out[1]=M[1];out[2]=M[2]}
    return true};
  const nx=N[0],ny=N[1],nz=N[2];
  if(probe(nx,ny,nz)){const a=M[0],b=M[1],c=M[2];if(a*nx+b*ny+c*nz<.995)probe(a,b,c)} // 面の向きで当たり所を直す
  // くぼみや溝では、斜めの 4 方向も見る
  let ux,uy,uz;if(Math.abs(ny)<.8){ux=-nz;uy=0;uz=nx}else{ux=0;uy=nz;uz=-ny}const l=1/Math.sqrt(ux*ux+uy*uy+uz*uz);ux*=l;uy*=l;uz*=l;
  const wx=ny*uz-nz*uy,wy=nz*ux-nx*uz,wz=nx*uy-ny*ux,c=.6,s=.8;
  probe(nx*c+ux*s,ny*c+uy*s,nz*c+uz*s);probe(nx*c-ux*s,ny*c-uy*s,nz*c-uz*s);
  probe(nx*c+wx*s,ny*c+wy*s,nz*c+wz*s);probe(nx*c-wx*s,ny*c-wy*s,nz*c-wz*s);
  return best}

const C=[0,1,0],F0=(F,k)=>(k?F.oz:F.ox)+F.size/2;
export class Body{
  // bounce=はね返り、fric=すべりにくさ、roll=転がりにくさ（やわらかい土なので少し大きい。0.14 で約 11 度より急なら転がり続ける）
  constructor(F,[x,y,z],r,{bounce=.35,fric=.8,roll=.14}={}){
    this.F=F;this.p=[x,y,z];this.v=[0,0,0];this.w=[0,0,0];this.q=[0,0,0,1];this.r=r;this.m=r*r*r;
    this.bounce=bounce;this.fric=fric;this.roll=roll;this.sleeping=false;this.touching=false;this.still=0;this.onHit=null;this.a=[x,y,z];this.ta=0}
  // 中心まで土に埋まっているか。埋まっている間は、土が支えているので動かない
  get buried(){return density(this.F,this.p[0],this.p[1],this.p[2])>0}
  wake(){this.sleeping=false;this.still=0;this.ta=0}
  push(x,y,z){this.v[0]+=x;this.v[1]+=y;this.v[2]+=z;this.wake()}
  step(dt){
    if(this.sleeping)return false;if(dt>.05)dt=.05;
    if(this.buried){this.v[0]=this.v[1]=this.v[2]=this.w[0]=this.w[1]=this.w[2]=0;this.sleeping=true;return false}
    const v=this.v,sp=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])+GRAV*dt;
    const n=Math.min(12,Math.max(1,Math.ceil(sp*dt/(Math.min(this.r,.3)*.45))));this.touching=false;let hit=0;
    for(let i=0;i<n;i++)hit=Math.max(hit,this.sub(dt/n));
    if(hit>1.2)this.onHit?.(hit);
    // 休む：支えがあって、ほとんど動いていない時間が続いたら
    if(this.touching){ // 草や土がからむ分。箱の外の野原では、遠いほど草が深くて早く止まる（遠くへ行って見失わない）
      const p=this.p,out=Math.max(Math.abs(p[0]-F0(this.F,0)),Math.abs(p[2]-F0(this.F,2)))-this.F.size/2,k=Math.exp(-dt*(.35+(out>0?.8+out*.5:0)));for(let i=0;i<3;i++){v[i]*=k;this.w[i]*=k}}
    const s2=v[0]*v[0]+v[1]*v[1]+v[2]*v[2];this.still=this.touching&&s2<.0036?this.still+dt:0;this.ta+=dt;
    if(this.ta>1){const a=this.a,p=this.p;const d=Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);if(this.touching&&d<.012)this.still=1;a[0]=p[0];a[1]=p[1];a[2]=p[2];this.ta=0}
    if(this.still>.3){this.sleeping=true;v[0]=v[1]=v[2]=this.w[0]=this.w[1]=this.w[2]=0}
    return true}
  sub(dt){
    const{F,p,v,w,q,r}=this;let hit=0;v[1]-=GRAV*dt;
    if(v[1]<-14)v[1]=-14;
    p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;
    for(let k=0;k<3;k++){
      const pen=contact(F,p[0],p[1],p[2],r,C);if(pen<=0)break;
      const nx=C[0],ny=C[1],nz=C[2],mv=Math.min(pen,.12);p[0]+=nx*mv;p[1]+=ny*mv;p[2]+=nz*mv;
      const vn=v[0]*nx+v[1]*ny+v[2]*nz;if(ny>.2)this.touching=true;if(vn>=0)continue;
      hit=Math.max(hit,-vn);const e=-vn>.7?this.bounce:0,jn=-(1+e)*vn;v[0]+=nx*jn;v[1]+=ny*jn;v[2]+=nz*jn;
      // すべり：当たっている点の速さを 0 にする向きの力。すべりにくさ×押す力が上限
      let sx=v[0]-r*(w[1]*nz-w[2]*ny),sy=v[1]-r*(w[2]*nx-w[0]*nz),sz=v[2]-r*(w[0]*ny-w[1]*nx);const sn=sx*nx+sy*ny+sz*nz;sx-=sn*nx;sy-=sn*ny;sz-=sn*nz;
      const sl=Math.sqrt(sx*sx+sy*sy+sz*sz);
      if(sl>1e-5){const j=-Math.min(sl*2/7,this.fric*jn)/sl,jx=sx*j,jy=sy*j,jz=sz*j,I=2.5/r;v[0]+=jx;v[1]+=jy;v[2]+=jz;
        w[0]-=(ny*jz-nz*jy)*I;w[1]-=(nz*jx-nx*jz)*I;w[2]-=(nx*jy-ny*jx)*I}
      // 転がりにくさ：土が少しへこむ分
      const vt=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);
      if(vt>1e-6&&e===0){const f=Math.max(0,1-this.roll*jn/vt);v[0]*=f;v[1]*=f;v[2]*=f;w[0]*=f;w[1]*=f;w[2]*=f}
      const wn=w[0]*nx+w[1]*ny+w[2]*nz;w[0]-=wn*nx*.05;w[1]-=wn*ny*.05;w[2]-=wn*nz*.05}
    const hx=w[0]*dt*.5,hy=w[1]*dt*.5,hz=w[2]*dt*.5,[a,b,c,d]=q;
    let x=a+hx*d+hy*c-hz*b,y=b+hy*d+hz*a-hx*c,z=c+hz*d+hx*b-hy*a,o=d-hx*a-hy*b-hz*c;const l=1/Math.sqrt(x*x+y*y+z*z+o*o);q[0]=x*l;q[1]=y*l;q[2]=z*l;q[3]=o*l;
    return hit}
}
// 球どうし。ぶつかった強さ（m/s）を返す。眠っている方は、押されたら起きる
export function collide(a,b){
  const p=a.p,o=b.p,x=o[0]-p[0],y=o[1]-p[1],z=o[2]-p[2],R=a.r+b.r,d2=x*x+y*y+z*z;if(d2>=R*R||(a.sleeping&&b.sleeping))return 0;
  const d=Math.sqrt(d2)||1e-3,nx=d2?x/d:0,ny=d2?y/d:1,nz=d2?z/d:0,pen=R-d;
  const vn=(b.v[0]-a.v[0])*nx+(b.v[1]-a.v[1])*ny+(b.v[2]-a.v[2])*nz;if(vn<-.15||pen>.03){a.wake();b.wake()}
  // 眠ったままの方は動かさない（少しずつ土に押しこまれるのを防ぐ）
  const ka=a.sleeping?0:b.sleeping?1:b.m/(a.m+b.m),kb=1-ka;
  p[0]-=nx*pen*ka;p[1]-=ny*pen*ka;p[2]-=nz*pen*ka;o[0]+=nx*pen*kb;o[1]+=ny*pen*kb;o[2]+=nz*pen*kb;
  if(vn>=0)return 0;
  const e=-vn>.7?Math.min(a.bounce,b.bounce):0,j=-(1+e)*vn;
  a.v[0]-=nx*j*ka;a.v[1]-=ny*j*ka;a.v[2]-=nz*j*ka;b.v[0]+=nx*j*kb;b.v[1]+=ny*j*kb;b.v[2]+=nz*j*kb;
  if(-vn>1.2){a.onHit?.(-vn);b.onHit?.(-vn)}
  return -vn}
export function collideAll(L){let h=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)h=Math.max(h,collide(L[i],L[j]));return h}
// 掘られた所（中心と半径）の近くの物を起こす
export function wakeNear(L,x,y,z,r){let n=0;for(const b of L){const R=r+b.r+.8;if((b.p[0]-x)**2+(b.p[1]-y)**2+(b.p[2]-z)**2<R*R){b.wake();n++}}return n}
