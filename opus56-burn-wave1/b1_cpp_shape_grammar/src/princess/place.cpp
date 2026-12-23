// place.cpp — the character is modelled in her own space (feet at the origin) and then set into the hall as she walks
#include "world.h"
#include "human.h"
#include "princess.h"
#include "../grammar/asset.h"
#include "../amplify/shapes.h"
static float E(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
Xf princessPlace(){return xfT({E("PRX",-.35f),E("PRY",.022f),E("PRZ",.35f)})*xfR({0,1,0},E("PRR",24)*PI/180);}
vec3 princessEyes(){return princessPlace().pt((princess().eyeC[0]+princess().eyeC[1])*.5f);}
vec3 palmPearl(){princess();return princessPlace().pt(gCrystalAbovePalm);}
void addPrincess(Scene&S){World w{S,0,0,0,0,0,0};w.mPearl=materialId(S,"princess_pearl");w.mSilver=materialId(S,"princess_gold");w.mGold=w.mSilver;w.mNacre=materialId(S,"nacre");
  {Medium m;m.ior=1.52f;m.disp=.030f;m.sigA=vec3(.25f,.10f,.10f);int d=S.medium(m);Material a;a.name="crystal";a.kind=MK::DIELECTRIC;a.medium=d;a.eval=[](const Hit&,Surf&s){s.rough=0;};w.mCrystal=S.mat(a);}
  {Medium m;m.ior=1.6f;m.disp=.03f;vec3 c=oklch(.72f,.11f,200);m.sigA=vec3(-std::log(c.x),-std::log(c.y),-std::log(c.z))/.010f;int d=S.medium(m);Material a;a.name="gem";a.kind=MK::DIELECTRIC;a.medium=d;a.eval=[](const Hit&,Surf&s){s.rough=0;};w.mGem=S.mat(a);}
  size_t g0=S.geos.size(),i0=S.insts.size(),p0=S.pts.size();buildPrincess(w,0);
  // the bubble that has just left the mother clam, a pearl growing inside it
  S.add(sphereMesh(gCrystalAbovePalm,.046f,64),materialId(S,"bubble"));S.add(sphereMesh(gCrystalAbovePalm-vec3(0,.010f,0),.0185f,40),materialId(S,"pearl_pink"));
  {Rng r(5);for(int k=0;k<9;k++){float t=(k+1)/9.f;S.add(sphereMesh(gCrystalAbovePalm+vec3(.03f*std::sin(k*2.1f)-.02f*t,.066f+.075f*k*.35f,.03f*std::cos(k*1.7f)),.0035f+.0045f*r.f(),20),materialId(S,"bubble"));}}
  S.pts.push_back({gCrystalAbovePalm+vec3(-.03f,.075f,.03f),.006f,lightcol(.05f,75,E("CPI",.10f))});
  Xf X=princessPlace();for(size_t i=g0;i<S.geos.size();i++){auto&g=*S.geos[i];for(auto&p:g.mesh.P)p=X.pt(p);for(auto&n:g.mesh.N)n=normalize(X.nrm(n));for(auto&p:g.cur.P)p=vec4(X.pt(p.xyz()),p.w);for(auto&p:g.sph.P)p=vec4(X.pt(p.xyz()),p.w);}for(size_t i=i0;i<S.insts.size();i++)S.insts[i].x=X*S.insts[i].x;for(size_t i=p0;i<S.pts.size();i++)S.pts[i].p=X.pt(S.pts[i].p);}
