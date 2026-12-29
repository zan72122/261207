// rad — 有限要素ラジオシティの核。
//   1. 全表面を要素（パッチ）に分ける            build_elements()
//   2. 要素どうしのフォームファクタ行列 F を作る   form_factors()      Malley 法（余弦分布の光線の的中率）
//   3. B = E + (ρF + τF')B を反復で解く          solve()             Jacobi / Gauss-Seidel / Southwell を比較できる
//   4. 解いた B を細かい受け手（テクセル・頂点）へ集め直す  gather()    点→要素のフォームファクタ
//   5. 太陽の直射だけは円盤への可視率として別に焼く  sun_visibility()
// 光線の交差判定だけ Embree を使う。検証用に --ref（経路追跡）と --env（環境マップ方式の模擬）を持つが、成果物の光には使わない。
#include <embree4/rtcore.h>
#include <omp.h>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <string>
#include <vector>
#include <map>
#include <unordered_map>
#include <algorithm>
#include <chrono>
#include <fstream>
#include <sstream>
#include <iostream>
#include <numeric>
#include <sys/stat.h>
using namespace std;
typedef uint32_t u32; typedef uint64_t u64;
static double now(){ return chrono::duration<double>(chrono::steady_clock::now().time_since_epoch()).count(); }
struct V3{ float x,y,z; V3(float a=0,float b=0,float c=0):x(a),y(b),z(c){} };
static inline V3 operator+(V3 a,V3 b){return V3(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V3 operator-(V3 a,V3 b){return V3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V3 operator*(V3 a,float s){return V3(a.x*s,a.y*s,a.z*s);} static inline V3 operator*(V3 a,V3 b){return V3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V3 cross(V3 a,V3 b){return V3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(V3 a){return sqrtf(dot(a,a));} static inline V3 norm(V3 a){float l=len(a); return l>1e-20f?a*(1/l):V3(0,1,0);}
static inline float lum(V3 a){return .2126f*a.x+.7152f*a.y+.0722f*a.z;}
static inline void frame(V3 n,V3&t,V3&b){ float s=n.z>=0?1.f:-1.f,a=-1/(s+n.z),c=n.x*n.y*a; t=V3(1+s*n.x*n.x*a,s*c,-s*n.x); b=V3(c,s+n.y*n.y*a,-n.y); }
struct Rng{ u64 s; Rng(u64 x){ s=x*0x9E3779B97F4A7C15ull+0x1234567ull; next(); next(); } u32 next(){ s^=s>>12; s^=s<<25; s^=s>>27; return (s*2685821657736338717ull)>>32; } float f(){ return (next()>>8)*(1.f/16777216.f); } };

// ---------- 入力 ----------
struct Mesh{ string name; u32 nv,nf; int lm,two,cast; float h; float tau[3]; vector<V3> V,N,A; vector<u32> I; vector<float> UV; vector<u32> triNode; vector<u32> vbase; u32 lbase=0; };
static vector<Mesh> M; static map<string,string> cfg; static int AW=0,AH=0;
static float cf(const string&k,float d){ auto i=cfg.find(k); return i==cfg.end()?d:atof(i->second.c_str()); }
static string cs(const string&k,const string&d){ auto i=cfg.find(k); return i==cfg.end()?d:i->second; }
static V3 cv(const string&k,V3 d){ auto i=cfg.find(k); if(i==cfg.end())return d; V3 v; sscanf(i->second.c_str(),"%f,%f,%f",&v.x,&v.y,&v.z); return v; }
static void load(const string&dir){
  ifstream t(dir+"/scene.txt"); FILE*f=fopen((dir+"/scene.bin").c_str(),"rb"); if(!t||!f){ fprintf(stderr,"no scene in %s\n",dir.c_str()); exit(1);} string k;
  while(t>>k){ if(k=="atlas"){t>>AW>>AH;} else if(k=="set"){ string a,b; t>>a>>b; if(!cfg.count(a)) cfg[a]=b; }
    else if(k=="mesh"){ Mesh m; t>>m.name>>m.nv>>m.nf>>m.lm>>m.two>>m.cast>>m.h>>m.tau[0]>>m.tau[1]>>m.tau[2];
      m.V.resize(m.nv); m.N.resize(m.nv); m.A.resize(m.nv); m.I.resize(m.nf*3); size_t r=0; r+=fread(m.V.data(),12,m.nv,f); r+=fread(m.N.data(),12,m.nv,f); r+=fread(m.A.data(),12,m.nv,f); r+=fread(m.I.data(),12,m.nf,f); if(m.lm){ m.UV.resize(m.nv*2); r+=fread(m.UV.data(),8,m.nv,f);} M.push_back(move(m)); } }
  fclose(f); size_t a=0; for(auto&m:M)a+=m.nf; printf("scene: %zu meshes, %zu triangles, atlas %dx%d\n",M.size(),a,AW,AH);
}
// ---------- 交差 ----------
static RTCDevice dev; static RTCScene S; static vector<int> g2m;
static void build_bvh(){ double t=now(); dev=rtcNewDevice(nullptr); S=rtcNewScene(dev); rtcSetSceneBuildQuality(S,RTC_BUILD_QUALITY_HIGH);
  for(size_t i=0;i<M.size();i++){ if(!M[i].cast) continue; RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE); void*v=rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,M[i].nv); memcpy(v,M[i].V.data(),12ull*M[i].nv); void*x=rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,M[i].nf); memcpy(x,M[i].I.data(),12ull*M[i].nf); rtcCommitGeometry(g); u32 id=rtcAttachGeometry(S,g); rtcReleaseGeometry(g); if(g2m.size()<=id)g2m.resize(id+1); g2m[id]=i; }
  rtcCommitScene(S); printf("bvh: %.2fs\n",now()-t); }
struct Hit{ int mesh; u32 prim; float u,v,t; bool back; };
struct alignas(64) P16{ RTCRayHit16 r; };
static const int ON16[16] __attribute__((aligned(64)))={-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1};
static void trace16(const V3*o,const V3*d,int n,Hit*h,float tmax=1e30f){ P16 p; auto&q=p.r; alignas(64) int val[16];
  for(int i=0;i<16;i++){ int k=i<n?i:0; val[i]=i<n?-1:0; q.ray.org_x[i]=o[k].x; q.ray.org_y[i]=o[k].y; q.ray.org_z[i]=o[k].z; q.ray.dir_x[i]=d[k].x; q.ray.dir_y[i]=d[k].y; q.ray.dir_z[i]=d[k].z; q.ray.tnear[i]=0; q.ray.tfar[i]=tmax; q.ray.time[i]=0; q.ray.mask[i]=-1; q.ray.id[i]=i; q.ray.flags[i]=0; q.hit.geomID[i]=RTC_INVALID_GEOMETRY_ID; q.hit.instID[0][i]=RTC_INVALID_GEOMETRY_ID; }
  RTCIntersectArguments a; rtcInitIntersectArguments(&a); a.flags=RTC_RAY_QUERY_FLAG_COHERENT; rtcIntersect16(val,S,&q,&a);
  for(int i=0;i<n;i++){ if(q.hit.geomID[i]==RTC_INVALID_GEOMETRY_ID){ h[i].mesh=-1; continue; } h[i].mesh=g2m[q.hit.geomID[i]]; h[i].prim=q.hit.primID[i]; h[i].u=q.hit.u[i]; h[i].v=q.hit.v[i]; h[i].t=q.ray.tfar[i]; h[i].back=q.hit.Ng_x[i]*d[i].x+q.hit.Ng_y[i]*d[i].y+q.hit.Ng_z[i]*d[i].z>0; } }
static int occl16(const V3*o,V3 const*d,int n,float tmax=1e30f){ alignas(64) RTCRay16 q; alignas(64) int val[16]; for(int i=0;i<16;i++){ int k=i<n?i:0; val[i]=i<n?-1:0; q.org_x[i]=o[k].x; q.org_y[i]=o[k].y; q.org_z[i]=o[k].z; q.dir_x[i]=d[k].x; q.dir_y[i]=d[k].y; q.dir_z[i]=d[k].z; q.tnear[i]=0; q.tfar[i]=tmax; q.time[i]=0; q.mask[i]=-1; q.id[i]=i; q.flags[i]=0; }
  RTCOccludedArguments a; rtcInitOccludedArguments(&a); a.flags=RTC_RAY_QUERY_FLAG_COHERENT; rtcOccluded16(val,S,&q,&a); int c=0; for(int i=0;i<n;i++) c+=q.tfar[i]<0; return c; }
// ---------- 光 ----------
static V3 sunD,sunE; static float sunR; static V3 skyZ,skyH,skyG,skyS; static const int SE=24,SA=72; static vector<V3> skyL;
static V3 sky_dir(V3 d){ float y=max(0.f,d.y); float a=powf(1-y,3.2f); V3 c=skyZ*(1-a)+skyH*a; float m=max(0.f,dot(d,sunD)); c=c+skyS*(powf(m,6.f)*.35f+powf(m,60.f)*.8f); if(d.y<0) c=skyG; return c; }
static int sky_id(V3 d){ if(d.y<0) return SE*SA; int e=min(SE-1,(int)(d.y*SE)); float a=atan2f(d.x,d.z)*(float)(1/(2*M_PI)); a-=floorf(a); return e*SA+min(SA-1,(int)(a*SA)); }
static void sky_init(){ sunD=norm(cv("sun_dir",V3(-.55,.78,.3))); sunE=cv("sun_e",V3(4,3.6,3)); sunR=cf("sun_deg",.6f)*(float)M_PI/180; skyZ=cv("sky_zenith",V3(.4,.6,1)); skyH=cv("sky_horizon",V3(.8,.9,1)); skyG=cv("sky_ground",V3(.4,.35,.3)); skyS=cv("sky_glow",V3(.5,.4,.3));
  skyL.assign(SE*SA+1,V3()); for(int e=0;e<SE;e++)for(int a=0;a<SA;a++){ V3 s; for(int i=0;i<16;i++){ float y=(e+(i%4+.5f)/4)/SE,ph=(a+(i/4+.5f)/4)/SA*2*M_PI,r=sqrtf(1-y*y); s=s+sky_dir(V3(sinf(ph)*r,y,cosf(ph)*r)); } skyL[e*SA+a]=s*(1/16.f);} skyL[SE*SA]=skyG; }
// ---------- 要素 ----------
struct Node{ V3 rho,tau; int mate; float area; V3 c,n; };
struct Smp{ V3 p,n; }; // 要素の上の標本点
static vector<Node> E; static size_t nFront=0; static vector<u32> texNode;
struct Texel{ V3 p,n,du,dv; int mesh; u32 prim; }; static vector<Texel> T; // 基準解像度の受け手
static float gEps=2e-4f;
static vector<u32> Ip,Ii; static vector<float> Ic; static vector<int> Im; // 要素の部品一覧：Im<0 はテクセル、それ以外はメッシュ番号
template<class Fn> static void raster(const Mesh&m,float sc,Fn fn){ // UV 平面でテクセル中心を拾う
  #pragma omp parallel for schedule(dynamic,256)
  for(u32 f=0;f<m.nf;f++){ const u32*i=&m.I[f*3]; float x[3],y[3]; for(int k=0;k<3;k++){ x[k]=m.UV[i[k]*2]*sc; y[k]=m.UV[i[k]*2+1]*sc; } float A=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]); if(fabsf(A)<1e-12f) continue; const float g=.51f*(sc>1.5f?1.f:.0f)+.002f;
    int xa=max(0,(int)floorf(min({x[0],x[1],x[2]})-.5f-g)),xb=min((int)(AW*sc)-1,(int)ceilf(max({x[0],x[1],x[2]})-.5f+g)),ya=max(0,(int)floorf(min({y[0],y[1],y[2]})-.5f-g)),yb=min((int)(AH*sc)-1,(int)ceilf(max({y[0],y[1],y[2]})-.5f+g));
    for(int Y=ya;Y<=yb;Y++)for(int X=xa;X<=xb;X++){ float px=X+.5f,py=Y+.5f; float w0=((x[1]-px)*(y[2]-py)-(x[2]-px)*(y[1]-py))/A,w1=((x[2]-px)*(y[0]-py)-(x[0]-px)*(y[2]-py))/A,w2=1-w0-w1; 
      float out=max({-w0,-w1,-w2,0.f}); // 三角形の外へのはみ出し（重心座標）。半テクセルまで許して端を埋める
      float l=0; if(out>0){ float e0=hypotf(x[2]-x[1],y[2]-y[1]),e1=hypotf(x[0]-x[2],y[0]-y[2]),e2=hypotf(x[1]-x[0],y[1]-y[0]); float aA=fabsf(A); l=max({-w0*aA/max(e0,1e-9f),-w1*aA/max(e1,1e-9f),-w2*aA/max(e2,1e-9f)}); if(l>g) continue; }
      fn(f,X,Y,w0,w1,w2,l); } } }
