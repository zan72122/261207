// materials.cpp — ice / snow / water / metal materials. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
// chisel / melt micro relief shared by carved ice (metres)
static float iceRelief(vec3 p,float pix){float h=0;h+=.0016f*fbm(p*9.f,3);if(pix<.004f)h+=.00035f*fbm(p*46.f+vec3(3),2);if(pix<.0012f)h+=.00006f*noise(p*260.f);return h;}
void buildMaterials(World&w){Scene&s=w.s;
  // --- media ---
  {Medium m;m.ior=1.31f;m.sigA=absorb(oklch(.82f,.080f,212),1.15f);m.sigS=1.5f;m.g=.6f;m.dens=[](vec3 p){float n=fbm(vec3(p.x*2.1f,p.y*1.1f,p.z*2.1f)+vec3(7),3);float v=smooth(.12f,.75f,n);float streak=smooth(.55f,.9f,ridged(vec3(p.x*7,p.y*1.6f,p.z*7),2));return sat(.05f+.75f*v+.35f*streak*v);};w.dIce=s.medium(m);}
  {Medium m;m.ior=1.31f;m.sigA=absorb(oklch(.88f,.045f,222),.6f);m.sigS=5.f;m.g=.5f;m.dens=[](vec3 p){float n=fbm(p*1.7f+vec3(3),3);return sat(.12f+.6f*smooth(-.2f,.7f,n));};w.dBlock=s.medium(m);}
  {Medium m;m.ior=1.31f;m.sigA=absorb(oklch(.86f,.060f,218),.80f);m.sigS=6.f;m.g=.45f;m.dens=[](vec3 p){float n=fbm(p*vec3(3.1f,2.2f,3.1f)+vec3(1,5,2),3);return sat(.16f+.8f*smooth(-.05f,.7f,n));};w.dUni=s.medium(m);}
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.86f,.05f,200),.35f);w.dWater=s.medium(m);}
  {Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.93f,.02f,215),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.0f;w.dAir=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.72f,.16f,5),.012f);w.dGem=s.medium(m);}
  // --- ice ---
  auto ice=[&](const char*n,int med,float frostAmt,float reliefK,float rmin){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.caustic=true;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;if(!s.sh)s.n=bump(h.ns,p,std::max(.0008f,h.pix*.7f),[&](vec3 q){return reliefK*iceRelief(q,h.pix);});float f=fbm(p*5.f+vec3(11),4);float g=fbm(p*34.f,2);float fr=smooth(.15f,.8f,f+.35f*g);s.rough=rmin+.22f*fr;s.frost=frostAmt*smooth(.35f,.95f,f+.5f*g);if(s.sh)return;static const vec3 bc=oklch(.94f,.022f,215);s.base=bc;s.spec=.4f;};return s.mat(m);};
  w.mIce=ice("ice",w.dIce,.26f,1.2f,.015f);w.mIceFrost=ice("iceFrost",w.dIce,.65f,1.4f,.12f);w.mIceMelt=ice("iceMelt",w.dIce,.0f,.45f,.0f);w.mIceUni=ice("iceSwan",w.dUni,.40f,.8f,.05f);
  {Material m;m.name="iceBlock";m.kind=MK::DIELECTRIC;m.medium=w.dBlock;m.caustic=false;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;if(!s.sh)s.n=bump(h.ns,p,std::max(.002f,h.pix),[&](vec3 q){return .003f*fbm(q*7.f,3)+.0012f*fbm(vec3(q.x*30,q.y*5,q.z*30),2);});s.rough=.22f+.15f*smooth(-.3f,.6f,fbm(p*3.f,3));s.frost=.22f+.3f*smooth(0,.7f,fbm(p*4.f+vec3(5),3));if(s.sh)return;static const vec3 b0=oklch(.95f,.018f,215),b1=oklch(.9f,.03f,215)*.6f;s.base=b0;s.trans=b1;s.spec=.4f;};w.mIceBlock=s.mat(m);}
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=w.dCrystal;m.eval=[](const Hit&h,Surf&s){s.rough=.0f;};w.mCrystal=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=w.dGem;m.eval=[](const Hit&h,Surf&s){s.rough=.0f;};w.mGem=s.mat(m);}
  {Material m;m.name="water";m.kind=MK::DIELECTRIC;m.medium=w.dWater;m.caustic=true;m.eval=[](const Hit&h,Surf&s){s.rough=0;};w.mWater=s.mat(m);}
  {Material m;m.name="bubble";m.kind=MK::DIELECTRIC;m.medium=w.dAir;m.eval=[](const Hit&h,Surf&s){s.rough=0;};w.mBubble=s.mat(m);}
  {Material m;m.name="crack";m.thin=true;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*vec3(9,9,9)+vec3(h.ia.x*17),4);float edge=smooth(0,.25f,1-std::fabs(h.uv.x*2-1))*smooth(0,.25f,1-std::fabs(h.uv.y*2-1));s.alpha=.55f*smooth(-.1f,.45f,n)*edge;s.base=oklch(.95f,.02f,210);s.metal=1;s.rough=.16f;s.n=bump(h.ns,p,.002f,[&](vec3 q){return .004f*fbm(q*16.f,3);});};w.mCrack=s.mat(m);}
  // --- snow ---
  auto sparkle=[](const Hit&h,Surf&s,float dens){ // sub-pixel ice-grain glints: random facet normals in 1.2 mm cells
    if(h.pix<.0035f){vec3 q=h.po*620.f;vec3 id=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));if(id.x<dens){vec3 r=normalize(id*2-1+h.ns*.8f);s.n=normalize(mix(s.n,r,.75f));s.rough=.12f;s.spec=2.5f;}}};
  {Material m;m.name="snowWall";m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;s.n=bump(h.ns,p,std::max(.0012f,h.pix*.6f),[&](vec3 q){float r=.0022f*fbm(q*42.f,3);if(h.pix<.003f)r+=.0006f*fbm(q*210.f,2);return r;});float v=fbm(p*1.3f,4);s.base=mix(oklch(.875f,.024f,212),oklch(.945f,.012f,208),sat(.5f+.6f*v));s.rough=.75f;s.spec=.35f;s.trans=vec3(0);sparkle(h,s,.006f);};w.mSnowWall=s.mat(m);}
  {Material m;m.name="snowFloor";m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float wet=puddleField(p.x,p.z);float dry=1-smooth(-.16f,-.02f,wet);
      s.n=bump(h.ns,p,std::max(.0010f,h.pix*.6f),[&](vec3 q){float r=(.0020f*fbm(q*55.f,3)+.0009f*noise(q*170.f))*mix(.25f,1,dry);return r;});float v=fbm(p*1.1f,4);vec3 c=mix(oklch(.88f,.018f,222),oklch(.95f,.009f,215),sat(.5f+.6f*v));
      float fl=fbm(p*6.f,4)+.5f*fbm(p*23.f,3);vec3 slush=mix(oklch(.58f,.068f,214),oklch(.82f,.036f,205),sat(smooth(.03f,-.06f,wet)+.75f*fl));slush=mix(slush,oklch(.62f,.085f,150),.55f*smooth(.05f,.5f,fbm(p*4.3f+vec3(8),3))*smooth(.0f,-.10f,wet));s.base=mix(slush,c,dry);s.rough=mix(.12f,.7f,dry);s.spec=mix(1.f,.35f,dry);if(dry>.5f)sparkle(h,s,.008f);};w.mSnowFloor=s.mat(m);}
  {Material m;m.name="snowPile";m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;s.n=bump(h.ns,p,std::max(.0008f,h.pix*.6f),[&](vec3 q){return .0022f*fbm(q*60.f,3);});s.base=oklch(.94f,.008f,215);s.rough=.6f;s.spec=.4f;sparkle(h,s,.01f);};w.mSnowPile=s.mat(m);}
  // --- metals, misc ---
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.115f,82);s.metal=1;s.rough=.2f+.1f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.90f,.022f,250);s.metal=1;s.rough=.18f;};w.mSilver=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,20),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.mPearl=s.mat(m);}
  {Material m;m.name="candle";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.95f,.04f,80);s.emit=lightcol(.10f,72,26.f);s.nee=true;};w.mCandle=s.mat(m);}
  {Material m;m.name="wick";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.93f,.03f,85);s.trans=oklch(.9f,.06f,75)*.4f;s.rough=.4f;};w.mWick=s.mat(m);}
}
