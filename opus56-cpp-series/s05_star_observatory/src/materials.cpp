// materials.cpp — glass / brass / wood / painted dome / paper ... every colour authored in OKLCH
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
const StarCol STAR_COL[7]={{.105f,86,"gold"},{.075f,72,"amber"},{.095f,12,"rose"},{.080f,232,"ice"},{.090f,300,"violet"},{.085f,168,"mint"},{.045f,95,"pearl"}};
vec3 starLight(int c,float power){return lightcol(STAR_COL[c].C*(c==0?.56f:(c==1?.80f:1.f)),STAR_COL[c].h-(c==0?12:0),power);} // the light of the golden stars is a touch peachier than their surface: kinder to skin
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
      vec3 clean=oklch(L,C,hue),old=oklch(L-.16f,C*.90f,hue-9);s.base=mix(clean,old,sat(t*tarn));s.metal=1;s.specTint=vec3(1);
      s.rough=clampf(rough+.07f*t*tarn+.018f*sm,.08f,.7f);s.aniso=.35f;
      s.coat=.35f*(1-t*tarn);s.coatRough=.10f+.02f*sm;s.coatIor=1.45f;
      if(h.pix<.0009f){float k=1-smooth(.0003f,.0009f,h.pix);s.n=bump(h.ns,p,std::max(.0001f,h.pix*.7f),[&](vec3 q){float r=.000022f*k*noise(q*900.f);float sc=noise(q*vec3(210,37,190)+vec3(9))-.62f;if(sc>0)r-=.00012f*k*sc;return r;});}};return s.mat(m);};
  w.mBrass=brass("brass",.865f,.100f,93,.180f,.42f);w.mBrassDark=brass("brassDark",.60f,.078f,82,.34f,.9f);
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
  {int base=woodM("floorWood",{.29f,.050f,42},{.46f,.075f,50},{.19f,.035f,38},.36f,1.f,.06f);auto we=s.mats[base].eval;Material m;m.name="floor";
   // dark mahogany boards radiating in three zones, brass strips let in flush: rings, 16-point compass star, degree ticks
   auto inlay=[](vec3 p)->float{float r=std::sqrt(p.x*p.x+p.z*p.z),a=std::atan2(p.x,-p.z);float d=1;auto ring=[&](float R,float w){d=std::min(d,std::fabs(r-R)-w);};ring(.42f,.004f);ring(1.30f,.010f);ring(1.345f,.003f);ring(1.52f,.003f);ring(2.75f,.012f);ring(2.80f,.003f);ring(3.02f,.003f);ring(3.07f,.008f);
     auto ray=[&](int n,float off,float r0,float r1,float w){float u=(a-off)/(2*PI)*n;float da=(u-std::round(u))*2*PI/n;float x=r*std::sin(da),y=r*std::cos(da);if(y>r0&&y<r1)d=std::min(d,std::fabs(x)-w);};
     ray(72,0,1.345f,1.52f,.0016f);ray(24,0,1.30f,1.52f,.004f);ray(120,0,2.80f,3.02f,.0022f);ray(24,0,2.75f,3.02f,.005f);
     for(int k=0;k<2;k++){int n=8;float off=SLIT_AZ+(k?PI/8:0);float R1=k?.95f:1.28f,rm=k?.40f:.42f;float u=(a-off)/(2*PI)*n;float da=std::fabs(u-std::round(u))*2*PI/n;float x=r*std::sin(da),y=r*std::cos(da);float hw=(k?.085f:.115f);/*spear from r=0 to R1 widest at rm*/vec2 A(0,R1),B(hw,rm);vec2 e=A-B,w=vec2(x,y)-B;float t=sat(dot(w,e)/dot(e,e));d=std::min(d,length(w-e*t)-(k?.0025f:.0035f));if(!k&&y<R1&&y>.02f)d=std::min(d,x-.002f);}
     return d;};
   m.eval=[=](const Hit&h0,Surf&s){Hit h=h0;vec3 p=h.p;float r=std::sqrt(p.x*p.x+p.z*p.z),a=std::atan2(p.x,-p.z);int zone=r<1.31f?0:(r<2.76f?1:2);int nb=zone==0?16:(zone==1?36:72);float u=a/(2*PI)*nb;int k=(int)std::floor(u);float fu=fract(u);float ac=(k+.5f)/nb*2*PI;vec3 ax=zone==2?vec3(std::cos(ac),0,std::sin(ac)):vec3(std::sin(ac),0,-std::cos(ac));h.A=vec4(ax,u2f(hash32(k*7919+zone*131+5)));h.po=p;we(h,s);
     float gap=std::min(fu,1-fu)*2*PI/nb*r;float px=std::max(.0004f,h.pix*.6f);float g=1-smooth(.0006f,.0010f+px,gap);s.base*=1-.72f*g;
     float d=inlay(p);float b=1-smooth(-px*.5f,px*.5f+.0002f,d);if(b>0){float n=fbm(p*9.f,3);vec3 bc=mix(oklch(.79f,.105f,85),oklch(.62f,.09f,74),sat(.35f+.7f*n));if(b>=1||u2f(hash32(uint32_t(p.x*1e5f)*31u^uint32_t(p.z*1e5f)*71u))<b){s.base=bc;s.metal=1;s.rough=.26f+.08f*n;s.coat=.4f;s.coatRough=.08f;s.n=h.ns;}}
     float wear=fbm(p*1.3f+vec3(8),4);s.coatRough=clampf(s.coatRough*(1+.9f*wear),.03f,.25f);};w.mFloor=s.mat(m);}
  // --- dome boards: midnight-blue milk paint, slightly worn along the grain ---
  {Material m;m.name="domePaint";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float sd=h.A.w;float n=fbm(p*2.1f+vec3(sd*5),4),st=noise(vec3(p.x*40,p.y*40,p.z*40));s.base=oklch(.335f+.035f*n+.025f*(fract(sd*3.3f)-.5f),.070f+.01f*n,272+6*n);s.rough=.52f+.08f*st;s.spec=.8f;s.n=bump(h.ns,p,std::max(.001f,h.pix),[](vec3 q){return .0006f*fbm(q*22.f,3);});};w.mDome=s.mat(m);}
  {Material m;m.name="plaster";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*1.7f,4);s.base=oklch(.47f+.05f*n,.040f,284+8*n);s.rough=.75f;s.spec=.5f;s.n=bump(h.ns,p,std::max(.0015f,h.pix),[](vec3 q){return .0011f*fbm(q*17.f,4);});};w.mPlaster=s.mat(m);}
  {Material m;m.name="cork";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;Vor v=worley(p*430.f+vec3(h.ia.x*50));float d=smooth(.62f,.9f,v.id.x)*(1-smooth(.2f,.45f,v.f1));float n=fbm(p*160.f,3);s.base=mix(oklch(.66f+.05f*n,.075f,66),oklch(.36f,.06f,50),d);s.rough=.8f;s.spec=.4f;s.n=bump(h.ns,p,std::max(.0002f,h.pix),[&](vec3 q){return .0003f*fbm(q*260.f,3);});};w.mCork=s.mat(m);}
  {Material m;m.name="paper";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(p*14.f+vec3(h.ia.x*9),4);s.base=oklch(.85f+.03f*n,.045f,82-5*n);s.trans=oklch(.80f,.06f,75)*.18f;s.rough=.8f;s.spec=.35f;s.n=bump(h.ns,p,std::max(.0003f,h.pix),[](vec3 q){return .00010f*fbm(q*300.f,2);});};w.mPaper=s.mat(m);}
  {Material m;m.name="leather";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;static const vec3 c[6]={{.36f,.085f,24},{.34f,.060f,262},{.38f,.055f,165},{.40f,.070f,50},{.33f,.070f,320},{.44f,.060f,80}};vec3 q=c[(int)(h.A.w*5.99f)%6];Vor v=worley(p*vec3(520,520,520));s.base=oklch(q.x+.03f*fbm(p*30.f,3),q.y,q.z);s.rough=.48f;s.spec=1.f;s.n=bump(h.ns,p,std::max(.0003f,h.pix),[](vec3 q){Vor v=worley(q*520.f);return .00016f*(v.f2-v.f1);});};w.mLeather=s.mat(m);}
  {Material m;m.name="rope";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.70f,.055f,75);s.rough=.7f;s.sheen=oklch(.8f,.05f,75)*.2f;float tw=std::sin(h.uv.x*1.f+h.uv.y*4*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.45f*tw));};w.mRope=s.mat(m);}
  {Material m;m.name="velvet";m.eval=[](const Hit&h,Surf&s){float n=fbm(h.po*9.f,3);s.base=oklch(.30f,.085f,12+8*n);s.rough=.85f;s.spec=.3f;s.sheen=oklch(.60f,.10f,8)*.6f;s.sheenRough=.32f;s.n=bump(h.ns,h.po,.002f,[](vec3 q){return .0008f*fbm(q*60.f,3);});};w.mVelvet=s.mat(m);}
  // --- living stars: emissive surface shaded from a pale core to a saturated rim. ia = (colour index, gain, phase, -). The light they cast is carried by point lights ---
  {Material m;m.name="star";m.eval=[](const Hit&h,Surf&s){const StarCol&c=STAR_COL[std::clamp((int)h.ia.x,0,6)];float f=std::fabs(dot(h.ns,h.wo));float rr=length(vec2(h.po.x,h.po.y));float core=std::exp(-sqr(rr/.46f))*smooth(.0f,.85f,f);vec3 a=oklch(.92f,c.C*.66f,c.h),b=oklch(.72f,c.C*1.50f,c.h-8);vec3 e=mix(b*(.50f+.35f*f),a*2.9f,core);float n=1+.22f*noise(h.po*3.1f+vec3(h.ia.z*17));s.emit=e*(h.ia.y*n);s.nee=true;s.base=b;s.emitRefl=s.emit;};w.mStar=s.mat(m);}
  // star-sugar: the little konpeito-like grains that settle in the captured-star jar
  {Material m;m.name="starSugar";m.eval=[](const Hit&h,Surf&s){const StarCol&c=STAR_COL[std::clamp((int)h.ia.x,0,6)];float r=length(h.po);float k=smooth(.80f,1.12f,r);s.base=mix(oklch(.70f,c.C*1.25f,c.h-6),oklch(.88f,c.C*.80f,c.h),k)*(1+.10f*noise(h.po*7.f+vec3(h.ia.z*31)));s.rough=.34f;s.spec=1;s.coat=.7f;s.coatRough=.10f;s.coatIor=1.5f;s.emit=oklch(.74f,c.C*1.35f,c.h-4)*(h.ia.y*(1.15f-.55f*k));};w.mSugar=s.mat(m);}
  {Material m;m.name="glow";m.kind=MK::GLOW;m.eval=[](const Hit&h,Surf&s){const StarCol&c=STAR_COL[std::clamp((int)h.ia.x,0,6)];s.emit=oklch(.80f,c.C*1.10f,c.h-(c.h<100?16:0))*h.ia.y;s.rough=h.ia.z;s.sheenRough=h.ia.w;};w.mGlow=s.mat(m);}
  {Material m;m.name="spark";m.eval=[](const Hit&h,Surf&s){float k=h.inst!=~0u?h.ia.x:86;const StarCol&c=STAR_COL[std::clamp((int)k,0,6)];float r=u2f(hash32(h.prim*131u+7));s.emit=oklch(.88f,c.C*.8f,c.h+20*(r-.5f))*((h.inst!=~0u?h.ia.y:3.f)*(.35f+1.3f*r*r));s.nee=true;s.base=vec3(.5f,.45f,.3f);s.emitRefl=s.emit;};w.mSpark=s.mat(m);}
  {Material m;m.name="skyStar";m.eval=[](const Hit&h,Surf&s){float r=u2f(hash32(h.prim*77u+3)),q=u2f(hash32(h.prim*177u+5));float T=r<.55f?245.f:(r<.8f?90.f:(r<.93f?65.f:300.f));s.emit=oklch(.88f,.045f+.03f*q,T)*(2.2f+5.f*q*q);s.nee=true;s.base=vec3(.5f,.5f,.6f);};w.mSky=s.mat(m);}
  // --- silvered setting circle with engraved divisions (degrees by angle, long marks every 5 and 10) ---
  {Material m;m.name="scale";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.z*p.z),a=std::atan2(p.z,p.x)*180/PI+180;float d=std::fabs(a-std::round(a));int k=((int)std::round(a))%360;float R=h.ia.x>0?h.ia.x:.15f;float L=k%10==0?.17f:(k%5==0?.125f:.08f);float wl=.00030f+h.pix*.35f;float dist=d*PI/180*r;float in=smooth(R*.985f,R*.98f,r)*smooth(R*(.985f-L)-.0004f,R*(.985f-L)+.0002f,r);float t=(1-smooth(wl*.6f,wl*1.4f,dist))*in*std::min(1.f,.0006f/std::max(.0003f,h.pix*.5f)+.25f);float ring=1-smooth(.0002f+h.pix*.3f,.0005f+h.pix*.5f,std::fabs(r-R*.815f));t=std::max(t,ring*.8f);s.base=mix(oklch(.87f,.022f,90),oklch(.25f,.03f,280),.92f*t);s.metal=1-.8f*t;s.rough=.24f+.3f*t;};w.mScale=s.mat(m);}
  {Material m;m.name="label";m.eval=[](const Hit&h,Surf&s){float n=fbm(h.po*22.f+vec3(h.ia.x*9),4);float e=std::min(std::min(h.uv.x,1-h.uv.x)*1.6f,std::min(h.uv.y,1-h.uv.y));float bd=1-smooth(.012f,.022f,std::fabs(e-.09f));float wr=0;float rows[3]={.62f,.44f,.30f};for(int i=0;i<3;i++){float hy=(h.uv.y-rows[i])/(i?.045f:.085f);float x=h.uv.x*(i?26.f:15.f)+h.ia.x*31+i*7;float amp=.75f*noise(vec3(x*1.7f,i*3.f,h.ia.x*5));float hw=i?.30f:.24f;if(std::fabs(h.uv.x-.5f)<hw&&std::fabs(hy)<1.2f)wr=std::max(wr,1-smooth(.18f,.42f,std::fabs(hy-amp-.45f*std::sin(x*2.6f))));}s.base=mix(oklch(.84f+.035f*n,.05f,82-6*n),oklch(.30f,.05f,40),std::max(bd*.75f,wr*.8f));s.rough=.8f;s.spec=.3f;s.trans=oklch(.8f,.06f,75)*.10f;};w.mLabel=s.mat(m);}
  // --- star atlas page: ruled circle map with stars and constellation strokes, brown ink on rag paper (uv across the page) ---
  {Material m;m.name="chart";m.eval=[](const Hit&h,Surf&s){vec2 q((h.uv.x-.52f)*.165f,(h.uv.y-.5f)*.235f);float n=fbm(h.p*30.f,4);float r=length(q),px=.00012f+h.pix*.5f;float ink=0;auto ln=[&](float d,float wd){ink=std::max(ink,(1-smooth(wd,wd+px,std::fabs(d)))*std::min(1.f,wd/px*1.5f));};for(float R:{.070f,.0675f,.045f,.022f})ln(r-R,.00022f);if(r<.0675f){float a=std::atan2(q.y,q.x);float u=a/(PI/6);ln((u-std::round(u))*PI/6*r,.00014f);}
     for(int i=0;i<60;i++){vec3 k=hash3(i,h.uv.x>2?1:0,4);vec2 c((k.x-.5f)*.125f,(k.y-.5f)*.125f);if(length(c)>.064f)continue;float d=length(q-c);float rr=.0006f+.0016f*k.z*k.z;ink=std::max(ink,1-smooth(rr,rr+px,d));vec3 k2=hash3(i+1,0,4);vec2 c2((k2.x-.5f)*.125f,(k2.y-.5f)*.125f);if(length(c2)<.064f&&length(c2-c)<.045f){vec2 e=c2-c,w=q-c;float t=sat(dot(w,e)/dot(e,e));ln(length(w-e*t),.00016f);}}
     if(std::fabs(q.y)>.082f&&std::fabs(q.x)<.060f){float y=q.y/.0052f;float w=std::fabs(fract(y)-.5f)-.18f*noise(vec3(q.x*900,std::floor(y)*3,1));ink=std::max(ink,.7f*(1-smooth(.06f,.20f,std::fabs(w)))*(noise(vec3(q.x*160,std::floor(y)*7,5))>-.35f?1.f:0.f));}
     s.base=mix(oklch(.86f+.03f*n,.045f,82-6*n),oklch(.36f,.06f,45),.85f*ink);s.rough=.8f;s.spec=.3f;};w.mChart=s.mat(m);}
}
