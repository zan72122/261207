// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.68f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  auto foc=[](Camera c,vec3 f){c.focus=dot(f-c.pos,normalize(c.at-c.pos));return c;};const vec3 fc(-.10f,1.56f,.10f);
  m["full"]={foc(C({E("FX",.05f),E("FY",1.08f),E("FZ",5.25f)},{E("FA",.12f),E("FB",1.53f),0},E("FF",59.f),1920,1200,.007f),fc),"全景"};
  m["poster"]={foc(C({.0f,.92f,6.2f},{.05f,1.26f,0},72.5f,1200,1800,.007f),fc),"縦の全景"};
  m["princess"]={foc(C({-.55f,1.28f,3.9f},{.05f,.84f,0},35.f,1200,1500,.008f),fc),"プリンセス全身"};
  m["portrait"]={foc(C({E("PX",-.42f),E("PY",1.52f),E("PZ",1.75f)},{E("PA",-.045f),E("PB",1.535f),.06f},E("PF",17.f),1440,1800,E("PAP",.0030f),E("PEX",.52f)),fc+vec3(-.03f,.02f,.06f)),"顔の寄り"};
  m["crystal"]={C({E("CX",-.75f),E("CY",2.75f),E("CZ",2.0f)},{E("CA",.30f),E("CB",4.35f),-2.55f},E("CF",42.f),1600,1200,.006f),"結晶のシャンデリア"};
  m["floor"]={C({-1.5f,.62f,2.6f},{.15f,.10f,.25f},32,1600,1100,.006f),"裾と氷の床"};
  for(const char*n:{"headF","head34","headL","headR","eyes"})m[n]=m["portrait"];
  return m;}
