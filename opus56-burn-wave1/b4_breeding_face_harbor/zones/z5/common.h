// common.h — Z5 (castle headland): shared masonry / roof / snow builders. All local frames: +y up, front = +z.
#pragma once
#include "amp.h"
namespace z5 {
struct Win { float x,y,w,h; int type=2; float lit=1; bool lamp=false; float turn=0; };        // x = position along the wall (or arc length on a drum), y = sill height, h = total height
enum { SLIT=0, RECT=1, ROUND=2, POINT=3, OCULUS=4, STAIN=5, DOOR=6 /*open arch, no glass*/ };
struct Mats { int stone,dress,dark,brick,slate,green,snow,wood,beam,iron,gold,red,blue,cream,ice,pane,plast,trod,rock; void init(World&W); };
struct Way{Mesh m;int J=0,mat=0;std::vector<vec3> c;float hw=0,ht=0;std::string nm;};           // one road / path mesh: rows of J vertices around the centre points c; hw = trodden half width, ht = half width of the mesh
struct WayJob{std::vector<vec3> p;float w0,w1;bool tA,tB;int seed;float dirt,bank;std::string nm;};
struct Shared { World*W=nullptr; std::vector<Way> ways; std::vector<WayJob> jobs; std::vector<std::array<vec3,2>> flights; int rimN=0,rimHi=0; /* self-check counters, printed by finishWays */ Mats M; Caster ground; bool groundReady=false; // ground = terrain + modelled cliff (tag 1) ; filled by the cliff builder
  std::vector<vec3> road; float roadW=2.7f; std::vector<vec3> rail1,rail2; std::vector<LRow> L; std::vector<std::array<float,3>> keep; /* x,z,r: do not scatter here */
  struct Pad{float x,z,a,hw,hd,y,ex;int style;}; std::vector<Pad> pads; std::vector<vec3> lanes; /* x, half width, z : roads the pads must not bury */ Caster padC; bool padReady=false;
  float g0(float x,float z)const{vec3 p,n;int t;if(groundReady&&ground.down(x,z,160,p,n,t))return p.y;return W->T.h(x,z);}      // ground without the house pads
  float gy(float x,float z)const{float g=g0(x,z);vec3 p,n;int t;if(padReady&&padC.down(x,z,160,p,n,t)&&p.y>g&&p.y<g+6)g=p.y;return g;}
  // the ground as it is drawn (1 m terrain triangles, not the 2 m cells of the placement caster): used where a thin sheet must lie on it or end under it
  float rt(float x,float z)const{float i=std::floor(x),j=std::floor(z),u=x-i,v=z-j,a=W->T.h(i,j),e=W->T.h(i+1,j+1);if(v>=u){float f=W->T.h(i,j+1);return a+(f-a)*v+(e-f)*u;}float b=W->T.h(i+1,j);return a+(b-a)*u+(e-b)*v;}
  float g0v(float x,float z)const{float r=rt(x,z);vec3 p,n;int t;if(groundReady&&ground.down(x,z,160,p,n,t)&&t!=-1)return std::max(r,p.y);return r;}
  float gv(float x,float z)const{float g=g0v(x,z);vec3 p,n;int t;if(padReady&&padC.down(x,z,160,p,n,t)&&p.y>g&&p.y<g+6)g=p.y;return g;}
  Caster vis; /* everything that hides the terrain, as drawn: rock 1, snow sheets 2, roads 5 (committed by coverSteep) */ std::vector<vec4> shoreR; /* x, size, z, height of the centre of every rock at the waterline */ std::vector<vec3> floeP; /* x, radius, z */ std::vector<int> oRock,oFloe; std::vector<vec3> piers; /* x, z, clear radius of every viaduct pier */
  // yard around the huts of the cape ("cabin x z a y", "yard x z a halfW halfD"): 0 within 4 m of the walls (6 m before the door), 1 outside; rock and boulders keep out
  float hutClear(float x,float z)const{float v=1;for(auto&q:L){bool c=q.k=="cabin"&&q.v.size()>3,y=q.k=="yard";if(!c&&!y)continue;float dx=x-q.v[0],dz=z-q.v[1];if(dx*dx+dz*dz>400)continue;float a=q.v[2],hw=c?2.9f:q.v[3],hd=c?3.6f:q.v[4],u=std::fabs(dx*std::cos(a)-dz*std::sin(a))-hw,w=dx*std::sin(a)+dz*std::cos(a);w=w>0?w-hd-2:-w-hd;v=std::min(v,smooth(4.2f,6.8f,length(vec2(std::max(u,0.f),std::max(w,0.f)))));}return v;}
  bool blocked(float x,float z,float pad=0)const{for(auto&k:keep)if(sqr(x-k[0])+sqr(z-k[1])<sqr(k[2]+pad))return true;return false;} };
inline Xf yaw(float a){return xfR({0,1,0},a);}
inline Xf at(vec3 p,float a=0){return xfT(p)*yaw(a);}
void Q(Mesh&m,vec3 a,vec3 b,vec3 c,vec3 d);                                  // flat quad, ccw from the front, uv in metres
Mesh roofPatch(vec3 a,vec3 b,vec3 c,vec3 d,int nu,int nv);                   // a,b = eave left/right, c,d = top right/left; shared vertices, uv metres
Mesh coneRoof(float r,float h,float flare,int nu,int nv,float y0=0);         // bell-cast cone, uv metres
Mesh snowCling(const Mesh&m,int seed,float cover,float thick,float scale=.35f,vec3 lee=vec3(0)); // wind-packed patches with tapering edges on steep surfaces
Mesh snowPad(vec3 c,float hw,float hd,float t,int seed=0);                   // small pillow lying on a flat top (c = centre of the top face)
Mesh snowSill(vec3 a,vec3 b,float depth,float t);                            // long pillow along an edge (outer edge a->b, depth towards the left of a->b)
void windowUnit(World&W,Mats&M,Bin&b,const Xf&x,const Win&w,int seed);       // stone-framed castle window; origin = sill centre on the wall plane
void flatWall(World&W,Mats&M,Bin&b,const Xf&x,float x0,float x1,float y0,float y1,std::vector<Win> wins,int mat,int seed,const std::function<float(float)>*top=nullptr,const std::vector<float>&brk={});
void drumWall(World&W,Mats&M,Bin&b,const Xf&x,float r,float y0,float y1,std::vector<Win> wins,int mat,int seed);  // Win.x = angle (rad), 0 = +z
void course(Mats&M,Bin&b,const Xf&x,float x0,float x1,float y,float d=.16f,float h=.22f,bool snow=true);    // straight string course
void courseRing(Mats&M,Bin&b,const Xf&x,float r,float y,float d=.15f,float h=.22f,bool snow=true,int n=40);
void battlement(World&W,Mats&M,Bin&b,const Xf&x,float len,int seed,float jut=.5f,bool walk=true,float walkD=2.0f); // outer wall face z=0, top of wall y=0
void battlementRing(World&W,Mats&M,Bin&b,const Xf&x,float r,int seed,float jut=.55f);
void lucarne(World&W,Mats&M,Bin&b,const Xf&x,float w,float h,float depth,float lit,int seed,int roofMat);
void finial(World&W,Mats&M,Bin&b,vec3 p,float h,int flag,int seed);          // flag 0 none, 1 pennant, 2 weathervane, 3 big flag
void bannerDown(World&W,Mats&M,Bin&b,const Xf&x,float w,float h,int col,int seed); // hanging banner, top centre at origin, with a raised snow-crystal emblem
void buttress(Mats&M,Bin&b,const Xf&x,float w,float d,float y0,float y1,int steps,int mat); // against wall plane z=0
struct Tower { float r=4,h=14,below=6,batter=.09f; int style=0/*0 corbelled top storey + cone, 1 battlement ring + inner drum + cone, 2 battlement only, 3 plain cone*/; float topH=3.2f,roofH=9,flare=.16f; int roof=-1; int luc=3; int flag=1; std::vector<Win> wins; int topWins=8; float topLit=.8f; int seed=1; float snow=.5f; int stairs=0; float stairA=0; int mat=-1; };
void roundTower(World&W,Mats&M,Bin&b,const Xf&x,const Tower&t);
void bartizan(World&W,Mats&M,Bin&b,const Xf&x,float r,float y0,float y1,float roofH,int seed,int roofMat,float lit); // corbelled turret; origin on the corner
void gableRoof(World&W,Mats&M,Bin&b,const Xf&x,float hw/*half run*/,float z0,float z1,float eave,float ridge,int mat,int seed,float cover=.75f,float over=.45f,float thick=.28f); // ridge along z
void chimney(World&W,Mats&M,Bin&b,vec3 p,float w,float h,int seed);
void hangLantern(World&W,Mats&M,Bin&b,vec3 p,float pw);                      // small wrought-iron lantern (origin = centre of the light)
Bin rockProto(World&W,int mat,int seed,vec3 rr,float snow); Bin dory(World&W,Mats&M,int seed,float L,Lch col,bool oars); Bin barrel(World&W,Mats&M,int seed); Bin tuft(World&W,int seed); Bin crates(World&W,Mats&M,int seed); Bin boathouse(World&W,Mats&M,int seed,Lch c,bool open,Bin*inside,bool piles=false);
// foot trail / cart track draped on S.gy: width w0->w1, both edges sink under the snow; tapered ends narrow and fade out instead of being cut
void footTrail(Shared&S,Bin&out,const std::vector<vec3>&pts,float w0,float w1,bool taperA,bool taperB,int seed,float dirt=.5f,float bank=.12f,const char*nm="path");
void addRoad(Shared&S,const std::vector<vec3>&pts,const RoadOpt&o,const char*nm);   // snowRoad kept back until finishWays
void coverSteep(Shared&S);  // last pass: snow over terrain steeper than 38 deg that neither rock nor snow hides, irregular toe along the straight shores, and the counts
void finishWays(Shared&S);                                                     // drape, join, taper and count every road and path end
void diveRim(Shared&S,Mesh&m,const std::function<float(float,float)>&ground);  // open border of a snow sheet goes under the ground
extern int gLit;void litPane(Mats&M,Bin&b,const Xf&x,float x0,float y0,float w,float h,float z,int glass,int frame,bool bars=true); // lit sheet with frame, bars and sill (x = centre-plane of the wall face at z)
// drop faces steeper than minNy and connected scraps smaller than minArea (keeps thin snow sheets from showing as shards against rock)
void pruneSheet(Mesh&m,float minNy,float minArea);
// level snow terrace under every house registered in S.pads from index i0 on: flat to just past the walls, rounded corners, then an even bank (style 1: low dry-stone
// wall along the edge first); never rises above a road or a lower neighbour. Added to S.padC, so gy() sees it.
void buildPads(Shared&S,Bin&out,size_t i0,int seed);
// builders
void buildCliff(Shared&S); void buildCastle(Shared&S); void buildRail(Shared&S); void buildVillage(Shared&S); void buildWild(Shared&S); struct Jnt{Vor a,b;float bed,bf;};Jnt joints(vec3 p); /* columns about 2.8 m, blocks about 1.2 m, beds 1.45 m */ bool seatOK(Shared&S,vec3 p,float s,int walls); /* false on a brink, or with more than `walls` of 8 neighbours rising */ Bin floeBin(Mats&M,int seed,float R,int cracks); int conifFit(Shared&S,float H,int k,float&s); /* full-detail conifer for a tree H metres tall: nearest prototype and the scale it needs */ int stoneObj(Shared&S,int i),conifNear(Shared&S,int i),conifFar(Shared&S,int i); /* zone-wide tree prototypes: 3 detailed, 5 light */ void buildExtras(Shared&S); // called by buildWild once farms, cabins and islets stand, before shore rocks and forest
}
