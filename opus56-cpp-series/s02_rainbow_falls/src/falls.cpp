// falls.cpp — the rainbow waterfall: ballistic parcels of water shed from the lip are splatted as comet-shaped strands into a density grid
// (aerated water), a refracting glassy sheet covers the lip, and loose drops are real refracting spheres.  Hue = position along the lip.
#include "world.h"
#include <atomic>
constexpr float G0=9.81f;
struct Lane{float x0,x1,yTop,zLip;float hue0,hue1;float vz;float q;}; // stream across the lip
static const std::vector<Lane>& lanes(){static const std::vector<Lane> L={{FALL_X-FALL_W*.5f,FALL_X+FALL_W*.5f,FALL_TOP+.05f,FALL_Z-.62f,0.f,1.f,.95f,1.f}};return L;}
static float hueAt(float x){return sat((x-(FALL_X-FALL_W*.5f))/FALL_W);}
static float flow(float x){float u=hueAt(x);float e=smooth(0.f,.05f,u)*smooth(1.f,.95f,u);float a=.52f+.55f*noise({x*2.1f,3.3f,0})+.42f*noise({x*5.6f,1.3f,0})+.22f*noise({x*13.f,7.7f,0});return e*std::max(.05f,a);} // water carried per metre of lip
static float lipZ(float x){return FALL_Z-.62f+.16f*noise({x*1.3f,6,0})+.05f*noise({x*4.f,2,0});}
static float lipV(float x){return 1.0f+.28f*noise({x*1.9f,8,0});}
struct Splat{std::vector<std::atomic<float>> m,hm;VolGrid&v;Splat(VolGrid&g):m(g.d.size()),hm(g.d.size()),v(g){}
  void put(vec3 p,float w,float hue){vec3 q=(p-v.lo)/v.h;if(q.x<0||q.y<0||q.z<0||q.x>=v.nx-1||q.y>=v.ny-1||q.z>=v.nz-1)return;int i=q.x,j=q.y,k=q.z;float a=q.x-i,b=q.y-j,c=q.z-k;for(int t=0;t<8;t++){float f=(t&1?a:1-a)*(t&2?b:1-b)*(t&4?c:1-c)*w;size_t id=v.id(i+(t&1),j+((t>>1)&1),k+(t>>2));m[id].fetch_add(f,std::memory_order_relaxed);hm[id].fetch_add(f*hue,std::memory_order_relaxed);}}};