static vector<float> texDist;
static void build_texels(){ T.assign((size_t)AW*AH,Texel{V3(),V3(),V3(),V3(),-1,0}); texDist.assign((size_t)AW*AH,1e9f); for(size_t mi=0;mi<M.size();mi++){ auto&m=M[mi]; if(!m.lm) continue; raster(m,1,[&](u32 f,int X,int Y,float a,float b,float c,float l){ size_t k=(size_t)Y*AW+X; if(l>=texDist[k]) return; const u32*i=&m.I[f*3]; Texel t; t.mesh=mi; t.prim=f; t.p=m.V[i[0]]*a+m.V[i[1]]*b+m.V[i[2]]*c; t.n=norm(m.N[i[0]]*a+m.N[i[1]]*b+m.N[i[2]]*c);
      V3 e1=m.V[i[1]]-m.V[i[0]],e2=m.V[i[2]]-m.V[i[0]]; float x1=m.UV[i[1]*2]-m.UV[i[0]*2],y1=m.UV[i[1]*2+1]-m.UV[i[0]*2+1],x2=m.UV[i[2]*2]-m.UV[i[0]*2],y2=m.UV[i[2]*2+1]-m.UV[i[0]*2+1]; float r=1/(x1*y2-x2*y1); t.du=(e1*y2-e2*y1)*r; t.dv=(e2*x1-e1*x2)*r;
      #pragma omp critical
      if(l<texDist[k]){ T[k]=t; texDist[k]=l; } }); } size_t n=0; for(auto&t:T)n+=t.mesh>=0; printf("texels: %zu used (%.0f%% of atlas)\n",n,100.*n/T.size()); }
static float hScale=1;
struct Key{ int m,a,b,c,d; bool operator==(const Key&o)const{return m==o.m&&a==o.a&&b==o.b&&c==o.c&&d==o.d;} }; struct KH{ size_t operator()(const Key&k)const{ u64 h=k.m; for(int v:{k.a,k.b,k.c,k.d}) h=(h^(u32)v)*0x100000001B3ull^(h>>29); return h; } };
static V3 tri_n(const Mesh&m,u32 f,float*area=nullptr){ const u32*i=&m.I[f*3]; V3 c=cross(m.V[i[1]]-m.V[i[0]],m.V[i[2]]-m.V[i[0]]); float l=len(c); if(area)*area=l*.5f; return l>0?c*(1/l):V3(0,1,0); }
static int nbin(V3 n){ // 26 方向の量子化（同じ向きの面だけを一つの要素にまとめる）
  auto q=[](float v){ return v>.38f?2:v<-.38f?0:1; }; return q(n.x)*9+q(n.y)*3+q(n.z); }
