// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.63f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({.42f,1.40f,5.75f},{.02f,1.275f,0},35,1920,1080,.006f),"全体像"};
  m["princess"]={C({-.35f,1.50f,3.1f},{.42f,1.18f,.1f},30,1200,1500,.006f,.57f),"プリンセス寄り"};
  m["dress"]={C({-.7f,1.25f,3.6f},{.52f,.78f,-.1f},32,1000,1200,0),"dress test"};
  m["uni"]={C({-.55f,1.25f,3.9f},{-1.05f,.95f,.05f},32,1100,1000,0),"unicorn"};
  m["unihead"]={C({.02f,1.62f,1.75f},{-.14f,1.50f,.15f},24,1200,1200,.004f),"unicorn head"};
  m["swan"]={C({1.2f,1.45f,1.2f},{2.30f,1.20f,-1.55f},28,900,900,0),"swan"};
  m["chand"]={C({.1f,1.9f,1.6f},{.18f,2.98f,-1.55f},28,1000,900,0),"chandelier"};
  m["face"]={C({-.38f,1.62f,1.75f},{.42f,1.53f,.12f},17,1200,1500,.006f),"顔"};
  m["portrait"]={C({E("PX",-.30f),1.58f,1.55f},{E("PA",.315f),E("PB",1.505f),.10f},E("PF",15.5f),1440,1800,.005f,.60f),"顔の寄り"};
  m["touch"]={C({-.02f,1.60f,2.45f},{.02f,1.495f,.12f},21.5f,1760,1100,.006f,.60f),"触れる手と二人の視線"};
  m["eyes"]={C({-.30f,1.60f,1.55f},{.312f,1.492f,.085f},4.6f,1500,1000,.0025f,.58f),"瞳の寄り"};
  m["melt"]={C({.55f,.75f,2.9f},{-.25f,.18f,.55f},30,1500,1000,.008f),"水たまりと花"};
  for(const char*n:{"headF","head34","headL"})m[n]=m["face"];
  return m;}
static void lights(World&w){Scene&s=w.s;
  // KEY (warm): low morning sun raking in through the left windows (rim on hair, glow in the ice) + soft warm window bounce camera-left on the faces
  s.sun.dir=normalize(vec3(-E("SX",.86f),E("SY",.36f),-E("SZ",.06f)));s.sun.sinA=.012f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.062f,62,E("SI",20.f));
  {vec3 c(E("KX",-4.2f),E("KY",4.0f),E("KZ",1.4f)),t(.25f,1.25f,.1f);vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);float hs=E("KS",1.0f);s.quad(c,u*hs,v*hs,lightcol(E("KC",.030f),58,E("KI",92.f)),false,E("KW",.35f));}
  if(E("EI",70.f)>0){vec3 c(-2.30f,2.12f,1.62f),t(.31f,1.51f,.07f);vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*.26f,v*.36f,lightcol(.022f,70,E("EI",70.f)),false,.16f);} // small eye light: window-shaped catchlight + cheekbone sheen
  {vec3 c(1.15f,3.35f,-1.75f),t(.40f,1.45f,.0f);vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*.42f,v*.30f,lightcol(.050f,74,E("RI",75.f)),false,.18f);} // candle glow from the chandelier side: hair rim
  // FILL (cool): sky through the backlit ice wall, vault skylight, open entrance behind camera
  s.quad({0,3.6f,HALL_ZB-1.55f},{4.2f,0,0},{0,4.0f,0},lightcol(.020f,242,E("BI",7.5f)),true);
  s.quad({0,7.2f,-1.f},{1.6f,0,0},{0,0,5.6f},lightcol(.050f,276,E("VI",.36f)),false);
  s.quad({2.8f,3.2f,8.4f},{2.4f,0,0},{0,2.0f,0},lightcol(.055f,280,E("CI",.40f)),false);
  // flip normals to face the room
  for(auto&q:s.quads){vec3 c(0,1.3f,0);if(dot(c-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}}
  // sky (above) / snow field (below) seen through windows
  s.env=[](vec3 d){vec3 sky=mix(lightcol(.030f,70,3.6f),lightcol(.050f,238,1.9f),smooth(-.02f,.22f,d.y));vec3 gr=lightcol(.026f,60,1.5f);return mix(gr,sky,smooth(-.03f,.03f,d.y));};
  s.haze=E("HZ",.008f);s.hazeCol=oklch(.97f,.01f,80);
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;float px=0,py=0,pz=0;bool pset=false;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--cache")gCache=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else if(a=="--cam"){pset=true;}else {printf("unknown %s\n",a.c_str());return 1;}}
  (void)px;(void)py;(void)pz;(void)pset;mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?22:(shot=="headL"?80:42);a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("hall"))buildHall(w);
#if 1
  if(has("chand"))buildChandelier(w);if(has("uni"))buildUnicorn(w,false);if(has("swan"))buildSwan(w);if(has("prin"))buildPrincess(w,0);if(has("water"))buildWaterFlowers(w);
#endif
  if(getenv("DBG")){extern void debugCatch(vec3,vec3);debugCatch(c.pos,{-2.30f,2.12f,1.62f});debugCatch(c.pos,{-4.2f,4.f,2.5f});return 0;}
  lights(w);renderScene(w.s,c,o);return 0;}
