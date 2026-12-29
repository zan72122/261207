// フォトン：太陽から放ち、水とガラスで屈折・反射させ、拡散面に着いた所で記録する
#pragma once
#include "scene.h"
#include "tex.h"
struct Med{ int n=0; uint8_t m[8]; // 入れ子の誘電体。優先度の高い物が中身を決める
  int cur(const vector<Mat>&M)const{int b=-1;for(int i=0;i<n;i++)if(b<0||M[m[i]].prio>M[b].prio)b=m[i];return b;}
  bool has(int k)const{for(int i=0;i<n;i++)if(m[i]==k)return true;return false;} void push(int k){if(n<8)m[n++]=k;} void pop(int k){for(int i=n-1;i>=0;i--)if(m[i]==k){for(int j=i;j+1<n;j++)m[j]=m[j+1];n--;return;}} };
struct Dielec{ bool pass; float F; V3 refl,refr; Med in; float eta; };
inline float iorOf(const vector<Mat>&M,int k,float ul){ if(k<0)return 1; return M[k].disp>0&&ul>=0?iorAt(M[k].ior,M[k].disp,ul):M[k].ior; }
// 境界一つぶんの反射・屈折。d は進行方向
inline Dielec dielectric(const Scene&S,const Hit&h,V3 ns,V3 d,const Med&md,float ul){ Dielec r; r.in=md; bool enter=dot(d,h.ng)<0; int a,b; if(enter){a=md.cur(S.mats);r.in.push(h.mat);b=r.in.cur(S.mats);}else{ if(!md.has(h.mat)){Med t=md;t.push(h.mat);a=t.cur(S.mats);b=md.cur(S.mats);}else{a=md.cur(S.mats);r.in.pop(h.mat);b=r.in.cur(S.mats);} }
  r.pass=a==b; if(r.pass){r.F=0;r.refr=d;return r;} float eta=iorOf(S.mats,b,ul)/iorOf(S.mats,a,ul); r.eta=eta; V3 ng=enter?h.ng:-h.ng, n=enter?ns:-ns; float c=-dot(d,n); if(c<1e-3f){n=ng;c=max(1e-4f,-dot(d,n));} r.F=fresnelD(c,eta); r.refl=norm(d+n*(2*c)); if(dot(r.refl,ng)<=1e-4f)r.refl=norm(r.refl+ng*(2e-3f-dot(r.refl,ng)));
  float s2=(1-c*c)/(eta*eta); if(s2<1){r.refr=norm(d/eta+n*(c/eta-sqrtf(1-s2))); if(dot(r.refr,ng)>=-1e-4f){float g=max(1e-4f,-dot(d,ng));float q=(1-g*g)/(eta*eta);if(q<1)r.refr=norm(d/eta+ng*(g/eta-sqrtf(1-q)));else r.F=1;}} else r.F=1; return r; }
