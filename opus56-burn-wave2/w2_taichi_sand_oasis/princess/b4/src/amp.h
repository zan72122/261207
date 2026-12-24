// amp.h — procedural amplifiers: snow accumulation, spline sweeps, facade/tree grammars, ray-cast scattering, erosion
#pragma once
#include "world.h"
// ---- erosion (used by terrain.cpp)
void erodeHydraulic(std::vector<float>&g,int n,int drops,uint32_t seed); void erodeThermal(std::vector<float>&g,int n,float cell,float talusDeg,int it);
void buildTerrainMeshes(World&W);
// ---- primitives
Mesh box(vec3 c,vec3 half);                                     // sharp box (12 tris)
Mesh bbox(vec3 c,vec3 half,float bevel);                        // chamfered box (cheap 1-step bevel) – prefer this near the camera
Mesh prism(const std::vector<vec2>&poly,float z0,float z1);     // extrude a CCW xy polygon (convex or star-shaped around its centroid) along z
Mesh cyl(vec3 a,vec3 b,float ra,float rb,int n=12,bool caps=true);
Mesh ball(vec3 c,vec3 r,int n=12);                              // ellipsoid
Mesh sheet(vec3 o,vec3 u,vec3 v,int nu=1,int nv=1);             // quad with UV in 0..1, normal = cross(u,v)
Mesh tube(const std::vector<vec3>&path,float r,int nv=8,int nu=0);  // round tube along catmull path
Mesh rope(vec3 a,vec3 b,float sag,float r,int nu=16);           // catenary
std::vector<vec3> catenary(vec3 a,vec3 b,float sag,int n);
void bendX(Mesh&m,const std::function<vec3(vec3)>&f);           // free-form deform + renormal
// ---- (1) snow accumulation: rasterise top-down, pillow profile, rounded lip. Works on any mesh in its local space (+y up)
struct SnowOpt { float cell=.08f,thick=.22f,edge=.30f/*rounding width*/,overhang=.05f,maxSlope=58/*deg*/,step=.25f/*height jump that breaks the blanket*/,patch=0/*0..1 bare patches*/,drift=.5f/*extra depth against walls*/;int seed=1;int smooth=3; };
Mesh snowCap(const std::vector<const Mesh*>&src,const SnowOpt&o=SnowOpt());
Mesh snowCap(const Bin&b,const SnowOpt&o=SnowOpt());
void addSnow(World&W,Bin&b,const SnowOpt&o=SnowOpt());          // snowCap over everything in the bin, merged with K.snow()
void icicles(World&W,Bin&b,vec3 a,vec3 c,float maxLen=.5f,float density=9/*per m*/,int seed=1,bool clear=false); // hang along the edge a->c
// ---- (2) paths / spline sweeps
struct Path { std::vector<vec3> c; std::vector<float> s; float L=0; explicit Path(std::vector<vec3> pts,int sub=16); vec3 at(float dist)const; vec3 dir(float dist)const; };
void along(const Path&p,float spacing,const std::function<void(vec3 pos,vec3 dir,int i)>&f,float start=0);
Mesh sweepProfile(const Path&p,const std::vector<vec2>&prof/*x=right of travel,y=up*/,float step=.5f,bool closed=false,bool vertical=true); // UV: u=metres along, v=metres around
struct RoadOpt { float width=3,bank=.28f/*side snow bank height*/,step=.5f,lift=.03f,rut=.03f;int seed=1;float dirt=.45f; };
void snowRoad(World&W,Bin&out,const Path&p,const RoadOpt&o=RoadOpt()); // trodden road/lane following the terrain, with ruts and banks (world space)
void stairs(World&W,Bin&out,vec3 a,vec3 b,float width,int stepMat,float rise=.17f); // stone steps from a (low) to b (high), snow on treads, side walls
void stoneWall(World&W,Bin&out,const Path&p,float h,float t,int mat,bool snowTop=true,float below=1.2f);
void fence(World&W,Bin&out,const Path&p,float h=1.0f,int mat=-1,float spacing=1.6f);  // post-and-rail, snow on rails
void lightString(World&W,Bin&out,vec3 a,vec3 b,float sag,float spacing=.45f,float bulb=.028f,float power=1.f,int lampEvery=3); // warm bulbs on a cable
// ---- (3) ray-cast scattering
struct Caster { struct Impl; std::shared_ptr<Impl> I; Caster(); void add(const Mesh&m,int tag=0,const Xf&x=Xf()); void addObj(World&W,int obj,const Xf&x,int tag=0); void addTerrain(World&W,float x0,float z0,float x1,float z1,float cell=2); void commit();
  bool ray(vec3 o,vec3 d,float tmax,vec3&p,vec3&n,int&tag)const; bool down(float x,float z,float yTop,vec3&p,vec3&n,int&tag)const{return ray({x,yTop,z},{0,-1,0},1e4f,p,n,tag);} bool hit(vec3 o,vec3 d,float tmax)const; };
