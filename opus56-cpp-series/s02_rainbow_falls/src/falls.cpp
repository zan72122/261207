// falls.cpp — the rainbow waterfall: ballistic parcels of water shed from the lip are splatted as comet-shaped strands into a density grid
// (aerated water), a refracting glassy sheet covers the lip, and loose drops are real refracting spheres.  Hue = position along the lip.
#include "world.h"
#include <atomic>
constexpr float G0=9.81f;
struct Lane{float x0,x1,yTop,zLip;float hue0,hue1;float vz;float q;}; // stream across the lip
static const std::vector<Lane>& lanes(){static const std::vector<Lane> L={{FALL_X-FALL_W*.5f,FALL_X+FALL_W*.5f,FALL_TOP+.05f,FALL_Z-.62f,0.f,1.f,.95f,1.f}};return L;}
static float hueAt(float x){return sat((x-(FALL_X-FALL_W*.5f))/FALL_W);}
static float flow(float x){float u=hueAt(x);float e=smooth(0.f,.05f,u)*smooth(1.f,.95f,u);float a=.52f+.55f*noise({x*2.1f,3.3f,0})+.42f*noise({x*5.6f,1.3f,0})+.22f*noise({x*13.f,7.7f,0})+.42f*noise({x*31.f,2.7f,0})+.30f*noise({x*67.f,4.1f,0});a=std::max(a,mix(.34f,.03f,smooth(.18f,.46f,u)));return e*a*(.55f+.9f*a*a);} // water carried per metre of lip
static float lipZ(float x){return FALL_Z-.62f+.16f*noise({x*1.3f,6,0})+.05f*noise({x*4.f,2,0});}
static float lipV(float x){return 1.0f+.28f*noise({x*1.9f,8,0});}
struct Splat{std::vector<std::atomic<float>> m,hm;VolGrid&v;Splat(VolGrid&g):m(g.d.size()),hm(g.d.size()),v(g){}
  void put(vec3 p,float w,float hue){vec3 q=(p-v.lo)/v.h;if(q.x<0||q.y<0||q.z<0||q.x>=v.nx-1||q.y>=v.ny-1||q.z>=v.nz-1)return;int i=q.x,j=q.y,k=q.z;float a=q.x-i,b=q.y-j,c=q.z-k;for(int t=0;t<8;t++){float f=(t&1?a:1-a)*(t&2?b:1-b)*(t&4?c:1-c)*w;size_t id=v.id(i+(t&1),j+((t>>1)&1),k+(t>>2));m[id].fetch_add(f,std::memory_order_relaxed);hm[id].fetch_add(f*hue,std::memory_order_relaxed);}}};
