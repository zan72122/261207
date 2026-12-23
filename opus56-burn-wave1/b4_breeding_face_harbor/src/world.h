// world.h — shared world: terrain, material kit, prototype/instance registry. Units: metres. x=east, y=up, z=south (camera looks to -z).
// Quay surface y=0, sea level y=SEA. Every zone module (zones/zN/zone.cpp) receives a World& and fills its own blocks.
#pragma once
#include "geom.h"
#include <map>
#include <string>
#include <unordered_map>
constexpr float SEA=-1.8f;

// ---------------------------------------------------------------- terrain
struct Terrain {
  int n=0; float x0=0,z0=0,d=1; std::vector<float> g;            // near grid, 1 m cells (covers |x|,|z| < ~750)
  int N=0; float X0=0,Z0=0,D=1; std::vector<float> G;            // far grid, eroded mountains, ~16 km wide
  void build();                                                   // deterministic; cached
  float h(float x,float z)const;                                  // ground height (sea bed below SEA)
  vec3 nrm(float x,float z,float e=1.5f)const;                    // ground normal
  float slope(float x,float z)const{return std::acos(clampf(nrm(x,z).y,-1,1))*180/PI;} // degrees
  static float shore(float x,float z);                            // signed distance to the coast line: >0 on land, <0 at sea (metres, approximate)
  vec3 p(float x,float z,float up=0)const{return {x,h(x,z)+up,z};}
};

// ---------------------------------------------------------------- a bin collects geometry by material, plus lamps, in local space
struct Bin {
  std::map<int,Mesh> m; std::map<int,Curves> c; std::vector<PointLight> lamps;
  Mesh& operator[](int mat){return m[mat];}
  void add(int mat,const Mesh&q,const Xf&x=Xf()){if(q.F.size())m[mat].append(q,x);}
  void merge(const Bin&b,const Xf&x=Xf());
  void lamp(vec3 p,float r,vec3 I,vec3 n=vec3(0)){lamps.push_back({p,r,I,n});}
  size_t tris()const{size_t t=0;for(auto&k:m)t+=k.second.F.size();return t;}
};

// ---------------------------------------------------------------- materials. Every colour is OKLCH (L 0..1, C 0..~.3, H degrees)
struct Lch { float L=.6f,C=.05f,H=60; };
struct World;
struct Kit { World*W; std::map<std::string,int> memo;
  // ia (per-instance vec4): ia.x = lightness jitter (-1..1), ia.y = warm/cool jitter (-1..1), ia.z = extra snow dust (0..1), ia.w free
  // every opaque material below receives snow dust on up-facing parts automatically: dust 0..1
  int snow();                      // fresh deep snow (soft bumps, fine sparkle near the camera)
  int snowTrod();                  // trodden / greyed-blue packed snow of paths; A.x (vertex) = dirtiness 0..1
  int ice();                       // cheap opaque-ish ice for icicles, far ice plates
  int iceClear();                  // real refracting ice (expensive; near objects only)
  int water();                     // harbour water (used by the common sea surface)
  int plaster(Lch c,float dust=.35f); int clapboard(Lch c,float dust=.35f); int wood(Lch c,float dust=.5f); // wood grain runs along the longest UV-u or local y
  int planks(Lch c,float width=.14f,float dust=.5f);   // planks separated along local x (u), grain along z
  int brick(Lch c,float dust=.3f); int stone(Lch c,float bw=.55f,float bh=.28f,float dust=.45f); // ashlar blocks bw x bh
  int cobble(Lch c,float size=.16f,float dust=.5f);
  int roofTile(Lch c,float tw=.22f,float th=.32f,float dust=.35f); // needs UV in metres: u along the eave, v up the slope
  int slate(Lch c,float dust=.35f);
  int paint(Lch c,float rough=.45f,float dust=.4f);    // smooth painted wood/metal
  int metal(Lch c,float rough=.35f,float dust=.3f);    // conductor tinted by c
  int cloth(Lch c,float dust=.15f); int canvas(Lch c,Lch c2,float stripe=.25f,float dust=.2f); // striped along UV-u
  int rope(Lch c={.62f,.05f,75}); int fur(Lch c);
  int rock(Lch c={.42f,.02f,260}); int terrain();      // steep = rock, flat = snow
  int bark(Lch c={.36f,.03f,55}); int foliage(Lch c={.34f,.05f,160});  // A.x (vertex) = snow load 0..1
  int skin(); int hair(Lch c);                        // for small background people only
  int glassDark();                 // unlit window pane (dark interior, sky reflection)
  int glassThin();                 // clear thin pane in front of a modelled interior
  int glow(Lch c,float power,bool nee);  // emitter. power = radiance scale. nee=true ONLY if you also add a lamp for it (avoids double counting)
  int winLit(float power,int style,bool nee); // glowing window pane with curtains / interior gradient, needs UV 0..1; per-instance variation by ia.w
};

// ---------------------------------------------------------------- the world
struct World {
  Scene S; Terrain T; Kit K; bool lampsOn=true; int curZone=0; std::map<int,std::array<size_t,4>> stat; /* zone -> tris,instances,lamps,objects */ bool noHero=false; float detail=1;
  std::vector<std::vector<PointLight>> objLamps; std::vector<vec3> objLo,objHi; std::vector<size_t> objTris;
  World(){K.W=this;}
  int object(Bin b);                                   // register a prototype (local space) -> object id
  void place(int obj,const Xf&x,vec4 ia=vec4());       // instance it (cheap). Lamps inside the prototype are instanced too
  void addStatic(Bin b);                               // one-off geometry in world space
  void lamp(vec3 p,float r,vec3 I,vec3 n=vec3(0));     // I = radiant intensity (see lampI). n != 0: cosine lobe along n (windows)
  static vec3 lampI(Lch c,float power){return lightcol(c.C,c.H,power);} // e.g. street lantern lampI({.8,.10,70},14)
};
struct LRow { std::string k; std::vector<float> v; std::string s; float operator[](size_t i)const{return i<v.size()?v[i]:0.f;} };
std::vector<LRow> readLayout(const std::string&path); // "kind n1 n2 ... # comment" per line; non-numeric tokens go to s
extern "C" { typedef void (*ZoneFn)(World&); }         // each zone exports: extern "C" void zone_build(World&W)
struct ViewDef { const char*name; vec3 pos,at; float fov; int w,h; float exposure; bool hero; };
