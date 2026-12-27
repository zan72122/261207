// 光の焼き込み：ガウス同士の放射伝達。遮るのも照り返すのもガウスで、面や格子へ置き換えない。
// 使い方: bake 出力.gsp [--rays N] [--sun N] [--bounce N] [--stat] 部品.gs ...
#include "gs.h"
#include "sky.h"
#include <chrono>
#include <atomic>
static double now(){return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();}
struct Prim{V3 p,ax,ay,az;float is[3];float tau,smin;V3 tint;float trans;int id;};
struct Box{V3 lo{1e9f},hi{-1e9f};void add(V3 p){for(int i=0;i<3;i++){lo[i]=min(lo[i],p[i]);hi[i]=max(hi[i],p[i]);}}void add(const Box&b){add(b.lo);add(b.hi);}float area()const{V3 d=hi-lo;return d.x<0?0:d.x*d.y+d.y*d.z+d.z*d.x;}};
struct Node{V3 lo;int a;V3 hi;int n;};
vector<G> gs;vector<Prim> pr;vector<Box> bx;vector<int> ord;vector<Node> nd;
#include <atomic>
std::atomic<int> nn{0};
void build(int ni,int b,int e){Box B,C;for(int i=b;i<e;i++){B.add(bx[ord[i]]);C.add((bx[ord[i]].lo+bx[ord[i]].hi)*.5f);}nd[ni].lo=B.lo;nd[ni].hi=B.hi;int n=e-b;
 if(n<=4){nd[ni].a=b;nd[ni].n=n;return;}
 int bestA=-1,bestS=0;float best=1e30f;constexpr int K=12;for(int a=0;a<3;a++){float w=C.hi[a]-C.lo[a];if(w<1e-9f)continue;Box q[K];int c[K]={};float k=K*.9999f/w;int st=max(1,n/20000);for(int i=b;i<e;i+=st){auto&x=bx[ord[i]];int j=int(((x.lo[a]+x.hi[a])*.5f-C.lo[a])*k);q[j].add(x);c[j]++;}
  float ra[K];int rc[K];Box r;int m=0;for(int j=K-1;j>0;j--){r.add(q[j]);m+=c[j];ra[j]=r.area();rc[j]=m;}Box l;m=0;for(int j=0;j<K-1;j++){l.add(q[j]);m+=c[j];float s=l.area()*m+ra[j+1]*rc[j+1];if(m&&rc[j+1]&&s<best){best=s;bestA=a;bestS=j;}}}
 int mid;if(bestA<0)mid=(b+e)/2;else{float w=C.hi[bestA]-C.lo[bestA],k=K*.9999f/w;mid=int(std::partition(ord.begin()+b,ord.begin()+e,[&](int i){return int(((bx[i].lo[bestA]+bx[i].hi[bestA])*.5f-C.lo[bestA])*k)<=bestS;})-ord.begin());if(mid==b||mid==e)mid=(b+e)/2;}
 int c=nn.fetch_add(2);nd[ni].a=c;nd[ni].n=0;if(n>30000){
  #pragma omp task
  build(c,b,mid);
  #pragma omp task
  build(c+1,mid,e);
 }else{build(c,b,mid);build(c+1,mid,e);}}
inline float hitP(const Prim&q,V3 o,V3 d,float tmin,float tmax,float&t){V3 w=o-q.p;V3 a(dot(w,q.ax)*q.is[0],dot(w,q.ay)*q.is[1],dot(w,q.az)*q.is[2]),b(dot(d,q.ax)*q.is[0],dot(d,q.ay)*q.is[1],dot(d,q.az)*q.is[2]);
 float bb=dot(b,b),ab=dot(a,b);t=-ab/bb;if(t<tmin||t>tmax)return 0;float m=dot(a,a)-ab*ab/bb;if(m>16)return 0;return 1-std::exp(-q.tau*min(1/(q.smin*std::sqrt(bb)),8.f)*std::exp(-.5f*m));}
template<class F>inline void walk(V3 o,V3 d,float&tmax,F f){V3 id(1/(std::fabs(d.x)>1e-9f?d.x:1e-9f),1/(std::fabs(d.y)>1e-9f?d.y:1e-9f),1/(std::fabs(d.z)>1e-9f?d.z:1e-9f));int st[96],sp=0;st[sp++]=0;
 auto bt=[&](const Node&n){float t0=0,t1=tmax;for(int a=0;a<3;a++){float x=(n.lo[a]-o[a])*id[a],y=(n.hi[a]-o[a])*id[a];t0=max(t0,min(x,y));t1=min(t1,max(x,y));}return t0<=t1?t0:1e30f;};
 while(sp){const Node&n=nd[st[--sp]];if(n.n){for(int i=0;i<n.n;i++)if(!f(pr[n.a+i]))return;}else{float a=bt(nd[n.a]),b=bt(nd[n.a+1]);if(a<b){if(b<1e29f)st[sp++]=n.a+1;if(a<1e29f)st[sp++]=n.a;}else{if(a<1e29f)st[sp++]=n.a;if(b<1e29f)st[sp++]=n.a+1;}}}}
