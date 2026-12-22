// materials.cpp — shared jewels and metals. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.93f,.02f,215),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.72f,.16f,5),.012f);w.dGem=s.medium(m);}
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=w.dCrystal;m.eval=[](const Hit&,Surf&s){s.rough=.09f;s.boost=.14f;s.frost=.22f;s.base=oklch(.93f,.022f,220);s.trans=s.base*.6f;};w.mCrystal=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=w.dGem;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mGem=s.mat(m);}
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.80f,.115f,80);s.metal=1;s.rough=.36f+.10f*fbm(h.po*60.f,2);s.coat=.8f;s.coatRough=.09f;s.coatIor=1.6f;if(h.pix<.0015f)s.n=bump(h.ns,h.po,std::max(.0004f,h.pix),[](vec3 q){return .00012f*fbm(q*140.f,2);});};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.92f,.020f,250);s.metal=.75f;s.rough=.32f;s.coat=.8f;s.coatRough=.10f;s.coatIor=1.7f;};w.mSilver=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,20),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.mPearl=s.mat(m);}
}
