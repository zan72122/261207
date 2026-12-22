// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.62f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({.32f,1.38f,4.15f},{.12f,.76f,0},34,1920,1080,.005f),"全景"};
  m["furn"]={C({.55f,1.25f,1.6f},{1.6f,1.0f,-1.2f},38,1000,900,0),"窯"};m["shelf"]={C({-.6f,1.6f,.6f},{-.75f,1.6f,-2.9f},36,1200,900,0),"棚"};m["bench"]={C({.9f,1.35f,2.5f},{1.9f,.70f,.95f},30,1200,900,0),"作業台"};m["floor"]={C({.30f,.55f,2.55f},{.62f,.045f,.98f},22,1500,1000,.003f),"床の靴"};
  m["pose"]={C({.15f,1.05f,3.3f},{-.10f,.66f,.05f},27,1100,1100,0),"姿勢"};m["poseR"]={C({-3.0f,1.1f,1.2f},{-.10f,.62f,.1f},27,1000,1000,0),"姿勢（正面側）"};m["poseT"]={C({-.6f,3.4f,1.4f},{-.10f,.55f,.1f},27,1000,1000,0),"姿勢（上）"};
  m["hands"]={C({-.10f,1.12f,1.6f},{-.352f,1.035f,.33f},13.8f,1000,900,0),"手と靴"};m["foot"]={C({-.10f,.42f,1.75f},{-.38f,.07f,.42f},17,1200,900,0),"履いた靴"};m["face"]={C({.10f,1.17f,1.9f},{-.055f,1.12f,.05f},11,1000,1200,0),"顔"};
  {vec3 d=normalize(vec3(-E("SX",.70f),E("SY",.28f),-E("SZ",.15f))),a(-.25f,.6f,.35f);m["sun"]={C(a+d*60.f,a,1.9f,1000,1000,0),"太陽から見た図（遮蔽の確認）"};}
  m["bust"]={C({.32f,1.16f,2.35f},{-.165f,.985f,.12f},20,1300,1200,.004f),"上半身"};
  m["shoe"]={C({-.10f,.50f,1.25f},{-.36f,.06f,.44f},15,1200,900,0),"靴の試験"};m["toe"]={C({-.95f,.16f,1.15f},{-.38f,.05f,.46f},13,1000,700,0),"靴の試験（つま先側）"};
  return m;}
