// shore.cpp — beach: bed relief with footprints, swash sheet, shoaling/breaking waves, foam lace, real bubble geometry, sand & sea materials
#include "world.h"
#include "bsdf.h"
static float n2(float x,float z,float s=0){return noise(vec3(x,s*7.3f+.5f,z));}
static float f2(float x,float z,int o,float s=0){return fbm(vec3(x,s*7.3f+.5f,z),o);}
// ---- swash edge: overlapping parabolic lobes (cusps point back to the sea) ----
static float lobes(float x,const float (*L)[4],int n){float z=-1e9f;for(int i=0;i<n;i++){float u=(x-L[i][0])/L[i][1];z=smax(z,L[i][2]-L[i][3]*u*u,.018f);}return z;}
static float frontZ(float x){static const float L[][4]={{-9,2.2f,1.1f,.9f},{-6.3f,1.7f,.9f,.8f},{-4.1f,1.4f,1.15f,.8f},{-2.25f,1.05f,.86f,.60f},{-.95f,.95f,1.16f,.62f},{.55f,1.10f,.93f,.55f},{2.05f,1.0f,1.22f,.62f},{3.6f,1.3f,.95f,.7f},{5.5f,1.5f,1.2f,.8f},{8.2f,2.1f,1.0f,.9f}};return lobes(x,L,10)+.022f*n2(x*3.1f,0,1)+.007f*n2(x*13,0,2);}
static float bore2(float x){static const float L[][4]={{-7,2.5f,-1.2f,.9f},{-3.4f,1.7f,-.95f,.6f},{-1.0f,1.5f,-1.35f,.5f},{1.5f,1.6f,-.92f,.6f},{4.2f,1.9f,-1.3f,.7f},{8,2.5f,-1.0f,.9f}};return lobes(x,L,6)+.05f*n2(x*2.3f,0,3);}
static float bore3(float x){static const float L[][4]={{-8,2.9f,-3.0f,.9f},{-3.9f,2.3f,-2.7f,.7f},{.2f,2.5f,-3.1f,.7f},{4.4f,2.6f,-2.75f,.8f},{9,3,-3.1f,.9f}};return lobes(x,L,5)+.08f*n2(x*1.7f,0,4);}
static float boreOn2(float x){return smooth(-.35f,.15f,n2(x*.55f,0,44));}static float boreOn3(float x){return smooth(-.45f,.05f,n2(x*.38f,0,54));}
// ---- footprints leading to her: heel, ball and toes pressed into the drained sand ----
struct Foot{float x,z,a;int side;};static const Foot FEET[]={{1.42f,3.05f,.16f,1},{1.10f,2.62f,.20f,-1},{1.13f,2.10f,.24f,1},{.82f,1.72f,.26f,-1},{.86f,1.28f,.22f,1}};
static float footprint(float x,float z){float h=0;for(auto&f:FEET){float c=std::cos(f.a),s=std::sin(f.a);float dx=x-f.x,dz=z-f.z;float u=dx*c-dz*s,v=dx*s+dz*c;/* v>0 = heel side (towards camera) */u*=f.side;if(std::fabs(u)>.12f||std::fabs(v)>.2f)continue;
    float d=1e9f;auto E=[&](float cx,float cz,float rx,float rz){float q=std::sqrt(sqr((u-cx)/rx)+sqr((v-cz)/rz));d=smin(d,(q-1)*std::min(rx,rz),.012f);};E(-.004f,.075f,.026f,.032f);E(.016f,.02f,.020f,.05f);E(.002f,-.045f,.038f,.036f);
    float t=1e9f;auto T=[&](float cx,float cz,float r){t=std::min(t,length(vec2(u-cx,v-cz))-r);};T(-.026f,-.098f,.0125f);T(-.004f,-.103f,.0095f);T(.013f,-.098f,.0085f);T(.027f,-.088f,.008f);T(.038f,-.074f,.0075f);d=std::min(d,t);
    h+=-.0062f*smooth(.007f,-.016f,d)+.0022f*std::exp(-sqr((d-.014f)/.011f));}
  return h;}
