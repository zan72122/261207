// zone.cpp — 区画 Z5 の入口：layout.txt を読み、地面→塔→宮殿→稜線の回廊→町並み→土地→暮らし の順に組む
#include "z5.h"
#include <chrono>
using namespace z5;
#ifndef Z5_DIR
#define Z5_DIR "zones/z5"
#endif
extern "C" void zone_build(World&W){auto t0=std::chrono::steady_clock::now();auto lap=[&](const char*n){printf("z5 %-8s %.1fs  tris %.2fM inst %zu\n",n,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count(),W.stat[5][0]*1e-6,W.stat[5][1]);fflush(stdout);};
  W.M.prefix="z5";gL=readLayout(Z5_DIR "/layout.txt");const char*only=getenv("Z5_ONLY");std::string o=only?only:"";auto on=[&](char k){return o.empty()||o.find(k)!=std::string::npos;};
  prepareGround(W);if(on('t'))buildTowers(W);lap("towers");if(on('p'))buildPalace(W);lap("palace");if(on('r'))buildRidge(W);lap("ridge");if(on('h'))buildTown(W);lap("town");if(on('s'))buildSlope(W);lap("slope");if(on('l'))buildLand(W);lap("land");if(on('f'))buildLife(W);if(on('h'))buildPosterns(W);/* 小門は最後：先に決まる木や石垣の並びを動かさない */lap("life");}
