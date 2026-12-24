// 実行時WASM: (1)彫刻の溶け変形＋法線 (2)床の薄膜水流 (3)スカートの布(XPBD)
// clang --target=wasm32 -O3 -msimd128 -nostdlib  （ライブラリ無しで完結）
#define EX extern "C" __attribute__((visibility("default")))
typedef unsigned char u8;typedef unsigned int u32;typedef __SIZE_TYPE__ usz;
extern "C" void* memset(void*d,int c,usz n){u8*p=(u8*)d;while(n--)*p++=(u8)c;return d;}
extern "C" void* memcpy(void*d,const void*s,usz n){u8*a=(u8*)d;const u8*b=(const u8*)s;while(n--)*a++=*b++;return d;}
extern u8 __heap_base;static usz top=0;
EX void* alloc(usz n){if(!top)top=((usz)&__heap_base+15)&~(usz)15;usz p=top;top=(top+n+15)&~(usz)15;usz need=(top+65535)>>16,cur=__builtin_wasm_memory_size(0);if(need>cur&&__builtin_wasm_memory_grow(0,need-cur)==(usz)-1)return 0;memset((void*)p,0,n);return (void*)p;}
static inline float sq(float x){return __builtin_sqrtf(x);}static inline float fabsf_(float x){return __builtin_fabsf(x);}static inline float mn(float a,float b){return a<b?a:b;}static inline float mx(float a,float b){return a>b?a:b;}static inline float cl(float x){return mn(mx(x,0),1);}
static const int KP=6;
static inline float mix_(float m){return .0034f-.0026f*m;}static u32 seed=1;static inline float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed&0xffffff)/16777216.f;}
// ---------- (1) 溶け
struct Melt{int n,t;float*p0,*ps,*c,*D,*o;u32*ix;float*m,*pos,*nor,*wet;float sink,melted;int active;float maxY;float*tmp;float floorY,fig;u32*nid;float*nf_;int nn;float*nt,*ns;float front;float*kq;short*km;float*bp;int*ki;int nk;float hx,hz,rc,rs,box,smin;};static Melt M[4];
EX Melt* meltInit(int k,int n,int t){Melt&a=M[k];a.n=n;a.t=t;a.p0=(float*)alloc(n*12);a.ps=(float*)alloc(n*12);a.c=(float*)alloc(n*12);a.D=(float*)alloc(n*4);a.o=(float*)alloc(n*4);a.ix=(u32*)alloc(t*12);a.m=(float*)alloc(n*4);a.pos=(float*)alloc(n*12);a.nor=(float*)alloc(n*12);a.wet=(float*)alloc(n*8);a.tmp=(float*)alloc(n*4);a.sink=0;a.melted=0;a.active=0;return &a;}
// 枝分かれの骨組み: nt[12] = {軸x,y,z, 親, Tin, Tout, 太さ, 接地, 残す, 座り込み, 平均半径, -}  ns[12] = {溶けた割合q, 外側に残る長さE, 溶けた長さC, 先端x,y,z, 子の最小q, -, いまの軸x,y,z, 縮み}
EX Melt* meltTree(int k,int nn){Melt&a=M[k];a.nn=nn;a.nid=(u32*)alloc(a.n*4);a.nf_=(float*)alloc(a.n*4);a.nt=(float*)alloc(nn*48);a.ns=(float*)alloc(nn*48);a.front=0;return &a;}
// 太い所の溶け姿: kq[姿K×頂点nk×3] 位置, km 法線(int8), ki[頂点]=姿の番号(-1=なし), bp[節×(K+1)×6] 枝の軸と収まり先
EX Melt* meltPose(int k,int nk){Melt&a=M[k];a.nk=nk;a.kq=(float*)alloc(nk*3*KP*4);a.km=(short*)alloc(nk*3*KP*2);a.ki=(int*)alloc(a.n*4);a.bp=(float*)alloc(a.nn*(KP+1)*24);return &a;}
static const float NH=.034f;
struct Ax{float x,y,z;};static inline Ax axis(const float*A,const float*B,float g,float f){g*=.5f-f;return Ax{A[0]+(A[0]-B[0])*g,A[1]+(A[1]-B[1])*g,A[2]+(A[2]-B[2])*g};}
static inline float gk(const float*nt,int a){const float*A=nt+a*12,*B=nt+(int)A[3]*12;float x=A[0]-B[0],y=A[1]-B[1],z=A[2]-B[2],l=sq(x*x+y*y+z*z)+1e-6f;return l<NH?1.f:NH/l;}
static inline float tipR(const float*N,const float*A,float f){float on=cl((N[2]+N[0]*NH)*30.f);if(on<=0)return 1;float x=mx(N[1]+(f-N[0])*NH,0),t=1-cl(x/(A[6]*.95f+.004f)),k=cl(x/(A[6]*3.2f+.035f));return 1-on+on*sq(mx(1-t*t,0))*(.50f+.50f*k*(2-k));}
// 熱源: hx[] = {x,y,z,半径,速さ(m/s)} 局所座標。返り値=今回溶けた量（体積の目安, m^3相当）
EX float meltStep(int k,float dt,const float*hx,int nh,float ambient){Melt&a=M[k];float dv=0;double acc=0;int n=a.n;const float*p=a.pos;float*m=a.m;const float*D=a.D;
 for(int i=0;i<n;i++){float x=p[i*3],y=p[i*3+1],z=p[i*3+2];float r=ambient;for(int h=0;h<nh;h++){const float*H=hx+h*5;float dx=x-H[0],dy=y-H[1],dz=z-H[2];float d2=dx*dx+dy*dy*.7f+dz*dz,R=H[3];float q=1-d2/(R*R);q=mx(q,0);r+=H[4]*q*q*(3-2*q);}
  float lim=D[i]*1.02f+.004f;float o=m[i],v=mn(o+r*dt,lim);m[i]=v;dv+=(v-o);acc+=v/lim;}
 // 熱の伝わり: 溶け量の割合を隣どうしでならす（細い所だけ先に消えて棘になるのを防ぐ）。全体の平均から大きく遅れた所は追いつく
 {float*T=a.tmp;const u32*I=a.ix;for(int i=0;i<n;i++)T[i]=0;for(int i=0;i<n;i++)a.wet[i*2+1]=m[i]/D[i];const float*r=a.wet+1;float*o=a.o;if(o[0]==0){for(int t=0;t<a.t*3;t++)o[I[t]]+=2;for(int i=0;i<n;i++)o[i]=o[i]>0?1/o[i]:0;}for(int t=0;t<a.t;t++){u32 A=I[t*3],B=I[t*3+1],C=I[t*3+2];float x=r[A*2],y=r[B*2],z=r[C*2];T[A]+=y+z;T[B]+=x+z;T[C]+=x+y;}for(int i=0;i<n;i++){float v=T[i]*o[i];m[i]+=(v*D[i]-m[i])*.55f*(o[i]>0?1.f:0.f);float lo=(a.melted-.15f)*D[i];if(m[i]<lo)m[i]+=(lo-m[i])*mn(1.f,dt*2.5f);}}
 a.melted=(float)(acc/n);
 // 溶けの前線: 細い先端から付け根へ。触れた熱の近くは先に進み、残りは全体の溶け具合に合わせて追いつく
 if(a.nn){float fs=0;int nf=0;for(int i=0;i<n;i+=5)if(a.nid[i]){fs+=cl(m[i]/D[i]);nf++;}a.fig=nf?fs/nf:0;float ft=cl((a.fig-.010f)/.78f);ft=sq(ft)*sq(sq(ft))*1.14f;if(ft>a.front)a.front+=(ft-a.front)*mn(1.f,dt*5.f);
  float*S=a.ns;const float*nt=a.nt;for(int j=0;j<a.nn;j++)S[j*12+6]=1;for(int j=a.nn-1;j>1;j--){float*N=S+j*12;const float*A=nt+j*12;if(A[8]>.5f){N[0]=0;continue;}float w=mx(A[5]-A[4],1e-4f);if(N[6]>=1&&N[0]<1){float r=0;for(int h=0;h<nh;h++){const float*H=hx+h*5;float dx=A[0]-H[0],dy=A[1]-H[1],dz=A[2]-H[2],q=1-(dx*dx+dy*dy+dz*dz)/(H[3]*H[3]*.6f);q=mx(q,0);r+=H[4]*q;}N[0]=mn(1.f,N[0]+dt*r*2.2f/w);}float g=cl((a.front*2.7f-.02f-A[4])/w);if(g>N[0])N[0]=g;int p=(int)A[3];if(N[0]<S[p*12+6])S[p*12+6]=N[0];}}
 return dv*2.2e-4f;}
