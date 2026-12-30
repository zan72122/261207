// water.cpp : particle water for the game (position based fluid), one thread, no libraries, no allocation after init.
// The ground is a height field that may change at any time (digging, stones, gates), the wheel is a rigid body turned by the particles.
// Built twice from this file: WebAssembly for the game (build.sh), native for the level tests (tools/leveltest.sh).
#include <stdint.h>
#include <stddef.h>
#ifdef __wasm__
#define EX(n) extern "C" __attribute__((export_name(#n)))
extern "C" void* memset(void*d,int c,size_t n){__builtin_memset(d,c,n);return d;}
extern "C" void* memcpy(void*d,const void*s,size_t n){__builtin_memcpy(d,s,n);return d;}
#else
#define EX(n) extern "C"
#include <string.h>
#endif
#define CAP 20000
#define MAXN 26          // pairs stored once, so 26 means up to ~52 neighbours
#define GX 400
#define GY 160
typedef float v4 __attribute__((vector_size(16)));
static inline float fsqrt(float a){return __builtin_sqrtf(a);} static inline float fmin_(float a,float b){return a<b?a:b;} static inline float fmax_(float a,float b){return a>b?a:b;} static inline float fabs_(float a){return __builtin_fabsf(a);} static inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float ffloor(float a){return __builtin_floorf(a);}
static float fcos(float x){const float P=6.2831853f;x-=P*ffloor(x/P+.5f);float s=1;if(x<0)x=-x;if(x>1.5707963f){x=3.1415927f-x;s=-1;}float y=x*x;return s*(1-y*(.5f-y*(.0416666f-y*(.0013888f-y*.0000248f))));} static float fsin(float x){return fcos(x-1.5707963f);}
// ---- state
static v4 X[CAP],P[CAP],Vv[CAP],T1[CAP],T2[CAP],D[CAP]; static float lam[CAP],rho[CAP],gr2[CAP]; static uint16_t nb[CAP][MAXN]; static uint8_t nn[CAP]; static uint16_t kind[CAP],kind2[CAP]; /* a number that stays with the particle */ static int limit_=CAP-64; EX(limit) void limit(int n){limit_=n<CAP-64?n:CAP-64;} static float air[CAP],air2[CAP]; static uint8_t deg[CAP];
static int N=0; static float d_=.09f,h_=.18f,ih_,rho0,irho0,scl; static int seed=1;
static float H[GX*GY]; static int nx=0,ny=0; static float gc=.1f,igc=10.f; // ground: height at grid nodes
static int32_t* cs; static int cx_,cy_,cz_; static float zlo=-1.2f; static int32_t cellStart[1<<20]; static int32_t cid[CAP];
static float WB[65],WG[65]; // density and slope of the half space of ground, by distance
struct Emit{float x,y,z,r,vx,vy,vz,rate,acc;}; static Emit em[4]; static float sinkBox[8][6]; static float push_[8]; static float stat[32];
static float wh[12]; // wheel: cx cy cz R Ri halfwidth nb omega angle inertia load on
static float out_[CAP*8]; static float surf[GX*GY*4]; static float sw[GX*GY],sz[GX*GY],sm[GX*GY],su[GX*GY],sv_[GX*GY],sf[GX*GY],tmp1[GX*GY],tmp2[GX*GY],hist[GX*GY],histM[GX*GY];
static uint32_t rs=12345; static float rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs&0xffffff)/16777216.f;}
static inline float W(float q){float a=1-q;return a*a*a;} // spiky, q=r/h
EX(ground) float* ground(){return H;} EX(surface_ptr) float* surface_ptr(){return surf;} EX(out_ptr) float* out_ptr(){return out_;} EX(stat_ptr) float* stat_ptr(){return stat;} EX(count) int count(){return N;} EX(wheel_ptr) float* wheel_ptr(){return wh;} EX(pos_ptr) float* pos_ptr(){return (float*)X;} EX(vel_ptr) float* vel_ptr(){return (float*)Vv;}
EX(init) void init(int nx1,int ny1,float cell,float d){nx=nx1;ny=ny1;gc=cell;igc=1/cell;d_=d;h_=2.05f*d;ih_=1/h_;N=0;
  float s=0;int R=3;for(int i=-R;i<=R;i++)for(int j=-R;j<=R;j++)for(int k=-R;k<=R;k++){float r=fsqrt(i*i+j*j+k*k)*d;if(r<h_)s+=W(r*ih_);}rho0=s;irho0=1/s;
  // half space of ground: sum over a fine lattice, normalised to one particle per d^3
  const int F=12;float a=h_/F;for(int t=0;t<=64;t++){float dist=h_*t/64.f;float q=0;for(int i=-F;i<=F;i++)for(int j=-F;j<=F;j++)for(int k=0;k<F;k++){float z=dist+(k+.5f)*a;float r=fsqrt((i*i+j*j)*a*a+z*z);if(r<h_)q+=W(r*ih_);}WB[t]=q*a*a*a/(d*d*d)*irho0;}
  for(int t=0;t<=64;t++){int a0=t>0?t-1:0,b0=t<64?t+1:64;WG[t]=(WB[b0]-WB[a0])/((b0-a0)*h_/64.f);}
  cx_=(int)(nx*gc*ih_)+2;cy_=(int)(ny*gc*ih_)+2;cz_=(int)(7.5f*ih_)+2;cs=cellStart;if((long)cx_*cy_*cz_+2>(1<<20))cz_=((1<<20)-2)/(cx_*cy_);for(int i=0;i<4;i++){em[i].rate=0;em[i].acc=0;}for(int i=0;i<8;i++)for(int k=0;k<6;k++)sinkBox[i][k]=0;for(int i=0;i<GX*GY;i++){hist[i]=0;histM[i]=0;}wh[11]=0;push_[7]=0;}
