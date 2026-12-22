// 実行時WASM: (1)彫刻の溶け変形＋法線 (2)床の薄膜水流 (3)スカートの布(XPBD)
// clang --target=wasm32 -O3 -msimd128 -nostdlib  （ライブラリ無しで完結）
#define EX extern "C" __attribute__((visibility("default")))
typedef unsigned char u8;typedef unsigned int u32;typedef __SIZE_TYPE__ usz;
extern "C" void* memset(void*d,int c,usz n){u8*p=(u8*)d;while(n--)*p++=(u8)c;return d;}
extern "C" void* memcpy(void*d,const void*s,usz n){u8*a=(u8*)d;const u8*b=(const u8*)s;while(n--)*a++=*b++;return d;}
extern u8 __heap_base;static usz top=0;
EX void* alloc(usz n){if(!top)top=((usz)&__heap_base+15)&~(usz)15;usz p=top;top=(top+n+15)&~(usz)15;usz need=(top+65535)>>16,cur=__builtin_wasm_memory_size(0);if(need>cur&&__builtin_wasm_memory_grow(0,need-cur)==(usz)-1)return 0;memset((void*)p,0,n);return (void*)p;}
static inline float sq(float x){return __builtin_sqrtf(x);}static inline float fabsf_(float x){return __builtin_fabsf(x);}static inline float mn(float a,float b){return a<b?a:b;}static inline float mx(float a,float b){return a>b?a:b;}static inline float cl(float x){return mn(mx(x,0),1);}
static inline float mix_(float m){return .0034f-.0026f*m;}static u32 seed=1;static inline float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed&0xffffff)/16777216.f;}
// ---------- (1) 溶け
struct Melt{int n,t;float*p0,*ps,*c,*D,*o;u32*ix;float*m,*pos,*nor,*wet;float sink,melted;int active;float maxY;float*tmp;float floorY,fig;};static Melt M[4];
EX Melt* meltInit(int k,int n,int t){Melt&a=M[k];a.n=n;a.t=t;a.p0=(float*)alloc(n*12);a.ps=(float*)alloc(n*12);a.c=(float*)alloc(n*12);a.D=(float*)alloc(n*4);a.o=(float*)alloc(n*4);a.ix=(u32*)alloc(t*12);a.m=(float*)alloc(n*4);a.pos=(float*)alloc(n*12);a.nor=(float*)alloc(n*12);a.wet=(float*)alloc(n*8);a.tmp=(float*)alloc(n*4);a.sink=0;a.melted=0;a.active=0;return &a;}
// 熱源: hx[] = {x,y,z,半径,速さ(m/s)} 局所座標。返り値=今回溶けた量（体積の目安, m^3相当）
EX float meltStep(int k,float dt,const float*hx,int nh,float ambient){Melt&a=M[k];float dv=0;double acc=0;int n=a.n;const float*p=a.pos;float*m=a.m;const float*D=a.D;
 for(int i=0;i<n;i++){float x=p[i*3],y=p[i*3+1],z=p[i*3+2];float r=ambient;for(int h=0;h<nh;h++){const float*H=hx+h*5;float dx=x-H[0],dy=y-H[1],dz=z-H[2];float d2=dx*dx+dy*dy*.7f+dz*dz,R=H[3];float q=1-d2/(R*R);q=mx(q,0);r+=H[4]*q*q*(3-2*q);}
  float lim=D[i]*1.02f+.004f;float o=m[i],v=mn(o+r*dt,lim);m[i]=v;dv+=(v-o);acc+=v/lim;}
 // 熱の伝わり: 溶け量の割合を隣どうしでならす（細い所だけ先に消えて棘になるのを防ぐ）。全体の平均から大きく遅れた所は追いつく
 {float*T=a.tmp;const u32*I=a.ix;for(int i=0;i<n;i++)T[i]=0;for(int i=0;i<n;i++)a.wet[i*2+1]=m[i]/D[i];const float*r=a.wet+1;float*o=a.o;if(o[0]==0){for(int t=0;t<a.t*3;t++)o[I[t]]+=2;for(int i=0;i<n;i++)o[i]=o[i]>0?1/o[i]:0;}for(int t=0;t<a.t;t++){u32 A=I[t*3],B=I[t*3+1],C=I[t*3+2];float x=r[A*2],y=r[B*2],z=r[C*2];T[A]+=y+z;T[B]+=x+z;T[C]+=x+y;}for(int i=0;i<n;i++){float v=T[i]*o[i];m[i]+=(v*D[i]-m[i])*.55f*(o[i]>0?1.f:0.f);float lo=(a.melted-.15f)*D[i];if(m[i]<lo)m[i]+=(lo-m[i])*mn(1.f,dt*2.5f);}}
 a.melted=(float)(acc/n);return dv*2.2e-4f;}
