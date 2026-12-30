// Light baker for p08. Reads flat arrays written by pack_world.py prep, writes flat arrays for pack_world.py pack.
// usage: bake <dir> [--fast] [--threads N] [--preview] [--audit]
// Layer A: r = moon disc visibility, g = sqrt(sky irradiance / open-sky irradiance), b = sqrt(moon one-bounce irradiance, moon E=1)
// Layer B: three light groups per patch/object, sqrt(E/6), E = direct + one bounce, falloff identical to shared.js lampAtt
#include <immintrin.h>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <cstdint>
#include <climits>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <algorithm>
#include <unordered_map>
#include <functional>
#include <chrono>
using namespace std;
struct V3{ float x,y,z; };
static inline V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V3 operator*(V3 a,float s){return{a.x*s,a.y*s,a.z*s};} static inline V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float len(V3 a){return sqrtf(dot(a,a));} static inline V3 nrm(V3 a){float l=len(a);return l>1e-12f?a*(1/l):V3{0,1,0};}
static inline float sat(float x){return x<0?0:x>1?1:x;}
static const int NG=20;
static string DIR; static int NT=3; static bool FAST=false; static atomic<uint64_t> RAYS(0); static thread_local uint64_t tlr=0;
template<class T> vector<T> rdp(const string&p){ FILE*f=fopen(p.c_str(),"rb"); if(!f){fprintf(stderr,"missing %s\n",p.c_str());exit(1);} fseek(f,0,SEEK_END); long s=ftell(f); fseek(f,0,SEEK_SET); vector<T> v(s/sizeof(T)); if(s&&fread(v.data(),1,s,f)!=(size_t)s) exit(1); fclose(f); return v; }
template<class T> vector<T> rd(const char*n){ return rdp<T>(DIR+"/in/"+n); }
template<class T> void wr(const string&n,const vector<T>&v){ string p=DIR+"/out/"+n; FILE*f=fopen(p.c_str(),"wb"); if(!f){perror(p.c_str());exit(1);} fwrite(v.data(),sizeof(T),v.size(),f); fclose(f); }
static void par(int n,int grain,const function<void(int,int)>&fn){ atomic<int> next(0); vector<thread> t; for(int k=0;k<NT;k++) t.emplace_back([&,k]{ tlr=0; for(;;){ int a=next.fetch_add(grain); if(a>=n) break; for(int i=a;i<min(n,a+grain);i++) fn(i,k);} RAYS+=tlr; }); for(auto&q:t) q.join(); }
static chrono::steady_clock::time_point T0; static double Tl=0; static uint64_t Rl=0; static string STATS;
static void lap(const char*s){ double t=chrono::duration<double>(chrono::steady_clock::now()-T0).count(); uint64_t r=RAYS; printf("[%6.1fs] %-14s %6.1fs %8.2f Mrays\n",t,s,t-Tl,(r-Rl)/1e6); fflush(stdout); char b[200]; snprintf(b,200,"%s\"%s\":{\"sec\":%.2f,\"rays\":%llu}",STATS.empty()?"":",",s,t-Tl,(unsigned long long)(r-Rl)); STATS+=b; Tl=t; Rl=r; }
// ------------------------------------------------------------ 8-wide BVH
struct alignas(32) N8{ float b[6][8]; int c[8]; };
struct alignas(32) T8{ float v0[3][8],e1[3][8],e2[3][8]; int id[8]; };
struct Hit{ float t,u,v; int id; bool back; };
struct BVH{
  vector<N8> N; vector<T8> P;
  struct B{ float lo[3],hi[3]; void clr(){for(int i=0;i<3;i++){lo[i]=1e30f;hi[i]=-1e30f;}} void add(const B&o){for(int i=0;i<3;i++){lo[i]=min(lo[i],o.lo[i]);hi[i]=max(hi[i],o.hi[i]);}} float area()const{float a=hi[0]-lo[0],b=hi[1]-lo[1],c=hi[2]-lo[2]; return a<0?0:a*b+b*c+c*a;} };
  struct B2{ B b; int l,r,s,n; };
  vector<B2> T; vector<int> ix; vector<B> tb; const vector<V3>*tv;
  int build2(int s,int n){
    int me=T.size(); T.push_back({}); B bb; bb.clr(); B cb; cb.clr(); for(int i=s;i<s+n;i++){ bb.add(tb[ix[i]]); B c; for(int k=0;k<3;k++) c.lo[k]=c.hi[k]=.5f*(tb[ix[i]].lo[k]+tb[ix[i]].hi[k]); cb.add(c);} T[me].b=bb; T[me].l=T[me].r=-1; T[me].s=s; T[me].n=n;
    if(n<=8) return me;
    int ba=-1,bi=0; float best=1e30f; const int K=16;
    for(int a=0;a<3;a++){ float w=cb.hi[a]-cb.lo[a]; if(w<1e-7f) continue; B bin[K]; int cnt[K]={0}; for(auto&q:bin) q.clr(); float sc=K/w;
      for(int i=s;i<s+n;i++){ int id=ix[i]; int q=min(K-1,max(0,int((.5f*(tb[id].lo[a]+tb[id].hi[a])-cb.lo[a])*sc))); bin[q].add(tb[id]); cnt[q]++; }
      float ra[K]; int rc[K]; B r; r.clr(); int c=0; for(int i=K-1;i>0;i--){ r.add(bin[i]); c+=cnt[i]; ra[i]=r.area(); rc[i]=c; } B l; l.clr(); c=0;
      for(int i=0;i<K-1;i++){ l.add(bin[i]); c+=cnt[i]; if(!c||!rc[i+1]) continue; float C=l.area()*((c+7)/8)+ra[i+1]*((rc[i+1]+7)/8); if(C<best){best=C;ba=a;bi=i;} } }
    int m;
    if(ba<0) m=s+n/2; else { float w=cb.hi[ba]-cb.lo[ba],sc=K/w; auto it=partition(ix.begin()+s,ix.begin()+s+n,[&](int id){ return min(K-1,max(0,int((.5f*(tb[id].lo[ba]+tb[id].hi[ba])-cb.lo[ba])*sc)))<=bi; }); m=it-ix.begin(); if(m==s||m==s+n) m=s+n/2; }
    int l=build2(s,m-s); int r=build2(m,s+n-m); T[me].l=l; T[me].r=r; return me; }
  int leaf(int s,int n){ T8 p; memset(&p,0,sizeof p); for(int k=0;k<8;k++){ p.id[k]=-1; if(k<n){ int id=ix[s+k]; V3 a=(*tv)[id*3],e=(*tv)[id*3+1]-a,f=(*tv)[id*3+2]-a; p.id[k]=id; p.v0[0][k]=a.x;p.v0[1][k]=a.y;p.v0[2][k]=a.z;p.e1[0][k]=e.x;p.e1[1][k]=e.y;p.e1[2][k]=e.z;p.e2[0][k]=f.x;p.e2[1][k]=f.y;p.e2[2][k]=f.z; } } P.push_back(p); return P.size()-1; }
  int collapse(int b){ int ch[8],n=0; if(T[b].l<0) ch[n++]=b; else { ch[n++]=T[b].l; ch[n++]=T[b].r; }
    while(n<8){ int q=-1; float A=-1; for(int i=0;i<n;i++) if(T[ch[i]].l>=0&&T[ch[i]].b.area()>A){A=T[ch[i]].b.area();q=i;} if(q<0) break; int o=ch[q]; ch[q]=T[o].l; ch[n++]=T[o].r; }
    int me=N.size(); N.push_back({}); N8 nd; for(int i=0;i<8;i++){ nd.c[i]=INT32_MIN; for(int k=0;k<3;k++){nd.b[k][i]=1e30f;nd.b[k+3][i]=-1e30f;} }
    for(int i=0;i<n;i++){ const B2&t=T[ch[i]]; for(int k=0;k<3;k++){nd.b[k][i]=t.b.lo[k]-1e-5f;nd.b[k+3][i]=t.b.hi[k]+1e-5f;} nd.c[i]=t.l<0?~leaf(t.s,t.n):collapse(ch[i]); }
    N[me]=nd; return me; }
  void build(const vector<V3>&v){ tv=&v; int n=v.size()/3; ix.resize(n); tb.resize(n); for(int i=0;i<n;i++){ ix[i]=i; B b; b.clr(); for(int k=0;k<3;k++){ V3 p=v[i*3+k]; float q[3]={p.x,p.y,p.z}; for(int j=0;j<3;j++){b.lo[j]=min(b.lo[j],q[j]);b.hi[j]=max(b.hi[j],q[j]);} } tb[i]=b; } T.reserve(n); if(!n){ N.push_back({}); for(int i=0;i<8;i++) N[0].c[i]=INT32_MIN; return; } build2(0,n); collapse(0); T.clear(); T.shrink_to_fit(); }
  template<bool ANY> bool trace(V3 o,V3 d,float tmin,float tmax,Hit*h)const{ tlr++;
    __m256 ox=_mm256_set1_ps(o.x),oy=_mm256_set1_ps(o.y),oz=_mm256_set1_ps(o.z),dx=_mm256_set1_ps(d.x),dy=_mm256_set1_ps(d.y),dz=_mm256_set1_ps(d.z);
    auto inv=[](float q){ return 1.f/(fabsf(q)<1e-9f?(q<0?-1e-9f:1e-9f):q); }; float ix_=inv(d.x),iy=inv(d.y),iz=inv(d.z);
    __m256 rx=_mm256_set1_ps(ix_),ry=_mm256_set1_ps(iy),rz=_mm256_set1_ps(iz),tx=_mm256_mul_ps(ox,rx),ty=_mm256_mul_ps(oy,ry),tz=_mm256_mul_ps(oz,rz);
    int nx=ix_<0?3:0,fx=3-nx,ny=(iy<0?3:0)+1,fy=(iy<0?0:3)+1,nz=(iz<0?3:0)+2,fz=(iz<0?0:3)+2; bool any=false; float best=tmax; const __m256 zero=_mm256_setzero_ps(),one=_mm256_set1_ps(1);
    int st[256]; float sd[256]; int sp=0; st[sp]=0; sd[sp++]=tmin;
    while(sp){ --sp; int c=st[sp]; if(!ANY&&sd[sp]>best) continue;
      if(c<0){ const T8&p=P[~c]; __m256 e1x=_mm256_load_ps(p.e1[0]),e1y=_mm256_load_ps(p.e1[1]),e1z=_mm256_load_ps(p.e1[2]),e2x=_mm256_load_ps(p.e2[0]),e2y=_mm256_load_ps(p.e2[1]),e2z=_mm256_load_ps(p.e2[2]);
        __m256 px=_mm256_fmsub_ps(dy,e2z,_mm256_mul_ps(dz,e2y)),py=_mm256_fmsub_ps(dz,e2x,_mm256_mul_ps(dx,e2z)),pz=_mm256_fmsub_ps(dx,e2y,_mm256_mul_ps(dy,e2x)); __m256 det=_mm256_fmadd_ps(e1x,px,_mm256_fmadd_ps(e1y,py,_mm256_mul_ps(e1z,pz))); __m256 id=_mm256_div_ps(one,det);
        __m256 sx=_mm256_sub_ps(ox,_mm256_load_ps(p.v0[0])),sy=_mm256_sub_ps(oy,_mm256_load_ps(p.v0[1])),sz=_mm256_sub_ps(oz,_mm256_load_ps(p.v0[2])); __m256 u=_mm256_mul_ps(id,_mm256_fmadd_ps(sx,px,_mm256_fmadd_ps(sy,py,_mm256_mul_ps(sz,pz))));
        __m256 qx=_mm256_fmsub_ps(sy,e1z,_mm256_mul_ps(sz,e1y)),qy=_mm256_fmsub_ps(sz,e1x,_mm256_mul_ps(sx,e1z)),qz=_mm256_fmsub_ps(sx,e1y,_mm256_mul_ps(sy,e1x)); __m256 v=_mm256_mul_ps(id,_mm256_fmadd_ps(dx,qx,_mm256_fmadd_ps(dy,qy,_mm256_mul_ps(dz,qz)))); __m256 t=_mm256_mul_ps(id,_mm256_fmadd_ps(e2x,qx,_mm256_fmadd_ps(e2y,qy,_mm256_mul_ps(e2z,qz))));
        __m256 m=_mm256_and_ps(_mm256_and_ps(_mm256_cmp_ps(u,zero,_CMP_GE_OQ),_mm256_cmp_ps(v,zero,_CMP_GE_OQ)),_mm256_and_ps(_mm256_cmp_ps(_mm256_add_ps(u,v),one,_CMP_LE_OQ),_mm256_and_ps(_mm256_cmp_ps(t,_mm256_set1_ps(tmin),_CMP_GT_OQ),_mm256_cmp_ps(t,_mm256_set1_ps(best),_CMP_LT_OQ)))); int k=_mm256_movemask_ps(m); if(!k) continue; if(ANY) return true;
        alignas(32) float ta[8],ua[8],va[8],da[8]; _mm256_store_ps(ta,t);_mm256_store_ps(ua,u);_mm256_store_ps(va,v);_mm256_store_ps(da,det); while(k){ int i=__builtin_ctz(k); k&=k-1; if(ta[i]<best&&p.id[i]>=0){ best=ta[i]; any=true; h->t=ta[i];h->u=ua[i];h->v=va[i];h->id=p.id[i];h->back=da[i]<0; } } continue; }
      const N8&n=N[c]; __m256 a=_mm256_fmsub_ps(_mm256_load_ps(n.b[nx]),rx,tx),b=_mm256_fmsub_ps(_mm256_load_ps(n.b[ny]),ry,ty),e=_mm256_fmsub_ps(_mm256_load_ps(n.b[nz]),rz,tz); __m256 A=_mm256_fmsub_ps(_mm256_load_ps(n.b[fx]),rx,tx),Bb=_mm256_fmsub_ps(_mm256_load_ps(n.b[fy]),ry,ty),C=_mm256_fmsub_ps(_mm256_load_ps(n.b[fz]),rz,tz);
      __m256 tn=_mm256_max_ps(_mm256_max_ps(a,b),_mm256_max_ps(e,_mm256_set1_ps(tmin))),tf=_mm256_min_ps(_mm256_min_ps(A,Bb),_mm256_min_ps(C,_mm256_set1_ps(best))); int k=_mm256_movemask_ps(_mm256_cmp_ps(tn,tf,_CMP_LE_OQ)); if(!k) continue;
      alignas(32) float d_[8]; _mm256_store_ps(d_,tn); int s0=sp; while(k){ int i=__builtin_ctz(k); k&=k-1; if(n.c[i]==INT32_MIN) continue; int q=sp++; if(!ANY) while(q>s0&&sd[q-1]<d_[i]){ st[q]=st[q-1]; sd[q]=sd[q-1]; q--; } st[q]=n.c[i]; sd[q]=d_[i]; } }
    return any; }
};
// ------------------------------------------------------------ scene
static vector<V3> TV; struct TriI{ int type,ref,a,b,c; }; static vector<TriI> TI; static BVH bvh;
static vector<V3> sP,sN,sAlb,lP,lN,lAlb,gC,gU,gV; static vector<int> sF,sO,lF,lO;
struct Patch{ V3 o,dx,dy,n,alb; int nx,ny,ax,ay,floor_,poly; int t0,t1; int cx,cy; vector<float> cache; float csx,csy; };
static vector<Patch> PA; static vector<V3> lmT; static vector<int> lmTI;
struct Lamp{ V3 p,d; float pw,r; int g; bool dir; }; static vector<Lamp> LA;
static vector<float> sCache; static vector<int> sU;              // per unique vertex [NG+1]
static vector<int> uV; static vector<vector<int>> uT;             // unique vertex -> first vertex, incident triangles
static V3 MOON;
static inline uint32_t hsh(uint32_t x){ x^=x>>16; x*=0x7feb352dU; x^=x>>15; x*=0x846ca68bU; x^=x>>16; return x; }
struct Rng{ uint32_t s; float f(){ s=s*747796405u+2891336453u; uint32_t w=((s>>((s>>28u)+4u))^s)*277803737u; w=(w>>22u)^w; return (w>>8)*(1.f/16777216.f); } };
static uint32_t seedP(V3 p){ int a=lrintf(p.x*500),b=lrintf(p.y*500),c=lrintf(p.z*500); return hsh(a*73856093u^hsh(b*19349663u^hsh(c*83492791u))); }
static void frame(V3 n,V3&t,V3&b){ float s=n.z<0?-1.f:1.f,a=-1.f/(s+n.z),c=n.x*n.y*a; t={1+s*n.x*n.x*a,s*c,-s*n.x}; b={c,s+n.y*n.y*a,-n.y}; }
static void disc(float u,float v,float&x,float&y){ float a=2*u-1,b=2*v-1; if(a==0&&b==0){x=y=0;return;} float r,t; if(fabsf(a)>fabsf(b)){r=a;t=.7853982f*b/a;}else{r=b;t=1.5707963f-.7853982f*a/b;} x=r*cosf(t);y=r*sinf(t); }
static inline float fr(float x){ return x-floorf(x); }
static const float MR=tanf(.60f*3.14159265f/180);
static V3 mT,mB; static inline V3 moonDir(float u,float v,float R=MR){ float x,y; disc(u,v,x,y); return nrm(MOON+mT*(x*R)+mB*(y*R)); }
static inline float lampAtt(float d,float r){ float q=d/r; q*=q; q*=q; float w=sat(1-q); return w*w/(d*d+.25f); }
static inline bool occ(V3 o,V3 d,float t){ return bvh.trace<true>(o,d,1e-4f,t,nullptr); }
static const float CLEAR=.28f;                                    // the iron cage of a lantern does not block its own light
/** direct lamp irradiance per group at p; ns shadow samples on a small sphere */
static void lampDirect(V3 p,V3 n,const vector<int>&cand,int ns,Rng&rg,float*E,bool leaf=false){
  for(int li:cand){ const Lamp&L=LA[li]; V3 v=L.p-p; float d=len(v); if(d>=L.r||d<1e-3f) continue; V3 l=v*(1/d); float c=dot(l,n); if(leaf) c=.30f+.55f*fabsf(c); if(c<=0) continue; float e=L.pw*c*lampAtt(d,L.r); if(L.dir){ float q=-dot(l,L.d); if(q<=0) continue; e*=q; } if(e<8e-4f) continue;
    int k=e<.01f?1:ns; int vis=0; float u0=rg.f(),v0=rg.f(); for(int i=0;i<k;i++){ float z=1-2*fr(u0+(i+.5f)/k),a=6.2831853f*fr(v0+i*.618034f),s=sqrtf(max(0.f,1-z*z)); V3 q=L.p+V3{s*cosf(a),z,s*sinf(a)}*.07f; V3 w=q-p; float D=len(w); if(D<=CLEAR||!occ(p,w*(1/D),D-CLEAR)) vis++; }
    E[L.g]+=e*vis/k; } }
