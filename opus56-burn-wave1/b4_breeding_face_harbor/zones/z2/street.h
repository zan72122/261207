#pragma once
#include "z2.h"
namespace z2 {
struct Lot { HS s; float zS=0,setback=0; Info inf; Xf x; float cx=0,cz=0; int kind=0; /*0 house 1 hall 2 inn 3 fire*/ float sideTop=0; std::vector<int> signs; };
struct Alley { float z,w; int type,cloth; };
struct Zone { std::map<std::pair<int,std::string>,std::pair<int,vec3>> census; /* block,prop -> count, first position */ World&W; Lib L; Ground G; std::map<int,Lch> pal; std::vector<Lot> lots; std::vector<Alley> alleys; std::vector<LRow> rows; std::vector<Rect> occ; std::vector<std::pair<std::vector<vec2>,float>> roads; bool noStreet=false; Bin st; /* static one-offs */
  explicit Zone(World&w):W(w){}
  void put(const std::string&n,int k,const Xf&x,Rng&r,float jit=.35f){vec3 q=x.pt({0,0,0});auto&c=census[{q.x<-28?3:(q.z>-10?2:(q.z>-68?0:1)),n}];if(!c.first++)c.second=q;int o=L.get(n,k);if(o>=0)W.place(o,x,vec4(r.f(-jit,jit),r.f(-jit,jit),0,r.f()));}
  float roadDist(float x,float z)const; bool free(const Rect&r,float gap)const; bool freeP(float x,float z,float gap)const;
  void street(); void yards(); void rowTwo(); void hill(); void stories(); int variant(int k,int lod); std::vector<int> vObj; std::vector<Info> vInf; std::vector<HS> vHS; };
}