std::vector<vec2> poisson(float x0,float z0,float x1,float z1,float minDist,const std::function<float(float,float)>&density/*0..1*/,int seed,int maxN=2000000); // blue-noise scatter with a density field
// ---- (4) grammars
struct HouseSpec { int seed=1; float w=6.5f,d=9; int floors=3; float gf=3.0f,fh=2.6f,pitch=52;
  enum Roof{GABLE_FRONT,EAVES_FRONT,STEPPED,GAMBREL,HIP} roof=GABLE_FRONT; enum Wall{PLASTER,CLAPBOARD,TIMBER,BRICK,STONE,PLANK} wall=PLASTER;
  Lch col{.72f,.08f,60},trim{.90f,.015f,90},door{.42f,.08f,150},roofC{.45f,.06f,35}; float lit=.65f/*share of lit windows*/; int shop=0/*1: shopfront with goods, awning, sign*/; bool doorLamp=true,wreath=false,sides=true,back=true,shutters=false,balcony=false; int dormers=0,chimneys=1; float foundation=1.2f/*stone base going down*/; float snow=.26f,icicle=.5f,winPower=1.0f; int lod=1;/*0 near (modelled rooms behind glass), 1 mid, 2 far (~2-4k tris), 3 tiny (~300 tris)*/ };
Bin makeHouse(World&W,const HouseSpec&s);                        // footprint centred at origin, front = +z, ground y=0
Bin makeWindow(World&W,float w,float h,int style,bool lit,Lch trim,int lod,float power,int seed,bool snowSill=true); // origin = centre of the opening on the wall plane, faces +z
Mesh wallPanel(float x0,float x1,float yb,const std::function<float(float)>&top,const std::vector<float>&brk,const std::vector<std::array<float,4>>&holes,float reveal,float z,bool boards); // wall in the xy plane at z facing +z, with holes {x0,y0,x1,y1}; top = roofline
Bin makeConifer(World&W,int seed,float h,int lod,float snow=.75f);   // lod0 needles as geometry ~60k tris, lod1 ~6k, lod2 ~500, lod3 ~90 (for 100k+ instances)
Bin makeBareTree(World&W,int seed,float h,int lod,float snow=.7f);   // recursive branching, snow lying on the limbs
Bin makeRock(World&W,int seed,vec3 r,float snow=.2f);
struct Villager { int seed=1; float h=1.68f; int pose=0/*0 stand,1 walk,2 carry crate,3 push/pull (arms forward),4 wave,5 sit*/; bool skirt=false; Lch coat{.45f,.10f,20},hat{.55f,.12f,40},scarf{.65f,.14f,60},legs{.32f,.03f,260}; float voxel=.016f; };
Bin makeVillager(World&W,const Villager&v);                      // background townsfolk in winter coats (>= 8 m from any delivery camera)
Bin makeLampPost(World&W,int seed,float h=3.6f,float power=16,int lod=0); // cast-iron street lantern with snow cap, includes its lamp
Mesh meshFast(const SDF&f,vec3 lo,vec3 hi,float vox);           // SDF -> mesh
Mesh loft(int nu,int nv,const std::function<vec3(float,float)>&f,bool closedV=false,bool thick=false); // general parametric surface (hulls, sails); normals from geometry
Bin decimateNote();                                              // (documentation only)
