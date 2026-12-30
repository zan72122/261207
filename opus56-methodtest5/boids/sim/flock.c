// 群れの計算。C → WASM SIMD。StarDisplay（Hildenbrandt, Carere, Hemelrijk 2010）の考え方を土台にした Boids。
//   三つの基本ルール：分離・整列・結合（相手は距離でなく「近い方から 7 羽」＝位相近傍）
//   追加ルール：速さの保持／ねぐら（動く中心）へ戻る／高さの好み／翼の揚力とバンク旋回／地面と風車を避ける／
//               隼から逃げる／警戒の波（首振りの連鎖）／姫のまわりの渦
// 単位は m, s, N, kg。y が上。刻みは固定 1/60 秒で、乱数の種が同じなら結果も同じ。
#include <wasm_simd128.h>
#define EX(n) __attribute__((export_name(#n)))
#define MAXN 16384
#define K 7
typedef float f; typedef unsigned u; typedef int i32;
#define A16 __attribute__((aligned(16)))
static A16 f px[MAXN+8],py[MAXN+8],pz[MAXN+8],vx[MAXN],vy[MAXN],vz[MAXN];
static f ux[MAXN],uy[MAXN],uz[MAXN];          // 背中の向き
static f bank[MAXN],phase[MAXN],amp[MAXN],glide[MAXN],seed[MAXN],freq[MAXN];
static f alarm_[MAXN],refr[MAXN],asign[MAXN],again[MAXN]; // 警戒の波：開始からの時間（負なら無し）、次までの休み、向き、強さ
static f cen[MAXN],nnd[MAXN];                // 中心からの偏り、最近接距離
static unsigned char role[MAXN];               // 0 本隊, 1 渦を下る, 2 渦を上る
static i32 nb[MAXN][K]; static unsigned char nn[MAXN];
static i32 N=0; static u tick=0; static u rs=1;
// 設定（JS から書く）
enum{W_SEP,W_ALI,W_COH,W_EXTRA,V0,R_SEP,ROOST_R,W_ROOST,W_VERT,NOISE,FOCX,FOCY,FOCZ,CALL,CX,CY,CZ,CTOP,FALX,FALY,FALZ,FAL_ON,WINDX,WINDZ,GROUND,W_FLIGHT,WAVE,W_AIR,AIR_L,CORE,SHEET,PN};
static f P[64];
static f obs[16*6]; static i32 nobs=0;            // 柱の障害物 x,z,y0,y1,r,_
#define HN 256
static f hgt[HN*HN]; static f hx0=-256,hz0=-256,hst=2.0078431f; // 高さ場（JS から写す）
EX(ptr_params) f*ptr_params(){return P;} EX(ptr_obs) f*ptr_obs(){return obs;} EX(set_nobs) void set_nobs(i32 n){nobs=n;}
EX(ptr_h) f*ptr_h(){return hgt;} EX(set_h) void set_h(f x0,f z0,f st){hx0=x0;hz0=z0;hst=st;}
EX(ptr_px) f*ptr_px(){return px;} EX(ptr_py) f*ptr_py(){return py;} EX(ptr_pz) f*ptr_pz(){return pz;}
EX(ptr_vx) f*ptr_vx(){return vx;} EX(ptr_vy) f*ptr_vy(){return vy;} EX(ptr_vz) f*ptr_vz(){return vz;}
EX(ptr_nnd) f*ptr_nnd(){return nnd;} EX(ptr_nb) i32*ptr_nb(){return &nb[0][0];} EX(ptr_alarm) f*ptr_alarm(){return alarm_;} EX(ptr_bank) f*ptr_bank(){return bank;}
EX(max_n) i32 max_n(){return MAXN;} EX(count) i32 count(){return N;}
static inline f sq(f x){return __builtin_sqrtf(x);} static inline f ab(f x){return x<0?-x:x;}
static inline f mn(f a,f b){return a<b?a:b;} static inline f mx(f a,f b){return a>b?a:b;} static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;}
static inline f fl(f x){return __builtin_floorf(x);}
static inline f rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs>>8)*(1.f/16777216.f);}
static inline f sn(f x){x*=.15915494f;x-=fl(x+.5f);f y=x*(8.f-16.f*ab(x));return y*(.775f+.225f*ab(y));}
static inline f cs(f x){return sn(x+1.57079633f);}
static inline f ex_(f x){if(x<-20)return 0;f y=1.f+x*(1.f/64.f);y*=y;y*=y;y*=y;y*=y;y*=y;y*=y;return y;} // 負の小さな x 用
static inline f ground(f x,f z){f a=(x-hx0)/hst,b=(z-hz0)/hst;a=cl(a,0,HN-1.01f);b=cl(b,0,HN-1.01f);i32 i=(i32)a,j=(i32)b;a-=i;b-=j;f*h=hgt+j*HN+i;return (h[0]*(1-a)+h[1]*a)*(1-b)+(h[HN]*(1-a)+h[HN+1]*a)*b;}
// ---- 格子：細かい 3 m と粗い 12 m の二段。数え上げ整列で、升ごとに連続した並びにする ----
typedef struct{i32 nx,ny,nz;f s;i32*start;f*x,*y,*z;i32*id;}G;
#define FX 128
#define FY 64
#define FZ 128
#define QX 32
#define QY 12
#define QZ 32
static i32 fs[FX*FY*FZ+2],qs[QX*QY*QZ+2]; static A16 f gx[MAXN+8],gy[MAXN+8],gz[MAXN+8],qx[MAXN+8],qy[MAXN+8],qz[MAXN+8]; static i32 gid[MAXN+8],qid[MAXN+8],cell[MAXN];
static f ox,oy,oz;
static void build(G*g){i32 M=g->nx*g->ny*g->nz;__builtin_memset(g->start,0,(M+2)*4);i32*c=g->start+1;
  for(i32 i=0;i<N;i++){i32 a=(i32)cl((px[i]-ox)/g->s,0,g->nx-1),b=(i32)cl((py[i]-oy)/g->s,0,g->ny-1),d=(i32)cl((pz[i]-oz)/g->s,0,g->nz-1);cell[i]=(d*g->ny+b)*g->nx+a;c[cell[i]+1]++;}
  for(i32 i=1;i<=M;i++)c[i]+=c[i-1];
  for(i32 i=0;i<N;i++){i32 k=c[cell[i]]++;g->x[k]=px[i];g->y[k]=py[i];g->z[k]=pz[i];g->id[k]=i;}}
