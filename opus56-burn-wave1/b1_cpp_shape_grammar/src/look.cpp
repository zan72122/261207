// look.cpp — light of the scene and the shot list. Light is authored in OKLCH: warm key from the surface, cool fill, blue-violet from below.
#include "world.h"
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;
  auto C=[&](const char*n,vec3 p,vec3 a,float fov,int w,int h,float ex,const char*d){Shot s;s.c.pos=p;s.c.at=a;s.c.fov=fov;s.c.w=w;s.c.h=h;s.c.exposure=ex;s.desc=d;s.c.focus=length(a-p);m[n]=s;};
  C("full",{1.9f,1.75f,7.4f},{-.6f,4.2f,-20.f},50,1920,1200,.62f,"全景");
  C("aerial",{0,95,70},{0,0,-95},52,1920,1200,.62f,"上空俯瞰");
  C("map",{0,420,-131},{0,0,-130},50,1500,1500,.62f,"真上");
  return m;}
void lights(Scene&s,bool water){
  s.sun.dir=normalize(vec3(E("SX",-.55f),E("SY",.78f),E("SZ",.28f)));s.sun.sinA=.012f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(E("SC",.034f),E("SH",74),E("SI",6.2f));
  s.env=[](vec3 d){float y=d.y;vec3 top=lightcol(.060f,212,1.05f),hor=lightcol(.085f,228,.60f),low=lightcol(.070f,285,.20f);vec3 k=y>0?mix(hor,top,std::pow(sat(y),.6f)):mix(hor,low,smooth(0,.35f,-y));
    // the surface far above: a bright rippled window where the sun stands
    if(y>.05f){vec2 q(d.x/y*3.1f,d.z/y*3.1f);float w=ridged(vec3(q.x,1.3f,q.y),4);float sn=std::pow(sat(dot(d,normalize(vec3(-.55f,.78f,.28f)))),18.f);k=k*mix(1.f,.86f+.34f*w,smooth(.05f,.45f,y))+lightcol(.06f,95,1.3f)*sn*(.5f+.7f*w)*smooth(.05f,.2f,y);}return k;};
}
