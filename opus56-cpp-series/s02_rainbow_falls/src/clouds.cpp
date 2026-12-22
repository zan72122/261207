// clouds.cpp — the cloud pool: cumulus puffs grown as three generations of spheres, rasterised to a signed distance grid, eroded by
// inverted cellular noise and turned into a scattering medium that floats on the water.  Same builder, larger scale, for the far cumulus.
#include "world.h"
#include <mutex>
struct Puff{vec3 c;float r;float hue,amt;};
static void grow(std::vector<Puff>&o,Puff p,Rng&r,int gen,float flat){o.push_back(p);if(gen==0)return;int n=gen==2?15+r.i(6):7+r.i(4);for(int k=0;k<n;k++){float y=r.f(-.12f,1.f),a=r.f(0,2*PI),q=std::sqrt(std::max(0.f,1-y*y));vec3 d(q*std::cos(a),y,q*std::sin(a));Puff c=p;c.r=p.r*r.f(.34f,.58f);c.c=p.c+d*vec3(1,flat,1)*(p.r*r.f(.72f,.95f));c.hue=sat(p.hue+.03f*r.n());grow(o,c,r,gen-1,flat);}}
static void raster(VolGrid&v,const std::vector<Puff>&ps,float soft,float nscale,float namp,const std::function<float(vec3)>&extra,const std::function<float(vec3)>&mask){
  std::vector<float> sd(v.d.size(),1e3f);std::vector<uint8_t> hu(v.d.size(),0),am(v.d.size(),0);float band=soft*3+namp*2;
  pfor(v.nz,[&](size_t k){float z=v.lo.z+k*v.h;for(auto&p:ps){float R=p.r+band;float dz=z-p.c.z;if(std::fabs(dz)>R)continue;int j0=std::max(0,(int)((p.c.y-R-v.lo.y)/v.h)),j1=std::min(v.ny-1,(int)((p.c.y+R-v.lo.y)/v.h)+1);for(int j=j0;j<=j1;j++){float dy=v.lo.y+j*v.h-p.c.y;float q=R*R-dz*dz-dy*dy;if(q<0)continue;q=std::sqrt(q);int i0=std::max(0,(int)((p.c.x-q-v.lo.x)/v.h)),i1=std::min(v.nx-1,(int)((p.c.x+q-v.lo.x)/v.h)+1);for(int i=i0;i<=i1;i++){float dx=v.lo.x+i*v.h-p.c.x;float d=std::sqrt(dx*dx+dy*dy+dz*dz)-p.r;size_t w=v.id(i,j,k);if(d<sd[w]){sd[w]=d;hu[w]=(uint8_t)(255*p.hue);am[w]=(uint8_t)(255*p.amt);}}}}});
  v.hue=hu;v.amt=am;
  pfor(v.nz,[&](size_t k){for(int j=0;j<v.ny;j++)for(int i=0;i<v.nx;i++){size_t w=v.id(i,j,k);vec3 p=v.at(i,j,k);float ex=extra?extra(p):0;float s=sd[w];float dn=0;if(s<band){vec3 q=p*nscale+vec3(.35f*noise(p*nscale*.7f),.35f*noise(p*nscale*.7f+vec3(9)),0);float bil=0,a=.55f,fr=1;for(int o=0;o<4;o++){Vor c=worley(q*fr,.95f);bil+=a*(c.f1*1.35f);fr*=2.13f;a*=.5f;}
        s+=namp*(bil-.66f)*1.7f+namp*.45f*fbm(q*1.7f+vec3(3,8,1),3)*smooth(-3*soft,2*soft,s);dn=smooth(soft,-soft*1.4f,s)*(.70f+.30f*smooth(0.f,-4*soft,s));}
      dn=std::max(dn*(mask?mask(p):1),ex);v.d[w]=(uint8_t)clampf(dn*255+.5f,0,255);}});}