static G gf={FX,FY,FZ,2.f,fs,gx,gy,gz,gid},gq={QX,QY,QZ,12.f,qs,qx,qy,qz,qid};
// 近い方から K 羽。後ろ 90 度は見えない（後方の死角）
static i32 knn(G*g,i32 i,f*D,i32*I,f r2max){
  f x=px[i],y=py[i],z=pz[i];f s=1.f/sq(vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]+1e-6f);v128_t X=wasm_f32x4_splat(x),Y=wasm_f32x4_splat(y),Z=wasm_f32x4_splat(z);
  v128_t EX_=wasm_f32x4_splat(vx[i]*s),EY=wasm_f32x4_splat(vy[i]*s),EZ=wasm_f32x4_splat(vz[i]*s);
  i32 n=0;f worst=r2max;for(i32 k=0;k<K;k++)D[k]=r2max;
  i32 a=(i32)cl((x-ox)/g->s,0,g->nx-1),b=(i32)cl((y-oy)/g->s,0,g->ny-1),d=(i32)cl((z-oz)/g->s,0,g->nz-1);
  i32 a0=a>0?a-1:0,a1=a<g->nx-1?a+1:a;
  static const signed char OY[9]={0,1,-1,0,0,1,1,-1,-1},OZ[9]={0,0,0,1,-1,1,-1,1,-1};f fy=(y-oy)/g->s-b,fz=(z-oz)/g->s-d;
  for(i32 o=0;o<9;o++){i32 dy=b+OY[o],dz=d+OZ[o];if(dy<0||dz<0||dy>=g->ny||dz>=g->nz)continue;f my=OY[o]==0?0:OY[o]>0?1-fy:fy,mz=OZ[o]==0?0:OZ[o]>0?1-fz:fz;if((my*my+mz*mz)*g->s*g->s>worst)continue;
    i32 base=(dz*g->ny+dy)*g->nx;i32 e0=g->start[base+a0],e1=g->start[base+a1+1];
    for(i32 e=e0;e<e1;e+=4){
      v128_t dxv=wasm_f32x4_sub(wasm_v128_load(g->x+e),X),dyv=wasm_f32x4_sub(wasm_v128_load(g->y+e),Y),dzv=wasm_f32x4_sub(wasm_v128_load(g->z+e),Z);
      v128_t r2=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dxv,dxv),wasm_f32x4_mul(dyv,dyv)),wasm_f32x4_mul(dzv,dzv));
      v128_t dt=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(dxv,EX_),wasm_f32x4_mul(dyv,EY)),wasm_f32x4_mul(dzv,EZ));
      // dot < -0.707 r は死角：dot<0 かつ dot^2 > 0.5 r2
      v128_t blind=wasm_v128_and(wasm_f32x4_lt(dt,wasm_f32x4_splat(0)),wasm_f32x4_gt(wasm_f32x4_mul(dt,dt),wasm_f32x4_mul(r2,wasm_f32x4_splat(.5f))));
      v128_t m=wasm_v128_andnot(wasm_f32x4_lt(r2,wasm_f32x4_splat(worst)),blind);u bits=wasm_i32x4_bitmask(m);
      if(e+4>e1)bits&=(1u<<(e1-e))-1;
      while(bits){i32 q=__builtin_ctz(bits);bits&=bits-1;i32 id=g->id[e+q];if(id==i)continue;f A16 t[4];wasm_v128_store(t,r2);f r=t[q];if(r>=worst)continue;
        i32 k=n<K?n:K-1;while(k>0&&D[k-1]>r){D[k]=D[k-1];I[k]=I[k-1];k--;}D[k]=r;I[k]=id;if(n<K)n++;if(n==K)worst=D[K-1];}
    }}
  return n;}
