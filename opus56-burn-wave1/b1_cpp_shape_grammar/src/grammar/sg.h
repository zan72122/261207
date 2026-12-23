// sg.h — SG: a small shape-grammar language (split / repeat / choose / scatter / sweep ...) and its interpreter.
// Everything in the world except the princess is derived from .sg rule files plus one integer seed.
#pragma once
#include "asset.h"
#include "../amplify/terrain.h"
#include <unordered_map>
inline uint64_t mix64(uint64_t a,uint64_t b){uint64_t x=a^(b+0x9E3779B97F4A7C15ull+(a<<12)+(a>>4));x^=x>>30;x*=0xbf58476d1ce4e5b9ull;x^=x>>27;x*=0x94d049bb133111ebull;x^=x>>31;return x;}
inline uint64_t hashStr(const std::string&s){uint64_t h=1469598103934665603ull;for(char c:s){h^=(uint8_t)c;h*=1099511628211ull;}return h;}
namespace sg {
struct Val { uint8_t t=0;/*0 num,1 string id,2 vec*/ double n=0; int s=-1; vec3 v; Val(){} Val(double x):n(x){} static Val S(int id){Val r;r.t=1;r.s=id;return r;} static Val V(vec3 v){Val r;r.t=2;r.v=v;return r;} };
struct Expr; using E=std::shared_ptr<Expr>; struct Arg{int key=-1;E e;};
struct Expr { enum K{NUM,STR,VAR,UN,BIN,TERN,CALL} k=NUM; double n=0; int s=-1; char op=0; E a,b,c; std::vector<Arg> args; int fn=-1; int line=0; };
struct Stmt; using Block=std::vector<std::shared_ptr<Stmt>>;
struct Rule;
struct Item{bool rel=false;E size;Block body;};
struct Stmt { enum K{ASSIGN,IF,FOR,CHOOSE,PUSH,CALL,SPLIT} k=CALL; int name=-1; int line=0; E e,e2,e3; std::vector<Arg> args; Block body,body2; bool hasBody=false; std::vector<Item> items; char axis='x'; int op=-1; Rule*rule=nullptr; const AssetDef*asset=nullptr; };
struct Module;
struct Rule { int name; std::vector<std::pair<int,E>> par; Block body; Module*mod; };
struct Module { std::string name,dir; std::unordered_map<int,std::unique_ptr<Rule>> rules; std::vector<std::pair<int,Val>> consts; Module*lib=nullptr; };
struct Quota { std::map<std::string,std::map<std::string,std::map<std::string,int>>> t; /* zone -> kind -> name -> count */ };
struct Act { std::vector<std::pair<int,Val>> v; std::vector<std::pair<int,std::shared_ptr<Path>>> paths; Act*up=nullptr; Module*mod=nullptr; };
struct State { Xf M; vec3 size{1,1,1}; vec4 tint; uint64_t seed=1; uint32_t ctr=0; int zone=0; int depth=0; };
struct Out { std::vector<Instance> insts; std::vector<PointLight> pts; };
struct Grammar {
  Scene&S; Terrain&T; uint64_t seed; std::vector<std::unique_ptr<Module>> mods; Module*lib=nullptr; Quota quota; std::map<std::string,size_t> instPerMod; const RayCaster*rc=nullptr; Out*out; Out mainOut; int phase=0; bool err=false; long steps=0;
  std::unordered_map<std::string,int> objCache; std::unordered_map<std::string,Out> bakeLights; std::unordered_map<std::string,int> perAsset; std::vector<std::string> zones{"-"}; 
  explicit Grammar(Scene&s,Terrain&t,uint64_t sd);
  bool load(const std::string&file,const std::string&modname,bool isLib=false); // several files may share a module
  void link(); void run(const std::string&rule,const std::string&only); // runs <rule> of every module that defines it
  // --- interpreter
  Val eval(const Expr&e,State&st,Act&a); double num(const E&e,State&st,Act&a); void exec(const Block&b,State&st,Act&a); void execStmt(const Stmt&s,State&st,Act&a); void call(Rule*r,const std::vector<Val>&pos,const std::vector<std::pair<int,Val>>&named,State st,Act*up);
  void op(const Stmt&s,State&st,Act&a); void sub(const Block&b,State&st,Act&a,uint64_t salt);
  void emitObj(int obj,const Xf&M,const State&st); void instAsset(const std::string&name,const AssetDef*d,const Args&args,const State&st); int assetObj(const std::string&name,const AssetDef*d,const Args&args,const std::string&key);
  int meshObj(const std::string&key,const std::function<void(AssetCtx&)>&f,const Args&args); std::shared_ptr<Path> findPath(int id,Act&a); std::shared_ptr<Path> buildPath(const Stmt&s,State&st,Act&a);
  void lampAt(const State&st,float r,float power,float C,float H,float glow);
  [[noreturn]] void fail(const std::string&m,int line);
  float rnd(State&st);
  // occupancy of the plan: which 1 m cells already carry something that stands on the ground (lets rules find the gaps, and keep off what is there)
  std::vector<uint8_t> occGrid,occMain; size_t occN=0; const Instance*occBase=nullptr; std::unordered_map<int,std::vector<vec4>> occPts; void occMark(const Instance&I); double occ(float x,float z,float r,bool mainOnly=false);
  // half-metre raster of every road given to terrain_road: planting keeps off the paving itself, not off the whole levelled strip
  static constexpr int PVN=1800; std::vector<uint8_t> paveGrid; void paveMark(const Path&P,float w); double paved(float x,float z)const;
  size_t markAt=0; // first instance of the body that settle() lands on
};
int intern(const std::string&s); const std::string& str(int id);
bool parseFile(const std::string&file,Module&m,std::string&err);
extern const char* gOpNames[]; int opIndex(const std::string&s); int fnIndex(const std::string&s);
}