// 形の更新: 細部→なめらか版→中軸 へ。全体は台座の溶けに合わせて沈む（浮いて見えない）
EX void meltShape(int k){Melt&a=M[k];int n=a.n;float mb=0;int nb=0;for(int i=0;i<n;i+=7)if(a.p0[i*3+1]<a.maxY){mb+=cl(a.m[i]/(a.D[i]+.004f));nb++;}
 float b=nb?mb/nb:0;float tgt=cl((b-.12f)/.80f);tgt=tgt*tgt*(3-2*tgt)*.985f;a.sink+=(tgt-a.sink)*.12f;float sy=1-a.sink,wx=1+.16f*a.sink;float fl=cl((a.sink-.42f)/.55f);fl=fl*fl*(3-2*fl);
 const float*p0=a.p0,*ps=a.ps,*c=a.c;float*P=a.pos;
 // 台の上の像: 先端は付け根へ縮みながら、全体はろうのように台へ沈む（頂点ごとにばらばらに縮めると膜や板が残るため、沈み方は像でひとつ）
 const float F=a.floorY;float fs=0;int nf=0;for(int i=0;i<n;i+=5)if(p0[i*3+1]>F+.05f){fs+=cl(a.m[i]/a.D[i]);nf++;}float ft=nf?cl((fs/nf-.14f)/.80f):0;ft=ft*sq(ft);a.fig+=(ft-a.fig)*.15f;const float fg=a.fig;
 for(int i=0;i<n;i++){float s=cl(a.m[i]/a.D[i]);float q=cl(s*2.0f);q=q*q*(3-2*q);float e=s*s*(.45f+.55f*s);float u=1-q;float fk=cl((p0[i*3+1]-F)*7.f),ee=e+(s*(.30f+.28f*s)-e)*fk,xk=1-.42f*fg*fk;for(int j=0;j<3;j++){float v=p0[i*3+j]*u+ps[i*3+j]*q;v+=(c[i*3+j]-v)*ee;if(j==1){if(v>F)v=F-.05f*fg+(v-F)*(1-fg);}else v*=xk;P[i*3+j]=v*(j==1?sy:wx);}if(fl>0){float x=P[i*3],z=P[i*3+2],r=sq(x*x+z*z)+1e-5f,c=x/r,d=z/r;float w=1+.16f*(3*c-4*c*c*c)+.11f*(d*(16*d*d*d*d-20*d*d+5))+.07f*(2*c*d);float k=1-fl*(.30f+.16f*w)-fl*.22f*cl((r-.72f)*2.2f);P[i*3]=x*k*(1-fl*.10f*(1-w)*3);P[i*3+2]=z*k*(1+fl*.10f*(1-w)*3);}a.wet[i*2]=cl(a.m[i]*55.f);a.wet[i*2+1]=s;}
 float*N=a.nor;memset(N,0,n*12);const u32*I=a.ix;for(int t=0;t<a.t;t++){u32 A=I[t*3]*3,B=I[t*3+1]*3,C=I[t*3+2]*3;float ax=P[B]-P[A],ay=P[B+1]-P[A+1],az=P[B+2]-P[A+2],bx=P[C]-P[A],by=P[C+1]-P[A+1],bz=P[C+2]-P[A+2];float x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;N[A]+=x;N[A+1]+=y;N[A+2]+=z;N[B]+=x;N[B+1]+=y;N[B+2]+=z;N[C]+=x;N[C+1]+=y;N[C+2]+=z;}
 for(int i=0;i<n;i++){float x=N[i*3],y=N[i*3+1],z=N[i*3+2];float l=1/sq(x*x+y*y+z*z+1e-20f);N[i*3]=x*l;N[i*3+1]=y*l;N[i*3+2]=z*l;}}