EX(seed_) void seed_(u s){rs=s?s:1;for(int i=0;i<8;i++)rnd();}
static void spawn(i32 i){f a=rnd()*6.2831853f,r=sq(rnd());f R=6.f+.012f*N/ (1.f+N*.00012f);if(R>34)R=34;
  px[i]=P[FOCX]+cs(a)*r*R*1.5f;pz[i]=P[FOCZ]+sn(a)*r*R;py[i]=P[FOCY]+(rnd()-.5f)*R*.5f;
  vx[i]=P[V0]*.9f+rnd()*1.5f;vy[i]=rnd()-.5f;vz[i]=(rnd()-.5f)*3;ux[i]=0;uy[i]=1;uz[i]=0;bank[i]=0;phase[i]=rnd();amp[i]=1;glide[i]=rnd()*1.2f;seed[i]=rnd();freq[i]=10.2f+2.6f*rnd();alarm_[i]=-1;refr[i]=0;again[i]=0;asign[i]=1;role[i]=0;nn[i]=0;cen[i]=0;nnd[i]=1;}
EX(reset) void reset(i32 n,u s){N=n>MAXN?MAXN:n;tick=0;seed_(s);for(i32 i=0;i<N;i++)spawn(i);}
EX(resize) void resize(i32 n){if(n>MAXN)n=MAXN;for(i32 i=N;i<n;i++){spawn(i);i32 j=N>0?(i32)(rnd()*N):0;if(N>0){px[i]=px[j]+rnd()*2-1;py[i]=py[j]+rnd()*2-1;pz[i]=pz[j]+rnd()*2-1;vx[i]=vx[j];vy[i]=vy[j];vz[i]=vz[j];}}N=n;for(i32 i=0;i<N;i++){i32 c=0;for(i32 k=0;k<nn[i];k++)if(nb[i][k]<N)nb[i][c++]=nb[i][k];nn[i]=c;}}
EX(alarm_at) i32 alarm_at(f x,f y,f z,f r){i32 c=0;for(i32 i=0;i<N;i++){f a=px[i]-x,b=py[i]-y,d=pz[i]-z;if(a*a+b*b+d*d<r*r&&alarm_[i]<0&&refr[i]<=0){alarm_[i]=0;again[i]=1;asign[i]=rnd()<.5f?-1:1;c++;}}return c;}
#define M_ .08f
#define BODY .50f /* 翼を広げた一羽の幅。これより近いと強く離れる */
#define GR 9.81f
EX(step) void step(f dt){
  // 格子は群れの外接箱に合わせて毎回置き直す（中心から左右 128 m・上下 64 m を超えた鳥は端の升へ）
  f sx=0,sy=0,sz=0;for(i32 i=0;i<N;i++){sx+=px[i];sy+=py[i];sz+=pz[i];}f q=1.f/(N?N:1);sx*=q;sy*=q;sz*=q;
  f lx=1e9f,ly=1e9f,lz=1e9f,hx=-1e9f,hy=-1e9f,hz=-1e9f;for(i32 i=0;i<N;i++){lx=mn(lx,px[i]);ly=mn(ly,py[i]);lz=mn(lz,pz[i]);hx=mx(hx,px[i]);hy=mx(hy,py[i]);hz=mx(hz,pz[i]);}
  lx=mx(lx,sx-127);hx=mn(hx,sx+127);ly=mx(ly,sy-63);hy=mn(hy,sy+63);lz=mx(lz,sz-127);hz=mn(hz,sz+127);ox=lx;oy=ly;oz=lz;
#define DIM(G,X,Y,Z) G.nx=(i32)mn((hx-lx)/G.s+1,X);G.ny=(i32)mn((hy-ly)/G.s+1,Y);G.nz=(i32)mn((hz-lz)/G.s+1,Z);
  DIM(gf,FX,FY,FZ) DIM(gq,QX,QY,QZ) build(&gf);build(&gq);
  // 反応の遅れ：一羽が周りを見直すのは 3 刻みに 1 回（約 50 ms）
  for(i32 i=tick%3;i<N;i+=3){f D[K];i32 n=knn(&gf,i,D,nb[i],4.f);if(n<K)n=knn(&gq,i,D,nb[i],144.f);nn[i]=n;nnd[i]=n?sq(D[0]):12.f;
    f cx=0,cy=0,cz=0;for(i32 k=0;k<n;k++){i32 j=nb[i][k];f a=px[j]-px[i],b=py[j]-py[i],c=pz[j]-pz[i],l=1.f/sq(a*a+b*b+c*c+1e-6f);cx+=a*l;cy+=b*l;cz+=c*l;}cen[i]+=((n?sq(cx*cx+cy*cy+cz*cz)/n:0)-cen[i])*.5f;}
  f T=tick*dt;f ext=P[W_EXTRA];f sig=.40f*P[R_SEP]-.23f;f isg=1.f/(sig*sig);
  for(i32 i=0;i<N;i++){
    f v=sq(vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]+1e-6f),iv=1.f/v;f ex=vx[i]*iv,ey=vy[i]*iv,ez=vz[i]*iv;
    f Sx=0,Sy=0,Sz=0,Cx=0,Cy=0,Cz=0,Ax=0,Ay=0,Az=0;i32 n=nn[i];f fromAl=-1,fa=0,fs_=1;
    // 密の波：間合いが縮む帯が、群れの中を約 11 m/s で渡る
    f cr=P[CORE];f isg_=isg,cw=1.f;if(cr>0){f q_=.5f+.5f*sn(px[i]*.118f-pz[i]*.071f-T*1.5f+1.6f*sn(pz[i]*.09f+py[i]*.06f+T*.4f));q_*=q_;f s=sig*(1.12f-.52f*cr*q_);isg_=1.f/(s*s);cw=1.f+1.1f*cr*q_;}
    for(i32 k=0;k<n;k++){i32 j=nb[i][k];f a=px[j]-px[i],b=py[j]-py[i],c=pz[j]-pz[i];f d=sq(a*a+b*b+c*c+1e-6f),l=1.f/d;
      f g=d<BODY?1.f+6.f*(BODY-d):ex_(-(d-BODY)*(d-BODY)*isg_);Sx-=a*l*g;Sy-=b*l*g;Sz-=c*l*g; if(d>BODY){Cx+=a*l;Cy+=b*l;Cz+=c*l;}
      f w=1.f/sq(vx[j]*vx[j]+vy[j]*vy[j]+vz[j]*vz[j]+1e-6f);Ax+=vx[j]*w-ex;Ay+=vy[j]*w-ey;Az+=vz[j]*w-ez;
      if(alarm_[j]>.075f&&alarm_[j]<.14f&&again[j]>fa){fa=again[j];fromAl=alarm_[j];fs_=asign[j];}}
    f Fx=0,Fy=0,Fz=0;
    if(n){f in=1.f/n;f ws=P[W_SEP]*in*2.2f,wc=P[W_COH]*cw*in*cen[i];Fx+=Sx*ws+Cx*wc;Fy+=Sy*ws+Cy*wc;Fz+=Sz*ws+Cz*wc;f l=sq(Ax*Ax+Ay*Ay+Az*Az);f wa=P[W_ALI]*mn(1.f,l*2.2f)/(l+1e-4f);Fx+=Ax*wa;Fy+=Ay*wa;Fz+=Az*wa;}
    // 速さの保持
    f ft=M_*(P[V0]*(.95f+.10f*seed[i])-v)*1.f;Fx+=ex*ft;Fy+=ey*ft;Fz+=ez*ft;
    // 気まぐれ
    f ns=P[NOISE];Fx+=(rnd()-.5f)*ns;Fy+=(rnd()-.5f)*ns;Fz+=(rnd()-.5f)*ns;
    f gnd=ground(px[i],pz[i]);
    if(ext>0){
      if(role[i]==0){
        // ねぐら：動く中心から離れるほど、横へ向きを変えて戻る
        f a=P[FOCX]-px[i],c=P[FOCZ]-pz[i];f d=sq(a*a+c*c)+1e-4f;f R=P[ROOST_R]*(.75f+.5f*seed[i]);if(d>R*.35f){f nx=a/d,nz=c/d;f out=.5f-.5f*(ex*nx+ez*nz);f lat=-ez*nx+ex*nz;f sg=lat>=0?1:-1;f w=P[W_ROOST]*ext*out*mn(1.8f,d/R);f h=1.f/sq(ex*ex+ez*ez+1e-4f);Fx+=-ez*h*sg*w;Fz+=ex*h*sg*w;Fx+=nx*w*.35f;Fz+=nz*w*.35f;}
        if(P[W_AIR]>0){f k=6.2831853f/P[AIR_L];f X=px[i]*k,Z=pz[i]*k,Y=py[i]*k;f s1=T*.23f,s2=T*.17f;
          f ax=cs(Z+1.7f*sn(Y*.9f+s2)+s1)-.7f*sn(X*1.6f-Z*.9f+s2*1.9f),az=-cs(X-1.3f*sn(Y*1.1f-s1)-s2)+.7f*sn(Z*1.5f+X*.8f-s1*1.7f),ay=sn(X*.8f+Z*1.1f+s1*1.3f)*.8f;f w=P[W_AIR]*ext;Fx+=ax*w;Fz+=az*w;Fy+=ay*w*.55f;}
        // 高さの好み：平らな層でなく、ゆっくりうねる一枚の面。面が折れて視線と重なった所が黒い帯になる
        f sh=P[SHEET];f k1=.105f,k2=.083f;f sw=sh>0?sh*(sn(px[i]*k1+pz[i]*.047f-T*.52f+1.3f*sn(pz[i]*.061f+T*.21f))+.55f*sn(pz[i]*k2-px[i]*.038f+T*.37f+2.f)):0;
        f dy=(P[FOCY]+sw+(seed[i]-.5f)*(sh>0?2.6f:6.f))-py[i];Fy+=(cl(dy*.09f,-1.f,1.f)-vy[i]*.10f)*P[W_VERT]*ext;
        if(P[CALL]>0&&seed[i]<.20f&&rnd()<P[CALL]*dt*.6f){ // 呼びかけに応えるのは二割ほど。残りは上で舞い続ける
          f a=px[i]-P[CX],c=pz[i]-P[CZ];if(a*a+c*c<45.f*45.f)role[i]=1;}
      }else{ // 姫のまわりの渦：上から回りながら降り、手もとを過ぎて外側を昇って帰る
        f a=px[i]-P[CX],c=pz[i]-P[CZ];f d=sq(a*a+c*c)+1e-3f,h=py[i]-P[CY];f nx=a/d,nz=c/d;f s2=seed[i]*5.f;s2-=fl(s2);f s3=seed[i]*41.f;s3-=fl(s3);f rt=(role[i]==1?2.7f+.45f*mx(h,0):4.6f+.62f*mx(h,0))*(.75f+.95f*s2);
        f vs=P[V0]*.86f;f wx=-nz*vs+nx*cl((rt-d)*1.7f,-6,6),wz=nx*vs+nz*cl((rt-d)*1.7f,-6,6),wy=role[i]==1?-cl(h*.32f+.5f,.6f,4.4f):2.4f+.10f*h;
        f w=M_*2.6f;Fx+=(wx-vx[i])*w;Fy+=(wy-vy[i])*w;Fz+=(wz-vz[i])*w;
        if(role[i]==1&&h<.9f+7.f*s3*s3)role[i]=2;if(role[i]==2&&h>P[CTOP]*(.7f+.6f*seed[i]))role[i]=0;if(P[CALL]<=0&&role[i]==1)role[i]=2;}
      // 姫の顔と手のまわりは空ける
      if(P[CALL]>0||role[i]){f a=px[i]+vx[i]*.25f-P[CX]+.25f,b=py[i]+vy[i]*.25f-P[CY]-.45f,c=pz[i]+vz[i]*.25f-P[CZ];f d2=a*a+b*b+c*c;if(d2<9.f){f d=sq(d2)+1e-3f;f w=(1-d/3.f)*4.2f;Fx+=a/d*w;Fy+=(b/d*.8f+.35f)*w;Fz+=c/d*w;}}
      // 地面：硬い床にせず、個体ごとに違う高さで持ち上げる
      f ga=ground(px[i]+vx[i]*.8f,pz[i]+vz[i]*.8f);f cl_=(role[i]?.9f:P[GROUND]*(.55f+1.5f*seed[i]));f hh=py[i]+vy[i]*.5f-mx(ga,gnd);if(hh<cl_)Fy+=mn((cl_-hh)/cl_*1.6f,2.4f)*ext;
      // 風車
      for(i32 o=0;o<nobs;o++){f*O=obs+o*6;f a=px[i]+vx[i]*.55f-O[0],c=pz[i]+vz[i]*.55f-O[1];f d=sq(a*a+c*c)+1e-3f;f R=O[4]+2.2f;if(d<R&&py[i]<O[3]+1.5f&&py[i]>O[2]-2){f w=(1-d/R)*2.6f*ext;f lat=-ez*a+ex*c;f sg=lat>=0?1:-1;Fx+=a/d*w-ez*sg*w*.5f;Fz+=c/d*w+ex*sg*w*.5f;Fy+=(py[i]>O[3]-3.f?.6f:0)*w;}}
      // 隼
      if(P[FAL_ON]>0){f a=px[i]-P[FALX],b=py[i]-P[FALY],c=pz[i]-P[FALZ];f d2=a*a+b*b+c*c;if(d2<17.f*17.f){f d=sq(d2)+1e-3f;f w=(1-d/17.f);w=w*w*3.4f*P[FAL_ON];Fx+=a/d*w;Fy+=b/d*w*.7f;Fz+=c/d*w;if(d<11.f&&alarm_[i]<0&&refr[i]<=0&&P[WAVE]>0){alarm_[i]=0;again[i]=1;asign[i]=rnd()<.5f?-1:1;}}}
    }
    // 警戒の波：近くの一羽が身をひるがえすと、少し遅れて自分も
    if(alarm_[i]>=0){alarm_[i]+=dt;if(alarm_[i]>.62f){alarm_[i]=-1;refr[i]=1.1f+rnd()*.5f;}}else{if(refr[i]>0)refr[i]-=dt;else if(fromAl>0&&P[WAVE]>0&&fa>.12f){alarm_[i]=0;again[i]=fa*(.985f-.02f*rnd());asign[i]=fs_;}}
    f roll=0;if(alarm_[i]>=0){f a=alarm_[i]/.62f;roll=asign[i]*1.25f*sn(a*6.2831853f)*(1-a*.35f)*mn(1.f,again[i]*1.3f);}
    // ---- 飛ぶ力：揚力は背中の向き、推力と抗力は進む向き。横へ引かれる分だけ体を傾ける ----
    // 体の軸：前 e、右 r（水平）、上 = r×e
    f h=sq(ex*ex+ez*ez)+1e-5f;f rx=-ez/h,rz=ex/h;f bx=-rz*ey, by=rz*ex-rx*ez, bz=rx*ey; if(by<0){bx=-bx;by=-by;bz=-bz;}
    f lat=(Fx*rx+Fz*rz)/M_;                               // 横の望み（加速度）
    f want=cl(lat/GR*1.15f,-2.2f,2.2f);want=want/sq(1+want*want*.45f);              // 傾きの望み
    f rate=ab(want)>ab(bank[i])?7.5f:3.2f;bank[i]+=(want-bank[i])*mn(1.f,rate*dt);f bk=bank[i]+roll;f cb=cs(bk),sb=sn(bk);
    f Ux=bx*cb+rx*sb,Uy=by*cb,Uz=bz*cb+rz*sb;
    f vv=v*v/(P[V0]*P[V0]);f L=M_*GR*vv*mn(1.7f,1.f/mx(.35f,ab(by*cb)));f wf=P[W_FLIGHT];
    f ax=Fx,ay=Fy,az=Fz;if(wf>0){ax=Fx*.72f+wf*(Ux*L);ay=Fy*.85f+wf*(Uy*L-M_*GR);az=Fz*.72f+wf*(Uz*L);f dr=(1-vv)*.24f*wf*.5f;ax+=ex*dr;ay+=ey*dr;az+=ez*dr;}
    f fm=sq(ax*ax+ay*ay+az*az);if(fm>2.6f){f s=2.6f/fm;ax*=s;ay*=s;az*=s;}
    vx[i]+=ax/M_*dt;vy[i]+=ay/M_*dt;vz[i]+=az/M_*dt;
    f sp=sq(vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]+1e-6f);f lo=P[V0]*.55f,hi=P[V0]*1.75f;if(sp<lo||sp>hi){f s=cl(sp,lo,hi)/sp;vx[i]*=s;vy[i]*=s;vz[i]*=s;}
    if(vy[i]>sp*.62f)vy[i]=sp*.62f;if(vy[i]<-sp*.72f)vy[i]=-sp*.72f;
    f gx_=P[WINDX],gz_=P[WINDZ];if(gx_!=0||gz_!=0){f w=1+.5f*sn(px[i]*.05f+T*.7f)*sn(pz[i]*.043f-T*.4f);gx_*=w;gz_*=w;}
    px[i]+=(vx[i]+gx_)*dt;py[i]+=vy[i]*dt;pz[i]+=(vz[i]+gz_)*dt;if(py[i]<gnd+.35f){py[i]=gnd+.35f;if(vy[i]<0)vy[i]=.5f;}
    f um=.35f;ux[i]+=(Ux-ux[i])*um;uy[i]+=(Uy-uy[i])*um;uz[i]+=(Uz-uz[i])*um;
    // 羽ばたき：はばたく時間と滑る時間が交互に来る。昇りや急旋回では休まない
    glide[i]-=dt;f eff=vy[i]*iv*2.2f+ab(bk)*.35f+(P[V0]-v)*.12f;if(glide[i]<-(.14f+.46f*seed[i])||(eff>.48f&&glide[i]<0))glide[i]=.40f+1.2f*rnd();
    f ta=glide[i]>0?cl(.82f+eff*.5f,.55f,1.15f):.0f;if(alarm_[i]>=0)ta=1.1f;amp[i]+=(ta-amp[i])*mn(1.f,14.f*dt);phase[i]+=freq[i]*(.90f+.18f*ta)*dt;phase[i]-=fl(phase[i]);
  }
  tick++;}
