// zone.cpp — zone 6: the wheel stairs of the west, the lake and mills of the east, and the open country all around
#include "z6.h"
namespace z6{void dumpShafts();void dumpNear();void terrainOuter();}using namespace z6;
extern "C" void zone_build(World&W){gW=&W;L=readLayout("zones/z6/layout.txt");if(auto r=row("seed"))z6::gSeed=(uint64_t)(*r)[0];const char*only=getenv("Z6");string o=only?only:"weosn";auto on=[&](char c){return o.find(c)!=string::npos;};buildLib();groundStart();double t=now();auto lap=[&](const char*n){printf("z6 %-8s %.2fs\n",n,now()-t);t=now();};
  if(on('w'))terrainWest();if(on('e'))terrainEast();if(on('s'))terrainSouth();if(on('o'))terrainOuter();relax(-239,-199,-96,45,80);relax(91,-199,239,45,80);reserveWays(false);lap("terrain");if(on('w'))buildWest();lap("west");if(on('e'))buildEast();lap("east");if(on('s'))buildSouth();lap("south");if(on('o'))buildOuter();lap("outer");if(getenv("Z6DBG"))dumpShafts();dumpNear();houseAudit();}
