// water.cpp — the puddle: mirror-calm surface, ripple rings that spread from the princess' toes with a rainbow film, drops, floating petals
#include "world.h"
static const float PB[][3]={{-1.00f,2.05f,1.10f},{-.25f,1.45f,.80f},{.36f,.80f,.74f},{-.15f,3.2f,1.45f},{.5f,4.7f,1.7f},{-1.55f,3.7f,1.15f},{.85f,1.95f,.62f},{1.35f,3.5f,.95f}};
float puddleField(float x,float z){float d=1e9f;for(auto&b:PB)d=smin(d,length(vec2(x-b[0],z-b[1]))-b[2],.35f);return -d+.085f*noise({x*1.7f,3,z*1.7f})+.045f*noise({x*4.3f,8,z*4.3f});}
float curbSD(float x,float z){const float cx=-.20f,cz=.26f,R=1.05f;float qx=cx-x+R,qz=z-cz+R;return length(vec2(std::max(qx,0.f),std::max(qz,0.f)))+std::min(std::max(qx,qz),0.f)-R;}
float bedHeight(float x,float z){float c=curbSD(x,z),p=puddleField(x,z);float h=-.004f-.050f*smooth(0,.55f,p)+.034f*smooth(0,.75f,-p)+.010f*noise({x*.6f,1,z*.6f})*smooth(.1f,.8f,-p);return mix(h,std::min(h,-.012f),smooth(.35f,.05f,c)*smooth(-.35f,.1f,p)); /* gutter */}
float terrain(float x,float z){float c=curbSD(x,z);return c<0?CURB_Y+.012f*std::min(3.f,-c):bedHeight(x,z);}
float floorHeight(float x,float z){return std::max(terrain(x,z),0.f);}
Wave stepWave(float x,float z){Wave w;vec2 d(x-STEP.x,z-STEP.z);float r=length(d);r*=1+.006f*noise({x*2.2f,0,z*2.2f});w.r=r;const float l0=.034f,l1=.030f;w.ph=2*PI/l1*std::log((l0+l1*r)/l0);w.env=(.80f*std::exp(-r/.32f)+.20f*std::exp(-r/1.1f))*smooth(.015f,.06f,r)*(1-smooth(2.1f,2.7f,r));w.h=.00170f*w.env*std::cos(w.ph-1.1f);return w;}
static const float RD[][4]={{-.42f,2.95f,.17f,.00030f},{.95f,2.62f,.13f,.00028f},{-1.75f,2.75f,.11f,.00028f},{.35f,3.72f,.10f,.00022f}}; // last drops falling from the eaves
float waterH(float x,float z){float h=stepWave(x,z).h;for(auto&q:RD){float r=length(vec2(x-q[0],z-q[1]));h+=q[3]*std::cos((r-q[2])*2*PI/.030f)*std::exp(-sqr((r-q[2])/.045f));}
  h+=.00010f*noise({x*5.f,1,z*4.f})+.000018f*noise({x*17.f,3,z*15.f});return h;}
void buildWater(World&w){Scene&S=w.s;auto ev=[](const char*n,float d){const char*v=getenv(n);return v?(float)atof(v):d;};const float CR=ev("FILMC",.30f),FA=ev("FILMA",.76f),FE=ev("FILME",.24f);
  Material m;m.name="puddle";m.kind=MK::DIELECTRIC;m.medium=w.dWater;m.caustic=true;m.aovThrough=true;m.eval=[FA,FE,CR](const Hit&h,Surf&s){s.rough=0;float x=h.p.x,z=h.p.z;Wave v=stepWave(x,z);
      if(!s.sh){float e=std::max(.0012f,h.pix*.5f);float h0=waterH(x,z);s.n=normalize(vec3(-(waterH(x+e,z)-h0)/e,1,-(waterH(x,z+e)-h0)/e));}
      s.mirror=.20f;
      // rainbow film: every ring carries one full spectrum, red outside to violet inside, brightest on the crests
      float r=v.r*(1+.035f*noise({x*2.1f,2,z*2.1f})),band=smooth(.02f,.07f,r)*(1-smooth(1.75f,2.55f,r));if(band>0){float N=1.25f*std::log2(1+r/.20f),cy=N-std::floor(N);float hue=mix(318.f,18.f,cy);float gap=smooth(0,.13f,cy)*smooth(1.f,.86f,cy);float crest=.5f+.5f*std::cos(v.ph-1.1f);float graze=1-smooth(.10f,.30f,std::fabs(h.wo.y));float k2=smooth(.11f,.24f,std::fabs(h.wo.y));/* seen from above the colour lives on the crests and the troughs stay clear water */float cr=mix(mix(CR,.09f,k2),.72f,graze);float cl=std::pow(crest,mix(1.6f,2.8f,k2));float a=band*mix(.35f,1.f,gap)*(cr+(1-cr)*cl)*mix(1.f,.62f,smooth(.4f,2.2f,r));vec3 c=oklch(.86f,.120f,hue);c=vmin(c*(1/std::max(.2f,maxc(c))),vec3(1));float steep=std::fabs(h.wo.y);s.film=c*mix(1.f,.80f,steep);float k=smooth(.10f,.34f,steep);s.filmA=FA*a*mix(1.f,.46f,k)*mix(1.f,.60f+.40f*smooth(.10f,.45f,r),k);if(!s.sh)s.emit=mix(c,oklch(.92f,.05f,hue),mix(.35f,.45f,k2))*(FE*a*mix(.7f,2.0f,k)*mix(1.f,1.65f,k2));}};
  w.mWater=S.mat(m);
  int D=gDetail<.8f?300:900;Mesh g=gridMesh(D,D,[&](float u,float v){float x=mix(-3.4f,3.2f,u),z=mix(6.3f,-.4f,v);return vec3(x,waterH(x,z),z);});std::vector<std::array<uint32_t,3>> F;for(auto&f:g.F){vec3 c=(g.P[f[0]]+g.P[f[1]]+g.P[f[2]])/3.f;if(terrain(c.x,c.z)<.022f&&curbSD(c.x,c.z)>-.03f)F.push_back(f);}g.F=F;g.N.assign(g.P.size(),vec3(0,1,0));S.add(g,w.mWater);
  // crown of droplets lifted by the toes
  {Mesh sp=solidLathe({{1e-5f,-1},{.38f,-.925f},{.707f,-.707f},{.925f,-.38f},{1,0},{.925f,.38f},{.707f,.707f},{.38f,.925f},{1e-5f,1}},18);int od=S.object({Scene::G(sp,w.mBead)});Rng r(11);for(int k=0;k<46;k++){float a=r.f(0,2*PI),v=r.f(.35f,1.f);float R=.035f+.115f*v*r.f(.5f,1.f),y=.012f+.085f*v*std::sin(PI*sat(R/.17f))*r.f(.35f,1.f);float s=.0011f+.0032f*std::pow(r.f(),2.5f);vec3 st=normalize(vec3(std::cos(a)*.4f,1,std::sin(a)*.4f));S.inst(od,xfAlign({STEP.x+R*std::cos(a),y,STEP.z+R*std::sin(a)},st,1,0)*xfS(vec3(s*.92f,s*r.f(1.f,1.45f),s*.92f)));}}
}
