// unicorn.cpp — ice unicorn carved as one watertight SDF (anatomy sections + muscles + mane/tail locks + melt runnels + plinth)
#include "world.h"
extern const vec3 gHandTarget;
namespace U {
const float YAW=18*PI/180; const float PH=.17f,SC=.95f; // plinth height
Xf place(){Xf r=xfR({0,1,0},-YAW);vec3 mz=r.vec(vec3(1.093f,0,.020f)*SC);return xfT({gHandTarget.x-mz.x,0,gHandTarget.z-mz.z})*r;}
struct Sec{float t;vec3 c;float hu,hw;}; // section centre, half-depth (in-plane normal), half-width (z)
struct Tube{std::vector<vec3> c;std::vector<float> hu,hw;std::vector<vec3> T,Nn;vec3 bc;float br;int n;
  void fin(){n=c.size();T.resize(n);Nn.resize(n);for(int i=0;i<n;i++){vec3 t=normalize(c[std::min(n-1,i+1)]-c[std::max(0,i-1)]);T[i]=t;Nn[i]=normalize(vec3(-t.y,t.x,0));}bc=vec3(0);for(auto&p:c)bc+=p/float(n);br=0;for(int i=0;i<n;i++)br=std::max(br,length(c[i]-bc)+std::max(hu[i],hw[i]));}
  float sd(vec3 p)const{float bd=length(p-bc)-br;if(bd>.25f)return bd;float best=1e9f;for(int i=0;i+1<n;i++){vec3 a=c[i],ab=c[i+1]-a;float t=dot(p-a,ab)/dot(ab,ab);if((t<-.35f&&i>0)||(t>1.35f&&i+2<n))continue;t=sat(t);vec3 q=p-(a+ab*t);vec3 N=normalize(mix(Nn[i],Nn[i+1],t)),Tt=normalize(mix(T[i],T[i+1],t));float u=dot(q,N),w=q.z-0*Tt.z,l=dot(q,Tt);float hu_=mix(hu[i],hu[i+1],t),hw_=mix(hw[i],hw[i+1],t);vec3 r(hu_,hw_,std::min(hu_,hw_));vec3 e(u,w,l);float k0=length(e/r),k1=length(e/(r*r));float d=k1>1e-9f?k0*(k0-1)/k1:-minc(r);best=std::min(best,d);}return best;}};
static Tube tube(std::vector<Sec> s,int m){Tube t;std::vector<vec3> c;std::vector<float> a,b;for(auto&x:s){c.push_back(x.c);a.push_back(x.hu);b.push_back(x.hw);}for(int i=0;i<m;i++){float q=i/float(m-1);t.c.push_back(catmull(c,q));t.hu.push_back(interp(a,q));t.hw.push_back(interp(b,q));}t.fin();return t;}
struct Lock{std::vector<vec4> p;vec3 bc;float br;float gr;}; // tapered tube with grooves
struct Model{ Tube torso,neck,head; std::vector<Lock> locks; std::vector<std::array<vec4,2>> drips; std::vector<Lock> run; vec3 hO,hA,hB; Xf W,WI;
  vec3 H(float u,float v,float z)const{return hO+hA*u+hB*v+vec3(0,0,z);}
  static float lockSD(const Lock&l,vec3 p){float bd=length(p-l.bc)-l.br;if(bd>.06f)return bd;float best=1e9f;for(size_t i=0;i+1<l.p.size();i++)best=std::min(best,sdCap(p,l.p[i].xyz(),l.p[i+1].xyz(),l.p[i].w,l.p[i+1].w));return best;}
  float melt(vec3 p)const{ // 0 = untouched frosted ice, 1 = melted, glassy. local coordinates
    static const std::vector<vec4> path=[this]{auto h=[&](float a,float b,float r){vec3 q=H(a,b,.03f);return vec4(q,r);};return std::vector<vec4>{h(.60f,.02f,.17f),h(.42f,-.01f,.145f),h(.27f,-.08f,.085f),h(.10f,-.14f,.10f),{.72f,1.42f,.05f,.10f},{.64f,1.24f,.07f,.115f},{.57f,1.06f,.08f,.135f},{.52f,.92f,.09f,.13f},{.66f,.80f,.13f,.15f},{.60f,.55f,.13f,.13f},{.50f,.40f,.13f,.14f},{.52f,.10f,.13f,.10f},{.62f,-.02f,.16f,.20f},{.85f,-.12f,.22f,.30f}};}();
    float best=9;for(size_t i=0;i+1<path.size();i++){vec3 a=path[i].xyz(),ab=path[i+1].xyz()-a;float t=sat(dot(p-a,ab)/dot(ab,ab));best=std::min(best,length(p-(a+ab*t))/mix(path[i].w,path[i+1].w,t));}
    if(best>2.4f)return 0;float n=.42f*fbm(vec3(p.x*8,p.y*3.2f,p.z*8),3)+.10f*fbm(p*26.f,2);return 1-smooth(.62f,1.38f,best+n);}
  float headSD(vec3 p)const{vec3 q=p-hO;float u=dot(q,hA),v=dot(q,hB),z=q.z,az=std::fabs(z);if(std::max(std::fabs(u-.27f)-.4f,std::max(std::fabs(v)-.3f,az-.2f))>.12f)return head.sd(p);
    float d=head.sd(p);vec3 h(u,v,az);
    d=smin(d,sdEllO(h,{.205f,-.085f,.040f},{.105f,.092f,.036f},Frame(vec3(0,0,1))),.035f);   // jowl disc
    d=smin(d,sdCap(h,{.17f,.030f,.050f},{.36f,.012f,.040f},.020f,.012f),.03f);              // facial crest / zygomatic
    d=smin(d,sdEll(h,{.135f,.032f,.068f},{.045f,.022f,.024f}),.022f);                         // brow ridge
    d=smax(d,-sdEll(h,{.155f,.008f,.092f},{.034f,.021f,.014f}),.012f);                      // orbit
    d=smin(d,sdSphere(h,{.155f,.007f,.058f},.0215f),.003f);                                   // eyeball
    {float a=std::atan2(h.y-.007f,h.x-.155f);float r=length(vec2((h.x-.155f)/1.25f,h.y-.007f));float up=std::max(0.f,std::sin(a));float lid=length(vec2(r-.0212f+.0052f*up-.0012f*std::max(0.f,-std::sin(a)),(h.z-.0815f+.34f*std::fabs(h.x-.155f))))-(.0050f+.0036f*up);d=smin(d,lid,.005f);d=smin(d,sdCap(h,{.122f,.030f,.070f},{.182f,.034f,.066f},.0055f,.0035f),.010f);} // lids
    d=smin(d,sdEll(h,{.49f,-.012f,.030f},{.050f,.040f,.026f}),.03f);                          // nostril wing
    d=smax(d,-sdCap(h,{.500f,-.002f,.056f},{.478f,.012f,.046f},.0125f,.0075f),.007f);         // nostril
    d=smin(d,sdCap(h,{.470f,.020f,.050f},{.512f,.012f,.056f},.0055f,.0050f),.009f);
    d=smin(d,sdEll(h,{.535f,-.050f,0},{.035f,.030f,.040f}),.025f);                            // upper lip
    d=smin(d,sdEll(h,{.500f,-.092f,0},{.042f,.024f,.034f}),.022f);                            // chin
    d=smax(d,-(sdCap(h,{.575f,-.074f,.0f},{.440f,-.068f,.052f},.0042f,.0035f)),.006f);        // mouth
    d=smax(d,-sdCap(h,{.24f,.035f,.055f},{.42f,.030f,.052f},.010f,.006f)-.0f,.03f);           // hollow above crest
    // ears
    {vec3 e0(-.015f,.030f,.050f),e1(-.150f,.055f,.072f);vec3 ax=normalize(e1-e0);float t=dot(h-e0,ax)/length(e1-e0);vec3 q2=h-e0-ax*dot(h-e0,ax);float R=.031f*std::pow(std::max(0.f,1-sqr(clampf(t,-.2f,1.f)*1.f-.28f)/.53f),.75f)+.0015f;float ed=std::max(length(q2)-R,std::max(-t,t-1)*.135f);vec3 fr=normalize(vec3(.25f,1,.25f));float cav=length(q2-fr*(R*.75f))-R*.80f;ed=smax(ed,-std::max(cav,.12f-t),.006f);d=smin(d,ed*.8f,.014f);}
    return d;}
  static float legChain(vec3 p,const std::vector<vec4>&c,float k){float d=1e9f;for(size_t i=0;i+1<c.size();i++)d=smin(d,sdCap(p,c[i].xyz(),c[i+1].xyz(),c[i].w,c[i+1].w),k);return d;}
  static float hoof(vec3 p,vec3 f,vec3 dir,vec3 up){ // f: centre of coronet; dir forward; up = pastern direction
    vec3 z=normalize(cross(dir,up));vec3 x=normalize(cross(up,z));vec3 q=p-f;float u=dot(q,x),v=dot(q,up),w=dot(q,z);float t=sat(-v/.075f);float cx=.012f*t;float R=mix(.036f,.050f,t);float d=length(vec2((u-cx)/1.08f,w))-R;d=std::max(d,std::max(-v-.075f,v-.010f));float cl=std::max(std::fabs(w)-.006f,-(u-cx)-.02f);(void)cl;d=smin(d,length(vec2(length(vec2(u,w))-.036f,v-.002f))-.0065f,.01f);return d*.9f;}
  float body(vec3 p)const{float az=std::fabs(p.z);vec3 m(p.x,p.y,az);float d=torso.sd(p);
    // muscles
    d=smin(d,sdEllO(m,{.36f,1.12f,.115f},{.155f,.235f,.085f},Frame(vec3(0,0,1),vec3(1,.35f,0))),.05f); // shoulder blade
    d=smin(d,sdEll(m,{.475f,.985f,.085f},{.095f,.120f,.085f}),.05f);                             // breast
    d=smin(d,sdEllO(m,{.345f,.955f,.135f},{.10f,.145f,.062f},Frame(vec3(0,0,1),vec3(1,-.45f,0))),.045f); // triceps
    d=smin(d,sdEllO(m,{-.545f,1.12f,.115f},{.215f,.195f,.115f},Frame(vec3(0,0,1),vec3(1,-.25f,0))),.06f); // gluteal
    d=smin(d,sdEllO(m,{-.575f,.955f,.135f},{.165f,.230f,.078f},Frame(vec3(0,0,1),vec3(1,.45f,0))),.06f); // thigh
    d=smin(d,sdEll(m,{-.40f,.87f,.150f},{.090f,.095f,.050f}),.045f);                            // stifle
    d=smax(d,-sdCap(m,{.47f,1.20f,.17f},{.41f,.90f,.205f},.020f,.018f),.05f);                       // groove before the shoulder
    d=smax(d,-sdEll(m,{-.30f,.98f,.262f},{.10f,.13f,.022f}),.06f);                                // flank hollow
    d=smin(d,neck.sd(p),.075f);
    d=smax(d,-sdCap(m,{.52f,1.18f,.135f},{.78f,1.46f,.098f},.016f,.010f),.045f);                    // jugular groove
    d=smin(d,headSD(p),.045f);
    float kn=.018f;
    // support foreleg (far, z<0)
    {std::vector<vec4> c={{.365f,.90f,-.125f,.080f},{.375f,.70f,-.115f,.056f},{.385f,.565f,-.112f,.041f},{.388f,.525f,-.112f,.043f},{.385f,.48f,-.112f,.033f},{.382f,.36f,-.112f,.0255f},{.385f,.235f,-.112f,.0265f},{.388f,.205f,-.112f,.034f},{.405f,.155f,-.112f,.027f},{.425f,.092f,-.112f,.031f}};float l=legChain(p,c,kn);l=smin(l,sdCap(p,{.365f,.44f,-.112f},{.366f,.25f,-.112f},.011f,.013f),.012f);l=std::min(l,hoof(p,{.430f,.080f,-.112f},{1,0,0},normalize(vec3(-.33f,1,0))));d=smin(d,l,.03f);}
    // raised foreleg (near camera, z>0)
    {std::vector<vec4> c={{.375f,.92f,.130f,.082f},{.505f,.875f,.138f,.058f},{.640f,.830f,.142f,.041f},{.680f,.812f,.142f,.0435f},{.680f,.765f,.142f,.034f},{.640f,.650f,.142f,.0255f},{.598f,.535f,.142f,.0265f},{.586f,.505f,.142f,.034f},{.545f,.468f,.142f,.027f},{.492f,.440f,.142f,.030f}};float l=legChain(p,c,kn);l=smin(l,sdCap(p,{.640f,.715f,.142f},{.580f,.545f,.142f},.011f,.013f),.012f);l=std::min(l,hoof(p,{.482f,.432f,.142f},normalize(vec3(.45f,-1,0)),normalize(vec3(1,.45f,0))));d=smin(d,l,.03f);}
    // hind legs
    for(int s=-1;s<=1;s+=2){float o=s>0?.0f:-.16f,z=.135f*s;std::vector<vec4> c={{-.43f,.90f,z,.105f},{-.53f+o*.3f,.735f,z,.075f},{-.655f+o*.8f,.585f,z,.046f},{-.690f+o,.535f,z,.046f},{-.680f+o,.470f,z,.037f},{-.655f+o,.34f,z,.029f},{-.632f+o,.235f,z,.029f},{-.622f+o,.205f,z,.036f},{-.600f+o,.155f,z,.028f},{-.575f+o,.092f,z,.032f}};float l=legChain(p,c,kn);l=smin(l,sdCap(p,{-.560f+o*.5f,.76f,z},{-.735f+o,.590f,z},.022f,.017f),.022f);l=smin(l,sdCap(p,{-.735f+o,.592f,z},{-.690f+o,.45f,z},.018f,.012f),.02f);l=smin(l,sdCap(p,{-.690f+o,.42f,z},{-.655f+o,.24f,z},.012f,.014f),.012f);l=std::min(l,hoof(p,{-.570f+o,.080f,z},{1,0,0},normalize(vec3(-.36f,1,0))));d=smin(d,l,.04f);}
    return d;}
  float hair(vec3 p)const{float d=1e9f;for(auto&l:locks){float q=lockSD(l,p);if(q<.02f){float g=fbm(vec3(p.x*52,p.y*52,p.z*52)*vec3(1,.35f,1)+vec3(l.gr),2);q+=.0022f*g;}d=smin(d,q,.007f);}return d;}
  float plinth(vec3 p)const{vec3 q=p-vec3(-.20f,-PH*.5f,.03f);float ax=q.x/1.02f,az=q.z/.50f;float r=std::pow(std::pow(std::fabs(ax),3.2f)+std::pow(std::fabs(az),3.2f),1/3.2f);float edge=(r-1)*.48f;float rough=.030f*fbm(vec3(p.x*3.3f,p.y*.9f,p.z*3.3f),4)+.012f*ridged(vec3(p.x*9,p.y*2.2f,p.z*9),3);float top=q.y-PH*.5f;float d=smax(edge+rough,top+.010f*fbm(p*6.f,3),.03f);
    // front-right end melts into lobes running to the floor
    float m=smooth(.45f,1.05f,p.x+.35f*p.z);d+=m*(.075f+.05f*fbm(p*4.f,2)+.10f*smooth(-.18f,.02f,p.y));d=std::max(d,-(p.y+PH+.03f));return d*.8f;}
  float f(vec3 p)const{float bnd=std::max(std::fabs(p.x)-1.6f,std::max(p.y-1.95f,std::fabs(p.z)-.85f));if(bnd>.1f)return bnd;
    float m=0;if(p.x>.05f)m=melt(p);
    float d=body(p);float hr=hair(p);
    if(d<.03f)d+=(1-m)*(.0024f*fbm(p*14.f,3)+.0011f*ridged(p*31.f,2));               // tooling marks survive where it has not melted
    d+=m*.0085f*(1+.6f*fbm(p*7.f,2));                                                  // melted parts lose volume
    d=smin(d,hr,.010f);d=smin(d,plinth(p),.022f);
    for(auto&r:run){float q=lockSD(r,p);d=smin(d,q,.016f);}
    for(auto&c:drips){if(length(p-c[0].xyz())<.4f)d=smin(d,sdCap(p,c[0].xyz(),c[1].xyz(),c[0].w,c[1].w),.014f);}
    return d;}
};
static Lock mkLock(std::vector<vec3> c,float r0,int m,float seed,float flat){(void)flat;Lock l;l.gr=seed;for(int i=0;i<m;i++){float t=i/float(m-1);float r=r0*std::pow(std::sin(PI*std::pow(mix(.10f,1.f,t),.62f)),.75f)+.0016f;l.p.push_back(vec4(catmull(c,t),r));}l.bc=vec3(0);for(auto&q:l.p)l.bc+=q.xyz()/float(m);l.br=0;for(auto&q:l.p)l.br=std::max(l.br,length(q.xyz()-l.bc)+q.w);return l;}
static Model*M=nullptr;
Model& model(){if(M)return *M;M=new Model;Model&u=*M;u.W=place()*xfT({0,PH,0})*xfS(SC);u.WI=xfInv(u.W);
  u.torso=tube({{0,{.485f,1.05f,0},.150f,.120f},{0,{.36f,1.09f,0},.245f,.170f},{0,{.18f,1.07f,0},.270f,.205f},{0,{-.04f,1.05f,0},.265f,.232f},{0,{-.26f,1.075f,0},.238f,.228f},{0,{-.46f,1.115f,0},.222f,.205f},{0,{-.64f,1.13f,0},.190f,.165f},{0,{-.78f,1.105f,0},.110f,.095f}},40);
  u.neck=tube({{0,{.26f,1.17f,0},.170f,.100f},{0,{.42f,1.27f,0},.190f,.105f},{0,{.57f,1.42f,0},.162f,.088f},{0,{.69f,1.565f,0},.128f,.073f},{0,{.795f,1.655f,0},.104f,.064f},{0,{.89f,1.665f,0},.080f,.056f}},30);
  u.hO={.865f,1.690f,0};u.hA=normalize(vec3(.47f,-.88f,0));u.hB=normalize(vec3(.88f,.47f,0));
  auto hs=[&](float a,float v,float hu,float hw){return Sec{0,u.H(a,v,0),hu,hw};};u.head=tube({hs(-.02f,-.035f,.050f,.045f),hs(.05f,-.030f,.088f,.068f),hs(.14f,-.036f,.106f,.078f),hs(.22f,-.040f,.098f,.066f),hs(.31f,-.032f,.074f,.053f),hs(.40f,-.028f,.058f,.046f),hs(.47f,-.032f,.056f,.046f),hs(.525f,-.040f,.046f,.040f),hs(.555f,-.048f,.026f,.026f)},36);
  Rng r(12);
  // mane: rows of S-curved locks from the crest, sweeping back and to the camera side; forelock
  for(int k=0;k<64;k++){float t=(k+.5f)/64.f;std::vector<vec3> cr={{.885f,1.765f,0},{.79f,1.775f,0},{.66f,1.700f,0},{.52f,1.565f,0},{.38f,1.440f,0},{.24f,1.355f,0}};vec3 c=catmull(cr,sat(t+r.f(-.01f,.01f)));int side=(k%4==3)?-1:1;float L=mix(.30f,.46f,std::sin(t*PI*.85f+.25f))*r.f(.82f,1.18f);float lat=mix(.050f,.092f,t);std::vector<vec3> p;float ph=r.f(0,6.28f);float bk=r.f(.35f,.75f);
    for(int i=0;i<=6;i++){float s=i/6.f;vec3 q=c+vec3(-L*bk*(.30f*s+.75f*s*s)-.02f*s,-L*(.85f*s-.10f*s*s)+.035f*std::sin(s*PI),side*(lat*std::sin(std::min(1.f,s*1.9f)*PI*.5f)*(1+.35f*s)+.012f+.020f*s));q+=vec3(.028f*std::sin(s*5.6f+ph),.012f*std::cos(s*5.f+ph),.016f*std::sin(s*6.5f+ph*1.3f))*smooth(.1f,.5f,s);p.push_back(q);}
    p.insert(p.begin(),c+vec3(.01f,-.035f,0));u.locks.push_back(mkLock(p,r.f(.013f,.021f),18,r.f(0,50),1));}
  for(int k=0;k<11;k++){float o=(k-5)/5.f;vec3 b=u.H(-.015f,.045f,o*.030f);std::vector<vec3> p={b-u.hB*.03f};float ph=r.f(0,6.28f),L=r.f(.15f,.25f);for(int i=0;i<=5;i++){float s=i/5.f;p.push_back(b+u.hA*(L*s)+u.hB*(.040f*std::sin(s*PI*.8f)+.008f)+vec3(0,0,(o*.045f+.014f*std::sin(s*5+ph))*s));}u.locks.push_back(mkLock(p,r.f(.008f,.013f),14,r.f(0,50),1));}
  // tail
  for(int k=0;k<46;k++){float a=r.f(0,2*PI),q=std::sqrt(r.f());float L=r.f(.72f,1.10f);std::vector<vec3> p;float ph=r.f(-.6f,.6f);for(int i=0;i<=8;i++){float s=i/8.f;float sp=smooth(0,.55f,s)*(1-.45f*smooth(.7f,1,s));vec3 c(-.80f-.26f*std::sin(std::min(1.f,s*1.6f)*PI*.62f)-.10f*s-.05f*std::sin(s*5.2f),1.245f+.07f*std::sin(std::min(1.f,s*3)*PI*.7f)-L*(.12f*s+.96f*s*s*(1.25f-.25f*s)),.05f*std::sin(s*4.4f));p.push_back(c+vec3(std::cos(a)*q*.085f*sp+.02f*std::sin(s*7+ph),0,std::sin(a)*q*.095f*sp+.026f*std::sin(s*6+ph+1)));if(p.back().y<.03f){p.back().y=.03f+.01f*r.f();p.back().x-=.03f;}}p.insert(p.begin(),{-.70f,1.225f,0});u.locks.push_back(mkLock(p,r.f(.016f,.027f),24,r.f(0,50),1));}
  // melt: hanging drips under the muzzle, chin, jaw, raised knee/hoof, belly front ; runnels
  auto drip=[&](vec3 a,float L,float rr){ {float y=a.y-.11f;for(int i=0;i<90;i++,y+=.0025f)if(u.body({a.x,y,a.z})+.0085f*u.melt({a.x,y,a.z})<-.006f)break;a.y=y;}u.drips.push_back({vec4(a,rr),vec4(a+vec3(0,-L*.62f,0),rr*.42f)});u.drips.push_back({vec4(a+vec3(0,-L*.62f,0),rr*.42f),vec4(a+vec3(0,-L,0),rr*.30f)});u.drips.push_back({vec4(a+vec3(0,-L,0),rr*.52f),vec4(a+vec3(0,-L-rr*.15f,0),rr*.58f)});};
  drip(u.H(.545f,-.068f,.012f),.085f,.0095f);drip(u.H(.520f,-.105f,-.008f),.125f,.0105f);drip(u.H(.475f,-.108f,.018f),.055f,.0075f);drip(u.H(.36f,-.098f,.02f),.040f,.0065f);drip(u.H(.285f,-.160f,.03f),.065f,.0080f);
  drip({.675f,.770f,.150f},.085f,.0095f);drip({.715f,.795f,.135f},.050f,.0075f);drip({.600f,.480f,.150f},.060f,.0080f);drip({.455f,.385f,.150f},.120f,.0110f);drip({.420f,.405f,.135f},.055f,.0075f);drip({.500f,.800f,.090f},.055f,.0085f);drip({.560f,.905f,.02f},.050f,.0085f);drip({.28f,.785f,.10f},.045f,.0080f);
  auto runl=[&](std::vector<vec3> k,float rr){ // project onto surface
    std::vector<vec3> p;for(int i=0;i<=26;i++){vec3 q=catmull(k,i/26.f);q+=vec3(.006f*std::sin(i*1.3f),0,.007f*std::sin(i*.9f+1));for(int j=0;j<6;j++){float d=u.body(q);float e=.002f;vec3 g=normalize(vec3(u.body(q+vec3(e,0,0))-u.body(q-vec3(e,0,0)),u.body(q+vec3(0,e,0))-u.body(q-vec3(0,e,0)),u.body(q+vec3(0,0,e))-u.body(q-vec3(0,0,e))));q-=g*(d+.002f);}p.push_back(q);}Lock l;l.gr=0;for(size_t i=0;i<p.size();i++)l.p.push_back(vec4(p[i],rr*(.75f+.35f*std::sin(i*.8f))*(i+1==p.size()?1.25f:1)));l.bc=vec3(0);for(auto&q:l.p)l.bc+=q.xyz()/float(l.p.size());l.br=0;for(auto&q:l.p)l.br=std::max(l.br,length(q.xyz()-l.bc)+q.w);u.run.push_back(l);};
  runl({u.H(.40f,.0f,.05f),u.H(.34f,-.05f,.05f),u.H(.27f,-.10f,.06f),u.H(.24f,-.15f,.06f)},.0055f);runl({u.H(.30f,.03f,.05f),u.H(.36f,-.02f,.05f),u.H(.44f,-.05f,.05f),u.H(.49f,-.09f,.04f)},.0050f);
  runl({{.62f,1.30f,.10f},{.58f,1.18f,.13f},{.55f,1.04f,.15f},{.50f,.92f,.17f},{.46f,.86f,.16f}},.0070f);runl({{.66f,1.22f,.05f},{.63f,1.10f,.07f},{.60f,.98f,.08f},{.52f,.86f,.09f}},.0065f);runl({{.45f,1.10f,.19f},{.42f,.98f,.21f},{.44f,.90f,.21f},{.52f,.87f,.19f},{.62f,.82f,.18f}},.0060f);runl({{.69f,.80f,.18f},{.665f,.72f,.175f},{.63f,.62f,.17f},{.60f,.53f,.175f}},.0050f);
  return u;}
}
Xf unicornXf(){return U::model().W;}
float unicornSDF(vec3 pw){auto&m=U::model();return m.f(m.WI.pt(pw))*U::SC;}
std::vector<vec3> unicornDripTips(){auto&m=U::model();std::vector<vec3> r;for(size_t i=2;i<m.drips.size();i+=3)r.push_back(m.W.pt(m.drips[i][1].xyz()));return r;}
void buildUnicornInternals(World&w);
void buildUnicorn(World&w,bool){Scene&S=w.s;auto&M=U::model();float h=gDetail<.8f?.0062f:.0026f;
  Mesh body=cached("unicorn6",[&]{Mesh m=meshSDF([&](vec3 p){return M.f(p)*.78f;},{-1.45f,-U::PH-.035f,-.62f},{1.32f,1.86f,.66f},h);m.A.resize(m.P.size());pfor(m.P.size(),[&](size_t i){m.A[i]=vec4(M.melt(m.P[i]),0,0,0);});return m;});
  Material m;m.name="iceUnicorn";m.kind=MK::DIELECTRIC;m.medium=w.dUni;m.caustic=true;m.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float melt=h.A.x;float dry=1-melt;if(!s.sh)s.n=bump(h.ns,p,std::max(.0007f,h.pix*.7f),[&](vec3 q){float r=dry*(.0011f*fbm(q*22.f,3)+.00022f*fbm(q*95.f,2));r+=melt*.0009f*fbm(q*vec3(16,7,16),2);return r;});float f=fbm(p*6.f+vec3(11),4);s.rough=mix(.0f,.10f+.16f*smooth(-.2f,.7f,f),smooth(.05f,.6f,dry));float ed=smooth(-.25f,.55f,f+.6f*fbm(p*31.f,2));s.frost=(.50f+.26f*ed)*smooth(.18f,.85f,dry+.18f*fbm(p*13.f,3));if(s.sh)return;static const vec3 b0=oklch(.93f,.022f,222),b1=oklch(.965f,.008f,230);s.base=mix(b0,b1,ed);s.spec=.45f;};int mu=S.mat(m);
  int ob=S.object({Scene::G(body,mu)});S.inst(ob,M.W);
  buildUnicornInternals(w);
  // polished deep-blue ice eyes under carved lids
  {Medium em;em.ior=1.38f;em.sigA=vec3(620,380,240);int dm=S.medium(em);Material e;e.name="uniEye";e.kind=MK::DIELECTRIC;e.medium=dm;e.caustic=false;e.eval=[](const Hit&h,Surf&s){s.rough=0;};int me=S.mat(e);Mesh sp=lathe([]{std::vector<vec2> p;for(int i=0;i<=40;i++){float a=-PI/2+PI*i/40;p.push_back({std::max(1e-5f,std::cos(a)),std::sin(a)});}return p;}(),64);{vec3 c(0);if(dot(sp.N[20*64],sp.P[20*64])<0){for(auto&f:sp.F)std::swap(f[1],f[2]);sp.normals();}(void)c;}int oe=S.object({Scene::G(sp,me)});for(int sg=1;sg<=1;sg+=2)S.inst(oe,M.W*xfT(M.H(.155f,.0055f,.0618f*sg))*xfS(vec3(.0250f)));}
  // horn: clear spiral ice
  Mesh horn=cached("horn1",[&]{float L=.40f;return meshSDF([=](vec3 p){float t=sat(p.y/L);float a=std::atan2(p.z,p.x)-p.y*2*PI/.062f;float r=mix(.0245f,.0022f,std::pow(t,.92f));float g=std::pow(std::fabs(std::cos(a*1.f)),.8f);float d=length(vec2(p.x,p.z))-r*(.86f+.20f*g);return std::max(d,std::max(-p.y-.02f,p.y-L))*.72f;},{-.035f,-.025f,-.035f},{.035f,.41f,.035f},.0011f/std::max(.5f,gDetail));});
  Material hm;hm.name="hornIce";hm.kind=MK::DIELECTRIC;hm.medium=w.dIce;hm.caustic=true;hm.eval=[](const Hit&h,Surf&s){s.rough=0;};int mh=S.mat(hm);int ho=S.object({Scene::G(horn,mh)});
  vec3 hb=M.H(.075f,.052f,0);vec3 hd=normalize(M.hB*.86f-M.hA*.52f);S.inst(ho,M.W*xfAlign(hb,hd,1,.4f));
}