// 形の更新: 細部→なめらか版→中軸 へ。全体は台座の溶けに合わせて沈む（浮いて見えない）
EX void meltShape(int k){Melt&a=M[k];int n=a.n;float mb=0;int nb=0;for(int i=0;i<n;i+=7)if(a.p0[i*3+1]<a.maxY){mb+=cl(a.m[i]/(a.D[i]+.004f));nb++;}
 float b=nb?mb/nb:0;float tgt=cl((b-.12f)/.80f);tgt=mx(tgt*tgt*(3-2*tgt)*.985f,a.smin);/* smin: 像が溶けているあいだも、台は一緒に痩せる */a.sink+=(tgt-a.sink)*.12f;float sy=1-a.sink,wx=1+.16f*a.sink;float fl=cl((a.sink-.16f)/.66f);fl=fl*fl*(3-2*fl);float fR=cl((a.sink-.06f)/.62f);fR=fR*fR*(3-2*fR);const float rc=a.rc,rs=a.rs;/* fR: 台の角が丸まり、縁から薄くなる（本物の氷の板は角と縁が先に痩せる） */
 const float*p0=a.p0,*ps=a.ps,*c=a.c;float*P=a.pos;if(a.hx<=0){for(int i=0;i<n;i++)if(p0[i*3+1]<a.floorY-.03f){a.hx=mx(a.hx,fabsf_(rc*p0[i*3]-rs*p0[i*3+2]));a.hz=mx(a.hz,fabsf_(rs*p0[i*3]+rc*p0[i*3+2]));}}const float hx=a.hx*wx,hz=a.hz*wx;
 // 台の上の像: 細い枝（角・耳・脚・尾・羽根の先・花びら）は骨組みに沿って先端から消える。胴・首・頭は、あらかじめ計算した「なめらかに痩せて台の上の丸い山になる」姿をたどる
 const float F=a.floorY,fr=a.front,S1=cl((fr-.62f)/.52f),RY=1-.985f*S1*S1*(3-2*S1),RX=1-.30f*S1*S1*(3-2*S1),fx=mx(cl(fr*7.f),cl((a.fig-.08f)*4.f))/* 足が台につく所: 像が姿を保ったままでも、溶けるにつれて台の面を下げ、足先は面の中まで続ける（台の上に破片を残さない） */,Fc=F-.031f*mx(cl(fr*4.f),fx),tg=cl((fr-.03f)/.97f);float*S=a.ns;const float*nt=a.nt;const float cx=a.nn?nt[12]:0,cz=a.nn?nt[14]:0;const bool on=a.nn&&fr>0;
 #define FIN(X,Y,Z) X=cx+(X-cx)*RX;Z=cz+(Z-cz)*RX;Y=F+(Y-F)*RY-.05f*(1-RY)
 if(a.nn){const float xg=tg*KP;const int kg=xg>=KP?KP-1:(int)xg;const float ug=xg-kg;
  for(int j=0;j<a.nn;j++){float*N=S+j*12;const float*B=a.bp+(j*(KP+1)+kg)*6;N[1]=N[2]=0;for(int d=0;d<3;d++){N[8+d]=B[d]+(B[6+d]-B[d])*ug;N[3+d]=B[3+d]+(B[9+d]-B[3+d])*ug;}FIN(N[8],N[9],N[10]);FIN(N[3],N[4],N[5]);if(nt[j*12+11]>.5f)N[4]=mn(N[4],Fc);N[11]=gk(nt,j);}
  for(int j=a.nn-1;j>1;j--){float*N=S+j*12;int p=(int)nt[j*12+3];float e=(1-N[0])*NH+N[1],d=N[0]*NH+N[2];if(N[0]>=1)e=0;if(e>S[p*12+1])S[p*12+1]=e;if(d>S[p*12+2])S[p*12+2]=d;}
  // 台に届いていた枝（ユニコーンの尾）は、先が溶けて短くなっても残りが台まで垂れる（宙に浮いた切れ端にしない）
  for(int r=2;r<a.nn;r++){const float*A=nt+r*12;const int q=(int)A[3];if(A[8]>.5f||nt[q*12+8]<.5f||A[1]<F+.25f)continue;static u8 in[4096];if(a.nn>4096)break;float lo=9,yt=9;for(int j=r;j<a.nn;j++){const float*N=S+j*12;const int p=(int)nt[j*12+3];in[j]=j==r||(p>=r&&p<j&&in[p]&&nt[j*12+8]<.5f);if(!in[j])continue;lo=mn(lo,nt[j*12+1]);if(N[0]<1)yt=mn(yt,N[9]+(S[p*12+9]-N[9])*N[0]);}
   if(lo>F+.07f||yt>8)continue;const float yr=S[q*12+9],to=mn(yt,F+.022f),g=(yr-to)/mx(yr-yt,.012f);if(g>1)for(int j=r;j<a.nn;j++)if(in[j]){float*N=S+j*12;N[9]=yr-(yr-N[9])*g;}}
  for(int j=2;j<a.nn;j++){float*N=S+j*12;const float*A=nt+j*12;int p=(int)A[3];if(A[8]>.5f||nt[p*12+8]>.5f)continue;const float*Q=S+p*12,*B=nt+p*12;if(A[7]>.5f){if(B[7]>.5f&&B[8]<.5f){N[3]=Q[3];N[5]=Q[5];}else{N[3]=N[8];N[5]=N[10];}N[4]=Fc;continue;}if(Q[0]>=1){N[3]=Q[3];N[4]=Q[4];N[5]=Q[5];continue;}
   int pp=(int)B[3];if(Q[0]>0){Ax c1=axis(Q+8,S+pp*12+8,Q[11],Q[0]);N[3]=c1.x;N[4]=c1.y;N[5]=c1.z;continue;}
   Ax o=axis(A,B,N[11],1);const float*G=nt+pp*12;float dx=B[0]-G[0],dy=B[1]-G[1],dz=B[2]-G[2],l=dx*dx+dy*dy+dz*dz+1e-6f;float f0=cl(.5f-((o.x-B[0])*dx+(o.y-B[1])*dy+(o.z-B[2])*dz)/(l*Q[11]));Ax c0=axis(B,G,Q[11],f0),c1=axis(Q+8,S+pp*12+8,Q[11],f0);float R=tipR(Q,B,f0)*.86f;N[3]=c1.x+(o.x-c0.x)*R;N[4]=c1.y+(o.y-c0.y)*R;N[5]=c1.z+(o.z-c0.z)*R;}}
 float wg=cl((a.melted-.013f)/.045f);wg=wg*wg*(3-2*wg);/* 触れた所から広がりつつ、全身がそろって雪から氷へ */
 for(int i=0;i<n;i++){float s=cl(a.m[i]/a.D[i]);const int nd=on?(int)a.nid[i]:0,ki=on?a.ki[i]:-1;
  if(ki>=0){float t=cl(tg+.26f*(s-a.fig)*cl(fr*8.f)*(1-tg))*KP;int k0=t>=KP?KP-1:(int)t;float w=t-k0;const float*A=k0?a.kq+(k0-1)*a.nk*3+ki*3:p0+i*3,*B=a.kq+k0*a.nk*3+ki*3;float x=A[0]+(B[0]-A[0])*w,y=A[1]+(B[1]-A[1])*w,z=A[2]+(B[2]-A[2])*w;{float hs=1-cl((p0[i*3+1]-F-.006f)*18.f);if(hs>0){hs=hs*hs*(3-2*hs)*fx;y+=(mn(y,Fc-.010f)-y)*hs;}}y=mx(y,F-.075f);FIN(x,y,z);P[i*3]=x*wx;P[i*3+1]=y*sy;P[i*3+2]=z*wx;}
  else if(nd){const float*N=S+nd*12;if(N[0]>=1){P[i*3]=N[3]*wx;P[i*3+1]=N[4]*sy;P[i*3+2]=N[5]*wx;}else{float q=cl(s*2.0f);q=q*q*(3-2*q);float u=1-q;const float*A=nt+nd*12;int p=(int)A[3];float f=mx(a.nf_[i],N[0]);Ax c0=axis(A,nt+p*12,N[11],f),c1=axis(N+8,S+p*12+8,N[11],f);float R=tipR(N,A,f)*(1-.16f*s);if(N[1]<=0&&a.nf_[i]<N[0])R=0;float x=p0[i*3]*u+ps[i*3]*q-c0.x,y=p0[i*3+1]*u+ps[i*3+1]*q-c0.y,z=p0[i*3+2]*u+ps[i*3+2]*q-c0.z;P[i*3]=(c1.x+x*R)*wx;P[i*3+1]=mx(c1.y+y*R,Fc)*sy;P[i*3+2]=(c1.z+z*R)*wx;}}
  else{float q=cl(mx(s*2.0f,a.sink*3.4f));q=q*q*(3-2*q);float u=1-q,e=s*s*(.45f+.55f*s);/* 台が沈むより先に、彫りが丸くなる */for(int j=0;j<3;j++){float v=p0[i*3+j]*u+ps[i*3+j]*q;v+=(c[i*3+j]-v)*e;if(j==1&&a.nn&&p0[i*3+1]>F-.045f)v=mx(v,mn(p0[i*3+1],F)-(F-Fc)-.010f);/* 天面は軸へ引き込まない（真ん中がくぼんで、水盤や輪の形に残るのを防ぐ） */if(on&&j==1&&v>Fc)v=Fc;P[i*3+j]=v*(j==1?sy:wx);}}if(fR>0){float x=rc*P[i*3]-rs*P[i*3+2],z=rs*P[i*3]+rc*P[i*3+2],u;{const float ax=fabsf_(x)/hx,az=fabsf_(z)/hz,e=sq(ax*ax+az*az)+1e-5f;u=a.box>0?mx(ax,az):e;const float q=1-fR+fR*(u/e+(1-u/e)*(1-cl(u*4.f)));x*=q;z*=q;}float r=sq(x*x+z*z)+1e-5f,c=x/r,d=z/r;float w=1+.13f*(3*c-4*c*c*c)+.07f*(d*(16*d*d*d*d-20*d*d+5))+.15f*(2*c*d)+.15f*c;/* 丸く低くなる。入り込みが深いと、貝やゼリーを重ねた塊に見える。 溶け残りの氷: 縁は不ぞろいに入り込み、片側が先に薄くなる */{const float t=cl((u-.30f)/.72f);float tt=t*t*(3-2*t);tt+=(1-tt)*fl*.88f;/* 後半は真ん中も同じだけ低くなり、平たい氷の板として消えていく（お椀を伏せた形に盛り上げない） */P[i*3+1]*=(1-fR*mn(.62f*(.55f+.45f*w),.86f)*tt)*(1-fl*(.20f+.08f*cl(u)*(.6f*c+.8f*d)));}const float uw=cl(u*1.3f),fw=fl*uw*uw;float k=1-fl*.22f-(fw*.24f+fR*uw*uw*.05f)*w;x*=k*(1-fw*.10f*(1-w)*3);z*=k*(1+fw*.10f*(1-w)*3);P[i*3]=rc*x+rs*z;P[i*3+2]=-rs*x+rc*z;}a.wet[i*2]=mx(cl(a.m[i]*55.f),wg);a.wet[i*2+1]=s;}
 float*N=a.nor;memset(N,0,n*12);const u32*I=a.ix;for(int t=0;t<a.t;t++){u32 A=I[t*3]*3,B=I[t*3+1]*3,C=I[t*3+2]*3;float ax=P[B]-P[A],ay=P[B+1]-P[A+1],az=P[B+2]-P[A+2],bx=P[C]-P[A],by=P[C+1]-P[A+1],bz=P[C+2]-P[A+2];float x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;N[A]+=x;N[A+1]+=y;N[A+2]+=z;N[B]+=x;N[B+1]+=y;N[B+2]+=z;N[C]+=x;N[C+1]+=y;N[C+2]+=z;}
 for(int i=0;i<n;i++){float x=N[i*3],y=N[i*3+1],z=N[i*3+2];float l=1/sq(x*x+y*y+z*z+1e-20f);x*=l;y*=l;z*=l;
  if(on&&a.ki[i]>=0){const float s=a.wet[i*2+1];float t=cl(tg+.26f*(s-a.fig)*cl(fr*8.f)*(1-tg))*KP;int k0=t>=KP?KP-1:(int)t;float w=t-k0;const short*B=a.km+k0*a.nk*3+a.ki[i]*3,*A=k0?B-a.nk*3:B;float g=k0?1:w*w*(3-2*w),X=(A[0]+(B[0]-A[0])*w)*RY/RX,Y=A[1]+(B[1]-A[1])*w,Z=(A[2]+(B[2]-A[2])*w)*RY/RX,L=g/(sq(X*X+Y*Y+Z*Z)+1e-6f);x=x*(1-g)+X*L;y=y*(1-g)+Y*L;z=z*(1-g)+Z*L;{float hs=1-cl((p0[i*3+1]-F-.006f)*18.f);hs=hs*hs*(3-2*hs)*fx*.95f;if(hs>0){x*=1-hs;z*=1-hs;y=y*(1-hs)+hs;}}float r=1/(sq(x*x+y*y+z*z)+1e-9f);x*=r;y*=r;z*=r;}
  else if(on&&a.nid[i]){const float*N=S+a.nid[i]*12;if(N[0]>=1){{int p=(int)nt[a.nid[i]*12+3];for(int h=0;h<90&&p>1&&nt[p*12+8]<.5f;h++)p=(int)nt[p*12+3];const float*Q=S+p*12;float u=N[3]-Q[8],v=mx(N[4]-Q[9]+.02f,-.02f),q=N[5]-Q[10],r=1/(sq(u*u+v*v+q*q)+1e-6f);x=u*r;y=v*r;z=q*r;/* 付け根へ吸い込まれた枝: 胴の丸みに合う向きにして、星形の白い三角を出さない */}}}else if(on&&p0[i*3+1]>Fc-.004f){float hs=fx;x*=1-hs;z*=1-hs;y=y*(1-hs)+hs;}
  N[i*3]=x;N[i*3+1]=y;N[i*3+2]=z;}}
