// world.h — shared world: terrain, material kit, mechanism, semantic registry, prototypes and instances. Units: metres. x=east, y=up, z=south (camera looks to -z).
// Every zone module (zones/zN/zone.cpp) receives a World& and fills its own blocks.
#pragma once
#include "geom.h"
#include "mech.h"
#include "layout.h"
#include <map>
#include <string>
#include <unordered_map>
// ---------------------------------------------------------------- terrain
struct Terrain {
  int n=0; float x0=0,z0=0,d=1; std::vector<float> g;            // near grid, 1 m cells
  int N=0; float X0=0,Z0=0,D=1; std::vector<float> G;            // far grid, eroded mountains
  int pn=0; float px0=0,pz0=0,pd=.5f; std::vector<std::array<uint8_t,4>> P; // painted masks, 0.5 m cells: [0]=path/gravel [1]=bare soil / flower bed [2]=wet [3]=mown lawn
  void build();
  float h(float x,float z)const;                                  // ground height
  vec3 nrm(float x,float z,float e=1.5f)const;
  float slope(float x,float z)const{return std::acos(clampf(nrm(x,z).y,-1,1))*180/PI;} // degrees
  vec3 p(float x,float z,float up=0)const{return {x,h(x,z)+up,z};}
  static float canal(float x,float z,float*along=nullptr);        // distance to the canal centre line (metres); along = metres from the source
  static float canalLevel(float along);                           // water surface height there
  vec4 mask(float x,float z)const;                                // painted masks 0..1
  // edits (call before scattering): a level pad with a soft shoulder, and paint strokes
  void pad(vec2 c,vec2 half,float rot,float y,float blend=4);
  void trench(const std::vector<vec3>&path,float halfW,float depth,float blend=1.5f); // cut a channel; path gives the BED height
  void paint(const std::vector<vec3>&path,float halfW,int ch,float amount=1,float soft=.5f);
  void paintDisc(vec2 c,float r,int ch,float amount=1,float soft=.5f);
};
// ---------------------------------------------------------------- a bin collects geometry by material, plus lamps, in local space
struct Bin {
  std::map<int,Mesh> m; std::map<int,Curves> c; std::vector<PointLight> lamps;
  Mesh& operator[](int mat){return m[mat];}
  void add(int mat,const Mesh&q,const Xf&x=Xf()){if(mat>=0&&q.F.size())m[mat].append(q,x);}
  void merge(const Bin&b,const Xf&x=Xf());
  void lamp(vec3 p,float r,vec3 I,vec3 n=vec3(0)){lamps.push_back({p,r,I,n});}
  size_t tris()const{size_t t=0;for(auto&k:m)t+=k.second.F.size();return t;}
};
// ---------------------------------------------------------------- semantic registry: one entry per named structure
struct Sem { std::string id,type; vec3 lo{INF},hi{-INF}; std::string movable; vec3 axis{0,1,0},pivot{0}; int dir=1; double amount=0,omega=0,angle=0; std::string react; vec3 touch{0}; bool hasTouch=false; bool cyl=false; vec3 cc{0},cd{0},cax{0,1,0}; std::string extra; int zone=0; };
// ---------------------------------------------------------------- materials. Every colour is OKLCH (L 0..1, C 0..~.3, H degrees)
struct Lch { float L=.6f,C=.05f,H=60; };
struct World;
struct Kit { World*W; std::map<std::string,int> memo;
  // ia (per-instance vec4) for non-gear materials: ia.x = lightness jitter (-1..1), ia.y = warm/cool jitter (-1..1), ia.z = moss / weathering (0..1), ia.w free
  int gear(int look);              // machined metal of gears and shafts. look: 0 brass 1 blued steel 2 rose copper 3 painted iron (teal) 4 bronze 5 ivory enamel 6 wood. ia=(oil, patina, wear+, wear-), A from gearMesh
  int springSteel();               // tempered mainspring strip: straw -> violet -> blue along uv.x (0..1), rubbed bright lines
  int barrelFloor();               // back plate of the spring barrel: the coil positions of past windings are rubbed into it (po in the barrel frame, axis +Y)
  int soil(); int lawn();          // lawn(): short grass surface under the blades
  int leaf(Lch c); int petal(Lch c); // two-sided translucent. petal: uv.y 0 at the base .. 1 at the tip
  int water();                     // canal / channel / pond water: uv.x = metres along the flow, uv.y = -1..1 across; A.x = foam 0..1, A.y = flow speed m/s
  int foam();                      // white water, spray strands, splash
  int fall();                      // a falling nappe (thin, partly transparent): uv = metres fallen / metres across, A = (age 0..1, speed, metres to the torn edge, seed)
  int stoneWet(Lch c);             // channel stone: A.x = wetness 0..1 (dark and glossy), A.y = silt / dry leaves litter 0..1
  int paving(Lch c,Lch joint,float r0=0); // plaza flags in rings around the local origin
  int plaster(Lch c,float d=0); int clapboard(Lch c,float d=0); int wood(Lch c,float d=0);
  int planks(Lch c,float width=.14f,float d=0);        // planks separated along local x, grain along z
  int brick(Lch c,float d=0); int stone(Lch c,float bw=.55f,float bh=.28f,float d=0); // ashlar blocks
  int marble(Lch c);               // smooth carved pale stone with soft veins (balusters, copings, rings)
  int cobble(Lch c,float size=.16f,float d=0);
  int roofTile(Lch c,float tw=.22f,float th=.32f,float d=0); int slate(Lch c,float d=0); // needs UV in metres: u along the eave, v up the slope
  int copperRoof(Lch c={.68f,.075f,172}); // verdigris domes with standing seams (uv.x 0..1 around)
  int paint(Lch c,float rough=.45f,float d=0); int metal(Lch c,float rough=.35f,float d=0);
  int cloth(Lch c,float d=0); int canvas(Lch c,Lch c2,float stripe=.25f,float d=0); // striped along UV-u
  int rope(Lch c={.62f,.05f,75}); int rock(Lch c={.60f,.03f,80}); int terrain(); int bark(Lch c={.42f,.035f,55});
  int foliage(Lch c={.50f,.10f,135}); // solid foliage masses (hedges, far trees); A.x (vertex) = highlight / young growth 0..1
  int skin(); int hair(Lch c);     // for small background people only
  int glassDark(); int glassThin(); int glow(Lch c,float power,bool nee); int winLit(float power,int style,bool nee);
  int dial();                      // enamel clock face: uv in -1..1, painted hour marks and minute track
  int gold(float rough=.22f);
  int snow(){return -1;} int snowTrod(){return -1;} int ice(){return -1;} int iceClear(){return -1;} int fur(Lch c){return cloth(c);} // geometry given to these is dropped
};
// ---------------------------------------------------------------- water network (see water.cpp)
struct Water; 
// ---------------------------------------------------------------- the world
struct World {
  Scene S; Terrain T; Kit K; Mech M; std::shared_ptr<Water> H; vec3 eye{EYE_X,EYE_Y,EYE_Z};
  bool lampsOn=true; int curZone=0; std::map<int,std::array<size_t,4>> stat; /* zone -> tris,instances,lamps,objects */ bool noHero=false; float detail=1;
  std::vector<std::vector<PointLight>> objLamps; std::vector<vec3> objLo,objHi; std::vector<size_t> objTris; std::map<std::string,int> protos; // name -> object, for sharing prototypes
  std::vector<Sem> sem; std::vector<int> semStack; std::vector<std::string> built; // built: ids in the order the generators announced them (counted against semantics.json)
  World(){K.W=this;}
  int object(Bin b);                                   // register a prototype (local space) -> object id
  int proto(const std::string&key,const std::function<Bin()>&f){auto i=protos.find(key);if(i!=protos.end())return i->second;int o=object(f());return protos[key]=o;}
  void place(int obj,const Xf&x,vec4 ia=vec4());       // instance it (cheap). Extends the bounds of every open begin()..end()
  void addStatic(Bin b);                               // one-off geometry in world space
  void lamp(vec3 p,float r,vec3 I,vec3 n=vec3(0));     // I = radiant intensity (see lampI)
  static vec3 lampI(Lch c,float power){return lightcol(c.C,c.H,power);}
  // named structures. begin() opens an entry, everything placed until end() belongs to it (nesting allowed: children also extend the parent)
  Sem& begin(const std::string&id,const std::string&type); void end(); void grow(vec3 lo,vec3 hi);
  Sem& note(const std::string&id,const std::string&type,vec3 centre,vec3 size); // an entry with explicit bounds (doors, windows inside an instanced prototype ...)
};
struct SemScope{World&W;Sem&s;SemScope(World&w,const std::string&id,const std::string&type):W(w),s(w.begin(id,type)){}~SemScope(){W.end();}};
struct LRow { std::string k; std::vector<float> v; std::string s; float operator[](size_t i)const{return i<v.size()?v[i]:0.f;} };
std::vector<LRow> readLayout(const std::string&path); extern int gSeed; // --seed: added to every `seed` row of the layout files and to the seeds of the trunk train
extern "C" { typedef void (*ZoneFn)(World&); }         // each zone exports: extern "C" void zone_build(World&W)
struct ViewDef { const char*name; vec3 pos,at; float fov; int w,h; float exposure; bool hero; };
int writeSemantics(World&W,const std::string&file,const std::string&list);
extern std::vector<std::pair<std::vector<vec2>,float>> gLatePaths; // paths laid after the planting: {points (x,z), width}; prunePlants() clears them