void buildUnicornInternals(World&w){Scene&S=w.s;auto&M=U::model();Rng q(61);
  Mesh cr=gridMesh(22,22,[](float u,float v){float x=u-.5f,y=v-.5f;return vec3(x,y,.16f*fbm(vec3(x*2.1f,y*2.1f,4),2));});int oc=S.object({Scene::G(cr,w.mCrack)});
  for(int k=0;k<15;k++){vec3 p(q.f(-1.0f,.55f),-U::PH*.5f+q.f(-.02f,.02f),q.f(-.28f,.30f));if(M.f(p)>-.05f)continue;S.inst(oc,M.W*xfT(p)*xfR({0,1,0},q.f(0,6.28f))*xfR({1,0,0},q.f(-1.2f,1.2f))*xfS(vec3(q.f(.10f,.26f),q.f(.05f,.12f),.10f)),vec4(q.f(),0,0,0));}
  for(int k=0;k<9;k++){vec3 p(q.f(.35f,.62f),q.f(.95f,1.35f),q.f(-.06f,.06f));if(M.f(p)>-.045f)continue;S.inst(oc,M.W*xfT(p)*xfR({0,1,0},q.f(0,6.28f))*xfR({1,0,0},q.f(-.9f,.9f))*xfS(vec3(q.f(.04f,.09f),q.f(.05f,.12f),.05f)),vec4(q.f(),0,0,0));}
  Spheres bb;auto put=[&](vec3 p,float r){if(M.f(p)<-r-.006f)bb.P.push_back(vec4(M.W.pt(p),r*U::SC));};
  for(int st=0;st<70;st++){vec3 p(q.f(-1.05f,.75f),-U::PH+.02f,q.f(-.38f,.42f));int n=3+q.i(8);for(int k=0;k<n;k++){p+=vec3(q.n()*.004f,q.f(.006f,.024f),q.n()*.004f);put(p,q.f(.0008f,.0034f));}}
  for(int k=0;k<260;k++){vec3 p(q.f(.30f,1.12f),q.f(.55f,1.70f),q.f(-.10f,.18f));if(M.melt(p)>.35f)put(p,q.f(.0007f,.0026f));}
  S.add(bb,w.mBubble);printf("ice bubbles %zu\n",bb.P.size());}