float sandH(float x,float z){float b=z>-2?.016f*z:-.032f-.045f*(-2-z);b=std::max(b,-3.f+.0f*z);b+=.0045f*n2(x*.55f,z*.8f,5)+.0016f*n2(x*2.3f,z*3.1f,6);
  if(z>.7f)b+=.00055f*n2(x*11,z*17,7)*smooth(.7f,1.4f,z)+footprint(x,z);return b;}
static float ripple(float x,float z,float t){ // small capillary/gravity ripples on the sheet, refracted around her body
  float a=0;static const float K[][3]={{.31f,.95f,21},{-.42f,.90f,33},{.12f,1.f,47},{-.75f,.66f,64},{.62f,.78f,91},{-.18f,.98f,128}};float wx=x+.05f*n2(x*2.2f,z*2.2f,t+8),wz=z+.05f*n2(x*2.2f,z*2.2f,t+9);for(auto&k:K){float ph=(k[0]*wx+k[1]*wz)*k[2]+t;a+=std::sin(ph)*(7.f/k[2])*(.6f+.6f*n2(x*1.3f+k[2],z*1.3f,t));}return a;}
static float waterAt(float x,float z,float*foamBreak=nullptr){float d=frontZ(x)-z;if(d<=0)return sandH(x,z)-.02f*sat(-d*8)-.002f;
  float th=.0050f*std::sqrt(1-std::exp(-d/.010f))+.0205f*smooth(0,2.3f,d);
  float d2=bore2(x)-z,d3=bore3(x)-z;auto step=[&](float q,float H,float w){return q>0?H*smooth(0.f,w,q)*std::exp(-q/.55f):0.f;};th+=step(d2,.013f*boreOn2(x),.045f)+step(d3,.026f*boreOn3(x),.15f); /* rounded fronts: wider than the mesh rows, or they alias into saw teeth */
  th+=ripple(x,z,1.3f)*.0021f*smooth(.02f,.9f,d);
  float sheet=sandH(x,z)+th;float k=smooth(-1.2f,-3.0f,z);if(k<=0)return sheet;float sea=-.010f+step(d3,.026f*boreOn3(x),.15f)+ripple(x*.6f,z*.6f,2.f)*.004f;(void)foamBreak;return mix(sheet,sea,k);}
float waterY(float x,float z){return waterAt(x,z);}
float waterDepth(float x,float z){return frontZ(x)-z>0?waterAt(x,z)-sandH(x,z):-1.f;}
float filmAt(float x,float z){float d=z-frontZ(x);float dry=smooth(.35f,1.75f,d+.35f*f2(x*1.1f,z*1.6f,3,11)+.10f*n2(x*5,z*7,12));return 1-dry;}
// ---- breakers further out ----
struct Brk{float z,H,seed,thr;};static const Brk BR[]={{-5.9f,.13f,1.7f,-.60f},{-9.8f,.34f,5.1f,-.02f},{-16.5f,.42f,9.4f,.16f},{-27.f,.50f,14.2f,.20f}};
// long-crested shore break: the crest line wanders over many metres; sections of it have broken into white water
static float breaker(const Brk&b,float x,float z,float&foam,float&lean,float&crest){float zc=b.z+.90f*n2(x*.085f,0,b.seed)+.10f*n2(x*.55f,0,b.seed+1);float q=z-zc;if(q<-6||q>3)return 0;float e=smooth(-.50f,.30f,n2(x*.060f,0,b.seed+2)+.10f);float H=b.H*mix(.55f,1.f,e)*(1+.05f*n2(x*.8f,0,b.seed+3)+.018f*n2(x*3.1f,z*2.f,b.seed+9));
  float N=n2(x*.115f,0,b.seed+4)+.22f*n2(x*.6f,0,b.seed+5)-b.thr;float br=smooth(0.f,.30f,N);float w=mix(.50f,.72f,br)*H+.03f;
  float h=q>0?std::exp(-std::pow(q/w,1.7f)):.70f*std::exp(q/(2.4f*H+.2f))+.30f*std::exp(-sqr(q/(.45f*H+.03f)));
  // the break peels: white water starts as a thread on the crest at the shoulder and spills further down the face the longer that section has been broken
  float nz=f2(x*2.3f,z*3.1f,3,b.seed+11),nf=f2(x*7.f,z*9.f,3,b.seed+17);float run=sat((N+.05f*nz)/.42f);float qm=(2.0f*H+.45f)*std::pow(run,.75f)*(1+.55f*n2(x*1.3f,0,b.seed+18))+.02f;float ed=q+.10f*nz+.05f*nf;
  float fr=smooth(.0f,.06f,N+.05f*nz)*smooth(-.16f,-.02f,ed)*smooth(qm,.45f*qm,ed+.12f*nf);float sp=smooth(.05f,.0f,std::fabs(q+.02f))*smooth(-.30f,.0f,N)*smooth(-.1f,.3f,n2(x*7,0,b.seed+12));
  float tr=q<0?br*std::exp(q/.9f)*smooth(-.25f,.35f,f2(x*2.6f,z*5.f,3,b.seed+13)+.35f*std::exp(q/.35f)):0;foam=std::max(foam,std::max(std::max(fr,.75f*sp),.8f*tr));crest=std::max(crest,h*smooth(.12f,.32f,H));lean=H*h*h*(.75f-.35f*br);
  float churn=fr*H*(.12f*std::fabs(n2(x*4.f+z,z*6.f,b.seed+6))+.13f*std::fabs(n2(x*11+2*z,z*13,b.seed+7))+.12f*std::fabs(n2(x*27,z*30,b.seed+8))+.08f*n2(x*52,z*52,b.seed+19))+fr*H*.16f*smooth(.35f,.0f,std::fabs(q))*std::max(0.f,n2(x*8.5f,z*3,b.seed+20)+.6f*n2(x*23,z*9,b.seed+21));return H*h+churn;}
