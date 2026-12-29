// sph.cpp — DFSPH (divergence-free SPH, Bender & Koschier 2015/2017) water solver
//   * boundary: Akinci 2012 boundary particles sampled on the zero-isosurface of the scene SDF
//   * water wheel: 1-DOF rigid body, two-way coupled (turned by the pressure/friction of the water)
//   * per-particle air content (trapped-air potential, after Ihmsen 2012) -> whitewater
//   * every number written to the log is measured, not assumed
// build: g++ -O3 -march=native -ffast-math -fopenmp sph.cpp -o sph
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <cmath>
#include <vector>
#include <array>
#include <string>
#include <fstream>
#include <sstream>
#include <map>
#include <algorithm>
#include <chrono>
#include <random>
#include <omp.h>
#ifdef __AVX512F__
#include <immintrin.h>
#endif
using std::array; using std::vector; using std::string;
typedef std::chrono::steady_clock Clock;
static double now(){ return std::chrono::duration<double>(Clock::now().time_since_epoch()).count(); }
struct V3{ float x,y,z; };
static inline V3 operator+(V3 a,V3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V3 operator-(V3 a,V3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V3 operator*(V3 a,float s){return {a.x*s,a.y*s,a.z*s};}
static inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V3 cross(V3 a,V3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline V3 norm(V3 a){float l=sqrtf(dot(a,a))+1e-12f;return a*(1/l);}

// ---------- SDF ----------
struct SDF{ int nx,ny,nz; float ox,oy,oz,h; vector<float> d;
  bool load(const string&f){ FILE*p=fopen(f.c_str(),"rb"); if(!p)return false; int n[3]; float o[4];
    if(fread(n,4,3,p)!=3||fread(o,4,4,p)!=4) return false; nx=n[0];ny=n[1];nz=n[2];ox=o[0];oy=o[1];oz=o[2];h=o[3];
    d.resize((size_t)nx*ny*nz); size_t r=fread(d.data(),4,d.size(),p); fclose(p); return r==d.size(); }
  inline float at(int i,int j,int k)const{return d[(size_t)k*ny*nx+(size_t)j*nx+i];}
  float s(V3 p,V3*g=nullptr)const{ float fx=(p.x-ox)/h,fy=(p.y-oy)/h,fz=(p.z-oz)/h;
    fx=std::min(std::max(fx,0.f),nx-1.001f);fy=std::min(std::max(fy,0.f),ny-1.001f);fz=std::min(std::max(fz,0.f),nz-1.001f);
    int i=(int)fx,j=(int)fy,k=(int)fz; float a=fx-i,b=fy-j,c=fz-k;
    float c000=at(i,j,k),c100=at(i+1,j,k),c010=at(i,j+1,k),c110=at(i+1,j+1,k),c001=at(i,j,k+1),c101=at(i+1,j,k+1),c011=at(i,j+1,k+1),c111=at(i+1,j+1,k+1);
    float x00=c000+(c100-c000)*a,x10=c010+(c110-c010)*a,x01=c001+(c101-c001)*a,x11=c011+(c111-c011)*a;
    float y0=x00+(x10-x00)*b,y1=x01+(x11-x01)*b;
    if(g){ g->x=((c100-c000)*(1-b)*(1-c)+(c110-c010)*b*(1-c)+(c101-c001)*(1-b)*c+(c111-c011)*b*c)/h;
      g->y=((x10-x00)*(1-c)+(x11-x01)*c)/h; g->z=(y1-y0)/h; }
    return y0+(y1-y0)*c; } };

// ---------- config ----------
struct Emit{ V3 o,u,w,f; float U,W,v,t0; double acc=0; };
struct Fill{ float x0,x1,y0,y1,z0,z1,slope; };
struct Cfg{ float d=0.04f; string sdf,out,load,save,refine; float refd=0.04f; float gz=-9.81f; double tend=3,t0=1e9,t1=1e9; float fps=15; float dtmax=0.004f,cfl=0.4f;
  float visc=0.03f,bvisc=0.04f,st=0.3f; float airmin=0.15f,airmax=1.3f,airrate=9; float etaD=0.001f,etaV=0.001f; int maxD=24,maxV=6; float lo[3],hi[3]; vector<Emit> em; vector<Fill> fi;
  bool wheel=false; V3 wc,wa,wt; float wR,wRi,wW,wth; int wn; float wI=150,wload=950,w0=0.8f; float wtilt=0.5f; float airTau=1.2f; double hours=99; } C;

static float H,Vol,kW,kG; // support, volume, kernel consts
static inline float Wk(float r){ float q=r/H; if(q>=1)return 0; if(q<=0.5f) return kW*(6*q*q*(q-1)+1); float t=1-q; return kW*2*t*t*t; }
static inline float dWk(float r){ float q=r/H; if(q>=1||r<1e-9f)return 0; if(q<=0.5f) return kG*q*(3*q-2); float t=1-q; return -kG*t*t; }

// ---------- uniform grid, z fastest ----------
struct Grid{ float ox,oy,oz,ih; int nx,ny,nz; vector<uint32_t> st;
  void init(){ ox=C.lo[0]-H;oy=C.lo[1]-H;oz=C.lo[2]-H; ih=1/H; nx=(int)((C.hi[0]-C.lo[0])*ih)+4;ny=(int)((C.hi[1]-C.lo[1])*ih)+4;nz=(int)((C.hi[2]-C.lo[2])*ih)+4; st.assign((size_t)nx*ny*nz+1,0);}
  inline int ci(float v,float o,int n)const{int i=(int)((v-o)*ih);return i<1?1:(i>n-2?n-2:i);}
  inline uint32_t cell(float x,float y,float z)const{return ((uint32_t)ci(x,ox,nx)*ny+ci(y,oy,ny))*nz+ci(z,oz,nz);} };

template<class T> struct Buf{ vector<T> a,b; void resize(size_t n){a.resize(n);b.resize(n);} };
static vector<float> X,Y,Z,VX,VY,VZ,AIR,KD,KV,T0; static vector<uint32_t> ID; static uint32_t nextId=0;
static vector<float> tmpf; static vector<uint32_t> tmpu,ord,cellOf;
static void permute(vector<float>&a,size_t n){ tmpf.resize(a.size());
  #pragma omp parallel for schedule(static)
  for(size_t i=0;i<n;i++) tmpf[i]=a[ord[i]]; a.swap(tmpf); a.resize(n); tmpf.resize(n);}
static void sortCells(Grid&g,size_t n,const float*x,const float*y,const float*z){ // parallel counting sort -> ord, g.st
  int T=omp_get_max_threads(); size_t nc=g.st.size()-1; cellOf.resize(n); ord.resize(n);
  static vector<vector<uint32_t>> cnt; cnt.resize(T);
  #pragma omp parallel num_threads(T)
  { int t=omp_get_thread_num(); auto&c=cnt[t]; c.assign(nc,0); size_t a=n*t/T,b=n*(t+1)/T; for(size_t i=a;i<b;i++){uint32_t k=g.cell(x[i],y[i],z[i]);cellOf[i]=k;c[k]++;} }
  uint32_t s=0; for(size_t k=0;k<nc;k++){ g.st[k]=s; for(int t=0;t<T;t++){uint32_t q=cnt[t][k];cnt[t][k]=s;s+=q;} } g.st[nc]=s;
  #pragma omp parallel num_threads(T)
  { int t=omp_get_thread_num(); auto&c=cnt[t]; size_t a=n*t/T,b=n*(t+1)/T; for(size_t i=a;i<b;i++) ord[c[cellOf[i]]++]=(uint32_t)i; } }

// ---------- boundary particle sets ----------
struct BSet{ vector<float> x,y,z,v; Grid g; bool built=false;
  void build(){ size_t n=x.size(); if(!built){g.init();built=true;} sortCells(g,n,x.data(),y.data(),z.data()); vector<float> t(n);
    auto pm=[&](vector<float>&a){for(size_t i=0;i<n;i++)t[i]=a[ord[i]];a.swap(t);t.resize(n);}; pm(x);pm(y);pm(z);pm(v);} 
  template<class F> inline void each(float px,float py,float pz,F f)const{ int cx=g.ci(px,g.ox,g.nx),cy=g.ci(py,g.oy,g.ny),cz=g.ci(pz,g.oz,g.nz);
    for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ uint32_t c=((uint32_t)(cx+a)*g.ny+(cy+b))*g.nz+cz; for(uint32_t j=g.st[c-1];j<g.st[c+2];j++){ float dx=px-x[j],dy=py-y[j],dz=pz-z[j],r2=dx*dx+dy*dy+dz*dz; if(r2<H*H) f(j,dx,dy,dz,sqrtf(r2)); } } } };
static BSet Bs,Bw; static vector<V3> wl; static vector<float> wlv; static double wAng=0,wOm=0; static double wTorque=0;

static void akinciVol(BSet&b){ size_t n=b.x.size(); vector<float> v(n);
  #pragma omp parallel for schedule(dynamic,512)
  for(size_t i=0;i<n;i++){ float s=0; b.each(b.x[i],b.y[i],b.z[i],[&](uint32_t,float,float,float,float r){s+=Wk(r);}); v[i]=1.0f/s; } b.v=v; }

#include <unordered_map>
static vector<V3> thin(const vector<V3>&c,float md){ std::unordered_map<long long,vector<int>> h; h.reserve(c.size()); vector<V3> o; float ih=1/md,m2=md*md;
  auto key=[&](int i,int j,int k){return ((long long)(i+100000)<<42)|((long long)(j+100000)<<21)|(long long)(k+100000);};
  for(auto&p:c){ int i=(int)floorf(p.x*ih),j=(int)floorf(p.y*ih),k=(int)floorf(p.z*ih); bool ok=true;
    for(int a=-1;a<=1&&ok;a++)for(int b=-1;b<=1&&ok;b++)for(int e=-1;e<=1&&ok;e++){auto it=h.find(key(i+a,j+b,k+e)); if(it==h.end())continue; for(int q:it->second){V3 d=o[q]-p; if(dot(d,d)<m2){ok=false;break;}}}
    if(ok){h[key(i,j,k)].push_back((int)o.size());o.push_back(p);} } return o; }

// wheel in local frame: axis = z', plane = x'y' ; annulus rims + sole + angled buckets
static void wheelLocal(){ vector<V3> c; float s=C.d*0.5f; float hw=C.wW/2; auto add=[&](float x,float y,float z){c.push_back({x,y,z});};
  auto plate=[&](V3 a,V3 b,float th){ // plate spanning a->b in plane, full width, thickness th
    V3 e=b-a; float L=sqrtf(dot(e,e)); V3 u=norm(e),n={-u.y,u.x,0}; for(float t=0;t<=L;t+=s)for(float z=-hw;z<=hw;z+=s){ V3 p=a+u*t; add(p.x+n.x*th/2,p.y+n.y*th/2,z); add(p.x-n.x*th/2,p.y-n.y*th/2,z);} for(float z=-hw;z<=hw;z+=s)for(float q=-th/2;q<=th/2;q+=s){V3 p=b+n*q;add(p.x,p.y,z);} };
  for(int sgn=-1;sgn<=1;sgn+=2) for(int lay=0;lay<2;lay++){ float z=sgn*(hw+lay*C.wth); for(float r=C.wRi;r<=C.wR+0.01f;r+=s){int n=(int)(2*M_PI*r/s);for(int i=0;i<n;i++){float a=2*M_PI*i/n;add(r*cosf(a),r*sinf(a),z);} } }
  for(int lay=0;lay<2;lay++){ float r=C.wRi-lay*C.wth; int n=(int)(2*M_PI*r/s); for(int i=0;i<n;i++)for(float z=-hw;z<=hw;z+=s){float a=2*M_PI*i/n;add(r*cosf(a),r*sinf(a),z);} }
  for(int i=0;i<C.wn;i++){ float a=2*M_PI*i/C.wn, da=C.wtilt*2*M_PI/C.wn; float rm=C.wRi+(C.wR-C.wRi)*0.45f; // radial floor then slanted face (elbow bucket)
    V3 p0={C.wRi*cosf(a),C.wRi*sinf(a),0},p1={rm*cosf(a),rm*sinf(a),0},p2={C.wR*cosf(a-da),C.wR*sinf(a-da),0}; plate(p0,p1,C.wth);plate(p1,p2,C.wth); }
  wl=thin(c,C.d*0.8f); }
static inline V3 wheelBasisX(){return C.wt;} static inline V3 wheelBasisY(){return cross(C.wa,C.wt);} 
static void wheelPose(){ size_t n=wl.size(); Bw.x.resize(n);Bw.y.resize(n);Bw.z.resize(n);Bw.v=wlv; V3 ex=wheelBasisX(),ey=wheelBasisY(); float c=cosf(wAng),s=sinf(wAng);
  for(size_t i=0;i<n;i++){ V3 p=wl[i]; float x=c*p.x-s*p.y,y=s*p.x+c*p.y; V3 q=C.wc+ex*x+ey*y+C.wa*p.z; Bw.x[i]=q.x;Bw.y[i]=q.y;Bw.z[i]=q.z; } }

// ---------- neighbour blocks ----------
static const int NB=1024; // particles per block
struct Block{ vector<int32_t> j; vector<float> gx,gy,gz,w; size_t used=0; void need(size_t n){ if(j.size()<n){ size_t m=n*3/2+4096; j.resize(m);gx.resize(m);gy.resize(m);gz.resize(m);w.resize(m);} } };
static vector<Block> blk; static vector<uint32_t> ns; static vector<uint16_t> nk,nr; // start, padded count, real count
static vector<float> RHO,ALP,DEL,KI,GSx,GSy,GSz,GWx,GWy,GWz,TW,PSW,PSB; static vector<float> AX,AY,AZ,DA;
static double stage[8]; static const char* sname[8]={"sort+grid","neighbours","boundary","divergence_solve","forces+air","density_solve","advect+io","emit"};

int main(int argc,char**argv){
  if(argc<2){puts("sph config.txt [key=value ...]");return 1;}
  vector<string> lines; { std::ifstream f(argv[1]); string l; while(std::getline(f,l)) lines.push_back(l); } for(int i=2;i<argc;i++){string s=argv[i]; auto p=s.find('='); if(p!=string::npos)s[p]=' '; lines.push_back(s);}
  for(auto&l:lines){ std::istringstream s(l); string k; if(!(s>>k)||k[0]=='#')continue;
    if(k=="d")s>>C.d; else if(k=="sdf")s>>C.sdf; else if(k=="out")s>>C.out; else if(k=="load")s>>C.load; else if(k=="save")s>>C.save;
    else if(k=="refine")s>>C.refine>>C.refd; else if(k=="tend")s>>C.tend; else if(k=="rec")s>>C.t0>>C.t1; else if(k=="t0")s>>C.t0; else if(k=="t1")s>>C.t1; else if(k=="fps")s>>C.fps; else if(k=="visc")s>>C.visc; else if(k=="bvisc")s>>C.bvisc; else if(k=="st")s>>C.st; else if(k=="hours")s>>C.hours;
    else if(k=="cfl")s>>C.cfl; else if(k=="dtmax")s>>C.dtmax; else if(k=="etaD")s>>C.etaD; else if(k=="airtau")s>>C.airTau; else if(k=="air")s>>C.airmin>>C.airmax>>C.airrate; else if(k=="wload")s>>C.wload; else if(k=="wI")s>>C.wI; else if(k=="w0")s>>C.w0;
    else if(k=="domain")s>>C.lo[0]>>C.lo[1]>>C.lo[2]>>C.hi[0]>>C.hi[1]>>C.hi[2];
    else if(k=="emit"){Emit e; s>>e.o.x>>e.o.y>>e.o.z>>e.u.x>>e.u.y>>e.u.z>>e.f.x>>e.f.y>>e.f.z>>e.U>>e.W>>e.v; e.u=norm(e.u);e.f=norm(e.f);e.w=cross(e.u,e.f); if(e.w.z<0)e.w=e.w*-1; C.em.push_back(e);} 
    else if(k=="fill"){Fill f; s>>f.x0>>f.x1>>f.y0>>f.y1>>f.z0>>f.z1>>f.slope; C.fi.push_back(f);} 
    else if(k=="wheel"){C.wheel=true; s>>C.wc.x>>C.wc.y>>C.wc.z>>C.wa.x>>C.wa.y>>C.wa.z>>C.wR>>C.wRi>>C.wW>>C.wth>>C.wn>>C.wtilt; C.wa=norm(C.wa); C.wt=norm(cross(V3{0,0,1},C.wa));} 
    else fprintf(stderr,"unknown key %s\n",k.c_str()); }
  H=2*C.d; Vol=0.8f*C.d*C.d*C.d; kW=8/(M_PI*H*H*H); kG=48/(M_PI*H*H*H)/H; const float mass=1000*Vol;
  SDF S; if(!S.load(C.sdf)){fprintf(stderr,"cannot load sdf %s\n",C.sdf.c_str());return 1;}
  FILE*lg=fopen((C.out+"/sim_log.jsonl").c_str(),"a");
  // static boundary sampling
  { vector<V3> c; float ms=C.d*0.5f; int sub=std::max(1,(int)ceilf(S.h/ms)); for(int k=1;k<S.nz-1;k++)for(int j=1;j<S.ny-1;j++)for(int i=1;i<S.nx-1;i++){ float v=S.at(i,j,k); if(fabsf(v)>S.h*1.0f)continue;
      for(int a=0;a<sub;a++)for(int b=0;b<sub;b++)for(int e=0;e<sub;e++){ V3 p={S.ox+(i+(a+.5f)/sub-.5f)*S.h,S.oy+(j+(b+.5f)/sub-.5f)*S.h,S.oz+(k+(e+.5f)/sub-.5f)*S.h}; 
        if(p.x<C.lo[0]||p.y<C.lo[1]||p.z<C.lo[2]||p.x>C.hi[0]||p.y>C.hi[1]||p.z>C.hi[2])continue; V3 g; for(int it=0;it<3;it++){float f=S.s(p,&g);float l=dot(g,g);if(l<.05f)break;p=p-g*(f/l);} if(fabsf(S.s(p))<S.h*0.25f)c.push_back(p);} }
    c=thin(c,C.d*0.82f); for(auto&p:c){Bs.x.push_back(p.x);Bs.y.push_back(p.y);Bs.z.push_back(p.z);Bs.v.push_back(0);} Bs.build(); akinciVol(Bs); }
  if(C.wheel){ wheelLocal(); wlv.assign(wl.size(),0); wheelPose(); // volumes in rest pose
    { // compute volumes keeping local order
      vector<float> keep; BSet t=Bw; t.build(); akinciVol(t); // map back via nearest: recompute directly
      #pragma omp parallel for schedule(dynamic,256)
      for(size_t i=0;i<wl.size();i++){ float s=0; t.each(Bw.x[i],Bw.y[i],Bw.z[i],[&](uint32_t,float,float,float,float r){s+=Wk(r);}); wlv[i]=1/s; } }
    wOm=C.w0; }
  // fluid init
  auto addP=[&](V3 p,V3 v,float tb){X.push_back(p.x);Y.push_back(p.y);Z.push_back(p.z);VX.push_back(v.x);VY.push_back(v.y);VZ.push_back(v.z);AIR.push_back(0);KD.push_back(0);KV.push_back(0);T0.push_back(tb);ID.push_back(nextId++);};
  double t=0; long step=0; 
  if(!C.load.empty()){ FILE*p=fopen(C.load.c_str(),"rb"); if(!p){puts("no checkpoint");return 1;} uint64_t n; double q[4]; size_t r=fread(&n,8,1,p); r+=fread(q,8,4,p); t=q[0];wAng=q[1];wOm=q[2];step=(long)q[3]; auto rd=[&](vector<float>&a){a.resize(n);r+=fread(a.data(),4,n,p);}; rd(X);rd(Y);rd(Z);rd(VX);rd(VY);rd(VZ);rd(AIR);rd(T0);ID.resize(n);r+=fread(ID.data(),4,n,p);r+=fread(&nextId,4,1,p); for(auto&e:C.em)r+=fread(&e.acc,8,1,p); fclose(p); KD.assign(n,0);KV.assign(n,0); }
  else if(!C.refine.empty()){ // start from a settled coarse run: fill its density field (>0.5) with a fine lattice, interpolate velocity and air
    FILE*p=fopen(C.refine.c_str(),"rb"); if(!p){puts("no coarse checkpoint");return 1;} uint64_t n; double q[4]; size_t r=fread(&n,8,1,p); r+=fread(q,8,4,p); wAng=q[1]; vector<float> cx(n),cy(n),cz(n),ux(n),uy(n),uz(n),ca(n); for(auto*a:{&cx,&cy,&cz,&ux,&uy,&uz,&ca})r+=fread(a->data(),4,n,p); fclose(p);
    float keepH=H,kwS=kW,kgS=kG; H=2*C.refd; kW=8/(M_PI*H*H*H); kG=48/(M_PI*H*H*H)/H; Grid g; g.init(); sortCells(g,n,cx.data(),cy.data(),cz.data()); float cv=0.8f*C.refd*C.refd*C.refd; std::mt19937 rg(1); std::uniform_real_distribution<float> U(-.05f*C.d,.05f*C.d); float sp=C.d*cbrtf(0.8f)*1.005f; int nx=(C.hi[0]-C.lo[0])/sp,ny=(C.hi[1]-C.lo[1])/sp,nz=(C.hi[2]-C.lo[2])/sp; vector<vector<array<float,7>>> col(nx);
    #pragma omp parallel for schedule(dynamic,2)
    for(int i=0;i<nx;i++)for(int j=0;j<ny;j++)for(int k=0;k<nz;k++){ V3 p={C.lo[0]+(i+.5f)*sp,C.lo[1]+(j+.5f)*sp,C.lo[2]+(k+.5f)*sp}; int a=g.ci(p.x,g.ox,g.nx),b=g.ci(p.y,g.oy,g.ny),c=g.ci(p.z,g.oz,g.nz); float w=0,s[4]={0,0,0,0};
      for(int da=-1;da<=1;da++)for(int db=-1;db<=1;db++){uint32_t cc=((uint32_t)(a+da)*g.ny+(b+db))*g.nz+c; for(uint32_t m=g.st[cc-1];m<g.st[cc+2];m++){uint32_t o=ord[m]; float dx=p.x-cx[o],dy=p.y-cy[o],dz=p.z-cz[o],r2=dx*dx+dy*dy+dz*dz; if(r2<H*H){float t=Wk(sqrtf(r2)); w+=t; s[0]+=t*ux[o];s[1]+=t*uy[o];s[2]+=t*uz[o];s[3]+=t*ca[o];}}}
      if(w<1e-6f)continue; float f=S.s(p); if(f<C.d*0.55f)continue; float need=f<H*.6f?.30f:.48f; if(w*cv<need)continue; col[i].push_back({p.x,p.y,p.z,s[0]/w,s[1]/w,s[2]/w,s[3]/w}); }
    H=keepH;kW=kwS;kG=kgS; for(auto&c:col)for(auto&a:c){addP({a[0]+U(rg),a[1]+U(rg),a[2]+U(rg)},{a[3],a[4],a[5]},0);AIR.back()=a[6];}
    if(C.wheel){ wOm=q[2]; float rr=C.wR+C.wth; size_t m=0; vector<char> kill(X.size(),0); wheelPose(); Bw.build(); // no fluid inside the buckets' walls
      for(size_t i=0;i<X.size();i++){ V3 p={X[i],Y[i],Z[i]},e=p-C.wc; if(dot(e,e)>rr*rr*1.3f)continue; Bw.each(X[i],Y[i],Z[i],[&](uint32_t,float,float,float,float r){if(r<C.d*.7f)kill[i]=1;}); }
      for(size_t i=0;i<X.size();i++)if(!kill[i]){X[m]=X[i];Y[m]=Y[i];Z[m]=Z[i];VX[m]=VX[i];VY[m]=VY[i];VZ[m]=VZ[i];AIR[m]=AIR[i];KD[m]=KV[m]=T0[m]=0;ID[m]=(uint32_t)m;m++;} for(auto*v:{&X,&Y,&Z,&VX,&VY,&VZ,&AIR,&KD,&KV,&T0})v->resize(m);ID.resize(m);nextId=m; } }
  else for(auto&f:C.fi) for(float x=f.x0;x<f.x1;x+=C.d)for(float y=f.y0;y<f.y1;y+=C.d)for(float z=f.z0;z<f.z1+f.slope*(y-f.y0);z+=C.d){ V3 p={x,y,z}; if(S.s(p)>C.d*0.6f) addP(p,{0,0,0},0); }
  Grid G; G.init();
  fprintf(stderr,"d=%.4f H=%.4f fluid0=%zu boundary=%zu wheel=%zu threads=%d\n",C.d,H,X.size(),Bs.x.size(),wl.size(),omp_get_max_threads());
  fprintf(lg,"{\"type\":\"header\",\"d\":%g,\"particle_volume\":%g,\"particle_mass_kg\":%g,\"fluid0\":%zu,\"boundary\":%zu,\"wheel_boundary\":%zu,\"threads\":%d,\"t\":%g}\n",C.d,Vol,mass,X.size(),Bs.x.size(),wl.size(),omp_get_max_threads(),t);
  double wall0=now(); double tnext=C.t0; int frame=0; float dt=0.0005f; double lastlog=now(); double tk=0; long steps0=step; long itD=0,itV=0; double sumErr=0;
  const float R2=H*H; memset(stage,0,sizeof stage); double pairs=0;
  while(t<C.tend && (now()-wall0)<C.hours*3600){
    double a=now(),b;
    // emit
    for(auto&e:C.em){ e.acc+=e.v*dt; while(e.acc>=C.d*0.93){ e.acc-=C.d*0.93; for(float u=C.d/2;u<e.U;u+=C.d*0.93f)for(float w=C.d/2;w<e.W;w+=C.d*0.93f){ V3 p=e.o+e.u*u+e.w*w+e.f*(float)e.acc; if(S.s(p)>C.d*0.4f) addP(p,e.f*e.v,(float)t);} } }
    b=now();stage[7]+=b-a;a=b;
    // kill + sort
    { size_t n=X.size(),m=0; auto keep=[&](size_t i){return X[i]>C.lo[0]&&X[i]<C.hi[0]&&Y[i]>C.lo[1]&&Y[i]<C.hi[1]&&Z[i]>C.lo[2]&&Z[i]<C.hi[2]&&std::isfinite(X[i]+Y[i]+Z[i]);};
      for(size_t i=0;i<n;i++) if(keep(i)){ if(m!=i){X[m]=X[i];Y[m]=Y[i];Z[m]=Z[i];VX[m]=VX[i];VY[m]=VY[i];VZ[m]=VZ[i];AIR[m]=AIR[i];KD[m]=KD[i];KV[m]=KV[i];T0[m]=T0[i];ID[m]=ID[i];} m++; }
      for(auto*v:{&X,&Y,&Z,&VX,&VY,&VZ,&AIR,&KD,&KV,&T0})v->resize(m); ID.resize(m); }
    const size_t n=X.size(); sortCells(G,n,X.data(),Y.data(),Z.data()); for(auto*v:{&X,&Y,&Z,&VX,&VY,&VZ,&AIR,&KD,&KV,&T0})permute(*v,n);
    { tmpu.resize(n); for(size_t i=0;i<n;i++)tmpu[i]=ID[ord[i]]; ID.swap(tmpu); }
    b=now();stage[0]+=b-a;a=b;
    // neighbours
    const size_t nb=(n+NB-1)/NB; if(blk.size()<nb)blk.resize(nb); ns.resize(n);nk.resize(n);nr.resize(n);
    for(auto*v:{&RHO,&ALP,&DEL,&KI,&GSx,&GSy,&GSz,&GWx,&GWy,&GWz,&TW,&PSW,&PSB,&AX,&AY,&AZ,&DA})v->resize(n);
    const float*px=X.data(),*py=Y.data(),*pz=Z.data(); double prs=0;
    #pragma omp parallel for schedule(dynamic,1) reduction(+:prs)
    for(size_t bi=0;bi<nb;bi++){ Block&B=blk[bi]; size_t u=0; size_t e=std::min(n,(bi+1)*NB); alignas(64) int32_t tj[512]; 
      for(size_t i=bi*NB;i<e;i++){ int cx=G.ci(px[i],G.ox,G.nx),cy=G.ci(py[i],G.oy,G.ny),cz=G.ci(pz[i],G.oz,G.nz); int k=0;
        for(int da=-1;da<=1;da++)for(int db=-1;db<=1;db++){ uint32_t c=((uint32_t)(cx+da)*G.ny+(cy+db))*G.nz+cz; uint32_t j0=G.st[c-1],j1=G.st[c+2]; if(k>400)break;
#ifdef __AVX512F__
          __m512 vx=_mm512_set1_ps(px[i]),vy=_mm512_set1_ps(py[i]),vz=_mm512_set1_ps(pz[i]),vr=_mm512_set1_ps(R2);
          for(uint32_t j=j0;j<j1&&k<480;j+=16){ __mmask16 m=(j1-j>=16)?0xffff:(__mmask16)((1u<<(j1-j))-1); __m512 dx=_mm512_sub_ps(vx,_mm512_maskz_loadu_ps(m,px+j)),dy=_mm512_sub_ps(vy,_mm512_maskz_loadu_ps(m,py+j)),dz=_mm512_sub_ps(vz,_mm512_maskz_loadu_ps(m,pz+j));
            __m512 r2=_mm512_fmadd_ps(dx,dx,_mm512_fmadd_ps(dy,dy,_mm512_mul_ps(dz,dz))); m=_mm512_mask_cmp_ps_mask(m,r2,vr,_CMP_LT_OQ); __m512i id=_mm512_add_epi32(_mm512_set1_epi32((int)j),_mm512_setr_epi32(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15));
            _mm512_storeu_si512(tj+k,_mm512_maskz_compress_epi32(m,id)); k+=__builtin_popcount(m); }
#else
          for(uint32_t j=j0;j<j1&&k<480;j++){float dx=px[i]-px[j],dy=py[i]-py[j],dz=pz[i]-pz[j]; if(dx*dx+dy*dy+dz*dz<R2)tj[k++]=j;}
#endif
        }
        int q=0; for(int m=0;m<k;m++) if(tj[m]!=(int)i) tj[q++]=tj[m]; if(q>160)q=160; int pad=(q+15)&~15; for(int m=q;m<pad;m++)tj[m]=(int)i;
        B.need(u+pad); ns[i]=(uint32_t)u;nk[i]=pad;nr[i]=q; int32_t*J=&B.j[u]; float*gx=&B.gx[u],*gy=&B.gy[u],*gz=&B.gz[u],*w=&B.w[u]; const float iH=1/H,kw=kW*Vol,kg=kG*Vol; float rho=Wk(0)*Vol,sx=0,sy=0,sz=0,sg=0;
        #pragma omp simd reduction(+:rho,sx,sy,sz,sg)
        for(int m=0;m<pad;m++){ int j=tj[m]; J[m]=j; float dx=px[i]-px[j],dy=py[i]-py[j],dz=pz[i]-pz[j]; float r2=dx*dx+dy*dy+dz*dz; float r=sqrtf(r2); float qv=r*iH; float t1=1-qv; 
          float ww=qv<=0.5f? kw*(6*qv*qv*(qv-1)+1): kw*2*t1*t1*t1; float gg=qv<=0.5f? kg*qv*(3*qv-2): -kg*t1*t1; float sel=(j!=(int)i)&&(qv<1.f)?1.f:0.f; ww*=sel; gg*=sel/(r+1e-9f);
          float ax=gg*dx,ay=gg*dy,az=gg*dz; gx[m]=ax;gy[m]=ay;gz[m]=az;w[m]=ww; rho+=ww;sx+=ax;sy+=ay;sz+=az;sg+=ax*ax+ay*ay+az*az; }
        RHO[i]=rho;AX[i]=sx;AY[i]=sy;AZ[i]=sz;ALP[i]=sg; u+=pad; prs+=q; }
      B.used=u; }
    pairs+=prs; b=now();stage[1]+=b-a;a=b;
    // boundary
    if(C.wheel){ wheelPose(); Bw.build(); }
    #pragma omp parallel for schedule(dynamic,2048)
    for(size_t i=0;i<n;i++){ float gx=0,gy=0,gz=0,ps=0; V3 p={px[i],py[i],pz[i]}; if(S.s(p)<H*1.3f) Bs.each(p.x,p.y,p.z,[&](uint32_t j,float dx,float dy,float dz,float r){ float v=Bs.v[j]; ps+=v*Wk(r); float g=v*dWk(r)/(r+1e-9f); gx+=g*dx;gy+=g*dy;gz+=g*dz;});
      GSx[i]=gx;GSy[i]=gy;GSz[i]=gz;PSB[i]=ps; float wx=0,wy=0,wz=0,tw=0,pw=0;
      if(C.wheel){ V3 q=p-C.wc; float ax=dot(q,C.wa); if(fabsf(ax)<C.wW/2+C.wth+H && dot(q,q)-ax*ax<(C.wR+H)*(C.wR+H)) Bw.each(p.x,p.y,p.z,[&](uint32_t j,float dx,float dy,float dz,float r){ float v=Bw.v[j]; pw+=v*Wk(r); float g=v*dWk(r)/(r+1e-9f); V3 gg={g*dx,g*dy,g*dz}; wx+=gg.x;wy+=gg.y;wz+=gg.z; V3 rb={Bw.x[j]-C.wc.x,Bw.y[j]-C.wc.y,Bw.z[j]-C.wc.z}; tw+=dot(cross(C.wa,rb),gg);}); }
      GWx[i]=wx;GWy[i]=wy;GWz[i]=wz;TW[i]=tw;PSW[i]=pw; RHO[i]+=ps+pw; float sx=AX[i]+gx+wx,sy=AY[i]+gy+wy,sz=AZ[i]+gz+wz; ALP[i]=1/(sx*sx+sy*sy+sz*sz+ALP[i]+1e-6f/(C.d*C.d)); }
    b=now();stage[2]+=b-a;a=b;
    float*vx=VX.data(),*vy=VY.data(),*vz=VZ.data();
    auto calcDel=[&](size_t i){ const Block&B=blk[i/NB]; size_t s=ns[i]; int k=nk[i]; const int32_t*J=&B.j[s]; const float*gx=&B.gx[s],*gy=&B.gy[s],*gz=&B.gz[s]; float ax=vx[i],ay=vy[i],az=vz[i],d=0;
      #pragma omp simd reduction(+:d)
      for(int m=0;m<k;m++){int j=J[m]; d+=(ax-vx[j])*gx[m]+(ay-vy[j])*gy[m]+(az-vz[j])*gz[m];}
      return d+ax*(GSx[i]+GWx[i])+ay*(GSy[i]+GWy[i])+az*(GSz[i]+GWz[i])-(float)wOm*TW[i]; };
    auto applyK=[&](float dtt){ // v -= dt sum (ki+kj) g ; KI holds k
      double tq=0; const float*K=KI.data();
      #pragma omp parallel for schedule(dynamic,NB) reduction(+:tq)
      for(size_t i=0;i<n;i++){ const Block&B=blk[i/NB]; size_t s=ns[i]; int k=nk[i]; const int32_t*J=&B.j[s]; const float*gx=&B.gx[s],*gy=&B.gy[s],*gz=&B.gz[s]; float ki=K[i],ax=0,ay=0,az=0;
        #pragma omp simd reduction(+:ax,ay,az)
        for(int m=0;m<k;m++){float q=ki+K[J[m]];ax+=q*gx[m];ay+=q*gy[m];az+=q*gz[m];}
        ax+=ki*(GSx[i]+GWx[i]);ay+=ki*(GSy[i]+GWy[i]);az+=ki*(GSz[i]+GWz[i]); AX[i]=ax*dtt;AY[i]=ay*dtt;AZ[i]=az*dtt; tq+=ki*TW[i]; }
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++){vx[i]-=AX[i];vy[i]-=AY[i];vz[i]-=AZ[i];}
      if(C.wheel){ double imp=tq*mass*dtt; wOm+=imp/C.wI; wTorque+=imp; } };
    // divergence-free solve
    { // warm start
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++) KI[i]=nr[i]>=20?0.5f*KV[i]:0; applyK(dt);
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++) KV[i]=KI[i];
      for(int it=0;it<C.maxV;it++){ double err=0;
        #pragma omp parallel for schedule(dynamic,NB) reduction(+:err)
        for(size_t i=0;i<n;i++){ float d=nr[i]>=20?calcDel(i):0; if(d<0)d=0; err+=d; KI[i]=d*ALP[i]/dt; KV[i]+=KI[i]; }
        applyK(dt); itV++; if(err/n*dt<C.etaV&&it>=1)break; } }
    b=now();stage[3]+=b-a;a=b;
    // forces: gravity, XSPH viscosity, cohesion, drag, air
    { const float tmin=C.airmin,tmax=C.airmax; double tq=0; const float ew=C.wheel?1.f:0.f;
      #pragma omp parallel for schedule(dynamic,NB) reduction(+:tq)
      for(size_t i=0;i<n;i++){ const Block&B=blk[i/NB]; size_t s=ns[i]; int k=nk[i]; const int32_t*J=&B.j[s]; const float*w=&B.w[s]; float ax=0,ay=0,az=0,cx=0,cy=0,cz=0,ta=0,sa=0,sw=0; float xi=vx[i],yi=vy[i],zi=vz[i],ai=AIR[i];
        #pragma omp simd reduction(+:ax,ay,az,cx,cy,cz,ta,sa,sw)
        for(int m=0;m<k;m++){ int j=J[m]; float ux=vx[j]-xi,uy=vy[j]-yi,uz=vz[j]-zi; float W=w[m]; ax+=W*ux;ay+=W*uy;az+=W*uz; float dx=px[i]-px[j],dy=py[i]-py[j],dz=pz[i]-pz[j]; cx+=W*dx;cy+=W*dy;cz+=W*dz;
          float r=sqrtf(dx*dx+dy*dy+dz*dz)+1e-9f,l=sqrtf(ux*ux+uy*uy+uz*uz)+1e-9f; float cs=(ux*dx+uy*dy+uz*dz)/(r*l); ta+=l*(1+cs)*W; sa+=W*(AIR[j]-ai); sw+=W; }
        // approaching neighbours give (1+cs)->2 here because u=vj-vi, x=xi-xj
        float vb=C.bvisc*PSB[i],vw=C.bvisc*PSW[i]; V3 p={px[i],py[i],pz[i]}; V3 wv=cross(C.wa,p-C.wc)*((float)wOm*ew);
        float sp=sqrtf(xi*xi+yi*yi+zi*zi); float iso=nr[i]<8?1.f:(nr[i]<16?(16-nr[i])/8.f:0.f); float drag=iso*0.12f*sp*dt; // air drag on isolated drops
        float q=C.visc; float cd=C.st*dt/(C.d)*9.81f; 
        AX[i]=q*ax-vb*xi-vw*(xi-wv.x)-cd*cx-drag*xi; AY[i]=q*ay-vb*yi-vw*(yi-wv.y)-cd*cy-drag*yi; AZ[i]=q*az-vb*zi-vw*(zi-wv.z)-cd*cz-drag*zi+C.gz*dt;
        if(ew>0&&vw>0){ V3 dv={vw*(xi-wv.x),vw*(yi-wv.y),vw*(zi-wv.z)}; tq+=dot(cross(p-C.wc,dv),C.wa); }
        float gen=(ta-tmin)/(tmax-tmin); gen=gen<0?0:(gen>1?1:gen); float ke=(sp*sp-0.6f)/6.f; ke=ke<0?0:(ke>1?1:ke); float shal=nr[i]<22?0.5f:0.f; 
        DA[i]=dt*(C.airrate*gen*ke*(1-ai)-ai/C.airTau*(1+shal*0.5f)+1.2f*sa); }
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++){vx[i]+=AX[i];vy[i]+=AY[i];vz[i]+=AZ[i]; float q=AIR[i]+DA[i]; AIR[i]=q<0?0:(q>1?1:q);} 
      if(C.wheel){ double imp=tq*mass; wOm+=imp/C.wI; wTorque+=imp; wOm-=wOm*std::min(0.5,(double)C.wload*dt/C.wI); } }
    // CFL
    { float vm=0;
      #pragma omp parallel for reduction(max:vm)
      for(size_t i=0;i<n;i++){float q=vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i]; if(q>144.f){float s=12.f/sqrtf(q);vx[i]*=s;vy[i]*=s;vz[i]*=s;q=144.f;} if(q>vm)vm=q;}
      float nd=C.cfl*C.d/(sqrtf(vm)+1e-3f); nd=std::min(nd,C.dtmax); nd=std::min(nd,dt*1.2f); float old=dt; dt=nd; (void)old; }
    b=now();stage[4]+=b-a;a=b;
    // constant density solve
    double err=0; int it=0;
    { const float idt2=1/(dt*dt);
      #pragma omp parallel for schedule(dynamic,NB)
      for(size_t i=0;i<n;i++){ float s=RHO[i]+dt*calcDel(i)-1; KI[i]=s>0?0.5f*KD[i]:0; } applyK(dt);
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++) KD[i]=KI[i];
      for(;it<C.maxD;it++){ err=0;
        #pragma omp parallel for schedule(dynamic,NB) reduction(+:err)
        for(size_t i=0;i<n;i++){ float s=RHO[i]+dt*calcDel(i)-1; if(s<0)s=0; err+=s; KI[i]=s*ALP[i]*idt2; KD[i]+=KI[i]; }
        err/=n; applyK(dt); itD++; if(err<C.etaD&&it>=1){it++;break;} } }
    sumErr+=err; b=now();stage[5]+=b-a;a=b;
    // inflow zone keeps prescribed velocity
    for(auto&e:C.em){
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++){ V3 q=V3{px[i],py[i],pz[i]}-e.o; float f=dot(q,e.f); if(f>-C.d&&f<2.2f*C.d){float u=dot(q,e.u),w=dot(q,e.w); if(u>-C.d&&u<e.U+C.d&&w>-C.d&&w<e.W+2*C.d){vx[i]=e.f.x*e.v;vy[i]=e.f.y*e.v;vz[i]=e.f.z*e.v;}} } }
    #pragma omp parallel for schedule(static)
    for(size_t i=0;i<n;i++){ X[i]+=dt*vx[i];Y[i]+=dt*vy[i];Z[i]+=dt*vz[i]; V3 p={X[i],Y[i],Z[i]},g; float f=S.s(p,&g); if(f<0.3f*C.d){ float l=sqrtf(dot(g,g)); if(l>.3f){ V3 nn=g*(1/l); float pu=std::min(0.3f*C.d-f,0.5f*C.d); X[i]+=nn.x*pu;Y[i]+=nn.y*pu;Z[i]+=nn.z*pu; float vn=dot({vx[i],vy[i],vz[i]},nn); if(vn<0){vx[i]-=vn*nn.x;vy[i]-=vn*nn.y;vz[i]-=vn*nn.z;} } } }
    if(C.wheel) wAng+=wOm*dt;
    t+=dt; step++; tk+=dt;
    if(t>=tnext&&t<=C.t1+1e-6){ char fn[512]; snprintf(fn,512,"%s/f%04d.bin",C.out.c_str(),frame); FILE*p=fopen(fn,"wb"); uint64_t nn=n; double hd[3]={t,wAng,wOm}; fwrite(&nn,8,1,p); fwrite(hd,8,3,p); vector<float> o(n*7);
      #pragma omp parallel for schedule(static)
      for(size_t i=0;i<n;i++){o[7*i]=X[i];o[7*i+1]=Y[i];o[7*i+2]=Z[i];o[7*i+3]=vx[i];o[7*i+4]=vy[i];o[7*i+5]=vz[i];o[7*i+6]=AIR[i]+(float)std::min<int>(nr[i],63)*2.f;} fwrite(o.data(),4,o.size(),p); fwrite(ID.data(),4,n,p); fclose(p); frame++; tnext+=1.0/C.fps; }
    b=now();stage[6]+=b-a;
    if(now()-lastlog>10||t>=C.tend){ long ds=step-steps0; double el=now()-lastlog; fprintf(lg,"{\"type\":\"tick\",\"t\":%.5f,\"step\":%ld,\"dt_ms\":%.4f,\"fluid\":%zu,\"avg_neighbours\":%.2f,\"density_err_avg_pct\":%.4f,\"iterD\":%.2f,\"iterV\":%.2f,\"wheel_rad_s\":%.4f,\"wheel_torque_Nm\":%.1f,\"wall_s\":%.1f,\"ms_per_step\":%.1f,\"stage_ms\":{",t,step,tk/ds*1000,n,pairs/ds/n,100*sumErr/ds,(double)itD/ds,(double)itV/ds,wOm,wTorque/tk,now()-wall0,el*1000/ds);
      for(int k=0;k<8;k++)fprintf(lg,"%s\"%s\":%.2f",k?",":"",sname[k],stage[k]*1000/ds); fprintf(lg,"}}\n"); fflush(lg);
      fprintf(stderr,"t=%.3f step=%ld dt=%.2fms n=%zu nb=%.1f err=%.3f%% itD=%.1f itV=%.1f w=%.3f tq=%.0f %.0fms/step frames=%d\n",t,step,tk/ds*1000,n,pairs/ds/n,100*sumErr/ds,(double)itD/ds,(double)itV/ds,wOm,wTorque/tk,el*1000/ds,frame);
      steps0=step;itD=itV=0;sumErr=0;pairs=0;tk=0;wTorque=0;memset(stage,0,sizeof stage);lastlog=now();
      if(!C.save.empty()){ string tmpn=C.save+".tmp"; FILE*p=fopen(tmpn.c_str(),"wb"); uint64_t nn=X.size(); double q[4]={t,wAng,wOm,(double)step}; fwrite(&nn,8,1,p);fwrite(q,8,4,p); for(auto*v:{&X,&Y,&Z,&VX,&VY,&VZ,&AIR,&T0})fwrite(v->data(),4,nn,p); fwrite(ID.data(),4,nn,p);fwrite(&nextId,4,1,p);for(auto&e:C.em)fwrite(&e.acc,8,1,p);fclose(p);rename(tmpn.c_str(),C.save.c_str()); } }
  }
  fprintf(lg,"{\"type\":\"end\",\"t\":%.5f,\"steps\":%ld,\"wall_s\":%.1f,\"fluid\":%zu,\"frames\":%d,\"emitted_total\":%u}\n",t,step,now()-wall0,X.size(),frame,nextId); fclose(lg); return 0; }
