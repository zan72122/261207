// trunk.h — the trunk of the power train: the one mainspring and everything that carries its power to the zones
#pragma once
#include "world.h"
constexpr double BARREL_PERIOD=200;           // seconds per turn of the spring barrel (held by the governor): 18 turns per hour
constexpr double T_NOW=430;                   // the represented instant: seconds after the click was released
struct BridgeSpan{vec3 c;float r;int gear;};  // solved positions of the great wheels: the arches are built around them
struct Trunk { int barrelGear=-1,p1=-1,wheelGear=-1,wheelPinion=-1,sun=-1,ring=-1,ringOut=-1; std::vector<int> beds,plazaChain,planets; std::vector<BridgeSpan> spans; std::vector<int> idlers; vec3 brDir,brN; std::vector<std::pair<std::string,std::vector<vec3>>> lines; };
extern Trunk gTrunk;
void buildTrunk(World&W);