EX(emitter) void emitter(int i,float x,float y,float z,float r,float vx,float vy,float vz,float rate){em[i]={x,y,z,r,vx,vy,vz,rate,em[i].acc};}
EX(sink) void sink(int i,float x0,float y0,float z0,float x1,float y1,float z1){float*s=sinkBox[i];s[0]=x0;s[1]=y0;s[2]=z0;s[3]=x1;s[4]=y1;s[5]=z1;}
EX(push) void push(float x,float y,float z,float vx,float vy,float vz,float r,float on){float*p=push_;p[0]=x;p[1]=y;p[2]=z;p[3]=vx;p[4]=vy;p[5]=vz;p[6]=r;p[7]=on;}
EX(add) int add(float x,float y,float z,float vx,float vy,float vz,int k){if(N>=CAP)return 0;X[N]=(v4){x,y,z,0};Vv[N]=(v4){vx,vy,vz,0};kind[N]=(uint16_t)(rnd()*65535.f);(void)k;air[N]=0;N++;return 1;}
EX(wheel) void wheel(float x,float y,float z,float R,float Ri,float hw,int n,float inertia,float load){wh[0]=x;wh[1]=y;wh[2]=z;wh[3]=R;wh[4]=Ri;wh[5]=hw;wh[6]=n;wh[9]=inertia;wh[10]=load;wh[11]=1;}
// take up to n particles near a place out of the water; returns how many
EX(scoop) int scoop(float x,float y,float z,float r,int n){int c=0;for(int i=0;i<N&&c<n;){float dx=X[i][0]-x,dy=X[i][1]-y,dz=X[i][2]-z;if(dx*dx+dy*dy+dz*dz<r*r){N--;X[i]=X[N];Vv[i]=Vv[N];kind[i]=kind[N];air[i]=air[N];c++;}else i++;}return c;}
static inline void gsample(float x,float y,float&h,float&hx,float&hy){float u=clampf(x*igc,0,nx-1.001f),v=clampf(y*igc,0,ny-1.001f);int i=(int)u,j=(int)v;float a=u-i,b=v-j;const float*p=H+j*nx+i;float p0=p[0],p1=p[1],p2=p[nx],p3=p[nx+1];h=(p0*(1-a)+p1*a)*(1-b)+(p2*(1-a)+p3*a)*b;hx=((p1-p0)*(1-b)+(p3-p2)*b)*igc;hy=((p2-p0)*(1-a)+(p3-p1)*a)*igc;}
EX(height) float height(float x,float y){float h,a,b;gsample(x,y,h,a,b);return h;}
// signed distance to the ground (small slopes exact, cliffs approximate) and its normal
static inline float gdist(v4 p,v4&n){float h,a,b;gsample(p[0],p[1],h,a,b);float il=1/fsqrt(1+a*a+b*b);n=(v4){-a*il,-b*il,il,0};return (p[2]-h)*il;}
// ---- ground that changes: B = dug ground, B0 = untouched ground, S = how deep each place may be dug. H = B with stones and gates on top
static float B[GX*GY],B0[GX*GY],Sd[GX*GY]; struct Stone{float x,y,r,h,on;}; static Stone st_[16]; struct Gate{float x,y,ax,ay,hl,hw,top,on;}; static Gate gt[4]; static int dirty[4];
EX(base_ptr) float* base_ptr(){return B0;} EX(soft_ptr) float* soft_ptr(){return Sd;} EX(dug_ptr) float* dug_ptr(){return B;} EX(dirty_ptr) int* dirty_ptr(){return dirty;}
EX(compose) void compose(float x0,float y0,float x1,float y1){int a=(int)clampf(x0*igc,0,nx-1),b=(int)clampf(y0*igc,0,ny-1),c=(int)clampf(x1*igc+1,0,nx-1),e=(int)clampf(y1*igc+1,0,ny-1);
  for(int j=b;j<=e;j++)for(int i=a;i<=c;i++)H[j*nx+i]=B[j*nx+i];
  for(int k=0;k<16;k++)if(st_[k].on>0){Stone&s=st_[k];float zb,p,q;{int ii=(int)clampf(s.x*igc+.5f,0,nx-1),jj=(int)clampf(s.y*igc+.5f,0,ny-1);zb=B[jj*nx+ii];(void)p;(void)q;}int i0=(int)((s.x-s.r)*igc),i1=(int)((s.x+s.r)*igc)+1,j0=(int)((s.y-s.r)*igc),j1=(int)((s.y+s.r)*igc)+1;for(int j=j0>b?j0:b;j<=j1&&j<=e;j++)for(int i=i0>a?i0:a;i<=i1&&i<=c;i++){float dx=(i*gc-s.x)/s.r,dy=(j*gc-s.y)/s.r,r2=dx*dx+dy*dy;if(r2>=1)continue;float z=zb+s.h*fsqrt(1-r2*r2);if(z>H[j*nx+i])H[j*nx+i]=z;}}
  for(int k=0;k<4;k++)if(gt[k].on>0){Gate&g=gt[k];for(int j=b;j<=e;j++)for(int i=a;i<=c;i++){float dx=i*gc-g.x,dy=j*gc-g.y;float u=dx*g.ax+dy*g.ay,v=-dx*g.ay+dy*g.ax;if(fabs_(u)<g.hl&&fabs_(v)<g.hw&&g.top>H[j*nx+i])H[j*nx+i]=g.top;}}
  if(dirty[2]<dirty[0]){dirty[0]=a;dirty[1]=b;dirty[2]=c;dirty[3]=e;}else{if(a<dirty[0])dirty[0]=a;if(b<dirty[1])dirty[1]=b;if(c>dirty[2])dirty[2]=c;if(e>dirty[3])dirty[3]=e;}}
