#pragma once
#include "../scene.h"
#include "../world.h"
#include "../volume/cloud.h"
#include "../core/image.h"
#include "shade.h"
#include <embree4/rtcore.h>
struct Camera{std::string name;V3 eye,at;float hfov=60;float roll=0;float expo=1;float local=-1;int w=1920,h=1080;};
struct Hit{bool ok=false;float t=1e30f;Surf s;int inst=-1;int meshId=-1;uint32_t prim=0;bool terrain=false;};
struct Probe{V3 p;std::vector<V3> e;V3 sh[9];};
struct RenderOpts{float relief=2.4f;float subLight=.24f;int spp=16;float timeLimit=0;int bounces=3;bool audit=false,noVol=false;int events=2;bool sss=true;int x0=0,y0=0,x1=0,y1=0;float sunBlurDeg=.5f;float farClip=5e4f;};
struct March{int n=0;float t[640];float od[640];float T(float x)const;};
struct Renderer{ const Scene*S=nullptr;const World*W=nullptr;CloudField*C=nullptr;const Sky*sky=nullptr;RTCDevice dev=nullptr;RTCScene top=nullptr;std::vector<RTCScene> ms;std::vector<std::vector<int>> instOf;std::vector<std::vector<float>> xfb;std::vector<M34> invm; uint32_t gTerrN=~0u,gTerrF=~0u;std::vector<uint8_t> hideSid;std::vector<V3> tvN,tvF;
  std::vector<Probe> probes; static constexpr int pw=96,ph=48; 
  std::vector<uint32_t> lcell,lidx;V3 llo;int lnx=0,lny=0,lnz=0;float lcs=16;std::vector<int> vlights;std::map<uint64_t,std::vector<uint32_t>> lhash;
  void init(const Scene&,const World&,CloudField&,const Sky&,bool terrain=true);
  void buildLights(); void buildProbes(int spp);
  bool isect(V3 o,V3 d,float tmin,float tmax,Hit&h,float ang,float dist0)const; bool occl(V3 o,V3 d,float tmin,float tmax)const;
  void march(V3 o,V3 d,float tmax,float ang,Rng&r,March&m)const; V3 inscatter(V3 o,V3 d,float tmax,float ang,Rng&r,const March&m,const RenderOpts&op,float*guide,bool primary)const;
  V3 envAt(V3 p,V3 d)const; V3 irr(V3 p,V3 n)const; V3 skyRad(V3 d,bool disc)const; float sunVis(V3 p,V3 n,float fp,Rng&r,const RenderOpts&op,bool quick)const;
  V3 radiance(V3 o,V3 d,float ang,Rng&r,const RenderOpts&op,V3*alb,V3*nrm,float*depth,int*sid)const;
  V3 direct(const Surf&s,Rng&r,const RenderOpts&op,bool quick)const; V3 bsdf(const Surf&s,V3 L,bool noDiff=false)const;
  void render(const Camera&c,const RenderOpts&op,Image&col,Image&alb,Image&nrm,std::vector<float>&depth,std::vector<int>&sid,int&sppDone)const; void camRay(const Camera&c,float px,float py,V3&d)const;
};
struct GradeOpts{float expo=1;float bloom=.045f;bool audit=false;float warm=1; float local=.80f,localLo=.30f,detail=1.10f,hiDetail=1.0f,rsig=1.15f; };
struct GradeStats{size_t white=0,black=0,gray=0,n=0,fixedGray=0;};
std::vector<uint8_t> grade(const Image&hdr,const GradeOpts&g,GradeStats&st);