static void lights(World&w){Scene&s=w.s;
  auto aim=[&](vec3 c,vec3 t,float hu,float hv,vec3 L,float sp){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hu,v*hv,L,false,sp);};
  // MOON: rakes in through the left-back window, through its crystal rose, onto the dance floor (photon-mapped)
  vec3 rose=HALLC+vec3(-std::sin(PI/3)*(HAP+.3f),3.55f+1.42f,-std::cos(PI/3)*(HAP+.3f));vec3 tgt(E("MX",.25f),0,E("MZ",.55f));s.sun.dir=normalize(rose-tgt);s.sun.sinA=.0045f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.045f,262,E("SI",32.f));
  s.causticTargets.push_back({rose,2.35f});s.causticY=-.05f;
  // KEY: warm chandelier glow, camera-left and high, in front of her face
  aim({E("KX",-3.3f),E("KY",3.7f),E("KZ",1.9f)},{0,1.45f,.05f},.95f,.95f,lightcol(E("KC",.034f),64,E("KI",62.f)),.35f);
  if(E("EI",40.f)>0)aim({-1.9f,2.25f,2.3f},{-.05f,1.57f,.08f},.26f,.36f,lightcol(.022f,70,E("EI",40.f)),.16f); // eye light
  // RIM: candle light from the great chandelier, behind-right and above
  aim({1.9f,3.5f,-2.0f},{0,1.35f,0},.45f,.35f,lightcol(.050f,72,E("RI",70.f)),.20f);
  for(auto&q:s.quads)q.round=true; // the three lamps on her read as round lanterns in the eyes
  // a cold spot from the vault that only grazes the hanging crystals: rims and ridges light up, the room stays dark
  aim({E("GX",-3.6f),E("GY",7.4f),E("GZ",1.6f)},{.35f,4.6f,-2.75f},.55f,.55f,lightcol(.040f,232,E("GI",55.f)),.035f);
  aim({3.6f,7.0f,-6.6f},{.35f,4.8f,-2.75f},.5f,.5f,lightcol(.045f,250,E("GI",55.f)*.16f),.04f);
  // cool twilight through the three far windows, soft violet fill from the hall behind the camera
  for(int k:{0,1,5}){float a=PI/3*k;vec3 c=HALLC+vec3(-std::sin(a),0,-std::cos(a))*(HAP-.45f)+vec3(0,3.6f,0);aim(c,vec3(0,1.2f,0),2.2f,2.5f,lightcol(k==0?.060f:.055f,k==0?330.f:268.f,E("BI",1.15f)),1.f);}
  aim({2.6f,3.4f,6.0f},{0,1.2f,0},2.0f,1.5f,lightcol(.050f,282,E("CI",.45f)),1.f);
  aim(HALLC+vec3(0,9.6f,0),HALLC+vec3(0,0,.001f),2.6f,2.6f,lightcol(.055f,262,E("VI",.30f)),1.f);
  for(auto&q:s.quads){vec3 c(0,1.3f,-.5f);if(dot(c-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}}
  {extern const vec3 gCrystalAbovePalm;s.pts.insert(s.pts.begin(),{gCrystalAbovePalm+vec3(-.012f,.0f,.034f),.005f,lightcol(.055f,72,E("CPI",.070f))});s.pts.insert(s.pts.begin(),{gCrystalAbovePalm+vec3(-.05f,.07f,-.06f),.006f,lightcol(.03f,236,E("CPJ",.060f))});}
  // sky: afterglow on the horizon rising through rose and violet to deep blue, first stars
  s.env=[](vec3 d){float y=d.y;float az=std::atan2(d.x,-d.z);float glow=std::exp(-sqr((az+.25f)/1.1f));vec3 a=lightcol(.085f,48,2.3f*(.35f+.65f*glow)),b=lightcol(.085f,12,1.25f*(.45f+.55f*glow)),c=lightcol(.080f,318,.55f),e=lightcol(.085f,268,.16f);
    vec3 k=y<.10f?mix(a,b,smooth(.0f,.10f,y)):(y<.26f?mix(b,c,smooth(.10f,.26f,y)):mix(c,e,smooth(.26f,.62f,y)));float cl=smooth(.0f,.55f,fbm(vec3(d.x*3.f,d.y*16.f,d.z*3.f)+vec3(2,5,1),4))*smooth(.30f,.06f,y)*smooth(.0f,.04f,y);k=mix(k,lightcol(.10f,30,1.7f*(.3f+.7f*glow)),.55f*cl);
    if(y>.22f){vec3 q=d*140.f;vec3 i=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));if(i.x<.012f){vec3 cc=vec3(std::floor(q.x),std::floor(q.y),std::floor(q.z))+vec3(.5f);float r=length(q-cc);k+=lightcol(.03f,250,3.f*i.y)*smooth(.35f,.1f,r)*smooth(.22f,.4f,y);}}
    return y<-.01f?lightcol(.05f,270,.35f):k;};
  // dust shows only the shaft that enters through the left-back window: one clean beam instead of three overlapping ones
  {vec3 sd=s.sun.dir;s.hazeDens=[sd](vec3 p){vec3 q=p-HALLC;vec3 n(-std::sin(PI/3),0,-std::cos(PI/3)),t(std::cos(PI/3),0,-std::sin(PI/3));float k=(HAP-dot(q,n))/dot(sd,n);return smooth(3.3f,2.7f,std::fabs(dot(q+sd*k,t)))*smooth(0.f,2.2f,HAP-dot(q,n));};}
  s.sunFlag=[](vec3 p){vec3 q=p-vec3(0,1.46f,.04f);float d=length(q*vec3(1,.95f,1));return smooth(.38f,.66f,d);}; // the moon is flagged off her face and hair
  s.haze=E("HZ",.017f);s.hazeCol=oklch(.95f,.02f,262);
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  if(shot=="portrait"){vec3 e=(princess().eyeC[0]+princess().eyeC[1])*.5f+vec3(-.004f,-.01f,.014f);c.focus=dot(e-c.pos,normalize(c.at-c.pos));}
  if(shot.rfind("head",0)==0||shot=="eyes"){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?80:(shot=="headR"?-40:38));if(shot=="eyes")a=22;a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;if(shot=="eyes"){c.at=cen+u*.022f;c.pos=c.at+(f*std::cos(a)+r*std::sin(a))*1.1f;c.fov=5.2f;c.w=1600;c.h=900;c.aperture=E("EAP",.008f);c.focus=1.1f;}}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("prin")||has("hall")||has("chan"))buildFlakes(w);if(has("hall"))buildHall(w);if(has("chan"))buildChandeliers(w);if(has("prin"))buildPrincess(w,0);
  lights(w);renderScene(w.s,c,o);return 0;}
