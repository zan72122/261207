// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include "sleigh.h"
#include <map>
#include <sys/stat.h>
struct Shot{Camera c;float bloom;const char*desc;float lampGain=6.f;};
static std::map<std::string,Shot> shots(const std::string&want){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({5.35f,.90f,5.15f},{0,.93f,1.32f},47,1920,1080,0,1.f),.10f,"全景：空と氷が対称になる水平線"};
  m["tall"]={C({5.7f,.92f,5.2f},{0,.92f,1.25f},72,1200,1500,0,1.f),.10f,"縦構図"};
  m["sleigh"]={C({3.6f,1.15f,3.0f},{0,.75f,.0f},34,1500,1200,0,1.f),.08f,"sleigh test"};
  m["lantern"]={C({.42f,1.40f,2.02f},{-.02f,1.405f,1.15f},36,1500,1200,.011f,1.f),.10f,"灯りの寄り：透かし彫りと星屑の霧"};m["lantern"].c.focus=.98f;m["lantern"].lampGain=1.8f; // the camera stands inside the glowing mist here

  m["fox"]={C({1.9f,.75f,4.9f},{0,.42f,3.0f},34,1500,1200,0,1.f),.08f,"fox test"};
  m["foxhead"]={C({1.05f,.66f,4.25f},{.40f,.60f,3.02f},24,1200,1000,0,1.f),.06f,"fox head test"};
  m["ice"]={C({3.30f,.150f,2.60f},{.0f,.55f,.30f},37,1920,1200,.0045f,1.f),.10f,"氷の寄り：霜の花、割れ目、映り込み"};m["ice"].c.focus=1.02f;
  // look-dev cameras aimed from the head frame
  auto H=[&](const char*n,float az,float el,float d,float fov,int w,int h,vec3 off,float ap,const char*ds){Princess&P=princess();vec3 e=(P.eyeC[0]+P.eyeC[1])*.5f+off;float a=az*PI/180,b=el*PI/180;vec3 dir(std::cos(b)*std::cos(a),std::sin(b),std::cos(b)*std::sin(a));m[n]={C(e+dir*d,e,fov,w,h,ap,1.f),.05f,ds};m[n].c.focus=d-.06f;};
  if(want.rfind("face",0)==0||want=="eyes"||want=="portrait"||want=="princess"||want=="bust"||want=="hand"||want=="part"){
    H("princess",41,-6,2.75f,27,1600,2000,{0,-.16f,.13f},.004f,"プリンセスの寄り");H("portrait",50,-4.5f,1.55f,20,1600,2000,{0,-.045f,0},.004f,"肖像");
    H("face",62,3,.95f,20,1200,1500,{0,-.035f,0},0,"face three-quarter");H("faceF",40,0,.95f,20,1200,1500,{0,-.035f,0},0,"face front");H("faceS",0,0,.95f,20,1200,1500,{0,-.035f,0},0,"profile");H("eyes",50,3,1.25f,5.3f,1500,1000,{0,0,0},0,"eyes");H("part",48,14,1.3f,7.5f,1000,1000,{0,.115f,0},0,"hairline test");H("bust",50,4,1.9f,24,1200,1500,{0,-.17f,0},0,"bust");H("hand",30,20,1.0f,20,1200,1000,princess().palm[0]-(princess().eyeC[0]+princess().eyeC[1])*.5f,0,"hands");
  }
  return m;}
static void lights(World&w,const Shot&sh){Scene&s=w.s;{vec3 e(.044f,1.30f,-.41f),k=normalize(sleigh::LANTERN-e),v=normalize(sh.c.pos-e);k=normalize(k*.55f+v*.45f+vec3(0,.36f,0));s.eyeDir=k;s.eyeL=lightcol(.045f,75,env01("EL",1.1f));}
  // moon: high on the right, a little behind the camera — models the snow peaks and rims her hair and the fur
  {float a=gAuroraAz+env01("MA",-200)*PI/180,e=env01("ME",27)*PI/180;s.sun.dir={std::cos(a)*std::cos(e),std::sin(e),std::sin(a)*std::cos(e)};s.sun.E=lightcol(.045f,255,env01("MI",3.0f));s.sun.sinA=.035f;s.sun.cosA=std::sqrt(1-.035f*.035f);}
  if(getenv("STUDIO")){ // neutral soft daylight for judging form only
    s.env=s.envSmooth=[](vec3 d){float u=.5f+.5f*d.y;vec3 c=mix(oklch(.42f,.015f,250),oklch(.80f,.012f,250),u);return c*.55f;};s.fog=Fog();s.sun.dir=normalize(vec3(.35f,.62f,.85f));s.sun.E=lightcol(.03f,70,2.1f);s.sun.sinA=.12f;s.sun.cosA=std::sqrt(1-.12f*.12f);return;}
  s.fog.sig=env01("FS",.012f);s.fog.H=env01("FH",1.8f);s.fog.far=env01("FF",.000022f);s.fog.g=.55f;s.fog.lampGain=env01("LG",sh.lampGain);s.fog.tint=oklch(.97f,.012f,230);
  s.fog.dens=[](vec3 p){float n=fbm(vec3(p.x*.42f,p.y*1.5f,p.z*.30f)+vec3(3,1,7),3);return std::max(.12f,1+2.0f*n);};
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1,bl=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")bl=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots(shot);if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;o.bloom=bl>=0?bl:sh[shot].bloom;
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  gStarSigma=std::max(.00026f,.52f*2*std::tan(c.fov*PI/360)/(c.h*o.scale));o.skyClean=c.aperture<.003f;
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  buildSky(w);if(has("lake"))buildLake(w);if(has("land"))buildLand(w);if(has("frost"))buildFrost(w,c.pos,c.at);
  if(has("sleigh"))buildSleigh(w);if(has("fox"))buildFoxes(w);

  if(has("prin")||has("body"))buildPrincess(w,has("body")?(has("dress")?1:0)|(has("hair")?2:0)|(has("wrap")?4:0):7);if(has("air"))buildAir(w);

  lights(w,sh[shot]);renderScene(w.s,c,o);return 0;}