// 光線に最も近い生きた頂点（幼児向けに当たりを太くする）。返り値=頂点番号 / 距離は out
EX int meltPick(int k,float ox,float oy,float oz,float dx,float dy,float dz,float rad,float*out){Melt&a=M[k];float best=1e9;int bi=-1;for(int i=0;i<a.n;i++){if(a.wet[i*2+1]>.97f)continue;float x=a.pos[i*3]-ox,y=a.pos[i*3+1]-oy,z=a.pos[i*3+2]-oz;float t=x*dx+y*dy+z*dz;float d2=x*x+y*y+z*z-t*t;if(d2>rad*rad)continue;float s=t+sq(d2)*3.5f;if(s<best){best=s;bi=i;}}out[0]=best;return bi;}
// 溶けている頂点を無作為に選ぶ（しずくの出所）
EX int meltDripSite(int k,u32 sd){Melt&a=M[k];seed=sd|1;for(int j=0;j<40;j++){int i=(int)(rnd()*a.n);float s=a.wet[i*2+1];if(a.wet[i*2]>.3f&&s<.93f&&a.pos[i*3+1]>.10f&&a.nor[i*3+1]<.25f)return i;}return -1;}
// ---------- (2) 床の水（薄膜・毛管しきい値つき。N×N）
static int W;static float*wh,*wd,*wm,*wq,*wv,*wsd;static float cell;
EX float* waterInit(int n,float cs){W=n;cell=cs;wh=(float*)alloc(n*n*4);wd=(float*)alloc(n*n*4);wm=(float*)alloc(n*n*4);wq=(float*)alloc(n*n*4);wv=(float*)alloc(n*n*4);wsd=(float*)alloc(n*n*4);return wh;}
EX float* waterD(){return wd;}EX float* waterM(){return wm;}EX float* waterV(){return wv;}EX float* waterS(){return wsd;}
EX void waterAdd(float cx,float cy,float r,float vol){ // 体積[m^3]を円盤に
 int R=(int)(r)+1,ix=(int)cx,iy=(int)cy;float s=0;for(int p=0;p<2;p++)for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int x=ix+i,y=iy+j;if(x<2||y<2||x>=W-2||y>=W-2)continue;float q=1-(i*i+j*j)/(r*r);if(q<=0)continue;if(!p)s+=q;else wd[y*W+x]+=vol*q/s/(cell*cell);}}
EX float waterStep(float dt){ // 8近傍へ水位差で流す。乾いた雪へは表面張力ぶんのしきい値 → 筋になって伸びる
 static const int ox[4]={1,0,1,-1},oy[4]={0,1,1,1};static const float il[4]={1,1,.7071f,.7071f};memset(wq,0,W*W*4);float tot=0;
 for(int y=2;y<W-2;y++)for(int x=2;x<W-2;x++){int i=y*W+x;float d=wd[i];float H=wh[i]+d-.008f*wm[i];
  for(int k=0;k<4;k++){int j=i+oy[k]*W+ox[k];float e=wd[j];if(d<2e-5f&&e<2e-5f)continue;float Hj=wh[j]+e-.008f*wm[j];float df=H-Hj;int src=df>0?i:j,dst=df>0?j:i;float a=fabsf_(df),ds=wd[src];if(ds<2e-5f)continue;float th=wd[dst]>4e-4f?0.f:mix_(wm[dst]);if(a<=th)continue;float q=mn((a-th)*.22f*cl(ds*260.f)*il[k],ds*.115f);if(df>0){wq[i]-=q;wq[j]+=q;}else{wq[i]+=q;wq[j]-=q;}}}
 for(int i=0;i<W*W;i++){float q=wq[i];wv[i]=wv[i]*.93f+fabsf_(q)*.07f;float d=mx(wd[i]+q,0);if(d>0){wm[i]=mn(wm[i]+dt*(d>6e-4f?.55f:.10f)*cl(d*400.f),1.f);d-=dt*(.000012f+d*.0012f);if(d<0)d=0;}wd[i]=d;tot+=d;}
 return tot*cell*cell;}
