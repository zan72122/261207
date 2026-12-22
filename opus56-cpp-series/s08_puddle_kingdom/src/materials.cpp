// materials.cpp — media and small shared materials. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.70f,.055f,215),.10f);w.dWater=s.medium(m);}      // slightly silty puddle
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.97f,.012f,215),.05f);w.dDrop=s.medium(m);}
  {Medium m;m.ior=1.54f;m.disp=.030f;m.sigA=absorb(oklch(.95f,.025f,250),.05f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.62f;m.disp=.03f;m.sigA=absorb(oklch(.66f,.17f,285),.012f);w.dGem=s.medium(m);}
  auto clear=[&](const char*n,int med,bool ca){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.caustic=ca;m.eval=[](const Hit&,Surf&s){s.rough=0;};return s.mat(m);};
  w.mCrystal=clear("crystal",w.dCrystal,false);w.mGem=clear("gem",w.dGem,false);w.mBead=clear("bead",w.dDrop,false);
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.115f,82);s.metal=1;s.rough=.18f+.08f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.022f,260);s.metal=1;s.rough=.17f;};w.mSilver=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.92f,.025f,60),mix(oklch(.88f,.06f,325),oklch(.90f,.06f,185),sat(.5f+.5f*std::sin(f*9))),.40f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,40)*.15f;};w.mPearl=s.mat(m);}
}