static void build_elements(){ double t0=now(); E.clear(); texNode.assign((size_t)AW*AH,~0u); vector<double> ar; vector<V3> ca,cc,cn; vector<int> two; vector<V3> tau; Im.clear(); unordered_map<Key,u32,KH> H; vector<pair<u32,u32>> items; vector<float> iw;
  auto add=[&](const Mesh&m,int im){ ar.push_back(0); ca.push_back(V3()); cc.push_back(V3()); cn.push_back(V3()); two.push_back(m.two); tau.push_back(V3(m.tau[0],m.tau[1],m.tau[2])); Im.push_back(im); return (u32)ar.size()-1; };
  auto find=[&](const Key&k,const Mesh&m,int im){ auto it=H.find(k); if(it!=H.end()) return it->second; u32 e=add(m,im); H[k]=e; return e; };
  for(int y=0;y<AH;y++)for(int x=0;x<AW;x++){ auto&t=T[(size_t)y*AW+x]; if(t.mesh<0) continue; auto&m=M[t.mesh]; int bx=min(512,max(1,(int)lroundf(m.h*hScale/max(1e-6f,len(t.du))))),by=min(512,max(1,(int)lroundf(m.h*hScale/max(1e-6f,len(t.dv))))); const u32*i=&m.I[t.prim*3];
      u32 e=find(Key{t.mesh,x/bx+(bx<<20),y/by+(by<<20),nbin(t.n),0},m,-1); double w=len(cross(t.du,t.dv)); ar[e]+=w; ca[e]=ca[e]+(m.A[i[0]]+m.A[i[1]]+m.A[i[2]])*(float)(w/3); cc[e]=cc[e]+t.p*(float)w; cn[e]=cn[e]+t.n*(float)w; texNode[(size_t)y*AW+x]=e; items.push_back({e,(u32)((size_t)y*AW+x)}); iw.push_back(w); }
  H.clear(); size_t nlm=ar.size();
  for(size_t mi=0;mi<M.size();mi++){ auto&m=M[mi]; if(m.lm) continue; m.triNode.resize(m.nf); float h=m.h*hScale; for(u32 f=0;f<m.nf;f++){ const u32*i=&m.I[f*3]; float a; V3 n=tri_n(m,f,&a); V3 c=(m.V[i[0]]+m.V[i[1]]+m.V[i[2]])*(1/3.f); u32 e=find(Key{(int)mi,(int)floorf(c.x/h),(int)floorf(c.y/h),(int)floorf(c.z/h),nbin(n)},m,mi);
      ar[e]+=a; ca[e]=ca[e]+(m.A[i[0]]+m.A[i[1]]+m.A[i[2]])*(a/3); cc[e]=cc[e]+c*a; cn[e]=cn[e]+n*a; m.triNode[f]=e; items.push_back({e,f}); iw.push_back(a); } }
  size_t n=ar.size(); E.resize(n); Ip.assign(n+1,0); for(auto&p:items)Ip[p.first+1]++; for(size_t e=0;e<n;e++)Ip[e+1]+=Ip[e]; Ii.resize(items.size()); Ic.resize(items.size()); { vector<u32> q(Ip.begin(),Ip.end()-1); vector<float> c(n,0); for(size_t k=0;k<items.size();k++){ u32 e=items[k].first; c[e]+=iw[k]; Ii[q[e]]=items[k].second; Ic[q[e]++]=c[e]; } }
  for(size_t e=0;e<n;e++){ Node&d=E[e]; float a=max(1e-12,ar[e]); d.area=ar[e]; d.rho=ca[e]*(1/a); d.c=cc[e]*(1/a); d.n=norm(cn[e]); d.tau=tau[e]; d.mate=-1; }
  nFront=n; for(size_t e=0;e<n;e++) if(two[e]){ Node d=E[e]; d.n=d.n*-1; d.mate=e; E[e].mate=E.size(); E.push_back(d); }
  double A=0; for(size_t e=0;e<n;e++)A+=E[e].area; printf("elements: %zu (lightmap %zu, mesh %zu, back sides %zu), surface %.0f m2, %.2fs\n",E.size(),nlm,n-nlm,E.size()-n,A,now()-t0); }
static inline Smp elem_sample(size_t e,float z,Rng&R){ // 要素の面の上の一点を面積に比例して選ぶ（z は 0..1 の層別値）
  float sg=1; if(e>=nFront){ e=E[e].mate; sg=-1; } u32 a=Ip[e],b=Ip[e+1]; float w=z*Ic[b-1]; u32 k=lower_bound(Ic.begin()+a,Ic.begin()+b,w)-Ic.begin(); if(k>=b)k=b-1; Smp s; if(Im[e]<0){ const Texel&t=T[Ii[k]]; s.p=t.p+t.du*((R.f()-.5f)*.7f)+t.dv*((R.f()-.5f)*.7f); s.n=t.n*sg; } else { const Mesh&m=M[Im[e]]; u32 f=Ii[k]; const u32*i=&m.I[f*3]; float u=R.f(),v=R.f(); if(u+v>1){u=1-u;v=1-v;} s.p=m.V[i[0]]*(1-u-v)+m.V[i[1]]*u+m.V[i[2]]*v; s.n=tri_n(m,f)*sg; } return s; }
static inline u32 hit_node(const Hit&h){ // 当たった場所の要素番号。~0 は「閉じた物の内側」
  const Mesh&m=M[h.mesh]; u32 e; if(m.lm){ const u32*i=&m.I[h.prim*3]; float w=1-h.u-h.v; int X=(int)(m.UV[i[0]*2]*w+m.UV[i[1]*2]*h.u+m.UV[i[2]*2]*h.v),Y=(int)(m.UV[i[0]*2+1]*w+m.UV[i[1]*2+1]*h.u+m.UV[i[2]*2+1]*h.v); X=min(max(X,0),AW-1); Y=min(max(Y,0),AH-1); e=texNode[(size_t)Y*AW+X]; if(e==~0u) return e; } else e=m.triNode[h.prim]; if(h.back){ if(E[e].mate<0) return ~0u; return E[e].mate; } return e; }
// ---------- 余弦分布の層別標本 ----------
static vector<V3> cosdirs; static thread_local float PHU=-1,PHV=0; static int CN=0;
static void make_dirs(int n){ // √n×√n の層を同心円写像で円盤へ、Malley 法。16 本ずつ近い向きが並ぶ順に置く
  int s=max(4,(int)lround(sqrt((double)n)/4)*4); CN=s*s; cosdirs.resize(CN); int k=0; for(int by=0;by<s;by+=4)for(int bx=0;bx<s;bx+=4)for(int y=0;y<4;y++)for(int x=0;x<4;x++) cosdirs[k++]=V3((bx+x),(by+y),s); }
