// materials.cpp — small shared materials. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.333f;m.sigA=absorb(oklch(.95f,.03f,200),.05f);w.dDrop=s.medium(m);}
  {Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.93f,.03f,205),.05f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.74f,.13f,200),.012f);w.dGem=s.medium(m);}
  {Medium m;m.ior=1.0f;w.dAir=s.medium(m);}
  auto diel=[&](const char*n,int d){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=d;m.eval=[](const Hit&,Surf&s){s.rough=0;};return s.mat(m);};
  w.mDrop=diel("drop",w.dDrop);w.mCrystal=diel("crystal",w.dCrystal);w.mGem=diel("gem",w.dGem);
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.85f,.105f,72);s.metal=1;s.rough=.17f+.08f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);w.mSilver=w.mGold;}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.028f,40),mix(oklch(.90f,.055f,340),oklch(.92f,.05f,180),sat(.5f+.5f*std::sin(f*9))),.40f*f+.12f);s.rough=.20f;s.film=.10f;s.filmLam=620-160*f;s.coat=1;s.coatRough=.05f;s.trans=oklch(.9f,.03f,40)*.15f;};w.mPearl=s.mat(m);}
  {Material m;m.name="shell";m.eval=[](const Hit&h,Surf&s){float v=h.uv.y,u=h.uv.x*2-1;float hu=h.ia.x;float band=std::sin(v*34+3*noise(vec3(u*3,v*4,h.ia.y*9)))*.5f+.5f;vec3 a=oklch(.91f,.035f,60+20*hu),b=mix(oklch(.80f,.085f,30),oklch(.74f,.075f,310),hu);vec3 c=mix(a,b,sat(.25f+.45f*band*smooth(.15f,.8f,v)+.25f*noise(vec3(u*6,v*3,h.ia.y*7))));c=mix(c,oklch(.93f,.030f,50),smooth(.25f,.0f,v));s.base=c;s.rough=.34f;s.spec=1.1f;s.coat=.8f;s.coatRough=.12f;s.film=.16f;s.filmLam=540+120*v;s.trans=c*.22f;};w.mShell=s.mat(m);}
  {Material m;m.name="spark";m.eval=[](const Hit&h,Surf&s){float r=u2f(hash32(h.prim*7919u+3));vec3 c=mix(oklch(.93f,.10f,85),r>.5f?oklch(.90f,.09f,350):oklch(.91f,.09f,190),r>.35f?.6f:.0f);s.base=c;s.emit=c*(5.f+26.f*r*r);s.nee=true;};w.mSpark=s.mat(m);}
}
