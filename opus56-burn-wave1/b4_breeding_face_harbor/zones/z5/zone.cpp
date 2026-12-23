// zone.cpp — Z5 castle headland: E1 fishing hamlet, E2 castle + castle rock, E3 railway viaduct + train, E4 back of the headland / east channel
#include "common.h"
#include <chrono>
#define Z5_CASTLE
#define Z5_RAIL
#define Z5_VILLAGE
#define Z5_WILD
using namespace z5;
extern "C" void zone_build(World&W){Shared S;S.W=&W;S.M.init(W);S.L=readLayout("zones/z5/layout.txt");std::string only=getenv("Z5_ONLY")?getenv("Z5_ONLY"):"crvkw";auto t0=std::chrono::steady_clock::now();auto tick=[&](const char*n){printf("  z5 %-8s %.1fs\n",n,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());};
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
}
