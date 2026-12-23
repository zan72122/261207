// zone.cpp — zone 3 entry point. Order matters: landmarks reserve ground first, then streets, houses, gardens, woods.
#include "z3.h"
#include <chrono>
using namespace z3;
extern "C" void zone_build(World&W){auto t0=std::chrono::steady_clock::now();auto el=[&](const char*n){printf(" z3 %-8s %.1fs  tris %.2fM inst %zu lamps %zu\n",n,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count(),W.stat[W.curZone][0]*1e-6,W.stat[W.curZone][1],W.stat[W.curZone][2]);};
  auto L=readLayout("zones/z3/layout.txt");Town T(W);const char*only=getenv("Z3_ONLY");auto on=[&](const char*k){return !only||strstr(only,k);};
  size_t o0=W.S.objs.size();pathsReset();reserve(T,L);Props P=makeProps(W);el("props");
  if(on("quay")){buildQuay(T,P,L);el("quay");}
  if(on("hill")){buildHill(T,P,L);el("hill");}
  if(on("church")){buildChurch(T,P,L);el("church");}
  if(on("farm")){buildFarms(T,P,L);el("farms");}
  finishPaths(W);el("paths");checkPanes(W,o0);
  printf(" z3 houses %d people %d trees %d props %d\n",T.houses,T.people,T.trees,T.props);
  if(getenv("Z3_LAMPS")){std::map<int,int> h;for(auto&q:W.S.pts)h[int(q.r*1000)]++;for(auto&k:h)printf("   lamp r=%.3f n=%d\n",k.first*.001f,k.second);std::vector<std::pair<int,int>> o;for(size_t i=0;i<W.objLamps.size();i++)if(W.objLamps[i].size()>5)o.push_back({(int)W.objLamps[i].size(),(int)i});std::sort(o.rbegin(),o.rend());for(size_t i=0;i<o.size()&&i<12;i++)printf("   object %d lamps %d tris %zu\n",o[i].second,o[i].first,(size_t)W.objTris[o[i].second]);}}