static vector<int> lampsNear(V3 c,float r){ vector<int> o; for(size_t i=0;i<LA.size();i++) if(len(LA[i].p-c)<LA[i].r+r) o.push_back(i); return o; }
static inline V3 patchPos(const Patch&p,float x,float y){ return p.o+p.dx*x+p.dy*y; }
/** cached direct light at a hit: [0]=moon E, [1+g]=lamp group E */
static inline const float* hitCache(const Hit&h,V3 P,float*tmp){ const TriI&t=TI[h.id]; const int K=NG+1;
  if(t.type==1){ const Patch&p=PA[t.ref]; V3 q=P-p.o; float x=dot(q,p.dx)/dot(p.dx,p.dx),y=dot(q,p.dy)/dot(p.dy,p.dy); int i=min(p.cx-1,max(0,(int)lrintf(x*p.csx))),j=min(p.cy-1,max(0,(int)lrintf(y*p.csy))); return &p.cache[(size_t)(j*p.cx+i)*K]; }
  if(t.type==0){ const float*a=&sCache[(size_t)sU[t.a]*K],*b=&sCache[(size_t)sU[t.b]*K],*c=&sCache[(size_t)sU[t.c]*K]; float w=1-h.u-h.v; for(int k=0;k<K;k++) tmp[k]=w*a[k]+h.u*b[k]+h.v*c[k]; return tmp; }
  return nullptr; }
