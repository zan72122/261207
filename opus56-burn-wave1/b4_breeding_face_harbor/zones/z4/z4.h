// z4.h — harbour water zone: shared helpers (ships, piers, ice, critters). Local ship space: bow = +z, starboard = +x, waterline y=0.
#pragma once
#include "amp.h"
namespace z4 {
inline vec3 rgbLamp(float p){return World::lampI({.82f,.11f,68},p);}
struct Pal { // palette (every colour OKLCH)
  int tar,wetwood,grey,pine,deck,plankG,iron,brass,gold,rope,ropeD,tarRope,sail,sailR,net,netB,cream,red,blue,green,ochre,teal,navy,anti,snow,trod,ice,rockD,cork,orange,glass,glowS,glowB,white,greyP,black;
  void init(Kit&K);
};
struct Cap { float ax,az,bx,bz,r; bool lane; float d(float x,float z)const{vec2 p(x-ax,z-az),b(bx-ax,bz-az);float l=dot(b,b);float t=l>0?sat(dot(p,b)/l):0;return length(p-b*t)-r;} };
struct Ctx { World&W; Kit&K; Pal P; std::vector<LRow> L; std::vector<Cap> keep; std::vector<std::pair<int,Xf>> solid; std::map<std::string,int> memo; int nInst=0;
  explicit Ctx(World&w):W(w),K(w.K){P.init(w.K);}
  void put(int o,const Xf&x,vec4 ia=vec4(),bool sol=false){W.place(o,x,ia);if(sol)solid.push_back({o,x});}
  int memoObj(const std::string&k,const std::function<Bin()>&f){auto i=memo.find(k);if(i!=memo.end())return i->second;return memo[k]=W.object(f());}
  void keepShip(float x,float z,float yaw,float L,float B,float pad=.25f){float c=std::sin(yaw),s=std::cos(yaw),h=std::max(0.f,L*.5f-B*.4f);keep.push_back({x-c*h,z-s*h,x+c*h,z+s*h,B*.5f+pad,false});}
  float free(float x,float z)const{float d=1e9f;for(auto&k:keep)d=std::min(d,k.d(x,z));return d;} };
// ---- util.cpp : light primitives
Mesh line(vec3 a,vec3 b,float r,float sag=0,int seg=1,int nv=4);           // cheap rope
Mesh lineP(const std::vector<vec3>&p,float r,int nv=5);                     // tube through points (no smoothing)
Mesh bar(vec3 a,vec3 b,float w,float h,float bev=0,vec3 up=vec3(0,1,0));    // squared timber a->b
Mesh torus(vec3 c,vec3 ax,float R,float r,int n=20,int m=8);
Mesh coil(float R,float r,int turns,int layers,int seed);
Mesh flag(float w,float h,float amp,int seed,float taper=0);               // hoist at x=0, flies to +x
Mesh gridY(int nu,int nv,const std::function<vec3(float,float)>&f);         // heightfield style, normals up
void snowAlong(Bin&b,int mat,const std::vector<vec3>&p,float w,float t,int seed=1); // pillow of snow riding on a spar / rail
void pole(Bin&b,int mat,vec3 a,vec3 c,float ra,float rb,int n=8);
Bin barrel(Ctx&,int col=0,bool snow=true); Bin crate(Ctx&,int seed,vec3 h); Bin fishBox(Ctx&,int seed); Bin lobsterPot(Ctx&,int seed); Bin bucket(Ctx&); Bin lantern(Ctx&,float power=4,bool lamp=true); Bin netHeap(Ctx&,int seed,float r,float h,int col); Bin netRack(Ctx&,int seed,float w,float h); Bin lifebuoy(Ctx&,float R=.34f); Bin anchor(Ctx&,float s); Bin buoy(Ctx&,int kind,int seed); Bin oar(Ctx&,float L); Bin float_(Ctx&,int seed); Bin bollard(Ctx&); Bin cargoSack(Ctx&,int seed); Bin logPile(Ctx&,int seed,float L,int rows,float r); Bin sled(Ctx&);
void window(Ctx&,Bin&b,const Xf&x,float w,float h,bool lit,int trim,float power=1,int nx=2,int ny=2,bool lamp=true); // framed pane on a wall plane facing +z
void porthole(Ctx&,Bin&b,const Xf&x,float r,bool lit,bool lamp=false);
// ---- hull.cpp
struct Hull { float L=6,B=1.9f,draft=.45f,free=.55f,sheerF=.45f,sheerA=.2f,rakeF=.7f,rakeA=.18f,transom=.55f,um=.45f,pfull=2.5f,flare=0,tumble=0; int strakes=7; bool clinker=true,dbl=false; float thick=.035f,wl=.05f,step=.018f,bilge=2.3f; int nu=26;
  float yk(float u)const,ys(float u)const,hb(float u,float v)const; vec3 pt(float u,float v,float side)const; vec3 nrm(float u,float v,float side)const; float uAtZ(float z)const{return clampf(z/L+.5f,0,1);} float vAtY(float u,float y)const{return clampf((y-yk(u))/(ys(u)-yk(u)),0,1);} };
struct HullPaint { int bottom,side,sheer,inner,rail,keel; int sheerN=1; int band=-1; int bandLo=0,bandHi=0; };
void hullShell(Bin&b,const Hull&h,const HullPaint&p,float innerTo=0/*v from which the inner skin is drawn*/);
void hullRail(Bin&b,const Hull&h,int mat,float w,float t,float dy=0,float out=0);
void hullRailS(const Hull&h,int mat,float w,float t); void boatSnow(Ctx&c,Bin&b,const SnowOpt&o); // snow-carrying top rail (queued) and the snow pass that adds it
void deck(Bin&b,const Hull&h,int mat,float below,float camber=.03f,float u0=0,float u1=1);
Bin rowboat(Ctx&,int seed,int col,bool dbl,bool snowed=true,bool crewless=true); Bin smack(Ctx&,int seed,int col); Bin nordland(Ctx&,int seed,int col); Bin ketchFisher(Ctx&,int seed,int col); Bin drifter(Ctx&,int seed,int col); Bin punt(Ctx&,int seed,int col); Bin wreckBoat(Ctx&);
void furled(Bin&b,Ctx&c,vec3 a,vec3 d,float r,int seed,int mat,float snow=.05f,int gaskets=0); // rolled sail lashed to a spar
void mastRig(Ctx&c,Bin&b,vec3 foot,float h,float r,vec3 lean=vec3(0));
void shrouds(Ctx&c,Bin&b,vec3 top,const std::vector<vec3>&feet,float r,float rat,float y0,float y1);
// ---- tallship.cpp / steam.cpp
Bin tallShip(Ctx&); Bin schooner(Ctx&,int seed,int col,float L,int masts); Bin paddler(Ctx&); Bin tug(Ctx&,int seed); Bin lighter(Ctx&,int seed,int cargo); Bin treeBarge(Ctx&); Bin launch(Ctx&,int seed);
// ---- pier.cpp
void quayWall(Ctx&); void pier(Ctx&,float x0,float z0,float x1,float z1,float w,float y,int seed,bool head,float dens=1); void dolphin(Ctx&,float x,float z,int seed); void pontoon(Ctx&,float x,float z,float yaw,float L,float w,int seed); void clutter(Ctx&,const std::string&k,float x,float y,float z,float yaw,int seed);
extern std::vector<std::array<float,6>> gDecks; // x0,z0,x1,z1,w,y of every timber deck
// ---- breakwater.cpp
void breakwater(Ctx&); void lighthouse(Ctx&,vec3 p);
// ---- ice.cpp
void iceFields(Ctx&); float iceCover(Ctx&,float x,float z); float iceLaneD(float x,float z); bool iceFast(float x,float z);
// ---- pack.cpp
typedef std::vector<vec2> Poly; struct Plate{Poly p;vec2 c;float A,R;uint32_t id;bool fixed;std::vector<uint8_t> cut;/* 1 = edge made by a fresh crack */int style=0;/* 1 harbour pancake, 2 thin dark ice */};
std::vector<Plate> crackSplit(const Plate&p,int cuts,float gap,float step); void addPlates(Ctx&,const std::vector<Plate>&,const std::vector<vec2>*ride,const char*name);
void packIce(Ctx&); bool packOcc(float x,float z); float packZone(float x,float z);
 void brash(Ctx&); void wake(Ctx&,float x,float z,float yaw,float len,float w,float amp,int seed); void solidIce(Ctx&);
// ---- critters.cpp
Bin gull(Ctx&,int pose); Bin swan(Ctx&,int pose); Bin duck(Ctx&,int seed); Bin seal(Ctx&,int pose);
int folk(Ctx&,int pose,int variant,float voxel); // cached villagers
}