EX(ground_reset) void ground_reset(){for(int i=0;i<nx*ny;i++)B[i]=B0[i];for(int k=0;k<16;k++)st_[k].on=0;for(int k=0;k<4;k++)gt[k].on=0;dirty[0]=dirty[1]=0;dirty[2]=dirty[3]=-1;compose(0,0,nx*gc,ny*gc);}
EX(stone) void stone(int k,float x,float y,float r,float h,float on){Stone o=st_[k];st_[k]={x,y,r,h,on};if(o.on>0)compose(o.x-o.r-gc,o.y-o.r-gc,o.x+o.r+gc,o.y+o.r+gc);if(on>0)compose(x-r-gc,y-r-gc,x+r+gc,y+r+gc);}
EX(gate) void gate(int k,float x,float y,float ax,float ay,float hl,float hw,float top,float on){gt[k]={x,y,ax,ay,hl,hw,top,on};float r=hl+hw+gc;compose(x-r,y-r,x+r,y+r);}
// one touch of the shovel: a round trough whose floor follows the untouched ground; a little of the soil stays on the rim. returns the volume taken out
EX(dig) float dig(float x,float y,float r,float depth){float vol=0;float R=r*1.55f;int i0=(int)clampf((x-R)*igc,1,nx-2),i1=(int)clampf((x+R)*igc+1,1,nx-2),j0=(int)clampf((y-R)*igc,1,ny-2),j1=(int)clampf((y+R)*igc+1,1,ny-2);
  for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){int c=j*nx+i;float m=Sd[c];if(m<=0)continue;float dx=(i*gc-x)/r,dy=(j*gc-y)/r;float q=dx*dx+dy*dy;if(q<1){float w=1-q*q;float t=B0[c]-fmin_(m,depth)*fmin_(1.f,w*1.35f);if(t<B[c]){vol+=B[c]-t;B[c]=t;}}else if(q<2.4f&&B[c]>=B0[c]-.01f){float t=B0[c]+.045f*fmin_(1.f,m*8.f)*(1-(q-1)/1.4f);if(t>B[c])B[c]=t;}}
  compose(x-R,y-R,x+R,y+R);return vol*gc*gc;}
