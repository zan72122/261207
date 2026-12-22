// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=1.f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C(CAM_POS,CAM_AT,CAM_FOV,1920,1080,.004f),"全景"};
  m["wide180"]={C({0,2.25f,5.9f},{0,2.25f,12.f},60,1600,900,0),"camera-reverse check"};
  m["princess"]={C(BUB_C+vec3(-1.05f,.18f,4.0f),BUB_C+vec3(.0f,.0f,0),25,1600,1600,.003f),"プリンセス寄り"};
  m["portrait"]={C(PELVIS+vec3(-.63f,.775f,1.65f),PELVIS+vec3(-.150f,.622f,.07f),18.8f,1700,1800,.004f),"顔の寄り"};
  m["letter"]={C(MAIL_C+vec3(-.27f,.03f,.98f),MAIL_C+vec3(.075f,-.012f,0),22,1800,1200,.006f),"手紙のシャボン玉(薄膜と映り込み)"};m["letter"].c.nearCut=.60f;m["letter"].c.focus=.90f;
  m["post"]={C({-1.4f,2.0f,.2f},{-2.72f,2.12f,-5.4f},30,1500,1500,0),"post-master"};
  m["film"]={C({-1.45f,2.80f,-2.35f},{-1.955f,2.985f,-5.1f},29.4f,1640,1640,.0035f),"生まれかけのシャボン玉(薄膜の干渉と映る景色)"};
  m["portrait"].c.nearCut=1.0f;
  for(const char*n:{"headF","head34","headL","headT","face"})m[n]=m["portrait"];m["face"].desc="瞳・まつ毛・肌の寄り";
  return m;}
static void lights(World&w){Scene&s=w.s;s.sun.dir=gSunDir;s.sun.sinA=.0085f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.062f,68,E("SI",20.f));
  auto soft=[&](vec3 c,vec3 t,float hx,float hy,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hx,v*hy,L,false,spread);if(dot(t-c,s.quads.back().n)<0)s.quads.back().n=-s.quads.back().n;};
  const vec3 F=PELVIS+vec3(-.14f,.648f,.07f); // the princess' face
  soft(F+vec3(-1.75f,1.75f,2.2f),F,.62f,.62f,lightcol(.032f,50,E("KI",17.f)),.30f);   // key: a sunlit cloud, camera left
  soft(F+vec3(2.2f,.6f,2.2f),F,.8f,.8f,lightcol(.045f,262,E("FI",3.2f)),.35f);        // fill: open sky, camera right
  soft(F+vec3(1.3f,1.25f,-1.5f),F+vec3(0,-.05f,0),.35f,.45f,lightcol(.060f,75,E("RI",22.f)),.22f);} // rim on the far side of the hair
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;std::vector<float> cam;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else if(a=="--cam"){for(int k=0;k<7;k++)cam.push_back(atof(nx().c_str()));}else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(cam.size()==7){c.pos={cam[0],cam[1],cam[2]};c.at={cam[3],cam[4],cam[5]};c.fov=cam[6];c.focus=length(c.at-c.pos);}if(ex>0)c.exposure=ex;
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({-1,0,0}));cen=cen-u*.022f+f*(-.01f);if(shot=="headT")cen=cen+u*.07f;float a=shot=="headF"||shot=="headT"?4:(shot=="headL"?85:-32);a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;if(shot=="headT")c.pos+=u*.75f;c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;c.nearCut=.65f;}
  if(shot=="face"){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 e=(princess().eyeC[0]+princess().eyeC[1])*.5f,f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0}));c.at=e-u*.026f+f*.01f;c.fov=7.6f;c.w=1650;c.h=1320;c.aperture=.0032f;c.focus=length(e+f*.012f-c.pos);}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);buildSky(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("land"))buildLand(w);if(has("flora"))buildFlora(w);if(has("tree"))buildTrees(w);if(has("castle"))buildCastle(w);if(has("bub"))buildBubbles(w);if(has("post"))buildPostmaster(w);if(has("prin"))buildPrincess(w,0);if(has("body"))buildPrincess(w,1);
  lights(w);renderScene(w.s,c,o);return 0;}
