// plates.h — plate corals must neither be cut by a rock nor pass through one another. Used on the finished world (main.cpp) and inside every baked knoll (sg_run.cpp).
#pragma once
#include "../core/scene.h"
#include <cstring>
#include <unordered_map>
namespace plates {
inline bool dims(const std::string&n,float&r,float&h){if(n.rfind("table|",0)!=0)return false;auto num=[&](const char*k,float d){size_t p=n.find(k);return p==std::string::npos?d:(float)atof(n.c_str()+p+strlen(k));};h=num("|h=",.45f);r=num("|r=",.5f);return true;}
inline vec3 local(float r,float h,int k,int n){float a=k*2.39996f,v=.93f*std::sqrt((k+.6f)/n);return vec3(r*v*std::cos(a),h+.1f*r*v*v,r*v*std::sin(a));} // points spread evenly over the upper face (a shallow dish)
struct P{int i;Xf x,inv;float r,h,R;vec3 c;};
// Pairs that cross: part of the smaller plate lies above the larger one and part of it below. The smaller one goes.
inline size_t crossing(const std::vector<Object>&O,const std::vector<Instance>&I,std::vector<char>&gone){
  std::vector<P> v;for(size_t i=0;i<I.size();i++){float r,h;if(gone[i]||!dims(O[I[i].obj].name,r,h))continue;P p{(int)i,I[i].x,xfInv(I[i].x),r,h,r*length(I[i].x.c0),I[i].x.pt(vec3(0,h,0))};v.push_back(p);}
  std::sort(v.begin(),v.end(),[](const P&a,const P&b){return a.R!=b.R?a.R>b.R:a.i<b.i;}); // large ones first: they stay
  const float C=1.5f;std::unordered_map<int64_t,std::vector<int>> G;size_t n=0; // every plate is entered in all grid cells its disc can touch
  auto cells=[&](const P&a,auto&&f){int lo[3],hi[3];const float c[3]={a.c.x,a.c.y,a.c.z};for(int q=0;q<3;q++){lo[q]=(int)std::floor((c[q]-a.R*1.1f)/C);hi[q]=(int)std::floor((c[q]+a.R*1.1f)/C);}for(int x=lo[0];x<=hi[0];x++)for(int y=lo[1];y<=hi[1];y++)for(int z=lo[2];z<=hi[2];z++)if(!f(((int64_t)(x+100000)<<42)^((int64_t)(y+100000)<<21)^(int64_t)(z+100000)))return;};
  for(size_t k=0;k<v.size();k++){auto&a=v[k];bool bad=false;
    cells(a,[&](int64_t c){auto it=G.find(c);if(it!=G.end())for(int j:it->second){auto&b=v[j];if(length(a.c-b.c)>a.R+b.R)continue;float lo=1e9f,hi=-1e9f,s=length(b.x.c1);int m=0;
        for(int q=0;q<28;q++){vec3 l=b.inv.pt(a.x.pt(local(a.r,a.h,q,28)));float u=std::sqrt(l.x*l.x+l.z*l.z)/b.r;if(u>.95f)continue;float d=(l.y-b.h-.1f*b.r*u*u)*s;lo=std::min(lo,d);hi=std::max(hi,d);m++;}
        if(m&&lo<.010f*a.R&&hi>-.010f*a.R){bad=true;return false;}}return true;});
    if(bad){gone[a.i]=1;n++;}else cells(a,[&](int64_t c){G[c].push_back((int)k);return true;});}
  return n;}
// Small-scale version of the buried test for a handful of rocks: brute force, no acceleration structure needed.
inline size_t cutByRock(const std::vector<Object>&O,const std::vector<Instance>&I,std::vector<char>&gone){
  std::vector<std::vector<vec3>> T;for(auto&q:I)if(O[q.obj].name.rfind("rock",0)==0){T.emplace_back();for(auto&g:O[q.obj].g)if(g->type==0)for(auto&f:g->mesh.F){T.back().push_back(q.x.pt(g->mesh.P[f[0]]));T.back().push_back(q.x.pt(g->mesh.P[f[1]]));T.back().push_back(q.x.pt(g->mesh.P[f[2]]));}}
  size_t n=0;if(T.empty())return 0;
  for(size_t i=0;i<I.size();i++){float r,h;if(gone[i]||!dims(O[I[i].obj].name,r,h))continue;vec3 d=normalize(I[i].x.vec(vec3(0,1,0)));int bad=0;
    for(int k=0;k<14;k++){vec3 o=I[i].x.pt(local(r,h,k,14)+vec3(0,.01f,0));bool in=false;for(auto&t:T){float best=1e9f;bool back=false;for(size_t j=0;j<t.size();j+=3){vec3 e1=t[j+1]-t[j],e2=t[j+2]-t[j],p=cross(d,e2);float det=dot(e1,p);if(std::fabs(det)<1e-12f)continue;float iv=1/det;vec3 s=o-t[j];float u=dot(s,p)*iv;if(u<0||u>1)continue;vec3 q=cross(s,e1);float w=dot(d,q)*iv;if(w<0||u+w>1)continue;float tt=dot(e2,q)*iv;if(tt>0&&tt<best){best=tt;back=dot(cross(e1,e2),d)>0;}}if(back){in=true;break;}}bad+=in;}
    if(bad>=2){gone[i]=1;n++;}}
  return n;}
}