// 光線に最も近い生きた頂点（幼児向けに当たりを太くする）。返り値=頂点番号 / 距離は out
EX int meltPick(int k,float ox,float oy,float oz,float dx,float dy,float dz,float rad,float*out){Melt&a=M[k];float best=1e9;int bi=-1;for(int i=0;i<a.n;i++){if(a.wet[i*2+1]>.97f)continue;float x=a.pos[i*3]-ox,y=a.pos[i*3+1]-oy,z=a.pos[i*3+2]-oz;float t=x*dx+y*dy+z*dz;float d2=x*x+y*y+z*z-t*t;if(d2>rad*rad)continue;float s=t+sq(d2)*3.5f;if(s<best){best=s;bi=i;}}out[0]=best;return bi;}
// 溶けている頂点を無作為に選ぶ（しずくの出所）
EX int meltDripSite(int k,u32 sd){Melt&a=M[k];seed=sd|1;for(int j=0;j<40;j++){int i=(int)(rnd()*a.n);float s=a.wet[i*2+1];if(a.wet[i*2]>.3f&&s<.93f&&a.pos[i*3+1]>.10f&&a.nor[i*3+1]<.25f)return i;}return -1;}
// ---------- (2) 床の水（薄膜・毛管しきい値つき。N×N）
static float *wb1=0,*wb2=0;static int W;static float*wh,*wd,*wm,*wq,*wv,*wsd,*wfx,*wfy;static float cell;
EX float* waterInit(int n,float cs){W=n;cell=cs;wh=(float*)alloc(n*n*4);wd=(float*)alloc(n*n*4);wm=(float*)alloc(n*n*4);wq=(float*)alloc(n*n*4);wv=(float*)alloc(n*n*4);wsd=(float*)alloc(n*n*4);wfx=(float*)alloc(n*n*4);wfy=(float*)alloc(n*n*4);wb1=(float*)alloc(n*n*4);wb2=(float*)alloc(n*n*4);return wh;}
EX float* waterD(){return wd;}EX float* waterM(){return wm;}EX float* waterV(){return wv;}EX float* waterS(){return wsd;}
EX void waterAdd(float cx,float cy,float r,float vol){ // 体積[m^3]を円盤に
 int R=(int)(r)+1,ix=(int)cx,iy=(int)cy;float s=0;for(int p=0;p<2;p++)for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int x=ix+i,y=iy+j;if(x<2||y<2||x>=W-2||y>=W-2)continue;float q=1-(i*i+j*j)/(r*r);if(q<=0)continue;if(!p)s+=q;else wd[y*W+x]+=vol*q/s/(cell*cell);}}
