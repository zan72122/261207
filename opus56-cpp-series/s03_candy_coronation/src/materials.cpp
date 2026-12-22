// materials.cpp — chocolate, hard candy, gummy, jelly, cream, sugar. Every colour is authored in OKLCH.
#include "world.h"
static vec3 absorb(vec3 T,float d){return {-std::log(T.x)/d,-std::log(T.y)/d,-std::log(T.z)/d};} // transmittance colour T after d metres
struct Tint{const char*n;float L,C,H;};
// hard-candy flavours (transmitted colour) ----------------------------------------------------------------
static const Tint HARD[]={{"bekko",.80f,.150f,74},{"honey",.86f,.120f,82},{"rose",.70f,.170f,8},{"cherry",.58f,.205f,22},{"mint",.84f,.105f,168},{"soda",.80f,.095f,232},{"grape",.66f,.140f,308},{"lemon",.90f,.140f,103},{"orange",.76f,.165f,56},{"clear",.955f,.022f,85}};
static const Tint GUM[]={{"gRed",.60f,.215f,24},{"gOrange",.76f,.175f,58},{"gLemon",.89f,.155f,102},{"gGreen",.72f,.180f,145},{"gPine",.93f,.045f,92},{"gPink",.74f,.150f,2}};
void buildMaterials(World&w){Scene&s=w.s;
  auto add=[&](const char*n,Material m){m.name=n;w.m[n]=s.mat(m);};
  // ---- hard candy: ior 1.50, clear body, faint stretch lines from pulling ----
  for(auto&t:HARD){Medium m;m.ior=1.50f;m.disp=t.L>.95f?.018f:0;m.sigA=absorb(oklch(t.L,t.C,t.H),t.L>.95f?.10f:.016f);w.d[t.n]=s.medium(m);Material c;c.kind=MK::DIELECTRIC;c.medium=w.d[t.n];c.caustic=true;
    c.eval=[](const Hit&h,Surf&s){s.rough=0;if(s.sh)return;if(h.pix<.0008f){vec3 T=length2(h.T)>0?normalize(h.T):vec3(0,1,0);s.n=bump(h.ns,h.po,std::max(.0003f,h.pix),[&](vec3 q){float a=dot(q,T);vec3 r=q-T*a;return .000050f*fbm(r*520.f+T*(a*30.f),2)+.00016f*noise(q*55.f);});}};add(t.n,c);
    // architectural version: a hundred times thicker body, pale milky core so that it glows when back-lit
    Medium a;a.ior=1.48f;a.sigA=absorb(oklch(t.L,t.C,t.H),t.L>.95f?6.f:1.15f);a.sigS=1.35f;a.g=.55f;a.dens=[](vec3 p){return sat(.35f+.65f*fbm(p*.9f+vec3(3),2));};std::string an=std::string("arch_")+t.n;w.d[an]=s.medium(a);Material b;b.kind=MK::DIELECTRIC;b.medium=w.d[an];vec3 col=oklch(std::min(.95f,t.L+.05f),t.C*.7f,t.H);
    b.eval=[col](const Hit&h,Surf&s){s.rough=.05f;s.frost=.20f;if(s.sh)return;s.base=col*.55f;s.trans=col*.75f;s.rough=.12f;s.spec=1;s.n=bump(h.ns,h.po,std::max(.01f,h.pix),[](vec3 q){return .012f*fbm(q*1.6f,2);});};add(an.c_str(),b);}
  // ---- gummies: soft matte-gloss skin over a scattering gel ----
  for(auto&t:GUM){Medium m;m.ior=1.44f;m.sigA=absorb(oklch(t.L,t.C,t.H),.075f);m.sigS=9.f;m.g=.72f;w.d[t.n]=s.medium(m);Material c;c.kind=MK::DIELECTRIC;c.medium=w.d[t.n];c.caustic=true;vec3 col=oklch(std::min(.93f,t.L+.06f),t.C*.8f,t.H);
    c.eval=[col](const Hit&h,Surf&s){s.rough=.16f+.05f*noise(h.po*18.f);s.frost=.07f;if(s.sh)return;s.base=col*.5f;s.trans=col*.5f;s.spec=.6f;s.n=bump(h.ns,h.po,std::max(.0012f,h.pix),[](vec3 q){return .0011f*fbm(q*23.f,2)+.00010f*noise(q*210.f);});};add(t.n,c);}
  {Medium m;m.ior=1.36f;m.sigA=absorb(oklch(.58f,.205f,20),.045f);m.sigS=7.f;m.g=.75f;w.d["jelly"]=s.medium(m);Material c;c.kind=MK::DIELECTRIC;c.medium=w.d["jelly"];c.eval=[](const Hit&h,Surf&s){s.rough=.04f;s.frost=.03f;if(s.sh)return;s.base=oklch(.62f,.19f,18)*.6f;s.trans=s.base;s.n=bump(h.ns,h.po,std::max(.002f,h.pix),[](vec3 q){return .0022f*fbm(q*9.f,2);});};add("jelly",c);}
  {Medium m;m.ior=1.0f;w.d["air"]=s.medium(m);Material c;c.kind=MK::DIELECTRIC;c.medium=w.d["air"];c.eval=[](const Hit&,Surf&s){s.rough=0;};add("bubble",c);}
  // ---- chocolate: tempered couverture — dark warm body, waxy base lobe + glassy cocoa-butter coat with a gentle orange-peel ----
  auto choc=[&](const char*n,vec3 c0,vec3 c1,float coat,float cr,float wav){Material m;m.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float v=fbm(p*3.1f,3);s.base=mix(c0,c1,sat(.5f+.7f*v));s.rough=.34f+.05f*v;s.spec=1.f;s.ior=1.5f;s.coat=coat;s.coatRough=cr+.05f*smooth(.1f,.6f,fbm(p*7.f+vec3(4),3));s.coatIor=1.5f;s.trans=s.base*.05f;
      s.n=bump(h.ns,p,std::max(.0016f,h.pix),[&](vec3 q){float r=wav*(.0016f*fbm(q*6.5f,2)+.00016f*noise(q*48.f));if(h.pix<.0012f)r+=wav*.000022f*fbm(q*420.f,2);return r;});};add(n,m);};
  choc("chocDark",oklch(.275f,.052f,40),oklch(.335f,.064f,46),1.f,.085f,1.f);choc("chocMilk",oklch(.445f,.078f,50),oklch(.505f,.086f,55),1.f,.11f,1.f);choc("chocWhite",oklch(.885f,.046f,86),oklch(.925f,.040f,90),.9f,.14f,.8f);choc("chocRuby",oklch(.660f,.115f,8),oklch(.715f,.108f,14),1.f,.10f,.8f);choc("ganache",oklch(.255f,.050f,38),oklch(.300f,.058f,42),1.f,.045f,.35f);
  // ---- cream, icing, cake ----
  {Material m;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.945f,.026f,82);s.rough=.42f;s.spec=.8f;s.coat=.35f;s.coatRough=.25f;s.trans=oklch(.94f,.035f,60)*.22f;s.n=bump(h.ns,h.po,std::max(.0012f,h.pix),[](vec3 q){return .0011f*fbm(q*34.f,3);});};add("cream",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.86f,.075f,6);s.rough=.32f;s.spec=1;s.coat=.8f;s.coatRough=.12f;s.trans=oklch(.86f,.09f,8)*.20f;s.n=bump(h.ns,h.po,std::max(.0015f,h.pix),[](vec3 q){return .0009f*fbm(q*16.f,2);});};add("icingPink",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;Vor v=worley(p*95.f);float hole=1-smooth(.12f,.42f,v.f1);float b=fbm(p*14.f,3);s.base=mix(oklch(.83f,.090f,78),oklch(.70f,.105f,66),sat(.45f+.6f*b+.35f*hole));s.rough=.8f;s.spec=.35f;s.trans=s.base*.10f;s.n=bump(h.ns,p,std::max(.0012f,h.pix),[](vec3 q){Vor v=worley(q*95.f);return -.0035f*(1-smooth(.1f,.42f,v.f1))+.0018f*fbm(q*60.f,2);});};add("sponge",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float b=fbm(p*11.f,4);s.base=mix(oklch(.70f,.110f,66),oklch(.58f,.115f,56),sat(.5f+.8f*b));s.rough=.7f;s.spec=.5f;s.n=bump(h.ns,p,std::max(.001f,h.pix),[](vec3 q){return .0016f*fbm(q*70.f,3)-.0012f*(1-smooth(.05f,.3f,worley(q*60.f).f1));});};add("biscuit",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;s.base=oklch(.955f,.014f,330);s.rough=.5f;s.spec=.8f;s.trans=oklch(.95f,.02f,330)*.25f;if(h.pix<.003f){vec3 q=p*760.f;vec3 id=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));if(id.x<.10f){s.n=normalize(h.ns+(id*2-1)*.9f);s.rough=.10f;s.spec=2.5f;}}};add("sugar",m);}
  // ---- twisted stick candy: uv.x along, uv.y round; satin pulled stripes under a clear glaze ----
  auto stripe=[&](const char*n,vec3 a,vec3 b,vec3 c,float turns,int k){Material m;m.eval=[=](const Hit&h,Surf&s){float u=fract(h.uv.y*k+h.uv.x*turns);float aa=std::max(.02f,h.pix*30);float s1=smooth(.0f,aa,u)*(1-smooth(.46f,.46f+aa,u)),s2=smooth(.70f,.70f+aa,u)*(1-smooth(.80f,.80f+aa,u));s.base=mix(mix(b,a,s1),c,s2);s.rough=.30f;s.aniso=.6f;s.spec=1;s.coat=1;s.coatRough=.05f;s.trans=s.base*.18f;};add(n,m);};
  stripe("stickRed",oklch(.60f,.205f,20),oklch(.945f,.020f,60),oklch(.74f,.15f,8),1,3);stripe("stickMint",oklch(.80f,.105f,172),oklch(.95f,.018f,120),oklch(.88f,.06f,180),1,3);stripe("stickPeach",oklch(.80f,.115f,40),oklch(.95f,.022f,70),oklch(.88f,.09f,85),1,3);
  // ---- metals & jewels ----
  {Material m;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.115f,82);s.metal=1;s.rough=.22f+.08f*fbm(h.po*90.f,2);s.n=bump(h.ns,h.po,std::max(.0006f,h.pix),[](vec3 q){return .00012f*fbm(q*240.f,3);});};add("gold",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){float f=1-std::fabs(dot(h.ns,h.wo));s.base=mix(oklch(.93f,.028f,20),mix(oklch(.90f,.05f,330),oklch(.92f,.05f,170),sat(.5f+.5f*std::sin(f*9))),.35f*f+.1f);s.rough=.22f;s.coat=1;s.coatRough=.06f;s.trans=oklch(.9f,.03f,20)*.15f;};add("pearl",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){vec3 c;float r=h.ia.x*6;int i=(int)r;static const vec3 pal[6]={oklch(.78f,.13f,5),oklch(.86f,.12f,92),oklch(.84f,.09f,170),oklch(.78f,.09f,250),oklch(.76f,.11f,310),oklch(.94f,.02f,70)};c=pal[std::min(5,i)];s.base=c;s.rough=.3f;s.coat=.8f;s.coatRough=.12f;s.trans=c*.1f;};add("sprinkle",m);}
  {Material m;m.eval=[](const Hit&h,Surf&s){s.base=oklch(.95f,.04f,80);s.emit=lightcol(.095f,72,24.f);s.nee=true;};add("flame",m);}
}
