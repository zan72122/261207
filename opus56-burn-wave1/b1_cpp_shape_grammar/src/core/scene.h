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
struct Surf { vec3 base{.5f},emit{0},specTint{1},sheen{0},trans{0},alphaTint{1},sssMfp{0}; float rough=.5f,spec=1,ior=1.5f,metal=0,aniso=0,sheenRough=.35f,coat=0,coatRough=.08f,coatIor=1.5f,alpha=1,frost=0,sssW=1; bool sss=false,nee=false,sh=false,mirror=false;/*mirror: invisible light cards light it but never show in it*//*sh: only transmittance/frost needed*/ vec3 n,T;
  vec3 hairSigma{0}; float hairBm=.3f,hairBn=.3f; };
enum class MK { SURFACE, DIELECTRIC, HAIR };
struct Medium { vec3 sigA{0}; float sigS=0,g=0,ior=1.31f,disp=0; std::function<float(vec3)> dens; /*0..1 multiplier*/ };
struct Material { std::string name; MK kind=MK::SURFACE; std::function<void(const Hit&,Surf&)> eval; int medium=-1; bool caustic=false; bool thin=false; int sssGroup=-1; float glint=1; /* gain on mirror images of area lights (film-style eye light) */ };

struct QuadLight { vec3 c,u,v,n; vec3 L; bool camVisible=true; float area; float spread=1; bool round=false;
  float shape(vec3 x)const{if(!round)return 1;vec3 d=x-c;float a=dot(d,u)/dot(u,u),b=dot(d,v)/dot(v,v);return 1.71f*(1-smooth(.70f,1.f,std::sqrt(a*a+b*b)));} // round lantern with a soft edge, same power as the full quad
}; // emits along +n
struct PointLight { vec3 p; float r; vec3 I; };           // small sphere, L=I/(pi r^2)
struct Sun { vec3 dir{0,1,0}; vec3 E{0}; float cosA=.9999f,sinA=.01f; }; // dir = towards sun
struct Geo { int type=0; Mesh mesh; Curves cur; Spheres sph; int mat=0; bool ribbon=true; vec4 tint; /*added to the instance tint (baked prefabs)*/ };
struct Object { std::vector<std::shared_ptr<Geo>> g; RTCScene rs=nullptr; std::string name; bool cast=true; /*may scattered things land on it?*/ std::vector<Xf> plX;std::vector<vec2> plRH; /* the plate corals inside a baked knoll: where, radius and height */ };
struct Instance { int obj; Xf x; vec4 a; /* tint: dL,dC,dH(deg),random */ };
struct Scene {
  std::vector<Material> mats; std::vector<Medium> media; std::vector<std::shared_ptr<Geo>> geos; std::vector<Object> objs; std::vector<Instance> insts;
  std::vector<QuadLight> quads; std::vector<PointLight> pts; Sun sun; std::function<vec3(vec3)> env; std::function<float(vec3,vec3)> sunFlag; /* (place, surface normal or 0 in open water) */ /* film-style flag: dims the moon where it is unwanted */ float haze=0; vec3 hazeCol{1}; float hazeTop=20; std::function<float(vec3)> hazeDens; int hazeSamples=1; float hazeFar=22; float hazeG=.55f;
  // sea water (switched on only after the background audit): extinction, glow colour by direction
  bool water=false; vec3 waterSig{0}; std::function<vec3(vec3,vec3)> waterGlow; float far=4000, waterTop=170;
  std::vector<std::pair<vec3,float>> causticTargets; float causticY=-1e9f;
  int mat(const Material&m){mats.push_back(m);return mats.size()-1;} int medium(const Medium&m){media.push_back(m);return media.size()-1;}
  static std::shared_ptr<Geo> G(Mesh m,int mat){auto g=std::make_shared<Geo>();g->mesh=std::move(m);g->mat=mat;return g;}
  static std::shared_ptr<Geo> G(Curves m,int mat,bool ribbon=true){auto g=std::make_shared<Geo>();g->type=1;g->cur=std::move(m);g->mat=mat;g->ribbon=ribbon;return g;}
  static std::shared_ptr<Geo> G(Spheres m,int mat){auto g=std::make_shared<Geo>();g->type=2;g->sph=std::move(m);g->mat=mat;return g;}
  template<class M> void add(M m,int mat){geos.push_back(G(std::move(m),mat));} void addC(Curves m,int mat,bool ribbon){geos.push_back(G(std::move(m),mat,ribbon));}
  int object(std::vector<std::shared_ptr<Geo>> g){objs.push_back({std::move(g)});return objs.size()-1;}
  void inst(int o,const Xf&x,vec4 a=vec4()){insts.push_back({o,x,a});}
  void quad(vec3 c,vec3 u,vec3 v,vec3 L,bool vis=true,float spread=1){QuadLight q;q.c=c;q.u=u;q.v=v;vec3 n=cross(u,v);q.area=4*length(n);q.n=normalize(n);q.L=L;q.camVisible=vis;q.spread=spread;quads.push_back(q);} // u,v half extents
};
struct Camera { vec3 pos{0,1.5f,6},at{0,1.2f,0},up{0,1,0}; float fov=35/*vertical deg*/,aperture=0,focus=0; int w=1600,h=900; float exposure=.62f; };
struct RenderOpts { int spp=32,maxDepth=24; float scale=1; float cx0=0,cy0=0,cx1=1,cy1=1; std::string out="out"; bool denoise=true; float clamp=12; int64_t photons=0; float photonR=.008f; float timeLimit=0; float adaptive=0; float bloom=.06f; int bounces=7; bool quiet=false; };
void renderScene(Scene&s,const Camera&c,const RenderOpts&o);
// ---- shared acceleration structures (accel.cpp): one BVH per object, instance arrays on top ----
enum { M_OPAQUE=1, M_TRANS=2, M_LIGHT=4 };
RTCDevice embreeDevice(); RTCGeometry embreeGeo(Geo*g,unsigned mask); unsigned matMask(const Scene&S,int mat); RTCScene objectScene(Scene&S,int obj);
struct InstRange{int first=-1,count=0;}; // for a top-level geometry id: slice of Scene::insts (sorted by object)
void sortInstances(Scene&S); void attachInstances(Scene&S,RTCScene top,std::vector<InstRange>&rng,bool castOnly);
struct RayCaster { Scene&S; RTCScene top=nullptr; std::vector<InstRange> rng; struct R{bool ok=false,back=false; /* back: met from the inside */vec3 p,n;float t=0;int obj=-1,geo=-1;}; explicit RayCaster(Scene&s); ~RayCaster(); R cast(vec3 o,vec3 d,float tmax)const; };
// many small lamps: hashed grid, each cell keeps its strongest neighbours
struct LightGrid { float cell=8; std::vector<uint32_t> start; std::vector<uint32_t> idx; uint32_t hs=0; void build(const std::vector<PointLight>&L,const std::vector<float>&w); uint32_t h(int x,int y,int z)const{return hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u)%hs;} };
void postProcess(const std::string&base,float exposure,float bloom,const std::string&png);