EX float waterStep(float dt){ // 8近傍へ水位差で流す。乾いた雪へは表面張力ぶんのしきい値 → 筋になって伸びる
 static const int ox[4]={1,0,1,-1},oy[4]={0,1,1,1};static const float il[4]={1,1,.7071f,.7071f};memset(wq,0,W*W*4);float tot=0;
 for(int y=2;y<W-2;y++)for(int x=2;x<W-2;x++){int i=y*W+x;float d=wd[i];float H=wh[i]+d-.008f*wm[i];
  for(int k=0;k<4;k++){int j=i+oy[k]*W+ox[k];float e=wd[j];if(d<2e-5f&&e<2e-5f)continue;float Hj=wh[j]+e-.008f*wm[j];float df=H-Hj;int src=df>0?i:j,dst=df>0?j:i;float a=fabsf_(df),ds=wd[src];if(ds<2e-5f)continue;float th=wd[dst]>4e-4f?0.f:mix_(wm[dst]);if(a<=th)continue;float q=mn((a-th)*.22f*cl(ds*260.f)*il[k],ds*.115f);float g=q*il[k];if(df>0){wq[i]-=q;wq[j]+=q;}else{wq[i]+=q;wq[j]-=q;g=-g;}/* 流れの向きと速さ */ wfx[i]+=g*ox[k];wfy[i]+=g*oy[k];wfx[j]+=g*ox[k];wfy[j]+=g*oy[k];}}
 for(int i=0;i<W*W;i++){float q=wq[i];wv[i]=wv[i]*.93f+fabsf_(q)*.07f;wfx[i]*=.95f;wfy[i]*=.95f;float d=mx(wd[i]+q,0);if(d>0){wm[i]=mn(wm[i]+dt*(d>6e-4f?.55f:.10f)*cl(d*400.f),1.f);d-=dt*(.000012f+d*.0012f);if(d<0)d=0;}wd[i]=d;tot+=d;}
 return tot*cell*cell;}
