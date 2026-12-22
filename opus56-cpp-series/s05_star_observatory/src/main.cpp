// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){
  std::map<std::string,Shot> m;
  auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({.10f,1.42f,4.30f},{.16f,1.62f,0},42,1920,1080,.004f,1.f),"全景"};
  return m;}
// head-relative cameras for face look-dev: F = 3/4 from the light side, 34, side, front
static bool headCam(const std::string&shot,Camera&c){
  float a;if(shot=="head0")a=0;else if(shot=="headF")a=-24;else if(shot=="head34")a=-45;else if(shot=="headL")a=-85;else if(shot=="headR")a=35;else if(shot=="eyeZ")a=-20;else return false;
  Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;
  vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));
  cen=cen-u*.022f-f*.01f;a*=PI/180;
  if(shot=="eyeZ"){c.at=princess().eyeC[1]+f*.01f;c.pos=c.at+(f*std::cos(a)+r*std::sin(a))*.8f;c.fov=3.6f;c.w=1000;c.h=700;}
  else{c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.3f;c.fov=13.2f;c.w=900;c.h=1050;}
  c.up=u;c.aperture=0;c.focus=1;c.exposure=.62f;return true;}
static void quadAt(Scene&s,vec3 c,vec3 t,float hw,float hh,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hw,v*hh,L,false,spread);auto&q=s.quads.back();if(dot(t-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}}
// neutral portrait studio for judging form and skin: soft key, weak fill, rim — not used in the final pictures
static void studio(World&w){Scene&s=w.s;Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 c=(princess().eyeC[0]+princess().eyeC[1])*.5f;
  vec3 f=normalize(hd.vec({0,0,1})),u(0,1,0),r=normalize(cross(u,f));
  quadAt(s,c+f*1.3f-r*.9f+u*.75f,c,.38f,.5f,lightcol(.02f,70,20.f),1);
  quadAt(s,c+f*1.4f+r*1.4f+u*.1f,c,.8f,.8f,lightcol(.03f,270,1.6f),1);
  quadAt(s,c-f*1.0f+r*.8f+u*.9f,c,.3f,.4f,lightcol(.03f,250,9.f),1);
  s.env=[](vec3 d){return lightcol(.035f,275,.28f+.1f*d.y);};}
static void lights(World&w){Scene&s=w.s;s.env=[](vec3 d){return lightcol(.06f,275,.03f);};}
int main(int argc,char**argv){
  std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;Camera cam;bool lab=false;
  for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};auto nf=[&]{return (float)atof(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=nf();else if(a=="--scale")o.scale=nf();else if(a=="--out")o.out=nx();
    else if(a=="--crop"){o.cx0=nf();o.cy0=nf();o.cx1=nf();o.cy1=nf();}
    else if(a=="--detail")gDetail=nf();else if(a=="--exposure")ex=nf();else if(a=="--time")o.timeLimit=nf();else if(a=="--photons")o.photons=nf();else if(a=="--photonr")o.photonR=nf();
    else if(a=="--adaptive")o.adaptive=nf();else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--measure")mode="measure";else if(a=="--bloom")o.bloom=nf();else if(a=="--depth")o.maxDepth=nf();
    else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=nf();else if(a=="--lab")lab=true;
    else{printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);
  if(mode=="measure"){measureFace();return 0;}
  auto sh=shots();if(sh.count(shot))cam=sh[shot].c;else if(headCam(shot,cam))lab=lab||!getenv("NOLAB");else{printf("no shot\n");return 1;}
  if(ex>0)cam.exposure=ex;
  if(mode=="post"){postProcess(o.out,cam.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("room"))buildRoom(w);if(has("scope"))buildTelescope(w);if(has("jars"))buildJars(w);if(has("props"))buildProps(w);if(has("trail"))buildTrail(w);
  if(has("prin")||has("face")||has("hair"))buildPrincess(w,parts=="all"?"prin":parts);
  if(lab)studio(w);else lights(w);
  renderScene(w.s,cam,o);return 0;}
