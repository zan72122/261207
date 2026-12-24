// export.cpp — 元の C++ 作品の形状・材質・光を読み出して GLB に書き出す。
// 元ソースは変更せず #include して再利用する(照明は main.cpp、パストレーサーは render.cpp)。
#include "render.cpp"
#define main original_main
#include "main.cpp"
#undef main
#include "dressdata.h"
#include <meshoptimizer.h>
#include <chrono>
#include <map>
#include <unordered_map>

static thread_local bool tForceThin=false; // 薄布そのものの色を焼くとき、最初の面を不透明扱いにする
static double now(){return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();}

// ---------------------------------------------------------------- 分類
enum Cls { OPAQUE_=0, ICE=1, CLEAR=2, CORNEA=3, WATER=4, TULLE=5, LACE=6, CRACK=7, HAIRC=8, SKY=9 };
static Cls classify(const Material&m){const std::string&n=m.name;
  if(m.kind==MK::HAIR)return HAIRC; if(n=="tulle")return TULLE; if(n=="lace")return LACE; if(n=="crack")return CRACK;
  if(m.kind==MK::DIELECTRIC){ if(n=="cornea")return CORNEA; if(n=="water")return WATER; if(n=="crystal"||n=="gem"||n=="bubble")return CLEAR; if(n=="iceBlock"||n=="uniEye")return OPAQUE_; return ICE; }
  return OPAQUE_;}

// ---------------------------------------------------------------- 1 頂点
struct V { vec3 p,n; vec3 alb{1}; float a=1; vec3 L{0}; vec2 uv; };
struct OutMesh { std::string name; int mat=0; Cls cls=OPAQUE_; std::vector<V> v; std::vector<uint32_t> idx; bool normals=true, uv=false, doubleSided=true;
  // instancing
  std::vector<Xf> inst; std::vector<std::array<vec3,4>> il; };

// ---------------------------------------------------------------- 焼き込み
struct Baker { Renderer&R; Scene&S;
  vec3 radiance(vec3 p,vec3 n,float off,int spp,uint32_t id,bool thin,float jit=.9f){
    vec3 s(0);int got=0;tForceThin=thin;if(!std::isfinite(p.x+p.y+p.z+n.x+n.y+n.z)||length2(n)<.5f){static int w=0;if(w++<20)printf("bad bake point %g %g %g / %g %g %g\n",p.x,p.y,p.z,n.x,n.y,n.z);return vec3(0);}
    for(int k=0;k<spp;k++){Sampler sm(id,id>>16,k,3);Renderer::Aov av;vec3 d=-n;
      // わずかに傾けた視線(法線方向の鏡面ハイライトだけが焼き付くのを避ける)
      vec2 u=sm.d2();Frame f(n);vec3 o=normalize(n+(f.t*(u.x-.5f)+f.b*(u.y-.5f))*jit);d=-o;
      vec3 c=R.trace({p+o*off,d,0},sm,av);if(std::isfinite(c.x+c.y+c.z)){s+=vec3(std::min(c.x,60.f),std::min(c.y,60.f),std::min(c.z,60.f));got++;}}
    tForceThin=false;return got?s/float(got):vec3(0);}
  // 三角形頂点の材質を評価
  Surf surfAt(Geo*g,unsigned geomID,unsigned instID,uint32_t prim,float u,float v,vec3 n,Hit*out=nullptr){
    RTCRayHit q{};q.hit.geomID=geomID;q.hit.primID=prim;q.hit.u=u;q.hit.v=v;q.hit.instID[0]=instID;q.hit.Ng_x=n.x;q.hit.Ng_y=n.y;q.hit.Ng_z=n.z;q.ray.tfar=0;
    Ray r{vec3(0),-n,0};Hit h;R.fill(r,q,h);h.t=.0005f;h.pix=.004f;h.wo=n;
    if(g->type==0){auto&m=g->mesh;auto&f=m.F[prim];float w=1-u-v;vec3 wp=m.P[f[0]]*w+m.P[f[1]]*u+m.P[f[2]]*v;h.p=instID!=RTC_INVALID_GEOMETRY_ID?S.insts[h.inst].x.pt(wp):wp;}
    Surf s;s.n=h.ns;s.T=h.T;auto&mt=S.mats[g->mat];if(mt.eval)mt.eval(h,s);if(out)*out=h;return s;}
};
static void albedoOf(const Material&m,Cls c,const Surf&s,V&v){
  vec3 col=s.base;float a=1;
  if(m.kind==MK::HAIR)col=s.base;
  if(c==ICE){col=vec3(.82f)*.2f+s.base*.8f; a=sat(s.frost*1.25f+(m.name=="iceUnicorn"?.12f:(m.name=="iceFrost"?.25f:(m.name=="iceSwan"?.15f:0.f))));}
  if(c==TULLE||c==CRACK)a=sat(s.alpha);
  if(m.name=="iceBlock")col=s.base;
  if(maxc(s.emit)>0)col=vmin(vec3(1),s.base);
  v.alb=vmin(vmax(col,vec3(0)),vec3(1));v.a=a;}

// ---------------------------------------------------------------- 解像度(頂点クラスタの一辺, m)
static float cellOf(const std::string&mn,vec3 p){
  if(mn=="snowFloor")return (std::fabs(p.x)<1.8f&&p.z>-.6f&&p.z<2.6f)?.014f:((std::fabs(p.x)<3.6f&&p.z>-6.f&&p.z<4.f)?.035f:.07f);
  if(mn=="snowWall")return p.z>4.f?.07f:.034f; if(mn=="snowPile")return .015f;
  if(mn=="ice"||mn=="iceFrost")return .013f; if(mn=="iceBlock")return .03f; if(mn=="iceUnicorn")return .0065f; if(mn=="iceSwan")return .0075f;
  if(mn=="skin")return p.y>1.40f?.0011f:.0032f; if(mn=="satin")return .0065f; if(mn=="tulle")return .009f; if(mn=="bodiceSatin")return .0028f;
  if(mn=="water")return .012f; return 0;}

