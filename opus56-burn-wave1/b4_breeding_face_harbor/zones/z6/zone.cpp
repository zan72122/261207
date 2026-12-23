// zone.cpp — Z6 entry: everything outside the town (F1 north mountains, F2 west hill, F3 south shore & shipyard, F4 far shore/sea)
#include "z6.h"
#include <chrono>
using namespace z6;
extern "C" void zone_build(World&W){occ=Mask();open_=Mask();K6=Kitset();auto L=readLayout("zones/z6/layout.txt");auto t0=std::chrono::steady_clock::now();auto T=[&](const char*s){printf("  z6 %-12s %.1fs\n",s,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());};
  buildVegetationProtos(W);T("veg protos");buildRockProtos(W);T("rock protos");buildVillageProtos(W);T("village protos");
  seams(W);naturalShores(W);T("shores");
  for(auto&l:L){if(l.k=="open")open_.field(l[0],l[1],l[2],l[3],l[4]*PI/180,.35f,l.v.size()>5?l[5]:1);if(l.k=="lake")lakeIce(W,l[0],l[1],l[2],l[3],l[4],(int)l[5],l[6]>.5f);}
  T("lakes");rockFaces(W);T("faces");iceFalls(W,L);T("falls");roadsReset();for(auto&l:L)if(l.k=="join")roadJoin(l[0],l[1],l[2]);landmarks(W,L,0);roadsTie(W);roadsSeal();T("landmarks");hamlets(W,L);T("hamlets");landmarks(W,L,1);buildRoads(W);landmarks(W,L,2);T("roads");shipyard(W,L);T("shipyard");sea(W,L);coastRibbons(W);plotReport();openingReport();T("sea");cliffs(W);T("cliffs");forests(W);T("forest");}