EX void waterSoak(float dt){ // 湿りのにじみ（融けた地面の輪郭をなめらかに広げる）
 for(int y=2;y<W-2;y++)for(int x=2;x<W-2;x++){int i=y*W+x;float a=(wm[i-1]+wm[i+1]+wm[i-W]+wm[i+W])*.25f;if(a>wm[i])wm[i]+=(a-wm[i])*mn(dt*.9f,.5f);}}
EX void toHalf(const float*a,int n,unsigned short*o){for(int i=0;i<n;i++){union{float f;u32 u;}v;v.f=a[i];int e=(int)(v.u>>23&255)-112;u32 m=v.u&0x7fffff,s=v.u>>16&0x8000;o[i]=e<=0?(e<-10?s:s|((m|0x800000)>>(14-e))):e>=31?s|0x7bff:s|(e<<10)|(m>>13);}}
EX void packWater(unsigned short*o){for(int i=0;i<W*W;i++){int x=i%W,y=i/W;float d=wd[i];if(x&&y&&x<W-1&&y<W-1)d=d*.25f+(wd[i-1]+wd[i+1]+wd[i-W]+wd[i+W])*.125f+(wd[i-W-1]+wd[i-W+1]+wd[i+W-1]+wd[i+W+1])*.0625f;float v[4]={d,wm[i],mn(wv[i]*900.f,1.f),wsd[i]};toHalf(v,4,o+i*4);}}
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
  for(int i=CC;i<n;i++){float*p=cp+i*3;float t=cl((K[4]-p[1])/(K[4]-K[5]));float R=K[2]+(K[3]-K[2])*sq(t)*(.55f+.45f*t);float x=p[0]-K[0],z=(p[2]-K[1])/K[6];float d=sq(x*x+z*z)+1e-6f;if(d<R){float q=R/d;float nx=x*q,nz=z*q*K[6];float fr=.25f;p[0]+=(K[0]+nx-p[0]);p[2]+=(K[1]+nz-p[2]);p[1]+=(cx[i*3+1]-p[1])*fr*.3f;}
   for(int j=0;j<ns;j++){const float*S=sp+j*4;float a=p[0]-S[0],b=p[1]-S[1],c=p[2]-S[2];float l=sq(a*a+b*b+c*c)+1e-6f;if(l<S[3]){float q=(S[3]-l)/l;p[0]+=a*q;p[1]+=b*q;p[2]+=c*q;}}
   if(p[1]<floorY){p[1]=floorY;float f=.35f;p[0]+=(cx[i*3]-p[0])*f;p[2]+=(cx[i*3+2]-p[2])*f;}}
  // 折れ返り防止: どの段でも、腰から見た列の並び順（方位）を必ず保つ。逆転・詰まりは接線方向へ押し広げる
  {float ma=6.2831853f/CC*.30f;for(int r=1;r<CR;r++)for(int it=0;it<3;it++){float worst=0;for(int c0=0;c0<CC;c0++){int c=(it&1)?CC-1-c0:c0;float*A=cp+(r*CC+c)*3,*B=cp+(r*CC+(c+1)%CC)*3;float ax=A[0]-K[0],az=A[2]-K[1],bx=B[0]-K[0],bz=B[2]-K[1];float mx_=ax+bx,mz=az+bz,l=sq(mx_*mx_+mz*mz)+1e-6f;float tx=mz/l*cdir,tz=-mx_/l*cdir;float need=ma*l*.5f-((bx-ax)*tx+(bz-az)*tz);if(need>0){need*=.5f;worst=mx(worst,need);A[0]-=tx*need;A[2]-=tz*need;B[0]+=tx*need;B[2]+=tz*need;}}if(worst<1e-4f)break;}}
  float iv=1/h;for(int i=CC*3;i<n*3;i++){float v=(cp[i]-cx[i])*iv;cv[i]=mn(mx(v,-4.f),4.f);cx[i]=cp[i];}}}
