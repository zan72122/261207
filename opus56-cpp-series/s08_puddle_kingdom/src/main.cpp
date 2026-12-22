// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.63f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({E("CX",.02f),E("CY",.50f),E("CZ",4.95f)},{E("AX",-.06f),E("AY",.32f),1.0f},E("FV",35.5f),1920,1080,.0018f),"全景"};
  m["princess"]={C({-.74f,.66f,3.45f},{.46f,.665f,.20f},34.5f,1200,1500,.006f),"プリンセス寄り"};
  m["portrait"]={C({E("CX",-.42f),E("CY",1.33f),E("CZ",1.68f)},{E("AX",.525f),E("AY",1.482f),.12f},E("FV",15.4f),1440,1800,.0075f),"顔の寄り"};
  m["ripple"]={C({E("CX",1.50f),E("CY",.46f),E("CZ",2.05f)},{E("AX",.34f),E("AY",.085f),.40f},E("FV",30),1800,1200,.004f),"つま先と虹の波紋"};
  m["kingdom"]={C({-1.12f,.21f,3.75f},{-.93f,.235f,2.0f},31,1800,1200,.0035f),"水たまりの王国"};
  m["eyes"]={C({-.12f,1.30f,1.75f},{.56f,1.50f,.12f},5,1500,1000,.0025f),"瞳の寄り"};
  m["body"]={C({-.75f,1.0f,3.6f},{.55f,.80f,.1f},29,900,1200,0),"pose check"};
  m["crown"]=m["princess"];m["toe"]=m["princess"];
  for(const char*n:{"headF","head34","headL","headN"})m[n]=m["body"];
  return m;}
static void lights(World&w,vec3 cam){Scene&s=w.s;buildSky(s);
  s.sun.dir=SUNDIR;s.sun.sinA=.010f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.075f,66,E("SI",13.f));
  auto soft=[&](vec3 c,vec3 t,float hu,float hv,vec3 L,float sp){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hu,v*hv,L,false,sp);auto&q=s.quads.back();if(dot(t-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}};
  soft({E("KX",-2.4f),E("KY",2.7f),E("KZ",3.6f)},{.55f,1.22f,.12f},.85f,.70f,lightcol(.016f,55,E("KI",25.f)),.42f);          // warm bounce from the sunlit square, camera left
  // eye light: the bright puddle mirrored in both irises. It is placed per camera so that its reflection sits high on the iris.
  if(E("EI",5.f)>0){Princess&P=princess();vec3 C=(P.eyeC[0]+P.eyeC[1])*.5f,g=normalize(P.eyeAxis[0]+P.eyeAxis[1]),x=normalize(cross(vec3(0,1,0),g)),y=cross(g,x),v=normalize(cam-C);float R=P.eyeR,rc=.525f*R,bul=.0027f*R/.012f,Rc=(rc*rc+bul*bul)/(2*bul),a=E("EU",-.16f)*.5f*R,b=E("EV",.40f)*.5f*R;vec3 n=normalize(x*a+y*b+g*std::sqrt(Rc*Rc-a*a-b*b)),d=n*(2*dot(v,n))-v;printf("eye light from %.2f %.2f %.2f\n",d.x,d.y,d.z);soft(C+d*1.9f,C,.29f,.36f,lightcol(.012f,70,E("EI",3.6f)),.16f);}
  soft({-2.3f,1.35f,4.3f},KING+vec3(.05f,.20f,.1f),.40f,.30f,lightcol(.030f,72,E("FI",11.f)),.12f); // the same bounce light, reaching the little town
  if(cam.x>1)soft({2.3f,1.0f,2.7f},vec3(STEP.x+.1f,.12f,STEP.z-.1f),.5f,.35f,lightcol(.022f,50,E("RI",9.f)),.18f); // reverse angle only: a card on the shadow side
  soft({3.3f,2.50f,-2.65f},{3.3f,1.0f,-2.70f},.95f,.55f,lightcol(.070f,72,E("II",6.f)),1.f); // lamps inside the shop            // eye light
  s.haze=E("HZ",.006f);s.hazeCol=oklch(.96f,.03f,75);s.fog=E("FG",.011f);s.fogA=oklch(.80f,.055f,320)*1.0f;s.fogB=oklch(.87f,.062f,40)*1.30f;
}
int main(int argc,char**argv){setvbuf(stdout,nullptr,_IOLBF,0);std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?-80:(shot=="headN"?35:-35));a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.1f;c.up=u;c.fov=E("HF",17.f);c.w=900;c.h=1000;c.aperture=0;c.focus=1;}
  if(shot=="full")c.focus=4.15f; // both the kingdom and the princess stay crisp
  if(shot=="toe"){c.at=vec3(STEP.x,0,STEP.z+.12f);c.fov=12.f;c.w=1200;c.h=800;c.focus=length(c.at-c.pos);}
  if(shot=="crown"){Princess&P=princess();c.at=(P.eyeC[0]+P.eyeC[1])*.5f+vec3(.03f,-.02f,0);c.fov=7.5f;c.w=1000;c.h=1000;c.focus=length(c.at-c.pos);}
  if(shot=="eyes"||shot=="portrait"||shot=="princess"){Princess&P=princess();vec3 e=(P.eyeC[0]+P.eyeC[1])*.5f;if(shot=="eyes"){c.pos=shots()["portrait"].c.pos;c.at=e+vec3(0,.004f,0);c.fov=3.7f;}c.focus=dot(e-c.pos,normalize(c.at-c.pos));} // focus on the eyes
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("street"))buildStreet(w);if(has("water"))buildWater(w);if(has("king"))buildKingdom(w);if(has("prin"))buildPrincess(w,0);else if(has("face"))buildPrincess(w,1);if(has("flora"))buildFlora(w);
  if(has("water"))w.s.causticTargets.push_back({vec3(STEP.x,0,STEP.z),1.1f});
  lights(w,c.pos);
  if(getenv("STUDIO")){Scene&s=w.s;s.quads.clear();s.sun.E=vec3(0);s.fog=s.haze=0;vec3 f=normalize(c.pos-c.at),u=c.up,r=normalize(cross(u,f));auto q=[&](float x,float y,float z,float hs,vec3 L){vec3 p=c.at+r*x+u*y+f*z,d=normalize(c.at-p),a=normalize(cross(u,d)),b=cross(d,a);s.quad(p,a*hs,b*hs,L,false,1.f);auto&k=s.quads.back();if(dot(c.at-k.c,k.n)<0){k.n=-k.n;std::swap(k.u,k.v);}};q(-.9f,.8f,1.3f,.38f,lightcol(.012f,75,E("SK",9)));q(1.3f,.1f,1.2f,.6f,lightcol(.01f,250,1.1f));q(.9f,1.1f,-1.f,.3f,lightcol(.01f,75,5));}
  renderScene(w.s,c,o);return 0;}
