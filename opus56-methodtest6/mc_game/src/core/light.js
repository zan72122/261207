// 光の格子（32³）。空の明るさと、宝石・きのこ・水晶の色つきの光を、掘ったすきまを通して広げる。
// 掘って道があくと、次の数コマで光がしみ込んでいく。土の中も少しだけ通すので、埋まった宝石の近くの壁がうっすら光る。
export const VOLS=6; // 色の上限
export class LightVolume{
  constructor(field,n=32){this.f=field;this.n=n;this.v=field.size/n;const c=n**3;
    this.L=new Float32Array(c*4);this.E=new Float32Array(c*4);this.T=new Float32Array(c);this.sky=new Uint8Array(c);
    this.tex=new Uint8Array(c*4);this.em=new Map();this.eDirty=true;this.half=0;this.rest=0;this.awake=60;this.texDirty=true}
  // 開き具合を読み直す（b は密度場の格子の範囲。省くと全部）
  open(b){const{n,f,v}=this,k=f.n/n,r=b?[Math.max(0,Math.floor(b[0]/k)-1),Math.max(0,Math.floor(b[1]/k)-1),Math.max(0,Math.floor(b[2]/k)-1),Math.min(n-1,Math.ceil(b[3]/k)),Math.min(n-1,Math.ceil(b[4]/k)),Math.min(n-1,Math.ceil(b[5]/k))]:[0,0,0,n-1,n-1,n-1];
    const S=f.s,h=f.h,q=v*.25;
    for(let z=r[2];z<=r[5];z++)for(let y=r[1];y<=r[4];y++)for(let x=r[0];x<=r[3];x++){
      const X=f.ox+(x+.5)*v,Y=f.oy+(y+.5)*v,Z=f.oz+(z+.5)*v;let o=0;
      for(let e=0;e<4;e++){const s=f.sample(X+((e&1)?q:-q),Y+((e&2)?q:-q),Z+(((e>>1)^e)&1?q:-q));o+=s<0?1:s>.35?0:1-s/.35}
      o*=.25;const i=x+n*(y+n*z);this.T[i]=.60+.372*o;
      const cx=Math.min(S-1,Math.round((x+.5)*k)),cz=Math.min(S-1,Math.round((z+.5)*k));
      this.sky[i]=Y>f.col[cx+S*cz]+.05?1:0}
    this.awake=90}
  set(id,x,y,z,r,g,b){this.em.set(id,[x,y,z,r,g,b]);this.eDirty=true;this.awake=90}
  del(id){if(this.em.delete(id)){this.eDirty=true;this.awake=90}}
  splat(){const{n,f,v,E}=this;E.fill(0);for(const[x,y,z,r,g,b]of this.em.values()){
      const a=(x-f.ox)/v-.5,c=(y-f.oy)/v-.5,d=(z-f.oz)/v-.5,xi=Math.floor(a),yi=Math.floor(c),zi=Math.floor(d),u=a-xi,w=c-yi,t=d-zi;
      for(let k=0;k<8;k++){const X=xi+(k&1),Y=yi+((k>>1)&1),Z=zi+(k>>2);if(X<0||Y<0||Z<0||X>=n||Y>=n||Z>=n)continue;
        const m=((k&1)?u:1-u)*((k&2)?w:1-w)*((k&4)?t:1-t),i=(X+n*(Y+n*Z))*4;E[i]+=r*m;E[i+1]+=g*m;E[i+2]+=b*m}}
    this.eDirty=false}
  // 半分ずつ進める。落ち着いたら休む
  step(full=false){
    if(this.eDirty)this.splat();if(this.awake<=0)return false;
    const{n,L,E,T,sky,tex}=this,nn=n*n;let mx=0;
    const pass=(z0,z1,dir)=>{
      for(let zz=z0;zz<z1;zz++){const z=dir?z0+z1-1-zz:zz;for(let yy=0;yy<n;yy++){const y=dir?n-1-yy:yy;for(let xx=0;xx<n;xx++){const x=dir?n-1-xx:xx,i=x+n*(y+n*z),j=i*4;
        const a=(x>0?i-1:i)*4,b=(x<n-1?i+1:i)*4,c=(y>0?i-n:i)*4,d=(y<n-1?i+n:i)*4,e=(z>0?i-nn:i)*4,g=(z<n-1?i+nn:i)*4,t=T[i]/6;
        const r=E[j]+t*(L[a]+L[b]+L[c]+L[d]+L[e]+L[g]),G=E[j+1]+t*(L[a+1]+L[b+1]+L[c+1]+L[d+1]+L[e+1]+L[g+1]),B=E[j+2]+t*(L[a+2]+L[b+2]+L[c+2]+L[d+2]+L[e+2]+L[g+2]);
        const s=sky[i]?1:t*.985*(L[a+3]+L[b+3]+L[c+3]+L[d+3]+L[e+3]+L[g+3]);
        const q=Math.abs(r-L[j])+Math.abs(G-L[j+1])+Math.abs(B-L[j+2])+Math.abs(s-L[j+3]);if(q>mx)mx=q;
        L[j]=r;L[j+1]=G;L[j+2]=B;L[j+3]=s;
        tex[j]=r>=VOLS?255:Math.sqrt(r/VOLS)*255;tex[j+1]=G>=VOLS?255:Math.sqrt(G/VOLS)*255;tex[j+2]=B>=VOLS?255:Math.sqrt(B/VOLS)*255;tex[j+3]=Math.sqrt(s)*255}}}};
    this.dir=!this.dir;
    if(full)pass(0,n,this.dir);else{this.half^=1;if(this.half)pass(0,n>>1,this.dir);else pass(n>>1,n,this.dir)}
    this.awake=mx>.004?Math.max(this.awake,8):this.awake-1;this.texDirty=true;return true}
  at(x,y,z){const{n,f,v,L}=this;const X=Math.floor((x-f.ox)/v),Y=Math.floor((y-f.oy)/v),Z=Math.floor((z-f.oz)/v);if(X<0||Y<0||Z<0||X>=n||Y>=n||Z>=n)return[0,0,0,1];const i=(X+n*(Y+n*Z))*4;return[L[i],L[i+1],L[i+2],L[i+3]]}
}