// how much cloud lies on the water at (x,z): none in the lagoon around the princess, banks at the rims
static float bank(float x,float z){float e=length(vec2((x-.06f)/2.05f,(z-.25f)/1.62f));float b=smooth(.92f,1.35f,e+.22f*noise({x*.9f,3,z*.9f}));return b;}
void buildClouds(World&w){Scene&S=w.s;
  {auto v=std::make_shared<VolGrid>();if(!loadVol("near9",*v)){v->alloc("near9",{-7.6f,-.05f,-10.2f},{7.6f,2.9f,3.45f},gDetail<.8f?.044f:.0215f);v->smax=46;v->g=.80f;Rng r(12);std::vector<Puff> ps;
      auto put=[&](float x,float z,float rad,float y,float hue,float amt){Puff p{{x,y,z},rad,hue,amt};grow(ps,p,r,2,.85f);};
      int n=0;for(int k=0;k<9000&&n<150;k++){float x=r.f(-7.2f,7.2f),z=r.f(-9.6f,3.1f);float b=bank(x,z);float dF=length(vec2((x-FALL_X)*.7f,z-(FALL_Z+.6f)));if(b<.35f||r.f()>b*(.35f+.65f*smooth(-9.f,2.f,-z)))continue;if(z>1.2f&&std::fabs(x)<1.6f)continue;
        float rad=mix(.10f,.36f,smooth(.4f,1.f,b))*r.f(.6f,1.25f)*(1+.35f*smooth(1.f,-6.f,z));bool ok=true;for(auto&q:ps)if(q.r>.09f&&length(vec2(q.c.x-x,q.c.z-z))<.55f*(q.r+rad)&&q.amt>=0&&q.r>rad*.8f){ok=false;break;}if(!ok)continue;n++;
        put(x,z,rad,rad*r.f(.05f,.30f),sat((x-(FALL_X-2.6f))/6.5f+.06f*r.n()),.42f+.50f*std::exp(-dF/2.6f));}
      // cloudlets that broke away and drift across the lagoon, low and flat, never over the gown or the leaping fish
      {int m=0;for(int k=0;k<4000&&m<9;k++){float x=r.f(-2.3f,2.1f),z=r.f(-3.2f,-.55f);if(length(vec2(x-.46f,z-.05f))<1.22f||length(vec2(x-LEAP.x,z-LEAP.z))<.46f||(z>.9f&&std::fabs(x)<.75f))continue;float rad=r.f(.075f,.150f)*(1+.35f*smooth(.5f,-2.f,z));bool ok=true;for(auto&q:ps)if(length(vec2(q.c.x-x,q.c.z-z))<1.25f*(q.r+rad)){ok=false;break;}if(!ok)continue;m++;float az=r.f(-.5f,.5f);int nb=3+r.i(3);for(int b=0;b<nb;b++){float o=(b-(nb-1)*.5f)*rad*1.05f+r.f(-.25f,.25f)*rad;put(x+o*std::cos(az),z+o*std::sin(az),rad*r.f(.6f,1.05f)*(1-.26f*std::fabs(b-(nb-1)*.5f)),rad*r.f(.05f,.35f),sat((x+2.3f)/4.4f),.55f);}}}
      // billows boiling up where the water lands
      for(int k=0;k<46;k++){float u=r.f(),x=FALL_X+FALL_W*1.12f*(u-.5f),z=FALL_Z+r.f(.15f,1.45f);float rad=r.f(.16f,.40f)*(1-.25f*std::fabs(u*2-1));put(x,z,rad,rad*r.f(.1f,.9f)+.1f*r.f(),u,1.f);}
      auto fog=[&](vec3 p){float b=bank(p.x,p.z);if(b<=0&&p.y>.3f)return 0.f;float t=std::max(0.f,p.y)/(.10f+.22f*b);float n1=fbm(vec3(p.x*1.7f,p.y*3.5f,p.z*1.7f)+vec3(5),3);float sk=std::exp(-sqr(std::max(0.f,p.y)/.055f))*smooth(.02f,.75f,b)*(.030f+.075f*std::max(0.f,n1+.25f));return sat((.012f+.030f*n1)*(.10f+b)*std::exp(-t*t)+sk);};
      raster(*v,ps,.017f,4.6f,.100f,fog,[](vec3 p){return smooth(-.03f,.02f,p.y);});saveVol("near9",*v);}
    v->pal=1;v->g=envF("NG",.52f);S.vols.push_back(v);} // less forward bias than real droplets: light turns round sooner, so small billows keep their own shading
  {auto v=std::make_shared<VolGrid>();if(!loadVol("far2",*v)){v->alloc("far2",{-75,2,-105},{75,46,-52},gDetail<.8f?.70f:.36f);v->smax=2.4f;v->g=.82f;Rng r(33);std::vector<Puff> ps;
      auto tower=[&](float x,float z,float y,float s){int n=5+r.i(4);for(int k=0;k<n;k++){float a=r.f(-1,1);Puff p{{x+a*s*1.7f,y+r.f(0,.55f)*s*(1-std::fabs(a)),z+r.f(-.5f,.5f)*s},s*r.f(.45f,.85f)*(1-.4f*std::fabs(a)),r.f(),.0f};grow(ps,p,r,2,.8f);}};
      tower(30,-80,15,8.5f);tower(52,-85,17,10);tower(8,-90,17,7);tower(-14,-88,20,6.5f);tower(-42,-84,22,8);tower(66,-78,12,8);tower(-62,-90,18,9);
      raster(*v,ps,.42f,.17f,2.5f,nullptr,[](vec3 p){return smooth(9.f,13.f,p.y+2.f*noise(p*.1f));});saveVol("far2",*v);}
    v->g=envF("FG",.55f);v->smax=envF("FS",4.5f);v->white=albedoFromReflect(oklch(.930f,.020f,30));S.vols.push_back(v);}
  // fine spray filling the basin: this is where the rainbow lives
  S.spray=[](vec3 p){if(p.y<0||p.y>7.5f)return 0.f;float d=length(vec2((p.x-FALL_X)*.55f,p.z-(FALL_Z+1.2f)));float f=std::exp(-d/2.2f)*std::exp(-p.y/2.4f)*1.3f;float gen=.50f*smooth(1.2f,-3.5f,p.z)*std::exp(-sqr(p.y/4.6f))*(1+.55f*fbm(p*.7f+vec3(2),2));return f+gen;};S.sprayK=envF("SPR",.050f);
}