static inline V3 cdir(int k,float ju,float jv){ V3 c=cosdirs[k]; float u=(c.x+ju)/c.z,v=(c.y+jv)/c.z; float a=2*u-1,b=2*v-1,r,p; if(a==0&&b==0) return V3(0,0,1); if(a*a>b*b){ r=a; p=(float)(M_PI/4)*(b/a);} else { r=b; p=(float)(M_PI/2)-(float)(M_PI/4)*(a/b);} float x=r*cosf(p),y=r*sinf(p); return V3(x,y,sqrtf(max(0.f,1-r*r))); }
static inline V3 toW(V3 l,V3 t,V3 b,V3 n){ return t*l.x+b*l.y+n*l.z; }
// ---------- フォームファクタ行列（CSR） ----------
static vector<u64> Fp; static vector<u32> Fj; static vector<float> Fw; static vector<float> Finv;
static double stFF=0,stSolve=0; static int stIt=0,stRays=0;
static void form_factors(int rays){ double t=now(); make_dirs(rays); size_t n=E.size(); vector<vector<pair<u32,u32>>> rows(n); Finv.assign(n,0); u32 SK=n; size_t tot=0;
  #pragma omp parallel for schedule(dynamic,256) reduction(+:tot)
  for(size_t e=0;e<n;e++){ Rng R(e*7919+13); vector<u32> ids; ids.reserve(CN); V3 o[16],d[16]; Hit h[16]; u32 bad=0; for(int k=0;k<CN;k+=16){ for(int q=0;q<16;q++){ Smp s=elem_sample(e,((k/16*5+q*(CN/16+1))%CN+R.f())/CN,R); V3 tt,bb; frame(s.n,tt,bb); d[q]=toW(cdir(k+q,R.f(),R.f()),tt,bb,s.n); o[q]=s.p+s.n*gEps; } trace16(o,d,16,h); for(int q=0;q<16;q++){ if(h[q].mesh<0) ids.push_back(SK+sky_id(d[q])); else { u32 j=hit_node(h[q]); if(j==~0u) bad++; else ids.push_back(j); } } }
    tot+=CN; Finv[e]=(float)bad/CN; sort(ids.begin(),ids.end()); auto&r=rows[e]; for(size_t a=0;a<ids.size();){ size_t b=a; while(b<ids.size()&&ids[b]==ids[a])b++; r.push_back({ids[a],(u32)(b-a)}); a=b; } r.shrink_to_fit(); }
  Fp.assign(n+1,0); for(size_t e=0;e<n;e++)Fp[e+1]=Fp[e]+rows[e].size(); Fj.resize(Fp[n]); Fw.resize(Fp[n]);
  #pragma omp parallel for schedule(static)
  for(size_t e=0;e<n;e++){ u32 s=0; for(auto&p:rows[e])s+=p.second; float w=s?1.f/s:0; u64 k=Fp[e]; for(auto&p:rows[e]){ Fj[k]=p.first; Fw[k]=p.second*w; k++; } }
  double dt=now()-t; stFF=dt; stRays=CN; double bad=0; for(float f:Finv)bad+=f; printf("form factors: %d rays x %zu elements = %.1fM rays, %.2fs (%.1fM rays/s), nonzeros %.1fM (%.2f%% of N^2), %.0f MB, inside-hits %.2f%%\n",CN,n,tot/1e6,dt,tot/1e6/dt,Fp[n]/1e6,100.*Fp[n]/((double)n*n),Fp[n]*8/1e6,100*bad/n); }
static void reciprocity(){ // A_i F_ij = A_j F_ji の破れを面積加重で測る（大きい組だけ）
  unordered_map<u64,float> m; double s=0,d=0; size_t n=E.size(),c=0; for(size_t i=0;i<n;i+=max<size_t>(1,n/4000)){ for(u64 k=Fp[i];k<Fp[i+1];k++){ u32 j=Fj[k]; if(j>=n||Fw[k]<.01f) continue; float b=0; for(u64 q=Fp[j];q<Fp[j+1];q++) if(Fj[q]==i){b=Fw[q];break;} double x=E[i].area*Fw[k],y=E[j].area*b; s+=x+y; d+=fabs(x-y); c++; } } if(c) printf("reciprocity: %zu large pairs, |AiFij-AjFji|/(sum) = %.3f\n",c,d/s); }
// ---------- 太陽 ----------
static vector<V3> sdisc; static void sun_dirs(int n){ sdisc.resize(n); V3 t,b; frame(sunD,t,b); for(int i=0;i<n;i++){ float r=sqrtf((i+.5f)/n)*tanf(sunR),p=i*2.39996323f; sdisc[i]=norm(sunD+t*(r*cosf(p))+b*(r*sinf(p))); } }
static vector<V3> Es; // 要素に当たる直射の放射照度
static void sun_elements(){ double t=now(); const int K=64; sun_dirs(K); size_t n=E.size(); Es.assign(n,V3()); 
  #pragma omp parallel for schedule(dynamic,512)
  for(size_t e=0;e<n;e++){ Rng R(e*131+9); V3 o[16],d[16]; float s=0; int c=0; float kk[16]; auto flush=[&](){ if(!c) return; float m=0; for(int i=0;i<c;i++) m+=kk[i]; int hid=occl16(o,d,c); s+=m*(c-hid)/c; c=0; }; for(int q=0;q<K;q++){ Smp p=elem_sample(e,(q+R.f())/K,R); float k=dot(p.n,sunD); if(k<=0) continue; o[c]=p.p+p.n*gEps; d[c]=sdisc[(q*37+e)%K]; kk[c++]=k; if(c==16) flush(); } flush(); Es[e]=sunE*(s/K); }
  printf("sun on elements: %.2fs\n",now()-t); }
// ---------- 解法 ----------
typedef vector<V3> Vec;
static void apply(const Vec&B,bool withSky,Vec&H){ size_t n=E.size(); H.resize(n);
  #pragma omp parallel for schedule(dynamic,512)
  for(size_t e=0;e<n;e++){ float x=0,y=0,z=0; for(u64 k=Fp[e];k<Fp[e+1];k++){ u32 j=Fj[k]; float w=Fw[k]; if(j<n){ x+=B[j].x*w; y+=B[j].y*w; z+=B[j].z*w; } else if(withSky){ const V3&s=skyL[j-n]; x+=s.x*w; y+=s.y*w; z+=s.z*w; } } H[e]=V3(x,y,z); } }
static inline V3 refl(size_t e,const vector<V3>&rho,const vector<V3>&tau,const Vec&H){ V3 r=rho[e]*H[e]; if(E[e].mate>=0) r=r+tau[e]*H[E[e].mate]; return r; }
struct Sol{ Vec B; vector<Vec> hist; vector<double> res,tm; };
// Jacobi：1 回の反復がちょうど「光が 1 回跳ね返る」ことに当たる
static Sol solve(const vector<V3>&rho,const vector<V3>&tau,bool useSun,bool useSky,int maxit,double tol,vector<int> keep,const char*tag){ double t=now(); size_t n=E.size(); Sol s; Vec H,D(n),B(n),N(n); Vec Z(n); apply(Z,useSky,H); for(size_t e=0;e<n;e++) if(useSun) H[e]=H[e]+Es[e]; for(size_t e=0;e<n;e++) D[e]=refl(e,rho,tau,H); // D = 1 回目の跳ね返り
  B=D; double tot0=0; for(size_t e=0;e<n;e++)tot0+=E[e].area*lum(D[e]); int it=1; auto k=[&](int i){ for(int q:keep) if(q==i) s.hist.push_back(B); }; k(1); Vec dB=D;
  for(;it<maxit;){ apply(dB,false,H); 
    #pragma omp parallel for schedule(static)
    for(size_t e=0;e<n;e++) N[e]=refl(e,rho,tau,H);
    double r=0; for(size_t e=0;e<n;e++){ r+=E[e].area*lum(N[e]); B[e]=B[e]+N[e]; } dB.swap(N); it++; k(it); double rr=r/tot0; s.res.push_back(rr); s.tm.push_back(now()-t); if(rr<tol) break; }
  double tot=0; for(size_t e=0;e<n;e++)tot+=E[e].area*lum(B[e]); printf("solve[%s]: Jacobi %d iterations, residual %.2e, %.2fs, total/first-bounce = %.2f\n",tag,it,s.res.empty()?0:s.res.back(),now()-t,tot/tot0); while(s.hist.size()<keep.size()) s.hist.push_back(B); s.B=B; return s; }
