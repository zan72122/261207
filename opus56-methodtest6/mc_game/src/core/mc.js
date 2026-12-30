// マーチングキューブス。区画（chunk）ごとに、頂点を共有した網を作る。
// 頂点：位置・勾配から出した法線・場を数点読んで出した奥まり具合（AO）。
import {EDGE,TRI} from './tables.js';
// 稜線 0〜11 → 起点の格子点のずれと軸
const EO=new Uint8Array([0,0,0,0, 1,0,0,1, 0,1,0,0, 0,0,0,1, 0,0,1,0, 1,0,1,1, 0,1,1,0, 0,0,1,1, 0,0,0,2, 1,0,0,2, 1,1,0,2, 0,1,0,2]);
export class Mesher{
  constructor(field,chunk=16){
    this.f=field;this.c=chunk;this.m=Math.ceil(field.n/chunk);
    const p=(chunk+1)**3;this.eidx=new Int32Array(p*3);
    this.cap=4096;this.alloc();this.icap=chunk**3*6;this.idx=(chunk>32)?new Uint32Array(this.icap):new Uint16Array(this.icap);
    this.ao=true;this.skin=null; // skin(x,y,z)->0..1 地表らしさ
  }
  alloc(){this.pos=new Float32Array(this.cap*3);this.nor=new Int8Array(this.cap*4);this.aux=new Uint8Array(this.cap*4)}
  grow(){const p=this.pos,n=this.nor,a=this.aux;this.cap*=2;this.alloc();this.pos.set(p);this.nor.set(n);this.aux.set(a)}
  // 戻り値 {nv,ni}。中身は this.pos/nor/aux/idx に入る
  build(cx,cy,cz){
    const F=this.f,{d,s,h,n}=F,C=this.c,x0=cx*C,y0=cy*C,z0=cz*C;
    const ex=Math.min(C,n-x0),ey=Math.min(C,n-y0),ez=Math.min(C,n-z0),P=C+1,PP=P*P,ss=s*s,E=this.eidx;
    // 全部が土・全部が空気の区画は、ここで終わる
    let any=0,all=1;for(let z=0;z<=ez&&!(any&&!all);z++)for(let y=0;y<=ey;y++){let i=x0+s*(y0+y+s*(z0+z));for(let x=0;x<=ex;x++,i++){if(d[i]>0)any=1;else all=0}}
    if(!any||all)return{nv:0,ni:0};
    let nv=0,ni=0;const idx=this.idx;
    for(let z=0;z<=ez;z++)for(let y=0;y<=ey;y++){
      let i=x0+s*(y0+y+s*(z0+z)),e=(y*P+z*PP)*3;
      for(let x=0;x<=ex;x++,i++,e+=3){
        const v=d[i],q=v>0;
        if(x<ex){const w=d[i+1];if((w>0)!==q){if(nv>=this.cap)this.grow();this.vert(nv,x0+x+v/(v-w),y0+y,z0+z);E[e]=nv++}}
        if(y<ey){const w=d[i+s];if((w>0)!==q){if(nv>=this.cap)this.grow();this.vert(nv,x0+x,y0+y+v/(v-w),z0+z);E[e+1]=nv++}}
        if(z<ez){const w=d[i+ss];if((w>0)!==q){if(nv>=this.cap)this.grow();this.vert(nv,x0+x,y0+y,z0+z+v/(v-w));E[e+2]=nv++}}
      }}
    for(let z=0;z<ez;z++)for(let y=0;y<ey;y++){
      let i=x0+s*(y0+y+s*(z0+z));const b=y*P+z*PP;
      for(let x=0;x<ex;x++,i++){
        let c=0;if(d[i]>0)c|=1;if(d[i+1]>0)c|=2;if(d[i+s+1]>0)c|=4;if(d[i+s]>0)c|=8;
        if(d[i+ss]>0)c|=16;if(d[i+ss+1]>0)c|=32;if(d[i+ss+s+1]>0)c|=64;if(d[i+ss+s]>0)c|=128;
        if(c===0||c===255)continue;
        const cell=b+x;
        for(let t=c*16;TRI[t]>=0;t+=3){
          const a0=TRI[t]*4,a1=TRI[t+2]*4,a2=TRI[t+1]*4;
          idx[ni++]=E[(cell+EO[a0]+EO[a0+1]*P+EO[a0+2]*PP)*3+EO[a0+3]];
          idx[ni++]=E[(cell+EO[a1]+EO[a1+1]*P+EO[a1+2]*PP)*3+EO[a1+3]];
          idx[ni++]=E[(cell+EO[a2]+EO[a2+1]*P+EO[a2+2]*PP)*3+EO[a2+3]];
        }}}
    return{nv,ni}}
  vert(k,gx,gy,gz){
    const F=this.f,h=F.h,x=F.ox+gx*h,y=F.oy+gy*h,z=F.oz+gz*h,p=k*3,q=k*4,pos=this.pos,nor=this.nor,aux=this.aux;
    pos[p]=x;pos[p+1]=y;pos[p+2]=z;
    // 法線：隣りあう格子点の差分を、稜線の上で内分する
    const{d,s,n}=F,xi=gx|0,yi=gy|0,zi=gz|0,fx=gx-xi,fy=gy-yi,fz=gz-zi;
    let ax=0,ay=0,az=0;const w=fx+fy+fz;
    for(let e=0;e<2;e++){
      const X=xi+(e&&fx>0?1:0),Y=yi+(e&&fy>0?1:0),Z=zi+(e&&fz>0?1:0),m=e?w:1-w;if(m===0)continue;
      const i=X+s*(Y+s*Z),ss=s*s;
      ax+=m*(d[X>0?i-1:i]-d[X<n?i+1:i]);ay+=m*(d[Y>0?i-s:i]-d[Y<n?i+s:i]);az+=m*(d[Z>0?i-ss:i]-d[Z<n?i+ss:i])}
    const l=1/(Math.sqrt(ax*ax+ay*ay+az*az)||1);ax*=l;ay*=l;az*=l;
    nor[q]=ax*127;nor[q+1]=ay*127;nor[q+2]=az*127;
    if(this.ao){ // 法線の先の空き具合。広く空いていれば 1
      let o=0;o+=Math.min(1,Math.max(0,-F.sample(x+ax*.3,y+ay*.3,z+az*.3)/.3));
      o+=Math.min(1,Math.max(0,-F.sample(x+ax*.7,y+ay*.7,z+az*.7)/.7));
      o+=Math.min(1,Math.max(0,-F.sample(x+ax*1.3,y+ay*1.3,z+az*1.3)/1.3));
      aux[q]=o*85}else aux[q]=255;
    aux[q+1]=this.skin?this.skin(x,y,z)*255:0;
    aux[q+2]=this.stone?this.stone(x,y,z)*255:0;aux[q+3]=255}
  // 格子の範囲 b にかかる区画の番号。法線と AO が隣まで読むので、少し広げる
  dirty(b,out,pad=1){const C=this.c,m=this.m,lo=v=>Math.max(0,Math.floor((v-pad)/C)),hi=v=>Math.min(m-1,Math.floor((v+pad)/C));
    for(let z=lo(b[2]);z<=hi(b[5]);z++)for(let y=lo(b[1]);y<=hi(b[4]);y++)for(let x=lo(b[0]);x<=hi(b[3]);x++)out.add(x+m*(y+m*z));return out}
}
