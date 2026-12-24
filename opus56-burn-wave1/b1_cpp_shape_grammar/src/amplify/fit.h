// fit.h — plants are set by many separate scatters that cannot see each other, or a balcony above them. On the finished world every plant that grows from the ground is measured once:
// rays run from its foot to the top and the edges of its crown; where one meets a building or a plate coral on the way, the plant is made as small as the room it has (below 28 % it goes).
#pragma once
#include "plates.h"
namespace fit {
inline bool plant(const std::string&n){static const char*k[]={"staghorn|","fan|","tubes|","seagrass|","kelp|","brain|","lettuce|","softtree|","anemone|"};for(auto s:k)if(n.rfind(s,0)==0)return true;return false;}
inline bool natural(const std::string&n){static const char*k[]={"staghorn|","fan|","tubes|","seagrass|","kelp|","brain|","lettuce|","softtree|","anemone|","rock|","pebble|","conch|","clam|","starfish|","ball|","plume"};for(auto s:k)if(n.rfind(s,0)==0)return true;return n.find("Bommie")!=std::string::npos||n.find("Crag")!=std::string::npos;}
struct Box{vec3 lo{1e9f},hi{-1e9f};bool ok=false;};
inline std::vector<vec3> tips(const Object&O){ // the points of a plant that reach furthest in 18 directions, and ten more spread over it
  std::vector<vec3> v;for(auto&g:O.g){for(auto&p:g->mesh.P)v.push_back(p);for(auto&q:g->cur.P)v.push_back({q.x,q.y,q.z});}std::vector<vec3> r;if(v.empty())return r;
  for(int k=0;k<18;k++){float y=k/17.f,w=k*2.39996f,c=std::sqrt(1-y*y*.999f);vec3 d(c*std::cos(w),y,c*std::sin(w));size_t b=0;float m=-1e9f;for(size_t i=0;i<v.size();i++){float q=dot(v[i],d);if(q>m){m=q;b=i;}}r.push_back(v[b]);}
  for(int k=0;k<10;k++)r.push_back(v[(size_t)((k*.61803f-std::floor(k*.61803f))*(v.size()-1))]);return r;}
struct Count{size_t seen=0,smaller=0,gone=0;};
template<class HF> Count plants(Scene&S,HF&&H){
  size_t nO=S.objs.size();std::vector<char> isP(nO),keep(nO);std::vector<Box> bx(nO);
  for(size_t i=0;i<nO;i++){auto&O=S.objs[i];isP[i]=plant(O.name);bool pl=O.name.rfind("table|",0)==0;keep[i]=pl||O.plX.size()||!natural(O.name);if(isP[i]||pl)for(auto&g:O.g){for(auto&p:g->mesh.P){bx[i].lo=vmin(bx[i].lo,p);bx[i].hi=vmax(bx[i].hi,p);bx[i].ok=true;}for(auto&q:g->cur.P){vec3 p(q.x,q.y,q.z);bx[i].lo=vmin(bx[i].lo,p);bx[i].hi=vmax(bx[i].hi,p);bx[i].ok=true;}}}
  std::vector<std::vector<vec3>> tip(nO);for(size_t i=0;i<nO;i++)if(isP[i])tip[i]=tips(S.objs[i]);
  std::vector<Instance> all;all.swap(S.insts);for(auto&I:all)if(keep[I.obj])S.insts.push_back(I); // the rays see buildings and plate corals only
  std::vector<char> dead(all.size(),0);Count C;{RayCaster rc(S);
    // first solid thing between a and b (as a share of the way); knolls count only where one of their plates is met
    auto meet=[&](vec3 a,vec3 b,bool plates_)->float{vec3 d=b-a;float L=length(d),left=L;if(L<1e-4f)return 1;d=d/L;vec3 o=a;for(int s=0;s<24&&left>0;s++){auto g=rc.cast(o,d,left);if(!g.ok)return 1;bool stop=false;if(g.obj>=0){auto&O=S.objs[g.obj];if(O.plX.size()||O.name.rfind("table|",0)==0)stop=plates_;else stop=true;}if(stop)return (L-left+g.t)/L;o=g.p+d*.003f;left-=g.t+.003f;}return 1;};
    size_t n=0,m=0,q=0;
#pragma omp parallel for schedule(dynamic,256) reduction(+:n,m,q)
    for(int64_t i=0;i<(int64_t)all.size();i++){auto&I=all[i];auto&B=bx[I.obj];if(!B.ok)continue;vec3 f=I.x.pt(vec3(0));if(std::fabs(f.x)<80&&f.z>-100&&f.z<10)continue; /* the gardens near the palace are laid out by hand rules */ if(std::fabs(f.y-H(f.x,f.z))>1.1f)continue;
      {auto g=rc.cast(f+vec3(0,.35f,0),{0,-1,0},1.2f);if(g.ok&&g.obj>=0&&!S.objs[g.obj].plX.size()&&S.objs[g.obj].name.rfind("table|",0)!=0)continue;} /* it stands on masonry: placed there on purpose */
      n++;bool P=isP[I.obj];vec3 l=B.lo,h=B.hi,c((l.x+h.x)*.5f,0,(l.z+h.z)*.5f);float t=1,y0=h.y*.10f;vec3 a=I.x.pt(vec3(0,y0,0));
      auto go=[&](float x,float y,float z){vec3 b=I.x.pt(vec3(c.x+(h.x-l.x)*.5f*x,h.y*y,c.z+(h.z-l.z)*.5f*z));t=std::min(t,meet(a,b,P));};
      if(P){for(auto&q:tip[I.obj])if(q.y>h.y*.05f)t=std::min(t,meet(a,I.x.pt(q),P));}else{vec3 a0=a;a=I.x.pt(vec3(0,h.y*.8f,0));go(0,.8f,0);for(int k=0;k<8;k++){float w=k*.7854f;go(.92f*std::cos(w),.95f,.92f*std::sin(w));}a=a0;}
      if(t>=1)continue;float s=t*.90f;if(s<.28f){dead[i]=1;q++;}else{m++;I.x.c0=I.x.c0*s;I.x.c1=I.x.c1*s;I.x.c2=I.x.c2*s;}}
    C.seen=n;C.smaller=m;C.gone=q;}
  size_t w=0;for(size_t i=0;i<all.size();i++)if(!dead[i])all[w++]=all[i];all.resize(w);S.insts.swap(all);return C;}
}