static void compare_solvers(const vector<V3>&rho,const vector<V3>&tau,const Vec&ref,const string&out){ // 収束の速さ比べ：Jacobi / Gauss-Seidel / 進行的放射（Southwell）
  size_t n=E.size(); Vec H,Z(n),D(n); apply(Z,true,H); for(size_t e=0;e<n;e++) D[e]=rho[e]*(H[e]+Es[e])+(E[e].mate>=0?tau[e]*(H[E[e].mate]+Es[E[e].mate]):V3()); double nr=0; for(size_t e=0;e<n;e++) nr+=E[e].area*lum(ref[e]); auto err=[&](const Vec&B){ double s=0; for(size_t e=0;e<n;e++){ V3 d=B[e]-ref[e]; s+=E[e].area*(fabs(d.x)*.2126+fabs(d.y)*.7152+fabs(d.z)*.0722);} return s/nr; };
  FILE*f=fopen((out+"/convergence.csv").c_str(),"w"); fprintf(f,"method,iteration,seconds,rel_error\n"); { Vec B=D,N(n); double t=now(),te=0; for(int i=1;i<=60;i++){ double e0=now(); double e=err(B); te+=now()-e0; fprintf(f,"jacobi,%d,%.4f,%.6e\n",i,now()-t-te,e); if(e<1e-5)break; apply(B,false,H); for(size_t k=0;k<n;k++) N[k]=D[k]+refl(k,rho,tau,H); B.swap(N);} }
  { Vec B(n),G(n); double t=now(),te=0; for(int i=1;i<=60;i++){ // 赤黒に分けた並列 Gauss-Seidel（同じ組の中だけ古い値を使う）
      for(int c=0;c<8;c++){
        #pragma omp parallel for schedule(dynamic,512)
        for(size_t e=c;e<n;e+=8){ float x=0,y=0,z=0; for(u64 k=Fp[e];k<Fp[e+1];k++){ u32 j=Fj[k]; if(j<n){ float w=Fw[k]; x+=B[j].x*w; y+=B[j].y*w; z+=B[j].z*w; } } G[e]=V3(x,y,z); }
        for(size_t e=c;e<n;e+=8){ V3 b=D[e]+rho[e]*G[e]; if(E[e].mate>=0) b=b+tau[e]*G[E[e].mate]; B[e]=b; } }
      double e0=now(); double e=err(B); te+=now()-e0; fprintf(f,"gauss-seidel,%d,%.4f,%.6e\n",i,now()-t-te,e); if(e<1e-5)break; } }
  { // 進行的放射：最も光を溜めた要素から順に放つ。F の列が要るので転置を作る
    double t=now(); vector<u64> Tp(n+1,0); for(size_t e=0;e<n;e++)for(u64 k=Fp[e];k<Fp[e+1];k++) if(Fj[k]<n) Tp[Fj[k]+1]++; for(size_t i=0;i<n;i++)Tp[i+1]+=Tp[i]; vector<u32> Ti(Tp[n]); vector<float> Tw(Tp[n]); vector<u64> q(Tp.begin(),Tp.end()-1); for(size_t e=0;e<n;e++)for(u64 k=Fp[e];k<Fp[e+1];k++){ u32 j=Fj[k]; if(j<n){ Ti[q[j]]=e; Tw[q[j]++]=Fw[k]; } } Vec B=D,U=D; double tt=now()-t; t=now(); double te=0; size_t shots=0; size_t K=max<size_t>(1,n/200);
    vector<u32> ord(n); iota(ord.begin(),ord.end(),0); for(int i=1;i<=1200;i++){ auto key=[&](u32 a){ return E[a].area*lum(U[a]); }; nth_element(ord.begin(),ord.begin()+K,ord.end(),[&](u32 a,u32 b){return key(a)>key(b);}); for(size_t s=0;s<K;s++){ u32 j=ord[s]; V3 u=U[j]; U[j]=V3(); for(u64 k=Tp[j];k<Tp[j+1];k++){ u32 e=Ti[k]; V3 g=u*Tw[k]; V3 d=rho[e]*g; B[e]=B[e]+d; U[e]=U[e]+d; int m=E[e].mate; if(m>=0){ V3 d2=tau[m]*g; B[m]=B[m]+d2; U[m]=U[m]+d2; } } } shots+=K; if(i%10==0||i==1){ double e0=now(); double e=err(B); te+=now()-e0; fprintf(f,"southwell,%.3f,%.4f,%.6e\n",(double)shots/n,tt+now()-t-te,e); if(e<1e-4)break; } } }
  fclose(f); }
// ---------- 出力 ----------
static void wr(const string&p,const void*d,size_t n){ FILE*f=fopen(p.c_str(),"wb"); fwrite(d,1,n,f); fclose(f); }
static vector<Vec> SB; static vector<int> SK_; // 集め直しに使う解の組と、空の直接光を足すか
// 受け手 1 点ぶん：半球の光線 → 当たった要素の B を全組まとめて足す
template<class Org> static float gather_point(Org org,int rays0,Rng&R,vector<V3>&acc,const vector<float>&BB,int ns){ (void)rays0; V3 o[16],d[16]; Hit h[16]; int bad=0,ok=0; int st=(ns*3+15)/16*16; alignas(64) float A[96]; memset(A,0,sizeof A); V3 sk; float cu=R.f(),cv_=R.f(),jt=.5f; if(PHU>=0){ cu=PHU; cv_=PHV; jt=.12f; }
  for(int k=0;k<CN;k+=16){ for(int q=0;q<16;q++){ V3 p,n; org(k+q,R,p,n); V3 tt,bb; frame(n,tt,bb); float u=cu+R.f()*jt,v=cv_+R.f()*jt; u-=floorf(u); v-=floorf(v); d[q]=toW(cdir(k+q,u,v),tt,bb,n); o[q]=p+n*gEps; } trace16(o,d,16,h);
    for(int q=0;q<16;q++){ if(h[q].mesh<0){ sk=sk+sky_dir(d[q]); ok++; } else { u32 j=hit_node(h[q]); if(j==~0u){ bad++; continue;} ok++; const float*b=&BB[(size_t)j*st]; for(int i=0;i<st;i++) A[i]+=b[i]; } } }
  float w=ok?1.f/ok:0; for(int s=0;s<ns;s++) acc[s]=V3(A[s*3],A[s*3+1],A[s*3+2])*w+(SK_[s]?sk*w:V3()); return (float)bad/CN; }
