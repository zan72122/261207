// worldmain.h — builds the B4 world exactly as src/main.cpp does (terrain, six zones, princess) for the export tools
#pragma once
#include "world.h"
#include "amp.h"
#include "sky.h"
#include "hero.h"
#include <dlfcn.h>
#include <malloc.h>
#include <chrono>
inline double nowS(){static auto t0=std::chrono::steady_clock::now();return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();}
inline std::pair<size_t,size_t> buildWorld(World&W,const std::string&zones,bool hero){
  gCache="cache";gData="data";mallopt(M_MMAP_THRESHOLD,1<<20);nowS();
  vec3 sd=normalize(vec3(.66f,.165f,.75f));W.S.sun.dir=sd;W.S.sun.sinA=.030f;W.S.sun.cosA=std::cos(std::asin(.030f));W.S.sun.E=lightcol(.085f,64,2.02f);buildSky(W,sd);
  W.T.build();buildTerrainMeshes(W);
  for(char c:zones){int z=c-'0';if(z<1||z>6)continue;std::string fn="./build/z"+std::to_string(z)+".so";void*h=dlopen(fn.c_str(),RTLD_NOW|RTLD_LOCAL);if(!h){printf("zone %d: %s\n",z,dlerror());exit(1);}auto f=(ZoneFn)dlsym(h,"zone_build");W.curZone=z;gRow=-1;f(W);W.curZone=0;gRow=-1;printf("[%.1fs] zone %d\n",nowS(),z);fflush(stdout);}
  std::pair<size_t,size_t> h0{W.S.geos.size(),W.S.insts.size()};
  if(hero){buildHero(W,"");printf("[%.1fs] hero\n",nowS());}fflush(stdout);return h0;}
