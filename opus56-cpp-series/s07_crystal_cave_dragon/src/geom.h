// geom.h — modelling toolkit: SDF primitives + sparse surface nets, Catmull-Clark, sweeps, cache
#pragma once
#include "scene.h"
using SDF=std::function<float(vec3)>;
inline float smin(float a,float b,float k){if(k<=0)return std::min(a,b);float h=std::max(k-std::fabs(a-b),0.f)/k;return std::min(a,b)-h*h*h*k*(1/6.f);} // cubic
inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
inline float sdSphere(vec3 p,vec3 c,float r){return length(p-c)-r;}
inline float sdEll(vec3 p,vec3 c,vec3 r){p-=c;float k0=length(p/r),k1=length(p/(r*r));return k1>1e-9f?k0*(k0-1)/k1:-minc(r);}
inline float sdCap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(ra,rb,h);}
inline float sdBox(vec3 p,vec3 b,float r=0){vec3 q=vabs(p)-b+vec3(r);return length(vmax(q,vec3(0)))+std::min(maxc(q),0.f)-r;}
struct EllB { vec3 c,r; Frame f; }; // oriented ellipsoid
inline float sdEllO(vec3 p,vec3 c,vec3 r,const Frame&f){return sdEll(f.toLocal(p-c),vec3(0),r);}
Mesh meshSDF(const SDF&f,vec3 lo,vec3 hi,float h,float lip=1.0f,bool project=true);
struct PolyMesh { std::vector<vec3> P; std::vector<std::vector<uint32_t>> F; std::vector<std::vector<float>> V; /*extra per-vertex channels V[ch][v]*/ };
PolyMesh catmullClark(const PolyMesh&m);
Mesh triangulate(const PolyMesh&m);
// smooth curve helpers
vec3 catmull(const std::vector<vec3>&p,float t); // t in [0,1] centripetal-ish uniform
float interp(const std::vector<float>&v,float t);
Mesh sweep(const std::vector<vec3>&path,const std::function<vec2(float,float)>&prof,int nu,int nv,bool closedPath=false,vec3 upHint=vec3(0,1,0),bool caps=true); // prof(t,theta)-> local (x,y)
Mesh lathe(const std::vector<vec2>&prof,int n); // (r,y)
Mesh gridMesh(int nu,int nv,const std::function<vec3(float,float)>&f,bool wrapU=false);
Mesh boxMesh(vec3 c,vec3 h,float bevel);
bool loadCache(const std::string&k,Mesh&m); void saveCache(const std::string&k,const Mesh&m);
bool loadCache(const std::string&k,Curves&m); void saveCache(const std::string&k,const Curves&m);
extern std::string gCache,gData; extern float gDetail; // <1 for previews
Mesh cached(const std::string&k,const std::function<Mesh()>&f); Curves cachedC(const std::string&k,const std::function<Curves()>&f);
struct FVar{ std::vector<std::vector<vec2>> uv; }; // face-varying uv parallel to PolyMesh::F
PolyMesh catmullClarkFV(const PolyMesh&m,FVar&fv);

// look-dev cache keys follow the source file that builds the shape, and the character's pose where it matters
inline std::string hkey(const char*stamp){uint32_t h=7;for(const char*c=stamp;*c;c++)h=hashc(h,(uint8_t)*c);char b[16];snprintf(b,16,"_%08x",h);return b;}
#define CK(name) (std::string(name)+hkey(__TIMESTAMP__))
std::string poseKey();
