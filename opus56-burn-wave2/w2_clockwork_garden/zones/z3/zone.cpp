// zone.cpp — 区画 Z3：中央〜東（歯車花壇・水路・揚水水車と水道橋・運河北岸・東庭）
#include "common.h"
#include "c1.h"
#include "c2.h"
#include "c6.h"
#include <chrono>
extern "C" void zone_build(World&W){using namespace z3;W.M.prefix="z3";auto L=readLayout("zones/z3/layout.txt");int seed=331;for(auto&l:L)if(l.k=="seed")seed=(int)l[0];for(auto&l:L)if(l.k=="spot")gSpot[l.s]={l[0],l[1]};PONDC=spot("lilypond");Rng r(seed);size_t i0=W.S.insts.size();auto t0=std::chrono::steady_clock::now();auto el=[&](const char*n){printf("z3 %-10s %4.2fM tris %.1fs\n",n,W.stat[W.curZone][0]*1e-6,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());};
  c1Water(W);c1Gears(W,L,r);c1Rows(W,L,r);el("c1 gears");
  c2Wheel(W,r);c2Pump(W,r);c2Aqueduct(W,r);el("c2");
  c3Setup(W);c3Gears(W,r);c4Setup(W);c4Organ(W,r);el("gears c3 c4");c3Rest(W,r);el("c3");c4Rest(W,r);el("c4");
  c1Ground(W,r);el("c1 ground");c1Props(W,L,r);el("c1 props");c5(W,r);el("props");c6(W,r);el("flume");smallsCheck(W,i0);if(getenv("Z3TOP")){std::map<int,int> use;for(size_t i=i0;i<W.S.insts.size();i++)use[W.S.insts[i].obj]++;std::vector<std::pair<size_t,std::string>> t;for(auto&p:W.protos)if(use.count(p.second))t.push_back({W.objTris[p.second],p.first+" x"+std::to_string(use[p.second])});std::sort(t.rbegin(),t.rend());for(size_t i=0;i<40&&i<t.size();i++)printf("top %7zu %s\n",t[i].first,t[i].second.c_str());}}
