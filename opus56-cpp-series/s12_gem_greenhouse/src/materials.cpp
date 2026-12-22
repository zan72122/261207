// materials.cpp — iron, stone, tile, glass, metals, leaf and bark. All colours authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
static float hexNoise(vec3 p){return fbm(p,3);}
// Victorian octagon-and-dot floor: returns colour, joint mask and tile height. p in metres.
struct TileHit{vec3 col;float joint,h;float id;};
static TileHit tileAt(float x,float z,float pix){TileHit t;const float P=.1515f;auto id=[&](int a,int b,int c){return hash3(a,b,c);};float ax=std::fabs(x);
  static const vec3 cream=oklch(.865f,.030f,88),cream2=oklch(.835f,.040f,80),sage=oklch(.62f,.060f,168),terra=oklch(.63f,.095f,42),ink=oklch(.42f,.055f,262),rose=oklch(.74f,.070f,20),grout=oklch(.70f,.022f,80);
  float jw=.0013f+pix*.35f;float d=0;vec3 c;float edge0=1.12f;
  if(ax<edge0-.20f){ // field
    float u=x/P+.5f,v=z/P;int i=(int)std::floor(u),j=(int)std::floor(v);float fx=(u-i-.5f)*P,fz=(v-j-.5f)*P;float s=.0375f; // dot half diagonal
    float cx=P*.5f-std::fabs(fx),cz=P*.5f-std::fabs(fz);float dd=(cx+cz); // L1 distance to the corner -> rotated square dot
    if(dd<s){int a=(int)std::floor(u+.5f),b=(int)std::floor(v+.5f);c=((a+b)&1)?terra:sage;d=(s-dd)*.7071f;vec3 r=id(a,b,7);c*=.93f+.14f*r.x;t.id=r.y;}
    else{vec3 r=id(i,j,3);c=mix(cream,cream2,r.x);c*=.95f+.09f*r.y;d=std::min(std::min(cx,cz),(dd-s)*.7071f);t.id=r.z;}}
  else{float b=ax-(edge0-.20f);float k=z*(x<0?1.f:1.f); // border bands
    if(b<.022f){int j=(int)std::floor(k/.151f);c=ink*(.95f+.1f*id(j,1,1).x);d=std::min(std::min(b,.022f-b),(k/.151f-j<.5f?k/.151f-j:1-(k/.151f-j))*.151f);t.id=id(j,1,1).y;}
    else if(b<.128f){float w=.106f;float u=k/w;int j=(int)std::floor(u);float fx=(u-j-.5f)*w,fz=b-.075f;bool dia=std::fabs(fx)+std::fabs(fz)<w*.5f;c=dia?rose:((j&1)?cream:cream2);d=std::min(std::fabs(std::fabs(fx)+std::fabs(fz)-w*.5f)*.7071f,w*.5f-std::fabs(fz));if(!dia)d=std::min(d,w*.5f-std::fabs(fx));vec3 r=id(j,dia?2:(fz>0?3:4),5);c*=.94f+.12f*r.x;t.id=r.y;}
    else if(b<.150f){int j=(int)std::floor(k/.151f+.5f);float q=k/.151f+.5f-j;c=ink*(.95f+.1f*id(j,2,1).x);d=std::min(std::min(b-.128f,.150f-b),std::min(q,1-q)*.151f);t.id=.5f;}
    else{float w=.151f;float u=k/w;int j=(int)std::floor(u);float q=u-j;c=cream2*(.93f+.12f*id(j,9,1).x);d=std::min(std::min(q,1-q)*w,b-.150f);t.id=id(j,9,1).y;}}
  t.joint=1-smooth(jw*.6f,jw*1.6f,d);t.h=-.0014f*(1-smooth(0,.0030f,d));t.col=mix(c,grout,t.joint);return t;}