static float wtorque;
static inline void wheelHit(v4&p,v4 old,float dt){ // paddles and the two rims, as thin plates
  float dy=p[1]-wh[1],hw=wh[5];if(fabs_(dy)>hw+.12f)return;float dx=p[0]-wh[0],dz=p[2]-wh[2];float r=fsqrt(dx*dx+dz*dz);float R=wh[3],Ri=wh[4];if(r>R+d_*.3f||r<.05f)return;
  if(fabs_(dy)>hw){return;} float lim=hw-d_*.4f; if(dy>lim)p[1]=wh[1]+lim; if(dy<-lim)p[1]=wh[1]-lim;
  if(r<Ri+d_*.45f&&r>Ri*.5f){float k=(Ri+d_*.45f)/r;p[0]=wh[0]+dx*k;p[2]=wh[2]+dz*k;dx*=k;dz*=k;r=Ri+d_*.45f;}
  // angle by a fast atan2; paddles lean forward (bucket shape): offset grows with r
  float ang;{float ax=fabs_(dx),az=fabs_(dz);float mn=fmin_(ax,az),mx=fmax_(ax,az)+1e-9f;float a=mn/mx,s=a*a;float t=((-.0464964749f*s+.15931422f)*s-.327622764f)*s*a+a;if(az>ax)t=1.57079637f-t;if(dx<0)t=3.14159274f-t;if(dz<0)t=-t;ang=t;}
  int n=(int)wh[6];float st=6.2831853f/n;float lean=-.75f*(r-Ri)/(R-Ri+1e-6f)*st;float a=(ang-wh[8]-lean)/st;float f=a-ffloor(a+.5f); /* nearest paddle, -0.5..0.5 */float arc=f*st*r;float th=d_*.55f;
  if(fabs_(arc)<th){float s=arc>=0?1.f:-1.f;float mv=(th-fabs_(arc))*s; // move along the rim direction (counter-clockwise positive)
    float tx=-dz/r,tz=dx/r;p[0]+=tx*mv;p[2]+=tz*mv;wtorque-=mv*r/(dt*dt);}
}
EX(step) void step(float dt,int iters){
  // emitters
  for(int e=0;e<4;e++)if(em[e].rate>0){em[e].acc+=em[e].rate*dt;while(em[e].acc>=1){em[e].acc-=1;if(N<limit_){float a=rnd()*6.2831853f,r=em[e].r*fsqrt(rnd());add(em[e].x+r*fcos(a),em[e].y+r*fsin(a)*.45f,em[e].z+rnd()*d_,em[e].vx,em[e].vy,em[e].vz,0);stat[4]+=1;}}}
  // sinks
  float X1=(nx-1)*gc-.02f,Y1=(ny-1)*gc-.02f;
  for(int i=0;i<N;){v4 x=X[i];int k=0;for(int s=0;s<8;s++){float*b=sinkBox[s];if(b[3]>b[0]&&x[0]>b[0]&&x[0]<b[3]&&x[1]>b[1]&&x[1]<b[4]&&x[2]>b[2]&&x[2]<b[5]){k=1;stat[8+s]+=1;}}if(!(x[0]>.02f&&x[0]<X1&&x[1]>.02f&&x[1]<Y1&&x[2]>zlo&&x[2]<zlo+7.3f))k=1;if(k){N--;X[i]=X[N];Vv[i]=Vv[N];kind[i]=kind[N];air[i]=air[N];stat[5]+=1;}else i++;}
  v4 g=(v4){0,0,-9.81f*dt,0};
  for(int i=0;i<N;i++){v4 v=Vv[i]+g;if(push_[7]>0){v4 q=X[i]-(v4){push_[0],push_[1],push_[2],0};float r2=q[0]*q[0]+q[1]*q[1]+q[2]*q[2]*.5f,R=push_[6];if(r2<R*R){float w=(1-r2/(R*R))*push_[7];v+=(v4){(push_[3]-v[0])*w,(push_[4]-v[1])*w,(push_[5]-v[2])*w*(push_[5]!=0?1.f:0.f),0};}}
    float s2=v[0]*v[0]+v[1]*v[1]+v[2]*v[2];float lim=5.5f;if(s2>lim*lim)v*=lim/fsqrt(s2);Vv[i]=v;P[i]=X[i]+v*dt;}
  // sort by cell
  int nc=cx_*cy_*cz_;memset(cs,0,(nc+1)*4);for(int i=0;i<N;i++){int a=(int)clampf(P[i][0]*ih_,0,cx_-1),b=(int)clampf(P[i][1]*ih_,0,cy_-1),c=(int)clampf((P[i][2]-zlo)*ih_,0,cz_-1);int k=(b*cz_+c)*cx_+a;cid[i]=k;cs[k+1]++;}
  for(int k=0;k<nc;k++)cs[k+1]+=cs[k];
  {static int32_t fill[1<<20];memcpy(fill,cs,nc*4);for(int i=0;i<N;i++){int j=fill[cid[i]]++;T1[j]=X[i];T2[j]=P[i];D[j]=Vv[i];kind2[j]=kind[i];air2[j]=air[i];}memcpy(X,T1,N*16);memcpy(P,T2,N*16);memcpy(Vv,D,N*16);memcpy(kind,kind2,N*2);memcpy(air,air2,N*4);}
  // pairs (each once), a little wider than the kernel because the particles still move during the iterations
  float r2m=h_*h_*1.04f;int pairs=0;static float sx[CAP+4],sy[CAP+4],sz_[CAP+4];for(int i=0;i<N;i++){sx[i]=P[i][0];sy[i]=P[i][1];sz_[i]=P[i][2];}
  for(int i=0;i<N;i++){v4 p=P[i];int k0=cid[i];int a=(int)clampf(p[0]*ih_,0,cx_-1),b=(int)clampf(p[1]*ih_,0,cy_-1),c=(int)clampf((p[2]-zlo)*ih_,0,cz_-1);(void)k0;int a0=a>0?a-1:0,a1=a<cx_-1?a+1:cx_-1;int m=0;uint16_t*L=nb[i];v4 px={p[0],p[0],p[0],p[0]},py={p[1],p[1],p[1],p[1]},pz={p[2],p[2],p[2],p[2]};
    // only the rows after this particle: every pair is found once
    for(int q=4;q<9;q++){int bb=b+q/3-1,cc=c+q%3-1;if(bb<0||cc<0||bb>=cy_||cc>=cz_)continue;int row=(bb*cz_+cc)*cx_;int s=cs[row+a0],e=cs[row+a1+1];if(q==4)s=i+1;
      for(int j=s;j<e;j+=4){v4 X_,Y_,Z_;memcpy(&X_,sx+j,16);memcpy(&Y_,sy+j,16);memcpy(&Z_,sz_+j,16);X_-=px;Y_-=py;Z_-=pz;v4 r2=X_*X_+Y_*Y_+Z_*Z_;int nn_=e-j;for(int u=0;u<4;u++)if(r2[u]<r2m&&u<nn_&&m<MAXN)L[m++]=j+u;}}
    nn[i]=m;pairs+=m;}
  stat[1]=N?2.f*pairs/N:0;
  wtorque=0;float ek=0;
  for(int it=0;it<iters;it++){
    for(int i=0;i<N;i++){rho[i]=1.f;gr2[i]=0;D[i]=(v4){0,0,0,0};} // rho: self = W(0)=1
    // density and gradients
    static v4 G[CAP];for(int i=0;i<N;i++)G[i]=(v4){0,0,0,0};float k3=3*ih_*irho0;
    for(int i=0;i<N;i++){v4 p=P[i];v4 gi=(v4){0,0,0,0};float ri=0,g2=0;for(int k=0;k<nn[i];k++){int j=nb[i][k];v4 t=p-P[j];v4 s=t*t;float r2=s[0]+s[1]+s[2];if(r2>=h_*h_)continue;float r=fsqrt(r2)+1e-6f;float a=1-r*ih_;float a2=a*a;ri+=a2*a;rho[j]+=a2*a;float gm=k3*a2;v4 gv=t*(gm/r);gi+=gv;G[j]-=gv;g2+=gm*gm;gr2[j]+=gm*gm;}rho[i]+=ri;gr2[i]+=g2;G[i]+=gi;}
    // the ground is a half space of water: it holds the particles up and closes the kernel. lambda
    float emean=0;for(int i=0;i<N;i++){v4 n;float s=gdist(P[i],n);float wb=0,wg=0;if(s<h_){float t=clampf(s*ih_*64.f,0,64);int k=(int)t;if(k>63)k=63;float f=t-k;wb=WB[k]*(1-f)+WB[k+1]*f;wg=-(WG[k]*(1-f)+WG[k+1]*f);}
      float C=rho[i]*irho0+wb-1;T1[i]=n;air2[i]=s;if(C<0){lam[i]=0;T2[i][0]=0;continue;}emean+=C;v4 q=G[i]+n*wg;/* density grows towards the ground */q*=q;float s2=q[0]+q[1]+q[2]+gr2[i]+wg*wg;lam[i]=C/(s2+3.f*irho0*ih_*ih_*8.f);T2[i][0]=wg;}
    if(it==iters-1)stat[2]=N?emean/N:0;
    for(int i=0;i<N;i++){v4 p=P[i];float li=lam[i];v4 di=(v4){0,0,0,0};for(int k=0;k<nn[i];k++){int j=nb[i][k];float l=li+lam[j];if(l==0)continue;v4 t=p-P[j];v4 s=t*t;float r2=s[0]+s[1]+s[2];if(r2>=h_*h_)continue;float r=fsqrt(r2)+1e-6f;float a=1-r*ih_;v4 dv=t*(l*k3*a*a/r);di+=dv;D[j]-=dv;}D[i]+=di;}
    float ml=d_*.25f;for(int i=0;i<N;i++){v4 dv=D[i]+T1[i]*(2.f*lam[i]*T2[i][0]);v4 q=dv*dv;float s2=q[0]+q[1]+q[2];if(s2>ml*ml)dv*=ml/fsqrt(s2);P[i]+=dv;
      v4 n;float s=gdist(P[i],n);float mn=d_*.32f;if(s<mn){float pv=mn-s;P[i]+=n*pv;if(pv>d_*.5f)X[i]+=n*(pv-d_*.3f);/* ground that rises under the water lifts it, it does not shoot it */}
      if(wh[11]>0)wheelHit(P[i],X[i],dt);}
  }
  // velocities, friction on the ground, a little viscosity
  float idt=1/dt;float fr=.20f*dt;for(int i=0;i<N;i++){v4 v=(P[i]-X[i])*idt;float s=air2[i];if(s<d_*.8f){v4 n=T1[i];float vn=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];v4 vt=v-n*vn;v=vt*(1-fr*2.2f)+n*fmin_(vn,.6f);}D[i]=v;T2[i]=(v4){0,0,0,0};rho[i]=0;deg[i]=0;}
  for(int i=0;i<N;i++){v4 p=P[i],v=D[i];v4 a=(v4){0,0,0,0};float w0=0;for(int k=0;k<nn[i];k++){int j=nb[i][k];v4 t=p-P[j];v4 s=t*t;float r2=s[0]+s[1]+s[2];if(r2>=h_*h_)continue;float w=1-r2*ih_*ih_;w*=w;v4 dv=(D[j]-v)*w;a+=dv;T2[j]-=dv;w0+=w;rho[j]+=w;/* closing speed makes foam */v4 c=dv*t;float cl=c[0]+c[1]+c[2];if(cl>0){float q=cl*(1.f/d_);air[i]+=q*.016f;air[j]+=q*.016f;}if(deg[i]<200)deg[i]++;if(deg[j]<200)deg[j]++;}T2[i]+=a;rho[i]+=w0;}
  float dec=1-dt*.75f;for(int i=0;i<N;i++){float c=.035f/(1.f+rho[i]);v4 v=D[i]+T2[i]*c;Vv[i]=v;X[i]=P[i];float sp=v[0]*v[0]+v[1]*v[1]+v[2]*v[2];ek+=sp;if(sp>2.5f)air[i]+=dt*(sp-2.5f)*.5f;air[i]=clampf(air[i]*dec-.0006f,0,1);}
  // wheel: torque of the hits, load grows with speed
  if(wh[11]>0){float m=d_*d_*d_*1000.f;float tq=wtorque*m/iters*1.0f;tq=clampf(tq,-900.f,900.f);wh[7]+=(tq/wh[9])*dt;wh[7]*=1-fmin_(wh[10]*dt,.5f);wh[7]=clampf(wh[7],-2.6f,2.6f);wh[8]+=wh[7]*dt;if(wh[8]>6.2831853f)wh[8]-=6.2831853f;if(wh[8]<0)wh[8]+=6.2831853f;stat[6]=tq;}
  stat[0]=N;stat[3]=N?ek/N:0;}