// 代表頂点方式の頂点クラスタリング(元の頂点だけを使うので材質評価が正確に行える)
struct Reduced { std::vector<uint32_t> rep; std::vector<std::array<uint32_t,3>> F; std::vector<uint32_t> repFace; std::vector<uint8_t> repCorner; };
static Reduced reduce(const Mesh&m,const std::vector<vec3>&wp,const std::vector<vec3>&wn,const std::string&mn){
  Reduced r;std::vector<uint32_t> map(m.P.size(),~0u);std::unordered_map<uint64_t,uint32_t> grid;grid.reserve(m.P.size()/4+16);
  std::vector<char> used(m.P.size(),0);for(auto&f:m.F)for(auto i:f)used[i]=1;
  for(size_t i=0;i<m.P.size();i++){if(!used[i])continue;float c=cellOf(mn,wp[i]);
    if(c<=0){map[i]=r.rep.size();r.rep.push_back(i);continue;}
    vec3 n=wn[i];int ax=std::fabs(n.x)>std::fabs(n.y)?(std::fabs(n.x)>std::fabs(n.z)?0:2):(std::fabs(n.y)>std::fabs(n.z)?1:2);int oct=ax*2+(n[ax]<0);
    auto q=[&](float x){return (uint64_t)((int)std::floor(x/c)+16384)&0x7fff;};
    uint64_t key=q(wp[i].x)|(q(wp[i].y)<<15)|(q(wp[i].z)<<30)|((uint64_t)oct<<45)|((uint64_t)((int)(c*10000)&0x3ff)<<48);
    auto it=grid.find(key);if(it==grid.end()){grid[key]=r.rep.size();map[i]=r.rep.size();r.rep.push_back(i);}else map[i]=it->second;}
  std::vector<uint32_t> tri;for(auto&f:m.F){uint32_t a=map[f[0]],b=map[f[1]],c=map[f[2]];if(a==b||b==c||a==c)continue;r.F.push_back({a,b,c});}
  r.repFace.assign(r.rep.size(),~0u);r.repCorner.assign(r.rep.size(),0);
  std::vector<uint32_t> inv(m.P.size(),~0u);for(size_t i=0;i<r.rep.size();i++)inv[r.rep[i]]=i;
  for(size_t f=0;f<m.F.size();f++)for(int k=0;k<3;k++){uint32_t j=inv[m.F[f][k]];if(j!=~0u&&r.repFace[j]==~0u){r.repFace[j]=f;r.repCorner[j]=k;}}
  return r;}

// 法線が似た隣接頂点で放射輝度を平均(焼き込みノイズ除去)
static void smoothL(OutMesh&o,int it,float w){std::vector<std::vector<uint32_t>> nb(o.v.size());
  for(size_t i=0;i+2<o.idx.size();i+=3)for(int k=0;k<3;k++){uint32_t a=o.idx[i+k],b=o.idx[i+(k+1)%3];nb[a].push_back(b);nb[b].push_back(a);}
  for(int t=0;t<it;t++){std::vector<vec3> L(o.v.size());pfor(o.v.size(),[&](size_t i){vec3 s=o.v[i].L;float ws=1;for(auto j:nb[i]){float d=dot(o.v[i].n,o.v[j].n);if(d<.8f)continue;
        // 地色が大きく違う境目はまたがない
        float cd=length(o.v[i].alb-o.v[j].alb);float q=w*.5f*std::exp(-cd*12);s+=o.v[j].L*q;ws+=q;}L[i]=s/ws;},256);
    for(size_t i=0;i<o.v.size();i++)o.v[i].L=L[i];}}

// ---------------------------------------------------------------- 曲線 → 細い円柱
static vec4 bsp(const vec4*P,float t){float t1=1-t,b0=t1*t1*t1/6,b1=(3*t*t*t-6*t*t+4)/6,b2=(-3*t*t*t+3*t*t+3*t+1)/6,b3=t*t*t/6;
  return vec4(P[0].x*b0+P[1].x*b1+P[2].x*b2+P[3].x*b3,P[0].y*b0+P[1].y*b1+P[2].y*b2+P[3].y*b3,P[0].z*b0+P[1].z*b1+P[2].z*b2+P[3].z*b3,P[0].w*b0+P[1].w*b1+P[2].w*b2+P[3].w*b3);}
static void dp(const std::vector<vec4>&p,int a,int b,float tol,std::vector<char>&keep){float best=0;int bi=-1;vec3 A=p[a].xyz(),d=p[b].xyz()-A;float l2=dot(d,d);
  for(int i=a+1;i<b;i++){vec3 q=p[i].xyz()-A;float t=l2>0?sat(dot(q,d)/l2):0;float e=length(q-d*t);if(e>best){best=e;bi=i;}}
  if(best>tol){keep[bi]=1;dp(p,a,bi,tol,keep);dp(p,bi,b,tol,keep);}}
struct StrandPt { vec3 p; float r; uint32_t seg; float u; };
static std::vector<std::vector<StrandPt>> strandsOf(const Curves&c,float tol){
  std::vector<std::pair<size_t,size_t>> rng;size_t i=0;while(i<c.I.size()){size_t j=i+1;while(j<c.I.size()&&c.I[j]==c.I[j-1]+1)j++;rng.push_back({i,j});i=j;}
  std::vector<std::vector<StrandPt>> out(rng.size());
  pfor(rng.size(),[&](size_t s){auto [a,b]=rng[s];std::vector<vec4> P;std::vector<std::pair<uint32_t,float>> at;
    for(size_t k=a;k<b;k++){P.push_back(bsp(&c.P[c.I[k]],0));at.push_back({(uint32_t)k,0.f});}
    P.push_back(bsp(&c.P[c.I[b-1]],1));at.push_back({(uint32_t)(b-1),1.f});
    std::vector<char> keep(P.size(),0);keep[0]=keep.back()=1;dp(P,0,(int)P.size()-1,tol,keep);
    for(size_t k=0;k<P.size();k++)if(keep[k])out[s].push_back({P[k].xyz(),std::max(P[k].w,1e-6f),at[k].first,at[k].second});},16);
  return out;}

