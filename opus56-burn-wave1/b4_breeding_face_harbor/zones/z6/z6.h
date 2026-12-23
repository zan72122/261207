// z6.h — zone 6 (mountains, forest, alpine villages, west hill, south shipyard, far shore). Shared helpers.
#pragma once
#include "world.h"
#include "amp.h"
#include <string>
namespace z6 {
// ---- ground of the *rendered* mesh (1 m core, 3 m middle ring sunk .25 m, 10.7 m far grid sunk 1.2 m)
float gy(const World&W,float x,float z);
vec3 gn(const World&W,float x,float z,float e=4);
inline float gslope(const World&W,float x,float z,float e=5){return std::acos(clampf(gn(W,x,z,e).y,-1,1))*180/PI;}
float gtop(const World&W,float x,float z); // gy plus the relief of the high-resolution rock faces
inline vec3 gp(const World&W,float x,float z,float up=0){return {x,gy(W,x,z)+up,z};}
// ---- occupancy raster: 0 free .. 1 blocked (roads, houses, fields)
struct Mask { float x0=-2700,z0=-4400,d=4;int nx=2090,nz=2100;std::vector<uint8_t> v;Mask():v((size_t)nx*nz,0){}
  float at(float x,float z)const{int i=(x-x0)/d,j=(z-z0)/d;return i<0||j<0||i>=nx||j>=nz?0.f:v[(size_t)j*nx+i]/255.f;}
  void put(float x,float z,float k){int i=(x-x0)/d,j=(z-z0)/d;if(i<0||j<0||i>=nx||j>=nz)return;uint8_t q=sat(k)*255;auto&o=v[(size_t)j*nx+i];if(q>o)o=q;}
  void disk(float x,float z,float r,float soft=6,float k=1){for(float b=z-r-soft;b<=z+r+soft;b+=d)for(float a=x-r-soft;a<=x+r+soft;a+=d){float l=length(vec2(a-x,b-z));put(a,b,k*(1-smooth(r,r+soft,l)));}}
  void field(float x,float z,float rx,float rz,float yaw,float rough=.35f,float k=1); // noisy ellipse clearing
  void path(const std::vector<vec3>&p,float r){for(size_t i=0;i+1<p.size();i++){float L=length(p[i+1]-p[i]);int n=1+L/3;for(int q=0;q<n;q++){vec3 c=mix(p[i],p[i+1],q/float(n));disk(c.x,c.z,r,2);}}}
};
extern Mask occ,open_; // occ: nothing may grow; open_: clearings (forest density falls, meadows/fields)
struct Protos; // prototype registry
struct HouseSet { std::vector<int> chalet,farm,barn,shed,stack,church,rack; std::map<int,vec2> half; /* footprint half sizes */ std::map<int,float> eave; std::vector<float> chaletR; };
struct Kitset { // object ids shared between files
  std::vector<int> dense,sparse,steep,mixed,bare,young,single,snag,stump,logs,edge,near; std::vector<float> nearH; // vegetation. near: fully modelled spruces for everything a camera can walk up to
  std::vector<int> crag,cragS,boulder,drift;                                        // rock
  HouseSet H; std::vector<int> folk,torch,kid; int post=-1,lantern=-1,sled=-1,sledWood=-1,cow=-1,bench=-1,cross=-1,woodpile=-1,well=-1,shrine=-1,cart=-1,horse=-1,gondola=-1,skier=-1;
};
extern Kitset K6;
// ---- placement helpers
Xf onGround(const World&W,float x,float z,float yaw,float s=1,float sink=0,float tilt=0); // tilt 0..1 = follow the slope
Xf shearOn(const World&W,float x,float z,float yaw,float s,float r);                      // groves: trunks stay vertical, base follows the slope
inline float hash1(int a,int b=0){return u2f(hashc(a*7919+17,b*104729+3));}
// ---- modules
void buildVegetationProtos(World&W); void buildRockProtos(World&W); void buildVillageProtos(World&W);
void seams(World&W); void naturalShores(World&W); void coastRibbons(World&W); void cliffs(World&W); void rockFaces(World&W); void iceFalls(World&W,const std::vector<LRow>&L);
void forests(World&W);
void lakeIce(World&W,float level,float x0,float z0,float x1,float z1,int seed,bool rink);
std::vector<vec3> route(const World&W,const std::vector<vec2>&way,float maxGrade=.16f); // least-cost road between way points (switchbacks appear by themselves)
void road(World&W,const std::vector<vec3>&p,float width,float dirt,int seed,bool walls=true,bool banks=true);
float throughRoad(vec2 a,vec2&b,float reach); void roadsSeal(); // nearest point on a through road; seal: what is registered so far are the through roads
std::vector<std::vector<vec3>> throughWithin(float x,float z,float R);
void roadsReset(); void roadJoin(float x,float z,float w); void roadsTie(World&W); void buildRoads(World&W);
float roadGap(float x,float z,float*w=nullptr); bool roadWithin(float x,float z,float d); float roadClear(float x,float z,float yaw,float hx,float hz); // metres to the nearest road edge
void hamlets(World&W,const std::vector<LRow>&L); void landmarks(World&W,const std::vector<LRow>&L,int pass); // pass 0 roads and big things, 1 after the hamlets: fields, fences, props
void onRoadLater(int obj,float x,float z,float yaw,vec4 ia); float roadY(const World&W,float x,float z); // surface of the finished road (or the ground)
vec2 footprint(const Bin&b); int houseObj(World&W,const Bin&b,bool reg=true); bool plotFree(float x,float z,float hx,float hz); void addPlot(float x,float z,float yaw,float hx,float hz);
bool findPlot(World&W,int obj,float&x,float&z,float yaw,float reach); // nearest spot whose outline is clear of every road and every other house
int dryMat(World&W); // dry-stone masonry
float plotGap(float x,float z); // metres to the outline of the nearest house (99 = none near)
bool seat(World&W,int obj,float x,float z,float yaw,float&y); // height of a house dug into the slope; false if the slope would bury it
void plotReport(); void shipyard(World&W,const std::vector<LRow>&L); void sea(World&W,const std::vector<LRow>&L);
Bin gableRoof(World&W,float w,float d,float eave,float pitch,int mat,float oe,float og,float snow,int seed,bool front=true); // roof slabs + snow, ridge along z
int rockMat(World&W); // zone-local cliff rock
int smallObj(World&W,const std::string&name,int variant); // props6.cpp: small things by name (-1 = unknown)
void iceCamp(World&W,float x,float z,float R,int seed); void iceLead(World&W,float x,float z,float yaw,float L,float wd,int seed); void netLine(World&W,vec2 A,vec2 B,int seed); void sealRaft(World&W,float x,float z,float R,int n,int seed);
void iceCake(Mesh&ice,Mesh&snow,Rng&r,vec3 c,float R,int n); // one drifting plate of old ice: worn corners, chipped edge, raised rim, drifts; large ones have cracked in two
// check.cpp: every opening is registered and tested against the finished building (use obj6/stat6 instead of W.object/W.addStatic for anything with openings)
void opening(Bin&b,const Xf&x,Bin unit,std::array<float,4> r,float z,int kind/*0 window 1 door 2 arch 3 open doorway*/,float side,bool loose); Bin makeWindowQ(World&W,float w,float h,int style,bool lit,Lch trim,int lod,float power,int seed,bool snow=true); Bin makeHouseQ(World&W,const HouseSpec&s);
int obj6(World&W,Bin b,const char*f=__builtin_FILE(),int l=__builtin_LINE()); void stat6(World&W,Bin b,const char*f=__builtin_FILE(),int l=__builtin_LINE()); void openingReport();
// rooms.cpp: cut openings with furnished rooms behind them, door ironwork, open arcades
Mesh frontOff(Mesh m,float z); Mesh boxHoled(vec3 c,vec3 h,const std::vector<std::array<float,4>>&H); void boardDoor(World&W,Bin&b,const Xf&x,float w,float h,int leaf=-1,bool reg=true);
void room(World&W,Bin&b,const Xf&x,std::array<float,4> o,float rx0,float rx1,float top,float dp,int kind,int seed,float I); void arcadeWall(World&W,Bin&b,const Xf&x,float x0,float x1,int m,float w,float h,float y0,float yt,int wall,int stone,float glow=4);
int hayMat(World&W); // straw with visible strands
bool inCouloir(float x,float z); // snow gully of the high-resolution faces
}
