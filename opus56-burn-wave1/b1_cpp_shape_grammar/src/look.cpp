// look.cpp — light of the scene and the shot list. Light is authored in OKLCH: warm key from the surface, cool fill, blue-violet from below.
#include "world.h"
#include "amplify/caustics.h"
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;
  auto C=[&](const char*n,vec3 p,vec3 a,float fov,int w,int h,float ex,const char*d){Shot s;s.c.pos=p;s.c.at=a;s.c.fov=fov;s.c.w=w;s.c.h=h;s.c.exposure=ex;s.desc=d;s.c.focus=length(a-p);m[n]=s;};
  C("full",{1.9f,1.75f,7.4f},{-.6f,4.2f,-20.f},50,1920,1200,.80f,"全景");
  C("aerial",{0,112,118},{0,0,-90},56,1920,1200,.80f,"上空俯瞰");
  C("princess",{.30f,1.10f,5.0f},{.20f,1.10f,.2f},31,1600,1200,.80f,"主人公寄り");
  C("face",{-.80f,1.53f,2.05f},{-.455f,1.528f,.385f},17,1280,1600,.80f,"顔寄り");
  C("mid",{1.2f,1.75f,-13.6f},{-6.2f,1.2f,-44},30,1800,1200,.80f,"中景の寄り");
  C("far",{1.4f,3.4f,-14.3f},{-1.0f,27.5f,-200},11,1800,1200,.80f,"遠景の寄り（望遠）");
  C("material",{1.55f,1.28f,1.60f},{3.10f,.56f,-1.90f},32,1800,1200,.80f,"素材の見せ場の寄り");
  m["face"].c.aperture=E("APF",.0012f);m["material"].c.aperture=E("APM",.0016f);  // only with --dof (finishing pass, after the background audit); every other view stays sharp to the horizon
  C("map",{0,420,-131},{0,0,-130},50,1500,1500,.80f,"真上");
  return m;}
