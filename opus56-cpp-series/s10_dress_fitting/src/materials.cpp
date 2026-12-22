// materials.cpp — glass, gems, metals, pearls. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.95f,.015f,85),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.72f,.16f,5),.012f);w.dGem=s.medium(m);}
  {Medium m;m.ior=1.42f;m.disp=.030f;m.sigA=absorb(oklch(.86f,.060f,222),.030f);w.dIceGem=s.medium(m);}
  auto diel=[&](const char*n,int med){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.eval=[](const Hit&,Surf&s){s.rough=0;};return s.mat(m);};
  w.mCrystal=diel("crystal",w.dCrystal);w.mGem=diel("gem",w.dGem);w.mIceGem=diel("iceGem",w.dIceGem);
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.83f,.115f,80);s.metal=1;s.rough=.23f+.08f*fbm(h.po*60.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.022f,250);s.metal=1;s.rough=.18f;};w.mSilver=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,60),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,40)*.15f;};w.mPearl=s.mat(m);}
  {Material m;m.name="candle";m.eval=[](const Hit&,Surf&s){s.base=oklch(.95f,.04f,80);s.emit=lightcol(.10f,72,34.f);s.nee=true;};w.mCandle=s.mat(m);}
  {Material m;m.name="wick";m.eval=[](const Hit&,Surf&s){s.base=oklch(.93f,.03f,85);s.trans=oklch(.9f,.06f,75)*.4f;s.rough=.4f;};w.mWick=s.mat(m);}
}
