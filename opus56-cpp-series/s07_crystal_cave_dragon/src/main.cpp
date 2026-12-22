// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include "dragon.h"
#include <map>
#include <sys/stat.h>
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
static std::map<std::string,Camera> shots(){std::map<std::string,Camera> m;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.62f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]=C({E("FX",.34f),E("FY",.90f),E("FZ",3.55f)},{E("FAX",.02f),E("FAY",.64f),0},E("FF",31.5f),1800,1200,.013f);
  m["wide"]=C({.45f,1.35f,6.2f},{0,1.35f,0},50,1920,1080,0);
  m["pair"]=C({E("JX",.42f),E("JY",.86f),E("JZ",2.35f)},{E("JAX",-.02f),E("JAY",.745f),.05f},E("JF",27),1600,1200,.011f);
  {vec3 e=(princess().eyeC[0]+princess().eyeC[1])*.5f;printf("eyes %.3f %.3f %.3f\n",e.x,e.y,e.z);m["face"]=C(e+vec3(E("PX",.74f),E("PY",.085f),E("PZ",1.10f)),e+vec3(E("PAX",.055f),E("PAY",-.030f),0),E("PF",19.3f),1200,1500,.0035f);}
  m["princess"]=C({E("WX",.66f),E("WY",.93f),E("WZ",2.05f)},{E("WAX",-.20f),E("WAY",.80f),.06f},E("WF",27),1200,1500,.009f);
  m["dragon"]=C({E("GX",.16f),E("GY",.80f),E("GZ",1.45f)},{.20f,.735f,.06f},E("GF",24),1500,1200,.007f);
  m["candy"]=C({E("DX",-.15f),E("DY",1.02f),E("DZ",1.02f)},gCandy+vec3(E("DAX",.046f),-.004f,0),E("DF",17.5f),1500,1000,.004f);
  m["crystal"]=C({E("QX",1.44f),E("QY",.38f),E("QZ",1.62f)},{E("QAX",1.03f),E("QAY",.155f),.0f},E("QF",23.5f),1500,1200,.006f);
  m["hero"]=C({-.2f,1.15f,2.0f},gHeroC,42,1200,1200,0);
  for(const char*n:{"headF","head34","headL"})m[n]=m["face"];
  return m;}