static inline V3 triAlb(const TriI&t){ return t.type==0?sAlb[t.a]:t.type==1?PA[t.ref].alb:t.type==2?lAlb[t.a]:V3{.03f,.04f,.05f}; }
struct Ind{ float sky,moon,back; float g[NG]; };
/** cosine hemisphere: sky, one bounce of the moon, one bounce of every lamp group */
static void hemi(V3 p,V3 n,int N,int i0,int Nall,float u0,float v0,Ind&r){ V3 t,b; frame(n,t,b); float tmp[NG+1];
  for(int i=0;i<N;i++){ int k=i0+i; float x,y; disc(fr(u0+(k+.5f)/Nall),fr(v0+k*.6180339887f),x,y); float z=sqrtf(max(1e-4f,1-x*x-y*y)); V3 d=t*x+b*y+n*z; Hit h; if(!bvh.trace<false>(p,d,1e-4f,400,&h)){ if(d.y>0) r.sky+=1; continue; }
    const TriI&T=TI[h.id]; if(h.back&&T.type!=2){ if(h.t<30) r.back+=1; continue; } const float*E=hitCache(h,p+d*h.t,tmp); if(!E) continue; V3 al=triAlb(T); float a=min(.85f,(al.x+al.y+al.z)/3); r.moon+=a*E[0]; for(int g=0;g<NG;g++) r.g[g]+=a*min(E[1+g],3.f); } }