// ---- 描くための詰め込み：見える鳥だけを、画面での大きさで 4 段の細かさに分ける。一羽 16 数 ----
#define ST 16
static A16 f out[4][MAXN*ST]; static i32 cnt[4];
EX(ptr_out) f*ptr_out(i32 l){return out[l];} EX(lod_count) i32 lod_count(i32 l){return cnt[l];}
static inline void put(f*o,i32 i,f a){f l=1.f/sq(ux[i]*ux[i]+uy[i]*uy[i]+uz[i]*uz[i]+1e-6f);
  o[0]=px[i]+vx[i]*a;o[1]=py[i]+vy[i]*a;o[2]=pz[i]+vz[i]*a;o[3]=phase[i]+freq[i]*a;o[4]=vx[i];o[5]=vy[i];o[6]=vz[i];o[7]=freq[i];o[8]=ux[i]*l;o[9]=uy[i]*l;o[10]=uz[i]*l;o[11]=amp[i];o[12]=seed[i];o[13]=.94f+.12f*seed[i];o[14]=alarm_[i];o[15]=nnd[i];}
// planes: 6 面 × 4、cam、px1m: 1 m 先の 1 m が何画素か、しきい値 3 つ（画素）、詰める余白 a 秒
EX(pack) void pack(f*pl,f camx,f camy,f camz,f px1m,f t0,f t1,f t2,f a,i32 cap0,i32 cap1){cnt[0]=cnt[1]=cnt[2]=cnt[3]=0;
  for(i32 i=0;i<N;i++){f x=px[i]+vx[i]*a,y=py[i]+vy[i]*a,z=pz[i]+vz[i]*a;i32 in=1;for(i32 k=0;k<6;k++)if(pl[k*4]*x+pl[k*4+1]*y+pl[k*4+2]*z+pl[k*4+3]<-.4f){in=0;break;}if(!in)continue;
    f A=x-camx,B=y-camy,C=z-camz;f s=.40f*px1m/sq(A*A+B*B+C*C+1e-4f);i32 l=s>t0?0:s>t1?1:s>t2?2:3;if(l==0&&cnt[0]>=cap0)l=1;if(l==1&&cnt[1]>=cap1)l=2;put(out[l]+ST*cnt[l]++,i,a);}}
