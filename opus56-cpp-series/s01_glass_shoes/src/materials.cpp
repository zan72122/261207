// materials.cpp — glass, stone, brick, timber, metals, textiles of the workshop. Every colour is authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};} // Beer-Lambert: transmittance T after d metres
// ---- floor: worn limestone flags in staggered courses -------------------------------------------------------------
struct Slab{ float edge;/*distance to joint, m*/ vec3 id; vec2 c; };
static Slab slabAt(float x,float z){ // courses run along x, 0.56 m deep, slab lengths 0.62..1.0 m
  const float D=.56f;z+=.19f;x+=.012f*noise({x*2.f,0,z*2.f});float zz=z+.008f*noise({x*3.f,7,z*3.f});int j=(int)std::floor(zz/D);float off=hash3(j,3,1).x*.9f;const float P=1.72f;float u=(x+off)/P;int i=(int)std::floor(u);float f=(u-i)*P;float cut=mix(.72f,1.02f,hash3(i,j,5).y);bool b=f>cut;float a0=b?cut:0,a1=b?P:cut;Slab s;s.edge=std::min(std::min(f-a0,a1-f),std::min(zz-j*D,(j+1)*D-zz));s.id=hash3(i*2+b,j,11);s.c={x,z};return s;}
float floorHeight(float x,float z){Slab s=slabAt(x,z);float joint=smooth(.011f,.003f,s.edge+.0022f*noise({x*31.f,2,z*31.f}));float worn=.0011f*fbm({x*3.1f,1,z*3.1f},3);float round=-.0022f*sqr(1-smooth(0,.045f,s.edge));float tilt=.0016f*((s.id.x-.5f)*std::sin(x*2.f)+(s.id.y-.5f)*std::cos(z*2.f));
  return worn+round+tilt+.0012f*(s.id.z-.5f)-.0060f*joint;}
static float woodRelief(vec3 q,float&ring,float&fib){ // q in metres, grain along x
  vec3 w=q+vec3(0,.012f*fbm(vec3(q.x*1.7f,q.y*4,q.z*4),2),.012f*fbm(vec3(q.x*1.9f+9,q.y*4,q.z*4),2));float r=length(vec2(w.y+.06f,w.z+.045f))*130.f+.8f*noise(vec3(q.x*2.f,q.y*9,q.z*9));ring=r-std::floor(r);ring=ring<.82f?ring/.82f:(1-ring)/.18f;fib=fbm(vec3(q.x*14,q.y*420,q.z*420),2);return ring;}
