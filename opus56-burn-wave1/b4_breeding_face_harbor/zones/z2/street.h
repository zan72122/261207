#pragma once
#include "z2.h"
#include <set>
#include <memory>
namespace z2 {
struct Lot { HS s; float zS=0,setback=0; Info inf; Xf x; float cx=0,cz=0; int kind=0; /*0 house 1 hall 2 inn 3 fire*/ float sideTop=0; std::vector<int> signs; };
struct Alley { float z,w; int type,cloth; };
struct Zone { std::map<std::pair<int,std::string>,std::pair<int,vec3>> census; /* block,prop -> count, first position */ World&W; Lib L; Ground G; std::map<int,Lch> pal; std::vector<Lot> lots; std::vector<Alley> alleys; std::vector<LRow> rows; std::vector<Rect> occ; std::vector<std::pair<std::vector<vec2>,float>> roads; bool noStreet=false; Bin st; /* static one-offs */
  explicit Zone(World&w):W(w){}
  std::vector<std::pair<std::vector<vec2>,float>> keepOff; /* footpaths of the hill, half width + margin */ std::function<float(float,float)> wayY; /* trodden surface of the hill lanes, -1e9 off them */
  bool onPath(float x,float z,float m=0)const{for(auto&k:keepOff)for(auto&c:k.first)if(length(c-vec2(x,z))<k.second+m)return true;return false;}
  void put(const std::string&n,int k,const Xf&x,Rng&r,float jit=.35f){vec3 q=x.pt({0,0,0});if(!keepOff.empty()&&q.x<-44&&q.y>-100){static const std::set<std::string> gr={"bush","rock","apple","tree","spruce","heap","hedge","lamp","wood","barrel","crate","bench"};if(gr.count(n)&&onPath(q.x,q.z,n=="hedge"?.9f:(n=="spruce"||n=="rock"?.6f:.1f))){r.f();r.f();r.f();return;}}auto&c=census[{q.x<-28?3:(q.z>-10?2:(q.z>-68?0:1)),n}];if(!c.first++)c.second=q;int o=L.get(n,k);if(o>=0)W.place(o,x,vec4(r.f(-jit,jit),r.f(-jit,jit),0,r.f()));}
  float roadDist(float x,float z)const; bool free(const Rect&r,float gap)const; bool freeP(float x,float z,float gap)const;
  // every flight of stairs is noted down; checkStairs() measures the built meshes just beyond both ends and counts places where the adjoining floor lies more than 5 cm lower
  struct Flight{vec3 a,b;float w;const char*n;}; std::vector<Flight> flights; std::vector<std::array<float,3>> aheads; /* alley flights: z, half width, stone */  size_t geo0=0;
  void flight(vec3 a,vec3 b,float w,int mat,const char*n){stairs(W,st,a,b,w,mat,.165f);flights.push_back({a,b,w,n});
    vec3 f=b-a;f.y=0;f=normalize(f);vec3 r=normalize(cross(f,vec3(0,1,0)));for(int sd:{-1,1})for(vec3 e:{a-f*.012f,b+f*.012f}){Xf x=xfBasis(r,vec3(0,1,0),-f,e+r*(sd*(w*.5f+.12f)));st.add(mat,bbox({0,-.19f,0},{.121f,.512f,.016f},.004f),x);st.add(W.K.snow(),prism({{-.15f,.30f},{.15f,.30f},{.13f,.38f},{0,.43f},{-.13f,.38f}},-.03f,.03f),x);} /* closes the hollow ends of the side walls */}
  // masonry landing at the head of a flight: b,f = its upper end and direction; c0,c1 = far corners (left,right of travel); solid down to yb, trodden snow on top that runs on for ext metres and settles into the floor beyond
  void landing(vec3 b,vec3 f,float hw,vec2 c0,vec2 c1,float ext,float yb,int mat,const std::function<float(float,float)>&floor);
  int checkStairs();
  void street(); void yards(); void rowTwo(); void hill(); void stories(); int variant(int k,int lod); std::vector<int> vObj; std::vector<Info> vInf; std::vector<HS> vHS; };
}
