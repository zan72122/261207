// w2_ov.h — the exported scene in between the steps: parts (one shape of one copy) with everything the light bake and the packer need
#pragma once
#include "core.h"
#include <atomic>
#include <chrono>
#include <string>
inline double nowS(){static auto t0=std::chrono::steady_clock::now();return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();}
struct OV{vec3 p,n,col,em;vec2 uv;float tip,ph;};               // place, normal, colour (linear), own light, pattern coordinates, root->tip, phase of the film colours
struct OPart{int inst,geo,mat,flag;std::vector<OV> V;std::vector<uint32_t> I;}; // flag 1: only throws shadow and bounces light, never seen
inline void saveParts(const std::string&fn,const std::vector<OPart>&o){FILE*f=fopen(fn.c_str(),"wb");if(!f){printf("cannot write %s\n",fn.c_str());exit(1);}uint32_t n=0;for(auto&p:o)n+=!p.I.empty();fwrite(&n,4,1,f);for(auto&p:o){if(p.I.empty())continue;int h[6]={p.inst,p.geo,p.mat,p.flag,(int)p.V.size(),(int)p.I.size()};fwrite(h,4,6,f);fwrite(p.V.data(),sizeof(OV),p.V.size(),f);fwrite(p.I.data(),4,p.I.size(),f);}fclose(f);}
inline std::vector<OPart> loadParts(const std::string&fn){std::vector<OPart> o;FILE*f=fopen(fn.c_str(),"rb");if(!f){printf("no %s\n",fn.c_str());exit(1);}uint32_t n;if(fread(&n,4,1,f)!=1)exit(1);o.resize(n);for(auto&p:o){int h[6];if(fread(h,4,6,f)!=6)exit(1);p.inst=h[0];p.geo=h[1];p.mat=h[2];p.flag=h[3];p.V.resize(h[4]);p.I.resize(h[5]);if(fread(p.V.data(),sizeof(OV),p.V.size(),f)!=p.V.size()||fread(p.I.data(),4,p.I.size(),f)!=p.I.size())exit(1);}fclose(f);return o;}
inline size_t trisOf(const std::vector<OPart>&o){size_t t=0;for(auto&p:o)t+=p.I.size()/3;return t;}