// water racing down a cliff is drawn as threads, not as a height field
static inline int steep(v4 x){int i=(int)(x[0]*igc+.5f),j=(int)(x[1]*igc+.5f);if(i<1||j<1||i>nx-2||j>ny-2)return 1;int c=j*nx+i;float a=fabs_(H[c+1]-H[c-1]),b=fabs_(H[c+nx]-H[c-nx]);return(a>b?a:b)>3.2f*gc;}
// ---- the visible surface: height, speed and foam on the ground grid; loose falling water goes to out_ as single particles
EX(surface) int surface(float keep){int n=nx*ny;for(int i=0;i<n;i++){sw[i]=0;sz[i]=0;su[i]=0;sv_[i]=0;sf[i]=0;sm[i]=-99;}
  int no=0;float R=d_*1.55f,iR2=1/(R*R);int rc=(int)(R*igc)+1;
  for(int i=0;i<N;i++){v4 x=X[i],v=Vv[i];float s=air2[i];int loose=(deg[i]<7&&s>d_*1.3f)||(v[2]<-1.5f&&s>d_*2.2f)||(v[2]<-1.1f&&steep(x));if(wh[11]>0){float dx=x[0]-wh[0],dz=x[2]-wh[2],dy=x[1]-wh[1];if(fabs_(dy)<wh[5]+.05f&&dx*dx+dz*dz<(wh[3]+.12f)*(wh[3]+.12f)&&s>.12f)loose=2;}
    if(loose){float*o=out_+no*8;o[0]=x[0];o[1]=x[1];o[2]=x[2];o[3]=kind[i]+(loose-1)*65536.f;o[4]=v[0];o[5]=v[1];o[6]=v[2];o[7]=air[i];no++;continue;}
    int ci=(int)(x[0]*igc+.5f),cj=(int)(x[1]*igc+.5f);for(int j=cj-rc;j<=cj+rc;j++)for(int k=ci-rc;k<=ci+rc;k++){if(j<0||k<0||j>=ny||k>=nx)continue;float dx=k*gc-x[0],dy=j*gc-x[1];float q=(dx*dx+dy*dy)*iR2;if(q>=1)continue;float w=1-q;w=w*w;int c=j*nx+k;float top=x[2]+w*.0f;if(top>sm[c])sm[c]=top;}}
  for(int i=0;i<N;i++){v4 x=X[i],v=Vv[i];float s=air2[i];int loose=(deg[i]<7&&s>d_*1.3f)||(v[2]<-1.5f&&s>d_*2.2f)||(v[2]<-1.1f&&steep(x));if(loose)continue;if(wh[11]>0){float dx=x[0]-wh[0],dz=x[2]-wh[2],dy=x[1]-wh[1];if(fabs_(dy)<wh[5]+.05f&&dx*dx+dz*dz<(wh[3]+.12f)*(wh[3]+.12f)&&s>.12f)continue;}
    int ci=(int)(x[0]*igc+.5f),cj=(int)(x[1]*igc+.5f);for(int j=cj-rc;j<=cj+rc;j++)for(int k=ci-rc;k<=ci+rc;k++){if(j<0||k<0||j>=ny||k>=nx)continue;float dx=k*gc-x[0],dy=j*gc-x[1];float q=(dx*dx+dy*dy)*iR2;if(q>=1)continue;int c=j*nx+k;float dt=(sm[c]-x[2])/(d_*1.1f);if(dt>=1)continue;float w=1-q;w=w*w*(1-dt*dt);sw[c]+=w;sz[c]+=w*x[2];su[c]+=w*v[0];sv_[c]+=w*v[1];sf[c]+=w*air[i];}}
  for(int c=0;c<n;c++){if(sw[c]>.02f){float w=1/sw[c];sz[c]=sz[c]*w+d_*.38f;su[c]*=w;sv_[c]*=w;sf[c]*=w;sm[c]=clampf(sw[c]*1.4f,0,1);}else{sm[c]=0;sz[c]=0;su[c]=sv_[c]=sf[c]=0;}}
  // smooth inside the water only, never across a step; two passes spread it a little under the banks
  for(int p=0;p<3;p++){for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){int c=j*nx+i;float w0=sm[c],a=w0*2.f,z=sz[c]*a,f=0;for(int k=0;k<4;k++){int q=k==0?c-1:k==1?c+1:k==2?c-nx:c+nx;if((k==0&&i==0)||(k==1&&i==nx-1)||(k==2&&j==0)||(k==3&&j==ny-1))continue;float w=sm[q];if(w<=0)continue;if(w0>0&&fabs_(sz[q]-sz[c])>.16f)w*=.04f;a+=w;z+=w*sz[q];f+=w;}tmp1[c]=a>0?z/a:0;tmp2[c]=w0>0?w0:fmin_(f*.25f,.24f);}
    for(int c=0;c<n;c++){sz[c]=tmp1[c];sm[c]=tmp2[c];}}
  float wet=0;for(int c=0;c<n;c++){float m=sm[c];if(m>0){if(histM[c]>.0f&&fabs_(hist[c]-sz[c])<.22f)hist[c]=hist[c]*keep+sz[c]*(1-keep);else hist[c]=sz[c];histM[c]=histM[c]*keep+m*(1-keep);}else histM[c]*=keep*keep;if(histM[c]<.004f)histM[c]=0;float*o=surf+c*4;o[0]=hist[c];o[1]=su[c];o[2]=sv_[c];o[3]=(histM[c]>.0f?histM[c]*.5f:0)+(sf[c]>.49f?.49f:sf[c])*.0f;tmp1[c]=sf[c];if(m>.3f)wet+=1;}
  for(int c=0;c<n;c++){surf[c*4+3]=ffloor(clampf(histM[c],0,1)*63.f+.5f)+clampf(tmp1[c],0,.98f);} // integer part: presence 0..63, fraction: foam
  stat[7]=wet;return no;}
