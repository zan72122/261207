// materials.cpp — glass / brass / wood / painted dome / paper ... every colour authored in OKLCH
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
const StarCol STAR_COL[7]={{.105f,86,"gold"},{.075f,72,"amber"},{.095f,12,"rose"},{.080f,232,"ice"},{.090f,300,"violet"},{.085f,168,"mint"},{.045f,95,"pearl"}};
vec3 starLight(int c,float power){return lightcol(STAR_COL[c].C,STAR_COL[c].h,power);}
// ---- wood: growth rings + fibres + pores around a pith line parallel to `ax`; p in metres ----
struct WoodS{float ring,fib,pore;};
static WoodS wood(vec3 p,vec3 ax,float seed,float pix){
  Frame f(ax);float a=dot(p,ax);vec2 q(dot(p,f.t),dot(p,f.b));
  float s1=fract(seed*7.13f),s2=fract(seed*3.71f);
  vec2 c((s1-.5f)*.5f,.07f+.16f*s2);                                             // pith offset: decides cathedral vs. straight grain
  float w=.012f*noise(vec3(q.x*4,q.y*4,a*.9f+seed*19))+.0035f*noise(vec3(q.x*13,q.y*13,a*2.3f+seed*7));
  float r=length(q-c)+w;float k=r/.0062f;float u=fract(k);
  WoodS o;o.ring=smooth(0,.72f,u)*(1-smooth(.90f,1.f,u))*(.65f+.35f*u2f(hash32((int)std::floor(k)+int(seed*977))));
  if(pix>.0045f)o.ring=mix(o.ring,.42f,smooth(.0045f,.012f,pix));
  o.fib=noise(vec3(q.x*380,q.y*380,a*5+seed*31))*.6f+.4f*noise(vec3(q.x*130,q.y*130,a*2.2f+seed*13));if(pix>.002f)o.fib*=1-smooth(.002f,.006f,pix);
  o.pore=0;if(pix<.0012f){float n=noise(vec3(q.x*1150,q.y*1150,a*42+seed*5));o.pore=smooth(.38f,.62f,n);}
  return o;}