static void aim(Scene&s,vec3 c,vec3 t,float hu,float hv,vec3 L,float spread,bool vis=false){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);{float f=vis?.30f:.75f,k=1/sqr(1-f*.5f);s.quad(c,u*hu,v*hv,L*k,vis,spread);s.quads.back().fade=f;}if(dot(t-c,s.quads.back().n)<0){auto&q=s.quads.back();q.n=-q.n;std::swap(q.u,q.v);}}
static void lights(World&w){Scene&s=w.s;vec3 face(-.42f,.95f,.08f),pair(-.05f,.70f,.12f);
  // SUN: comes down the shafts from behind-left, narrow and bright
  s.sun.dir=gSunDir;s.sun.sinA=.007f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(E("SC",.052f),E("SHUE",24),E("SI",170.f));
  // KEY: sunlight bounced off the pale floor and crystals, soft and warm, camera-left and high
  aim(s,{-1.7f,2.3f,2.5f},pair,.50f,.50f,lightcol(E("KC",.040f),62,E("KI",20.f)),.4f);
  // second warm source from the dragon's side (light scattered by the rose crystals)
  aim(s,{1.75f,1.95f,1.75f},face,.42f,.42f,lightcol(.034f,60,E("RI",57.f)),.4f);
  // a small warm card for the open hand of sweets, which her own sleeve and arm shade from the key
  aim(s,{1.2f,1.45f,1.9f},{-.09f,.57f,.07f},.22f,.22f,lightcol(.022f,330,E("HI",130.f)),.18f);
  // EYE LIGHT: small bright card placed by the mirror law so that its reflection sits in the upper iris for the close-up camera
  {vec3 e=(princess().eyeC[0]+princess().eyeC[1])*.5f;float az=E("LA",8.f)*PI/180,el=E("LE",8.f)*PI/180;aim(s,e+vec3(std::cos(el)*std::cos(az),std::sin(el),std::cos(el)*std::sin(az))*2.1f,e,.32f,.40f,lightcol(.020f,75,E("EI",44.f)),.6f,true);}
  {vec3 e=dragonEyes();aim(s,e+normalize(vec3(E("DLX",-.70f),.43f,.58f))*1.9f,e,.20f,.24f,lightcol(.030f,80,E("DI",70.f)),.6f,true);}
  // BOUNCE: light coming back up from the pool, opens the shadows under chins and sleeves
  aim(s,{.35f,.06f,2.3f},{-.1f,.65f,.1f},.9f,.22f,lightcol(.045f,330,E("PO",5.f)),1);
  // RIM: skylight behind them, separates hair and wings from the dark cave
  aim(s,{-.9f,3.1f,-2.0f},{-.2f,.8f,0},.45f,.35f,lightcol(.045f,85,E("TI",34.f)),.4f);
  aim(s,{2.2f,2.4f,-2.0f},{.2f,.75f,0},.45f,.45f,lightcol(.085f,235,E("UI",20.f)),.4f);
  // cool cave fill from the skylight openings, violet from the deep end
  aim(s,{0,4.4f,.6f},{0,0,.3f},1.6f,1.2f,lightcol(.075f,282,E("VI",1.1f)),1);
  aim(s,{.4f,1.9f,6.6f},{0,.9f,0},1.5f,1.0f,lightcol(.070f,300,E("CI",.50f)),1);
  // tall soft strips outside the frame: they add little light but draw long clean reflections down the crystal faces
  aim(s,{-3.0f,1.5f,1.1f},{-1.4f,1.2f,-1.3f},.16f,1.25f,lightcol(.030f,250,E("SH",4.f)),1);aim(s,{.9f,3.3f,1.6f},{-1.3f,1.3f,-1.3f},.9f,.12f,lightcol(.040f,330,E("SH",4.f)),1);aim(s,{3.3f,1.4f,.9f},{1.4f,.6f,-1.2f},.16f,1.2f,lightcol(.040f,300,E("ST",10.f)),1);
  // light that lives inside the crystal clusters
  auto glow=[&](vec3 p,float C,float h,float I){s.pts.push_back({p,.02f,lightcol(C,h,I*E("GI",1.f))});};
  // deep end of the cave: points, not panels, because a panel would be seen as a hard-edged patch through the clear selenite
  glow({1.8f,2.6f,-9.2f},.090f,225,E("BI",26.f));glow({-3.0f,3.3f,-5.7f},.100f,315,E("AI",20.f));glow({3.5f,1.0f,-5.2f},.110f,340,E("PI1",7.f));
  glow({1.3f,1.1f,-6.6f},.10f,205,1.6f);glow({-1.0f,.7f,-5.6f},.10f,330,.8f); /* depth */
  glow({gCandy.x-.035f,gCandy.y+.075f,gCandy.z+.085f},.050f,75,.030f); /* a spark of light on the sweet */
  glow({.07f,.70f,.50f},.030f,75,E("PL",.40f)); /* fills the shadowed palm of sweets */
  glow({-1.95f,1.05f,-2.15f},.12f,285,.9f);glow({-1.05f,.55f,-2.05f},.10f,215,.45f); /* behind the clear crystals */
  glow({2.45f,.42f,-1.0f},.13f,312,.55f);glow({-2.35f,.34f,.15f},.13f,300,.40f);glow({1.02f,.10f,-.12f},.06f,190,.035f);glow({1.55f,.28f,-1.75f},.08f,15,.13f);glow({-.95f,.30f,-2.3f},.10f,210,.45f);glow({.35f,.3f,-2.9f},.08f,85,.40f);glow({-3.4f,1.5f,-1.5f},.13f,310,.7f);glow({3.8f,1.9f,-2.3f},.13f,320,.7f);glow({-1.62f,.10f,.95f},.12f,75,.05f);glow({-1.75f,.25f,2.75f},.13f,295,.12f);glow({2.3f,.2f,2.55f},.10f,205,.10f);
  s.env=[](vec3 d){return mix(lightcol(.030f,85,2.5f),lightcol(.050f,245,4.5f),smooth(.1f,.9f,d.y));};
  s.haze=E("HZ",.10f);s.hazeCol=oklch(.93f,.022f,300);s.hazeTop=9;s.beamGain=E("BG",8.f);
  s.volLo={-4.6f,-.3f,-6.5f};s.volHi={4.6f,4.6f,3.6f};s.volCell=E("VC",.030f);
  s.causticTargets={{gHeroHit,.13f}};s.causticY=-.3f;
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render";RenderOpts o;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{return std::string(argv[++i]);};auto nf=[&]{return (float)atof(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--spp")o.spp=nf();else if(a=="--scale")o.scale=nf();else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=nf();o.cy0=nf();o.cx1=nf();o.cy1=nf();}
    else if(a=="--detail")gDetail=nf();else if(a=="--exposure")ex=nf();else if(a=="--time")o.timeLimit=nf();else if(a=="--photons")o.photons=nf();else if(a=="--photonr")o.photonR=nf();else if(a=="--adaptive")o.adaptive=nf();else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=nf();else if(a=="--depth")o.maxDepth=nf();else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=nf();
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot];if(ex>0)c.exposure=ex;
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*.022f+f*(-.01f);float a=shot=="headF"?0:(shot=="headL"?88:38);a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a)*E("HS",1.f))*1.1f;c.up=u;c.fov=15.5f;c.w=900;c.h=1000;c.aperture=0;c.focus=1;}
  World w;buildMaterials(w);
  if(has("cave"))buildCave(w);if(has("crys"))buildCrystals(w);if(has("drag"))buildDragon(w);if(has("candy"))buildCandy(w);if(has("prin"))buildPrincess(w,3);else if(has("head"))buildPrincess(w,has("hair")?2:0);
  if(has("cave"))buildGrit(w);
  lights(w);if(getenv("STUDIO")){extern void studio(Scene&);studio(w.s);}renderScene(w.s,c,o);return 0;}
// neutral look-dev light box for judging forms (not used in the final pictures)
void studio(Scene&s){s.quads.clear();s.pts.clear();s.sun.E=vec3(0);s.haze=0;s.volCell=0;vec3 t=(princess().eyeC[0]+princess().eyeC[1])*.5f;Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 f=normalize(hd.vec({0,0,1})),r=normalize(hd.vec({1,0,0})),u=normalize(hd.vec({0,1,0}));aim(s,t+f*1.6f+r*(-1.0f)+u*1.1f,t,.45f,.45f,lightcol(.02f,70,12.f),1);aim(s,t+f*1.2f+r*1.9f+u*.2f,t,.6f,.6f,lightcol(.03f,260,2.2f),1);aim(s,t-f*1.5f+r*.6f+u*1.2f,t,.4f,.4f,lightcol(.02f,80,10.f),1);s.env=[](vec3 d){return lightcol(.02f,270,.35f+.25f*d.y);};}
