// zone.cpp — Z5 castle headland: E1 fishing hamlet, E2 castle + castle rock, E3 railway viaduct + train, E4 back of the headland / east channel
#include "common.h"
#include <chrono>
#define Z5_CASTLE
#define Z5_RAIL
#define Z5_VILLAGE
#define Z5_WILD
using namespace z5;
extern "C" void zone_build(World&W){gLit=0;Shared S;S.W=&W;S.M.init(W);S.L=readLayout("zones/z5/layout.txt");std::string only=getenv("Z5_ONLY")?getenv("Z5_ONLY"):"crvkw";auto t0=std::chrono::steady_clock::now();auto tick=[&](const char*n){printf("  z5 %-8s %.2fM tris so far %.1fs\n",n,W.stat[W.curZone][0]*1e-6,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());};
  if(only.find('k')!=std::string::npos){buildCliff(S);tick("cliff");}
#ifdef Z5_CASTLE
  if(only.find('c')!=std::string::npos){buildCastle(S);tick("castle");}
#endif
#ifdef Z5_RAIL
  if(only.find('r')!=std::string::npos){buildRail(S);tick("rail");}
#endif
#ifdef Z5_VILLAGE
  if(only.find('v')!=std::string::npos){buildVillage(S);tick("village");}
#endif
#ifdef Z5_WILD
  if(only.find('w')!=std::string::npos){buildWild(S);tick("wild");}
#endif
  finishWays(S);tick("ways");coverSteep(S);tick("cover");
  if(getenv("Z5_TOP")){std::vector<std::pair<size_t,int>> v;for(size_t i=0;i<W.objTris.size();i++)v.push_back({W.objTris[i],(int)i});std::sort(v.rbegin(),v.rend());for(int i=0;i<40&&i<(int)v.size();i++){vec3 e=W.objHi[v[i].second]-W.objLo[v[i].second];printf("   obj %d %.0fk size %.1f %.1f %.1f\n",v[i].second,v[i].first*1e-3,e.x,e.y,e.z);}}
}
