// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.63f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({E("CX",.05f),E("CY",1.36f),E("CZ",4.38f)},{E("AX",-.06f),E("AY",1.115f),0},E("CF",35),1920,1080,.006f),"全景"};
  m["princess"]={C({-.12f,1.46f,3.05f},{.24f,1.26f,.15f},29,1200,1500,.007f),"プリンセスの寄り"};
  m["portrait"]={C({E("PX",-.52f),1.55f,1.72f},{E("PA",.215f),E("PB",1.545f),.16f},E("PF",16.5f),1440,1800,.005f),"顔の寄り"};
  m["eyes"]={C({-.20f,1.56f,1.75f},{.290f,1.520f,.12f},4.6f,1500,1000,.0025f),"瞳の寄り"};
  m["hand"]={C({-.10f,1.60f,1.75f},{.03f,1.58f,.32f},19,1400,1100,.004f),"実を摘む手"};
  m["basket"]={C({.10f,1.42f,1.75f},{.36f,.90f,.42f},20,1500,1100,.005f),"籠"};
  m["cloche"]={C({-.20f,1.12f,3.10f},{-.80f,.93f,1.72f},23,1500,1100,.006f),"釣鐘ガラスと苗"};
  m["drift"]={C({.16f,.36f,3.02f},{.93f,.10f,1.72f},27,1600,1000,.004f),"吹きだまり"};
  m["body"]={C({.0f,1.3f,3.9f},{.35f,.95f,0},30,1000,1300,0),"pose check"};
  for(const char*n:{"headF","head34","headL","headP"})m[n]=m["portrait"];return m;}
static void lights(World&w){Scene&s=w.s;
  // KEY: afternoon sun from the left and slightly behind — through roof glass, leaves and gems, grazing her face
  s.sun.dir=normalize(vec3(-E("SX",.52f),E("SY",.90f),-E("SZ",.62f)));s.sun.sinA=.0075f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.058f,72,E("SI",39.f));
  auto aim=[&](vec3 c,vec3 t,float hu,float hv,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hu,v*hv,L,false,spread);};
  // sky glow entering through the glazing (outside the glass so that ribs still cut it)
  aim({-6.2f,4.6f,-1.2f},{0,1.0f,-1.2f},6.8f,2.6f,lightcol(.055f,240,E("LI",1.25f)),1);aim({6.2f,4.6f,-1.2f},{0,1.0f,-1.2f},6.8f,2.6f,lightcol(.060f,252,E("RI",.95f)),1);
  s.quad({0,7.4f,-1.6f},{2.6f,0,0},{0,0,7.0f},lightcol(.050f,245,E("TI",1.2f)),false);
  // photographer's side: a large soft warm reflector camera-left for the face, and a small window-shaped eye light
  aim({-2.6f,2.9f,3.3f},{.30f,1.45f,.1f},.75f,.75f,lightcol(.012f,55,E("KI",28.f)),.4f);aim({-1.35f,1.98f,2.45f},{.31f,1.54f,.10f},.17f,.24f,lightcol(.012f,70,E("EI",55.f)),.16f);
  aim({2.4f,2.5f,4.8f},{.2f,1.1f,0},1.3f,1.0f,lightcol(.045f,285,E("FI",.55f)),1);
  // a low reflector to the right of the camera: catches the harvest in the basket and the skirt folds
  aim({1.55f,2.35f,2.55f},{.46f,.92f,.40f},.42f,.42f,lightcol(.018f,68,E("BI",15.f)),.22f);
  for(auto&q:s.quads){vec3 c(0,1.3f,-.8f);if(dot(c-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}}
  // sky with soft cumulus; warm towards the sun
  vec3 sd=s.sun.dir;s.env=[sd](vec3 d){float y=std::max(d.y,0.f);vec3 sky=mix(lightcol(.034f,220,2.3f),lightcol(.080f,250,1.25f),smooth(.0f,.75f,y));vec3 q=d/(.16f+y);float c=smooth(.02f,.55f,fbm(vec3(q.x*.75f,3.1f,q.z*.75f),5)+.10f);vec3 cl=mix(lightcol(.030f,72,3.9f),lightcol(.040f,275,1.8f),smooth(-.1f,.6f,fbm(vec3(q.x*.75f+.12f,3.4f,q.z*.75f),4)));sky=mix(sky,cl,c*smooth(.0f,.18f,y)*.85f);float g=std::max(0.f,dot(d,sd));sky+=lightcol(.045f,80,1.f)*(1.6f*std::pow(g,6.f)+7.f*std::pow(g,60.f));return mix(lightcol(.09f,130,.55f),sky,smooth(-.02f,.02f,d.y));};
  s.haze=E("HZ",.011f);s.hazeCol=oklch(.97f,.012f,85);s.hazeTop=9;
  s.causticTargets={{vec3(0,.9f,.6f),2.6f},{vec3(0,.9f,-3.2f),2.8f}};s.causticY=-.03f;s.causticHole=vec4(.33f,1.53f,.10f,.17f);}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{if(i+1>=argc){printf("missing value for %s\n",a.c_str());exit(1);}return std::string(argv[++i]);};auto nf=[&]{return (float)atof(nx().c_str());};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=nf();else if(a=="--scale")o.scale=nf();else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=nf();o.cy0=nf();o.cx1=nf();o.cy1=nf();}
    else if(a=="--detail")gDetail=nf();else if(a=="--exposure")ex=nf();else if(a=="--time")o.timeLimit=nf();else if(a=="--photons")o.photons=nf();else if(a=="--photonr")o.photonR=nf();else if(a=="--adaptive")o.adaptive=nf();else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=nf();else if(a=="--hairkeep")o.hairKeep=nf();else if(a=="--depth")o.maxDepth=nf();else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=nf();else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?75:38);a*=PI/180;c.at=cen;if(shot=="headP"){vec3 d=normalize(shots()["portrait"].c.pos-cen);c.pos=cen+d*1.1f;c.up={0,1,0};}else c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;if(shot!="headP")c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;}
  World w;lights(w);buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("prin"))buildPrincess(w,0);else if(has("face")){buildPrincess(w,1);if(getenv("FRUIT"))w.s.inst(gemObject(w,PEAR,RUBY,true),xfAlign(gFruitAt-vec3(0,gFruitR*.26f,0),{0,1,0},gFruitR*2,.3f));}if(has("hall"))buildGreenhouse(w);if(has("garden"))buildGarden(w);if(has("tree"))buildFruitTree(w);if(has("plants"))buildPlants(w);if(has("props"))buildProps(w);if(has("basket"))buildBasket(w);if(has("drift"))buildDrifts(w,true);if(has("rain"))buildGemRain(w);
  if(!has("hall"))w.s.causticTargets.clear();printf("instances %zu objects %zu mats %zu\n",w.s.insts.size(),w.s.objs.size(),w.s.mats.size());renderScene(w.s,c,o);return 0;}