EX void waterSoak(float dt){ // 湿りのにじみ（融けた地面の輪郭をなめらかに広げる）
 for(int y=2;y<W-2;y++)for(int x=2;x<W-2;x++){int i=y*W+x;float a=(wm[i-1]+wm[i+1]+wm[i-W]+wm[i+W])*.25f;if(a>wm[i])wm[i]+=(a-wm[i])*mn(dt*.9f,.5f);}}
EX void toHalf(const float*a,int n,unsigned short*o){for(int i=0;i<n;i++){union{float f;u32 u;}v;v.f=a[i];int e=(int)(v.u>>23&255)-112;u32 m=v.u&0x7fffff,s=v.u>>16&0x8000;o[i]=e<=0?(e<-10?s:s|((m|0x800000)>>(14-e))):e>=31?s|0x7bff:s|(e<<10)|(m>>13);}}
// 溶けた範囲(wm)は描画用に約2マス分ならす: 溶けている最中は境目が1マスで切り立ち、雪の縁が三角のギザギザになるため
EX void packWater(unsigned short*o){for(int it=0;it<2;it++){/* 2回ならして角を丸め、下で勾配だけ元の急さへ戻す: 溶け始めの細い流れの先が、角ばった裂け目に見えない */for(int y=0;y<W;y++){const float*a=(it?wb2:wm)+y*W;float*b=wb1+y*W;b[0]=a[0];b[1]=a[1];b[W-2]=a[W-2];b[W-1]=a[W-1];for(int x=2;x<W-2;x++)b[x]=(a[x-2]+a[x+2])*.0625f+(a[x-1]+a[x+1])*.25f+a[x]*.375f;}for(int y=0;y<W;y++){const float*a=wb1+y*W;float*b=wb2+y*W;if(y<2||y>W-3){for(int x=0;x<W;x++)b[x]=a[x];}else for(int x=0;x<W;x++)b[x]=(a[x-2*W]+a[x+2*W])*.0625f+(a[x-W]+a[x+W])*.25f+a[x]*.375f;}}for(int i=0;i<W*W;i++)wb2[i]=cl(.45f+(wb2[i]-.45f)*1.34f);
 for(int i=0;i<W*W;i++){int x=i%W,y=i/W;float d=wd[i];if(x&&y&&x<W-1&&y<W-1)d=d*.25f+(wd[i-1]+wd[i+1]+wd[i-W]+wd[i+W])*.125f+(wd[i-W-1]+wd[i-W+1]+wd[i+W-1]+wd[i+W+1])*.0625f;float v[4]={d,wb2[i],mn(wv[i]*900.f,1.f),wsd[i]};toHalf(v,4,o+i*4);}}