static int FV=0; // 頂点の受け手の光線数（0 なら地図と同じ）
static void final_gather(int rays,int sunspp,const string&out){ double t=now(); make_dirs(rays); int ns=SB.size(); size_t n=E.size(); int st=(ns*3+15)/16*16; vector<float> BB(n*st,0.f); for(size_t e=0;e<n;e++)for(int s=0;s<ns;s++){ BB[e*st+s*3]=SB[s][e].x; BB[e*st+s*3+1]=SB[s][e].y; BB[e*st+s*3+2]=SB[s][e].z; }
  // 基準アトラス
  size_t nt=(size_t)AW*AH; vector<float> L(nt*3*ns,0.f); vector<float> bad(nt,1.f); size_t cnt=0;
  if(AW){
  // 図の四辺の端から内向きに寄せる量（隅の面に出発点が食い込まないように）
  auto edge=[&](int x,int y){ return x<0||y<0||x>=AW||y>=AH||T[(size_t)y*AW+x].mesh<0; };
  #pragma omp parallel for schedule(dynamic,8) reduction(+:cnt)
  for(int y=0;y<AH;y++){ vector<V3> a(ns); for(int x=0;x<AW;x++){ size_t k=(size_t)y*AW+x; const Texel&tx=T[k]; if(tx.mesh<0) continue; Rng R(k*31+5); int me=tx.mesh; auto jump=[&](int xx,int yy){ if(edge(xx,yy)) return true; const Texel&q=T[(size_t)yy*AW+xx]; return q.mesh!=me||len(q.p-tx.p)>3*(len(tx.du)+len(tx.dv)); };
      float ua=jump(x-1,y)?.12f:-.5f,ub=jump(x+1,y)?-.12f:.5f,va=jump(x,y-1)?.12f:-.5f,vb=jump(x,y+1)?-.12f:.5f; if(ua>ub)ua=ub=0; if(va>vb)va=vb=0; if(ua>0)ub=max(ub,ua+.3f); if(ub<0)ua=min(ua,ub-.3f); if(va>0)vb=max(vb,va+.3f); if(vb<0)va=min(va,vb-.3f);
      { double a1=x*.7548776662+y*.5698402910,a2=x*.5698402910-y*.7548776662; PHU=a1-floor(a1); PHV=a2-floor(a2); } // 隣り合う点に散らし方の位相を配る（均すと粒が消えやすい）
      bad[k]=gather_point([&](int,Rng&r,V3&p,V3&nn){ p=tx.p+tx.du*(ua+(ub-ua)*r.f())+tx.dv*(va+(vb-va)*r.f()); nn=tx.n; },rays,R,a,BB,ns); PHU=-1; for(int s=0;s<ns;s++){ L[(k*ns+s)*3]=a[s].x; L[(k*ns+s)*3+1]=a[s].y; L[(k*ns+s)*3+2]=a[s].z; } cnt++; } }
  double dt=now()-t; printf("gather lightmap: %zu texels x %d rays, %.2fs (%.1fM rays/s)\n",cnt,CN,dt,cnt*(double)CN/1e6/dt); wr(out+"/lm.f32",L.data(),L.size()*4); wr(out+"/lm_bad.f32",bad.data(),bad.size()*4);
  }
  // 頂点の受け手：頂点のまわりの三角形の上に、頂点に近いほど濃く出発点を散らす（線形要素の形関数で平均する）
  if(FV) make_dirs(FV); t=now(); u32 base=0; for(auto&m:M){ if(m.lm) continue; m.lbase=base; base+=m.nv*(m.two?2:1); } vector<float> VL((size_t)base*3*ns,0.f); vector<float> VB(base,0.f); vector<float> VS(base,0.f); sun_dirs(sunspp); size_t rays_=0; ofstream idx(out+"/vtx.txt");
  for(auto&m:M){ if(m.lm) continue; idx<<m.name<<" "<<m.lbase<<" "<<m.nv<<" "<<m.two<<"\n"; vector<u32> p(m.nv+1,0),q(m.nf*3); for(u32 i:m.I)p[i+1]++; for(u32 i=0;i<m.nv;i++)p[i+1]+=p[i]; vector<u32> w(p.begin(),p.end()-1); for(u32 f=0;f<m.nf;f++)for(int k=0;k<3;k++)q[w[m.I[f*3+k]]++]=f*3+k;
    #pragma omp parallel for schedule(dynamic,64) reduction(+:rays_)
    for(u32 v=0;v<m.nv;v++){ if(p[v+1]==p[v]) continue; if(m.cast==3&&v%3!=(v/3)%3) continue; /* 毛：芯の点ごとに1方向だけ集め、後で毛に沿って均す */ vector<V3> a(ns); int c=p[v+1]-p[v]; vector<float> cum(c); float s=0; for(int i=0;i<c;i++){ float A; tri_n(m,q[p[v]+i]/3,&A); s+=A+1e-12f; cum[i]=s; }
      for(int side=0;side<(m.two?2:1);side++){ Rng R((u64)(m.lbase+v)*2+side+77); float sg=side?-1.f:1.f; auto org=[&](int,Rng&r,V3&P,V3&Nn){ float z=r.f()*s; int i=lower_bound(cum.begin(),cum.end(),z)-cum.begin(); if(i>=c)i=c-1; u32 fc=q[p[v]+i],f=fc/3,k=fc%3; u32 i0=m.I[f*3+k],i1=m.I[f*3+(k+1)%3],i2=m.I[f*3+(k+2)%3]; float t1=1-sqrtf(r.f()),t2=r.f(); t1*=.8f; float w1=t1*t2,w2=t1*(1-t2),w0=1-w1-w2; if(w1+w2<.03f){ float e=.03f; w1=w2=e*.5f; w0=1-e; } P=m.V[i0]*w0+m.V[i1]*w1+m.V[i2]*w2; Nn=norm(m.N[i0]*w0+m.N[i1]*w1+m.N[i2]*w2)*sg; V3 g=tri_n(m,f)*sg; if(dot(Nn,g)<.15f) Nn=norm(Nn+g*(.16f-dot(Nn,g)+.2f)); P=P+g*gEps; };
        size_t k=m.lbase+v+(side?m.nv:0); VB[k]=gather_point(org,rays,R,a,BB,ns); rays_+=CN; for(int z=0;z<ns;z++){ VL[(k*ns+z)*3]=a[z].x; VL[(k*ns+z)*3+1]=a[z].y; VL[(k*ns+z)*3+2]=a[z].z; }
        V3 o[16],d[16]; int vis=0; for(int i=0;i<sunspp;i+=16){ int nn=min(16,sunspp-i); for(int j=0;j<nn;j++){ V3 Nn; org(0,R,o[j],Nn); o[j]=o[j]+Nn*gEps; d[j]=sdisc[i+j]; } vis+=nn-occl16(o,d,nn); } VS[k]=(float)vis/sunspp; } } }
  if(base) printf("gather vertices: %u light vertices x %d rays, %.2fs (%.1fM rays/s)\n",base,CN,now()-t,rays_/1e6/max(1e-9,now()-t)); wr(out+"/vtx.f32",VL.data(),VL.size()*4); wr(out+"/vtx_bad.f32",VB.data(),VB.size()*4); wr(out+"/vtx_sun.f32",VS.data(),VS.size()*4); }
static void sun_map(int sc,int spp,const string&out){ if(!AW) return; double t=now(); int W=AW*sc,HH=AH*sc; vector<uint8_t> S8((size_t)W*HH,0); vector<float> best((size_t)W*HH,1e9f); sun_dirs(spp); 
  for(auto&m:M){ if(!m.lm) continue; raster(m,sc,[&](u32 f,int X,int Y,float a,float b,float c,float l){ size_t k=(size_t)Y*W+X; if(l>=best[k]) return; best[k]=l; // はみ出しは縁へ寄せる
      float s=max(a,0.f)+max(b,0.f)+max(c,0.f); a=max(a,0.f)/s; b=max(b,0.f)/s; c=max(c,0.f)/s; { float e=.004f; a=a*(1-3*e)+e; b=b*(1-3*e)+e; c=c*(1-3*e)+e; } const u32*i=&m.I[f*3]; V3 p=m.V[i[0]]*a+m.V[i[1]]*b+m.V[i[2]]*c,n=norm(m.N[i[0]]*a+m.N[i[1]]*b+m.N[i[2]]*c); if(dot(n,sunD)<=0&&!m.two){ S8[k]=0; return; } V3 g=tri_n(m,f); if(dot(g,sunD)<0) g=g*-1; int v=0; V3 o[16],d[16]; for(int q=0;q<spp;q+=16){ int nn=min(16,spp-q); for(int j=0;j<nn;j++){ o[j]=p+g*(gEps*2); d[j]=sdisc[q+j]; } v+=nn-occl16(o,d,nn); } S8[k]=(uint8_t)lroundf(255.f*v/spp); }); }
  wr(out+"/sun.u8",S8.data(),S8.size()); printf("sun map: %dx%d, %d disc samples, %.2fs\n",W,HH,spp,now()-t); }