void buildMaterials(World&w){Scene&s=w.s;
  // ---- glass ----
  {Medium m;m.ior=1.560f;m.disp=getenv("CD")?atof(getenv("CD")):.070f;m.sigA=absorb(oklch(.955f,.014f,215),.10f);w.dCrystal=s.medium(m);} // lead crystal; dispersion opened ~4x (real lead crystal: ~.018 over this band) so the spectrum reads at still-image scale
  {const float C[8][3]={{.80f,.115f,8},{.86f,.075f,205},{.86f,.110f,82},{.79f,.105f,312},{.88f,.085f,160},{.74f,.110f,258},{.95f,.020f,200},{.90f,.030f,95}};for(int i=0;i<8;i++){Medium m;m.ior=1.525f;m.disp=.026f;m.sigA=absorb(oklch(C[i][0],C[i][1],C[i][2]),i<6?.0125f:.03f);w.dGlass[i]=s.medium(m);}}
  {Medium m;m.ior=1.62f;m.disp=.045f;m.sigA=absorb(oklch(.74f,.12f,305),.010f);w.dGem=s.medium(m);}
  {Medium m;m.ior=1.52f;m.sigA=absorb(oklch(.80f,.12f,60),.05f);w.dHot=s.medium(m);}
  auto clear=[&](const char*n,int med){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.caustic=true;m.eval=[](const Hit&h,Surf&s){s.rough=0;if(!s.sh)s.n=bump(h.ns,h.po,.0012f,[](vec3 q){return .0000085f*fbm(q*95.f,2);});};return s.mat(m);}; // the last trace of waviness that hand-polished glass keeps
  w.mCrystal=clear("crystal",w.dCrystal);w.mPrism=clear("prism",w.dCrystal);
  s.mats[w.mCrystal].eval=[](const Hit&h,Surf&s){s.rough=0;s.film=mix(150.f,330.f,sat(.5f+.9f*fbm(h.po*14.f+vec3(3.1f,0,7),3)+.35f*(h.po.y-.05f)/.05f));if(!s.sh)s.n=bump(h.ns,h.po,.0012f,[](vec3 q){return .0000085f*fbm(q*95.f,2);});}; // crystal with an interference finish whose thickness drifts over the shoe
  for(int i=0;i<8;i++)w.mGlass[i]=clear("glass",w.dGlass[i]);
  {Material m;m.name="marble";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p*5.f;vec3 w=p+vec3(fbm(p*.9f,4),fbm(p*.9f+vec3(7),4),fbm(p*.9f+vec3(3),4))*1.1f;float v=std::fabs(fbm(w*.8f,4)),v2=std::fabs(noise(w*2.6f+vec3(5)));float a=1-smooth(.0f,.055f,v),b=.45f*(1-smooth(.0f,.07f,v2));vec3 c=mix(oklch(.800f,.018f,75),oklch(.765f,.022f,48),sat(.5f+1.3f*fbm(p*.6f,3)));c=mix(c,oklch(.64f,.030f,42),sat(.50f*a+.28f*b));s.base=c;s.rough=.38f;s.spec=1;s.ior=1.5f;s.coat=.75f;s.coatRough=.075f+.03f*sat(fbm(h.p*22.f,2));s.coatIor=1.5f;};w.mPlinth=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=w.dGem;m.caustic=true;m.eval=[](const Hit&,Surf&s){s.rough=0;};w.mGem=s.mat(m);}
  {Material m;m.name="hotglass";m.eval=[](const Hit&h,Surf&s){float t=h.ia.x>0?h.ia.x:sat(h.uv.y);float n=fbm(h.po*30.f,3);vec3 hot=lightcol(.150f,mix(44.f,66.f,sat(.6f*t+.4f)),1.f);float f=std::fabs(dot(h.ns,h.wo));s.emit=hot*(2.1f*(.22f+.78f*f*f)*(1+.25f*n));s.base=oklch(.75f,.13f,55);s.rough=.12f;s.coat=1;s.coatRough=.03f;s.nee=true;};w.mHot=s.mat(m);}
  // ---- stone, plaster, brick ----
  {Material m;m.name="limestone";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;Slab S=slabAt(p.x,p.z);float joint=smooth(.012f,.004f,S.edge+.0022f*noise({p.x*31.f,2,p.z*31.f}));vec3 q(p.x+S.id.x*9,S.id.y*5,p.z+S.id.z*7);
      float cloud=fbm(q*2.3f,4),fine=fbm(q*26.f,3),vein=std::fabs(noise(q*vec3(3.1f,1,2.2f)+vec3(2*fbm(q*3.f,3))));vein=smooth(.045f,.0f,vein);
      vec3 lab(.795f+.050f*(S.id.x-.5f)+.034f*cloud+.016f*fine-.05f*vein,.034f+.010f*(S.id.y-.5f)+.006f*cloud,76.f+10*(S.id.z-.5f));
      if(h.pix<.0016f){Vor v=worley(q*160.f);float sp=smooth(.33f,.18f,v.f1)*(v.id.x>.80f);lab.x-=.07f*sp;lab.y+=.004f*sp;Vor v2=worley(q*55.f);float sh=smooth(.30f,.2f,v2.f1)*(v2.id.x>.86f);lab.x+=.035f*sh;} // fossil grit
      float grime=smooth(.05f,.0f,S.edge)*(.5f+.5f*fbm(q*7.f,2));lab.x-=.055f*sat(grime);lab.x-=.22f*joint;lab.y+=.006f*joint;
      s.base=oklch(lab.x,lab.y,lab.z);float pol=sat(.55f+.6f*fbm(p*1.7f+vec3(5),3));s.rough=mix(.50f,.27f,pol)+.10f*fine+.3f*joint;s.spec=mix(.8f,.2f,joint);
      s.n=bump(h.ns,p,std::max(.0006f,h.pix*.7f),[&](vec3 c){float r=.00022f*fbm(c*90.f,3);if(h.pix<.0012f)r+=.00005f*noise(c*620.f);return r;});};w.mFloor=s.mat(m);}
  {Material m;m.name="plaster";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float a=fbm(p*1.1f+vec3(3),4),b=fbm(p*5.f,4);float low=smooth(1.1f,.0f,p.y+.35f*a);float soot=smooth(.9f,2.4f,p.x)*smooth(1.2f,3.f,p.y+.5f*a);
      vec3 lab(.815f+.040f*a+.018f*b-.085f*low-.24f*soot,.030f+.006f*a+.010f*low,80.f-8*low);Vor v=worley(p*2.1f+vec3(.4f*b));float cr=smooth(.012f,.0f,v.f2-v.f1)*smooth(.1f,.5f,a);lab.x-=.10f*cr;s.base=oklch(lab.x,lab.y,lab.z);s.rough=.8f;s.spec=.45f;
      s.n=bump(h.ns,p,std::max(.0015f,h.pix*.8f),[&](vec3 q){float r=.0042f*fbm(q*vec3(4.f,6.f,4.f),3)+.0011f*fbm(q*31.f,3);if(h.pix<.003f)r+=.00028f*noise(q*240.f);return r;});};w.mPlaster=s.mat(m);}
  auto masonry=[&](const char*n,vec3 c0,vec3 c1,float soot){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po,k=h.p;float id=h.ia.x,id2=h.ia.y;float a=fbm(k*9.f+vec3(id*30),3),b=fbm(k*55.f,3);vec3 lab=mix(c0,c1,sat(id+.25f*a));lab.x+=.055f*(id2-.5f)+.03f*a+.02f*b;float so=soot*smooth(-.25f,.5f,fbm(k*2.2f+vec3(9),3)+h.ia.z);lab.x-=.20f*so;lab.y*=1-.45f*so;
      s.base=oklch(lab.x,lab.y,lab.z);s.rough=.78f;s.spec=.5f;s.n=bump(h.ns,k,std::max(.0008f,h.pix*.7f),[&](vec3 q){float r=.0011f*fbm(q*60.f,3)+.0009f*std::min(0.f,noise(q*95.f)+.25f);return r;});(void)p;};return s.mat(m);};
  w.mBrick=masonry("brick",{.50f,.095f,38},{.62f,.080f,52},.55f);w.mFireBrick=masonry("firebrick",{.72f,.062f,70},{.80f,.045f,78},.35f);w.mStone=masonry("stone",{.60f,.030f,70},{.70f,.036f,80},.35f);
  {Material m;m.name="mortar";m.eval=[](const Hit&h,Surf&s){float a=fbm(h.p*14.f,3);s.base=oklch(.52f+.05f*a,.030f,66);s.rough=.85f;s.spec=.3f;s.n=bump(h.ns,h.p,.002f,[](vec3 q){return .0016f*fbm(q*70.f,3);});};w.mClay=s.mat(m);}
  {Material m;m.name="chamber";m.eval=[](const Hit&h,Surf&s){float n=fbm(h.p*vec3(7,5,7),3);float hot=.62f+.38f*n+.35f*smooth(1.5f,.8f,h.p.y);s.emit=lightcol(.145f,mix(48.f,68.f,sat(hot)),1.f)*(1.15f*std::max(.15f,hot));s.nee=true;s.base=oklch(.70f,.08f,60);s.rough=.9f;};w.mChamber=s.mat(m);}
  {Material m;m.name="coal";m.eval=[](const Hit&h,Surf&s){float n=fbm(h.p*38.f+vec3(h.ia.x*20),3);float g=smooth(-.15f,.55f,n+.35f*h.ia.y-.15f*dot(h.ns,vec3(0,1,0)));s.base=oklch(.24f,.02f,45);s.rough=.85f;s.emit=lightcol(.17f,mix(34.f,58.f,g),1.f)*(3.2f*g*g);s.nee=true;};w.mCoal=s.mat(m);}
  // ---- timber ----
  auto wood=[&](const char*n,vec3 lo,vec3 hi,float rough,float wear,bool world){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){vec3 q=(world?h.p:h.po)+vec3(h.ia.x*3.1f,h.ia.y*.7f,h.ia.z*.9f);float ring,fib;woodRelief(q,ring,fib);float mot=fbm(q*vec3(2.f,14,14),3);vec3 lab=mix(lo,hi,sat(.52f-.42f*ring+.35f*fib+.25f*mot+.3f*(h.ia.x-.5f)));float dirt=smooth(.1f,.6f,fbm(h.p*6.f+vec3(2),3));lab.x-=.06f*dirt*wear;
      s.base=oklch(lab.x,lab.y,lab.z);s.rough=rough+.10f*fib+.12f*ring*.5f;s.spec=.8f;s.n=bump(h.ns,q,std::max(.0004f,h.pix*.7f),[&](vec3 c){float r2,f2;woodRelief(c,r2,f2);return h.pix<.004f?.00022f*f2-.00012f*r2+wear*.0006f*fbm(c*vec3(9,40,40),2):wear*.0006f*fbm(c*vec3(9,40,40),2);});};return s.mat(m);};
  w.mWood=wood("oak",{.44f,.070f,58},{.66f,.085f,70},.46f,.6f,false);w.mWoodDark=wood("walnut",{.29f,.045f,48},{.44f,.060f,58},.38f,.5f,false);w.mBeam=wood("beam",{.25f,.032f,52},{.40f,.045f,62},.65f,1.f,false);
  // ---- metals ----
  auto metal=[&](const char*n,vec3 c,float rough,float hammer,float stain,vec3 sc){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){float a=fbm(h.p*11.f,3),b=fbm(h.p*70.f,3);float t=stain*smooth(-.1f,.6f,a+.4f*b);s.base=mix(oklch(c.x+.03f*b,c.y,c.z),oklch(sc.x,sc.y,sc.z),t);s.metal=1-.75f*t;s.rough=clampf(rough+.10f*a+.35f*t,.05f,.95f);if(hammer>0)s.n=bump(h.ns,h.po,std::max(.0008f,h.pix*.7f),[=](vec3 q){return hammer*(.0006f*fbm(q*52.f,2)+.0014f*std::min(.35f,worley(q*34.f).f1));});};return s.mat(m);};
  w.mIron=metal("iron",{.42f,.012f,260},.42f,.8f,.45f,{.33f,.050f,45});w.mSteel=metal("steel",{.68f,.012f,250},.26f,0,.20f,{.48f,.035f,55});w.mBrass=metal("brass",{.80f,.105f,86},.24f,0,.22f,{.52f,.060f,75});w.mCopper=metal("copper",{.70f,.110f,48},.24f,.55f,.25f,{.42f,.055f,40});
  w.mLead=metal("lead",{.46f,.014f,255},.45f,.3f,.3f,{.36f,.015f,250});
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.115f,82);s.metal=1;s.rough=.19f+.08f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.022f,250);s.metal=1;s.rough=.16f;};w.mSilver=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.92f,.025f,40),mix(oklch(.88f,.05f,330),oklch(.90f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,30)*.15f;};w.mPearl=s.mat(m);}
  // ---- textiles, sundries ----
  {Material m;m.name="velvet";m.eval=[](const Hit&h,Surf&s){float n=fbm(h.po*26.f,3),f=noise(h.po*900.f);s.base=oklch(.33f+.03f*n,.070f,196);s.sheen=oklch(.72f,.085f,190)*(.55f+.25f*n);s.sheenRough=.32f;s.rough=.8f;s.spec=.3f;s.n=normalize(h.ns+vec3(f,noise(h.po*870.f+vec3(5)),noise(h.po*910.f+vec3(9)))*.12f);};w.mVelvet=s.mat(m);}
  auto cloth=[&](const char*n,vec3 c,float fr){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){float a=fbm(h.p*18.f,3);s.base=oklch(c.x+.04f*a,c.y,c.z);s.rough=.75f;s.sheen=oklch(.85f,.03f,c.z)*.25f;s.n=bump(h.ns,h.po,.0006f,[=](vec3 q){return .0004f*std::sin(q.x*fr)*std::sin(q.y*fr)+.0005f*fbm(q*70.f,2);});};return s.mat(m);};
  w.mCord=cloth("goldcord",{.74f,.095f,82},2600);w.mRope=cloth("rope",{.62f,.060f,78},1500);w.mLinen=cloth("linen",{.82f,.028f,84},4200);w.mPaper=cloth("paper",{.80f,.040f,86},20);
  {Material m;m.name="cork";m.eval=[](const Hit&h,Surf&s){Vor v=worley(h.po*260.f);s.base=oklch(.60f+.10f*(v.id.x-.5f)-.10f*(v.id.y>.9f),.070f,64);s.rough=.85f;s.spec=.3f;};w.mCork=s.mat(m);}
  {const float C[6][3]={{.62f,.17f,12},{.70f,.12f,205},{.80f,.14f,84},{.60f,.14f,312},{.74f,.12f,155},{.58f,.14f,262}};for(int i=0;i<6;i++){Material m;vec3 c(C[i][0],C[i][1],C[i][2]);m.name="frit";m.eval=[c](const Hit&h,Surf&s){s.base=oklch(c.x+.08f*(h.ia.x-.5f),c.y,c.z);s.trans=s.base*.5f;s.rough=.15f;s.coat=1;s.coatRough=.03f;};w.mFrit[i]=s.mat(m);}}
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.86f,.04f,210),.35f);int d=s.medium(m);Material k;k.name="water";k.kind=MK::DIELECTRIC;k.medium=d;k.eval=[](const Hit&h,Surf&s){s.n=bump(h.ns,h.p,.004f,[](vec3 q){return .0006f*fbm(q*14.f,2);});};w.mWater=s.mat(k);}
}