// open-sea wave spectrum (deterministic set of travelling sines)
struct Wv{float kx,kz,a,ph;};static const std::vector<Wv>&spec(){static const auto S=[]{std::vector<Wv> v;Rng r(77);for(int i=0;i<54;i++){float l=.16f*std::pow(9.f/.16f,i/53.f);float an=r.n()*.55f;float k=2*PI/l;v.push_back({k*std::sin(an),k*std::cos(an),l*.0070f*std::pow(l,-.12f),r.f(0,6.28f)});}return v;}();return S;}
static void seaGrad(float x,float z,float minL,float&gx,float&gz,float&lost){gx=gz=lost=0;for(auto&w:spec()){float k2=w.kx*w.kx+w.kz*w.kz,l=2*PI/std::sqrt(k2);float vis=smooth(minL,2.2f*minL,l);float s2=w.a*w.a*k2*.5f;lost+=s2*(1-vis*vis);if(vis<=0)continue;float c=std::cos(w.kx*x+w.kz*z+w.ph)*w.a*vis;gx+=c*w.kx;gz+=c*w.kz;}}
static float seaH(float x,float z,float minL){float h=0;for(auto&w:spec()){float l=2*PI/std::sqrt(w.kx*w.kx+w.kz*w.kz);float vis=smooth(minL,2*minL,l);if(vis>0)h+=std::sin(w.kx*x+w.kz*z+w.ph)*w.a*vis;}return h;}
// ---- foam cover: bubble bead at every advancing edge, cellular lace stretched by the backwash behind it ----
float foamAt(float x,float z,float pix){float d=frontZ(x)-z;if(z<-4.5f)return 0;
  auto lace=[&](float env,float cell,float sd){if(env<=.02f)return 0.f;float c=cell,wx=x+c*(1.15f*n2(x/c*.42f,z/c*.42f,sd)+.42f*n2(x/c*1.5f,z/c*1.5f,sd+1)+.14f*n2(x/c*5,z/c*5,sd+6)),wz=z+c*(1.35f*n2(x/c*.42f,z/c*.42f,sd+2)+.50f*n2(x/c*1.5f,z/c*1.5f,sd+3)+.14f*n2(x/c*5,z/c*5,sd+7));
    Vor v=worley(vec3(wx/c,.5f+sd,wz/(c*1.7f)),.95f),u=worley(vec3(wx/(c*.40f),2.5f+sd,wz/(c*.55f)),.95f);float cov=sat(env+.38f*f2(x/c*.55f,z/c*.35f,3,sd+5)); // cover: closed foam -> net of holes -> torn threads
    float w=.015f+.30f*cov*cov;float wall=1-smooth(w*.6f,w+.05f+.05f*cov,v.f2-v.f1),fine=(1-smooth(.05f+.25f*cov*cov,.16f+.30f*cov*cov,u.f2-u.f1))*smooth(.38f,.75f,cov);float torn=smooth(-.30f,.15f,f2(x/c*1.9f,z/c*1.2f,3,sd+8)+1.2f*cov-.42f);return sat(std::max(wall,.85f*fine)*torn);};
  float gr=.5f+.5f*n2(x*95,z*95,20);float f=0;
  if(d>-.004f){float th=.017f+.014f*n2(x*4.2f,0,21)+.010f*n2(x*17,0,22);float edge=smooth(-.003f,.002f,d)*smooth(th,th*.55f,d-.006f*gr)*smooth(-.55f,-.1f,n2(x*2.6f,0,23)+.25f*n2(x*9,0,24)+.25f);f=std::max(f,edge);
    float env=.92f*std::exp(-d/.30f)+.42f*std::exp(-sqr((d-.70f)/.22f))*smooth(-.2f,.4f,n2(x*1.1f,0,25));f=std::max(f,lace(env,.085f,31));}
  float d2=bore2(x)-z;if(d2>-.004f){float on=boreOn2(x);float th=.060f+.060f*n2(x*2.3f,0,41)+.022f*n2(x*11,0,45);float edge=smooth(-.003f,.003f,d2)*smooth(th,th*.4f,d2-.012f*gr-.02f*n2(x*24,z*24,46))*smooth(.004f,.02f,th);f=std::max(f,edge*on);f=std::max(f,on*lace(1.02f*std::exp(-d2/.42f),.12f,43));}
  float d3=bore3(x)-z;if(d3>-.006f){float on=boreOn3(x);float th=.16f+.15f*n2(x*1.3f,0,51)+.06f*n2(x*5,z*5,52);float edge=smooth(-.005f,.004f,d3)*smooth(th,th*.35f,d3-.012f*gr-.05f*f2(x*9,z*9,2,55));f=std::max(f,edge*on);f=std::max(f,on*lace(1.12f*std::exp(-d3/.85f),.20f,53));}
  // stranded line of the previous run-up on the drained sand
  if(d<0){float r=z-(frontZ(x*.9f+.7f)+.42f+.08f*n2(x*1.7f,0,61)+.030f*n2(x*6,0,62)+.010f*n2(x*21,0,66));float isl=smooth(.02f,.30f,f2(x*34,z*46,3,64)+.10f-std::fabs(r)*17.f)*smooth(.10f,.45f,n2(x*4.7f,0,63)+.12f);f=std::max(f,.85f*isl); /* small rafts of bubbles, never a continuous stripe */}
  (void)pix;return sat(f);}
