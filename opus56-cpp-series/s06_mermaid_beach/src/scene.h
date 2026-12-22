// scene.h — geometry containers, materials, lights, scene graph
#pragma once
#include "core.h"
#include <embree4/rtcore.h>
#include <string>
#include <map>

struct Mesh { std::vector<vec3> P,N; std::vector<vec2> UV; std::vector<vec4> A; std::vector<std::array<uint32_t,3>> F;
  void normals(){ N.assign(P.size(),vec3()); for(auto&f:F){vec3 n=cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]]);
      for(int k=0;k<3;k++){vec3 a=normalize(P[f[(k+1)%3]]-P[f[k]]),b=normalize(P[f[(k+2)%3]]-P[f[k]]);float w=std::acos(clampf(dot(a,b),-1,1));N[f[k]]+=normalize(n)*w;}} for(auto&n:N)n=normalize(n);}
  void append(const Mesh&m,const Xf&x=Xf()){uint32_t o=P.size();bool flip=dot(x.c0,cross(x.c1,x.c2))<0;for(auto&p:m.P)P.push_back(x.pt(p));for(auto&n:m.N)N.push_back(normalize(x.nrm(n)));
    if(m.UV.size()||UV.size()){UV.resize(o);for(size_t i=0;i<m.P.size();i++)UV.push_back(i<m.UV.size()?m.UV[i]:vec2());} if(m.A.size()||A.size()){A.resize(o);for(size_t i=0;i<m.P.size();i++)A.push_back(i<m.A.size()?m.A[i]:vec4());}
    for(auto f:m.F){if(flip)std::swap(f[1],f[2]);F.push_back({f[0]+o,f[1]+o,f[2]+o});}}
  void quad(uint32_t a,uint32_t b,uint32_t c,uint32_t d){F.push_back({a,b,c});F.push_back({a,c,d});}
  void bounds(vec3&lo,vec3&hi)const{lo=vec3(INF);hi=vec3(-INF);for(auto&p:P){lo=vmin(lo,p);hi=vmax(hi,p);}} };
struct Curves { std::vector<vec4> P; std::vector<uint32_t> I; std::vector<vec4> A; // A per segment: t0,t1,strand random, user
  // add strand from cubic b-spline control points; end points are doubled so that the curve reaches them
  void strand(const std::vector<vec3>&c,const std::function<float(float)>&rad,float rnd,float user=0){int n=c.size();if(n<2)return;uint32_t b=P.size();
    auto push=[&](vec3 p,float t){P.push_back(vec4(p,rad(sat(t))));};
    push(c[0]*2-c[1],0);for(int i=0;i<n;i++)push(c[i],i/float(n-1));push(c[n-1]*2-c[n-2],1);
    for(int i=0;i<n-1;i++){I.push_back(b+i);A.push_back(vec4(i/float(n-1),(i+1)/float(n-1),rnd,user));}}
  void append(const Curves&o){uint32_t b=P.size();P.insert(P.end(),o.P.begin(),o.P.end());for(auto i:o.I)I.push_back(i+b);A.insert(A.end(),o.A.begin(),o.A.end());} };
struct Spheres { std::vector<vec4> P; };

struct Hit { vec3 p,ng,ns,po,no; vec3 wo; vec2 uv; vec4 A; vec3 T; vec3 bary; float t=INF,u=0,v=0,radius=0; int mat=-1; uint32_t geom=0,prim=0,inst=~0u; vec4 ia; bool curve=false; float pix=0; /*footprint*/ };
struct Surf { vec3 base{.5f},emit{0},specTint{1},sheen{0},trans{0},alphaTint{1},sssMfp{0}; float rough=.5f,spec=1,ior=1.5f,metal=0,aniso=0,sheenRough=.35f,coat=0,coatRough=.08f,coatIor=1.5f,alpha=1,frost=0,sssW=1; bool sss=false,nee=false,sh=false;/*sh: only transmittance/frost needed*/ vec3 n,T;
  vec3 hairSigma{0}; float hairBm=.3f,hairBn=.3f; float film=0,filmLam=560,filmN=1.55f; /* structural colour: strength, normal-incidence peak (nm), effective index */ };