void buildFalls(World&w){Scene&S=w.s;float H=gDetail<.8f?.026f:.0125f;auto v=std::make_shared<VolGrid>();
  std::vector<float> cdf;const int NQ=6000;{float s=0;for(int i=0;i<NQ;i++){s+=flow(FALL_X+FALL_W*((i+.5f)/NQ-.5f));cdf.push_back(s);}for(auto&c:cdf)c/=s;}
  auto pick=[&](Rng&r){float u=r.f();int i=std::lower_bound(cdf.begin(),cdf.end(),u)-cdf.begin();return FALL_X+FALL_W*((std::min(i,NQ-1)+r.f())/NQ-.5f);};
  const float TF=std::sqrt(2*(FALL_TOP+.05f)/G0);
  if(!loadVol("falls14",*v)){v->alloc("falls4",{FALL_X-3.1f,-.08f,FALL_Z-1.3f},{FALL_X+3.1f,FALL_TOP+.35f,FALL_Z+1.75f},H);v->smax=78;v->g=.72f;Splat sp(*v);
    int NP=gDetail<.8f?60000:150000;const int B=256;pfor(B,[&](size_t b){Rng r(b*733+11);for(int n=0;n<NP/B;n++){float x0=pick(r),t0=std::pow(r.f(),.92f)*TF;float vz=lipV(x0)*(1+.10f*r.n()),vx=.05f*r.n();float hue=hueAt(x0)+.012f*r.n();
        // each parcel is a comet: a dense ragged head with strands that trail upwards
        float heavy=.62f;int K=10+r.i(14);float sx=.006f+.030f*t0*t0+.012f*t0,sz=.010f+.055f*t0;float big=r.f()<.18f?2.2f:1.f;for(int k=0;k<K;k++){float ox=r.n()*sx*big,oz=r.n()*sz*big,dt=r.f(0,.05f)*(.3f+t0)*big,len=r.f(.030f,.085f)*(.25f+t0)*big;float ph=r.f(0,40);int M=2+(int)(len*G0*(t0+.1f)/(H*.55f));float mass=1.f/(K*M)*big*heavy;
          for(int q=0;q<M;q++){float s=q/float(M);float t=t0-dt-len*s;if(t<-.02f)break;float y=FALL_TOP+.05f-.5f*G0*t*std::fabs(t);float wob=.018f*t*noise({ph,t*9.f,x0*7});vec3 p(x0+ox*(1+.6f*s)+vx*t+wob,y,lipZ(x0)+vz*t+oz+.02f*noise({ph+9,t*8.f,x0*5}));{float air=1+4.2f*std::pow(std::max(0.f,t)/TF,1.3f);sp.put(p,mass*(1-s*.75f)*air,hue);}}}}});
    // comets: water breaks into dense white clumps with a round leading edge and a ragged tail; they stretch and widen as they fall
    {float norm=(gDetail<.8f?60000.f:150000.f)*(H*H*H);int NC=(int)envF("NCOM",1900);pfor(NC,[&](size_t c){Rng r(c*977+3);float x0=pick(r),t0=.16f+(TF*1.03f-.16f)*std::pow(r.f(),.80f);float sz=std::exp(.55f*r.n()-.10f);float w=(.016f+.050f*t0*t0)*sz,dtL=(.034f+.074f*t0)*std::sqrt(sz)*r.f(.7f,1.5f);float vz=lipV(x0)*(1+.16f*r.n()),vx=.09f*r.n();float hue=hueAt(x0),z0=lipZ(x0)+.02f*r.n()-.03f*t0;float L=G0*t0*dtL;float vol=1.9f*w*w*L;float M=vol*norm/(H*H*H)*envF("CMASS",1.25f)*r.f(.6f,1.35f);int n=std::clamp((int)(vol/(H*H*H)*5),300,gDetail<.8f?9000:30000);float sd=r.f(0,90);
      const int NSt=18;float sx[NSt],sz2[NSt],sl[NSt],sw[NSt];for(int k=0;k<NSt;k++){vec2 d=uniDisk({r.f(),r.f()});sx[k]=d.x;sz2[k]=d.y;sl[k]=r.f(.25f,1.f)*(1.1f-.5f*length(d));sw[k]=r.f(.06f,.30f);}
      for(int i=0;i<n;i++){int k=r.i(NSt);float q=r.f(),s=std::pow(q,1.35f)*sl[k];float t=t0-dtL*s-.18f*dtL*(sx[k]*sx[k]+sz2[k]*sz2[k])*r.f(.6f,1.f);if(t<.05f)continue;float y=FALL_TOP+.05f-.5f*G0*t*t;float head=std::min(1.f,std::sqrt(s/.05f+.05f)),tail=std::pow(std::max(0.f,1-q),.55f);float r1=w*sw[k]*(.35f+.65f*tail)*head;vec2 j=uniDisk({r.f(),r.f()});
        vec3 p(x0+vx*t0+sx[k]*w*(1.05f-.35f*q)+j.x*r1,y,z0+vz*t+sz2[k]*w*1.2f+j.y*r1);float fq=.55f/w;vec3 nq=p*vec3(fq,fq*.35f,fq)+vec3(sd,0,0);float tb=w*(.15f+.40f*q);p.x+=tb*noise(nq);p.y+=tb*1.2f*noise(nq+vec3(7,3,1));p.z+=tb*noise(nq+vec3(1,9,5));sp.put(p,M/n,hue);}});}
    // spray veil: fine droplets torn off the curtain, drifting outwards and hanging in the lower half
    pfor(B,[&](size_t b){Rng r(b*331+7);for(int n=0;n<(gDetail<.8f?900:3600);n++){float x0=pick(r),t=std::sqrt(r.f())*TF;float y=FALL_TOP-.5f*G0*t*t;float s=.05f+.20f*t*t;vec3 p(x0+r.n()*s,y+r.n()*.12f,lipZ(x0)+lipV(x0)*t+std::fabs(r.n())*s*.9f);sp.put(p,.018f*(1+2.2f*t/TF),hueAt(x0));}});
    // where the curtain lands it rebounds: ballistic plumes thrown up and forward above the cloud bank, each a ragged streak behind a dense head
    {float NPn=gDetail<.8f?60000.f:150000.f;pfor((size_t)envF("NARC",1500),[&](size_t c){Rng r(c*613+17);float x0=pick(r),u=r.f(-1,1);vec3 o(x0,.05f,lipZ(x0)+lipV(x0)*TF+r.f(-.1f,.25f)),vv(u*1.5f+.35f*r.n(),r.f(2.6f,5.9f),r.f(-.2f,1.9f));float T=r.f(.25f,.92f)*2*vv.y/G0,dT=r.f(.03f,.11f),w0=r.f(.005f,.0135f);float hue=hueAt(x0);float vol=PI*w0*w0*dT*std::max(1.5f,vv.y*.6f)*.35f;float M=r.f(.35f,.9f)/.30f*NPn*vol;int n=gDetail<.8f?300:900;float sd=r.f(0,90);
      for(int i=0;i<n;i++){float s=r.f(),t=T-dT*s;if(t<0)continue;vec3 p=o+vv*t-vec3(0,.5f*G0*t*t,0);float w=w0*(1.1f-.8f*s);vec3 j(r.n(),r.n(),r.n());p+=j*(w*.45f);vec3 nq=p*(.7f/w0)+vec3(sd);p+=vec3(noise(nq),noise(nq+vec3(7)),noise(nq+vec3(13)))*(w0*(.6f+2.8f*s));sp.put(p,M/n,hue);}});}
    // and the mist it raises: soft veils that thin out with height and drift forward
    {float NPn=gDetail<.8f?60000.f:150000.f;pfor((size_t)2600,[&](size_t c){Rng r(c*419+5);float x0=pick(r),hy=-.25f*std::log(std::max(.02f,1-r.f()));vec3 o(x0+r.n()*.22f,.10f+hy,lipZ(x0)+lipV(x0)*TF+.10f+r.f(-.25f,.75f));float sg=r.f(.05f,.13f);float vol=15.7f*sg*sg*sg;float M=r.f(.006f,.017f)/.30f*NPn*vol;int n=gDetail<.8f?700:2600;float hue=hueAt(x0),sd=r.f(0,60);for(int i=0;i<n;i++){vec3 p=o+vec3(r.n(),r.n()*1.2f,r.n())*sg;p+=vec3(noise(p*9.f+vec3(sd)),noise(p*9.f+vec3(sd+7)),noise(p*9.f+vec3(sd+3)))*(sg*.7f);sp.put(p,M/n,hue);}});}
    v->hue.resize(v->d.size());v->amt.resize(v->d.size());float norm=(gDetail<.8f?60000.f:150000.f)*(H*H*H);
    pfor(v->d.size(),[&](size_t i){float m=sp.m[i];if(m<=0)return;float hue=sp.hm[i]/m;float y=v->lo.y+((i/v->nx)%v->ny)*H;float dn=m/norm*.30f;dn=1-std::exp(-dn*1.05f);v->d[i]=(uint8_t)clampf(dn*255+.5f,0,255);v->hue[i]=(uint8_t)clampf(sat(hue)*255+.5f,0,255);v->amt[i]=(uint8_t)(255*mix(.42f,.92f,smooth(.05f,2.4f,y))*mix(1.f,envF("FW",.40f),smooth(envF("F0",.06f),envF("F1",.25f),dn)));},4096);
    if(getenv("FHIST"))for(float yy:{.5f,1.5f,2.5f,3.5f,4.5f}){int j=(yy-v->lo.y)/H;std::vector<int> a;for(int k=0;k<v->nz;k++)for(int i=0;i<v->nx;i++){int d=v->d[v->id(i,j,k)];if(d>2)a.push_back(d);}std::sort(a.begin(),a.end());printf("y %.1f n %zu p50 %d p80 %d p95 %d p99 %d max %d\n",yy,a.size(),a[a.size()/2],a[a.size()*8/10],a[a.size()*95/100],a[a.size()*99/100],a.back());}
    saveVol("falls14",*v);}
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
  // heavy drops flung out with the plumes, big enough to glint one by one
  for(int k=0;k<(gDetail<.8f?3000:5000);k++){float x0=pick(r);vec3 p(x0,.05f,lipZ(x0)+lipV(x0)*TF),vel(r.n()*1.1f,r.f(2.2f,6.4f),r.f(-.2f,2.6f));float t=r.f(.12f,.95f)*2*vel.y/G0;p+=vel*t;p.y-=.5f*G0*t*t;if(p.y<.3f)continue;dr.P.push_back(vec4(p,.0025f+.0065f*std::pow(r.f(),2.5f)));}
  S.add(dr,w.mDrop);
}
