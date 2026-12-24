// hero.cpp — places the princess in the garden: her materials, body, gown, hair, gear tiara and key; registers her in the semantic map
#include "../world.h"
#include "../hero.h"
#include "../bsdf.h"
#include "hworld.h"
#include "human.h"
#include "crown.h"
void buildPrincess(HeroWorld&w,const std::string&parts);
static void gemMat(World&W,HeroWorld&w,const char*n,Lch c,float d){Medium m;m.ior=1.62f;m.disp=c.L>.9f?.018f:0;vec3 t=oklch(c.L,c.C,c.H);m.sigA=vec3(-std::log(std::max(.004f,t.x)),-std::log(std::max(.004f,t.y)),-std::log(std::max(.004f,t.z)))/d;int id=W.S.medium(m);Material k;k.name=n;k.kind=MK::DIELECTRIC;k.medium=id;k.eval=[](const Hit&,Surf&s){s.rough=0;};w.m[n]=W.S.mat(k);}
void buildHero(World&W){HeroWorld w{W.S,{}};size_t g0=W.S.pts.size();(void)g0;w.m["gold"]=W.K.gold(.20f);w.m["gearBrass"]=W.K.gear(0);w.m["gearRose"]=W.K.gear(2);gemMat(W,w,"clear",{.955f,.022f,85},.10f);gemMat(W,w,"rose",{.70f,.170f,8},.012f);
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.028f,20),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.m["pearl"]=W.S.mat(m);}
  const char*parts=getenv("HERO_PARTS");buildPrincess(w,parts?parts:"all");
  // soft catch light in the wet eyes: the bright cloud bank in front of her
  W.S.eyeDir=normalize(vec3(.42f,.40f,.90f));W.S.eyeL=lightcol(.03f,75,5.f);
  Princess&p=princess();vec3 lo(1e9f),hi(-1e9f);for(auto&v:p.H.W){if(!std::isfinite(v.x))continue;lo=vmin(lo,v);hi=vmax(hi,v);}printf("princess: eyes at %.3f %.3f %.3f  height %.3f\n",(p.eyeC[0].x+p.eyeC[1].x)*.5f,p.eyeC[0].y,(p.eyeC[0].z+p.eyeC[1].z)*.5f,hi.y);
  Sem&s=W.note("princess","character",{0,hi.y*.5f,0},{1.5f,hi.y+.05f,1.5f});s.react="greet";s.touch=(p.eyeC[0]+p.eyeC[1])*.5f;s.hasTouch=true;s.cyl=true;s.cc={0,hi.y*.5f,0};s.cd={1.4f,hi.y,1.4f};
  vec3 k=palmPoint();Sem&q=W.note("princess.winding-key","prop",k,{.09f,.04f,.05f});q.react="turn";q.touch=k;q.hasTouch=true;vec3 t=crownFrame(p.H).X.pt({0,.02f,.08f});W.note("princess.gear-tiara","prop",t,{.2f,.06f,.2f});}
