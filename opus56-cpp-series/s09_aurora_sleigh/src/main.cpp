// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
struct Shot{Camera c;float bloom;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({5.7f,.92f,5.2f},{0,.92f,1.25f},50,1920,1080,0,1.f),.10f,"全景：空と氷が対称になる水平線"};
  m["tall"]={C({5.7f,.92f,5.2f},{0,.92f,1.25f},72,1200,1500,0,1.f),.10f,"縦構図"};
  m["sleigh"]={C({3.6f,1.15f,3.0f},{0,.75f,.0f},34,1500,1200,0,1.f),.08f,"sleigh test"};
  m["fox"]={C({1.9f,.75f,4.9f},{0,.42f,3.0f},34,1500,1200,0,1.f),.08f,"fox test"};
  return m;}
static void lights(World&w,const Shot&sh){Scene&s=w.s;(void)sh;
  // moon: high on the right, a little behind the camera — models the snow peaks and rims her hair and the fur
  {float a=gAuroraAz+env01("MA",112)*PI/180,e=env01("ME",27)*PI/180;s.sun.dir={std::cos(a)*std::cos(e),std::sin(e),std::sin(a)*std::cos(e)};s.sun.E=lightcol(.045f,255,env01("MI",.30f));s.sun.sinA=.012f;s.sun.cosA=.99993f;}
  s.fog.sig=env01("FS",.020f);s.fog.H=.75f;s.fog.far=env01("FF",.000035f);s.fog.g=.55f;s.fog.tint=oklch(.97f,.012f,230);
  s.fog.dens=[](vec3 p){float n=fbm(vec3(p.x*.42f,p.y*1.5f,p.z*.30f)+vec3(3,1,7),3);return std::max(.12f,1+2.0f*n);};
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1,bl=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")bl=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;o.bloom=bl>=0?bl:sh[shot].bloom;
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  gStarSigma=std::max(.00026f,.52f*2*std::tan(c.fov*PI/360)/(c.h*o.scale));o.skyClean=c.aperture<.003f;
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  buildSky(w);if(has("lake"))buildLake(w);if(has("land"))buildLand(w);if(has("frost"))buildFrost(w,c.pos,c.at);
  if(has("sleigh"))buildSleigh(w);if(has("fox"))buildFoxes(w);
#ifndef STAGE1
  if(has("prin"))buildPrincess(w,0);if(has("air"))buildAir(w);
#endif
  lights(w,sh[shot]);renderScene(w.s,c,o);return 0;}