// ---------- 検証用の画像 ----------
struct Cam{ V3 e,f,r,u; float t; int w,h; };
static V3 albedo(const Hit&h){ const Mesh&m=M[h.mesh]; const u32*i=&m.I[h.prim*3]; return m.A[i[0]]*(1-h.u-h.v)+m.A[i[1]]*h.u+m.A[i[2]]*h.v; }
static void hitgeo(const Hit&h,V3&p,V3&n,V3&g){ const Mesh&m=M[h.mesh]; const u32*i=&m.I[h.prim*3]; float w=1-h.u-h.v; p=m.V[i[0]]*w+m.V[i[1]]*h.u+m.V[i[2]]*h.v; n=norm(m.N[i[0]]*w+m.N[i[1]]*h.u+m.N[i[2]]*h.v); g=tri_n(m,h.prim); if(dot(n,g)<0)n=n*-1; if(h.back){ n=n*-1; g=g*-1; } }
static V3 sun_at(V3 p,V3 n,V3 g,Rng&R){ float c=dot(n,sunD); if(c<=0||dot(g,sunD)<=0) return V3(); V3 o=p+g*gEps*2,d=sdisc[R.next()%sdisc.size()]; return occl16(&o,&d,1)?V3():sunE*c; }
static V3 cosr(V3 n,Rng&R){ float a=R.f()*2*(float)M_PI,r=R.f(); float s=sqrtf(r); V3 t,b; frame(n,t,b); return norm(toW(V3(cosf(a)*s,sinf(a)*s,sqrtf(max(0.f,1-r))),t,b,n)); }
// 経路追跡（検証用の正解）。同じ拡散面・同じ光。戻り値は放射輝度×π を 1 とした明るさ
static V3 path(V3 o,V3 d,Rng&R,int maxd){ V3 L,W(1,1,1); for(int k=0;k<maxd;k++){ Hit h; trace16(&o,&d,1,&h); if(h.mesh<0){ if(1) L=L+W*sky_dir(d); break; } V3 p,n,g; hitgeo(h,p,n,g); const Mesh&m=M[h.mesh]; if(h.back&&!m.two) break; V3 a=albedo(h),tt(m.tau[0],m.tau[1],m.tau[2]); L=L+W*a*sun_at(p,n,g,R); if(m.two) L=L+W*tt*sun_at(p,n*-1,g*-1,R); float pr=max({a.x,a.y,a.z}),pt=m.two?max({tt.x,tt.y,tt.z}):0; float z=R.f(); if(z<pr){ W=W*a*(1/pr); } else if(z<pr+pt){ W=W*tt*(1/pt); n=n*-1; g=g*-1; } else break; o=p+g*gEps; d=cosr(n,R); if(dot(d,g)<=0) break; } return L; }
static void render(const string&out,const string&tag,Cam C,int mode,int spp,int rays){ double t=now(); size_t np=(size_t)C.w*C.h; vector<float> I(np*3),A(np*3); if(mode==1||mode==2) make_dirs(rays); sun_dirs(64); int ns=1,st=16; vector<float> BB; if(mode==1||mode==2){ size_t n=E.size(); BB.assign(n*st,0.f); for(size_t e=0;e<n;e++){ BB[e*st]=SB[0][e].x; BB[e*st+1]=SB[0][e].y; BB[e*st+2]=SB[0][e].z; } SK_={1}; }
  vector<V3> irr; const int IW=64,IH=32; V3 pc=cv("env_pos",V3(0,1.6,0)); if(mode==3){ // 環境マップ方式の模擬：中庭の中心で撮った全方位の光 → 向きだけで決まる放射照度
    const int K=4096; vector<V3> dd(K),ll(K); 
    #pragma omp parallel for schedule(dynamic,16)
    for(int i=0;i<K;i++){ float y=1-2*(i+.5f)/K,p=i*2.39996323f,r=sqrtf(1-y*y); dd[i]=V3(cosf(p)*r,y,sinf(p)*r); Rng R(i+99); V3 s; for(int q=0;q<64;q++) s=s+path(pc,dd[i],R,24); ll[i]=s*(1/64.f); } irr.resize(IW*IH); for(int y=0;y<IH;y++)for(int x=0;x<IW;x++){ float th=(y+.5f)/IH*M_PI,ph=(x+.5f)/IW*2*M_PI; V3 n(sinf(th)*sinf(ph),cosf(th),sinf(th)*cosf(ph)); V3 s; for(int i=0;i<K;i++){ float c=dot(n,dd[i]); if(c>0) s=s+ll[i]*c; } irr[y*IW+x]=s*(4.f/K); } }
  #pragma omp parallel for schedule(dynamic,2)
  for(int y=0;y<C.h;y++)for(int x=0;x<C.w;x++){ size_t k=(size_t)y*C.w+x; Rng R(k*977+3); V3 s,al; int ss=(mode==1||mode==2)?1:spp; for(int q=0;q<ss;q++){ float jx=ss==1?.5f:R.f(),jy=ss==1?.5f:R.f(); V3 d=norm(C.f+C.r*((2*(x+jx)/C.w-1)*C.t*C.w/C.h)+C.u*((1-2*(y+jy)/C.h)*C.t)); if(mode==0){ s=s+path(C.e,d,R,40); continue; } Hit h; trace16(&C.e,&d,1,&h); if(h.mesh<0){ s=s+sky_dir(d); continue; } V3 p,n,g; hitgeo(h,p,n,g); V3 a=albedo(h); const Mesh&m=M[h.mesh]; V3 tt(m.tau[0],m.tau[1],m.tau[2]); V3 E1,E2; vector<V3> ac(1);
        if(mode==4){ u32 j=hit_node(h); if(j!=~0u) s=s+SB[0][j]; continue; } // 要素の解をそのまま見せる
        for(int z=0;z<32;z++){ E1=E1+sun_at(p,n,g,R)*(1/32.f); if(m.two) E2=E2+sun_at(p,n*-1,g*-1,R)*(1/32.f); }
        if(mode==1){ gather_point([&](int,Rng&,V3&P,V3&N){P=p;N=n;},rays,R,ac,BB,ns); E1=E1+ac[0]; if(m.two){ gather_point([&](int,Rng&,V3&P,V3&N){P=p;N=n*-1;},rays,R,ac,BB,ns); E2=E2+ac[0]; } }
        if(mode==3){ auto I2=[&](V3 nn){ float th=acosf(max(-1.f,min(1.f,nn.y)))/(float)M_PI*IH-.5f,ph=atan2f(nn.x,nn.z)/(2*(float)M_PI); ph=(ph-floorf(ph))*IW-.5f; int y0=(int)floorf(th),x0=(int)floorf(ph); float fy=th-y0,fx=ph-x0; auto G=[&](int X,int Y){ return irr[min(max(Y,0),IH-1)*IW+((X%IW)+IW)%IW]; }; return (G(x0,y0)*(1-fx)+G(x0+1,y0)*fx)*(1-fy)+(G(x0,y0+1)*(1-fx)+G(x0+1,y0+1)*fx)*fy; }; float ao=0; const int na=64; for(int z=0;z<na;z+=16){ V3 oo[16],dd[16]; for(int w=0;w<16;w++){ oo[w]=p+g*gEps; dd[w]=cosr(n,R);} ao+=16-occl16(oo,dd,16,1.0f); } ao/=na; E1=E1+I2(n)*ao; if(m.two) E2=E2+I2(n*-1)*ao; }
        s=s+a*E1+tt*E2; }
      s=s*(1.f/ss); I[k*3]=s.x; I[k*3+1]=s.y; I[k*3+2]=s.z; }
  wr(out+"/"+tag+".f32",I.data(),I.size()*4); printf("render[%s] %dx%d: %.2fs\n",tag.c_str(),C.w,C.h,now()-t); }
