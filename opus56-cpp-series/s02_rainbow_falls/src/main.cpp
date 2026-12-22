// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
// sun: azimuth 50 deg to the left behind the camera, elevation 22 deg.  The antisolar point is then 50 deg right / 22 deg below the horizon,
// and the 42 deg rainbow crosses the pool 13 deg right of the view axis and climbs towards the upper right corner.
static vec3 sunDir(){float a=envF("SAZ",50)*PI/180,e=envF("SEL",22)*PI/180;return vec3(-std::sin(a)*std::cos(e),std::sin(e),std::cos(a)*std::cos(e));}
const vec3 SUN_DIR=sunDir();
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.42f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  vec3 cup=handCup().c,hd=(princess().eyeC[0]+princess().eyeC[1])*.5f;
  m["full"]={C({.02f,1.02f,3.30f},{-.10f,.985f,0},41,1920,1080,.004f,.46f),"whole scene"};
  m["princess"]={C({-.25f,.95f,2.35f},{.33f,.50f,.05f},32,1200,1500,.005f,.37f),"princess"};
  m["portrait"]={C({-.10f,hd.y-.03f,1.50f},{hd.x-.012f,hd.y-.030f,hd.z},15.6f,1200,1500,.004f,.42f),"face"};
  m["hands"]={C({-.38f,cup.y+.42f,1.05f},{cup.x-.012f,cup.y-.008f,cup.z},15.5f,1800,1200,.003f,.31f),"hands and fish"};
  m["falls"]={C({-.70f,1.45f,-1.3f},{FALL_X+.85f,2.42f,FALL_Z},41,1500,1200,0),"waterfall"};
  m["pool"]={C({-.72f,.86f,2.0f},{-.24f,-.10f,.74f},33,1800,1200,.003f),"pool"};
  m["leap"]={C({-.75f,.62f,.55f},{-.90f,.25f,-1.15f},24,1800,1200,.004f),"leaping fish"};
  m["eyes"]={C({-.10f,hd.y-.03f,1.50f},{hd.x-.005f,hd.y-.004f,hd.z},5.6f,1500,1000,.002f,.42f),"eyes"};
  m["cuptop"]={C(cup+vec3(-.05f,.9f,.35f),cup,22,900,900,0),"cup from above"};m["cupside"]={C(cup+vec3(-.9f,.05f,.45f),cup,22,900,900,0),"cup from the side"};m["cupfront"]={C(cup+vec3(-.42f,.25f,.85f),cup,22,900,900,0),"cup front"};
  for(const char*n:{"headF","head34","headL","headR","headE","headO"})m[n]=m["portrait"];return m;}
static void lights(World&w){Scene&s=w.s;
  s.sun.dir=SUN_DIR;s.sun.sinA=envF("SA",.020f);s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.045f,66,envF("SI",17.f));
  vec3 hd=(princess().eyeC[0]+princess().eyeC[1])*.5f;auto card=[&](vec3 c,vec3 t,float hu,float hv,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hu,v*hv,L,false,spread);auto&q=s.quads.back();if(dot(t-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}};
  if(envF("EI",1)>0)card(hd+vec3(-1.35f,.62f,1.55f),hd,.30f,.42f,lightcol(.025f,72,10.f*envF("EI",1)),.2f);      // eye light / soft reflector, camera left
  // sparkle off the lagoon: a small card placed where the corneas mirror it into the lens, just above and left of the pupils (barely lights the skin)
  if(envF("CI",1)>0){vec3 g=normalize(princess().eyeAxis[0]+princess().eyeAxis[1]),v=normalize(vec3(-.10f,hd.y-.03f,1.50f)-hd),rt=normalize(cross(vec3(0,1,0),g))*-1.f;if(rt.x>0)rt=-rt;vec3 up=normalize(cross(g,rt));if(up.y<0)up=-up;vec3 n=normalize(g+up*envF("CU",.24f)+rt*envF("CX",.23f));vec3 l=normalize(n*(2*dot(n,v))-v);printf("catchlight dir %.2f %.2f %.2f gaze %.2f %.2f %.2f\n",l.x,l.y,l.z,g.x,g.y,g.z);card(hd+l*.42f,hd,.080f,.115f,lightcol(.020f,215,envF("CI",1)*5.f),.25f);s.quads.back().round=true;}
  if(envF("RI",1)>0)card(hd+vec3(1.25f,.95f,-1.45f),hd+vec3(0,-.1f,0),.45f,.60f,lightcol(.050f,60,26.f*envF("RI",1)),.25f); // warm rim from behind right
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;std::string cam;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else if(a=="--cam")cam=nx();else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);princess();auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(cam.size()){float v[7];if(sscanf(cam.c_str(),"%f,%f,%f,%f,%f,%f,%f",v,v+1,v+2,v+3,v+4,v+5,v+6)==7){c.pos={v[0],v[1],v[2]};c.at={v[3],v[4],v[5]};c.fov=v[6];c.focus=length(c.at-c.pos);}}
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?80:(shot=="headR"?-42:42));a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;if(shot=="headE"||shot=="headO"){vec3 e=shot=="headE"?(princess().eyeC[0]+princess().eyeC[1])*.5f:princess().eyeC[1]+f*.012f;c.at=e;c.pos=e+f*1.1f+(shot=="headO"?r*-.25f:vec3(0));c.fov=shot=="headE"?6.2f:2.5f;c.w=1500;c.h=shot=="headE"?700:1000;}}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  buildSky(w);
  planSplash();if(has("cliff"))buildCliff(w);if(has("pool"))buildPool(w);if(has("falls"))buildFalls(w);if(has("clouds"))buildClouds(w);
  buildPrincess(w,parts);
  if(has("fish"))buildFish(w);if(has("splash"))buildSplash(w);if(has("flora"))buildFlora(w);
  if(has("pool")||has("splash")){w.s.causticTargets.push_back({handCup().c-vec3(0,.02f,0),.26f});w.s.causticTargets.push_back({vec3(-.35f,-.2f,.55f),1.9f});w.s.causticY=-5;}
  lights(w);for(auto&v:w.s.vols)v->finish(SUN_DIR);renderScene(w.s,c,o);return 0;}