// oriented area light helper: centre c, aimed at t, half extents hu x hv
static QuadLight& area(Scene&s,vec3 c,vec3 t,float hu,float hv,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);auto&q=s.quad(c,u*hu,v*hv,L,false,spread);if(dot(q.n,d)<0){q.n=-q.n;std::swap(q.u,q.v);}return q;}
static void lights(World&w){Scene&s=w.s;
  // SUN: low afternoon light through the arched window, back left -> rim light, and the rays that the crystal bends onto the floor
  s.sun.dir=normalize(vec3(-E("SX",.70f),E("SY",.28f),-E("SZ",.15f)));s.sun.sinA=.0052f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.050f,74,E("SI",36.f));
  // window sky portals (cool)
  s.quad({ROOM_L-.40f,2.00f,-.10f},{0,0,-.90f},{0,1.25f,0},lightcol(.030f,240,E("WI",3.4f)),false);
  s.quad({-1.02f,1.85f,ROOM_ZB-.42f},{.88f,0,0},{0,.98f,0},lightcol(.030f,236,E("BI",3.2f)),false);
  // furnace mouths: proxies for the glowing chamber (mirrors and glass see the real chamber)
  const vec3 FC(1.92f,0,-1.72f),FF=normalize(vec3(-.46f,0,.89f)),FS=normalize(cross(vec3(0,1,0),FF));
  {auto&q=s.quad(FC+vec3(0,1.15f,0)+FF*.90f,FS*.20f,vec3(0,.18f,0),lightcol(.135f,58,E("FI",15.f)),false);if(dot(q.n,FF)<0){q.n=-q.n;std::swap(q.u,q.v);}q.proxy=true;q.caustic=true;}
  {auto&q=s.quad(FC+vec3(0,.40f,0)+FF*.95f,FS*.22f,vec3(0,.18f,0),lightcol(.145f,54,E("GI",9.f)),false);if(dot(q.n,FF)<0){q.n=-q.n;std::swap(q.u,q.v);}q.proxy=true;}
  // KEY: large soft north window behind the camera, left (off frame); FILL: dim room bounce, right
  area(s,{E("KX",-2.35f),E("KY",2.35f),E("KZ",3.3f)},{-.05f,1.05f,.1f},E("KS",1.0f),E("KT",1.0f),lightcol(E("KC",.010f),E("KH",70),E("KI",20.f)),E("KP",.6f));
  area(s,{2.6f,2.2f,4.6f},{0,.8f,0},1.1f,.9f,lightcol(.045f,288,E("CI",.50f)),1.f);
  // EYE: a small lamp near the line of sight; weak on the skin, it puts the catchlight in the pupils
  area(s,{E("EX",-1.73f),E("EY",1.50f),E("EZ",1.77f)},{-.08f,1.10f,.07f},.30f,.38f,lightcol(.012f,80,E("EL",18.f)),1.f);
  // TOP: small skylight high on the left; it draws the sheen band on the crown of the hair
  area(s,{E("TX",-.90f),3.02f,E("TZ",.50f)},{.0f,1.3f,.0f},.42f,.34f,lightcol(.030f,82,E("TI",42.f)),.8f);
  s.env=[](vec3 d){ // afternoon sky over receding hills and a tree line, all softened by distance haze
    float az=std::atan2(d.x,-d.z),t=d.y/std::max(.05f,std::sqrt(d.x*d.x+d.z*d.z));vec3 c=mix(lightcol(.030f,82,3.3f),lightcol(.050f,240,2.2f),smooth(-.02f,.45f,t));float cl=smooth(.05f,.45f,fbm(vec3(az*3.2f,t*9.f,2.f),4)+.15f)*smooth(.03f,.16f,t);c=mix(c,lightcol(.018f,70,3.7f),.55f*cl);
    struct Ly{float h,amp,f,tex,w;vec3 col;};static const Ly ly[]={{.075f,.050f,2.1f,0,.010f,lightcol(.032f,232,1.75f)},{.030f,.040f,4.3f,.006f,.008f,lightcol(.040f,190,1.18f)},{-.015f,.026f,9.f,.020f,.007f,lightcol(.062f,146,.74f)},{-.085f,.030f,5.f,.030f,.009f,lightcol(.078f,128,.62f)}};
    int k=0;for(auto&l:ly){float h=l.h+l.amp*fbm(vec3(az*l.f+k*7.f,k*3.f,0),2)+l.tex*fbm(vec3(az*l.f*9.f,k*5.f,1),3);float m=smooth(h+l.w,h-l.w,t);float tx=1+(k>1?.34f:.10f)*fbm(vec3(az*24.f,t*40.f,k*4.f),2);float lit=1+.35f*smooth(-.10f,0.f,t-h);c=mix(c,l.col*std::max(.3f,tx*lit),m);k++;}
    return c;};
  s.haze=E("HZ",.013f);s.hazeCol=oklch(.96f,.02f,80);s.hazeTop=6;
  auto T=[&](vec3 c,float r,float w){s.causticTargets.push_back({c,r});s.causticW.push_back(w);};T(gShoeWorn.x.pt({.11f,.06f,0}),.155f,E("CW",2.4f));T(gShoeHeld.x.pt({.11f,.06f,0}),.155f,2.f);
  for(vec3 c:{vec3(.30f,.06f,1.11f),vec3(.60f,.06f,1.12f),vec3(.90f,.06f,.87f),vec3(1.31f,.06f,1.10f),vec3(-.94f,.06f,1.13f)})T(c,.15f,E("CF",3.6f));extern std::vector<vec3> gPrisms;for(vec3 c:gPrisms)T(c,.165f,E("CP",2.2f));s.causticGain=E("CG",1.f);
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;o.maxDepth=40;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);
  auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("prin"))buildPrincess(w,0);
  if(has("room"))buildWorkshop(w);if(has("tool"))buildTools(w);if(has("shoe"))buildShoes(w);
  lights(w);renderScene(w.s,c,o);return 0;}