static void aim(Scene&s,vec3 c,vec3 to,float hu,float hv,vec3 L,float spread){vec3 n=normalize(to-c),u=normalize(cross(vec3(0,1,0),n)),v=cross(n,u);s.quad(c,u*hu,v*hv,L,false,spread);s.quads.back().round=true;/* a square panel shows as a square in polished nacre and in her eyes */if(dot(s.quads.back().n,n)<0){auto&q=s.quads.back();q.n=-q.n;std::swap(q.u,q.v);}}
void lights(Scene&s,bool water){
  // light bounced to her by three nacre panels of the hall: warm key, cool edge, soft aqua fill (never seen by the camera, narrow, falls off within a few metres)
  {vec3 f(-.40f,1.45f,.40f);aim(s,f+vec3(-1.55f,1.55f,2.30f),f,.42f,.42f,lightcol(.050f,66,E("KI",14.f)),.10f);aim(s,f+vec3(2.1f,1.9f,-2.2f),f+vec3(0,-.1f,0),.40f,.55f,lightcol(E("RC",.060f),E("RH",288.f),E("RI",9.f)),.12f);aim(s,f+vec3(1.9f,.5f,2.6f),f+vec3(0,-.3f,0),.8f,.8f,lightcol(.045f,200,E("FI",.8f)),.5f);}
  s.sun.dir=normalize(vec3(E("SX",-.55f),E("SY",.78f),E("SZ",.28f)));s.sun.sinA=.012f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(E("SC",.034f),E("SH",74),E("SI",6.2f));
  if(water){ // finishing pass, allowed only after the background audit: extinction, glow of the water column, focused sunlight, shafts
    s.water=true;float ws=E("WS",.13f);s.waterSig=vec3(E("WR",.0064f),E("WG",.0028f),E("WB",.0020f))*ws;
    float gl=E("GL",.55f);s.waterGlow=[gl](vec3,vec3 d){float y=d.y;vec3 k=mix(lightcol(.075f,226,.42f),lightcol(.065f,212,.68f),smooth(-.05f,.55f,y));k=mix(k,lightcol(.075f,266,.22f),smooth(.02f,-.45f,y));return (k+lightcol(.05f,120,.30f)*std::pow(sat(dot(d,normalize(vec3(-.55f,.78f,.28f)))),6.f))*gl;};
    auto fine=std::make_shared<CausticMap>(),big=std::make_shared<CausticMap>();fine->build(1024,11.f,3.6f,.105f,3,26,34,11,s.sun.dir);big->build(512,150.f,58.f,.060f,3,22,26,29,s.sun.dir);vec3 sd=s.sun.dir;float ca=E("CA",.70f),cf=E("CF",.04f),cw=E("CW",.10f),wf=E("WF",1.f);
    float ox=E("SHX",72.f),oz=E("SHZ",90.f);auto proj=[sd](vec3 p){float t=(40.f-p.y)/sd.y;return vec2(p.x+sd.x*t,p.z+sd.z*t);};
    // shafts: where the swell gathers the light into a few broad columns; the same field brightens the ground at their feet
    float sc=E("SHS",30.f),lo=E("SHL",.27f),hi=E("SHH",.48f);auto shaft=[=](vec2 q){q=q+vec2(ox,oz);float a=noise(vec3(q.x/sc,3.7f,q.y/sc));a=smooth(lo,hi,a);return a<=0?0.f:a*(.35f+1.1f*smooth(-.25f,.45f,noise(vec3(q.x/5.5f,8.1f,q.y/5.5f))));};
    // the fine net lies on floors, roads and low roofs near the camera; on walls, high roofs and far away a single stretched line would read as a scratch, so only the broad pattern stays there
    s.sunFlag=[=](vec3 p,vec3 n){vec2 q=proj(p);float b=big->at(q.x,q.y),w=ca*mix(cw,1.f,smooth(.35f,.85f,n.y))*mix(1.f,cf,smooth(5.f,13.f,p.y))*mix(1.f,cf,smooth(30.f,90.f,-p.z)),a=w>.01f&&n.y!=0?fine->at(q.x,q.y):1.f;float r=mix(1.f,std::min(a,5.f),w)*mix(1.f,std::min(b,3.f),.45f)*(.94f+.45f*shaft(q));
      // high walls near the camera get plain sunlight: a boost there turns the gap between the shadows of two pearls into a white drip
      return dot(n,n)>.25f?mix(r,1.f,wf*(1-smooth(.35f,.85f,n.y))*smooth(4.f,8.f,p.y)*(1-smooth(30.f,90.f,-p.z))):r;};
    s.haze=E("HZ",.024f);s.hazeCol=oklch(.93f,.045f,205);s.hazeFar=300;s.hazeSamples=2;s.hazeG=E("HG",.45f);float base=E("HB",.012f);
    s.hazeDens=[=](vec3 p){return (base+shaft(proj(p)))*smooth(-8.f,10.f,p.y)*mix(.35f,1.f,smooth(4.f,45.f,-p.z));};}
  s.env=[](vec3 d){float y=d.y;vec3 top=lightcol(.060f,212,1.05f),hor=lightcol(.085f,228,.60f),low=lightcol(.070f,285,.20f);vec3 k=y>0?mix(hor,top,std::pow(sat(y),.6f)):mix(hor,low,smooth(0,.35f,-y));
    // the surface far above: a bright rippled window where the sun stands
    if(y>.05f){vec2 q(d.x/y*3.1f,d.z/y*3.1f);float w=ridged(vec3(q.x,1.3f,q.y),4);float sn=std::pow(sat(dot(d,normalize(vec3(-.55f,.78f,.28f)))),18.f);k=k*mix(1.f,.86f+.34f*w,smooth(.05f,.45f,y))+lightcol(.06f,95,1.3f)*sn*(.5f+.7f*w)*smooth(.05f,.2f,y);}return k;};
}