// ---------------------------------------------------------------- icosphere
// 焼き込み結果の保存(書き出し方法だけを直すときに、焼き直さないで済むように)
template<class T> static void wr(FILE*f,const std::vector<T>&v){uint64_t n=v.size();fwrite(&n,8,1,f);if(n)fwrite(v.data(),sizeof(T),n,f);}
template<class T> static void rd(FILE*f,std::vector<T>&v){uint64_t n=0;if(fread(&n,8,1,f)!=1)exit(2);v.resize(n);if(n&&fread((void*)v.data(),sizeof(T),n,f)!=n)exit(2);}
static void saveBake(const std::string&fn,const std::vector<OutMesh>&ms){FILE*f=fopen(fn.c_str(),"wb");uint64_t n=ms.size();fwrite(&n,8,1,f);for(auto&o:ms){std::vector<char> nm(o.name.begin(),o.name.end());wr(f,nm);int h[5]={o.mat,o.cls,o.normals,o.uv,o.doubleSided};fwrite(h,4,5,f);wr(f,o.v);wr(f,o.idx);wr(f,o.inst);wr(f,o.il);}fclose(f);}
static std::vector<OutMesh> loadBake(const std::string&fn){FILE*f=fopen(fn.c_str(),"rb");if(!f){printf("no bake file\n");exit(2);}uint64_t n=0;if(fread(&n,8,1,f)!=1)exit(2);std::vector<OutMesh> ms(n);for(auto&o:ms){std::vector<char> nm;rd(f,nm);o.name.assign(nm.begin(),nm.end());int h[5];if(fread(h,4,5,f)!=5)exit(2);o.mat=h[0];o.cls=(Cls)h[1];o.normals=h[2];o.uv=h[3];o.doubleSided=h[4];rd(f,o.v);rd(f,o.idx);rd(f,o.inst);rd(f,o.il);}fclose(f);return ms;}

// 焼き済みの円柱ストランドを、許容誤差 tol で点を減らして作り直す(本数は変えない)
static void resimplify(OutMesh&o,float tol){std::vector<V> nv;std::vector<uint32_t> ni;size_t i=0,ii=0;
  while(i<o.v.size()){ // 1 本 = 連続するリング。添字の範囲から長さを求める
    size_t b=i,rings=2;size_t t=ii;uint32_t mx=0;while(t<o.idx.size()){uint32_t lo=std::min({o.idx[t],o.idx[t+1],o.idx[t+2]});if(t>ii&&lo>mx)break;mx=std::max({mx,o.idx[t],o.idx[t+1],o.idx[t+2]});t+=3;}
    rings=(mx+1-b)/3;ii=t;i=mx+1;
    std::vector<vec4> P(rings);for(size_t k=0;k<rings;k++){vec3 c=(o.v[b+k*3].p+o.v[b+k*3+1].p+o.v[b+k*3+2].p)/3.f;P[k]=vec4(c,length(o.v[b+k*3].p-c));}
    std::vector<char> keep(rings,0);keep[0]=keep.back()=1;dp(P,0,(int)rings-1,tol,keep);
    uint32_t b0=nv.size(),m=0;for(size_t k=0;k<rings;k++)if(keep[k]){for(int c=0;c<3;c++)nv.push_back(o.v[b+k*3+c]);m++;}
    for(uint32_t k=0;k+1<m;k++)for(int c=0;c<3;c++){uint32_t a=b0+k*3+c,q=b0+k*3+(c+1)%3,d=a+3,e=q+3;for(uint32_t x:{a,q,e,a,e,d})ni.push_back(x);}}
  o.v.swap(nv);o.idx.swap(ni);}

static Mesh icosphere(int lv){Mesh m;const float t=1.618034f;for(auto v:{vec3(-1,t,0),vec3(1,t,0),vec3(-1,-t,0),vec3(1,-t,0),vec3(0,-1,t),vec3(0,1,t),vec3(0,-1,-t),vec3(0,1,-t),vec3(t,0,-1),vec3(t,0,1),vec3(-t,0,-1),vec3(-t,0,1)})m.P.push_back(normalize(v));
  int F[20][3]={{0,11,5},{0,5,1},{0,1,7},{0,7,10},{0,10,11},{1,5,9},{5,11,4},{11,10,2},{10,7,6},{7,1,8},{3,9,4},{3,4,2},{3,2,6},{3,6,8},{3,8,9},{4,9,5},{2,4,11},{6,2,10},{8,6,7},{9,8,1}};
  for(auto&f:F)m.F.push_back({(uint32_t)f[0],(uint32_t)f[1],(uint32_t)f[2]});
  for(int l=0;l<lv;l++){std::map<std::pair<uint32_t,uint32_t>,uint32_t> em;auto E=[&](uint32_t a,uint32_t b){auto k=std::minmax(a,b);auto it=em.find(k);if(it!=em.end())return it->second;m.P.push_back(normalize(m.P[a]+m.P[b]));return em[k]=m.P.size()-1;};
    std::vector<std::array<uint32_t,3>> G;for(auto&f:m.F){uint32_t a=E(f[0],f[1]),b=E(f[1],f[2]),c=E(f[2],f[0]);G.push_back({f[0],a,c});G.push_back({f[1],b,a});G.push_back({f[2],c,b});G.push_back({a,b,c});}m.F=G;}
  m.N=m.P;return m;}

#include "glb.h"
#include "lite.h"

