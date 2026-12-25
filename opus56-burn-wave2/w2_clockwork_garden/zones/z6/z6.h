// z6.h — shared helpers of zone 6: rendered ground, occupancy mask, prototype library, terraces, aqueducts, basins, fields, villages
#pragma once
#include "garden.h"
#include <chrono>
namespace z6 {
using std::vector; using std::string;
extern World* gW; extern vector<LRow> L; extern uint64_t gSeed;
double now();
// ---- layout access
const LRow* row(const string&k,int nth=0); vector<const LRow*> rows(const string&k);
// ---- ground as it is really rendered (1 m, 4 m or 11.3 m triangles) and occupancy
float gy(float x,float z); inline vec3 gp(float x,float z,float up=0){return {x,gy(x,z)+up,z};}
float slopeAt(float x,float z,float e=4); // degrees
enum Occ:uint8_t{FREE=0,ROAD=1,BLDG=2,FIELD=3,WATER=4,RESV=5,WOOD=6};
uint8_t occ(float x,float z); void occDisc(vec2 c,float r,uint8_t v); void occRect(vec2 c,vec2 h,float rot,uint8_t v); void occPath(const vector<vec2>&p,float hw,uint8_t v); void occPoly(const vector<vec2>&p,uint8_t v); bool gravel(float x,float z); bool freeRect(vec2 c,vec2 h,float rot); bool freeDisc(vec2 c,float r);
bool mine(float x,float z); // the area of this zone
bool inPoly(const vector<vec2>&p,vec2 q);
// ---- prototypes
struct HP{vec2 lo,hi;/* true outline with eaves and chimneys */int o;float w,d,h;vec3 door{0,1.1f,0};float dw=.95f;int id=0,shape=0,roofc=0;}; // house prototype with footprint
struct Lib{ vector<int> tr1,tr2,trB,co1,co2,co3,clR,clC,clM,bush1,bush2,blos2; vector<HP> h1,h2,h3; int rice=0,tuft[3]={0,0,0},lotus=0,reed=0,iris=0,rock[5]={0,0,0,0,0}; };
extern Lib B; void buildLib(); Bin conifer(World&W,int seed,float h,int kind,Lch lc,int lod);
int fl(FlowerKind k,Lch c,int lod=2,float open=1,float r=.6f);
Xf at(float x,float z,float yaw,float s=1,float up=0); Xf atP(vec3 p,float yaw,float s=1);
inline float yawTo(vec2 d){return std::atan2(d.x,d.y);} // +z local -> d (x,z)
int treeNear(Rng&r); int leafy(Rng&r,float x,float z,int lod); extern vector<vec4> gView; bool blocksView(float x,float z,float top); /* sight lines from the garden to the wheels (x,z,y of the hub, radius) */ void putTree(int o,float x,float z,Rng&r,float s0=.8f,float s1=1.25f);
// ---- small props (prototypes by name)
int prop(const string&n); extern const vector<string> kProps;
// ---- structures
void road(const vector<vec2>&p,float w,int kind=0);                     // painted gravel plus, outside the painted area, a draped ribbon
void lowWall(const vector<vec2>&p,float h,float t,Lch c);
void hedgeRow(const vector<vec2>&p,float h,Rng&r,float treeEvery=18);
void basin(const string&id,vec2 c,float yaw,float hx,float hz,float wl,float top,float floorY,float dry,Lch st); // masonry pool; dry = height of the wet band above the water
void aqueduct(const vector<vec3>&bed,float width,Lch st,float seg=5.f); // arches below a channel bed
int cropUnit(int type,int tint,int lod,int var); int cropLod(vec3 p); float airDist(vec3 p); void plantRow(vec2 a,vec2 e,int type,int tint,float wScale,Rng&r,int lod,const std::function<float(vec2)>&ground,float skip,float tone=0,float heightScale=1,bool guard=false);
struct Field{vector<vec2> poly;int type;float rot;}; void field(Bin&b,const Field&f,Rng&r); void fieldQuilt(const vector<vec2>&poly,float area,int seed,float hedge,const vector<int>&types,const string&id);
// ---- exact clearances of houses (keep.cpp)
struct Obb{vec2 c,h;float yaw;}; struct HouseAt{string id;vec2 c;float yaw,y;const HP*h;float sc=1;}; Obb houseBox(const HouseAt&h);
void keepClear(); void keepPath(const string&kind,const vector<vec2>&p,float hw); void keepBox(const string&kind,vec2 c,vec2 h,float yaw); void keepPoly(const string&kind,const vector<vec2>&p); void keepHouse(const HouseAt&h); string houseHit(const HouseAt&h); bool houseInPoly(const vector<vec2>&p); bool houseNear(vec2 p,float m); void houseAudit();
// ---- ground care
struct Way{vector<vec2> p;float w;}; vector<Way>&ways(); vector<Way>&streams(); void groundStart(); void reserveWays(bool west); void gradeWay(const vector<vec2>&p,float w); void softPad(vec2 c,vec2 hf,float rot,float y,float bmin=2.4f); void relax(float x0,float z0,float x1,float z1,int it=60); void footpath(vec2 a,vec2 b,float bend,float w=1.2f); void bridgesOverStreams(); void latePaths(size_t first); void dressRock(float x0,float z0,float x1,float z1,int seed,float dens=1); void railFence(const vector<vec2>&p); void plot(const string&id,int kind,const vector<vec2>&poly,float rot,int seed);
struct TerrSpec{vec2 O;float ax,az;float u0,u1;float yTop;int n;float step;int seed;string id;std::function<int(int,int,float)> cell;Lch stone;int lod=1;int falls=0;}; void terraces(const TerrSpec&t);
struct Placed{vec2 p;int id,shape,roofc;}; vector<Placed>&placed(); // every house so far: neighbours must differ
void village(const string&id,const vector<vec2>&lane,float roadW,const vector<HP>&hs,int seed,float gap,float setback,int maxN,int props,bool paintRoad=true,float maxSlope=34);
void doorNote(const string&id,const HP&h,vec3 base,float yaw); // door entry with its hinge line in world space
void person(float x,float z,float yaw,int seed,int pose); void personP(vec3 p,float yaw,int seed,int pose);
// ---- mechanism helpers
struct Wheel{int shaft,gear;vec3 c;float R,w;float top;int rise;vec2 B;double t0,spill;}; // top = bed level of its trough; rise = +1 when the +B side goes up
Wheel wheelOn(const string&id,int pinion,int side,float yAxis,float R,float w,int nb,int zw,float waterY,GearStyle gs,Lch wood,int front,int lod=1); // front +1: wheel lies on the -A side of its gear
void wheelPiers(const Wheel&w,float footY,Lch st,int lod=1);
void lineBearings(const string&prefix,float spacing,Lch st,float skip0=1.5f); void pierAt(int sh,double off,Lch st,int lod=1);
Water channelOf(const Wheel&w,const vector<vec3>&bed,float width,const string&name);
// ---- sectors
void terrainWest(); void buildWest(); void terrainEast(); void buildEast(); void terrainSouth(); void buildSouth(); void buildOuter();
}