EX void packFlow(unsigned short*o){for(int y=1;y<W-1;y++)for(int x=1;x<W-1;x++){int i=y*W+x;float a=0,b=0,s=0;for(int m=-1;m<=1;m++)for(int l=-1;l<=1;l++){int j=i+m*W+l;float k=(m?1.f:2.f)*(l?1.f:2.f)*(wd[j]>1e-4f?1.f:0.f);s+=k;a+=wfx[j]*k;b+=wfy[j]*k;}float d=s>0?1.f/(s*(wd[i]*2.f+.003f)):0.f;float v[2]={a*d,b*d};float l=sq(v[0]*v[0]+v[1]*v[1]);if(l>1){v[0]/=l;v[1]/=l;}toHalf(v,2,o+i*2);}} // 流速（水深で割った流量。最大1）
// ---------- (3) スカートの布: XPBD。列=周方向(環状) 行=縦。行0は腰に固定
static int CC,CR;static float*cx,*cp,*cv,*rw,*rl_,*pinT;static float cdir=1;
EX float* clothInit(int c,int r){CC=c;CR=r;cx=(float*)alloc(c*r*12);cp=(float*)alloc(c*r*12);cv=(float*)alloc(c*r*12);rw=(float*)alloc(r*4);rl_=(float*)alloc(4*16);pinT=(float*)alloc(c*12);return cx;}
EX float* clothRestW(){return rw;}EX float* clothPin(){return pinT;}EX float* clothV(){return cv;}
static inline void con(int a,int b,float L,float al,float wa,float wb,bool only){float*A=cp+a*3,*B=cp+b*3;float x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2];float l=sq(x*x+y*y+z*z)+1e-9f;float C=l-L;if(only&&C<0)return;float w=wa+wb;if(w<=0)return;float s=C/(l*(w+al));x*=s;y*=s;z*=s;A[0]+=x*wa;A[1]+=y*wa;A[2]+=z*wa;B[0]-=x*wb;B[1]-=y*wb;B[2]-=z*wb;}
// col: 胴の円錐 {中心x,z, 腰半径, 裾半径, 腰y, 裾y, 前後の比}, 以降は球 {x,y,z,r}×ns  rest: 縦の間隔, 床y
EX void clothStep(float dt,int sub,float rv,float floorY,const float*K,const float*sp,int ns,const float*wind){{float s=0;for(int c=0;c<CC;c++){const float*A=pinT+c*3,*B=pinT+((c+1)%CC)*3;s+=(A[0]-K[0])*(B[2]-K[1])-(A[2]-K[1])*(B[0]-K[0]);}cdir=s<0?1.f:-1.f;}int n=CC*CR;float h=dt/sub;float dmp=1-mn(1.6f*h,.5f);
 for(int s=0;s<sub;s++){float ap=(s+1.f)/sub;
  for(int i=0;i<CC;i++)for(int k=0;k<3;k++){cx[i*3+k]+=(pinT[i*3+k]-cx[i*3+k])*(1.f/(sub-s));cp[i*3+k]=cx[i*3+k];}(void)ap;
  for(int i=CC;i<n;i++){float*v=cv+i*3;float f=(float)(i/CC)/CR;v[1]-=9.8f*h;v[0]=(v[0]+wind[0]*h*f)*dmp;v[1]*=dmp;v[2]=(v[2]+wind[2]*h*f)*dmp;for(int k=0;k<3;k++)cp[i*3+k]=cx[i*3+k]+v[k]*h;}
  float ih=1/(h*h);float aB=2.2e-7f*ih,aS=6e-7f*ih,aBv=1.2e-7f*ih;
  for(int r=1;r<CR;r++){float w0=r==1?0.f:1.f;int a=(r-1)*CC,b=r*CC;for(int c=0;c<CC;c++)con(a+c,b+c,rv,0,w0,1,false);
   float L=rw[r];for(int c=0;c<CC;c+=2)con(b+c,b+(c+1)%CC,L,0,1,1,false);for(int c=1;c<CC;c+=2)con(b+c,b+(c+1)%CC,L,0,1,1,false);
   float D=sq(rv*rv+(rw[r]+rw[r-1])*(rw[r]+rw[r-1])*.25f);for(int c=0;c<CC;c++){con(a+c,b+(c+1)%CC,D,aS,w0,1,false);con(b+c,a+(c+1)%CC,D,aS,1,w0,false);}
   for(int c=0;c<CC;c++)con(b+c,b+(c+3)%CC,L*3.f*.985f,aB*3.f,1,1,false);
   if(r>1)for(int c=0;c<CC;c++)con((r-2)*CC+c,b+c,rv*2,aBv,r==2?0.f:1.f,1,false);}
  for(int i=CC;i<n;i++){float*p=cp+i*3;float t=cl((K[4]-p[1])/(K[4]-K[5]));float R=K[2]+(K[3]-K[2])*sq(t)*(.55f+.45f*t);float ox=K[0]+K[7]*t*t,oz=K[1]+K[8]*t*t;/*中の輪骨は裾ほど遅れて振れる*/float x=p[0]-ox,z=(p[2]-oz)/K[6];float d=sq(x*x+z*z)+1e-6f;if(d<R){float q=R/d;float nx=x*q,nz=z*q*K[6];float fr=.25f;p[0]=ox+nx;p[2]=oz+nz;p[1]+=(cx[i*3+1]-p[1])*fr*.3f;}
   for(int j=0;j<ns;j++){const float*S=sp+j*4;float a=p[0]-S[0],b=p[1]-S[1],c=p[2]-S[2];float l=sq(a*a+b*b+c*c)+1e-6f;if(l<S[3]){float q=(S[3]-l)/l;p[0]+=a*q;p[1]+=b*q;p[2]+=c*q;}}
   if(p[1]<floorY){p[1]=floorY;float f=.35f;p[0]+=(cx[i*3]-p[0])*f;p[2]+=(cx[i*3+2]-p[2])*f;}}
  // 折れ返り防止: どの段でも、腰から見た列の並び順（方位）を必ず保つ。逆転・詰まりは接線方向へ押し広げる
  {float ma=6.2831853f/CC*.30f;for(int r=1;r<CR;r++)for(int it=0;it<3;it++){float worst=0;for(int c0=0;c0<CC;c0++){int c=(it&1)?CC-1-c0:c0;float*A=cp+(r*CC+c)*3,*B=cp+(r*CC+(c+1)%CC)*3;float ax=A[0]-K[0],az=A[2]-K[1],bx=B[0]-K[0],bz=B[2]-K[1];float mx_=ax+bx,mz=az+bz,l=sq(mx_*mx_+mz*mz)+1e-6f;float tx=mz/l*cdir,tz=-mx_/l*cdir;float need=ma*l*.5f-((bx-ax)*tx+(bz-az)*tz);if(need>0){need*=.5f;worst=mx(worst,need);A[0]-=tx*need;A[2]-=tz*need;B[0]+=tx*need;B[2]+=tz*need;}}if(worst<1e-4f)break;}}
  float iv=1/h;for(int i=CC*3;i<n*3;i++){float v=(cp[i]-cx[i])*iv;cv[i]=mn(mx(v,-4.f),4.f);cx[i]=cp[i];}}}