static Cam camera(int w,int h){ Cam c; c.e=cv("eye",V3(0,1.5,6)); V3 a=cv("at",V3(0,1.4,0)); c.f=norm(a-c.e); c.r=norm(cross(c.f,V3(0,1,0))); c.u=cross(c.r,c.f); c.t=tanf(cf("fov",40)*.5f*(float)M_PI/180); c.w=w; c.h=h; return c; }
// ---------- 自己検査：答えが式で分かる形 ----------
static void selftest(){ auto quad=[&](V3 a,V3 u,V3 v,const char*nm){ Mesh m; m.name=nm; int N=40; m.nv=(N+1)*(N+1); m.nf=N*N*2; m.lm=0; m.two=0; m.cast=1; m.h=100; m.tau[0]=m.tau[1]=m.tau[2]=0; V3 n=norm(cross(u,v)); for(int y=0;y<=N;y++)for(int x=0;x<=N;x++){ m.V.push_back(a+u*((float)x/N)+v*((float)y/N)); m.N.push_back(n); m.A.push_back(V3(.5,.5,.5)); } for(int y=0;y<N;y++)for(int x=0;x<N;x++){ u32 k=y*(N+1)+x; for(u32 q:{k,k+1,k+(u32)N+2,k,k+(u32)N+2,k+(u32)N+1}) m.I.push_back(q);} M.push_back(m); };
  auto run=[&](const char*nm,double ref){ g2m.clear(); build_bvh(); sky_init(); build_elements(); form_factors(65536); double f=0; for(u64 k=Fp[0];k<Fp[1];k++) if(Fj[k]==1) f=Fw[k]; printf("SELFTEST %s: F12=%.5f exact=%.5f err=%.2f%%\n",nm,f,ref,100*(f/ref-1)); M.clear(); };
  quad(V3(0,0,0),V3(0,0,1),V3(1,0,0),"floor"); quad(V3(0,1,0),V3(1,0,0),V3(0,0,1),"ceil"); run("parallel unit squares, distance 1",.199825); quad(V3(0,0,0),V3(0,0,1),V3(1,0,0),"floor"); quad(V3(0,0,0),V3(0,1,0),V3(0,0,1),"wall"); run("perpendicular unit squares, common edge",.200044); }
#include "slots.h"
int main(int argc,char**argv){ setvbuf(stdout,nullptr,_IOLBF,0); if(argc>1&&string(argv[1])=="--selftest"){ selftest(); return 0; } if(argc<3){ puts("rad <scene dir> <out dir> [key=value ...]"); return 1; } string in=argv[1],out=argv[2]; for(int i=3;i<argc;i++){ string s=argv[i]; size_t p=s.find('='); if(p!=string::npos) cfg[s.substr(0,p)]=s.substr(p+1); } mkdir(out.c_str(),0755); if(cf("threads",0)>0) omp_set_num_threads((int)cf("threads",0));
  double t0=now(); load(in); build_bvh(); sky_init(); if(AW) build_texels(); else T.clear(); hScale=cf("hscale",1); build_elements(); sun_elements(); string stage=cs("stage","bake"); int w=(int)cf("w",960),h=(int)cf("h",540);
  size_t n=0; vector<V3> rho,tau,gr,gt; auto mats=[&](){ n=E.size(); rho.resize(n);tau.resize(n);gr.resize(n);gt.resize(n); for(size_t e=0;e<n;e++){ rho[e]=E[e].rho; tau[e]=E[e].mate>=0?E[e].tau:V3(); float a=lum(rho[e]),b=lum(tau[e]); gr[e]=V3(a,a,a); gt[e]=V3(b,b,b); } }; mats();
  if(stage=="ref"){ render(out,"ref",camera(w,h),0,(int)cf("spp",64),0); return 0; } if(stage=="env"){ render(out,"env",camera(w,h),3,(int)cf("spp",4),0); return 0; }
  if(stage=="slots"){ slots_stage(out); printf("total %.2fs\n",now()-t0); return 0; }
  form_factors((int)cf("rays",512)); if(cf("recip",0)) reciprocity(); double tol=cf("tol",1e-3); int mi=(int)cf("maxit",64);
  Sol s=solve(rho,tau,true,true,mi,tol,{1,2,4},"sun+sky"); 
  if(stage=="image"){ if(cf("grey",0)) s=solve(gr,gt,true,true,mi,tol,{},"colourless walls"); SB={s.B}; render(out,cs("tag","rad"),camera(w,h),(int)cf("mode",1),1,(int)cf("final",256)); printf("total %.2fs\n",now()-t0); return 0; }
  { FILE*f=fopen((out+"/residual.csv").c_str(),"w"); fprintf(f,"iteration,residual,seconds\n"); for(size_t i=0;i<s.res.size();i++) fprintf(f,"%zu,%.6e,%.4f\n",i+2,s.res[i],s.tm[i]); fclose(f); }
  if(cf("compare",0)){ Sol r=solve(rho,tau,true,true,400,1e-7,{},"reference"); compare_solvers(rho,tau,r.B,out); }
  Sol k=solve(rho,tau,false,true,mi,tol,{},"sky only"); Sol g=solve(gr,gt,true,true,mi,tol,{},"colourless walls");
  // 焼く組： 0=空の直接光だけ 1=1回反射まで 2=2回 3=4回 4=収束 5=収束(空だけ) 6=収束(色を抜いた壁)
  SB={Vec(n),s.hist[0],s.hist[1],s.hist[2],s.B,k.B,g.B}; SK_={1,1,1,1,1,1,1}; FV=(int)cf("fvert",0); final_gather((int)cf("final",256),(int)cf("vsun",32),out); sun_map((int)cf("sunscale",2),(int)cf("sunspp",32),out);
  { vector<float> x; for(size_t e=0;e<n;e++){ for(float v:{E[e].c.x,E[e].c.y,E[e].c.z,E[e].n.x,E[e].n.y,E[e].n.z,E[e].area,s.B[e].x,s.B[e].y,s.B[e].z}) x.push_back(v);} wr(out+"/elements.f32",x.data(),x.size()*4); wr(out+"/texnode.u32",texNode.data(),texNode.size()*4); }
  { FILE*f=fopen((out+"/stats.json").c_str(),"w"); fprintf(f,"{\"elements\":%zu,\"rays\":%d,\"nonzeros\":%zu,\"ff_sec\":%.2f,\"iterations\":%zu,\"solve_sec\":%.2f,\"final_rays\":%d,\"total_sec\":%.1f}\n",E.size(),stRays,(size_t)Fp[n],stFF,s.res.size()+1,s.tm.empty()?0:s.tm.back(),CN,now()-t0); fclose(f); }
  printf("total %.2fs\n",now()-t0); }
