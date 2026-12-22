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
  m["full"]={C({E("FX",.16f),E("FY",1.40f),E("FZ",4.25f)},{E("AX",.18f),E("AY",1.315f),0},E("FF",42),1920,1080,.0012f,2.2f),"全景"};m["room"]=m["full"];m["scope"]={C({E("SX",2.05f),E("SY",2.02f),E("SZ",.62f)},{E("TX",1.47f),E("TY",1.99f),E("TZ",-.68f)},E("SF",34),1500,1200,.006f,2.2f),"真鍮の望遠鏡の寄り"};
  {vec3 c=PRINCESS_POS+vec3(.082f,1.502f,.060f);float a=E("QAZ",33)*PI/180;m["face"]={C(c+vec3(std::sin(a)*1.05f,E("QY",.0f),std::cos(a)*1.05f),c,E("QF",17.5f),1500,1500,.007f,2.2f),"顔の寄り"};m["face"].c.focus=.98f;}m["desk"]={C({-.9f,1.45f,1.6f},{-2.1f,.95f,-.6f},36,1200,900,0,2.2f),""};m["crate"]={C({.75f,.75f,2.3f},{.95f,.18f,.55f},30,1200,900,0,2.2f),""};m["shelf"]={C({-1.f,1.6f,-1.6f},{-1.4f,1.6f,-4.4f},40,1200,900,0,2.2f),""};
  // portrait of the princess with the jar; camera direction is given relative to her
  {vec3 c=PRINCESS_POS+vec3(.150f,1.43f,.10f);float a=E("PAZ",21)*PI/180;m["prin"]={C(c+vec3(std::sin(a)*1.95f,E("PY",.05f),std::cos(a)*1.95f),c,E("PF",24),1200,1500,.010f,2.2f),"プリンセスの寄り"};m["prin"].c.focus=1.90f;}
  {vec3 c=HERO_JAR.base+vec3(E("JX",-.045f),E("JY",.176f),0);float a=E("JAZ",20)*PI/180;m["jar"]={C(c+vec3(std::sin(a)*.80f,E("JH",.05f),std::cos(a)*.80f),c,E("JF",33),1200,1500,.006f,2.2f),"瓶の寄り"};m["jar"].c.focus=.80f;}
  {vec3 c=HERO_JAR.base+vec3(E("UX",.0f),E("UY",.058f),0);float a=E("UAZ",10)*PI/180;m["sugar"]={C(c+vec3(std::sin(a)*.46f,E("UH",.13f),std::cos(a)*.46f),c,E("UF",25),1500,1200,.0035f,1.85f),"瓶の底の星くず（素材の寄り）"};m["sugar"].c.focus=.425f;}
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
static void lights(World&w,const std::string&shot){Scene&s=w.s; // moon through the slit, bounce from the lit room behind the camera, everything else are the stars themselves
  // per-shot trim of the auxiliary lights, as a photographer would re-rig for a close-up {moon, fill, key, scope}
  std::array<float,4> k={9.0f,2.0f,3.6f,3.6f};if(shot=="prin"||shot=="face")k={.9f,2.2f,1.3f,.6f};if(shot=="face")k[0]=.5f;if(shot=="jar"||shot=="sugar")k={2.8f,1.3f,2.0f,.6f};if(shot=="jar")k[0]=.45f;
  float el=E("MEL",47)*PI/180,az=E("MAZ",37.5f)*PI/180;s.sun.dir=normalize(vec3(std::sin(az)*std::cos(el),std::sin(el),-std::cos(az)*std::cos(el)));s.sun.E=lightcol(.060f,256,E("MOON",k[0]));s.sun.sinA=.018f;s.sun.cosA=std::sqrt(1-sqr(s.sun.sinA));
  s.haze=E("HAZE",.020f);s.hazeCol=oklch(.80f,.05f,262);s.hazeTop=E("HTOP",3.2f);
  quadAt(s,{-2.3f,2.6f,3.6f},{-.5f,1.4f,.4f},.9f,.7f,lightcol(.055f,300,E("FILL",k[1])),1);   // cool-violet fill
  quadAt(s,{1.9f,2.3f,3.2f},{-.4f,1.45f,.4f},.55f,.5f,lightcol(.075f,70,E("KEY",k[2])),1);
  if(shot!="scope")quadAt(s,{-1.75f,2.75f,-1.35f},PRINCESS_POS+vec3(0,1.52f,0),.55f,.45f,lightcol(.050f,275,E("RIM",shot=="full"?5.f:4.5f)),.25f);   // cool rim from behind: separates hair and shoulder from the dark shelves
  if(shot!="scope")quadAt(s,PRINCESS_POS+vec3(-.45f,2.75f,.95f),PRINCESS_POS+vec3(0,1.62f,0),.34f,.22f,lightcol(.045f,60,E("HAIR",shot=="full"?4.f:6.f)),.12f);   // small overhead light for the gloss band on the hair
  quadAt(s,{.75f,3.2f,2.2f},{1.45f,1.9f,-.8f},1.0f,.7f,lightcol(.058f,84,E("SCOPE",k[3])),.3f);}   // warm glow from shelves on the near side of the room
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
  if(!lab&&(shot=="prin"||shot=="face")&&has("prin")){Princess&P=princess();cam.focus=1e9f;vec3 fw=normalize(cam.at-cam.pos);for(int e=0;e<2;e++)cam.focus=std::min(cam.focus,dot(P.eyeC[e]+P.eyeAxis[e]*P.eyeR-cam.pos,fw));} // focus on the nearer eye
  if(lab)studio(w);else lights(w,shot);
  renderScene(w.s,cam,o);return 0;}
