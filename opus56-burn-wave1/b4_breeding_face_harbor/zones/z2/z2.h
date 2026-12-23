// z2.h — west shore street: dressed-house grammar, landmark builders, ground amplifier, prop library
#pragma once
#include "amp.h"
#include <set>
#include <sstream>
#include <chrono>
namespace z2 {
enum RoofT{GABLE=0,EAVES=1,STEPPED=2,GAMBREL=3,HIP=4,HALFHIP=5,MANSARD=6,BELL=7};
enum WallT{PLASTER=0,CLAP=1,TIMBER=2,BRICK=3,STONE=4,PLANK=5};
struct HS { int seed=1; float w=7,d=9.5f; int floors=3; float gf=3.0f,fh=2.6f,pitch=52; int roof=0,wall=0; Lch col{.72f,.08f,60},trim{.90f,.018f,90},door{.42f,.08f,150},roofC{.45f,.06f,35},acc{.45f,.06f,40};
  float lit=.6f,snow=.26f,icicle=.5f,found=.9f,jet=0,pw=1; int shop=0,dormers=0,chim=1,lod=1,backLod=2; float hideS=0,hideN=0,expS=0,expN=0; bool tightS=false,tightN=false; std::string tok;
  bool has(const char*t)const{std::string a=" "+tok+" ",b=std::string(" ")+t+" ";return a.find(b)!=std::string::npos;} };
struct Info { float eave=0,ridge=0,zF=0,doorX=0,doorY=0; std::vector<std::array<float,5>> win; /*x y w h floor (front)*/ std::vector<vec3> chim; std::vector<float> oriels; };
Bin house(World&W,const HS&s,Info*inf=nullptr);            // origin = centre of the footprint, front +z, local -x = south neighbour when facing the harbour
// ---- parts
Mesh polySlab(const std::vector<vec3>&p,float th);          // thick coplanar polygon, UV in metres (u along the eave p0->p1, v up the slope)
Mesh beam(vec3 a,vec3 b,float w,float t,float bev=.008f);    // flat board from a to b lying in the xy plane facing +z (w = width in plane, t = thickness)
void chimney(World&W,Bin&R,Bin&b,vec3 p,float yb,float yt,int type,int seed,float sx=.34f,float sz=.28f);
void signArm(World&W,Bin&b,vec3 p,int kind,float len,Lch bracket={.3f,.02f,260});
void lantern(World&W,Bin&b,vec3 p,float s,float pw,int lod=0); // hanging square lantern, p = centre of the glass
void wallLantern(World&W,Bin&b,vec3 wall,float out,float s,float pw,int lod=0); // on a scrolled bracket, facing +z
void timberPanel(World&W,Bin&b,float x0,float x1,float y0,float y1,float z,int pat,int mat,float bw=.13f);
void flatWindow(World&W,Bin&b,const Xf&x,float w,float h,bool lit,Lch trim,int seed,float pw=1);  // lod2 window laid on a wall without a hole
Mesh archPanel(float x0,float x1,float y0,float y1,const std::vector<std::array<float,3>>&ar/*cx,halfw,spring*/,float th); // wall with round arches, centred on z=0
void sweepSnowClean(Bin&b,int snowMat,const std::function<float(vec3)>&mask,float depth); // sinks snow where mask>0 (bare tiles)
void garland(World&W,Bin&b,vec3 a,vec3 c,float sag,float r,int seed,bool lights=true);
void drain(World&W,Bin&b,float x,float z,float y0,float y1,int seed);
void quoins(World&W,Bin&b,float x,float z,float y0,float y1,int dir,int mat);
void flag(World&W,Bin&b,vec3 p,float len,float w,float h,Lch a,Lch c,int seed); // cloth banner hanging from a pole normal to the wall
void weathervane(World&W,Bin&b,vec3 p,int kind,float s=1);
// ---- landmarks (front +z, centred)
Bin marketHall(World&W); Bin oldInn(World&W); Bin fireHouse(World&W); Bin chapel(World&W); Bin windTower(World&W);
// ---- props
struct Lib { std::map<std::string,std::vector<int>> o; void build(World&W); int get(const std::string&n,int k=0)const{auto i=o.find(n);if(i==o.end()||i->second.empty()){printf("z2: no prop %s\n",n.c_str());return -1;}return i->second[(size_t)std::abs(k)%i->second.size()];} int num(const std::string&n)const{auto i=o.find(n);return i==o.end()?0:(int)i->second.size();} };
inline Xf at(float x,float y,float z,float ry=0,float s=1){Xf t=xfT({x,y,z})*xfR({0,1,0},ry);return s==1?t:t*xfS(s);}
inline Lch lc3(const std::vector<float>&v,size_t i){return {v[i],v[i+1],v[i+2]};}
// ---- ground
struct Rect { float cx,cz,hx,hz,a; float y=0; /*rotation about y*/ };
float rectDist(const Rect&r,float x,float z); // <0 inside
struct Trail { std::vector<vec2> p; float w; float dirt; };
struct Ground { World*W=nullptr; std::vector<Rect> houses; std::vector<Trail> trails; std::vector<std::array<float,4>> piles; /*x z r h*/ std::vector<std::array<float,4>> cuts; /*x0 z0 x1 z1 lowered (stairs)*/ 
  float base(float x,float z)const; float h(float x,float z)const; void emit(World&W); float trail(float x,float z)const; mutable std::vector<uint8_t> dummy; };
bool overlap(const Rect&a,const Rect&b,float gap);
}
