// common.h — Z1 (quay paving, winter market, cargo yard, square behind the camera): shared helpers
#pragma once
#include "amp.h"
namespace z1 {
inline Xf at(float x,float y,float z,float yaw=0,float s=1){return xfT({x,y,z})*xfR({0,1,0},yaw)*xfS(s);}
inline Xf at(vec3 p,float yaw=0,float s=1){return at(p.x,p.y,p.z,yaw,s);}
constexpr float DEG=PI/180;
// ---- custom materials (registered once, OKLCH authored)
void dustK(const Hit&h,Surf&s,float amt);
int woodG(World&W,Lch c,float dust=.4f);           // timber: grain along UV.u (metres), A.x = per-board random
int granite(World&W,Lch c,float dust=.35f);        // speckled dressed granite
int cobbleWet(World&W,Lch c,float size,float dust);
int glaze(World&W,Lch c,float rough=.12f);         // glazed / candied / waxed surface, no snow dust
int crust(World&W,Lch c);                          // baked crust, flour-dusted
int glassJar(World&W,Lch c);                       // tinted thin glass
int trodSnow(World&W); int iceGlow(World&W); int snowGlow(World&W);
int knit(World&W,Lch c,Lch c2,float stripe);       // chunky knit wool, stripes along object y
// ---- timber & small solids
Mesh beam(vec3 a,vec3 b,float w,float h,float rnd,float bev=.006f,vec3 up=vec3(0,1,0)); // squared timber a->b, UV.u along it
void board(World&W,Bin&b,int mat,vec3 a,vec3 c,float w,float h,Rng&r,float bev=.005f,vec3 up=vec3(0,1,0));
void planksX(World&W,Bin&b,int mat,float x0,float x1,float y0,float y1,float z,float t,float bw,Rng&r,bool vertical=true); // plank panel in the xy plane
Mesh torus(vec3 c,vec3 n,float R,float r,int nu=20,int nv=8);
Mesh coilRope(float r0,float r1,int turns,int layers,float r,uint32_t seed);
Bin firSprig(World&W,int seed,float len,float snow=.7f);          // flat fir twig
void garland(World&W,Bin&b,const std::vector<vec3>&path,float r,int seed,bool berries=true,float dens=1);
void bow(World&W,Bin&b,vec3 c,float s,int mat,float yaw=0);
void lantern(World&W,Bin&b,vec3 top,float s,float power,bool lamp=true); // hanging glass lantern
void bulbLine(World&W,Bin&b,const std::vector<vec3>&path,float sp,float power,int lampEvery,int seed);
Bin crate(World&W,int seed,float w,float h,float d,bool open);
Bin barrel(World&W,int seed,float h,float r,bool snow=true);
Bin basket(World&W,int seed,float r,float h,bool handle);
Bin firewood(World&W,int seed,float len,float h,float logL);
// ---- ground
struct Ground; extern Ground*G;
struct GS{float stone,trod,fresh,dirt,scuff=0;float top()const{return std::max(stone,std::max(trod,fresh));}};
struct Ground {
  struct St{int t;vec2 a,b,d;float L,W,dep,rim,e,r;int side;}; std::vector<St> st; std::vector<std::vector<uint32_t>> hs;
  struct Cap{vec2 a,b;float hw,in;}; std::vector<Cap> lanes; struct Bank{std::vector<vec2> p;float h,w;uint32_t seed;}; std::vector<Bank> banks;
  struct Rect{vec2 c;float hx,hz,ca,sa,amt;}; std::vector<Rect> shel; std::vector<vec2> trail; /* princess trail points */ struct Drag{std::vector<vec2> p;float hw,dep,x0,x1,z0,z1;}; std::vector<Drag> drags; // bands pressed smooth by toboggans and shovel blades
  std::vector<std::vector<uint32_t>> bl,bb,bs; // z buckets
  void lane(vec2 a,vec2 b,float hw,float in){lanes.push_back({a,b,hw,in});}
  void bank(std::vector<vec2> p,float h,float w,uint32_t seed){banks.push_back({std::move(p),h,w,seed});}
  void shelter(float x,float z,float hx,float hz,float yaw,float amt=1){shel.push_back({{x,z},hx,hz,std::cos(yaw),std::sin(yaw),amt});}
  void boot(vec2 p,vec2 dir,int side,float L,float W,float dep,float rim=.25f,float e=.007f);
  void rut(vec2 a,vec2 b,float hw,float dep,float rim=.2f,float e=.012f);
  void paw(vec2 p,vec2 dir,float s,float dep);
  void melt(vec2 p,float r);
  void mound(vec2 p,float r,float h);
  int walk(const Path&p,float stride,float gauge,float L,float W,float dep,uint32_t seed,float jitter=.02f,float e=.007f); // prints along a path, returns count
  void finish(); GS eval(float x,float z,float cell)const; float y(float x,float z)const{return eval(x,z,.03f).top();}
  float traffic(float x,float z)const;
};
void buildPaving(World&W);
// ---- parts
void buildQuayEdge(World&W,const std::vector<LRow>&L);
Bin makeStall(World&W,int kind,int roof,float w,float d,int seed,int lod);
constexpr int NKIND=13;
struct Person{int seed=1;float h=1.68f;int pose=0;int outfit=0;int hat=0;bool female=false,apron=false,beard=false;Lch coat{.45f,.10f,20},low{.32f,.03f,260},hatc{.55f,.12f,40},scarf{.65f,.14f,60};float look=0,tilt=0;int hold=0;float vox=.014f;};
Bin makePerson(World&W,const Person&p);
Bin lanternBin(World&W,float s,float power);
Bin makeDog(World&W,int seed,int pose,Lch c,Lch c2); Bin makeCat(World&W,int pose,Lch c,Lch c2); Bin makeBird(World&W,int kind,int seed);
Bin xmasTree(World&W,float h); Bin chestnutCart(World&W); Bin sledge(World&W,int seed,int load); Bin barrow(World&W,int seed,int load); Bin cart2(World&W,int seed,int load);
Bin bench(World&W,int seed,float w); Bin snowman(World&W,int stage); Bin waitingHut(World&W); Bin noticeBoard(World&W); Bin crane(World&W); Bin fishRack(World&W,int seed); Bin brazier(World&W,int seed);
Bin netPile(World&W,int seed); Bin iceLantern(World&W,int seed); Bin snowLantern(World&W,int seed); Bin boatUp(World&W,int seed); Bin lobsterPot(World&W); Bin sack(World&W,int seed,bool lying=false); Bin fishBox(World&W,int seed); Bin milkCan(World&W); Bin shovel(World&W); Bin broom(World&W); Bin mitten(World&W,float vx=.0032f); Bin skis(World&W,int seed); Bin gifts(World&W,int seed); Bin planter(World&W,int seed); Bin anchor(World&W); Bin buoys(World&W,int seed); Bin dogSled(World&W); Bin timberPile(World&W,int seed);
Bin canvasRoll(World&W,int seed); Bin saltStack(World&W,int seed); Bin iceBench(World&W,int seed); Bin handTruck(World&W,int seed); Bin kickSled(World&W,int seed); Bin tagCrate(World&W,int seed); Bin creel(World&W,int seed); Bin pigeon(World&W,int seed); // cargo.cpp
}
