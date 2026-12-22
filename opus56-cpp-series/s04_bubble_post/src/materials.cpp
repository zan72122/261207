// materials.cpp — shared materials. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
void buildMaterials(World&w){Scene&s=w.s;
  int dCrystal,dGem;{Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.93f,.02f,215),.2f);dCrystal=s.medium(m);}{Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.66f,.17f,28),.012f);dGem=s.medium(m);}
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=dCrystal;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mCrystal=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=dGem;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mGem=s.mat(m);}
  auto metal=[&](const char*n,vec3 c,float r){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){s.base=c;s.metal=1;s.rough=r+.06f*fbm(h.po*90.f,2);};return s.mat(m);};
  w.mGold=metal("gold",oklch(.84f,.105f,78),.20f);w.mSilver=metal("silver",oklch(.90f,.030f,75),.18f);w.mBrass=metal("brass",oklch(.78f,.105f,82),.26f);
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,40),mix(oklch(.90f,.05f,340),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.mPearl=s.mat(m);}
  auto paint=[&](const char*n,vec3 c,float rough,float coat){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){s.base=c*(1+.07f*fbm(h.po*14.f,3));s.rough=rough;s.coat=coat;s.coatRough=.10f;};return s.mat(m);};
  w.mRed=paint("postRed",oklch(.575f,.200f,31),.38f,.8f);w.mCream=paint("cream",oklch(.93f,.030f,85),.5f,.3f);w.mNavy=paint("navy",oklch(.36f,.085f,265),.6f,.0f);
  {Material m;m.name="leather";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*30.f,3);s.base=mix(oklch(.50f,.105f,52),oklch(.60f,.105f,60),sat(.5f+n));s.rough=.42f+.1f*n;s.coat=.4f;s.coatRough=.28f;s.n=bump(h.ns,p,std::max(.0003f,h.pix),[&](vec3 q){Vor v=worley(q*520.f);return .00012f*(v.f2-v.f1)+.0004f*fbm(q*60.f,2);});};w.mLeather=s.mat(m);}
  {Material m;m.name="wood";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float g=fbm(vec3(p.x*60,p.y*4,p.z*60),3);s.base=mix(oklch(.52f,.075f,62),oklch(.70f,.085f,72),sat(.5f+.8f*g));s.rough=.55f;s.n=bump(h.ns,p,std::max(.0008f,h.pix),[&](vec3 q){return .0007f*fbm(vec3(q.x*90,q.y*6,q.z*90),2);});};w.mWood=s.mat(m);}
}