// the same surface as 16 bit floats (height, speed x, speed y, presence+foam), ready for a texture; and the mean level of a round place
static uint16_t half_[GX*GY*4]; EX(half_ptr) uint16_t* half_ptr(){return half_;}
static inline uint16_t f16(float f){uint32_t u;__builtin_memcpy(&u,&f,4);uint32_t s=(u>>16)&0x8000;int e=(int)((u>>23)&255)-112;if(e<=0)return s;if(e>=31)return s|0x7bff;return s|(e<<10)|((u>>13)&1023);}
EX(pack) void pack(){int n=nx*ny*4;for(int i=0;i<n;i+=4){half_[i]=f16(surf[i]);half_[i+1]=f16(surf[i+1]);half_[i+2]=f16(surf[i+2]);half_[i+3]=f16(clampf(histM[i>>2],0,1));}}
static uint8_t foam_[GX*GY];EX(foam_ptr) uint8_t* foam_ptr(){for(int i=0;i<nx*ny;i++)foam_[i]=(uint8_t)(clampf(tmp1[i],0,1)*255.f);return foam_;}
EX(level) float level(float x,float y,float r){float s=0,w=0;int i0=(int)clampf((x-r)*igc,0,nx-1),i1=(int)clampf((x+r)*igc+1,0,nx-1),j0=(int)clampf((y-r)*igc,0,ny-1),j1=(int)clampf((y+r)*igc+1,0,ny-1);for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){float a=i*gc-x,b=j*gc-y;int c=j*nx+i;if(a*a+b*b<r*r&&histM[c]>.5f){s+=hist[c];w+=1;}}return w>0?s/w:-9.f;}
EX(inside) int inside(float x,float y,float r){int c=0;for(int i=0;i<N;i++){float a=X[i][0]-x,b=X[i][1]-y;if(a*a+b*b<r*r)c++;}return c;}
EX(falling) float falling(){float e=0;for(int i=0;i<N;i++){float v=Vv[i][2];if(v<-1.2f)e+=v*v;}return e;}