inline uint32_t octEnc(V3 n){float s=1/(fabsf(n.x)+fabsf(n.y)+fabsf(n.z));float x=n.x*s,y=n.y*s;if(n.z<0){float a=(1-fabsf(y))*(x>=0?1:-1),b=(1-fabsf(x))*(y>=0?1:-1);x=a;y=b;}return uint32_t((x*.5f+.5f)*65535+.5f)|uint32_t((y*.5f+.5f)*65535+.5f)<<16;}
inline V3 octDec(uint32_t e){float x=(e&65535)/65535.f*2-1,y=(e>>16)/65535.f*2-1;V3 n(x,y,1-fabsf(x)-fabsf(y));if(n.z<0){float a=(1-fabsf(y))*(x>=0?1:-1),b=(1-fabsf(x))*(y>=0?1:-1);n.x=a;n.y=b;}return norm(n);}
struct Photon{ V3 p; V3 w; uint32_t d,n; float r; };
struct PhotonMap{ static constexpr int NC=5; vector<Photon> ph[NC]; vector<uint32_t> st[NC]; float cell[NC]; uint32_t mask[NC]; float rmax[NC]={.0008f,.0016f,.004f,.012f,.03f}; float scale=1; size_t emitted=0,stored=0; double tShoot=0,tBuild=0;
  static uint32_t hc(int x,int y,int z){return hash32(x*73856093u^y*19349663u^z*83492791u);}
  static float penumbraR(float dist,float sunR){return dist*tanf(sunR);}
  // n 個を放つ。weights: 放つ的ごとの配分
  void shoot(const Scene&S,size_t n,uint64_t seed,float rscale,const vector<float>&wt,float kPen=.75f){ double t0=now(); scale=rscale; vector<vector<Photon>> buf(nthreads()*NC); float ws=0;for(float w:wt)ws+=w; if(ws<=0){for(int c=0;c<NC;c++){ph[c].clear();st[c].assign(2,0);mask[c]=0;cell[c]=1;}return;}
    vector<float> cdf; {float a=0;for(float w:wt){a+=w/ws;cdf.push_back(a);}} float r0=S.radius0;
    parallel(n,8192,[&](int64_t a,int64_t b,int tid){ Rng R(seed*1315423911ull+a,77); for(int64_t i=a;i<b;i++){ float u=R.f();size_t g=0;while(g+1<cdf.size()&&u>=cdf[g])g++; const Emit&e=S.emits[g]; V3 q; if(e.disc){float r=sqrtf(R.f()),p=2*PI*R.f();q=e.c+e.ax*(r*cosf(p))+e.bx*(r*sinf(p));}else q=e.c+e.ax*(2*R.f()-1)+e.bx*(2*R.f()-1);
        Frame f(S.sunDir); float r=sinf(S.sunR)*sqrtf(R.f()),p=2*PI*R.f(); V3 toSun=norm(f.t*(r*cosf(p))+f.b*(r*sinf(p))+f.n*sqrtf(1-r*r)),d=-toSun; float back=120; V3 o=q-d*back;
        float pdf=0; for(size_t k=0;k<S.emits.size();k++){ if(wt[k]<=0)continue; const Emit&E=S.emits[k]; float c=dot(d,E.n); if(fabsf(c)<1e-4f)continue; V3 x=o+d*(dot(E.c-o,E.n)/c)-E.c; float A=dot(x,E.ax)/len2(E.ax),B=dot(x,E.bx)/len2(E.bx); if(E.disc?A*A+B*B<=1:(fabsf(A)<=1&&fabsf(B)<=1))pdf+=wt[k]/ws/(E.area*fabsf(c)); } if(pdf<=0)continue;
        // 最初の屈折までは白い光のまま運び、分散のある境界を抜ける瞬間に 3 つの波長（層別）へ分ける
        struct St{V3 x,d,T;Med md;int spec,dep;float lastD,ul;bool lam;Rng R;}; St stk[4]; int ns_=1; stk[0]={o,d,S.sunE/(float(n)*pdf),Med(),0,0,0.f,-1.f,false,Rng((uint64_t(R.u32())<<32)|R.u32(),5)};
        while(ns_>0){ St s=stk[--ns_]; for(;s.dep<24;s.dep++){ Hit h; if(!S.trace(s.x,s.d,h))break; int cm=s.md.cur(S.mats); if(cm>=0&&maxc(S.mats[cm].sig)>0)s.T*=vexp(S.mats[cm].sig*-h.t); const Mat&m=S.mats[h.mat];
          if(m.type==M_GLASS){ V3 ns=dielBump(S,m,h); Dielec D=dielectric(S,h,ns,s.d,s.md,s.ul); if(D.pass){s.md=D.in;s.x=offs(h.p,h.ng,s.d);s.lastD+=h.t;continue;} float pr=s.spec==0?max(D.F,D.F>0?.22f:0.f):D.F; if(D.F>=1)pr=1; s.spec++; s.lastD=0;
            if(s.R.f()<pr){s.T*=D.F/pr;s.d=D.refl;s.x=offs(h.p,h.ng,s.d);continue;}
            if(!s.lam&&m.disp>0){ float u0=s.R.f(); uint64_t sd=(uint64_t(s.R.u32())<<32)|s.R.u32(); for(int k=0;k<3;k++){ St c=s; c.lam=true; c.ul=(u0+k)/3.f; c.R=Rng(sd,9); Dielec E=dielectric(S,h,ns,s.d,s.md,c.ul); if(E.F>=1)continue; c.T=s.T*SPEC.rgb(c.ul)*((1-E.F)/(1-pr)/3.f); c.d=E.refr; c.md=E.in; c.x=offs(h.p,h.ng,c.d); c.dep++; stk[ns_++]=c; } break; }
            s.T*=(1-D.F)/(1-pr);s.d=D.refr;s.md=D.in;s.x=offs(h.p,h.ng,s.d); continue; }
          if(m.opac<1&&s.R.f()>=m.opac){s.x=offs(h.p,h.ng,s.d);s.lastD+=h.t;continue;}
          if(s.spec==0||m.type==M_HAIR||(m.type==M_METAL&&m.rough<.2f))break; s.lastD+=h.t; float rr=clamp(kPen*penumbraR(s.lastD,S.sunR),r0,rmax[NC-1])*scale; int c=0;while(c<NC-1&&rr>rmax[c])c++; V3 n=dot(s.d,h.ng)<0?h.ng:-h.ng; buf[tid*NC+c].push_back({h.p,s.T,octEnc(s.d),octEnc(n),rr}); break; } } } });
    emitted=n; tShoot=now()-t0; t0=now(); stored=0;
    std::atomic<int> dm{0}; parallel(NC,1,[&](int64_t a,int64_t,int){ int c=a; vector<Photon> all; size_t m=0; for(int t=0;t<nthreads();t++)m+=buf[t*NC+c].size(); all.reserve(m); for(int t=0;t<nthreads();t++){auto&b=buf[t*NC+c];all.insert(all.end(),b.begin(),b.end());vector<Photon>().swap(b);} uint32_t H=1;while(H<m*2)H<<=1; mask[c]=H-1; cell[c]=2.02f*rmax[c]; st[c].assign(H+1,0); vector<uint32_t> k(m); float ic=1/cell[c]; for(size_t i=0;i<m;i++){auto&p=all[i].p;k[i]=hc(floorf(p.x*ic),floorf(p.y*ic),floorf(p.z*ic))&mask[c];st[c][k[i]+1]++;} for(uint32_t i=0;i<H;i++)st[c][i+1]+=st[c][i]; vector<uint32_t> cur(st[c].begin(),st[c].end()-1); ph[c].resize(m); for(size_t i=0;i<m;i++)ph[c][cur[k[i]]++]=all[i]; }); for(int c=0;c<NC;c++)stored+=ph[c].size(); tBuild=now()-t0; }
  // 面 x での放射輝度（反射 col、透過 tr、いずれもランバート）
  V3 gather(V3 x,V3 n,V3 col,V3 tr,int*cnt=nullptr)const{ V3 a(0),b(0); for(int c=0;c<NC;c++){ if(ph[c].empty())continue; float ic=1/cell[c]; V3 q=x*ic; int X=floorf(q.x-.5f),Y=floorf(q.y-.5f),Z=floorf(q.z-.5f); uint32_t vis[8];int nv=0; for(int i=0;i<8;i++){ uint32_t k=hc(X+(i&1),Y+(i>>1&1),Z+(i>>2))&mask[c]; bool dup=false;for(int j=0;j<nv;j++)dup|=vis[j]==k; if(dup)continue; vis[nv++]=k; for(uint32_t j=st[c][k];j<st[c][k+1];j++){ const Photon&p=ph[c][j]; V3 e=p.p-x; float d2=len2(e),r2=p.r*p.r; if(d2>=r2)continue; V3 pn=octDec(p.n); float nn=dot(pn,n); if(fabsf(nn)<.35f)continue; V3 w=p.w*(2*INV_PI/r2*(1-d2/r2)); if(nn>0)a+=w;else b+=w; if(cnt)(*cnt)++; } } } return (a*col+b*tr)*INV_PI; }
  // 粗い金属（金糸）用：反射の形を掛けて集める
  template<class Fn> V3 gatherF(V3 x,V3 n,Fn fn)const{ V3 a(0); for(int c=0;c<NC;c++){ if(ph[c].empty())continue; float ic=1/cell[c]; V3 q=x*ic; int X=floorf(q.x-.5f),Y=floorf(q.y-.5f),Z=floorf(q.z-.5f); uint32_t vis[8];int nv=0; for(int i=0;i<8;i++){ uint32_t k=hc(X+(i&1),Y+(i>>1&1),Z+(i>>2))&mask[c]; bool dup=false;for(int j=0;j<nv;j++)dup|=vis[j]==k; if(dup)continue; vis[nv++]=k; for(uint32_t j=st[c][k];j<st[c][k+1];j++){ const Photon&p=ph[c][j]; V3 e=p.p-x; float d2=len2(e),r2=p.r*p.r; if(d2>=r2)continue; V3 pn=octDec(p.n); float nn=dot(pn,n); if(fabsf(nn)<.35f)continue; if(nn>0)a+=p.w*fn(-octDec(p.d))*(2*INV_PI/r2*(1-d2/r2)); } } } return a; }
};