enum class MK { SURFACE, DIELECTRIC, HAIR };
struct Medium { vec3 sigA{0}; float sigS=0,g=0,ior=1.31f,disp=0; std::function<float(vec3)> dens; /*0..1 multiplier*/ };
struct Material { std::string name; MK kind=MK::SURFACE; std::function<void(const Hit&,Surf&)> eval; int medium=-1; bool caustic=false; bool thin=false; int sssGroup=-1; bool noCard=false; /* studio cards neither light nor mirror in it (sand, sea) */ float glint=1; /* gain on mirror images of area lights (film-style eye light) */ };

struct QuadLight { vec3 c,u,v,n; vec3 L; bool camVisible=true; float area; float spread=1; }; // emits along +n
struct PointLight { vec3 p; float r; vec3 I; };           // small sphere, L=I/(pi r^2)
struct Sun { vec3 dir{0,1,0}; vec3 E{0}; float cosA=.9999f,sinA=.01f; }; // dir = towards sun
// procedural sky baked to a table (built by sky.cpp from a ray-marched cloud field); importance sampled by the renderer
struct SkyMap { int w=0,h=0; std::vector<vec3> px; static constexpr int CU=192,CV=64; std::vector<float> cdf; float meanL=0; int ww=0,wh=0; std::vector<vec3> win; float gain=1; static constexpr float WA=.92f,WE=.50f; // sharp window round the sun: +-WA rad azimuth, 0..WE rad elevation
  static vec2 uv(vec3 d){float el=std::asin(clampf(d.y,-1,1));return {std::atan2(d.x,-d.z)/(2*PI)+.5f,std::sqrt(std::max(0.f,el)/(PI*.5f))};}
  static vec3 dir(float u,float v){float el=v*v*PI*.5f,a=(u-.5f)*2*PI;return {std::sin(a)*std::cos(el),std::sin(el),-std::cos(a)*std::cos(el)};}
  vec3 eval(vec3 d)const{if(ww){float az=std::atan2(d.x,-d.z),el=std::asin(clampf(d.y,-1,1));if(std::fabs(az)<WA*.999f&&el<WE*.999f){float x=(az/WA*.5f+.5f)*ww-.5f,y=std::max(0.f,el/WE)*(wh-1);int i=std::clamp((int)std::floor(x),0,ww-2),j=std::min(wh-2,(int)y);float a=sat(x-i),b=y-j;auto G=[&](int p,int r){return win[(size_t)r*ww+p];};return mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b)*gain;}}vec2 q=uv(d);float x=q.x*w-.5f,y=clampf(q.y*(h-1),0,h-1.001f);int i=(int)std::floor(x),j=(int)y;float a=x-i,b=y-j;auto G=[&](int p,int r){return px[(size_t)r*w+((p%w)+w)%w];};return mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b)*gain;}
  void build(){std::vector<float> f(CU*CV);cdf.assign(CU*CV+1,0);double s=0;for(int j=0;j<CV;j++)for(int i=0;i<CU;i++){float L=0;for(int k=0;k<9;k++){float y=(j+(k/3+.5f)/3)/CV,a=((i+(k%3+.5f)/3)/CU-.5f)*2*PI,r=std::sqrt(1-y*y);L+=lum(eval({std::sin(a)*r,y,-std::cos(a)*r}));}f[j*CU+i]=L/9+1e-4f;s+=f[j*CU+i];}meanL=s/(CU*CV);for(int i=0;i<CU*CV;i++)cdf[i+1]=cdf[i]+f[i]/s;}
  vec3 sample(float r,vec2 u,float&pdf)const{int k=std::min<int>(CU*CV-1,std::max<int>(0,int(std::upper_bound(cdf.begin(),cdf.end(),r)-cdf.begin())-1));int j=k/CU,i=k%CU;float y=(j+u.y)/CV,a=((i+u.x)/CU-.5f)*2*PI,q=std::sqrt(std::max(0.f,1-y*y));pdf=(cdf[k+1]-cdf[k])*CU*CV/(2*PI);return {std::sin(a)*q,y,-std::cos(a)*q};}
  float pdf(vec3 d)const{if(d.y<=0)return 0;int j=std::min(CV-1,int(d.y*CV)),i=std::clamp(int((std::atan2(d.x,-d.z)/(2*PI)+.5f)*CU),0,CU-1);int k=j*CU+i;return (cdf[k+1]-cdf[k])*CU*CV/(2*PI);} };