V3 shadow(V3 o,V3 d,float tmin){V3 T(1);float tm=8.5f;walk(o,d,tm,[&](const Prim&q){float t;float a=hitP(q,o,d,tmin,tm,t);if(a>0){T*=V3(1-a)+q.tint*(a*q.trans);if(max(T.x,max(T.y,T.z))<.015f){T=V3(0);return false;}}return true;});return T;}
int closest(V3 o,V3 d,float tmin,float&tb,Rng&r,float far=8.5f){int id=-1;tb=far;walk(o,d,tb,[&](const Prim&q){float t;float a=hitP(q,o,d,tmin,tb,t);if(a>0&&(a>.97f||r.f()<a)){tb=t;id=q.id;}return true;});return id;}
static V3 onb(V3 n,float x,float y,float z){V3 t=perp(n);return t*x+cross(n,t)*y+n*z;}
static float vdc(uint32_t i,uint32_t s){i=(i<<16)|(i>>16);i=((i&0x55555555u)<<1)|((i>>1)&0x55555555u);i=((i&0x33333333u)<<2)|((i>>2)&0x33333333u);i=((i&0x0F0F0F0Fu)<<4)|((i>>4)&0x0F0F0F0Fu);i=((i&0x00FF00FFu)<<8)|((i>>8)&0x00FF00FFu);return (i^s)*2.3283064365386963e-10f;}
uint32_t e5(V3 c){c.x=max(c.x,0.f);c.y=max(c.y,0.f);c.z=max(c.z,0.f);float m=max(c.x,max(c.y,c.z));if(!(m>1e-6f))return 0;int e;std::frexp(m,&e);e=clampf(e,-15,16);float k=std::ldexp(1.f,9-e);auto q=[&](float v){int i=int(v*k+.5f);return uint32_t(min(i,511));};return q(c.x)|q(c.y)<<9|q(c.z)<<18|uint32_t(e+15)<<27;}
int main(int ac,char**av){double t0=now();string out=av[1];int nr=16,ns=8,nb=2;bool stat=false;float dens=1;string liteOut;float liteF=.3f;setvbuf(stdout,nullptr,_IOLBF,0);V3 fc;float fr=0;vector<string> fs;V3 envP(0,1.35f,.8f);
 for(int i=2;i<ac;i++){string a=av[i];if(a=="--rays")nr=atoi(av[++i]);else if(a=="--sun")ns=atoi(av[++i]);else if(a=="--bounce")nb=atoi(av[++i]);else if(a=="--focus"){sscanf(av[++i],"%f,%f,%f,%f",&fc.x,&fc.y,&fc.z,&fr);}else if(a=="--dens")dens=atof(av[++i]);else if(a=="--stat")stat=true;else if(a=="--lite"){liteOut=av[++i];liteF=atof(av[++i]);}else fs.push_back(a);}
 for(size_t f=0;f<fs.size();f++){FILE*h=fopen(fs[f].c_str(),"rb");if(!h){printf("無い: %s\n",fs[f].c_str());return 1;}uint64_t n;float r;if(fread(&n,8,1,h)!=1||fread(&r,4,1,h)!=1)return 1;size_t s=gs.size();gs.resize(s+n);if(fread(&gs[s],sizeof(G),n,h)!=n)return 1;fclose(h);for(size_t i=s;i<gs.size();i++)gs[i].part=f;}
 {size_t k=0;for(auto&g:gs){bool ok=std::isfinite(g.p.x+g.p.y+g.p.z+g.s.x+g.s.y+g.s.z+g.q[0]+g.q[1]+g.q[2]+g.q[3])&&g.s.z>0;if(ok)gs[k++]=g;}if(k!=gs.size())printf("壊れたガウスを %zu 個除外\n",gs.size()-k);gs.resize(k);}
 size_t N=gs.size();
 auto isFar=[&](const G&g){return std::fabs(g.p.x)>4.1f||g.p.z<-9.4f||g.p.z>7.f||g.p.y<-.08f;};int M=0;
 // 遠景と近景で木を分ける（輪状の生け垣が箱を膨らませ、全光線を遅くするため）
 auto makeBVH=[&](bool far){pr.clear();bx.clear();ord.clear();nd.clear();
 for(size_t i=0;i<N;i++){auto&g=gs[i];if(g.fl&F_NOSHADOW)continue;if(isFar(g)!=far)continue;if(g.mat==SHAFT||g.mat==GLASS)continue;float ps=1,pt=1;if(g.fl&F_LOD){if((hsh(i,3,1)&3)!=0)continue;ps=1.55f;pt=4/(1.55f*1.55f);}Prim q;q.p=g.p;M3 R=getR(g);q.ax=R.x;q.ay=R.y;q.az=R.z;V3 S=g.s;if(ps>1){if(g.mat==FIBER){S.y*=3.2f;S.z*=3.2f;pt=1.25f;}else{S.x*=ps;S.y*=ps;}}float pT=g.tau*pt;for(int a=0;a<3;a++)q.is[a]=1/S[a];q.tau=pT;q.smin=min(S.x,min(S.y,S.z));q.tint=(g.a+g.b)*.5f;q.trans=g.trans;q.id=i;
  float k=pT>1?min(std::sqrt(2*std::log(pT/.35f)),2.1f):1.55f;V3 e;for(int a=0;a<3;a++)e[a]=k*std::sqrt(sq(R.x[a]*S.x)+sq(R.y[a]*S.y)+sq(R.z[a]*S.z));Box b;b.lo=g.p-e;b.hi=g.p+e;pr.push_back(q);bx.push_back(b);}
 M=pr.size();ord.resize(M);for(int i=0;i<M;i++)ord[i]=i;nd.resize(2*M+8);nn=1;
 #pragma omp parallel
 #pragma omp single
 build(0,0,M);
 {vector<Prim> t(M);
 #pragma omp parallel for
 for(int i=0;i<M;i++)t[i]=pr[ord[i]];pr.swap(t);}
};
 makeBVH(true);
 printf("ガウス %zu / 遮蔽 %d / BVH %.1fs\n",N,M,now()-t0);t0=now();
 vector<V3> Sf(N,V3(0)),Ef(N,V3(0)),Eb(N,V3(0)),Lo(N),LoB(N);vector<float> occ(N,1);
 vector<V3> farM(64*64);auto farDir=[](float u,float v){float x=u*2-1,z=v*2-1,y=1-std::fabs(x)-std::fabs(z);if(y<0){float a=(1-std::fabs(z))*(x>=0?1:-1),b=(1-std::fabs(x))*(z>=0?1:-1);x=a;z=b;}return nrm(V3(x,y,z));};
 auto buildFar=[&](bool lit){
  #pragma omp parallel for schedule(dynamic,2)
  for(int y=0;y<64;y++)for(int x=0;x<64;x++){Rng r(y*64+x+3);V3 s(0);for(int k=0;k<12;k++){V3 d=nrm(farDir((x+r.f())/64,(y+r.f())/64));float t;V3 o=V3(0,1.3f,0)+d*4.2f;int h=closest(o,d,.01f,t,r,50);V3 L;if(h<0||gs[h].mat==EMIT)L=skyRad(d);else{auto&g=gs[h];M3 Q=getR(g);float c=std::fabs(dot(Q.z,SUN));L=lit?((dot(Q.z,d)<0?Lo[h]:LoB[h])):g.a*(V3(.45f)+SUNC*(c*.45f));}s+=L;}farM[y*64+x]=s/12.f;}};
 auto farL=[&](V3 d){float k=1/(std::fabs(d.x)+std::fabs(d.y)+std::fabs(d.z));float x=d.x*k,z=d.z*k;if(d.y<0){float a=(1-std::fabs(z))*(x>=0?1:-1),b=(1-std::fabs(x))*(z>=0?1:-1);x=a;z=b;}int u=clampf((x*.5f+.5f)*64,0,63),v=clampf((z*.5f+.5f)*64,0,63);return farM[v*64+u];};
 buildFar(false);vector<V3> skyB(128*128);{
  #pragma omp parallel for schedule(dynamic,2)
  for(int y=0;y<128;y++)for(int x=0;x<128;x++){Rng r(y*128+x+77);V3 s(0);for(int k=0;k<8;k++){V3 d=nrm(farDir(clampf((x+.5f-1)/126.f,0,1),clampf((y+.5f-1)/126.f,0,1))+V3(r.n(),r.n(),r.n())*.008f);float t;int h=closest(V3(0,1.35f,.8f)+d*4.2f,d,.01f,t,r,60);s+=h<0?skyRad(d):gs[h].a*(V3(.45f)+SUNC*(.45f*std::fabs(dot(getR(gs[h]).z,SUN))));}skyB[y*128+x]=s/8.f;}}
 auto hero=[&](const G&g){return g.p.x*g.p.x+g.p.z*g.p.z<.72f*.72f&&g.p.y<1.95f&&g.p.y>.012f;};auto mul=[&](const G&g){return !hero(g)?1.f:g.mat==SKIN?4.f:g.mat==FIBER?1.f:g.trans>0?1.5f:3.f;};
 auto isDyn=[&](const G&g){return g.mat==SHAFT||g.mat==EMIT;};
 auto tmin=[&](const G&g){return g.mat==FIBER?.0045f:g.mat==GLOSS&&(g.fl&F_NOSHADOW)?.0035f:((g.fl&F_LOD)?2.0f:1.3f)*max(g.s.x,g.s.y);};
 #pragma omp parallel for schedule(dynamic,2048)
 for(size_t i=0;i<N;i++){auto&g=gs[i];if(isDyn(g))continue;Rng r(i+1);if(isFar(g)){Sf[i]=V3(.9f);continue;}if(fr>0&&len(g.p-fc)>fr){Sf[i]=shadow(g.p,SUN,tmin(g));continue;}V3 T(0);uint32_t s1=r.next(),s2=r.next();for(int k=0;k<ns;k++){float a=TAU*vdc(k,s1),b=std::sqrt((k+(s2>>8)/16777216.f)/ns)*.011f;V3 d=nrm(onb(SUN,std::cos(a)*b,std::sin(a)*b,1));T+=shadow(g.p,d,tmin(g));}Sf[i]=T/float(ns);}
 makeBVH(false);printf("近景の遮蔽 %d\n",M);
 printf("日向と影 %.1fs\n",now()-t0);t0=now();
 auto compose=[&](size_t i,V3 ef,V3 eb,bool fin){auto&g=gs[i];M3 R=getR(g);float c=dot(R.z,SUN);V3 sf=Sf[i]*SUNC;V3 a,b;
  if(g.mat==FIBER){float tl=dot(R.x,SUN);V3 e=ef+sf*std::sqrt(max(0.f,1-tl*tl))*.30f;a=g.a*e;b=fin?g.b:a;}
  else{float w=g.mat==SKIN?.18f:(hero(g)&&g.trans>.2f)?.14f:0.f;float cf=max((c+w)/(1+w),0.f),cb=max((-c+w)/(1+w),0.f);V3 F=ef+sf*(cf*.318f*3.0f),B=eb+sf*(cb*.318f*3.0f);a=g.a*(F*(1-g.trans*.55f)+B*g.trans);b=g.b*(B*(1-g.trans*.55f)+F*g.trans);}
  if(g.trans<=0&&g.mat!=FIBER)b=a;return std::make_pair(a,b);};
 vector<uint8_t> smp(N,1);{size_t c=0;for(size_t i=0;i<N;i++){auto&g=gs[i];Rng r(i*31+5);float p=g.mat==FIBER?.07f:g.mat==SKIN?.45f:.26f;p*=dens;if(hero(g)&&g.mat!=FIBER)p=min(p*1.3f,1.f);if(fr>0&&len(g.p-fc)>fr)p*=.06f;smp[i]=(isDyn(g)||g.mat==GLASS)?0:r.f()<p;c+=smp[i];}printf("照度の標本 %zu\n",c);}
 for(int it=0;it<nb;it++){
  #pragma omp parallel for schedule(static)
  for(size_t i=0;i<N;i++){if(isDyn(gs[i])){Lo[i]=LoB[i]=gs[i].mat==EMIT?gs[i].a:V3(0);continue;}V3 e=it?Ef[i]:V3(.30f),b=it?Eb[i]:V3(.30f);auto c=compose(i,e,b,false);Lo[i]=c.first;LoB[i]=c.second;}
  int R0=(it==nb-1)?nr:max(nr/2,8);
  auto gi=[&](size_t i,int it,int R0){auto&g=gs[i];Rng r(i*7+it+99);M3 R=getR(g);bool both=g.trans>0||g.mat==FIBER;int n=int((both?R0*2/3:R0)*(it==nb-1?mul(g):1.f));uint32_t s1=r.next(),s2=r.next();float tm=tmin(g);
   for(int side=0;side<(both?2:1);side++){V3 nrmv=side?-R.z:R.z;V3 S(0);float o=0;for(int k=0;k<n;k++){float a=TAU*vdc(k,s1),u=(k+(s2>>8)/16777216.f)/n;V3 d;if(g.mat==FIBER){float z=1-u;float q=std::sqrt(max(0.f,1-z*z));d=onb(nrmv,q*std::cos(a),q*std::sin(a),z);}else{float q=std::sqrt(u);d=onb(nrmv,q*std::cos(a),q*std::sin(a),std::sqrt(max(0.f,1-u)));}
     float tb;int h=closest(g.p,d,tm,tb,r);V3 L;if(h<0){L=farL(d)*.60f;o+=1;}else{M3 Q=getR(gs[h]);L=dot(Q.z,d)<0?Lo[h]:LoB[h];o+=sat(tb/1.2f);}S+=L;}
    S=S/float(n);if(side)Eb[i]=S;else Ef[i]=S;if(!side)occ[i]=o/n;else occ[i]=.5f*(occ[i]+o/n);}
   if(g.mat==FIBER)Ef[i]=Eb[i]=(Ef[i]+Eb[i])*.5f;else if(!both)Eb[i]=Ef[i];};
  #pragma omp parallel for schedule(dynamic,512)
  for(size_t i=0;i<N;i++)if(smp[i])gi(i,it,fr>0&&len(gs[i].p-fc)>fr?6:R0);
  printf("相互反射 %d 回目 %.1fs\n",it+1,now()-t0);t0=now();
  // 隣どうしで照度をならす（同じ部品・似た向き・似た大きさ）
  {vector<int> lv(N);std::unordered_map<uint64_t,std::pair<int,int>> cell;vector<std::pair<uint64_t,int>> ks(N);
   #pragma omp parallel for
   for(size_t i=0;i<N;i++){float r=(gs[i].mat==SKIN?6.5f:7.5f)*std::sqrt(gs[i].s.x*gs[i].s.y);if(gs[i].mat==FIBER)r=.021f;int l=(int)ceilf(std::log2(r));lv[i]=l;float h=std::ldexp(1.f,l);V3 p=gs[i].p;uint64_t k=(uint64_t(int(floorf(p.x/h))+(1<<18))&0x7ffff)<<38|(uint64_t(int(floorf(p.y/h))+(1<<18))&0x7ffff)<<19|(uint64_t(int(floorf(p.z/h))+(1<<18))&0x7ffff);ks[i]={k^(uint64_t(l+40)<<57),(int)i};}
   std::sort(ks.begin(),ks.end());cell.reserve(N/3);for(size_t i=0;i<N;){size_t j=i;while(j<N&&ks[j].first==ks[i].first)j++;cell[ks[i].first]={int(i),int(j)};i=j;}
   vector<V3> A(N),B(N),S(N);vector<float> O(N);vector<vector<int>> miss(omp_get_max_threads());
   #pragma omp parallel for schedule(dynamic,2048)
   for(size_t i=0;i<N;i++){auto&g=gs[i];A[i]=Ef[i];B[i]=Eb[i];S[i]=Sf[i];O[i]=occ[i];if(isDyn(g))continue;float h=std::ldexp(1.f,lv[i]);V3 n=getR(g).z;int cx=floorf(g.p.x/h),cy=floorf(g.p.y/h),cz=floorf(g.p.z/h);V3 a(0),b(0),s=Sf[i];float o=0,w=0,ws=1;if(smp[i]){a=Ef[i];b=Eb[i];o=occ[i];w=1;}V3 a2(0),b2(0);float o2=0,w2=0;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){uint64_t k=(uint64_t(cx+x+(1<<18))&0x7ffff)<<38|(uint64_t(cy+y+(1<<18))&0x7ffff)<<19|(uint64_t(cz+z+(1<<18))&0x7ffff);auto it=cell.find(k^(uint64_t(lv[i]+40)<<57));if(it==cell.end())continue;int c=it->second.second-it->second.first,st=max(1,c/14);
      for(int q=it->second.first;q<it->second.second;q+=st){int j=ks[q].second;if(j==(int)i||gs[j].part!=g.part||gs[j].mat!=g.mat)continue;float d2=dot(gs[j].p-g.p,gs[j].p-g.p)/(h*h);if(d2>1)continue;float nd=g.mat==FIBER?1:dot(n,getR(gs[j]).z);if(smp[j]){float v0=std::exp(-2.5f*d2)*(nd+1.05f)*.01f;a2+=Ef[j]*v0;b2+=Eb[j]*v0;o2+=occ[j]*v0;w2+=v0;}if(nd<.45f)continue;if(smp[j]){float v=std::exp(-3.0f*d2)*sq(sq(nd));a+=Ef[j]*v;b+=Eb[j]*v;o+=occ[j]*v;w+=v;}float v=0;(void)v;float v2=std::exp((g.mat==FIBER?-9.f:-26.f)*d2)*nd*nd;s+=Sf[j]*v2;ws+=v2;}}
    S[i]=s/ws;if(w<.02f){a+=a2;b+=b2;o+=o2;w+=w2;}if(w>1e-6f){A[i]=a/w;B[i]=b/w;O[i]=o/w;}else miss[omp_get_thread_num()].push_back(i);}
   // 近くに標本が無い孤立したガウスは直接測る
   vector<int> ms;for(auto&m:miss)ms.insert(ms.end(),m.begin(),m.end());
   #pragma omp parallel for schedule(dynamic,256)
   for(size_t q=0;q<ms.size();q++){int i=ms[q];gi(i,it,fr>0?4:max(nr/2,8));A[i]=Ef[i];B[i]=Eb[i];O[i]=occ[i];}
   Ef.swap(A);Eb.swap(B);occ.swap(O);if(it==0)Sf.swap(S);}
  printf("ならし %.1fs\n",now()-t0);t0=now();}
 // 主役への起こし：カメラ側に置いた淡い青の布の照り返し（写真のレフ板。鍵の暖色に対する寒色の充填）。影側の顔が沈むのを防ぐ
 {const V3 Lf=nrm(V3(.38f,.05f,1)),Cf=oklch(.90f,.055f,262)*.25f;
  #pragma omp parallel for
  for(size_t i=0;i<N;i++){auto&g=gs[i];if(!hero(g)||g.p.y<.9f)continue;float k=sstep(.9f,1.25f,g.p.y);V3 n=getR(g).z;if(g.mat==FIBER){Ef[i]+=Cf*(.35f*k);Eb[i]=Ef[i];continue;}Ef[i]+=Cf*(k*max(dot(n,Lf)+.25f,0.f)/1.25f);Eb[i]+=Cf*(k*max(-dot(n,Lf)+.25f,0.f)/1.25f);}}
 // 肌の中の散乱：赤ほど遠くまで届く＝チャンネルごとに違う幅のガウス核
 {vector<int> sk;for(size_t i=0;i<N;i++)if(gs[i].mat==SKIN)sk.push_back(i);if(sk.size()){vector<V3> F(N),O(sk.size());for(int i:sk){V3 n=getR(gs[i]).z;float c=max((dot(n,SUN)+.10f)/1.10f,0.f);F[i]=Ef[i]+Sf[i]*SUNC*(c*.95f);}float h=.010f;Hash3 H(h);for(size_t i=0;i<sk.size();i++)H.add(gs[sk[i]].p,i);
   #pragma omp parallel for schedule(dynamic,512)
   for(size_t q=0;q<sk.size();q++){int i=sk[q];V3 n=getR(gs[i]).z;V3 s(0),w(0);V3 sg(.0033f,.0016f,.0009f);H.near(gs[i].p,[&](int j0){int j=sk[j0];if((j0*7+q)%3&&j!=i)return;float d2=dot(gs[j].p-gs[i].p,gs[j].p-gs[i].p);if(d2>h*h)return;if(dot(n,getR(gs[j]).z)<.2f)return;float ar=gs[j].s.x*gs[j].s.y;V3 v(std::exp(-.5f*d2/sq(sg.x)),std::exp(-.5f*d2/sq(sg.y)),std::exp(-.5f*d2/sq(sg.z)));v=v*ar;s+=F[j]*v;w+=v;});V3 r(s.x/max(w.x,1e-20f),s.y/max(w.y,1e-20f),s.z/max(w.z,1e-20f));O[q]=mix(r,F[i],.18f);}
   for(size_t q=0;q<sk.size();q++){int i=sk[q];Lo[i]=LoB[i]=gs[i].a*O[q];}}}
 #pragma omp parallel for
 for(size_t i=0;i<N;i++){if(gs[i].mat==SKIN)continue;if(isDyn(gs[i])||gs[i].mat==GLASS){Lo[i]=gs[i].a;LoB[i]=gs[i].b;if(gs[i].mat==GLASS){}continue;}auto c=compose(i,Ef[i],Eb[i],true);Lo[i]=c.first;LoB[i]=c.second;}
 // 環境図：場面のガウスを中心から見た八面体写像。粗さ 5 段
 vector<V3> env(128*128*5);{
  auto dir=[](float u,float v){float x=u*2-1,z=v*2-1,y=1-std::fabs(x)-std::fabs(z);if(y<0){float a=(1-std::fabs(z))*(x>=0?1:-1),b=(1-std::fabs(x))*(z>=0?1:-1);x=a;z=b;}return nrm(V3(x,y,z));};
  auto UV=[&](int i){return clampf((i+.5f-1)/126.f,0,1);};vector<V3> base(128*128);
  #pragma omp parallel for schedule(dynamic,4)
  for(int y=0;y<128;y++)for(int x=0;x<128;x++){Rng r(y*128+x+5);V3 s(0);int n=stat?8:24;for(int k=0;k<n;k++){V3 d=nrm(dir(UV(x),UV(y))+V3(r.n(),r.n(),r.n())*.008f);float t;int h=closest(envP,d,.55f,t,r,60);V3 L;if(h<0)L=skyB[y*128+x];else{M3 Q=getR(gs[h]);L=dot(Q.z,d)<0?Lo[h]:LoB[h];}float m=max(L.x,max(L.y,L.z));if(m>14)L=L*(14/m);s+=L;}base[y*128+x]=s/float(n);}
  float rg[5]={0,.09f,.22f,.42f,.75f};for(int l=0;l<5;l++){
   #pragma omp parallel for schedule(dynamic,2)
   for(int y=0;y<128;y++)for(int x=0;x<128;x++){if(l==0){env[y*128+x]=base[y*128+x];continue;}V3 d=dir(UV(x),UV(y));V3 s(0);float w=0;int st=l<2?1:(l<3?2:3);for(int b=0;b<128;b+=st)for(int a=0;a<128;a+=st){V3 e=dir(UV(a),UV(b));float c=dot(d,e);if(c<0)continue;float v=std::exp((c-1)/(rg[l]*rg[l]));if(v<1e-4f)continue;s+=base[b*128+a]*v;w+=v;}env[l*16384+y*128+x]=s/w;}}}
 printf("環境図 %.1fs\n",now()-t0);t0=now();
 // 量子化：モートン順・256 個ごとの箱で位置 16bit
 Box B;for(auto&g:gs)B.add(g.p);vector<std::pair<uint64_t,int>> mo(N);auto sp=[](uint64_t v){v&=0x1fffff;v=(v|v<<32)&0x1f00000000ffffull;v=(v|v<<16)&0x1f0000ff0000ffull;v=(v|v<<8)&0x100f00f00f00f00full;v=(v|v<<4)&0x10c30c30c30c30c3ull;v=(v|v<<2)&0x1249249249249249ull;return v;};
 float ex=max(B.hi.x-B.lo.x,max(B.hi.y-B.lo.y,B.hi.z-B.lo.z));for(size_t i=0;i<N;i++){V3 q=(gs[i].p-B.lo)*(2097151.f/ex);mo[i]={sp((uint64_t)q.x)|sp((uint64_t)q.y)<<1|sp((uint64_t)q.z)<<2,(int)i};}std::sort(mo.begin(),mo.end());
 // 細い鉄の桟だけに印（揺れの組 7）を付ける。描画器はこの印のあるものだけ厚みに上限を置く
 auto thin=[&](const G&g){auto&f=fs[g.part];return f.find("iron")!=string::npos||f.find("arch")!=string::npos;};
 auto isPin=[&](const G&g){return g.mat==DROP||g.mat==GLASS||g.mat==SHAFT||g.mat==CORNEA||g.mat==EMIT||g.mat==WET||(g.mat!=SKIN&&fs[g.part].find("face")!=string::npos)||(g.mat!=FIBER&&g.mat!=MATTE&&fs[g.part].find("hair")!=string::npos);};
 auto write=[&](const string&out,vector<std::pair<uint64_t,int>> mo,float keep){
 if(keep<1){size_t k=0,l=0;for(auto&m:mo){bool pin=isPin(gs[m.second]);if(!pin){int c=l++&255,r=0;for(int b=0;b<8;b++)if(c>>b&1)r|=128>>b;if(r>=keep*256)continue;}mo[k++]=m;}mo.resize(k);}
 const size_t N=mo.size();
 uint32_t nc=(N+255)/256;vector<float> box(nc*6);enum{PX,PY,PZ,LXY,LZ,Q0,Q1,Q2,S0,S1,S2,TU,A0,A1,A2,MT,SP,RO,SW,NS};vector<vector<uint8_t>> ch(NS,vector<uint8_t>(N));vector<uint8_t> cb;size_t mir=0;
 // 色 23bit：最大成分の対数 9bit＋どの成分か 2bit＋残り2成分の比（平方根）6bit×2。端数は乱数で散らして縞を防ぐ
 auto col23=[&](V3 c,Rng&r){float m=max(c.x,max(c.y,c.z));if(!(m>2e-4f))return 0u;int k=c.x>=c.y&&c.x>=c.z?0:c.y>=c.z?1:2;float u=c[(k+1)%3]/m,v=c[(k+2)%3]/m;auto q=[&](float x,int n){return (uint32_t)clampf(std::floor(x*n+r.f()),0,n);};uint32_t e=q((std::log2(m)+12.3f)/17.f,511);return e|uint32_t(k)<<9|q(std::sqrt(max(u,0.f)),63)<<11|q(std::sqrt(max(v,0.f)),63)<<17;};
 for(uint32_t c=0;c<nc;c++){Box b;size_t e=min<size_t>(N,(c+1)*256ull);for(size_t i=c*256ull;i<e;i++)b.add(gs[mo[i].second].p);for(int a=0;a<3;a++){box[c*6+a]=b.lo[a];box[c*6+3+a]=max(b.hi[a]-b.lo[a],1e-9f);}
  for(size_t i=c*256ull;i<e;i++){int id=mo[i].second;auto&g=gs[id];Rng r(id*13+7);uint32_t v[3];for(int a=0;a<3;a++)v[a]=uint32_t(clampf((g.p[a]-box[c*6+a])/box[c*6+3+a],0,1)*4095+.5f);ch[PX][i]=v[0]>>4;ch[PY][i]=v[1]>>4;ch[PZ][i]=v[2]>>4;ch[LXY][i]=(v[0]&15)|(v[1]&15)<<4;
   int m=0;for(int a=1;a<4;a++)if(std::fabs(g.q[a])>std::fabs(g.q[m]))m=a;float sg=g.q[m]<0?-1:1;uint32_t Q=m;int k=0;for(int a=0;a<4;a++)if(a!=m){int w=int((g.q[a]*sg/0.70710678f*.5f+.5f)*127+.5f);Q|=uint32_t(std::clamp(w,0,127))<<(2+7*k++);}bool mr=(g.fl&F_MIRROR)&&g.p.y>0;mir+=mr;if(mr)Q|=1u<<23;for(int a=0;a<3;a++)ch[Q0+a][i]=Q>>(8*a);
   V3 S=g.s;if(keep<1&&!isPin(g)){if(g.mat==FIBER){S.y/=keep;S.z/=keep;}else{S.x/=std::sqrt(keep);S.y/=std::sqrt(keep);}}
   for(int a=0;a<3;a++)ch[S0+a][i]=int(clampf((std::log(max(S[a],1e-6f))+11.5f)*255/13.f+.5f,0,255));ch[TU][i]=int(clampf((std::log(max(g.tau,1e-4f))+6)*255/9.2f+.5f,0,255));
   uint32_t A=col23(Lo[id],r);V3 d=LoB[id]-Lo[id];bool two=g.mat!=FIBER&&max(std::fabs(d.x),max(std::fabs(d.y),std::fabs(d.z)))>.04f*max(Lo[id].x,max(Lo[id].y,Lo[id].z));if(two){A|=1u<<23;uint32_t B=col23(LoB[id],r);for(int a=0;a<3;a++)cb.push_back(B>>(8*a));}for(int a=0;a<3;a++)ch[A0+a][i]=A>>(8*a);
   float sv=dot(Sf[id],V3(.333f));float so=g.mat==WET||g.mat==DROP||g.mat==CORNEA?1:sstep(0.f,.55f,occ[id]);int mt=g.mat==SKIN?GLOSS:g.mat==EMIT?MATTE:g.mat;
   bool pin=isPin(g);
   ch[MT][i]=(mt&7)|(pin?0:8)|int(sat(sv)*15+.5f)<<4;ch[SP][i]=int(sat(g.spec*so)*63+.5f)*4;ch[RO][i]=int(sat(g.rough)*31+.5f)*8;ch[SW][i]=thin(g)&&g.sway==0?7<<5:g.sway;ch[LZ][i]=v[2]&15;}}
 {vector<uint8_t> z((N+1)/2);for(size_t i=0;i<N;i++)z[i/2]|=ch[LZ][i]<<(4*(i&1));ch[LZ]=z;}
 FILE*f=fopen(out.c_str(),"wb");uint32_t hd[16]={0x32505347u,(uint32_t)N,nc,(uint32_t)(cb.size()/3)};float*hf=(float*)hd;for(int a=0;a<3;a++){hf[4+a]=SUN[a];hf[7+a]=SUNC[a];}fwrite(hd,64,1,f);vector<uint32_t> ev(env.size());for(size_t i=0;i<env.size();i++)ev[i]=e5(env[i]);fwrite(ev.data(),4,ev.size(),f);fwrite(box.data(),4,box.size(),f);
 for(auto&c:ch)fwrite(c.data(),1,c.size(),f);fwrite(cb.data(),1,cb.size(),f);long fsz=ftell(f);fclose(f);
 printf("書き出し %s  %zu 個（鏡像候補 %zu・両面色 %zu）  %.1f MB  %.1fs\n",out.c_str(),N,mir,cb.size()/3,fsz/1e6,now()-t0);};
 write(out,mo,1);if(liteOut.size())write(liteOut,mo,liteF);
}