static void pickTop(const double*mean,const float*mx,int*s){ vector<pair<double,int>> q; for(int g=0;g<NG;g++) q.push_back({-(mean[g]+.3*mx[g]),g}); sort(q.begin(),q.end()); for(int k=0;k<3;k++) s[k]=q[k].second; }
/** energy of the groups that did not fit is folded into the chosen three, so the fully lit town has no seams */
static float fold(const float*E,const int*s,const double*mean,float*o){ float drop=0; for(int g=0;g<NG;g++) if(g!=s[0]&&g!=s[1]&&g!=s[2]) drop+=E[g]; float w[3],W=0; for(int k=0;k<3;k++){ w[k]=E[s[k]]+1e-3f*(float)mean[s[k]]; W+=w[k]; } for(int k=0;k<3;k++) o[k]=E[s[k]]+(W>1e-9f?drop*w[k]/W:(k==0?drop:0)); return drop; }
static uint8_t q8(float x){ return (uint8_t)lrintf(sat(x)*255); }
static float rt(float x){ return sqrtf(max(0.f,x)); }
static int AT=2048;
int main(int ac,char**av){ T0=chrono::steady_clock::now(); DIR=av[1]; bool prev=false,audit=false; for(int i=2;i<ac;i++){ string s=av[i]; if(s=="--fast") FAST=true; else if(s=="--threads") NT=atoi(av[++i]); else if(s=="--preview") prev=true; else if(s=="--audit") audit=true; }
  { float e=24*3.14159265f/180,a=28*3.14159265f/180; MOON={sinf(a)*cosf(e),sinf(e),cosf(a)*cosf(e)}; frame(MOON,mT,mB); }
  AT=rd<int>("atlas.i32")[0]; sP=rd<V3>("stP.f32");sN=rd<V3>("stN.f32");sAlb=rd<V3>("stA.f32");sF=rd<int>("stF.i32");sO=rd<int>("stO.i32"); lP=rd<V3>("lfP.f32");lN=rd<V3>("lfN.f32");lAlb=rd<V3>("lfA.f32");lF=rd<int>("lfF.i32");lO=rd<int>("lfO.i32"); gC=rd<V3>("glC.f32");gU=rd<V3>("glU.f32");gV=rd<V3>("glV.f32"); lmT=rd<V3>("lmT.f32");lmTI=rd<int>("lmTI.i32");
  auto pf=rd<float>("lmF.f32"); auto pi=rd<int>("lmI.i32"); int np=pi.size()/6; PA.resize(np); for(int i=0;i<np;i++){ Patch&p=PA[i]; const V3*q=(const V3*)&pf[i*15]; p.o=q[0];p.dx=q[1];p.dy=q[2];p.n=q[3];p.alb=q[4]; const int*k=&pi[i*6]; p.nx=k[0];p.ny=k[1];p.ax=k[2];p.ay=k[3];p.floor_=k[4];p.poly=k[5]; p.t0=p.t1=0; }
  for(size_t i=0;i<lmTI.size();i++){ Patch&p=PA[lmTI[i]]; if(p.t1==0) p.t0=i; p.t1=i+1; }
  auto lf=rd<float>("lamps.f32"); for(size_t i=0;i+8<lf.size();i+=9){ Lamp L; L.p={lf[i],lf[i+1],lf[i+2]}; L.d={lf[i+3],lf[i+4],lf[i+5]}; L.pw=lf[i+6]; L.r=lf[i+7]; L.g=lf[i+8]; L.dir=len(L.d)>.5f; LA.push_back(L); }
  auto tri=[&](V3 a,V3 b,V3 c,TriI t){ TV.push_back(a);TV.push_back(b);TV.push_back(c);TI.push_back(t); };
  for(size_t i=0;i<sF.size();i+=3) tri(sP[sF[i]],sP[sF[i+1]],sP[sF[i+2]],{0,(int)i/3,sF[i],sF[i+1],sF[i+2]});
  for(size_t i=0;i<lmTI.size();i++) tri(lmT[i*3],lmT[i*3+1],lmT[i*3+2],{1,lmTI[i],0,0,0});
  for(size_t i=0;i<lF.size();i+=3) tri(lP[lF[i]],lP[lF[i+1]],lP[lF[i+2]],{2,(int)i/3,lF[i],lF[i+1],lF[i+2]});
  for(size_t i=0;i<gC.size();i++){ V3 a=gC[i]-gU[i]-gV[i],b=gC[i]+gU[i]-gV[i],c=gC[i]+gU[i]+gV[i],d=gC[i]-gU[i]+gV[i]; tri(a,b,c,{3,(int)i,0,0,0}); tri(a,c,d,{3,(int)i,1,0,0}); }
  bvh.build(TV); printf("tris %zu nodes %zu packs %zu patches %d lamps %zu threads %d\n",TI.size(),bvh.N.size(),bvh.P.size(),np,LA.size(),NT);
  { struct K{ int o,a,b,c,n; bool operator==(const K&k)const{return o==k.o&&a==k.a&&b==k.b&&c==k.c&&n==k.n;} }; struct H{ size_t operator()(const K&k)const{ return hsh(k.o^hsh(k.a^hsh(k.b^hsh(k.c^hsh(k.n))))); } }; unordered_map<K,int,H> m; m.reserve(sP.size()*2); sU.resize(sP.size());
    for(size_t i=0;i<sP.size();i++){ K k{sO[i],(int)lrintf(sP[i].x*5000),(int)lrintf(sP[i].y*5000),(int)lrintf(sP[i].z*5000),((int)lrintf(sN[i].x*20)+40)*10000+((int)lrintf(sN[i].y*20)+40)*100+(int)lrintf(sN[i].z*20)+40}; auto it=m.find(k); if(it==m.end()){ sU[i]=uV.size(); m[k]=uV.size(); uV.push_back(i); } else sU[i]=it->second; }
    uT.resize(uV.size()); for(size_t i=0;i<sF.size();i++) uT[sU[sF[i]]].push_back(i/3); printf("unique verts %zu / %zu\n",uV.size(),sP.size()); }
  if(audit){ // geometry check: back faces seen from where people walk, buried windows, objects that touch nothing
    auto eye=rd<float>("eyes.f32"); int ne=eye.size()/3; struct Seen{ long n; V3 p; V3 e; }; vector<unordered_map<long,Seen>> S(NT); par(ne,1,[&](int i,int th){ V3 e{eye[i*3],eye[i*3+1],eye[i*3+2]}; Rng rg{hsh(i)}; for(int k=0;k<6000;k++){ float z=1-2*(k+rg.f())/6000,a=6.2831853f*fr(k*.618034f),s=sqrtf(1-z*z); V3 d{s*cosf(a),z,s*sinf(a)}; Hit h; if(!bvh.trace<false>(e,d,1e-3f,150,&h)||!h.back) continue; const TriI&t=TI[h.id]; if(t.type==2) continue; V3 P=e+d*h.t; if(P.y<-.02f) continue; long key=(long)t.type<<32|(t.type==0?sO[t.a]:t.ref); auto&q=S[th][key]; q.n++; q.p=P; q.e=e; } });
    unordered_map<long,Seen> A; for(auto&m:S) for(auto&q:m){ auto&r=A[q.first]; r.n+=q.second.n; r.p=q.second.p; r.e=q.second.e; } vector<pair<long,long>> o; for(auto&q:A) o.push_back({-q.second.n,q.first}); sort(o.begin(),o.end()); printf("BACKFACES seen from %d eyes\n",ne); for(size_t i=0;i<o.size()&&i<70;i++){ auto&q=A[o[i].second]; printf("  type%ld id%ld rays %ld at (%.2f %.2f %.2f) from (%.1f %.1f %.1f)\n",o[i].second>>32,o[i].second&0xffffffff,q.n,q.p.x,q.p.y,q.p.z,q.e.x,q.e.y,q.e.z); }
    printf("WINDOWS covered\n"); for(size_t i=0;i<gC.size();i++){ V3 n=nrm(cross(gU[i],gV[i])); int c=0,b=0; for(int k=0;k<100;k++){ V3 p=gC[i]+gU[i]*((k%10-4.5f)/5.2f)+gV[i]*((k/10-4.5f)/5.2f)+n*.002f; Hit h; if(bvh.trace<false>(p,n,1e-4f,.35f,&h)){ c++; if(h.back) b++; } } if(c>40) printf("  window %zu at (%.2f %.2f %.2f) n(%.2f %.2f) covered %d%% back %d%%\n",i,gC[i].x,gC[i].y,gC[i].z,n.x,n.z,c,b); }
    int no=0; for(int o:sO) no=max(no,o+1); vector<uint8_t> tc(no,0); vector<V3> lo(no,V3{1e9f,1e9f,1e9f}),hi(no,V3{-1e9f,-1e9f,-1e9f}); for(size_t i=0;i<sP.size();i++){ V3&a=lo[sO[i]],&b=hi[sO[i]],p=sP[i]; a={min(a.x,p.x),min(a.y,p.y),min(a.z,p.z)}; b={max(b.x,p.x),max(b.y,p.y),max(b.z,p.z)}; }
    int nt=sF.size()/3; for(int f=0;f<nt;f++){ int o=sO[sF[f*3]]; if(tc[o]) continue; V3 a=sP[sF[f*3]],b=sP[sF[f*3+1]],c=sP[sF[f*3+2]],n=nrm(cross(b-a,c-a)); V3 pts[7]={a,b,c,(a+b)*.5f,(b+c)*.5f,(a+c)*.5f,(a+b+c)*(1/3.f)}; V3 D[3][2]={{n*-.02f,n},{a-n*.012f,b-a},{b-n*.012f,c-b}}; for(int q=0;q<9&&!tc[o];q++){ V3 s,d; float L; if(q<7){ s=pts[q]+n*-.02f; d=n; L=.05f; } else { s=D[q-6][0]; d=D[q-6][1]; L=len(d); d=nrm(d); } float t0=0; for(int g=0;g<20;g++){ Hit h; if(!bvh.trace<false>(s,d,t0+1e-5f,L,&h)) break; const TriI&T=TI[h.id]; if(T.type!=0||sO[T.a]!=o){ tc[o]=1; break; } t0=h.t; } } }
    printf("ISOLATED objects (nothing within 3 cm)\n"); int c=0; for(int o=0;o<no;o++) if(!tc[o]&&hi[o].x>=lo[o].x&&hi[o].y>0){ if(c++<120) printf("  obj%d centre (%.2f %.2f %.2f) size (%.2f %.2f %.2f)\n",o,(lo[o].x+hi[o].x)/2,(lo[o].y+hi[o].y)/2,(lo[o].z+hi[o].z)/2,hi[o].x-lo[o].x,hi[o].y-lo[o].y,hi[o].z-lo[o].z); } printf("  total %d\n",c); return 0; }
  lap("bvh"); const int K=NG+1; int nu=uV.size();
  // sample point near a vertex, on one of its faces
  auto vpoint=[&](int u,int k,Rng&rg,V3&fn){ int vi=uV[u]; V3 v=sP[vi],n=sN[vi]; auto&T=uT[u]; if(T.empty()){ fn=n; return v+n*.006f; } int f=T[k%T.size()]; V3 P[3]; int me=0; for(int j=0;j<3;j++){ P[j]=sP[sF[f*3+j]]; if(sU[sF[f*3+j]]==u) me=j; } fn=nrm(cross(P[1]-P[0],P[2]-P[0])); V3 a=P[(me+1)%3]-v,b=P[(me+2)%3]-v; float x=rg.f()*.45f,y=rg.f()*.45f; V3 o=a*x+b*y; float l=len(o); if(l>.30f) o=o*(.30f/l); return v+o+fn*.004f+n*.003f; };
  auto isLit=[&](int u){ return dot(sN[uV[u]],MOON)>0; };
  // ---- pass A: direct light cache for the bounce
  sCache.assign((size_t)nu*K,0); for(auto&p:PA){ float lx=len(p.dx)*(p.nx-1),ly=len(p.dy)*(p.ny-1); p.cx=max(2,(int)ceilf(lx*5)+1); p.cy=max(2,(int)ceilf(ly*5)+1); p.csx=(p.cx-1)/float(p.nx-1); p.csy=(p.cy-1)/float(p.ny-1); p.cache.assign((size_t)p.cx*p.cy*K,0); }
  auto direct=[&](V3 p,V3 n,const vector<int>&c,Rng&rg,float*E){ float nl=dot(n,MOON); if(nl>0){ int v=0; for(int i=0;i<3;i++) if(!occ(p,moonDir(rg.f(),rg.f()),400)) v++; E[0]=nl*v/3; } lampDirect(p,n,c,1,rg,E+1); };
  par(np,1,[&](int i,int){ Patch&p=PA[i]; V3 c=patchPos(p,(p.nx-1)*.5f,(p.ny-1)*.5f); float R=.5f*len(p.dx*(p.nx-1)+p.dy*(p.ny-1)); auto L=lampsNear(c,R); for(int y=0;y<p.cy;y++) for(int x=0;x<p.cx;x++){ float fx=min(max(float(x),.08f),p.cx-1.08f)/p.csx,fy=min(max(float(y),.08f),p.cy-1.08f)/p.csy; V3 q=patchPos(p,fx,fy)+p.n*.004f; Rng rg{hsh(i*7919+y*4099+x)}; direct(q,p.n,L,rg,&p.cache[(size_t)(y*p.cx+x)*K]); } });
  par(nu,256,[&](int u,int){ Rng rg{hsh(u*3+1)}; V3 fn; V3 q=vpoint(u,0,rg,fn); auto L=lampsNear(q,0); direct(q,sN[uV[u]],L,rg,&sCache[(size_t)u*K]); }); lap("direct_cache");
  // ---- pass B: light-map patches
  vector<uint8_t> A((size_t)AT*AT*3,0),B((size_t)AT*AT*3,0); vector<int> pG(np*3); vector<float> pD(np*2); const int NH=FAST?40:160,NM=FAST?16:48,NLs=FAST?2:5; atomic<long> badT(0),allT(0);
  vector<int> ord(np); for(int i=0;i<np;i++) ord[i]=i; sort(ord.begin(),ord.end(),[&](int a,int b){return PA[a].nx*PA[a].ny>PA[b].nx*PA[b].ny;});
  par(np,1,[&](int oi,int){ int pi_=ord[oi]; Patch&p=PA[pi_]; int nx=p.nx,ny=p.ny; float sx=len(p.dx),sy=len(p.dy); V3 c=patchPos(p,(nx-1)*.5f,(ny-1)*.5f); auto L=lampsNear(c,.5f*len(p.dx*(nx-1)+p.dy*(ny-1)));
    // texels that no triangle of the patch covers (window holes, gable corners) are skipped
    vector<uint8_t> in(nx*ny,1); if(p.poly){ fill(in.begin(),in.end(),0); for(int t=p.t0;t<p.t1;t++){ float X[3],Y[3]; for(int k=0;k<3;k++){ V3 q=lmT[t*3+k]-p.o; X[k]=dot(q,p.dx)/(sx*sx); Y[k]=dot(q,p.dy)/(sy*sy); } float ar=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]); float sg=ar<0?-1:1; int x0=max(0,(int)floorf(min({X[0],X[1],X[2]})-2)),x1=min(nx-1,(int)ceilf(max({X[0],X[1],X[2]})+2)),y0=max(0,(int)floorf(min({Y[0],Y[1],Y[2]})-2)),y1=min(ny-1,(int)ceilf(max({Y[0],Y[1],Y[2]})+2)); for(int y=y0;y<=y1;y++) for(int x=x0;x<=x1;x++){ bool ok=true; for(int e=0;e<3&&ok;e++){ int f=(e+1)%3; float ex=X[f]-X[e],ey=Y[f]-Y[e],l=sqrtf(ex*ex+ey*ey)+1e-9f; if(sg*(ex*(y-Y[e])-ey*(x-X[e]))/l<-1.8f) ok=false; } if(ok) in[y*nx+x]=1; } } }
    auto pos=[&](float x,float y){ float ex=.004f/sx,ey=.004f/sy; x=min(max(x,ex),nx-1-ex); y=min(max(y,ey),ny-1-ey); return patchPos(p,x,y)+p.n*.004f; };
    auto jit=[&](int x,int y,float u,float v){ return pos((x==0||x==nx-1)?x:x+u-.5f,(y==0||y==ny-1)?y:y+v-.5f); };
    // indirect at half density (texel centres still on the patch edge)
    int hx=max(2,nx/2+1),hy=max(2,ny/2+1); float kx=(nx-1)/float(hx-1),ky=(ny-1)/float(hy-1); const int C=NG+2; vector<float> I((size_t)hx*hy*C,0); vector<uint8_t> W(hx*hy,0);
    for(int y=0;y<hy;y++) for(int x=0;x<hx;x++){ float fx=x*kx,fy=y*ky; int ix=lrintf(fx),iy=lrintf(fy); if(!in[iy*nx+ix]) continue; uint32_t sd=seedP(patchPos(p,fx,fy)); Rng rg{sd}; Ind r; memset(&r,0,sizeof r); float u0=rg.f(),v0=rg.f(); const int G=8; int n0=0,N=NH; for(int k=0;k<N;k+=G){ V3 q=pos(x==0||x==hx-1?fx:fx+(rg.f()-.5f)*kx,y==0||y==hy-1?fy:fy+(rg.f()-.5f)*ky); hemi(q,p.n,G,k,N,u0,v0,r); n0+=G; if(k==G*2&&r.back>=n0*.98f) break; } if(r.back>.40f*n0) continue; float s=1.f/n0; float*o=&I[(size_t)(y*hx+x)*C]; o[0]=r.sky*s; o[1]=r.moon*s; for(int g=0;g<NG;g++) o[2+g]=r.g[g]*s; W[y*hx+x]=1; }
    // smooth: kernel shrinks towards the patch edge so shared edges stay equal; the sky difference keeps contact shadows crisp
    vector<float> J=I; { const int R=2; const float gw[3]={1,.8f,.45f}; float sg=FAST?.16f:.09f; for(int y=0;y<hy;y++) for(int x=0;x<hx;x++) if(W[y*hx+x]){ int rx=min(R,min(x,hx-1-x)),ry=min(R,min(y,hy-1-y)); const float*c0=&I[(size_t)(y*hx+x)*C]; float s[NG+2]={0},w=0; for(int j=-ry;j<=ry;j++) for(int i=-rx;i<=rx;i++){ int k=(y+j)*hx+x+i; if(!W[k]) continue; const float*q=&I[(size_t)k*C]; float d=(q[0]-c0[0])/sg; float a=gw[abs(i)]*gw[abs(j)]*expf(-d*d); w+=a; for(int m=0;m<C;m++) s[m]+=a*q[m]; } float*o=&J[(size_t)(y*hx+x)*C]; for(int m=0;m<C;m++) o[m]=s[m]/w; } }
    // full density: moon (two passes, refined where the disc is partly hidden) and direct lamps
    bool lit=dot(p.n,MOON)>1e-3f; vector<float> M(nx*ny,0),D((size_t)nx*ny*NG,0); vector<uint8_t> val(nx*ny,0);
    auto valid=[&](int x,int y){ int i=min(hx-1,max(0,(int)lrintf(x/kx))),j=min(hy-1,max(0,(int)lrintf(y/ky))); return W[j*hx+i]>0; };
    const int N0=8; vector<int> hit(nx*ny,0);
    for(int y=0;y<ny;y++) for(int x=0;x<nx;x++){ int k=y*nx+x; if(!in[k]||!valid(x,y)) continue; val[k]=1; Rng rg{seedP(patchPos(p,x,y))^0x9e37u}; float u0=rg.f(),v0=rg.f(); if(lit) for(int i=0;i<N0;i++) if(!occ(jit(x,y,rg.f(),rg.f()),moonDir(fr(u0+(i+.5f)/N0),fr(v0+i*.618034f)),400)) hit[k]++; M[k]=hit[k]/float(N0);
      if(!L.empty()) lampDirect(jit(x,y,.5f,.5f),p.n,L,NLs,rg,&D[(size_t)k*NG]); }
    if(lit) for(int y=0;y<ny;y++) for(int x=0;x<nx;x++){ int k=y*nx+x; if(!val[k]) continue; bool mix=false; for(int j=-1;j<=1&&!mix;j++) for(int i=-1;i<=1;i++){ int X=x+i,Y=y+j; if(X<0||Y<0||X>=nx||Y>=ny) continue; int q=Y*nx+X; if(val[q]&&(hit[q]!=hit[k]||(hit[q]!=0&&hit[q]!=N0))){mix=true;break;} } if(!mix) continue; Rng rg{seedP(patchPos(p,x,y))^0x51edu}; float u0=rg.f(),v0=rg.f(); int h=0; for(int i=0;i<NM;i++) if(!occ(jit(x,y,rg.f(),rg.f()),moonDir(fr(u0+(i+.5f)/NM),fr(v0+i*.618034f)),400)) h++; M[k]=h/float(NM); }
    // smooth direct lamps by one texel, then add the bounce
    vector<float> E((size_t)nx*ny*NG,0),S((size_t)nx*ny*2,0); for(int y=0;y<ny;y++) for(int x=0;x<nx;x++){ int k=y*nx+x; if(!val[k]) continue; int rx=min(1,min(x,nx-1-x)),ry=min(1,min(y,ny-1-y)); float w=0; float*o=&E[(size_t)k*NG]; for(int j=-ry;j<=ry;j++) for(int i=-rx;i<=rx;i++){ int q=k+j*nx+i; if(!val[q]) continue; float a=(i?1.f:2.f)*(j?1.f:2.f); w+=a; const float*d=&D[(size_t)q*NG]; for(int g=0;g<NG;g++) o[g]+=a*d[g]; } for(int g=0;g<NG;g++) o[g]/=w;
      float fx=x/kx,fy=y/ky; int i0=min(hx-2,(int)fx),j0=min(hy-2,(int)fy); float a=fx-i0,b=fy-j0,ws=0; float tmp[NG+2]={0}; for(int q=0;q<4;q++){ int i=i0+(q&1),j=j0+(q>>1); float ww=((q&1)?a:1-a)*((q>>1)?b:1-b)+1e-5f; if(!W[j*hx+i]) continue; ws+=ww; const float*d=&J[(size_t)(j*hx+i)*C]; for(int m=0;m<C;m++) tmp[m]+=ww*d[m]; } if(ws>0){ S[k*2]=tmp[0]/ws; S[k*2+1]=tmp[1]/ws; for(int g=0;g<NG;g++) o[g]+=tmp[2+g]/ws; } }
    vector<double> mean(NG,0); vector<float> mx(NG,0); long nv=0; for(int k=0;k<nx*ny;k++) if(val[k]){ nv++; for(int g=0;g<NG;g++){ float e=E[(size_t)k*NG+g]; mean[g]+=e; mx[g]=max(mx[g],e); } } for(auto&m:mean) m/=max(1L,nv); int s[3]; pickTop(mean.data(),mx.data(),s); for(int k=0;k<3;k++) pG[pi_*3+k]=s[k]; allT+=nx*ny; badT+=nx*ny-nv;
    // compose, spread into invalid texels and the gutter
    int GU=2; int X=nx+2*GU,Y=ny+2*GU; vector<float> O((size_t)X*Y*6,0); vector<uint8_t> ok(X*Y,0); float dmx=0; double dm=0; for(int y=0;y<ny;y++) for(int x=0;x<nx;x++){ int k=y*nx+x; if(!val[k]) continue; int q=(y+GU)*X+x+GU; float o[3]; float dr=fold(&E[(size_t)k*NG],s,mean.data(),o); dmx=max(dmx,dr); dm+=dr; ok[q]=1; float*z=&O[(size_t)q*6]; z[0]=M[k]; z[1]=rt(S[k*2]); z[2]=rt(S[k*2+1]); for(int g=0;g<3;g++) z[3+g]=rt(min(1.f,o[g]/6)); } pD[pi_*2]=dmx; pD[pi_*2+1]=dm/max(1L,nv);
    if(nv) for(;;){ vector<uint8_t> ok2=ok; bool left=false; for(int y=0;y<Y;y++) for(int x=0;x<X;x++){ int q=y*X+x; if(ok[q]) continue; float w=0,s6[6]={0}; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ int a=x+i,b=y+j; if(a<0||b<0||a>=X||b>=Y||!ok[b*X+a]) continue; float ww=(i&&j)?.7f:1; w+=ww; for(int m=0;m<6;m++) s6[m]+=ww*O[(size_t)(b*X+a)*6+m]; } if(w>0){ for(int m=0;m<6;m++) O[(size_t)q*6+m]=s6[m]/w; ok2[q]=1; } else left=true; } ok.swap(ok2); if(!left) break; }
    for(int y=0;y<Y;y++) for(int x=0;x<X;x++){ int a=p.ax-GU+x,b=p.ay-GU+y; if(a<0||b<0||a>=AT||b>=AT) continue; for(int m=0;m<3;m++){ A[((size_t)b*AT+a)*3+m]=q8(O[(size_t)(y*X+x)*6+m]); B[((size_t)b*AT+a)*3+m]=q8(O[(size_t)(y*X+x)*6+3+m]); } } });
  printf("texels %ld invalid or uncovered %.1f%%\n",(long)allT,100.*badT/max(1L,(long)allT)); lap("lightmap"); wr("A.u8",A); wr("B.u8",B); wr("pG.i32",pG); wr("pD.f32",pD);
  // ---- pass C: vertex-lit objects
  { vector<float> O((size_t)nu*3,0),E((size_t)nu*NG,0); vector<uint8_t> ok(nu,0); const int KP=FAST?4:8,H1=FAST?8:16,Mn=FAST?12:32,Lk=FAST?1:2;
    par(nu,128,[&](int u,int){ int vi=uV[u]; V3 n=sN[vi]; Rng rg{hsh(u*17+5)}; auto L=lampsNear(sP[vi],.3f); Ind r; memset(&r,0,sizeof r); float u0=rg.f(),v0=rg.f(); int good=0,mv=0,mn=0; float e[NG]={0}; bool lit=isLit(u); int off=hsh(u)&1023;
      for(int k=0;k<KP;k++){ V3 fn; V3 p=vpoint(u,k+off,rg,fn); Ind q; memset(&q,0,sizeof q); hemi(p,n,H1,k*H1,KP*H1,u0,v0,q); if(q.back>.45f*H1) continue; good++; r.sky+=q.sky; r.moon+=q.moon; for(int g=0;g<NG;g++) r.g[g]+=q.g[g]; lampDirect(p,n,L,Lk,rg,e);
        if(lit){ V3 pm=dot(fn,MOON)>.02f?p:sP[vi]+n*.010f; for(int i=0;i<Mn/KP;i++){ mn++; int j=k*(Mn/KP)+i; if(!occ(pm,moonDir(fr(u0+(j+.5f)/Mn),fr(v0+j*.618034f)),400)) mv++; } } }
      if(!good) return; ok[u]=1; float s=1.f/(good*H1); O[(size_t)u*3]=mn?mv/float(mn):0; O[(size_t)u*3+1]=r.sky*s; O[(size_t)u*3+2]=r.moon*s; for(int g=0;g<NG;g++) E[(size_t)u*NG+g]=e[g]/good+r.g[g]*s; });
    // fill: buried vertices take their neighbours' light; vertices turning away from the moon take the visibility of lit neighbours
    vector<uint8_t> mk(nu); for(int u=0;u<nu;u++) mk[u]=ok[u]&&isLit(u); int nf=sF.size()/3; long bad=0; for(int u=0;u<nu;u++) bad+=!ok[u];
    for(int it=0;it<6;it++){ vector<float> w(nu,0),so((size_t)nu*3,0),se((size_t)nu*NG,0),wm(nu,0),sm(nu,0); for(int f=0;f<nf;f++) for(int a=0;a<3;a++) for(int b=0;b<3;b++) if(a!=b){ int x=sU[sF[f*3+a]],y=sU[sF[f*3+b]]; if(x==y) continue; if(!ok[x]&&ok[y]){ w[x]++; for(int m=0;m<3;m++) so[(size_t)x*3+m]+=O[(size_t)y*3+m]; for(int g=0;g<NG;g++) se[(size_t)x*NG+g]+=E[(size_t)y*NG+g]; } if(it<1&&!mk[x]&&mk[y]){ wm[x]++; sm[x]+=O[(size_t)y*3]; } }
      for(int u=0;u<nu;u++){ if(!ok[u]&&w[u]>0){ ok[u]=1; for(int m=0;m<3;m++) O[(size_t)u*3+m]=so[(size_t)u*3+m]/w[u]; for(int g=0;g<NG;g++) E[(size_t)u*NG+g]=se[(size_t)u*NG+g]/w[u]; } if(it<1&&!mk[u]&&wm[u]>0) O[(size_t)u*3]=sm[u]/wm[u]; } }
    int no=0; for(int o:sO) no=max(no,o+1); vector<double> mean((size_t)no*NG,0); vector<float> mx((size_t)no*NG,0); vector<int> cnt(no,0); for(int u=0;u<nu;u++) if(ok[u]){ int o=sO[uV[u]]; cnt[o]++; for(int g=0;g<NG;g++){ float e=E[(size_t)u*NG+g]; mean[(size_t)o*NG+g]+=e; mx[(size_t)o*NG+g]=max(mx[(size_t)o*NG+g],e); } }
    vector<int> oG(no*3); vector<float> oD(no,0); for(int o=0;o<no;o++){ for(int g=0;g<NG;g++) mean[(size_t)o*NG+g]/=max(1,cnt[o]); pickTop(&mean[(size_t)o*NG],&mx[(size_t)o*NG],&oG[o*3]); }
    int n=sP.size(); vector<uint8_t> a((size_t)n*4),b((size_t)n*4); for(int i=0;i<n;i++){ int u=sU[i],o=sO[i]; float z[3]; float d=fold(&E[(size_t)u*NG],&oG[o*3],&mean[(size_t)o*NG],z); oD[o]=max(oD[o],d); a[i*4]=q8(O[(size_t)u*3]); a[i*4+1]=q8(rt(O[(size_t)u*3+1])); a[i*4+2]=q8(rt(O[(size_t)u*3+2])); a[i*4+3]=255; for(int k=0;k<3;k++) b[i*4+k]=q8(rt(z[k]/6)); b[i*4+3]=255; }
    printf("objects %d buried verts %.1f%%\n",no,100.*bad/nu); lap("vertices"); wr("stA.u8",a); wr("stB.u8",b); wr("oG.i32",oG); wr("oD.f32",oD); }
  // ---- pass D: leaves (4-vertex cards, two sided, one value per card)
  { int n=lP.size(); vector<float> O((size_t)n*3,0),E((size_t)n*NG,0); par(n/4,16,[&](int q,int){ Rng rg{hsh(q*31+7)}; V3 c=(lP[q*4]+lP[q*4+1]+lP[q*4+2]+lP[q*4+3])*.25f; V3 N=lN[q*4]; auto L=lampsNear(c,.2f); int H=FAST?24:48,Mn=FAST?8:16; Ind r; memset(&r,0,sizeof r); V3 up=nrm(N*(N.y<0?-1.f:1.f)+V3{0,.8f,0}); int mv=0; float e[NG]={0}; for(int k=0;k<4;k++){ float s=k&1?1:-1; V3 p=lP[q*4+k]*.55f+c*.45f+N*(.03f*s)+V3{(rg.f()-.5f)*.06f,.02f,(rg.f()-.5f)*.06f}; hemi(p,up,H/4,k*H/4,H,rg.f(),rg.f(),r); for(int i=0;i<Mn/4;i++) if(!occ(p+MOON*.04f,moonDir(rg.f(),rg.f(),MR*2),400)) mv++; lampDirect(p,N,L,1,rg,e,true); }
      for(int k=0;k<4;k++){ int i=q*4+k; O[i*3]=mv/float(Mn); O[i*3+1]=r.sky/H; O[i*3+2]=r.moon/H; for(int g=0;g<NG;g++) E[(size_t)i*NG+g]=e[g]/4+r.g[g]/H; } });
    int no=0; for(int o:lO) no=max(no,o+1); vector<double> mean((size_t)no*NG,0); vector<float> mx((size_t)no*NG,0); vector<int> cnt(no,0); for(int i=0;i<n;i++){ int o=lO[i]; cnt[o]++; for(int g=0;g<NG;g++){ float e=E[(size_t)i*NG+g]; mean[(size_t)o*NG+g]+=e; mx[(size_t)o*NG+g]=max(mx[(size_t)o*NG+g],e); } } vector<int> G(no*3); for(int o=0;o<no;o++){ for(int g=0;g<NG;g++) mean[(size_t)o*NG+g]/=max(1,cnt[o]); pickTop(&mean[(size_t)o*NG],&mx[(size_t)o*NG],&G[o*3]); }
    vector<uint8_t> a(n*4),b(n*4); for(int i=0;i<n;i++){ float z[3]; fold(&E[(size_t)i*NG],&G[lO[i]*3],&mean[(size_t)lO[i]*NG],z); a[i*4]=q8(O[i*3]);a[i*4+1]=q8(rt(O[i*3+1]));a[i*4+2]=q8(rt(O[i*3+2]));a[i*4+3]=255; for(int k=0;k<3;k++) b[i*4+k]=q8(rt(z[k]/6)); b[i*4+3]=255; } lap("leaves"); wr("lfA.u8",a); wr("lfB.u8",b); wr("lG.i32",G); }
  // ---- pass E: probe grid for moving things
  { auto g=rd<float>("probeH.f32"); auto pr=rd<float>("probeR.f32"); int w=pr[4],h=pr[5]; vector<float> O((size_t)w*h*4,0); vector<uint8_t> ok(w*h,0); const float hs[3]={.3f,1.0f,1.7f}; const int Np=FAST?16:40,Hp=FAST?32:96;
    par(w*h,64,[&](int k,int){ int i=k%w,j=k/w; Rng rg{hsh(k*13+3)}; float x=pr[0]+(i+.5f)*pr[2],z=pr[1]+(j+.5f)*pr[3],y=g[k]; Ind r; memset(&r,0,sizeof r); hemi({x,y+1.f,z},{0,1,0},Hp,0,Hp,rg.f(),rg.f(),r); Ind q; memset(&q,0,sizeof q); hemi({x,y+.3f,z},{0,1,0},16,0,16,rg.f(),rg.f(),q); if(r.back>.4f*Hp||q.back>8) return; ok[k]=1; O[k*4+3]=r.sky/Hp; for(int a=0;a<3;a++){ int v=0; float u0=rg.f(),v0=rg.f(); for(int m=0;m<Np;m++){ V3 p{x+(rg.f()-.5f)*pr[2]*1.1f,y+hs[a]+(rg.f()-.5f)*.25f,z+(rg.f()-.5f)*pr[3]*1.1f}; if(!occ(p,moonDir(fr(u0+(m+.5f)/Np),fr(v0+m*.618034f),MR*2),400)) v++; } O[k*4+a]=v/float(Np); } });
    for(int it=0;it<6;it++){ auto ok2=ok; for(int j=0;j<h;j++) for(int i=0;i<w;i++){ int k=j*w+i; if(ok[k]) continue; float ws=0,s[4]={0}; for(int b=-1;b<=1;b++) for(int a=-1;a<=1;a++){ int X=i+a,Y=j+b; if(X<0||Y<0||X>=w||Y>=h||!ok[Y*w+X]) continue; ws++; for(int m=0;m<4;m++) s[m]+=O[(Y*w+X)*4+m]; } if(ws>0){ ok2[k]=1; for(int m=0;m<4;m++) O[k*4+m]=s[m]/ws; } } ok=ok2; }
    vector<uint8_t> q(w*h*4); for(size_t i=0;i<q.size();i++) q[i]=q8(O[i]); wr("probe.u8",q); lap("probe"); }
  { FILE*f=fopen((DIR+"/out/stats.json").c_str(),"w"); fprintf(f,"{\"quality\":\"%s\",\"threads\":%d,\"wall_sec\":%.2f,\"rays\":%llu,\"texels\":%ld,\"unique_vertices\":%d,\"bvh_triangles\":%zu,\"samples\":{\"hemisphere_per_texel\":%d,\"moon_per_edge_texel\":%d,\"lamp_shadow\":%d},\"passes\":{%s}}",FAST?"fast":"full",NT,Tl,(unsigned long long)RAYS.load(),(long)allT,nu,TI.size(),NH,NM,NLs,STATS.c_str()); fclose(f); }
  if(prev){ // ---- preview renders from the quantised result
    auto a=rd<float>("cams.f32"); int W=800,H=500; auto bP=rd<V3>("buP.f32"); auto bF=rd<int>("buF.i32"); vector<V3> bt; for(int i:bF) bt.push_back(bP[i]); BVH bb; bb.build(bt); auto o_=[&](const char*n){ return rdp<uint8_t>(DIR+"/out/"+n); }; auto vA=o_("stA.u8"),vB=o_("stB.u8"),fA=o_("lfA.u8"),fB=o_("lfB.u8");
    const V3 mc=V3{.62f,.80f,1.18f}*1.15f,sc{.075f,.115f,.215f},bc{.50f,.66f,.98f},gc{1.f,.56f,.23f},fc{.030f,.050f,.098f},fm{.16f,.21f,.32f};
    for(size_t ci=0;ci+6<a.size();ci+=7){ V3 e{a[ci],a[ci+1],a[ci+2]},at{a[ci+3],a[ci+4],a[ci+5]}; float fov=tanf(a[ci+6]*.5f*3.14159265f/180); V3 f=nrm(at-e),r=nrm(cross(f,{0,1,0})),u=cross(r,f); vector<float> im(W*H*3);
      function<V3(V3,V3,int)> shade=[&](V3 o,V3 d,int dep)->V3{ Hit h; h.t=400; bool hs=bvh.trace<false>(o,d,1e-3f,400,&h); Hit g; float tb=hs?h.t:400; if(bb.trace<false>(o,d,1e-3f,tb,&g)) return gc*2.6f; float tw=d.y<0?-o.y/d.y:1e9f; V3 c; float t;
        float md=dot(d,MOON); V3 sky=sc*(.55f+.9f*max(0.f,1-d.y))*.7f+(md>.99985f?V3{6,7,8}:V3{.25f,.3f,.4f}*powf(max(0.f,md),60));
        if(tw<(hs?h.t:1e9f)&&tw<300){ t=tw; V3 P=o+d*tw; if(dep) return V3{.004f,.010f,.018f}; float wx=sinf(P.x*3.1f+P.z*1.3f)*.02f+sinf(P.x*7+P.z*9)*.015f,wz=cosf(P.z*4.1f-P.x*2)*.03f; V3 n=nrm({wx,1,wz}); V3 q=d-n*(2*dot(d,n)); if(q.y<.01f) q.y=.01f; q=nrm(q); float F=.03f+.97f*powf(1-max(0.f,-dot(d,n)),5); c=shade(P+V3{0,.003f,0},q,1)*F+V3{.004f,.010f,.018f}; }
        else if(!hs) return sky; else { t=h.t; const TriI&T=TI[h.id]; V3 P=o+d*t,n,al=triAlb(T); float A_[3],B_[3]={0,0,0}; if(T.type==3){ return h.back?V3{1,0,1}:gc*1.5f; }
          if(T.type==1){ const Patch&p=PA[T.ref]; n=p.n; V3 q=P-p.o; float x=dot(q,p.dx)/dot(p.dx,p.dx)+p.ax,y=dot(q,p.dy)/dot(p.dy,p.dy)+p.ay; int i=max(0.f,x),j=max(0.f,y); float fx=x-i,fy=y-j; for(int m=0;m<3;m++){ auto s=[&](vector<uint8_t>&Z){ auto z=[&](int I,int J){ I=min(AT-1,max(0,I));J=min(AT-1,max(0,J)); return Z[((size_t)J*AT+I)*3+m]/255.f; }; return (z(i,j)*(1-fx)+z(i+1,j)*fx)*(1-fy)+(z(i,j+1)*(1-fx)+z(i+1,j+1)*fx)*fy; }; A_[m]=s(A);B_[m]=s(B); } if(h.back) return V3{1,0,1}; }
          else { auto&X=T.type==0?vA:fA; auto&Y=T.type==0?vB:fB; auto&Nn=T.type==0?sN:lN; float w=1-h.u-h.v; n=nrm(Nn[T.a]*w+Nn[T.b]*h.u+Nn[T.c]*h.v); if(dot(n,d)>0) n=n*-1.f; for(int m=0;m<3;m++){ A_[m]=(X[T.a*4+m]*w+X[T.b*4+m]*h.u+X[T.c*4+m]*h.v)/255; B_[m]=(Y[T.a*4+m]*w+Y[T.b*4+m]*h.u+Y[T.c*4+m]*h.v)/255; } }
          float gE=6*(B_[0]*B_[0]+B_[1]*B_[1]+B_[2]*B_[2]); V3 E=mc*(A_[0]*max(0.f,dot(n,MOON)))+sc*(A_[1]*A_[1])+bc*(A_[2]*A_[2])+gc*gE; c=al*E; }
        float fo=1-expf(-t*.0075f); V3 fcol=fc+fm*powf(max(0.f,md),6); return c*(1-fo)+fcol*fo; };
      par(H,4,[&](int y,int){ for(int x=0;x<W;x++){ V3 s{0,0,0}; int SS=2; for(int q=0;q<SS*SS;q++){ float px=((x+(q%SS+.5f)/SS)/W*2-1)*fov*W/H,py=(1-(y+(q/SS+.5f)/SS)/H*2)*fov; s=s+shade(e,nrm(f+r*px+u*py),0)*(1.f/(SS*SS)); } im[(y*W+x)*3]=s.x;im[(y*W+x)*3+1]=s.y;im[(y*W+x)*3+2]=s.z; } }); wr("prev"+to_string(ci/7)+".f32",im); } lap("preview"); }
  return 0; }
