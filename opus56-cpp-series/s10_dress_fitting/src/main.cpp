// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.63f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({.15f,1.46f,4.35f},{.03f,1.13f,0},30.5f,1920,1080,.003f),"全景"};
  m["princess"]={C({.12f,1.50f,3.1f},{gStand.x,1.18f,.05f},27,1200,1500,.005f),"プリンセス寄り"};
  m["dress"]={C({.1f,1.25f,3.8f},{gStand.x,.80f,0},29,1200,1200,0),"dress test"};
  m["face"]={C({.10f,1.58f,2.2f},{gStand.x+.03f,1.545f,.10f},9.2f,1200,1500,.0045f),"顔"};
  for(const char*n:{"headF","head34","headL"})m[n]=m["face"];
  return m;}
static void lights(World&w){Scene&s=w.s;auto L=[&](vec3 c,vec3 t,float hu,float hv,vec3 col,float spread,bool images=true){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hu,v*hv,col,false,spread);auto&q=s.quads.back();if(dot(q.n,d)<0){q.n=-q.n;std::swap(q.u,q.v);}q.images=images;};
  vec3 face=gStand+vec3(.05f,1.52f,.08f),waist=gStand+vec3(0,.95f,0);
  L({envF("KX",-1.45f),envF("KY",2.75f),envF("KZ",2.35f)},face,.42f,.42f,lightcol(.030f,72,envF("KI",17.f)),.45f);       // key: warm window-like softbox, camera left
  L({envF("FX",1.55f),1.9f,2.6f},waist,.8f,.7f,lightcol(.045f,300,envF("FI",.9f)),1.f);                                  // fill: lilac, camera right
  L({envF("RX",1.35f),2.95f,-.35f},face,.30f,.30f,lightcol(.060f,78,envF("RI",26.f)),.35f);                              // rim: gold, behind right
  L({envF("BX",-1.9f),2.75f,.45f},face,.28f,.28f,lightcol(.055f,285,envF("BL",14.f)),.35f);                              // kicker: violet, behind left
  s.quad(room().at(ROOM_S*.5f,ROOM_S*.5f,ROOM_H-.02f),{1.5f,0,0},{0,0,1.5f},lightcol(.035f,300,envF("TI",.55f)),false);{auto&q=s.quads.back();if(q.n.y>0){q.n=-q.n;std::swap(q.u,q.v);}}
  s.fogS=envF("FOG",.035f);s.fogC=lightcol(.075f,300,envF("FOGL",.075f));s.fogD0=4.5f;s.env=[](vec3){return lightcol(.05f,290,.05f);};
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;o.maxDepth=28;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?80:35);a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("room"))buildRoom(w);if(has("chand"))buildChandelier(w);if(has("prin"))buildPrincess(w,0);if(has("magic"))buildMagic(w);
  lights(w);renderScene(w.s,c,o);return 0;}