void buildFalls(World&w){Scene&S=w.s;float H=gDetail<.8f?.026f:.0155f;auto v=std::make_shared<VolGrid>();
  std::vector<float> cdf;const int NQ=2000;{float s=0;for(int i=0;i<NQ;i++){s+=flow(FALL_X+FALL_W*((i+.5f)/NQ-.5f));cdf.push_back(s);}for(auto&c:cdf)c/=s;}
  auto pick=[&](Rng&r){float u=r.f();int i=std::lower_bound(cdf.begin(),cdf.end(),u)-cdf.begin();return FALL_X+FALL_W*((std::min(i,NQ-1)+r.f())/NQ-.5f);};
  const float TF=std::sqrt(2*(FALL_TOP+.05f)/G0);
  if(!loadVol("falls3",*v)){v->alloc("falls3",{FALL_X-3.1f,-.08f,FALL_Z-1.3f},{FALL_X+3.1f,FALL_TOP+.35f,FALL_Z+1.75f},H);v->smax=78;v->g=.72f;Splat sp(*v);
    int NP=gDetail<.8f?60000:150000;const int B=256;pfor(B,[&](size_t b){Rng r(b*733+11);for(int n=0;n<NP/B;n++){float x0=pick(r),t0=std::pow(r.f(),.92f)*TF;float vz=lipV(x0)*(1+.10f*r.n()),vx=.05f*r.n();float hue=hueAt(x0)+.012f*r.n();
        // each parcel is a comet: a dense ragged head with strands that trail upwards
        int K=10+r.i(14);float sx=.006f+.030f*t0*t0+.012f*t0,sz=.010f+.055f*t0;float big=r.f()<.18f?2.2f:1.f;for(int k=0;k<K;k++){float ox=r.n()*sx*big,oz=r.n()*sz*big,dt=r.f(0,.05f)*(.3f+t0)*big,len=r.f(.030f,.085f)*(.25f+t0)*big;float ph=r.f(0,40);int M=2+(int)(len*G0*(t0+.1f)/(H*.55f));float mass=1.f/(K*M)*big;
          for(int q=0;q<M;q++){float s=q/float(M);float t=t0-dt-len*s;if(t<-.02f)break;float y=FALL_TOP+.05f-.5f*G0*t*std::fabs(t);float wob=.018f*t*noise({ph,t*9.f,x0*7});vec3 p(x0+ox*(1+.6f*s)+vx*t+wob,y,lipZ(x0)+vz*t+oz+.02f*noise({ph+9,t*8.f,x0*5}));{float air=1+4.2f*std::pow(std::max(0.f,t)/TF,1.3f);sp.put(p,mass*(1-s*.75f)*air,hue);}}}}});
    // spray veil: fine droplets torn off the curtain, drifting outwards and hanging in the lower half
    pfor(B,[&](size_t b){Rng r(b*331+7);for(int n=0;n<(gDetail<.8f?900:3600);n++){float x0=pick(r),t=std::sqrt(r.f())*TF;float y=FALL_TOP-.5f*G0*t*t;float s=.05f+.20f*t*t;vec3 p(x0+r.n()*s,y+r.n()*.12f,lipZ(x0)+lipV(x0)*t+std::fabs(r.n())*s*.9f);sp.put(p,.018f*(1+2.2f*t/TF),hueAt(x0));}});
    v->hue.resize(v->d.size());v->amt.resize(v->d.size());float norm=(gDetail<.8f?60000.f:150000.f)*(H*H*H);
    pfor(v->d.size(),[&](size_t i){float m=sp.m[i];if(m<=0)return;float hue=sp.hm[i]/m;float y=v->lo.y+((i/v->nx)%v->ny)*H;float dn=m/norm*.30f;dn=1-std::exp(-dn*1.15f);v->d[i]=(uint8_t)clampf(dn*255+.5f,0,255);v->hue[i]=(uint8_t)clampf(sat(hue)*255+.5f,0,255);v->amt[i]=(uint8_t)(255*mix(.42f,.92f,smooth(.05f,2.4f,y))*mix(1.f,.38f,smooth(.10f,.42f,dn)));},4096);
    saveVol("falls3",*v);}
  S.vols.push_back(v);
  // glassy sheet: water sliding over the lip, thin folds that tear open as it accelerates
  {int NU=gDetail<.8f?620:1500,NV=gDetail<.8f?130:300;auto mid=[&](float u,float vv,float&th)->vec3{float x=FALL_X+FALL_W*(u-.5f)*.995f;float s=vv*1.62f-.30f;float t=s>0?std::sqrt(2*s/G0)*1.0f:0;float vz=lipV(x);float y=FALL_TOP+.05f,z=lipZ(x);if(s<0){z+=s*1.6f;y+=.035f*smooth(0,-.30f,s);}else{y-=s;z+=vz*t;}
        float fold=.020f*noise({x*15.f,s*.9f,1})+.032f*noise({x*5.5f,s*.6f,4})+.007f*noise({x*42.f,s*1.6f,8});z+=fold*smooth(-.1f,.5f,s)*1.6f;y+=fold*.6f*smooth(.1f,-.05f,s);
        float f=flow(x);th=(.030f*(.35f+f)/(1+2.6f*std::max(0.f,s)))*smooth(0.f,.02f,u)*smooth(1.f,.98f,u);float tear=.55f*noise({x*9.f,s*1.5f,2})+.35f*noise({x*24.f,s*3.f,5})+.25f*noise({x*60.f,s*7.f,3})-.75f+1.02f*smooth(.05f,1.25f,s)+(.45f-f)*.5f*smooth(.0f,.4f,s);th*=smooth(.10f,-.12f,tear);return {x,y,z};};
     Mesh m;size_t U=NU+1;m.P.resize(U*(NV+1)*2);std::vector<float> T(U*(NV+1));pfor(NV+1,[&](size_t j){for(size_t i=0;i<U;i++){float th;vec3 p=mid(i/float(NU),j/float(NV),th);float e=.002f;float a,b;vec3 du=mid(i/float(NU)+e,j/float(NV),a)-p,dv=mid(i/float(NU),j/float(NV)+e,b)-p;vec3 n=normalize(cross(dv,du));if(n.z+n.y<0)n=-n;T[j*U+i]=th;m.P[j*U+i]=p+n*(th*.5f);m.P[U*(NV+1)+j*U+i]=p-n*(th*.5f);}});
     uint32_t o=U*(NV+1);for(int j=0;j<NV;j++)for(int i=0;i<NU;i++){uint32_t a=j*U+i,b=a+1,c=a+U+1,d=a+U;if(std::max(std::max(T[a],T[b]),std::max(T[c],T[d]))<1e-5f)continue;m.quad(a,d,c,b);m.quad(o+a,o+b,o+c,o+d);}
     m.normals();S.add(m,w.mSheet);}
  // loose drops: around the curtain and bouncing off the plunge line
  Spheres dr;Rng r(5);int ND=gDetail<.8f?60000:260000;for(int k=0;k<ND;k++){float x0=pick(r),t=std::pow(r.f(),.7f)*TF;float s=.02f+.17f*t;vec3 p(x0+r.n()*s,FALL_TOP-.5f*G0*t*t,lipZ(x0)+lipV(x0)*t+std::fabs(r.n())*s*1.1f+.03f);if(p.y<.02f)continue;dr.P.push_back(vec4(p,.0012f+.0040f*std::pow(r.f(),3.f)));}
  for(int k=0;k<ND/3;k++){float x0=pick(r);vec3 p(x0,.02f,lipZ(x0)+lipV(x0)*TF+r.n()*.12f),vel(r.n()*.75f,std::fabs(r.n())*2.0f+.5f,r.f(-.3f,1.9f));float t=r.f(0,2*vel.y/G0);p+=vel*t;p.y-=.5f*G0*t*t;if(p.y<.02f)continue;dr.P.push_back(vec4(p,.0010f+.0038f*std::pow(r.f(),3.f)));}
  S.add(dr,w.mDrop);
}
