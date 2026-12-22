// materials.cpp — water, crystal, metal, basalt, sand. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};} // colour T after d metres
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.905f,.062f,200),1.10f);m.sigS=.10f;m.g=.6f;m.noVol=true;w.dWater=s.medium(m);}
  {Medium m;m.ior=1.33f;m.disp=.012f;m.sigA=absorb(oklch(.95f,.02f,210),.10f);w.dDrop=s.medium(m);m.disp=0;w.dHeld=s.medium(m);}
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.90f,.05f,215),.18f);w.dSheet=s.medium(m);}
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.90f,.055f,205),.06f);w.dAqua=s.medium(m);}
  {Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.93f,.02f,215),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.72f,.16f,5),.012f);w.dGem=s.medium(m);}
  auto diel=[&](const char*n,int med,bool ca){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.caustic=ca;m.eval=[](const Hit&,Surf&s){s.rough=0;};return s.mat(m);};
  w.mWater=diel("water",w.dWater,true);w.mDrop=diel("drop",w.dDrop,false);w.mHeld=diel("held",w.dHeld,false);w.mSheet=diel("sheet",w.dSheet,false);w.mCrystal=diel("crystal",w.dCrystal,false);w.mGem=diel("gem",w.dGem,false);
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.115f,82);s.metal=1;s.rough=.2f+.1f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.90f,.022f,250);s.metal=1;s.rough=.18f;};w.mSilver=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,20),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.mPearl=s.mat(m);}
}
