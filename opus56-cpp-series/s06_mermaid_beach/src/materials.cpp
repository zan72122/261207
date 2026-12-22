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
  // scallop: uv.x across the fan, uv.y from the hinge to the lip. Growth lines crowd towards the lip, grooves stay darker, warm rays break up between them
  {Material m;m.name="shell";m.eval=[](const Hit&h,Surf&s){float v=h.uv.y,u=h.uv.x*2-1,hu=h.ia.x,sd=h.ia.y*9;float groove=.5f-.5f*std::cos(u*17*PI);
    float w=v+.012f*noise(vec3(u*9,v*3,sd));float ring=0;for(int k=0;k<5;k++){static const float R[]={.38f,.56f,.71f,.83f,.93f};float d=std::fabs(w-R[k]-.02f*(h.ia.y-.5f));ring=std::max(ring,smooth(.016f,.002f,d)*(.55f+.1f*k));}float fine=.5f+.5f*std::sin(w*230);
    float ray=smooth(-.05f,.45f,noise(vec3(u*5.5f,v*1.1f,sd+3))+.35f*noise(vec3(u*17,v*7,sd+5)));vec3 cream=oklch(.92f,.030f,72),ch=mix(oklch(.74f,.115f,38),oklch(.68f,.085f,330),smooth(.35f,.65f,hu));
    vec3 c=mix(cream,ch,.75f*ray*smooth(.10f,.45f,v));c=mix(c,oklch(.60f,.085f,34),.42f*groove*smooth(.12f,.4f,v));c=mix(c,oklch(.56f,.080f,30),.60f*ring);c=c*(1-.07f*fine*smooth(.0015f,.0005f,h.pix));s.base=c;s.rough=.36f;s.spec=1.1f;s.coat=.75f;s.coatRough=.13f;s.film=.12f;s.filmLam=540+120*v;s.trans=c*.20f;};w.mShell=s.mat(m);}
  // spiral shell: uv.x along the coil, uv.y around the tube. Rust flames laid across the whorls over a cream ground, peach glaze in the mouth
  {Material m;m.name="whorl";m.eval=[](const Hit&h,Surf&s){float t=h.uv.x*6.2f,a=h.uv.y,sd=h.ia.y*9;float fl=std::sin(t*2*PI*3.3f+2.2f*std::sin(a*2*PI*2+.6f)+1.6f*noise(vec3(t*2,a*5,sd)));float flame=smooth(.05f,.55f,fl)*(.6f+.4f*noise(vec3(t*9,a*13,sd+2)));float band=smooth(.55f,.95f,std::sin(a*2*PI*5));float gr=.5f+.5f*std::sin(t*2*PI*22+3*noise(vec3(t*3,a*3,sd+7)));
    vec3 c=mix(oklch(.91f,.034f,74),oklch(.62f,.120f,43),.80f*flame);c=mix(c,oklch(.78f,.070f,52),.35f*band);c=mix(c,oklch(.86f,.060f,54),smooth(.965f,.992f,h.uv.x));c=c*(1-.09f*gr);s.base=c;s.rough=.32f;s.spec=1.1f;s.coat=.9f;s.coatRough=.10f;s.film=.06f;s.filmLam=560;s.trans=c*.05f;};w.mWhorl=s.mat(m);}
  {Material m;m.name="spark";m.eval=[](const Hit&h,Surf&s){float r=u2f(hash32(h.prim*7919u+3));vec3 c=mix(oklch(.93f,.10f,85),r>.5f?oklch(.90f,.09f,350):oklch(.91f,.09f,190),r>.35f?.6f:.0f);s.base=c;s.emit=c*(5.f+26.f*r*r);s.nee=true;};w.mSpark=s.mat(m);}
}