int main(int argc,char**argv){
  std::string outGlb="scene.glb",cache="cache",bakeFile,fromBake;bool rebake=false;float sppK=1,hairTol=0;bool lite=false;gData="data";
  for(int i=1;i<argc;i++){std::string a=argv[i];if(a=="--out")outGlb=argv[++i];else if(a=="--cache")cache=argv[++i];else if(a=="--data")gData=argv[++i];else if(a=="--spp-scale")sppK=atof(argv[++i]);else if(a=="--save-bake")bakeFile=argv[++i];else if(a=="--from-bake")fromBake=argv[++i];else if(a=="--rebake-small")rebake=true;else if(a=="--hair-tol")hairTol=atof(argv[++i]);else if(a=="--lite")lite=true;}
  gCache=cache;mkdir(gCache.c_str(),0755);gDetail=1;double T0=now();
  auto SPP=[&](int n){return std::max(2,int(n*sppK+.5f));};
  World w;buildMaterials(w);buildHall(w);buildChandelier(w);buildUnicorn(w,false);buildSwan(w);buildPrincess(w,0);buildWaterFlowers(w);lights(w);Scene&S=w.s;
  for(auto&m:S.mats){if(!m.thin)continue;auto e=m.eval;m.eval=[e](const Hit&h,Surf&s){e(h,s);if(tForceThin&&h.t<.0016f)s.alpha=1;};}
  // 元の葉の先端などは pow(負の微小値) で NaN 頂点になる(レイトレーサーでは無視されるだけ)。同じ面の有効な頂点へ寄せる
  {size_t fixed=0;auto fix=[&](Geo*g){if(g->type!=0)return;Mesh&m=g->mesh;auto ok=[](vec3 p){return std::isfinite(p.x+p.y+p.z);};bool bad=false;for(auto&p:m.P)if(!ok(p))bad=true;if(!bad)return;
      for(int it=0;it<4;it++)for(auto&f:m.F)for(int k=0;k<3;k++)if(!ok(m.P[f[k]])){for(int j=1;j<3;j++)if(ok(m.P[f[(k+j)%3]])){m.P[f[k]]=m.P[f[(k+j)%3]];fixed++;break;}}
      for(auto&p:m.P)if(!ok(p))p=vec3(0);m.normals();};
    for(auto&g:S.geos)fix(g.get());for(auto&o:S.objs)for(auto&g:o.g)fix(g.get());printf("fixed NaN vertices: %zu\n",fixed);}
  size_t nStatic=S.geos.size();
  std::vector<OutMesh> out;
  auto finishAll=[&]{if(hairTol>0)for(auto&o:out)if(o.name.rfind("strand_hair",0)==0){size_t a=o.v.size();resimplify(o,hairTol);printf("%s %zu -> %zu\n",o.name.c_str(),a,o.v.size());}};
  Renderer R(S);R.clampV=12;R.maxDepth=24;R.pixAng=8; // t≈0.5mm の一次ヒットで pix≈4mm
  if(fromBake.empty()||rebake)R.buildPhotons(12000000,.01f);printf("built %.0fs\n",now()-T0);
  Baker B{R,S};
  std::vector<unsigned> geomIdOf(S.geos.size(),~0u);for(size_t id=0;id<R.topGeo.size();id++)if(R.topGeo[id])for(size_t k=0;k<nStatic;k++)if(S.geos[k].get()==R.topGeo[id])geomIdOf[k]=id;
  std::vector<unsigned> instTopId(S.insts.size(),~0u);for(size_t id=0;id<R.instOf.size();id++)if(R.instOf[id]>=0)instTopId[R.instOf[id]]=id;

  std::map<std::string,int> nameCount;
  auto newName=[&](const std::string&n){return n+"_"+std::to_string(nameCount[n]++);};
  uint32_t idBase=1;

  // ---- 三角形メッシュ(静的 + 大きなインスタンスを展開) ----
  auto doMesh=[&](Geo*g,unsigned geomID,int inst){
    Mesh&m=g->mesh;if(m.F.empty())return;const Material&mt=S.mats[g->mat];Cls c=classify(mt);Xf X=inst>=0?S.insts[inst].x:Xf();bool flipX=dot(X.c0,cross(X.c1,X.c2))<0;
    std::vector<vec3> wp(m.P.size()),wn(m.P.size());for(size_t i=0;i<m.P.size();i++){wp[i]=X.pt(m.P[i]);wn[i]=normalize(inst>=0?X.nrm(m.N[i]):m.N[i]);}
    vec3 lo(INF),hi(-INF);for(auto&p:wp){lo=vmin(lo,p);hi=vmax(hi,p);}
    // 向き:大きな殻(壁・床)は室内側へ
    bool shell=inst<0&&(mt.name=="snowWall"||mt.name=="snowFloor")&&maxc(hi-lo)>2.5f;
    Reduced r=reduce(m,wp,wn,mt.name);if(r.F.empty())return;
    OutMesh o;o.name=newName(mt.name);o.mat=g->mat;o.cls=c;o.uv=(c==LACE);
    o.v.resize(r.rep.size());for(size_t i=0;i<r.rep.size();i++){o.v[i].p=wp[r.rep[i]];o.v[i].n=wn[r.rep[i]];if(o.uv&&m.UV.size())o.v[i].uv=m.UV[r.rep[i]];}
    for(auto&f:r.F){auto g3=f;if(flipX)std::swap(g3[1],g3[2]);for(int k=0;k<3;k++)o.idx.push_back(g3[k]);}
    if(shell){vec3 cen=(lo+hi)*.5f;double sgn=0;for(auto&v:o.v){vec3 to=vec3(0,1.6f,v.p.z*.8f)-v.p;sgn+=dot(v.n,to)>0?1:-1;}(void)cen;
      if(sgn<0){for(auto&v:o.v)v.n=-v.n;for(size_t i=0;i<o.idx.size();i+=3)std::swap(o.idx[i+1],o.idx[i+2]);}
      // 頂点の法線と巻き順を揃える(外から覗けるよう片面描画にする)
      int agree=0,tot=0;for(size_t i=0;i<o.idx.size();i+=3*37){vec3 a=o.v[o.idx[i]].p,b=o.v[o.idx[i+1]].p,cc=o.v[o.idx[i+2]].p;agree+=dot(cross(b-a,cc-a),o.v[o.idx[i]].n)>0;tot++;}
      if(agree*2<tot)for(size_t i=0;i<o.idx.size();i+=3)std::swap(o.idx[i+1],o.idx[i+2]);
      o.doubleSided=false;}
    // 右壁のニッチ(インスタンス)は室内(-x)を向くように
    if(inst>=0&&mt.name=="snowWall"){double sx=0;for(auto&v:o.v)sx+=v.n.x;if(sx>0){for(auto&v:o.v)v.n=-v.n;for(size_t i=0;i<o.idx.size();i+=3)std::swap(o.idx[i+1],o.idx[i+2]);}}
    // 薄い布は外側(軸から離れる向き)から焼く
    std::vector<vec3> bn(o.v.size());for(size_t i=0;i<o.v.size();i++)bn[i]=o.v[i].n;
    if(mt.name=="satin"||mt.name=="tulle"){vec3 ax=gDress.axis;double sgn=0;for(auto&v:o.v){vec3 d=v.p-ax;d.y=0;sgn+=dot(v.n,d)>0?1:-1;}if(sgn<0)for(auto&x:bn)x=-x;}
    if(c==CRACK){for(auto&x:bn)if(x.z<0)x=-x;}
    int spp=SPP(c==ICE?56:(mt.name=="skin"?96:(mt.name=="snowFloor"||mt.name=="snowWall"?64:40)));
    float off=(mt.name=="skin"||mt.name=="bodiceSatin")?.0003f:.0006f;
    uint32_t base=idBase;idBase+=o.v.size();
    pfor(o.v.size(),[&](size_t i){
      uint32_t f=r.repFace[i];int k=r.repCorner[i];float u=k==1?1.f:0.f,v=k==2?1.f:0.f;
      Surf s=B.surfAt(g,geomID,inst>=0?instTopId[inst]:RTC_INVALID_GEOMETRY_ID,f,u,v,o.v[i].n);
      albedoOf(mt,c,s,o.v[i]);
      o.v[i].L=B.radiance(o.v[i].p,bn[i],off,spp,base+i,mt.thin);
    },32);
    if(mt.name!="candle")smoothL(o,c==ICE?3:(mt.name=="snowWall"?6:(mt.name=="snowFloor"?4:2)),.8f);
    printf("%-16s %8zu v %8zu t  (src %zu t) %.0fs\n",o.name.c_str(),o.v.size(),o.idx.size()/3,m.F.size(),now()-T0);fflush(stdout);
    out.push_back(std::move(o));};

  // ---- 曲線 → 円柱 ----
  auto doCurves=[&](Geo*g,unsigned geomID){
    const Material&mt=S.mats[g->mat];bool hair=mt.name=="hair";
    float tol=mt.name=="hair"?((g->cur.I.size()/std::max<size_t>(1,(g->cur.P.size()-g->cur.I.size())/3)>120)?.0009f:.0015f):(mt.name=="grass"?.0006f:.00007f);
    auto st=strandsOf(g->cur,tol);size_t np=0;for(auto&s:st)np+=s.size();
    // 放射輝度を各点で焼く(少サンプル + 近傍平均)
    std::vector<size_t> off(st.size()+1,0);for(size_t i=0;i<st.size();i++)off[i+1]=off[i]+st[i].size();
    std::vector<vec3> L(np),A(np);vec3 head=gDress.axis+vec3(0,.55f,0);{Human&H=princess().H;head=H.world.pt(H.jpos("head"))+vec3(0,.06f,0);}
    uint32_t base=idBase;idBase+=np;int spp=SPP(hair?10:14);
    pfor(st.size(),[&](size_t s){for(size_t k=0;k<st[s].size();k++){auto&q=st[s][k];vec3 T=normalize(st[s][std::min(k+1,st[s].size()-1)].p-st[s][k?k-1:0].p);
          vec3 d;if(hair){d=q.p-vec3(head.x,std::min(head.y,std::max(q.p.y,head.y-.25f)),head.z);d=normalize(normalize(d)+vec3(-.35f,.1f,.9f));}else d=normalize(vec3(-.2f,.35f,.9f)); // 頭の外向きと撮影側の中間から見た色
          d=d-T*dot(d,T);d=normalize(d);size_t j=off[s]+k;
          Hit h;Surf su=B.surfAt(g,geomID,RTC_INVALID_GEOMETRY_ID,q.seg,std::min(q.u,.999f),0,d,&h);A[j]=su.base;
          L[j]=B.radiance(q.p,d,q.r*1.15f+2e-6f,spp,base+j,false,0);}},8); // 細い毛を外さないよう正面から撃つ
    { // 近傍セル平均でノイズを抑える(毛束の濃淡は残す)
      float cs=hair?.006f:.012f;std::unordered_map<uint64_t,std::pair<vec3,vec3>> cell;auto key=[&](vec3 p){auto q=[&](float x){return (uint64_t)((int)std::floor(x/cs)+4096)&0x1fff;};return q(p.x)|(q(p.y)<<13)|(q(p.z)<<26);};
      size_t j=0;for(auto&s:st)for(auto&q:s){auto&c=cell[key(q.p)];c.first+=L[j];c.second+=A[j];j++;}
      j=0;for(auto&s:st)for(auto&q:s){auto&c=cell[key(q.p)];vec3 ratio=vec3(c.first.x/std::max(1e-5f,c.second.x),c.first.y/std::max(1e-5f,c.second.y),c.first.z/std::max(1e-5f,c.second.z));L[j]=mix(L[j],A[j]*ratio,hair?.85f:.6f);if(hair)L[j]*=1.12f;j++;}
      j=0;for(auto&s:st){std::vector<vec3> t(L.begin()+j,L.begin()+j+s.size());for(size_t k=1;k+1<s.size();k++)L[j+k]=(t[k-1]+t[k]*2+t[k+1])*.25f;j+=s.size();}}
    // 1 メッシュ最大 ~60 万頂点に分割。本数は元のまま。順序はシャッフル(表示の間引き用)
    std::vector<uint32_t> order(st.size());for(size_t i=0;i<order.size();i++)order[i]=i;Rng rr(5);for(size_t i=order.size();i>1;i--)std::swap(order[i-1],order[rr.i(i)]);
    OutMesh o;auto flush=[&](){if(o.v.empty())return;printf("%-16s %8zu v %8zu t %.0fs\n",o.name.c_str(),o.v.size(),o.idx.size()/3,now()-T0);fflush(stdout);out.push_back(std::move(o));o=OutMesh();};
    for(auto s:order){auto&q=st[s];if(q.size()<2)continue;
      if(o.v.empty()){o.name=newName("strand_"+mt.name);o.mat=g->mat;o.cls=HAIRC;o.normals=false;}
      uint32_t b0=o.v.size();vec3 X(0);
      for(size_t k=0;k<q.size();k++){vec3 T=normalize(q[std::min(k+1,q.size()-1)].p-q[k?k-1:0].p);if(k==0){Frame f(T);X=f.t;}else{X=X-T*dot(X,T);X=normalize(X);}vec3 Y=cross(T,X);
        for(int c=0;c<3;c++){float an=2*PI*c/3;V v;v.n=normalize(X*std::cos(an)+Y*std::sin(an));v.p=q[k].p+v.n*q[k].r;v.alb=A[off[s]+k];v.L=L[off[s]+k];o.v.push_back(v);}}
      for(size_t k=0;k+1<q.size();k++)for(int c=0;c<3;c++){uint32_t a=b0+k*3+c,b=b0+k*3+(c+1)%3,d=a+3,e=b+3;for(uint32_t x:{a,b,e,a,e,d})o.idx.push_back(x);}
      if(o.v.size()>600000)flush();}
    flush();};

  // ---- インスタンス(小物)。プロトタイプ + 各インスタンスの光を 1 次の球面調和で保持 ----
  auto doInstanced=[&](const Mesh&protoIn,int matId,const std::vector<Xf>&xf,const std::vector<vec4>&ia,Geo*g,int gi,const std::vector<int>&instIds,const std::string&nm){
    const Material&mt=S.mats[matId];Cls c=classify(mt);
    // 小物の原型は形を保てる範囲で間引く(元の頂点の部分集合なので材質評価はそのまま)
    Mesh proto=protoIn;std::vector<uint32_t> orig; // 間引き後の三角形
    if(protoIn.F.size()>400&&(mt.name=="petal"||mt.name=="leaf"||mt.name=="stamen"||mt.name=="thread")){
      std::vector<uint32_t> in((const uint32_t*)protoIn.F.data(),(const uint32_t*)protoIn.F.data()+protoIn.F.size()*3),outI(in.size());float err=0;
      size_t n=meshopt_simplify(outI.data(),in.data(),in.size(),&protoIn.P[0].x,protoIn.P.size(),sizeof(vec3),in.size()*3/10,.02f,0,&err);
      std::vector<int> re(protoIn.P.size(),-1);proto=Mesh();for(size_t i=0;i<n;i+=3){std::array<uint32_t,3> f;for(int k=0;k<3;k++){int&r=re[outI[i+k]];if(r<0){r=proto.P.size();proto.P.push_back(protoIn.P[outI[i+k]]);proto.N.push_back(protoIn.N[outI[i+k]]);orig.push_back(outI[i+k]);}f[k]=r;}proto.F.push_back(f);}}
    if(mt.name=="petal"||mt.name=="leaf"||mt.name=="thread")for(auto&n:proto.N)if(n.y<0)n=-n; // 花びら・葉・刺繍は表(局所 +Y)側から焼く
    OutMesh o;o.name=newName(nm+"_"+mt.name);o.mat=matId;o.cls=c;o.inst=xf;o.il.resize(xf.size());o.v.resize(proto.P.size());
    for(size_t i=0;i<proto.P.size();i++){o.v[i].p=proto.P[i];o.v[i].n=normalize(proto.N[i]);}
    for(auto&f:proto.F)for(int k=0;k<3;k++)o.idx.push_back(f[k]);
    // プロトタイプの地色(最初のインスタンスの属性で評価)
    std::vector<uint32_t> face(proto.P.size(),0);std::vector<int> corner(proto.P.size(),0);for(size_t f=0;f<proto.F.size();f++)for(int k=0;k<3;k++){face[proto.F[f][k]]=f;corner[proto.F[f][k]]=k;}
    auto evalP=[&](size_t inst,size_t i,V&v,vec3 wn){ if(g){Surf s=B.surfAt(g,gi,instTopId[instIds[inst]],face[i],corner[i]==1,corner[i]==2,wn);albedoOf(mt,c,s,v);}
      else{Hit h;h.p=xf[inst].pt(proto.P[i]);h.po=proto.P[i];h.ns=h.ng=wn;h.wo=wn;h.pix=.004f;h.mat=matId;Surf s;s.n=wn;mt.eval(h,s);albedoOf(mt,c,s,v);} };
    for(size_t i=0;i<proto.P.size();i++){V t=o.v[i];evalP(0,i,t,normalize(xf[0].nrm(proto.N[i])));o.v[i].alb=t.alb;o.v[i].a=t.a;}
    bool glass=(c==CLEAR||c==WATER||c==ICE);
    uint32_t base=idBase;idBase+=xf.size()*64;int K=std::min<int>(20,proto.P.size());
    // 光を測る頂点。花や刺繍は重なりの下に隠れない外側寄りを選ぶ
    std::vector<size_t> pick(proto.P.size());for(size_t i=0;i<pick.size();i++)pick[i]=i;
    if(mt.name=="petal"||mt.name=="thread"){std::stable_sort(pick.begin(),pick.end(),[&](size_t a,size_t b){return sqr(proto.P[a].x)+sqr(proto.P[a].z)>sqr(proto.P[b].x)+sqr(proto.P[b].z);});pick.resize(std::max<size_t>(K,pick.size()*2/5));}int spp=SPP(glass?24:16);
    pfor(xf.size(),[&](size_t j){Rng r(base+j);
      double M[4][4]={{0}},b[3][4]={{0}};
      for(int k=0;k<K;k++){size_t i=pick[(size_t)((k+.5f)*pick.size()/K)];vec3 wn=normalize(xf[j].nrm(proto.N[i]));
        V t;evalP(j,i,t,wn);vec3 L=B.radiance(xf[j].pt(proto.P[i]),wn,.0004f,spp,base+j*64+k,mt.thin);
        float phi[4]={1,wn.x,wn.y,wn.z};
        for(int ch=0;ch<3;ch++){float al=glass?1.f:std::max(.02f,o.v[i].alb[ch]);for(int x=0;x<4;x++){b[ch][x]+=al*phi[x]*L[ch];}}
        for(int x=0;x<4;x++)for(int y=0;y<4;y++){float al=glass?1.f:o.v[i].alb.y;M[x][y]+=al*al*phi[x]*phi[y];}}
      // 緑チャンネルの重みで共通の正規行列を使う。方向成分は正則化して暴れを防ぐ
      double lam=M[0][0]*.12+1e-6;for(int x=1;x<4;x++)M[x][x]+=lam;M[0][0]+=1e-9;
      for(int ch=0;ch<3;ch++){double A[4][5];for(int x=0;x<4;x++){for(int y=0;y<4;y++)A[x][y]=M[x][y];A[x][4]=b[ch][x];}
        for(int p=0;p<4;p++){for(int q=p+1;q<4;q++){double f=A[q][p]/A[p][p];for(int y=p;y<5;y++)A[q][y]-=f*A[p][y];}}
        double s[4];for(int p=3;p>=0;p--){double v=A[p][4];for(int y=p+1;y<4;y++)v-=A[p][y]*s[y];s[p]=v/A[p][p];}
        // 地色のチャンネル差を補正
        double num=0,den=0;for(int k=0;k<K;k++){size_t i=pick[(size_t)((k+.5f)*pick.size()/K)];double al=glass?1:o.v[i].alb[ch],ag=glass?1:o.v[i].alb.y;num+=ag*ag;den+=al*ag;}
        double corr=den>1e-6?num/den:1;corr=std::min(4.0,std::max(.25,corr));
        for(int x=0;x<4;x++)o.il[j][x][ch]=(float)(s[x]*(M[0][0]>0?corr:1));}
      // 平均値の整合(予測と実測の比で定数項を合わせる)
    },4);
    // 実測と予測の比でチャンネルごとに校正
    pfor(xf.size(),[&](size_t j){double m[3]={0,0,0},p[3]={0,0,0};for(int k=0;k<K;k+=4){size_t i=pick[(size_t)((k+.5f)*pick.size()/K)];vec3 wn=normalize(xf[j].nrm(proto.N[i]));
        vec3 L=B.radiance(xf[j].pt(proto.P[i]),wn,.0004f,spp,base+j*64+k,mt.thin);for(int ch=0;ch<3;ch++){float al=glass?1.f:o.v[i].alb[ch];m[ch]+=L[ch];p[ch]+=al*std::max(0.f,o.il[j][0][ch]+o.il[j][1][ch]*wn.x+o.il[j][2][ch]*wn.y+o.il[j][3][ch]*wn.z);}}
      for(int ch=0;ch<3;ch++){float f=p[ch]>1e-6?float(m[ch]/p[ch]):1;f=clampf(f,.5f,2.f);for(int x=0;x<4;x++)o.il[j][x][ch]*=f;}},4);
    printf("%-22s %6zu v x %5zu inst %.0fs\n",o.name.c_str(),o.v.size(),xf.size(),now()-T0);fflush(stdout);
    out.push_back(std::move(o));};

  if(!fromBake.empty()){out=loadBake(fromBake);if(rebake){std::vector<OutMesh> keep;for(auto&o:out)if(o.inst.empty()&&o.name.rfind("strand_",0)!=0)keep.push_back(std::move(o));out.swap(keep);}}
  if(fromBake.empty()||rebake){
  // 静的ジオメトリ
  for(size_t k=0;k<nStatic;k++){Geo*g=S.geos[k].get();if(geomIdOf[k]==~0u)continue;
    if(g->type==0&&rebake)continue;
    if(g->type==0)doMesh(g,geomIdOf[k],-1);
    else if(g->type==1)doCurves(g,geomIdOf[k]);
    else{Mesh ico=icosphere(1);std::vector<Xf> xf;std::vector<vec4> ia;for(auto&p:g->sph.P){xf.push_back(xfT(p.xyz())*xfS(p.w));ia.push_back(vec4());}
      doInstanced(ico,g->mat,xf,ia,nullptr,0,{},"beads");}}
  // インスタンス
  for(size_t ob=0;ob<S.objs.size();ob++){std::vector<int> ids;for(size_t i=0;i<S.insts.size();i++)if(S.insts[i].obj==(int)ob)ids.push_back(i);if(ids.empty())continue;
    for(size_t gi=0;gi<S.objs[ob].g.size();gi++){Geo*g=S.objs[ob].g[gi].get();
      if(g->type==0){vec3 lo,hi;g->mesh.bounds(lo,hi);float sc=0;for(int i:ids){auto&x=S.insts[i].x;sc=std::max(sc,std::max(length(x.c0),std::max(length(x.c1),length(x.c2))));}
        bool big=length(hi-lo)*sc>.3f||classify(S.mats[g->mat])==CORNEA||S.mats[g->mat].name=="sclera"||S.mats[g->mat].name=="hornIce"||S.mats[g->mat].name=="uniEye";
        if(big){if(!rebake)for(int i:ids)doMesh(g,gi,i);}
        else{std::vector<Xf> xf;std::vector<vec4> ia;for(int i:ids){xf.push_back(S.insts[i].x);ia.push_back(S.insts[i].a);}
          if(g->mesh.N.size()!=g->mesh.P.size())g->mesh.normals();doInstanced(g->mesh,g->mat,xf,ia,g,gi,ids,"obj"+std::to_string(ob));}}
      else if(g->type==2){Mesh ico=icosphere(1);std::vector<Xf> xf;std::vector<vec4> ia;for(int i:ids)for(auto&p:g->sph.P){xf.push_back(S.insts[i].x*xfT(p.xyz())*xfS(p.w));ia.push_back(S.insts[i].a);}
        doInstanced(ico,g->mat,xf,ia,nullptr,0,{},"beads");}}}

  // 氷壁の裏の空(カメラに写る面光源)
  for(auto&q:S.quads){if(!q.camVisible)continue;OutMesh o;o.name=newName("sky");o.cls=SKY;o.mat=-1;vec3 c[4]={q.c-q.u-q.v,q.c+q.u-q.v,q.c+q.u+q.v,q.c-q.u+q.v};
    for(int i=0;i<4;i++){V v;v.p=c[i];v.n=q.n;v.L=q.L;v.alb=vec3(.7f,.82f,.92f);o.v.push_back(v);}o.idx={0,1,2,0,2,3};if(dot(cross(c[1]-c[0],c[2]-c[0]),q.n)<0)o.idx={0,2,1,0,3,2};o.doubleSided=false;out.push_back(std::move(o));}

  if(!bakeFile.empty())saveBake(bakeFile,out);
  }
  finishAll();

  // レース模様のテクスチャ(材質関数を uv 平面で評価)
  Texture lace;{int mi=-1;for(size_t i=0;i<S.mats.size();i++)if(S.mats[i].name=="lace")mi=i;if(mi>=0){lace.w=1024;lace.h=256;lace.rgba.resize(lace.w*lace.h*4);const float period=6.2f/1000.f*4; // 模様 4 周期
        for(int y=0;y<lace.h;y++)for(int x=0;x<lace.w;x++){int na=0;vec3 col(0);for(int s=0;s<4;s++){Hit h;h.uv=vec2((x+.25f+.5f*(s&1))/lace.w*period,(y+.25f+.5f*(s>>1))/lace.h);h.pix=.00002f;Surf su;S.mats[mi].eval(h,su);na+=int(su.alpha*255);col=su.base;}
            uint8_t*p=&lace.rgba[(y*lace.w+x)*4];for(int k=0;k<3;k++)p[k]=(uint8_t)(lin2srgb(col[k])*255+.5f);p[3]=na/4;}
        lace.uPeriod=period;}}

  // カメラ(元のショット一覧)
  std::string cams="[";{auto sh=shots();bool first=true;for(const char*n:{"full","princess","portrait","touch","melt","eyes","uni","chand","swan"}){Camera&c=sh[n].c;char b[400];snprintf(b,sizeof b,"%s{\"name\":\"%s\",\"pos\":[%.5f,%.5f,%.5f],\"target\":[%.5f,%.5f,%.5f],\"fov\":%.3f,\"aspect\":%.5f,\"exposure\":%.3f}",first?"":",",n,c.pos.x,c.pos.y,c.pos.z,c.at.x,c.at.y,c.at.z,c.fov,float(c.w)/c.h,c.exposure);cams+=b;first=false;}cams+="]";}
  // --lite: 全体を 1 ファイル・200 万三角形以下にまとめた削減版
  if(lite){vec3 head;{Human&H=princess().H;head=H.world.pt(H.jpos("head"))+vec3(0,.06f,0);}makeLite(out,S,head);writeGlb(outGlb,out,S,lace,cams);printf("done %.0fs\n",now()-T0);return 0;}
  // GitHub の 1 ファイル 100MB 制限に収めるため、頭髪ストランドだけ別ファイルにする(<名前>_hair.glb)
  // 髪は順序がシャッフル済みなので、各メッシュを前半・後半に分ければ均一な半分ずつになる(件数は合計で元のまま)
  {std::vector<OutMesh> h1,h2,rest;for(auto&o:out){if(o.name.rfind("strand_hair",0)!=0){rest.push_back(std::move(o));continue;}
      size_t cut=0;uint32_t mx=0;for(size_t t=0;t<o.idx.size();t+=3){uint32_t lo=std::min({o.idx[t],o.idx[t+1],o.idx[t+2]});if(t>=o.idx.size()/2&&lo>mx){cut=t;break;}mx=std::max({mx,o.idx[t],o.idx[t+1],o.idx[t+2]});}
      if(!cut){h1.push_back(std::move(o));continue;}
      OutMesh a=o,b=o;b.name+="b";uint32_t v0=mx+1;a.v.resize(v0);a.idx.resize(cut);b.v.erase(b.v.begin(),b.v.begin()+v0);b.idx.erase(b.idx.begin(),b.idx.begin()+cut);for(auto&i:b.idx)i-=v0;h1.push_back(std::move(a));h2.push_back(std::move(b));}
    std::string base=outGlb.substr(0,outGlb.rfind('.'));writeGlb(outGlb,rest,S,lace,cams);writeGlb(base+"_hair1.glb",h1,S,Texture(),cams);writeGlb(base+"_hair2.glb",h2,S,Texture(),cams);}
  printf("done %.0fs\n",now()-T0);return 0;}