struct Geo { int type=0; Mesh mesh; Curves cur; Spheres sph; int mat=0; bool ribbon=true; };
struct Object { std::vector<std::shared_ptr<Geo>> g; RTCScene rs=nullptr; };
struct Instance { int obj; Xf x,inv; vec4 a; };
struct Scene {
  std::vector<Material> mats; std::vector<Medium> media; std::vector<std::shared_ptr<Geo>> geos; std::vector<Object> objs; std::vector<Instance> insts;
  std::vector<QuadLight> quads; std::vector<PointLight> pts; Sun sun; std::function<vec3(vec3)> env; SkyMap sky; float aerial=0; /* 1/m extinction of the sea air */ std::function<vec3(vec3)> aerialCol; float haze=0; vec3 hazeCol{1}; float hazeTop=20;
  std::vector<std::pair<vec3,float>> causticTargets; float causticY=-1e9f;
  int mat(const Material&m){mats.push_back(m);return mats.size()-1;} int medium(const Medium&m){media.push_back(m);return media.size()-1;}
  static std::shared_ptr<Geo> G(Mesh m,int mat){auto g=std::make_shared<Geo>();g->mesh=std::move(m);g->mat=mat;return g;}
  static std::shared_ptr<Geo> G(Curves m,int mat,bool ribbon=true){auto g=std::make_shared<Geo>();g->type=1;g->cur=std::move(m);g->mat=mat;g->ribbon=ribbon;return g;}
  static std::shared_ptr<Geo> G(Spheres m,int mat){auto g=std::make_shared<Geo>();g->type=2;g->sph=std::move(m);g->mat=mat;return g;}
  template<class M> void add(M m,int mat){geos.push_back(G(std::move(m),mat));} void addC(Curves m,int mat,bool ribbon){geos.push_back(G(std::move(m),mat,ribbon));}
  int object(std::vector<std::shared_ptr<Geo>> g){objs.push_back({std::move(g)});return objs.size()-1;}
  void inst(int o,const Xf&x,vec4 a=vec4()){insts.push_back({o,x,xfInv(x),a});}
  void quad(vec3 c,vec3 u,vec3 v,vec3 L,bool vis=true,float spread=1){QuadLight q;q.c=c;q.u=u;q.v=v;vec3 n=cross(u,v);q.area=4*length(n);q.n=normalize(n);q.L=L;q.camVisible=vis;q.spread=spread;quads.push_back(q);} // u,v half extents
};
struct Camera { vec3 pos{0,1.5f,6},at{0,1.2f,0},up{0,1,0}; float fov=35/*vertical deg*/,aperture=0,focus=0; int w=1600,h=900; float exposure=.62f; };
struct RenderOpts { int spp=32,maxDepth=24; float scale=1; float cx0=0,cy0=0,cx1=1,cy1=1; std::string out="out"; bool denoise=true; float clamp=12; int64_t photons=0; float photonR=.008f; float timeLimit=0; float adaptive=0; float bloom=.085f; };
void renderScene(Scene&s,const Camera&c,const RenderOpts&o);
void postProcess(const std::string&base,float exposure,float bloom,const std::string&png);