static A16 f shd[4][MAXN*ST]; EX(ptr_shd) f*ptr_shd(i32 c){return shd[c];}
// 影の箱に入る鳥だけを詰める。m = 影の行列（列優先 4×4）。奥行き方向は切らない
EX(pack_shadow) i32 pack_shadow(i32 c,f*m,f a){i32 n=0;f mg=.35f*sq(m[0]*m[0]+m[4]*m[4]+m[8]*m[8]);for(i32 i=0;i<N;i++){f x=px[i]+vx[i]*a,y=py[i]+vy[i]*a,z=pz[i]+vz[i]*a;f u_=m[0]*x+m[4]*y+m[8]*z+m[12],v_=m[1]*x+m[5]*y+m[9]*z+m[13];if(ab(u_)<1+mg&&ab(v_)<1+mg)put(shd[c]+ST*n++,i,a);}return n;}
// ---- 計測：そろい具合、最近接距離、かたまりの数 ----
static f st[8]; EX(ptr_stats) f*ptr_stats(){return st;} static i32 uf[MAXN]; static i32 fnd(i32 a){while(uf[a]!=a){uf[a]=uf[uf[a]];a=uf[a];}return a;}
EX(stats) void stats(){f a=0,b=0,c=0,d=0,sx=0,sy=0,sz=0;i32 col=0;for(i32 i=0;i<N;i++){f s=1.f/sq(vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]+1e-6f);a+=vx[i]*s;b+=vy[i]*s;c+=vz[i]*s;d+=nnd[i];if(nnd[i]<.40f)col++;sx+=px[i];sy+=py[i];sz+=pz[i];uf[i]=i;}
  f q=1.f/(N?N:1);sx*=q;sy*=q;sz*=q;f e=0,la=0;for(i32 i=0;i<N;i++){f x=px[i]-sx,y=py[i]-sy,z=pz[i]-sz;e+=x*x+y*y+z*z;f lx=0,ly=0,lz=0;for(i32 k=0;k<nn[i];k++){i32 j=nb[i][k];f A=px[j]-px[i],B=py[j]-py[i],C=pz[j]-pz[i];if(A*A+B*B+C*C<25.f){i32 r=fnd(i),s=fnd(j);if(r!=s)uf[r]=s;}f w=1.f/sq(vx[j]*vx[j]+vy[j]*vy[j]+vz[j]*vz[j]+1e-6f);lx+=vx[j]*w;ly+=vy[j]*w;lz+=vz[j]*w;}if(nn[i])la+=sq(lx*lx+ly*ly+lz*lz)/nn[i];}
  i32 big=0;static i32 sz_[MAXN];for(i32 i=0;i<N;i++)sz_[i]=0;for(i32 i=0;i<N;i++)sz_[fnd(i)]++;i32 mxs=0;for(i32 i=0;i<N;i++){if(sz_[i]>=10)big++;if(sz_[i]>mxs)mxs=sz_[i];}
  st[0]=sq(a*a+b*b+c*c)*q;st[1]=la*q;st[2]=d*q;st[3]=col*q;st[4]=sq(e*q);st[5]=big;st[6]=mxs*q;st[7]=0;}
