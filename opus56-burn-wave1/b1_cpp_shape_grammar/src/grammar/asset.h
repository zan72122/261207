// asset.h — terminal shapes of the grammar. Every asset is a C++ function that builds real meshes from named parameters.
// A sector adds its own with ASSET(name,"doc"){ ... c.add(mesh,"slot","default_material"); }
#pragma once
#include "../core/geom.h"
#include <map>
struct Args { std::vector<std::pair<std::string,double>> n; std::vector<std::pair<std::string,std::string>> s; };
struct AssetCtx {
  const Args&a; Rng rng; struct Part{std::shared_ptr<Geo> g;std::string slot,mat;}; std::vector<Part> parts; struct L{vec3 p;float r;vec3 I;}; std::vector<L> lights; bool cast=true;
  AssetCtx(const Args&A,uint64_t seed):a(A),rng(seed){}
  float f(const char*k,double d)const{for(auto&x:a.n)if(x.first==k)return x.second;return d;}
  int i(const char*k,int d)const{return (int)std::lround(f(k,d));}
  bool has(const char*k)const{for(auto&x:a.n)if(x.first==k)return true;return false;}
  std::string s(const char*k,const char*d)const{for(auto&x:a.s)if(x.first==k)return x.second;return d;}
  void add(Mesh m,const char*slot,const char*mat){if(m.F.empty())return;if(m.N.size()!=m.P.size())m.normals();parts.push_back({Scene::G(std::move(m),0),slot,mat});}
  void add(Curves m,const char*slot,const char*mat,bool ribbon=false){if(m.I.empty())return;parts.push_back({Scene::G(std::move(m),0,ribbon),slot,mat});}
  void add(Spheres m,const char*slot,const char*mat){if(m.P.empty())return;parts.push_back({Scene::G(std::move(m),0),slot,mat});}
  void light(vec3 p,float r,vec3 I){lights.push_back({p,r,I});}
};
using AssetFn=void(*)(AssetCtx&);
struct AssetDef{AssetFn fn;std::string doc;};
std::map<std::string,AssetDef>& assetTable();
struct AssetReg{AssetReg(const char*n,const char*doc,AssetFn f){if(assetTable().count(n))printf("ERROR: asset name '%s' is defined twice; prefix it with your sector id\n",n);assetTable()[n]={f,doc};}};
#define ASSET(name,doc) static void asset_fn_##name(AssetCtx&c); static AssetReg asset_reg_##name(#name,doc,asset_fn_##name); static void asset_fn_##name([[maybe_unused]] AssetCtx&c)
// ---- material registry ----
struct MatSpec { // colours are OKLCH triples (L,C,H deg)
  std::string name; vec3 base{.8f,.03f,60},base2{.7f,.03f,60},base3{0,0,0}; std::string pattern="fbm"; float scale=1,contrast=1; float rough=.5f,rough2=-1,spec=1,ior=1.5f,metal=0,coat=0,coatRough=.1f;
  vec3 trans{0,0,0}; float transAmt=0; vec3 sheen{0,0,0}; float sheenAmt=0; float film=0,filmScale=9; float bump=0,bumpScale=10; std::string bumpKind="fbm"; vec3 emit{.8f,.08f,70}; float glow=0; float silt=0; vec3 siltCol{.84f,.028f,65}; float algae=0; vec3 algaeCol{.50f,.07f,150}; float cavity=.35f; float sparkle=0; float alpha=1; std::string kind="surface"; float tintVar=0; float world=0; float pane=0; /* 1 = leaded window pane: needs uv = (x/w, y/h) and A = (w,h,..) from the window asset */ };
void registerMat(const MatSpec&s); MatSpec* findMatSpec(const std::string&n); bool matKnown(const std::string&n); int materialId(Scene&S,const std::string&name); // creates on first use
void registerMatFn(const std::string&n,std::function<int(Scene&)> f); std::vector<std::string> materialNames();