void buildMaterials(World&w){Scene&s=w.s;
  // --- media ---
  {Medium m;m.ior=1.50f;m.sigA=absorb(oklch(.90f,.030f,196),.055f);w.dGlass=s.medium(m);}      // old soda-lime glass: faint sea-green in the thick parts
  {Medium m;m.ior=1.50f;m.sigA=absorb(oklch(.86f,.060f,200),.030f);w.dGlassTint=s.medium(m);}
  {Medium m;m.ior=1.54f;m.disp=.028f;m.sigA=absorb(oklch(.94f,.02f,230),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.03f;m.sigA=absorb(oklch(.70f,.13f,262),.012f);w.dGem=s.medium(m);}
  {Medium m;m.ior=1.0f;w.dAir=s.medium(m);}
  // --- hand-blown glass: slow waviness, faint tooling rings ---
  auto glass=[&](const char*n,int med){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.caustic=true;m.eval=[](const Hit&h,Surf&s){s.rough=0;if(s.sh)return;vec3 o(h.ia.x*31,h.ia.y*17,0);
      s.n=bump(h.ns,h.po,.0008f,[&](vec3 q){return .00016f*noise(q*vec3(26,17,26)+o)+.000035f*noise(q*vec3(95,60,95)+o);});};return s.mat(m);};
  w.mGlass=glass("glass",w.dGlass);w.mGlassTint=glass("glassTint",w.dGlassTint);
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=w.dCrystal;m.eval=[](const Hit&,Surf&s){s.rough=0;};w.mCrystal=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=w.dGem;m.eval=[](const Hit&,Surf&s){s.rough=0;};w.mGem=s.mat(m);}
  // --- brass: lacquered, softly brushed along h.T, tarnish pooling by noise. UV.y direction is around the tube ---
  auto brass=[&](const char*n,float L,float C,float hue,float rough,float tarn){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;
      float t=smooth(-.05f,.75f,fbm(p*7.f+vec3(h.ia.x*13),4)+.25f*fbm(p*31.f,2));float sm=fbm(p*vec3(19,11,19)+vec3(4),3);
      vec3 clean=oklch(L,C,hue),old=oklch(L-.17f,C*.92f,hue-13);s.base=mix(clean,old,sat(t*tarn));s.metal=1;s.specTint=vec3(1);
      s.rough=clampf(rough+.10f*t*tarn+.05f*sm,.08f,.7f);s.aniso=.35f;
      s.coat=.35f*(1-t*tarn);s.coatRough=.10f+.05f*sm;s.coatIor=1.45f;
      if(h.pix<.0009f){float k=1-smooth(.0003f,.0009f,h.pix);s.n=bump(h.ns,p,std::max(.0001f,h.pix*.7f),[&](vec3 q){float r=.000022f*k*noise(q*900.f);float sc=noise(q*vec3(210,37,190)+vec3(9))-.62f;if(sc>0)r-=.00012f*k*sc;return r;});}};return s.mat(m);};
  w.mBrass=brass("brass",.815f,.112f,86,.205f,.55f);w.mBrassDark=brass("brassDark",.60f,.085f,76,.34f,.9f);
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.845f,.118f,84);s.metal=1;s.rough=.17f+.07f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.020f,262);s.metal=1;s.rough=.16f;};w.mSilver=s.mat(m);}
  {Material m;m.name="iron";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;s.base=oklch(.33f+.03f*fbm(p*8.f,3),.030f,262);s.rough=.42f+.1f*fbm(p*15.f,3);s.spec=1.2f;s.coat=.5f;s.coatRough=.28f;s.n=bump(h.ns,p,.0015f,[](vec3 q){return .00030f*fbm(q*95.f,3);});};w.mIron=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,40),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;};w.mPearl=s.mat(m);}
  // --- woods. A = (grain axis, seed) per board ---
  auto woodM=[&](const char*n,vec3 lo,vec3 hi,vec3 poreC,float rough,float coat,float coatR){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){vec3 ax=normalize(h.A.xyz());if(length2(h.A.xyz())<.1f)ax=vec3(0,1,0);float sd=h.A.w+h.ia.x;
      WoodS o=wood(h.po,ax,sd,h.pix);float big=fbm(h.po*vec3(1.7f,1.1f,1.7f)+vec3(sd*3),3);
      vec3 lab=mix(lo,hi,sat(.55f-.55f*o.ring+.30f*o.fib+.35f*(fract(sd*5.77f)-.5f)+.25f*big));lab=mix(lab,poreC,.75f*o.pore);s.base=oklch(lab.x,lab.y,lab.z);
      s.rough=rough+.08f*o.fib;s.spec=.9f;s.coat=coat;s.coatRough=std::max(.02f,coatR*(1+.5f*fbm(h.po*3.3f,3)));
      if(h.pix<.0016f)s.n=bump(h.ns,h.po,std::max(.00015f,h.pix*.7f),[&](vec3 q){WoodS k=wood(q,ax,sd,h.pix);return -.00004f*k.pore+.000022f*k.fib-.00002f*k.ring;});};return s.mat(m);};
  w.mWood=woodM("walnut",{.31f,.052f,52},{.52f,.080f,60},{.20f,.035f,45},.40f,.55f,.16f);
  w.mWoodDark=woodM("mahogany",{.25f,.062f,36},{.40f,.092f,42},{.17f,.04f,34},.38f,.7f,.12f);
  w.mFloor=woodM("floor",{.24f,.040f,48},{.40f,.062f,56},{.16f,.03f,42},.36f,1.f,.075f);
  // --- dome boards: midnight-blue milk paint, slightly worn along the grain ---
  {Material m;m.name="domePaint";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float sd=h.A.w;float n=fbm(p*2.1f+vec3(sd*5),4),st=noise(vec3(p.x*40,p.y*40,p.z*40));s.base=oklch(.335f+.035f*n+.025f*(fract(sd*3.3f)-.5f),.070f+.01f*n,272+6*n);s.rough=.52f+.08f*st;s.spec=.8f;s.n=bump(h.ns,p,std::max(.001f,h.pix),[](vec3 q){return .0006f*fbm(q*22.f,3);});};w.mDome=s.mat(m);}
  {Material m;m.name="plaster";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*1.7f,4);s.base=oklch(.47f+.05f*n,.040f,284+8*n);s.rough=.75f;s.spec=.5f;s.n=bump(h.ns,p,std::max(.0015f,h.pix),[](vec3 q){return .0011f*fbm(q*17.f,4);});};w.mPlaster=s.mat(m);}
  {Material m;m.name="cork";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;Vor v=worley(p*430.f+vec3(h.ia.x*50));float d=smooth(.62f,.9f,v.id.x)*(1-smooth(.2f,.45f,v.f1));float n=fbm(p*160.f,3);s.base=mix(oklch(.66f+.05f*n,.075f,66),oklch(.36f,.06f,50),d);s.rough=.8f;s.spec=.4f;s.n=bump(h.ns,p,std::max(.0002f,h.pix),[&](vec3 q){return .0003f*fbm(q*260.f,3);});};w.mCork=s.mat(m);}
  {Material m;m.name="paper";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*14.f+vec3(h.ia.x*9),4);s.base=oklch(.85f+.03f*n,.045f,82-5*n);s.trans=oklch(.80f,.06f,75)*.18f;s.rough=.8f;s.spec=.35f;s.n=bump(h.ns,p,std::max(.0003f,h.pix),[](vec3 q){return .00010f*fbm(q*300.f,2);});};w.mPaper=s.mat(m);}
  {Material m;m.name="leather";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;static const vec3 c[6]={{.36f,.085f,24},{.34f,.060f,262},{.38f,.055f,165},{.40f,.070f,50},{.33f,.070f,320},{.44f,.060f,80}};vec3 q=c[(int)(h.A.w*5.99f)%6];Vor v=worley(p*vec3(520,520,520));s.base=oklch(q.x+.03f*fbm(p*30.f,3),q.y,q.z);s.rough=.48f;s.spec=1.f;s.n=bump(h.ns,p,std::max(.0003f,h.pix),[](vec3 q){Vor v=worley(q*520.f);return .00016f*(v.f2-v.f1);});};w.mLeather=s.mat(m);}
  {Material m;m.name="rope";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.70f,.055f,75);s.rough=.7f;s.sheen=oklch(.8f,.05f,75)*.2f;float tw=std::sin(h.uv.x*1.f+h.uv.y*4*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.45f*tw));};w.mRope=s.mat(m);}
  {Material m;m.name="velvet";m.eval=[](const Hit&h,Surf&s){float n=fbm(h.po*9.f,3);s.base=oklch(.30f,.085f,12+8*n);s.rough=.85f;s.spec=.3f;s.sheen=oklch(.60f,.10f,8)*.6f;s.sheenRough=.32f;s.n=bump(h.ns,h.po,.002f,[](vec3 q){return .0008f*fbm(q*60.f,3);});};w.mVelvet=s.mat(m);}
}
