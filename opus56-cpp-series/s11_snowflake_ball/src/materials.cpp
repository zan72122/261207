// materials.cpp — ice / snow / crystal / metal materials. All colours authored in OKLCH.
#include "world.h"
#include "snowflake.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
static float iceRelief(vec3 p,float pix){float h=0;h+=.0016f*fbm(p*7.f,3);if(pix<.004f)h+=.00035f*fbm(p*46.f+vec3(3),2);return h;}
static float hexDist(vec2 p){p.x=std::fabs(p.x);p.y=std::fabs(p.y);return std::max(p.x*.8660254f+p.y*.5f,p.y);} // flat-top in y
static vec2 hexCell(vec2 p,vec2&id){vec2 r(1.7320508f,1.f);vec2 h(r.x*.5f,r.y*.5f);auto md=[](float x,float m){return x-m*std::floor(x/m);};vec2 a(md(p.x,r.x)-h.x,md(p.y,r.y)-h.y),b(md(p.x-h.x,r.x)-h.x,md(p.y-h.y,r.y)-h.y);vec2 g=dot(a,a)<dot(b,b)?a:b;id=p-g;return g;}
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.31f;m.sigA=absorb(oklch(.80f,.085f,232),1.0f);m.sigS=1.4f;m.g=.6f;m.dens=[](vec3 p){float n=fbm(vec3(p.x*1.5f,p.y*.8f,p.z*1.5f)+vec3(7),3);float v=smooth(.12f,.75f,n);return sat(.05f+.75f*v);};w.dIce=s.medium(m);}
  {Medium m;m.ior=1.31f;m.sigA=absorb(oklch(.86f,.055f,236),.35f);m.sigS=.0f;w.dFlake=s.medium(m);}
  {Medium m;m.ior=1.52f;m.disp=.030f;m.sigA=absorb(oklch(.93f,.02f,235),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.0f;w.dAir=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.60f,.13f,265),.010f);w.dGem=s.medium(m);}
  auto ice=[&](const char*n,int med,float fr0,float fr1,float rel,float rmin){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;if(!s.sh)s.n=bump(h.ns,p,std::max(.0010f,h.pix*.7f),[&](vec3 q){return rel*iceRelief(q,h.pix);});float f=fbm(p*3.6f+vec3(11),4),g=fbm(p*27.f,2);float fr=smooth(.05f,.8f,f+.35f*g);s.rough=rmin+.22f*fr;s.frost=mix(fr0,fr1,smooth(-.1f,.85f,f+.5f*g));if(s.sh)return;static const vec3 bc=oklch(.90f,.030f,238),tc=oklch(.86f,.04f,238)*.35f;s.base=bc;s.trans=tc;s.spec=.5f;};return s.mat(m);};
  w.mIce=ice("ice",w.dIce,.05f,.45f,1.2f,.02f);w.mFrostIce=ice("frostIce",w.dIce,.30f,.80f,1.4f,.10f);
  // hanging crystals: clear faces, frosted ridges and bevels (unit object space, z = thickness)
  auto flake=[&](const char*n,float f0,float f1,float tr){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=w.dFlake;m.eval=[=](const Hit&h,Surf&s){float nz=std::fabs(h.no.z);float ed=1-smooth(.55f,.985f,nz);vec3 q=h.po;float n1=fbm(q*9.f+vec3(h.ia.x*13),3);s.frost=sat(mix(f0,f1,ed)+.10f*n1);s.rough=.03f+.10f*sat(.4f+n1);if(!s.sh)s.n=bump(h.ns,q,.006f,[&](vec3 x){return .0016f*fbm(x*16.f,3);});if(s.sh)return;static const vec3 b=oklch(.915f,.038f,238),t=oklch(.90f,.050f,238);s.base=b*.80f;s.trans=t*tr;s.spec=1.0f;s.ior=1.4f;};return s.mat(m);};
  w.mFlake=flake("flake",.05f,.62f,.40f);w.mRose=flake("rose",.05f,.60f,.45f);s.mats[w.mRose].caustic=true;
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=w.dCrystal;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mCrystal=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=w.dGem;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mGem=s.mat(m);}
  {Material m;m.name="bubble";m.kind=MK::DIELECTRIC;m.medium=w.dAir;m.eval=[](const Hit&,Surf&s){s.rough=0;};w.mBubble=s.mat(m);}
  {Material m;m.name="crack";m.thin=true;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*vec3(9,9,9)+vec3(h.ia.x*17),4);float edge=smooth(0,.25f,1-std::fabs(h.uv.x*2-1))*smooth(0,.25f,1-std::fabs(h.uv.y*2-1));s.alpha=.5f*smooth(-.1f,.45f,n)*edge;s.base=oklch(.95f,.02f,235);s.metal=1;s.rough=.16f;s.n=bump(h.ns,p,.002f,[&](vec3 q){return .004f*fbm(q*16.f,3);});};w.mCrack=s.mat(m);}
  auto sparkle=[](const Hit&h,Surf&s,float dens,float cell){if(h.pix<.012f){vec3 q=h.p*cell;vec3 id=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));if(id.x<dens){vec3 r=normalize(id*2-1+h.ns*.8f);s.n=normalize(mix(s.n,r,.75f));s.rough=.12f;s.spec=2.5f;}}};
  {Material m;m.name="snowWall";m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;s.n=bump(h.ns,p,std::max(.002f,h.pix*.6f),[&](vec3 q){return .0030f*fbm(q*24.f,3)+.004f*ridged(q*vec3(5,11,5),2)*.4f;});float v=fbm(p*1.1f+vec3(h.ia.x*31),4);s.base=mix(oklch(.50f,.075f,260),oklch(.70f,.045f,244),sat(.5f+.7f*v));s.rough=.6f;s.spec=.45f;sparkle(h,s,.006f,330.f);};w.mSnowWall=s.mat(m);}
  {Material m;m.name="vault";m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;s.n=bump(h.ns,p,std::max(.004f,h.pix*.6f),[&](vec3 q){return .006f*fbm(q*9.f,3);});float v=fbm(p*.8f,4);s.base=mix(oklch(.36f,.085f,272),oklch(.56f,.070f,258),sat(.5f+.7f*v));s.rough=.65f;s.spec=.4f;sparkle(h,s,.008f,200.f);};w.mVault=s.mat(m);}
  {Material m;m.name="mountain";m.eval=[=](const Hit&h,Surf&s){float v=fbm(h.p*.03f,4);float rock=smooth(.62f,.42f,h.ns.y)*smooth(-.2f,.3f,v+.2f);s.base=mix(oklch(.56f,.045f,262),oklch(.27f,.045f,275),.80f*rock);s.rough=.8f;s.spec=.2f;s.n=bump(h.ns,h.p,1.2f,[](vec3 q){return .8f*fbm(q*.09f,3);});};w.mMountain=s.mat(m);}
  // ---- dance floor: polished ice in hexagonal blocks, a grown crystal etched around the dancer, fractures seen by parallax at several depths
  {auto F=std::make_shared<FlakeField>();{FlakeSpec sp=flakeSpecs()[6];sp.R=300;*F=growFlake(sp);}
   Material m;m.name="iceFloor";m.eval=[=](const Hit&h,Surf&s){vec2 p(h.p.x,h.p.z);float pix=h.pix;float gz=std::max(.12f,std::fabs(dot(h.ng,h.wo)));float foot=pix/gz; // stretched footprint
      vec2 id;vec2 g=hexCell(p*(1/1.45f),id);float e=(.5f-hexDist({g.x,g.y}))*1.45f;uint32_t cid=hashc((uint32_t)(int)std::lround(id.x*20+4000),(uint32_t)(int)std::lround(id.y*20+4000));float r0=u2f(cid),r1=u2f(hash32(cid+5));
      float R=3.55f;float X=p.x/R,Y=p.y/R;float etch=0,rim=0;float rad=length(p);if(rad<R*1.05f){float in=F->sample(F->in,X,Y),th=F->sample(F->th,X,Y);float w1=.03f+foot*.9f;float ew=.045f+w1*1.1f;float line=std::exp(-sqr((in-.42f)/ew))*std::min(1.f,.09f/ew*1.3f);float d1=F->sample(F->th,X+.006f,Y)-F->sample(F->th,X-.006f,Y),d2=F->sample(F->th,X,Y+.006f)-F->sample(F->th,X,Y-.006f);float ridge=smooth(.10f,.42f,std::sqrt(d1*d1+d2*d2))*smooth(.4f,.7f,in);etch=std::max(line,.20f*ridge*(1-smooth(.010f,.03f,foot)))+.10f*smooth(.45f,.6f,in)*(1+.8f*fbm(vec3(p.x*9,2,p.y*9),3));}
      for(float q:{3.78f,3.92f,4.9f})rim=std::max(rim,(1-smooth(q>4?.012f:.02f,(q>4?.012f:.02f)+foot+.004f,std::fabs(rad-q))));
      float joint=rad>4.92f?1-smooth(.004f,.008f+foot,e):0;
      // fractures: refracted view ray meets crack sheets at increasing depth
      vec3 I=-h.wo;vec3 T=normalize(I/1.31f+vec3(0,1,0)*(h.wo.y/1.31f-std::sqrt(std::max(.0f,1-(1-h.wo.y*h.wo.y)/(1.31f*1.31f)))));float deep=0;for(int k=0;k<4;k++){float dz=.012f+.045f*k*(1+.4f*k);vec3 q=h.p+T*(dz/std::max(.2f,-T.y));vec3 c(q.x*(.9f+.35f*k)+k*7.3f,k*3.1f,q.z*(.9f+.35f*k)+k*1.7f);float wv=.35f*fbm(c*1.7f,3);Vor v=worley(vec3(c.x+wv,k*.37f+.5f,c.z-wv),.95f);float ed=v.f2-v.f1;float line=std::exp(-ed/(.012f+.010f*k+foot*.5f));float veil=smooth(.16f,.0f,ed)*smooth(.05f,.6f,fbm(c*3.1f+vec3(5),3));float bub=smooth(.58f,.80f,noise(q*vec3(7,1,7)+vec3(k*9)))*smooth(.25f,.05f,length(q*31.f-vec3(std::floor(q.x*31)+.5f,q.y*31,std::floor(q.z*31)+.5f))-.1f);deep+=(line*.55f+veil*.30f+bub*.5f)*std::exp(-k*.55f)*smooth(-.35f,.3f,fbm(c*.6f,2)+.1f);}
      float cloud=fbm(vec3(p.x*.7f+r0*3*(rad>4.92f),3,p.y*.7f),4);vec3 body=mix(oklch(.165f,.065f,262),oklch(.300f,.080f,240),sat(.45f+.6f*cloud+.18f*(r1-.5f)*(rad>4.92f)));body=mix(body,oklch(.80f,.040f,232),sat(deep*1.25f)*.80f);
      float white=std::max(std::max(etch*.55f,rim*.42f),joint*.40f);float grain=.5f+.5f*fbm(vec3(p.x*60,1,p.y*60),2);s.base=mix(body,oklch(.90f,.022f,238),white*mix(.85f,1.f,grain));
      s.spec=.3f;s.rough=.5f;s.coat=1.f;s.coatIor=1.80f;/* above ice: art-directed mirror */float scr=std::fabs(noise(vec3(p.x*3+40*std::sin(r0*9),r0*50,p.y*90)));s.coatRough=.055f+.05f*sat(.4f+cloud)+.22f*white+.06f*(scr<.03f&&foot<.004f);
      s.n=bump(vec3(0,1,0),h.p,std::max(.004f,foot),[&](vec3 q){return .00055f*fbm(q*vec3(1.6f,1,1.6f),2)+.00010f*fbm(q*9.f,2);});if(e<.05f&&rad>4.92f)s.n=normalize(s.n+vec3(0,0,0));vec3 tl((r0-.5f)*.004f,0,(r1-.5f)*.004f);if(rad>4.92f)s.n=normalize(s.n+tl);if(white>.4f)sparkle(h,s,.03f,500.f);};w.mFloor=s.mat(m);}
  // ---- metals, lamps, misc
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.022f,260);s.metal=1;s.rough=.18f;};w.mSilver=s.mat(m);}
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.105f,80);s.metal=1;s.rough=.2f+.1f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.022f,30),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,190),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,30)*.15f;};w.mPearl=s.mat(m);}
  {Material m;m.name="lamp";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.95f,.05f,82);s.emit=lightcol(.095f,70,26.f)*(.55f+.45f*std::fabs(dot(h.ns,h.wo)));s.nee=true;};w.mLamp=s.mat(m);}
  {Material m;m.name="flame";m.eval=[](const Hit&h,Surf&s){float t=sat(h.po.y);s.base=oklch(.95f,.05f,80);s.emit=mix(lightcol(.13f,62,14.f),lightcol(.09f,82,30.f),smooth(.05f,.5f,t));s.nee=true;};w.mFlame=s.mat(m);}
  {Material m;m.name="wax";m.eval=[](const Hit&,Surf&s){s.base=oklch(.93f,.03f,85);s.trans=oklch(.9f,.06f,75)*.4f;s.rough=.4f;};w.mWax=s.mat(m);}
}
