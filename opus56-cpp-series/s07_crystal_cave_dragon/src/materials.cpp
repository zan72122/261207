// materials.cpp — crystal / rock / water / metal materials. Every colour is authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};}
// Instance attributes of a crystal: ia = (length, colour strength relative to size, milkiness, seed)
static float veil(vec3 q,float seed){ // healed fractures and phantom layers inside a crystal
  float n=fbm(q*vec3(1,.55f,1)+vec3(seed*31,seed*17,3),3);return smooth(.30f,.75f,n);}
static void sparkle(const Hit&h,Surf&s,float cellsPerM,float dens,float mixK){ // sub-pixel mineral grains: random mirror facets
  if(h.pix>.004f)return;vec3 q=h.po*cellsPerM;vec3 id=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));if(id.x<dens){vec3 r=normalize(vec3(fract(id.x*977),id.y,id.z)*2-1+h.ns*.9f);s.n=normalize(mix(s.n,r,mixK));s.rough=.10f;s.spec=2.2f;}}
void buildMaterials(World&w){Scene&s=w.s;
  // ---------------- media ----------------
  auto crystalMedium=[&](vec3 T,vec3 T2,float ior,float disp,float sigS,float zone){Medium m;m.ior=ior;m.disp=disp;m.sigS=sigS;vec3 a=absorb(T,1.f),b=absorb(T2,1.f);
    m.loc=[=](vec3 p,vec4 ia,vec3&sa,float&dn){float y=p.y/std::max(.01f,ia.x);float band=.5f+.5f*std::sin(y*26+2.5f*noise(p*vec3(9,3,9)/std::max(.02f,ia.x)+vec3(ia.w*50))); // growth bands parallel to the tip
      float z=mix(1.f,smooth(.10f,.95f,y),zone);sa=mix(b,a,smooth(.2f,.9f,y))*(ia.y*z*(.82f+.36f*band*zone));
      float k=3.2f/std::max(.05f,ia.x*.45f);float v=veil(p*k,ia.w);float edge=y+.16f*fbm(p*(k*1.6f)+vec3(ia.w*17),3); // milky foot with a ragged cloud line, glass-clear point
      dn=sat(ia.z*(1.75f*smooth(.40f,.02f,edge)+.45f*v*smooth(.75f,.35f,y)));};return s.medium(m);};
  // colour = transmittance after one "crystal width"; ia.y rescales it to each crystal's size
  w.dQuartz =crystalMedium(oklch(.93f,.020f,230),oklch(.94f,.015f,260),1.544f,.012f,16.f,0.f);
  w.dHero   =crystalMedium(oklch(.96f,.010f,220),oklch(.96f,.010f,250),1.544f,.070f,6.f,0.f); // stylised: dispersion about 5x real quartz (0.0135) so that the fan opens within the cave
  w.dAmethyst=crystalMedium(oklch(.66f,.165f,304),oklch(.92f,.040f,320),1.544f,0,13.f,.75f);
  w.dRose   =crystalMedium(oklch(.83f,.105f,354),oklch(.93f,.045f,10),1.544f,0,13.f,.35f);
  w.dAqua   =crystalMedium(oklch(.84f,.090f,208),oklch(.94f,.040f,190),1.575f,0,13.f,.35f);
  w.dCitrine=crystalMedium(oklch(.86f,.115f,80),oklch(.95f,.045f,90),1.55f,0,13.f,.55f);
  {Medium m;m.ior=1.525f;m.sigS=15.f;vec3 a=absorb(oklch(.90f,.055f,215),.6f),b=absorb(oklch(.90f,.060f,305),.6f);m.loc=[=](vec3 p,vec4 ia,vec3&sa,float&dn){sa=mix(a,b,sat(ia.y));float f=.5f+.5f*noise(vec3(p.x*42,p.y*1.3f,p.z*42)+vec3(ia.w*40));float v=smooth(.05f,.7f,fbm(vec3(p.x*6,p.y*.9f,p.z*6)+vec3(ia.w*13),3));dn=sat(ia.z*(.10f+.75f*v+.30f*f*v));};w.dSelenite=s.medium(m);}
  {Medium m;m.ior=1.33f;m.sigA=absorb(oklch(.82f,.085f,200),.50f);w.dWater=s.medium(m);}
  {Medium m;m.ior=1.52f;m.disp=.020f;m.sigA=absorb(oklch(.93f,.02f,215),.2f);w.dCrystal=s.medium(m);}
  {Medium m;m.ior=1.6f;m.disp=.02f;m.sigA=absorb(oklch(.62f,.20f,10),.010f);w.dGem=s.medium(m);}
  {Medium m;m.ior=1.0f;w.dAir=s.medium(m);}
  // ---------------- transparent crystals ----------------
  auto crystal=[&](const char*n,int med,vec3 frostCol,float striate,float frostK,bool caustic){Material m;m.name=n;m.kind=MK::DIELECTRIC;m.medium=med;m.caustic=caustic;
    m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float L=std::max(.02f,h.ia.x),y=p.y/L;float prism=1-smooth(.15f,.5f,std::fabs(h.no.y));
      float patch=fbm(p*(2.4f/L)+vec3(h.ia.w*23),3);
      if(!s.sh){ // striations: growth steps running round the prism, perpendicular to the c-axis; shallow pits on the tip faces
        float e=std::max(.0006f,h.pix*.7f);float k=striate*L;auto H=[&](vec3 q){float r=0;if(prism>.05f){float a=noise(vec3(q.y*(95/L),h.no.x*3+h.ia.w*9,h.no.z*3)),b=noise(vec3(q.y*(260/L),h.no.x*5,h.no.z*5+h.ia.w*7));r+=prism*k*(.0016f*smooth(-.1f,.5f,a)+.0006f*b);}r+=k*.0011f*fbm(q*(7.f/L)+vec3(h.ia.w*5),2);return r;};
        if(h.inst!=~0u){Frame fr(h.no);float h0=H(p),hu=H(p+fr.t*e),hv=H(p+fr.b*e);vec3 no=normalize(h.no-fr.t*((hu-h0)/e)-fr.b*((hv-h0)/e));Frame w(h.ns);vec3 d=no-h.no; // apply the object-space tilt to the world normal through matching frames
          s.n=normalize(h.ns+w.t*dot(d,fr.t)+w.b*dot(d,fr.b));}}
      s.rough=.006f+.16f*smooth(.30f,.8f,patch)*frostK*smooth(.8f,.4f,y);s.frost=frostK*sat(.95f*smooth(.24f,-.02f,y)+.22f*smooth(.35f,.75f,patch)*smooth(.8f,.4f,y));
      if(s.sh)return;s.base=frostCol;s.spec=.6f;s.trans=frostCol*.35f;};return s.mat(m);};
  w.mQuartz=crystal("quartz",w.dQuartz,oklch(.92f,.018f,280),.07f,.25f,true);
  w.mHero=crystal("heroQuartz",w.dHero,oklch(.93f,.015f,260),.03f,.02f,true);
  w.mAmethyst=crystal("amethyst",w.dAmethyst,oklch(.80f,.075f,308),.07f,.22f,false);
  w.mRose=crystal("rose",w.dRose,oklch(.88f,.055f,5),.07f,.22f,false);
  w.mAqua=crystal("aqua",w.dAqua,oklch(.90f,.045f,200),.07f,.20f,false);
  w.mCitrine=crystal("citrine",w.dCitrine,oklch(.92f,.065f,85),.07f,.20f,false);
  {Material m;m.name="selenite";m.kind=MK::DIELECTRIC;m.medium=w.dSelenite;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float n=fbm(vec3(p.x*14,p.y*1.2f,p.z*14)+vec3(h.ia.w*31),3);if(!s.sh){Frame fr(h.no),w(h.ns);float e=std::max(.0012f,h.pix*.7f);auto H=[&](vec3 q){float sd=h.ia.w*31;float st=0;for(int k=0;k<3;k++){float f=k==0?34.f:k==1?75.f:160.f;float a=noise(vec3(q.x*f+q.z*f*.8f,q.y*(3.f+2.5f*k),sd+k*7));st+=(.00075f/(k+1))*smooth(-.05f,.05f,a-.10f);} /* terraces: thin cleavage sheets have split off along the length */
        return .0010f*noise(vec3(q.x*60,q.y*2.f,q.z*60))+.0022f*fbm(vec3(q.x*9,q.y*2.4f,q.z*9),2)+st+.00025f*fbm(q*vec3(90,40,90)+vec3(sd),3);};float h0=H(p),hu=H(p+fr.t*e),hv=H(p+fr.b*e);s.n=normalize(h.ns-w.t*((hu-h0)/e)-w.b*((hv-h0)/e));}
      float cl=fbm(vec3(p.x*20,p.y*5.f,p.z*20)+vec3(h.ia.w*57),4);s.rough=.03f+.14f*smooth(-.1f,.5f,n);s.frost=.04f+.18f*smooth(.05f,.6f,n)+.34f*smooth(.02f,.42f,cl);if(s.sh)return;s.base=oklch(.90f,.022f,245);s.trans=oklch(.88f,.035f,240)*.55f;s.spec=.7f;};w.mSelenite=s.mat(m);}
  // ---------------- druse: small crystals that cover the rock, shaded as translucent surfaces. UV.y = height 0..1, A = (hue, tone, seed, size)
  {Material m;m.name="druse";m.eval=[](const Hit&h,Surf&s){float y=sat(h.uv.y),hue=h.A.x,tone=h.A.y,sd=h.A.z;float C=mix(.05f,.125f,smooth(.05f,.8f,y))*(hue>40&&hue<120?.8f:1.f);
      vec3 c=oklch(mix(.84f,.62f,smooth(.0f,.85f,y))+.10f*(tone-.5f),C,hue+14*(sd-.5f));vec3 milky=oklch(.86f,.035f,hue);c=mix(c,milky,.55f*smooth(.35f,.0f,y));
      s.base=c*.55f;s.trans=c*.75f;s.rough=.16f+.14f*sd;s.spec=1.25f;s.ior=1.544f;s.coat=1;s.coatRough=.035f+.05f*sd;s.coatIor=1.544f;
      if(h.pix<.0016f){vec3 p=h.po;s.n=bump(h.ns,p,std::max(.0004f,h.pix),[&](vec3 q){return .00022f*noise(q*vec3(170,170,170))+.0009f*fbm(q*34.f,2);});}};w.mDruse=s.mat(m);}
  // ---------------- cave rock and crystal sand
  {Material m;m.name="rock";m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float up=h.ns.y;float fl=floorHeight(p.x,p.z);float onF=smooth(.10f,.0f,p.y-fl)*smooth(.35f,.75f,up);float wet=smooth(.05f,-.02f,p.y-WATER_Y);
      s.n=bump(h.ns,p,std::max(.0009f,h.pix*.7f),[&](vec3 q){float r=.020f*(1-onF*.8f)*ridged(q*3.1f,3)+.0045f*fbm(q*19.f,3);if(h.pix<.004f)r+=.0011f*fbm(q*95.f,2)+onF*.0010f*(1-worley(q*150.f).f1);return r;});
      float v=fbm(p*1.6f,4),v2=fbm(p*9.f+vec3(4),3);
      vec3 rock=mix(oklch(.36f,.060f,298),oklch(.50f,.075f,325),sat(.5f+.8f*v));rock=mix(rock,oklch(.62f,.075f,345),.35f*smooth(.25f,.7f,v2));
      {float b=std::fabs(noise(vec3(p*.9f)+vec3(v*.6f))*9);float bd=b-std::floor(b);rock=mix(rock,oklch(.72f,.045f,300),.22f*smooth(.55f,.72f,bd)*smooth(1.f,.86f,bd)*smooth(-.1f,.3f,v)*smooth(.8f,1.4f,length(p-gDragonSeat)));} // agate-like banding
      {float ds=length(p-gDragonSeat);float bo=smooth(.62f,.45f,ds);vec3 lil=mix(oklch(.60f,.050f,310),oklch(.76f,.050f,345),sat(.5f+.9f*v2));lil=mix(lil,oklch(.88f,.030f,320),.30f*smooth(.08f,.0f,std::fabs(noise(p*3.f+vec3(1.2f*v2)))));rock=mix(rock,lil,bo);}
      vec3 sand=mix(oklch(.72f,.050f,298),oklch(.86f,.036f,335),sat(.5f+.7f*v2));{Vor c=worley(p*150.f);sand=sand*(.80f+.40f*c.id.x);float cf=c.id.z<.16f?.8f:0.f;
        if(h.pix<.0009f){float k=smooth(.0009f,.0005f,h.pix);Vor g=worley(p*vec3(620.f,620.f,620.f)+vec3(2));vec3 fine=mix(oklch(.70f,.050f,300),oklch(.90f,.030f,338),g.id.x);if(g.id.y<.10f)fine=oklch(.70f,.115f,mix(285.f,350.f,g.id.z));fine=fine*(.72f+.28f*smooth(.62f,.25f,g.f1));vec3 coarse=mix(sand,oklch(.72f,.11f,mix(290.f,345.f,c.id.y)),cf*.45f);sand=mix(sand,mix(coarse,fine,.68f),k);cf*=1-k;} // close up: real grain size, about 1.6 mm
        sand=mix(sand,oklch(.72f,.11f,mix(290.f,345.f,c.id.y)),cf);}
      s.base=mix(rock,sand,onF);s.rough=mix(.62f,.55f,onF);s.spec=.8f;s.coat=mix(.35f,0,onF);s.coatRough=.25f;if(wet>0){s.base=s.base*mix(1.f,.72f,wet);s.coat=wet;s.coatRough=.05f;}
      sparkle(h,s,420.f,.010f+.035f*onF,.8f);};w.mRock=s.mat(m);}
  {Material m;m.name="gravel";m.eval=[](const Hit&h,Surf&s){float hue=h.A.x,t=h.A.y;s.base=oklch(.55f+.28f*t,.03f+.09f*h.A.z,hue)*.6f;s.trans=s.base*.8f;s.rough=.25f+.3f*t;s.spec=1.1f;s.coat=.7f;s.coatRough=.08f;s.n=bump(h.ns,h.po,std::max(.0004f,h.pix),[&](vec3 q){return .0006f*fbm(q*120.f,2);});};w.mGravel=s.mat(m);}
  // ---------------- water, glass, metals
  {Material m;m.name="water";m.kind=MK::DIELECTRIC;m.medium=w.dWater;m.eval=[](const Hit&h,Surf&s){s.rough=0;if(h.ns.y>.5f&&!s.sh)s.n=bump(h.ns,h.p,std::max(.003f,h.pix),[](vec3 q){return .0010f*noise(q*vec3(7.f,1,11.f))+.00045f*noise(q*vec3(19.f,1,27.f));});};w.mWater=s.mat(m);}
  {Material m;m.name="crystal";m.kind=MK::DIELECTRIC;m.medium=w.dCrystal;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mCrystal=s.mat(m);}
  {Material m;m.name="gem";m.kind=MK::DIELECTRIC;m.medium=w.dGem;m.eval=[](const Hit&,Surf&s){s.rough=.0f;};w.mGem=s.mat(m);}
  {Material m;m.name="bubble";m.kind=MK::DIELECTRIC;m.medium=w.dAir;m.eval=[](const Hit&,Surf&s){s.rough=0;};w.mBubble=s.mat(m);}
  {Material m;m.name="crack";m.kind=MK::DIELECTRIC;m.medium=w.dAir;m.eval=[](const Hit&,Surf&s){s.rough=.015f;};w.mCrack=s.mat(m);}
  {Material m;m.name="gold";m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.105f,78);s.metal=1;s.rough=.17f+.08f*fbm(h.po*90.f,2);};w.mGold=s.mat(m);}
  {Material m;m.name="silver";m.eval=[](const Hit&,Surf&s){s.base=oklch(.88f,.050f,60);s.metal=1;s.rough=.16f;};w.mSilver=s.mat(m);} // rose-gold white
  {Material m;m.name="pearl";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.025f,40),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};w.mPearl=s.mat(m);}
  {Material m;m.name="eggshell";m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));bool in=dot(h.ng,h.wo)<0;vec3 a=mix(oklch(.90f,.040f,175),oklch(.86f,.060f,320),sat(.5f+.5f*std::sin(f*7+3*fbm(h.po*12.f,2))));float sp=smooth(.30f,.36f,noise(h.po*46.f)+.4f*noise(h.po*110.f));a=mix(a,oklch(.70f,.085f,200),.55f*sp);s.base=in?oklch(.93f,.030f,55):a;s.rough=.30f;s.coat=.8f;s.coatRough=.10f;s.trans=oklch(.88f,.06f,40)*.35f;s.n=bump(h.ns,h.po,.0006f,[](vec3 q){return .00025f*fbm(q*140.f,2);});};w.mShell=s.mat(m);}
}
