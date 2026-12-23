// z3.h — shared toolkit of zone 3 (north quay, old-town hill, church, north-west farms)
#pragma once
#include "../../src/amp.h"
namespace z3 {
// ---------------------------------------------------------------- flat-shaded builders (UV in metres unless noted)
void Q(Mesh&m,vec3 a,vec3 b,vec3 c,vec3 d);                       // quad a-b-c-d, u along a->b, v along a->d
void TRI(Mesh&m,vec3 a,vec3 b,vec3 c);
Mesh pyr(int n,float r0,float y0,float r1,float y1,float ph=0,bool cap=false); // n-gon frustum, flat faces, ph = phase in radians
Mesh roofQuad(vec3 e0,vec3 e1,vec3 r1,vec3 r0,float th=.14f);     // roof plane eave e0->e1, ridge r0->r1 (may degenerate to a triangle)
Mesh boxR(vec3 c,vec3 h);                                         // box alias
struct AH { float cx,w,y0,ys; int kind=2; };                       // wall opening: centre, width, sill, springing; kind 0 flat 1 round 2 pointed
float archTop(const AH&h,float x);  float archPeak(const AH&h);
Mesh archWall(float x0,float x1,float yb,const std::function<float(float)>&top,const std::vector<float>&brk,const std::vector<AH>&H,float rev,float z);
Mesh archPane(const AH&h,float z);                                 // UV 0..1
Mesh archTrim(const AH&h,float z,float t,float e,bool sill=true);  // raised moulding round an opening
void stained(World&W,Bin&b,const AH&h,float z,int seed,float power=1.2f); // coloured leaded glass + stone mullions
void roseWindow(World&W,Bin&b,vec3 c,float R,int seed,int stoneM,float power=1.3f); // faces +z
void chimney(World&W,Bin&b,vec3 p,float h,int seed,bool soot=true);// p = where it leaves the roof
Mesh heap(float lx,float h,float lz,int seed,int n=10);            // shovelled snow heap on y=0
Mesh trodden(vec3 a,vec3 b,float w,int seed,float dirt=.5f);       // thin beaten track on flat ground
void stairsLite(World&W,Bin&b,vec3 lo,vec3 hi,float w,int mat,bool walls,int seed); // ~60 tris per step, world/any space
Bin smallBoat(World&W,int seed,Lch hull,bool upturned,bool snow=true);
struct Melt { vec3 p; float r; };
float smax(float a,float b,float k); // rounded union
void carveShape(World&W,Bin&b,float th,float w,float lip,const std::function<float(vec3)>&sd); // opens the snow where sd(p)>0; w = rounding width, lip = rim height as a share of th
void carveSnow(World&W,Bin&b,float eaveY,float th,bool ridgeZ,float hw,float hd,const std::vector<Melt>&hot,float slide,int seed,bool drop=true); // heat rings round chimneys, avalanched strips along the eaves + the heaps they left
Bin winFlat(World&W,float w,float h,int style,bool lit,Lch trim,int lod,float power,int seed,bool snowSill=true); // surface-mounted window for walls without openings (same arguments as makeWindow)
void laneRoad(World&W,const Path&p,const RoadOpt&o,const char*src="lane",int f0=-1,int f1=-1); // snowRoad with both open ends feathered into the ground
// paths.cpp: strips are collected, their ends are finished together. f0/f1: -1 decide, 0 thin out under the snow, 1 meets something, 2 leave as built
void pathsReset();void finishPaths(World&W);void checkPanes(World&W,size_t firstObj);
void addAnchor(vec3 a,vec3 b,float hw);                            // stair flight or door step: an end inside it counts as arrived
void addStrip(const Mesh&m,int K,float w,std::function<float(float,float)> ground,const char*src,int f0=-1,int f1=-1,float lift=.05f,bool conform=false,bool target=true); // K vertices across, rows from start to end
void trod(std::function<float(float,float)> ground,vec3 a,vec3 b,float w,int seed,float dirt,float lift,const char*src,int f0=-1,int f1=-1,bool target=true);
float doorAt(World&W,const Bin&b,Lch col,float hd,float gf);       // local x of the front door of a makeHouse bin
void thinWindowLamps(Bin&b); // one lamp for every two glowing windows, same total light
void lampSmall(World&W,Bin&b,vec3 p,float power=2.5f);             // hand/wall lantern
// ---------------------------------------------------------------- the town registry
struct OBB { vec2 c,u; float hw,hd; int tag=0; };                  // u = unit local x axis on the xz plane
struct Disc { float x,z,r; };
struct Street { Path p; float w; int level; };
struct Town {
  World&W; std::vector<OBB> occ; std::vector<Disc> road; std::vector<Street> st; std::vector<std::vector<int>> gR,gO; int houses=0,people=0,trees=0,props=0;
  explicit Town(World&w);
  void addOcc(vec2 c,float ang,float hw,float hd,int tag=0);        // ang: facing angle (front +z -> (sin,cos))
  void addRoad(const Path&p,float halfw);
  bool free(const OBB&b,float grow=0,bool roads=true)const;
  bool freePt(float x,float z,float r,bool roads=true)const;
  float h(float x,float z)const{return W.T.h(x,z);}
  float hs(float x,float z)const;                                    // smoothed ground
  float hmin(const OBB&b)const; float hmax(const OBB&b)const;
};
bool obbHit(const OBB&a,const OBB&b,float grow);
inline Xf pose(vec3 p,float ang,float s=1){return xfT(p)*xfR({0,1,0},ang)*xfS(s);}
inline vec2 fdir(float a){return {std::sin(a),std::cos(a)};}
// ---------------------------------------------------------------- prototypes shared by all blocks
struct Props { int lampPost,lampPost2,barrel,barrels,crates,sacks,wood,woodBig,sled,logSledge,cart,wagon,bench,snowman,well,stall[4],xmas,boatUp,boatDown,netRack,coil,shrub[3],hay,hives,birdhouse,laundry,bollard,buckets,shovel,skis,hen,hesje,ladder,crane,fishRack,wheelbarrow,trough,kicksled,signpost,heapS[4],conA[8],conB[6],conC[5],bareA[6],bareB[6],rock[4],vil[18],kid[6],kidSled,adultLantern[4],horse,sleigh,gardenWall,picket[4],conD[4],conG[7],hayV[3],hesjeV[3]; };
Props makeProps(World&W);
// ---------------------------------------------------------------- blocks
void buildChurch(Town&T,Props&P,const std::vector<LRow>&L);
void buildQuay(Town&T,Props&P,const std::vector<LRow>&L);
void buildHill(Town&T,Props&P,const std::vector<LRow>&L);
void buildFarms(Town&T,Props&P,const std::vector<LRow>&L);
void reserve(Town&T,const std::vector<LRow>&L);                      // keep-outs of the landmarks, before the streets are laid
const LRow*row(const std::vector<LRow>&L,const char*k,int i=0);
Lch wallColour(Rng&r); // coordinated Nordic palette
}