void buildMaterials(World&w){Scene&s=w.s;
  {Medium m;m.ior=1.52f;m.sigA=absorb(oklch(.93f,.035f,168),.045f);w.dGlass=s.medium(m);} // old bottle-green glass
  {Medium m;m.ior=1.52f;m.disp=.028f;m.sigA=absorb(oklch(.95f,.02f,215),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.86f,.05f,200),.5f);w.dWater=s.medium(m);}
  {Medium m;m.ior=1.0f;w.dAir=s.medium(m);}
  buildGemMaterials(w);
  // ---- glazing: thin sheet, Fresnel reflection, wavy cylinder glass bends the view, dust & dried rain along the laps. uv in metres
  {Material m;m.name="pane";m.thin=true;m.eval=[](const Hit&h,Surf&s){float c=std::fabs(dot(h.ns,h.wo));float F=frDielApprox(c);F=2*F/(1+F);const float PW=.30f,PH=.46f;float u=h.uv.x/PW,v=h.uv.y/PH;int i=(int)std::floor(u),j=(int)std::floor(v);vec3 id=hash3(i,j,h.ia.x>0?5:9);float fu=(u-i)*PW,fv=(v-j)*PH;
      static const vec3 tint=oklch(.968f,.016f,170);float lap=smooth(.012f,.007f,fv);float dirt=.035f*sat(.5f+fbm(vec3(h.uv.x*2.1f,h.uv.y*2.3f,id.x*9),3))+.16f*smooth(.10f,.0f,fv)*sat(.4f+.9f*fbm(vec3(h.uv.x*17,h.uv.y*5,id.y*9),3))+.10f*smooth(.02f,.0f,std::min(fu,PW-fu));dirt=sat(dirt+lap*.45f);
      float a=sat(F+dirt*(1-F));s.alpha=s.sh?sat(.09f+dirt*.7f):a;s.alphaTint=mix(tint,oklch(.93f,.03f,150),id.z*.35f);if(s.sh)return;
      if(F>.0f){float k=F/std::max(1e-4f,a);s.metal=k;}s.base=mix(oklch(.80f,.022f,110),oklch(.97f,.012f,200),s.metal);s.rough=mix(.7f,.03f,s.metal);s.trans=oklch(.88f,.02f,120)*(.5f*(1-s.metal));
      auto H=[&](float x,float y){vec3 q(x*3.1f+id.x*31,y*1.3f+id.y*17,id.z*7);return .0011f*fbm(q,2)+.00012f*noise(vec3(x*21,y*4.2f,id.x*9));};float e=.004f;float hx=(H(h.uv.x+e,h.uv.y)-H(h.uv.x-e,h.uv.y))/(2*e),hy=(H(h.uv.x,h.uv.y+e)-H(h.uv.x,h.uv.y-e))/(2*e);Frame f(h.ns,h.T);s.defl=(f.t*hx+f.b*hy)*(1.3f);s.n=normalize(h.ns-(f.t*hx+f.b*hy)*1.0f);};w.mPane=s.mat(m);}
  {Material m;m.name="blown glass";m.glint=.06f;m.kind=MK::DIELECTRIC;m.medium=w.dGlass;m.caustic=true;m.eval=[](const Hit&h,Surf&s){s.rough=0;if(!s.sh)s.n=bump(h.ns,h.po,.002f,[](vec3 q){return .00030f*fbm(q*vec3(9,26,9),2);});};w.mGlass=s.mat(m);}
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=w.dCrystal;m.caustic=true;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mCrystal=s.mat(m);}
  {Material m;m.name="water";m.kind=MK::DIELECTRIC;m.medium=w.dWater;m.caustic=true;m.eval=[](const Hit&,Surf&s){s.rough=0;};w.mWater=s.mat(m);}
  // ---- painted cast iron: cream-sage gloss paint with brush relief, rust only in worn seams
  {Material m;m.name="painted iron";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(p*7.f,3);vec3 c=mix(oklch(.885f,.030f,128),oklch(.925f,.024f,105),sat(.5f+.7f*n));float wear=smooth(.52f,.78f,fbm(p*vec3(23,15,23)+vec3(4),4)+.10f*fbm(p*90.f,2));c=mix(c,oklch(.56f,.075f,52),wear*.75f);s.base=c;s.rough=.30f+.3f*wear;s.spec=1;s.coat=.35f*(1-wear);s.coatRough=.12f;if(h.pix<.004f)s.n=bump(h.ns,p,std::max(.0015f,h.pix),[&](vec3 q){return .00035f*fbm(q*55.f,3);});};w.mIron=s.mat(m);}
  {Material m;m.name="gold leaf";m.eval=[](const Hit&h,Surf&s){s.base=mix(oklch(.80f,.115f,80),oklch(.87f,.105f,90),sat(.5f+fbm(h.po*140.f,2)));s.metal=1;s.rough=.21f+.06f*fbm(h.po*300.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.90f,.022f,250);s.metal=1;s.rough=.18f;};w.mSilver=s.mat(m);}
  {Material m;m.name="brass";m.eval=[](const Hit&h,Surf&s){float n=sat(.5f+fbm(h.po*9.f,4));s.base=mix(oklch(.70f,.095f,72),oklch(.82f,.105f,86),n);s.metal=1;s.rough=.18f+.22f*(1-n);s.n=bump(h.ns,h.po,.003f,[](vec3 q){return .0004f*fbm(q*22.f,2);});};w.mBrass=s.mat(m);}
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,30),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.mPearl=s.mat(m);}
  // ---- stone, marble, tile, soil, terracotta, wood
  {Material m;m.name="limestone";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(p*3.1f,4),g=fbm(p*38.f,3);vec3 c=mix(oklch(.74f,.040f,78),oklch(.86f,.026f,88),sat(.5f+.6f*n+.18f*g));float damp=smooth(.16f,.0f,p.y)*sat(.6f+fbm(p*5.f,3));c=mix(c,oklch(.58f,.055f,118),damp*.55f);float moss=smooth(.18f,.55f,fbm(p*vec3(6,9,6)+vec3(7),4)+.35f*damp-.25f*smooth(.2f,.5f,p.y));c=mix(c,oklch(.52f,.095f,128),moss*.7f);s.base=c;s.rough=.62f+.15f*moss;s.spec=.6f;s.n=bump(h.ns,p,std::max(.0012f,h.pix*.7f),[&](vec3 q){return .0022f*fbm(q*22.f,3)+.0006f*fbm(q*120.f,2);});};w.mStone=s.mat(m);}
  {Material m;m.name="marble";m.sssGroup=-1;m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float v=std::fabs(noise(p*4.2f+vec3(1.6f*fbm(p*3.f,4))));float vein=1-smooth(0,.10f,v);vec3 c=mix(oklch(.90f,.016f,85),oklch(.70f,.030f,60),vein*.45f);s.base=c;s.rough=.28f;s.coat=.5f;s.coatRough=.1f;s.trans=vec3(0);};w.mMarble=s.mat(m);}
  {Material m;m.name="encaustic tile";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;auto t=tileAt(p.x,p.z,h.pix);float wear=sat(.5f+.8f*fbm(p*vec3(1.7f,1,1.7f),3));s.base=t.col*(.93f+.10f*fbm(p*60.f,2));s.rough=mix(mix(.20f,.36f,wear),.75f,t.joint);s.spec=mix(1.1f,.4f,t.joint);if(h.pix<.0035f){float e=std::max(.0007f,h.pix*.6f);auto H=[&](float x,float z){auto q=tileAt(x,z,h.pix);return q.h+(q.id-.5f)*.010f*(x*.7f-z*.7f>0?.0f:.0f)+.00022f*fbm(vec3(x*30,q.id*7,z*30),2);};float h0=H(p.x,p.z),hx=(H(p.x+e,p.z)-h0)/e,hz=(H(p.x,p.z+e)-h0)/e;float tx=(t.id-.5f)*.012f,tz=(fract(t.id*7.3f)-.5f)*.012f;s.n=normalize(vec3(-hx+tx,1,-hz+tz));}};w.mTile=s.mat(m);}
  {Material m;m.name="soil";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(p*40.f,4);s.base=mix(oklch(.30f,.040f,55),oklch(.46f,.050f,62),sat(.5f+.8f*n));s.rough=.9f;s.spec=.3f;s.n=bump(h.ns,p,.002f,[](vec3 q){return .006f*fbm(q*70.f,3);});};w.mSoil=s.mat(m);}
  {Material m;m.name="terracotta";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(p*9.f,4);vec3 c=mix(oklch(.58f,.105f,42),oklch(.68f,.095f,50),sat(.5f+.7f*n));float salt=smooth(.15f,.6f,fbm(p*14.f+vec3(3),4));c=mix(c,oklch(.84f,.030f,75),salt*.45f);s.base=c;s.rough=.72f;s.spec=.5f;s.n=bump(h.ns,p,.0012f,[](vec3 q){return .0005f*fbm(q*vec3(40,160,40),3);});};w.mTerra=s.mat(m);}
  {Material m;m.name="painted wood";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float g=fbm(vec3(p.x*30,p.y*2.5f,p.z*30),3);s.base=mix(oklch(.87f,.028f,200),oklch(.92f,.020f,185),sat(.5f+.7f*g));s.rough=.36f;s.coat=.3f;s.coatRough=.15f;s.n=bump(h.ns,p,.0015f,[](vec3 q){return .0006f*fbm(vec3(q.x*70,q.y*5,q.z*70),2);});};w.mWoodPaint=s.mat(m);}
  // ---- leaves: midrib + arching side veins, waxy upper face, strong yellow-green transmission
  auto leaf=[&](const char*n,float hue,float L,float C,float veins,float gloss,float trans){Material m;m.name=n;m.eval=[=](const Hit&h,Surf&s){float u=h.uv.x*2-1,v=h.uv.y,au=std::fabs(u),j=h.ia.y,age=h.ia.x;float q=(v*1.08f-.30f*au-.07f*au*au)*veins;float fq=std::fabs(fract(q)-.5f)*2;float side=smooth(.80f,.98f,fq)*(1-smooth(.75f,1.f,au));float mid=smooth(.055f,.015f,au*(.35f+v*.0f+.65f));float fine=worleyEdge(vec3(u*9,v*veins*2.2f,j*50));
      vec3 c=oklch(L+.05f*(j-.5f)+.07f*age,C,hue-14*age+8*(j-.5f));vec3 cy=oklch(sat(L+.17f),C*1.10f,hue-16);float vein=std::max(mid,.75f*side);vec3 col=mix(c,cy,.55f*vein);col*=1+.10f*fbm(vec3(u*2,v*5,j*30),3);bool under=dot(h.ng,h.wo)<0;if(under)col=mix(col,oklch(L+.12f,C*.62f,hue+3),.55f);
      s.base=col*.80f;vec3 tr=oklch(sat(L+.15f+.05f*age),C*1.38f,hue-17-8*age);s.trans=tr*trans*(1-.45f*vein)*(.86f+.14f*fine);s.rough=under?.55f:mix(.34f,.20f,gloss);s.spec=under?.5f:1.05f;s.coat=under?0.f:gloss*.55f;s.coatRough=.13f;
      if(h.pix<.0012f)s.n=bumpUV(h,[&](float x,float y){float U=x*2-1,A=std::fabs(U);float Q=(y*1.08f-.30f*A-.07f*A*A)*veins;float F=std::fabs(fract(Q)-.5f)*2;return -.00045f*smooth(.6f,1.f,F)*(1-A)-.0007f*smooth(.10f,.0f,A)+.00012f*noise(vec3(U*14,y*30,j*9));});};return s.mat(m);};
  w.mLeaf=leaf("leaf",143,.475f,.088f,9,.35f,.56f);w.mGloss=leaf("glossy leaf",149,.435f,.082f,8,1.f,.46f);w.mPalm=leaf("palm leaf",143,.455f,.076f,.5f,.4f,.46f);w.mTreeLeaf=leaf("garden leaf",138,.50f,.080f,5,.1f,.50f);
  {Material m;m.name="bark";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(vec3(p.x*40,p.y*9,p.z*40),4);s.base=mix(oklch(.44f,.045f,62),oklch(.62f,.045f,75),sat(.5f+.8f*n));s.rough=.75f;s.spec=.5f;s.n=bump(h.ns,p,.0015f,[](vec3 q){return .0035f*fbm(vec3(q.x*70,q.y*14,q.z*70),3);});};w.mBark=s.mat(m);}
  {Material m;m.name="green stem";m.eval=[](const Hit&h,Surf&s){s.base=mix(oklch(.54f,.095f,134),oklch(.62f,.095f,116),h.ia.y)*.9f;s.trans=oklch(.72f,.14f,122)*.15f;s.rough=.4f;s.spec=.9f;};w.mStemGreen=s.mat(m);}
  {Material m;m.name="lawn";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;{float far=smooth(30,75,length(vec2(p.x,p.z)));s.base=mix(oklch(.42f,.062f,142),oklch(.53f,.072f,126),sat(.5f+.7f*fbm(p*.25f,4)+.3f*noise(p*9.f)));s.base=mix(s.base,mix(oklch(.44f,.045f,165),oklch(.52f,.045f,150),sat(.5f+1.2f*fbm(p*.12f,4))),far);}s.rough=.9f;s.spec=.2f;};w.mLawn=s.mat(m);}
  {Material m;m.name="moss";m.eval=[](const Hit&h,Surf&s){float t=h.uv.x,j=h.A.z;vec3 c=mix(oklch(.50f,.12f,136),oklch(.76f,.155f,118+10*j),smooth(0,1,t));s.base=c*.8f;s.trans=c*.35f;s.rough=.45f;s.spec=.7f;};w.mMoss=w.mGrass=s.mat(m);}
}
