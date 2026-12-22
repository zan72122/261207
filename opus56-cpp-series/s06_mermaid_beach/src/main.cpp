// main.cpp — scene assembly, lighting, shot list, CLI
#include <filesystem>
#include "world.h"
#include "human.h"
#include <map>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
static std::map<std::string,Camera> shots(){std::map<std::string,Camera> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.90f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]=C({-.12f,.66f,3.75f},{-.14f,.47f,0},29.5f,1920,1080,.004f);
  m["princess"]=C({-.05f,.74f,2.7f},{.36f,.46f,.05f},29,1500,1500,.005f);
  m["portrait"]=C({-.38f,.76f,1.60f},{.482f,.722f,.02f},14.2f,1440,1800,.006f);
  m["tail"]=C({-.42f,.62f,1.75f},{-.22f,.14f,.10f},26,1800,1200,.004f);
  m["fluke"]=C({-.95f,.62f,1.9f},{-1.0f,.52f,-.05f},24,1200,1200,.004f);
  m["knee"]=C({-.25f,.62f,1.25f},{-.05f,.20f,.18f},22,1500,1000,.004f);
  m["scales"]=C({-.50f,.44f,1.15f},{-.225f,.160f,.18f},21,1500,1000,.0045f);
  m["foam"]=C({-.395f,.160f,1.76f},{-.305f,.047f,1.235f},26,1500,1000,.0028f);
  m["hand"]=C({-.25f,.80f,1.3f},{.0f,.54f,.34f},16,1200,900,.003f);
  m["dress"]=C({.15f,.75f,2.2f},{.42f,.36f,.0f},26,1200,1200,0);
  for(const char*n:{"headF","head34","headL","headB"}){m[n]=m["portrait"];m[n].exposure=1.15f;}
  return m;}
static void lights(World&w,bool studio){Scene&s=w.s;vec3 hd=princess().eyeC[0]*.5f+princess().eyeC[1]*.5f;
  auto card=[&](vec3 c,vec3 t,float hw,float hh,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hw,v*hh,L,false,spread);auto&q=s.quads.back();if(dot(t-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}};
  if(studio){s.sky=SkyMap();s.aerial=0;s.sun.E=vec3(0);s.env=[](vec3 d){return lightcol(.02f,260,.30f+.12f*d.y);};card(hd+vec3(-1.2f,.9f,1.6f),hd,.6f,.6f,lightcol(.02f,70,6.5f),1);card(hd+vec3(1.4f,.2f,1.0f),hd,.7f,.7f,lightcol(.03f,270,1.6f),1);card(hd+vec3(.6f,1.2f,-1.4f),hd,.4f,.4f,lightcol(.03f,60,8.f),1);return;}
  // SUN: low behind the sea
  s.sun.sinA=.010f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.125f,58,E("SI",9.0f));
  // KEY on her: glow of the western cloud bank wrapped round from camera-left (soft, apricot), plus a small eye light
  card({E("KX",-2.3f),E("KY",1.75f),E("KZ",2.1f)},{.25f,.62f,.05f},.95f,.75f,lightcol(E("KC",.014f),E("KH",72),E("KI",7.5f)),.6f);
  // FILL from the lavender eastern sky, camera right
  if(E("FI",2.8f)>0)card({E("FX",2.6f),1.5f,2.4f},{.35f,.62f,.05f},1.1f,.9f,lightcol(.045f,295,E("FI",2.8f)),.8f);
  // RIM from behind left / right: stretches the sun's glow along hair, shoulder and cheek
  card({-1.9f,1.25f,-1.7f},{.33f,.72f,.0f},.95f,1.0f,lightcol(.110f,58,E("RI",4.6f)),.5f);
  card({2.1f,1.7f,-1.6f},{.45f,.70f,.0f},.95f,1.0f,lightcol(.085f,28,E("RR",2.8f)),.5f);
  if(E("EL",5.f)>0)card({-.95f,1.15f,2.35f},hd,.30f,.30f,lightcol(.020f,72,E("EL",5.f)),.2f);
  s.haze=E("HZ",.0012f);s.hazeCol=oklch(.95f,.05f,65);s.hazeTop=2.5f;}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--metrics")mode="metrics";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  std::filesystem::create_directories(gCache);{auto dir=std::filesystem::path(o.out).parent_path();if(!dir.empty())std::filesystem::create_directories(dir);}auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot];if(ex>0)c.exposure=ex;bool studio=shot.rfind("head",0)==0;
  if(getenv("CAM")){vec3 p,a;float f;if(sscanf(getenv("CAM"),"%f,%f,%f,%f,%f,%f,%f",&p.x,&p.y,&p.z,&a.x,&a.y,&a.z,&f)==7){c.pos=p;c.at=a;c.fov=f;c.focus=length(a-p);}}
  if(studio){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?85:(shot=="headB"?150:-38));a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=E("HF",15.5f);c.w=900;c.h=1000;c.aperture=0;c.focus=1;}
  if(mode=="metrics"){void faceMetrics();faceMetrics();return 0;}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(!studio)buildSky(w);if(has("shore")&&!studio)buildShore(w);princess();if(has("tail")&&!studio)buildTail(w);if(has("magic")&&!studio)buildMagic(w);if(has("prin"))buildPrincess(w);
  if(has("props")&&!studio)buildProps(w);
  lights(w,studio);renderScene(w.s,c,o);return 0;}