void buildShore(World&w){Scene&S=w.s;const bool lo=gDetail<.8f;
  // ---- materials ----
  {Material m;m.name="sand";m.noCard=true;m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float film=filmAt(p.x,p.z);bool under=frontZ(p.x)-p.z>0;if(under)film=0;float foot=p.z>1?std::fabs(footprint(p.x,p.z)):0;film=std::max(film,smooth(.002f,.006f,foot)*.9f);
      float mot=f2(p.x*3.1f,p.z*4.3f,4,71);vec3 lab(.495f+.048f*mot,.050f,60.f);float dry=(1-film)*(under?0:1);lab.x+=.105f*dry;lab.y-=.006f*dry;
      if(under){lab.x+=.06f;}
      if(h.pix<.0011f){float k=1-smooth(.0003f,.0011f,h.pix);vec3 q=vec3(p.x,p.y*.2f,p.z)*1500.f;vec3 id=hash3((int)std::floor(q.x),(int)std::floor(q.y),(int)std::floor(q.z));lab.x+=k*(.13f*(id.x-.5f)-(id.y>.93f?.16f:0.f)+(id.y<.05f?.13f:0.f));lab.z+=k*22*(id.z-.5f);}
      else lab.x+=.02f*n2(p.x*300,p.z*300,72);
      // dark heavy-mineral streaks left by the backwash
      float st=f2(p.x*2.2f,p.z*13.f,4,73);lab.x-=.055f*smooth(.12f,.55f,st)*(under?.4f:1);lab.z-=8*smooth(.1f,.5f,st);
      s.base=oklch(lab.x,lab.y,lab.z);s.rough=.62f;s.spec=.35f;
      float rel=(1-film)*(under?.22f:.6f);s.n=bump(h.ns,p,std::max(.0004f,h.pix*.6f),[&](vec3 q){float r=.00012f*n2(q.x*24,q.z*38,74)+.00050f*n2(q.x*5.5f+.8f*n2(q.x*1.7f,q.z*2.1f,77),q.z*12.f,75)+.00010f*(1-std::fabs(n2(q.x*13+1.5f*n2(q.x*4,q.z*4,79),q.z*46,78)))*smooth(-.2f,.4f,n2(q.x*1.9f,q.z*2.7f,80));if(h.pix<.002f)r+=rel*.00016f*fbm(vec3(q.x*420,0,q.z*420),2);return r;});
      s.coat=under?0:mix(.35f,1.f,film);s.coatRough=mix(.42f,.055f,smooth(.15f,.95f,film));s.coatIor=1.333f;
      // grains that stand proud of the water film: each breaks the mirror with its own facet, dull quartz, dark mineral or a bright shell chip
      if(!under&&!s.sh&&h.pix<.0008f){float k=1-smooth(.00022f,.0008f,h.pix);float dens=mix(.10f,.46f,smooth(-.35f,.45f,f2(p.x*9,p.z*14,3,76)))+.25f*rel;for(int o=0;o<2;o++){float c=o?2300.f:1150.f;Vor v=worley(vec3(p.x*c,.5f+3*o,p.z*c),.85f);vec3 id=v.id;if(id.x>dens)continue;float m=k*(1-smooth(.22f,.44f,v.f1));if(m<=0)continue;
          s.coat*=1-.80f*m;s.n=normalize(s.n+vec3(id.y-.5f,0,id.z-.5f)*(1.1f*m));float q=fract(id.x*37.7f);vec3 g=q<.16f?oklch(.34f,.030f,40):q<.86f?oklch(.60f+.16f*id.y,.050f,52+26*id.z):oklch(.86f,.035f,70);s.base=mix(s.base,g,.85f*m);}}
      float fo=under?0:foamAt(p.x,p.z,h.pix);if(fo>0){s.base=mix(s.base,oklch(.90f,.022f,70),fo);s.coat*=1-fo;s.rough=.5f;}};w.mSand=S.mat(m);}
  {Medium m;m.ior=1.335f;m.sigA=[]{vec3 T=oklch(.80f,.075f,195);float D=.85f;return vec3(-std::log(T.x)/D,-std::log(T.y)/D,-std::log(T.z)/D);}();w.dSea=S.medium(m);}
  {Material m;m.name="sea";m.noCard=true;m.kind=MK::DIELECTRIC;m.medium=w.dSea;m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float far=length(vec2(p.x,p.z-3.7f));float foam=h.A.x;float rough=.0f;if(h.A.y>.04f){// foam stretched up the face: thin ridged threads, a few of them, never patches
    float wx=p.x*2.6f+.55f*f2(p.x*1.7f,p.y*3.f,3,95),wy=p.y*2.2f+.35f*f2(p.x*2.3f,p.y*4.f,3,96);float r1=std::fabs(n2(wx,wy,91)),r2=std::fabs(n2(wx*2.3f,wy*1.9f,97));
    float thr=smooth(.055f,.0f,r1)+.55f*smooth(.05f,.0f,r2);float mask=smooth(-.10f,.35f,n2(p.x*.55f,p.y*.8f,92));foam=std::max(foam,.27f*std::min(1.f,thr)*mask*smooth(.05f,.25f,h.A.y)*smooth(1.f,.6f,h.A.y));}
      if(p.z>-4.6f)foam=std::max(foam,foamAt(p.x,p.z,h.pix));
      if(far>4.2f&&!s.sh){float gx,gz,lost;float k=smooth(-2.4f,-6.f,p.z)*.9f+.10f;float minL=std::max(.10f,h.pix*3.2f);seaGrad(p.x,p.z,minL,gx,gz,lost);float gzv=smooth(.02f,.25f,std::fabs(h.wo.y))*.5f+.5f;s.n=normalize(h.ns-vec3(gx,0,gz)*(k*gzv));if(h.A.y>.03f){float a=smooth(.03f,.3f,h.A.y);s.n=normalize(s.n+vec3(f2(p.x*5.5f,p.z*2+p.y*7,3,93),.6f*f2(p.x*3.f,p.y*16,3,94),0)*(.34f*a));}rough=std::sqrt(std::sqrt(sat(2*lost*k*k)));}
      else if(!s.sh&&h.pix<.004f){s.n=bump(h.ns,p,std::max(.0012f,h.pix),[](vec3 q){return .00016f*n2(q.x*31,q.z*37,81)+.00005f*n2(q.x*90,q.z*90,82);});}
      if(foam>.05f&&h.pix>.0018f&&!s.sh){float a=smooth(.0018f,.0040f,h.pix);s.n=normalize(s.n+vec3(f2(p.x*9+p.y*5,p.z*9+p.y*7,3,101),.9f*f2(p.x*8,p.y*17+p.z*6,3,102),.4f*f2(p.x*13,p.y*13,2,103))*(.85f*a*foam));}s.rough=std::max(.032f,std::min(.34f,rough));
      float br=1;if(foam>0){float md=n2(p.x*60,p.z*60,83)*.5f+.5f;foam=sat(foam*1.25f-.22f*md);if(h.pix<.0022f&&!s.sh){float c=1100/3.2f;Vor v=worley(vec3(p.x*c,.5f,p.z*c),.8f);Vor v2=worley(vec3(p.x*c*.42f,3.5f,p.z*c*.42f),.9f);vec3 q=normalize(vec3(v.c.x-p.x*c,.55f,v.c.z-p.z*c)*vec3(-1,1,-1));vec3 q2=normalize(vec3(v2.c.x-p.x*c*.42f,.6f,v2.c.z-p.z*c*.42f)*vec3(-1,1,-1));float k=(1-smooth(.0008f,.0022f,h.pix))*sat(foam*1.5f);s.n=normalize(mix(s.n,normalize(q+q2*.8f),.55f*k));br=1-.30f*k*smooth(.25f,.05f,v.f2-v.f1);}}
      float cr=h.A.y;float deep=std::max(smooth(-4.2f,-8.f,p.z)*mix(.42f,.16f,smooth(20.f,70.f,far)),.66f*smooth(.05f,.75f,cr));deep=std::max(deep,1.f*smooth(-3.3f,-4.2f,p.z)); /* breaking water is full of air and sand: no clear lens behind the surf line, only surface mirror over a milky body */ s.frost=std::max(foam*.96f,deep);if(s.sh)return; // suspended bubbles and sand make the wave body milky: it glows where the sun shines through the crest
      float fk=p.z<-4.2f?smooth(.18f,.62f,foam):(foam>deep?1.f:0.f),fa=smooth(-3.5f,-5.5f,p.z); /* seen against the sun, distant white water is lavender in the body and gold only at the rim */ vec3 fb=mix(oklch(.93f,.018f,60),oklch(.88f,.034f,300),fa)*(br*.80f*mix(1.f,mix(.62f,1.10f,smooth(.0f,.30f,p.y))*(1+.22f*f2(p.x*1.5f,p.z*2+p.y*4,3,105)),fa)),ft=oklch(.92f,.030f,60)*mix(.62f,.26f,fa);vec3 wb=oklch(.50f,.100f,mix(268.f,240.f,cr)),wt=oklch(.84f,.060f,96)*(.50f*smooth(.55f,1.f,cr));s.base=mix(wb,fb,fk);s.trans=mix(wt,ft,fk);s.spec=.9f;s.ior=1.34f;s.rough=mix(std::max(s.rough,.16f),.34f,fk);};w.mSea=S.mat(m);}
  {Material m;m.name="bubble";m.thin=true;m.eval=[](const Hit&h,Surf&s){float c=std::fabs(dot(h.ns,h.wo));float F=frDiel(c,1.333f);float R=2*F/(1+F);s.alpha=std::min(.97f,R*1.15f+.03f);s.alphaTint=vec3(1);float t=480+190*noise(h.p*330.f)+120*h.ns.y;s.base=mix(oklch(.97f,.012f,80),filmColor(t*std::sqrt(1-(1-c*c)/1.77f)),.32f);s.metal=1;s.rough=.05f;};w.mFoamBubble=S.mat(m);}
  // ---- sand mesh: dense under the camera's view, stretched outwards ----
  {int NU=lo?520:1300,NV=lo?460:1150;Mesh m=gridMesh(NU,NV,[&](float u,float v){float a=u*2-1,b=v*2-1;float x=-.1f+2.1f*a+42*std::pow(std::fabs(a),7.f)*(a<0?-1:1);float z=1.35f+1.85f*b+(b<0?-46*std::pow(-b,6.f):28*std::pow(b,8.f));return vec3(x,sandH(x,z),z);});
    m.normals();for(auto&n:m.N)if(n.y<0)n=-n;for(auto&f:m.F)if(cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]).y<0)std::swap(f[1],f[2]);S.add(m,w.mSand);}
  // ---- water mesh: polar grid around the camera foot, rows spaced by projected distance ----
  {Mesh m=cached("sea9",[&]{const int NA=lo?760:2000,NB=lo?620:1500,NZ=lo?90:260;Mesh m;const vec3 O(-.1f,0,3.72f);const float hc=.62f,A=78*PI/180;std::vector<float> rows; // z = const rows: even in projected height, with extra rows through every breaker
      {std::vector<float> R0;for(int j=0;j<=NB;j++){float ang=mix(24.f*PI/180,.012f*PI/180,std::pow(j/float(NB),.92f));R0.push_back(hc/std::tan(ang));}for(auto&b:BR){float c=O.z-b.z,hw=1.15f+b.H;for(int k=0;k<=NZ;k++)R0.push_back(c-hw+2*hw*k/NZ);}std::sort(R0.begin(),R0.end());for(float r:R0)if(rows.empty()||r-rows.back()>1e-3f)rows.push_back(r);}
      const int NR=rows.size()-1;m.P.resize((size_t)(NA+1)*(NR+1));m.A.resize(m.P.size());std::vector<char> ok(m.P.size(),1);
      pfor(NR+1,[&](size_t j){float r=rows[j];for(int i=0;i<=NA;i++){float a=(i/float(NA)*2-1);a=A*(.50f*a+.50f*a*a*a);float x=O.x+r*std::tan(a),z=O.z-r;size_t id=j*(NA+1)+i;float sp=std::max(r*A*2/NA*.6f,r*r/hc*(24.f*PI/180/NB));float fo=0,le=0,leS=0,cr=0;float y;
          if(z>-1.0f){y=waterAt(x,z);if(frontZ(x)-z<-.03f)ok[id]=0;}else{y=waterAt(x,z);float k=smooth(-2.6f,-4.6f,z);if(k>0){float bh=0;for(auto&b:BR){le=0;float hb=breaker(b,x,z,fo,le,cr);bh+=hb;leS+=le;}y+=k*(bh+seaH(x,z,std::max(.30f,sp*3))*smooth(-3.5f,-12.f,z));}}
          m.P[id]=vec3(x,y,z+leS);m.A[id]=vec4(fo,cr,0,0);}});
      auto T=[&](uint32_t a,uint32_t b,uint32_t c){if(ok[a]&&ok[b]&&ok[c])m.F.push_back({a,b,c});};
      for(int j=0;j<NR;j++)for(int i=0;i<NA;i++){uint32_t a=j*(NA+1)+i;T(a,a+1,a+NA+2);T(a,a+NA+2,a+NA+1);}m.normals();return m;});S.add(m,w.mSea);}
  // ---- bubbles: hemispheres riding on the foam, packed by size ----
  {Spheres b;Rng r(9);float c=.0024f;const float X0=-2.0f,X1=2.0f,Z0=-.25f,Z1=1.85f;for(float z=Z0;z<Z1;z+=c)for(float x=X0;x<X1;x+=c){float px=x+r.f()*c,pz=z+r.f()*c;float d=frontZ(px)-pz;if(d<-.75f)continue;float f=foamAt(px,pz,0);if(f<.30f)continue;if(r.f()>f*(lo?.45f:.8f))continue;float R=.0009f*std::pow(std::max(.0025f,r.f()),-.33f);R=std::min(R,.0052f);if(R>.0022f&&r.f()<.45f)R*=.6f;b.P.push_back(vec4(px,(d>0?waterAt(px,pz):sandH(px,pz))+R*.30f,pz,R));}
    printf("bubbles %zu\n",b.P.size());S.add(b,w.mFoamBubble);}
}
