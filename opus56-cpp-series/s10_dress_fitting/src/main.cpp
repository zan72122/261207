// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.80f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({.17f,1.12f,4.05f},{.045f,1.00f,0},35.5f,1920,1080,.002f),"全景"};
  m["princess"]={C({.12f,1.50f,3.1f},{gStand.x,1.18f,.05f},27,1200,1500,.005f),"プリンセス寄り"};
  m["dress"]={C({.1f,1.25f,3.8f},{gStand.x,.80f,0},29,1200,1200,0),"dress test"};
  m["face"]={C({.06f,1.500f,2.2f},{gStand.x+.005f,1.532f,.10f},9.8f,1200,1500,.0045f),"顔"};
  // telephoto views into the mirrors: sx,sy are image-plane tangents of this standing point
  auto tele=[&](float sx,float sy,float fov,int w,int h){Camera b=C({.15f,1.46f,4.35f},{.03f,1.07f,0},32.5f,w,h,0);vec3 f=normalize(b.at-b.pos),r=normalize(cross(f,b.up)),u=cross(r,f);Camera c=b;c.at=b.pos+(f+r*sx+u*sy)*6.f;c.fov=fov;c.w=w;c.h=h;c.aperture=0;c.focus=6;return c;};
  m["star"]={tele(-.300f,-.075f,14,1200,1500),"星屑(左の鏡)"};
  m["petal"]={tele(.340f,-.060f,14,1200,1500),"花びら(右の鏡)"};
  m["ice"]={tele(.075f,-.045f,12,1200,1500),"氷(二重反射)"};m["ice"].c.exposure=1.05f;m["petal"].c.exposure=.92f; // deeper in the mirrors: open the lens a little
  m["hems"]={C({.62f,.62f,2.80f},{.10f,.56f,-.6f},45,1920,1080,.0f),"4素材の裾"};
  if(getenv("CAM")){float v[8];if(sscanf(getenv("CAM"),"%f,%f,%f,%f,%f,%f,%f",v,v+1,v+2,v+3,v+4,v+5,v+6)==7)m["cam"]={C({v[0],v[1],v[2]},{v[3],v[4],v[5]},v[6],1920,1080,.002f),"trial camera"};}
  m["skirtL"]={C({.25f,1.0f,2.6f},{gStand.x+.12f,.62f,.25f},19,900,1100,0),"material lab: skirt"};
  m["bodL"]={C({.12f,1.42f,2.3f},{gStand.x,1.24f,.05f},14.5f,900,1000,0),"material lab: bodice"};
  for(const char*n:{"headF","head34","headL","labF","lab34","labS","labE"})m[n]=m["face"];
  return m;}
static void lights(World&w){Scene&s=w.s;auto L=[&](vec3 c,vec3 t,float hu,float hv,vec3 col,float spread,bool images=true){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hu,v*hv,col,false,spread);auto&q=s.quads.back();if(dot(q.n,d)<0){q.n=-q.n;std::swap(q.u,q.v);}q.images=images;};
  vec3 face=gStand+vec3(.05f,1.52f,.08f),waist=gStand+vec3(0,.95f,0);
  L({envF("KX",-1.45f),envF("KY",2.75f),envF("KZ",2.35f)},face,.42f,.42f,lightcol(.014f,70,envF("KI",20.f)),.45f);       // key: warm window-like softbox, camera left
  L({-.55f,1.95f,3.3f},face,.30f,.30f,lightcol(.018f,62,envF("EI",15.f)),.10f,false);                                // beauty dish near the lens: only the face, no mirror images
  L({envF("FX",1.55f),1.9f,2.6f},waist,.8f,.7f,lightcol(.040f,envF("FH",345.f),envF("FI",.9f)),1.f);                                  // fill: lilac, camera right
  L({envF("RX",1.35f),2.95f,-.35f},face,.30f,.30f,lightcol(.038f,78,envF("RI",26.f)),.35f);                              // rim: gold, behind right
  L({envF("BX",-1.9f),2.75f,.45f},face,.28f,.28f,lightcol(.055f,285,envF("BL",14.f)),.35f);                              // kicker: violet, behind left
  s.quad(room().at(ROOM_S*.5f,ROOM_S*.5f,ROOM_H-.02f),{1.5f,0,0},{0,0,1.5f},lightcol(.035f,300,envF("TI",.55f)),false);{auto&q=s.quads.back();if(q.n.y>0){q.n=-q.n;std::swap(q.u,q.v);}}
  s.fogS=envF("FOG",.035f);s.fogC=lightcol(.075f,300,envF("FOGL",.075f));s.fogD0=4.5f;s.env=[](vec3){return lightcol(.05f,290,.05f);};
}
// neutral portrait light for judging the face alone: big soft key, fill, hair light, plain backdrop colour
static void labLights(World&w,const Camera&c){Scene&s=w.s;vec3 f=normalize(c.pos-c.at),u=c.up,r=normalize(cross(u,f));Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;f=normalize(hd.vec({0,0,1}));r=normalize(hd.vec({1,0,0}));
  auto L=[&](vec3 p,float h,vec3 col){vec3 d=normalize(c.at-p),x=normalize(cross(vec3(0,1,0),d)),y=cross(d,x);s.quad(p,x*h,y*h,col*2.6f,false,1);auto&q=s.quads.back();if(dot(q.n,d)<0){q.n=-q.n;std::swap(q.u,q.v);}};
  L(c.at+f*1.3f-r*.9f+u*.8f,.38f,lightcol(.015f,75,9.f));L(c.at+f*1.2f+r*1.3f,.6f,lightcol(.02f,270,.9f));L(c.at-f*.9f+r*.7f+u*.9f,.3f,lightcol(.02f,80,7.f));s.env=[](vec3 d){return mix(lightcol(.02f,60,.22f),lightcol(.02f,265,.45f),sat(.5f+.5f*d.y));};}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;o.maxDepth=28;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(shot.rfind("head",0)==0||shot.rfind("lab",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=(shot=="headF"||shot=="labF")?0:((shot=="headL"||shot=="labS")?85:35);if(shot=="labE")a=12;a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=shot=="labE"?5.2f:15.5f;c.w=900;c.h=shot=="labE"?500:1000;c.aperture=0;c.focus=1;}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  if(shot=="full"||shot=="princess"||shot=="hems"||shot=="face")gLook=c.pos+vec3(0,shot=="face"?.05f:.10f,0); // she meets our eyes in the near mirror
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(shot.rfind("lab",0)!=0&&has("room"))buildRoom(w);if(shot.rfind("lab",0)!=0&&has("chand"))buildChandelier(w);bool lab=shot.rfind("lab",0)==0;if(lab)buildPrincess(w,has("hair")?5:1);else if(has("prin"))buildPrincess(w,7);if(has("magic"))buildMagic(w);
  if(getenv("MEASURE")){extern void measureFace();measureFace();if(atoi(getenv("MEASURE"))>1)return 0;}
  if(lab)labLights(w,c);else lights(w);renderScene(w.s,c,o);return 0;}
