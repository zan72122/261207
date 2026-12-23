// cave.cpp — chamber, skylight shafts, floor, pool, boulder, druse carpet, giant selenite beams, crystal clusters
#include "world.h"
#include "dressdata.h"
const vec3 gPrincessAt(-.50f,0,-.06f), gDragonSeat(.235f,.470f,.050f), gCandy(.026f,.808f,.214f);
const vec3 gSunDir=normalize(vec3(-.85f,.45f,.23f)), gHeroC(-1.40f,1.10f,-1.35f), gHeroHit(-1.36f,1.38f,-1.33f);
struct Shaft{vec3 at;float r0,r1;};
static const Shaft SH[]={{gHeroHit,.170f,.175f},{{2.7f,.9f,-4.2f},.20f,.22f},{{.2f,.5f,-5.6f},.17f,.19f}};
static float pool(float x,float z){ // >0 inside the pool
  auto e=[&](float cx,float cz,float a,float b){return 1-std::sqrt(sqr((x-cx)/a)+sqr((z-cz)/b));};float d=std::max(e(.95f,1.02f,1.42f,.60f),e(2.15f,.80f,1.0f,.80f));return d+.16f*noise(vec3(x*1.7f,0,z*1.7f))+.05f*noise(vec3(x*5.f,3,z*5.f));}
float floorHeight(float x,float z){float n=.05f*noise(vec3(x*.7f,1,z*.7f))+.020f*noise(vec3(x*2.3f,4,z*2.3f))+.006f*noise(vec3(x*7.f,2,z*7.f));float r=std::sqrt(sqr(x)+sqr((z+.2f)*.9f));float calm=1-smooth(.9f,1.9f,r);n*=mix(1.f,.22f,calm);
  float rise=.10f*sqr(std::max(0.f,std::fabs(x)-1.6f))+.035f*sqr(std::max(0.f,-z-1.5f));float p=pool(x,z);return n+rise-.10f*smooth(-.10f,.12f,p)-.24f*smooth(.05f,.55f,p);}
float seatRock(vec3 p){vec3 c=gDragonSeat;vec3 q=p-vec3(c.x+.035f,0,c.z-.015f);float d=sdEll(q,{0,.06f,0},{.262f,c.y-.030f,.240f});d=smax(d,p.y-c.y,.030f);d=smin(d,sdEll(q,{.19f,.0f,.08f},{.20f,.20f,.18f}),.06f);d+=.012f*fbm(p*9.f,3)+.010f*(worley(p*7.f).f1-.5f)*smooth(.0f,-.05f,p.y-c.y);return d;}
float caveSDF(vec3 p){auto E=[&](vec3 c,vec3 r){return -sdEll(p,c,r);};
  float d=E({.2f,1.15f,-1.9f},{4.3f,3.7f,5.0f});d=smax(d,E({1.6f,1.6f,-7.2f},{2.3f,2.4f,4.f}),1.2f);d=smax(d,E({.35f,1.35f,4.6f},{2.9f,2.6f,3.9f}),1.2f);
  float big=.55f*fbm(p*.45f+vec3(3,8,1),3);float fac=ridged(p*.95f+vec3(5),3);d+=big*.9f-.42f*(fac-.55f);
  if(d<.6f){Vor v=worley(p*1.5f+vec3(2.f*noise(p*.7f)),.9f);d+=.16f*(v.f2-v.f1)-.06f;d+=.05f*fbm(p*3.2f,3);}
  d=smin(d,p.y-floorHeight(p.x,p.z),.40f);
  for(auto&s:SH){float c=sdCap(p,s.at+gSunDir*1.2f,s.at+gSunDir*14.f,s.r0,s.r1*1.15f)+.05f*noise(p*2.7f);d=smax(d,-c,.10f);}
  return d;}
void buildCave(World&w){Scene&S=w.s;
  Mesh rock=cached(CK("cave"),[&]{return meshSDF([](vec3 p){return caveSDF(p);},{-5.4f,-.75f,-11.f},{6.0f,6.6f,8.2f},gDetail<.8f?.055f:.030f,1.6f,true);});
  Mesh seat=cached(CK("seat"),[&]{vec3 c=gDragonSeat;return meshSDF(seatRock,c-vec3(.46f,.54f,.42f),c+vec3(.52f,.10f,.44f),gDetail<.8f?.006f:.003f,1.4f,true);});
  S.add(seat,w.mRock);
  // ---- druse: thousands of small crystals rooted in the rock, sizes and hues in patches
  Mesh dr=cached(CK("druse"),[&]{Rng r(11);std::vector<Mesh> lib;for(int k=0;k<14;k++){float L=r.f(1.8f,4.6f);Mesh m=quartzMesh(L,1,400+k,.05f);for(auto&p:m.P)m.UV.push_back({0,sat(p.y/L)});lib.push_back(m);}
      std::vector<float> cdf;float A=0;for(auto&f:rock.F){A+=.5f*length(cross(rock.P[f[1]]-rock.P[f[0]],rock.P[f[2]]-rock.P[f[0]]));cdf.push_back(A);}
      Mesh o;int N=gDetail<.8f?60000:90000;for(int k=0;k<N;k++){size_t i=std::min(cdf.size()-1,(size_t)(std::lower_bound(cdf.begin(),cdf.end(),r.f()*A)-cdf.begin()));auto&f=rock.F[i];float a=std::sqrt(r.f()),b=r.f();vec3 p=rock.P[f[0]]*(1-a)+rock.P[f[1]]*(a*(1-b))+rock.P[f[2]]*(a*b),n=normalize(rock.N[f[0]]+rock.N[f[1]]+rock.N[f[2]]);
        float fl=p.y-floorHeight(p.x,p.z);bool floor=fl<.12f&&n.y>.5f;float pd=length(vec2(p.x+.05f,(p.z-.1f)*.9f));
        float patch=fbm(p*1.15f+vec3(7,2,5),3);float dens=smooth(-.18f,.25f,patch);if(floor){if(pd<1.35f)continue;if(p.z>2.4f&&std::fabs(p.x-.3f)<1.2f)continue;dens*=.9f*smooth(1.3f,2.3f,pd)*smooth(.08f,.38f,fbm(vec3(p.x*1.7f,3,p.z*1.7f),3));if(p.y<WATER_Y+.01f)dens*=.12f;}
        if(p.y>3.8f)dens*=.7f;bool inShaft=false;for(auto&s:SH){vec3 d=p-s.at;float t=dot(d,gSunDir);if(t>1.1f&&length(d-gSunDir*t)<s.r1*1.2f+.09f)inShaft=true;}if(inShaft)continue;if(r.f()>dens)continue;
        float sz=r.f();sz=mix(.010f,.045f,sz*sz*sz)*(floor?.75f:1.f)*(1+.9f*smooth(.1f,.5f,patch));if(p.z>3.2f)sz*=.8f;
        // hue zones: violet body, aqua to the right and deep end, rose near the left front, with drift
        float hz=noise(p*.55f+vec3(1,9,4));float hue=302+26*hz;float aq=smooth(1.2f,3.2f,p.x+.6f*hz)+.8f*smooth(-5.5f,-8.f,p.z);if(aq>.5f+.25f*r.f(-1,1))hue=mix(212.f,255.f,r.f());float ro=smooth(-1.8f,-3.4f,p.x+.9f*noise(p*.9f))*smooth(-2.5f,.5f,p.z);if(ro>.55f+.3f*r.f(-1,1))hue=mix(338.f,365.f,r.f());
        vec3 ax=normalize(n+vec3(r.n(),r.n(),r.n())*.30f);const Mesh&m=lib[r.i(lib.size())];Xf x=xfAlign(p-n*sz*.55f,ax,sz,r.f(0,6.28f));uint32_t v0=o.P.size();vec4 at(hue,r.f(),r.f(),sz);o.append(m,x);o.A.resize(o.P.size());for(size_t v=v0;v<o.P.size();v++)o.A[v]=at;}
      return o;});
  S.add(rock,w.mRock);S.add(dr,w.mDruse);
  // ---- pool: closed water body, top at WATER_Y
  {int nx=220,nz=140;float x0=-1.4f,x1=3.6f,z0=-.1f,z1=2.7f;Mesh m;auto in=[&](float x,float z){return floorHeight(x,z)<WATER_Y+.03f;};std::vector<int> id((nx+1)*(nz+1),-1);for(int j=0;j<=nz;j++)for(int i=0;i<=nx;i++){float x=mix(x0,x1,i/float(nx)),z=mix(z0,z1,j/float(nz));bool ok=false;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)ok|=in(x+a*(x1-x0)/nx,z+b*(z1-z0)/nz);if(ok){id[j*(nx+1)+i]=m.P.size();m.P.push_back({x,WATER_Y,z});m.N.push_back({0,1,0});}}
    int top=m.P.size();for(int i=0;i<top;i++){vec3 p=m.P[i];m.P.push_back({p.x,-.62f,p.z});m.N.push_back({0,-1,0});}
    for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){int a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i+1],d=id[(j+1)*(nx+1)+i];if(a<0||b<0||c<0||d<0)continue;m.quad(a,d,c,b);m.quad(a+top,b+top,c+top,d+top);}
    S.add(m,w.mWater);}
}
// loose crystal grit; built after the dress so that nothing lies on top of the train
void buildGrit(World&w){Scene&S=w.s;
  const float g0=-3.f,gs=.02f;const int GN=320;std::vector<uint8_t> foot(GN*GN,0);
  for(const Mesh*m:{&gDress.tulle,&gDress.skirt})for(auto&p:m->P)if(p.y<floorHeight(p.x,p.z)+.16f){int a=(p.x-g0)/gs,b=(p.z-g0)/gs;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){int u=a+i,v=b+j;if(u>=0&&v>=0&&u<GN&&v<GN)foot[v*GN+u]=1;}}
  auto cov=[&](float x,float z){int u=(x-g0)/gs,v=(z-g0)/gs;return u>=0&&v>=0&&u<GN&&v<GN&&foot[v*GN+u];};
  // ---- pebbles and crystal grit on the floor
  Mesh gr=cached(CK("grit")+poseKey(),[&]{Rng r(23);std::vector<Mesh> lib;for(int k=0;k<8;k++){std::vector<Plane> pl;for(int i=0;i<13;i++)pl.push_back({uniSphere({r.f(),r.f()}),r.f(.62f,1.f)});lib.push_back(convexMesh(pl,.10f));}Mesh o;int N=gDetail<.8f?9000:16000;for(int k=0;k<N;k++){float x=r.f(-2.6f,3.0f),z=r.f(-2.6f,2.9f);float cl=fbm(vec3(x*1.9f,5,z*1.9f),3);if(r.f()>smooth(-.25f,.45f,cl)*.9f+.05f)continue;float s=r.f();s=mix(.0016f,.0105f,s*s*s*s);float y=floorHeight(x,z);if(seatRock({x,y+.01f,z})<.0f||cov(x,z))continue;vec4 at(r.f()<.55f?r.f(285,330):r.f()<.6f?r.f(0,40):r.f(190,230),r.f(),r.f(),s);uint32_t v0=o.P.size();o.append(lib[r.i(8)],xfT({x,y+s*.45f,z})*xfR(uniSphere({r.f(),r.f()}),r.f(0,6.28f))*xfS(vec3(s,s*r.f(.55f,.9f),s*r.f(.7f,1.f))));o.A.resize(o.P.size());for(size_t v=v0;v<o.P.size();v++)o.A[v]=at;}return o;});
  S.add(gr,w.mGravel);
}
static int crystalObj(World&w,float LperR,uint32_t seed,int mat,bool sel=false){Mesh m;
  if(!sel)m=quartzMesh(1,1/LperR,seed,.045f/LperR);
  else{ // Naica beams are bundles: several blades grown in parallel, each ending at its own height
    Rng q(seed*13+1);float R=1/LperR;m=seleniteMesh(.965f,R*.86f,seed,.020f*R);int n=4+q.i(3);for(int i=0;i<n;i++){float a=(i+q.f(-.3f,.3f))*6.2832f/n,k=q.f(.34f,.60f);m.append(seleniteMesh(q.f(.84f,1.02f),R*k,seed*31+i,.020f*R*k),xfT({std::cos(a)*R*q.f(.42f,.66f),0,std::sin(a)*R*.62f*q.f(.42f,.66f)}));}}return w.s.object({Scene::G(m,mat)});}
void buildCrystals(World&w){Scene&S=w.s;Rng r(3);
  struct Lib{std::vector<int> o,in;std::vector<float> k;};auto lib=[&](int mat,uint32_t sd){Lib l;for(int i=0;i<7;i++){float k=3.0f+i*.75f;l.o.push_back(crystalObj(w,k,sd+i,mat));l.in.push_back(S.object({Scene::G(quartzMesh(1,1/k,sd+i,.045f/k),mat),Scene::G(fractureMesh(1,1/k,sd+i,5+i%3,90),w.mCrack)}));l.k.push_back(k);}return l;};
  Lib Am=lib(w.mAmethyst,900),Qz=lib(w.mQuartz,910),Ro=lib(w.mRose,920),Aq=lib(w.mAqua,930),Ci=lib(w.mCitrine,940);
  auto put=[&](Lib&l,int i,vec3 base,vec3 ax,float L,float strength,float milk){float R=L/l.k[i];S.inst(L>.09f?l.in[i]:l.o[i],xfAlign(base,ax,L,r.f(0,6.28f)),vec4(1,strength/(2*R),sat(milk),r.f()));}; // object length is 1, scale = L
  // a cluster: one or two leaders, satellites that fan out and shrink towards the rim
  auto cluster=[&](Lib&l,vec3 c,vec3 up,float L,float spread,int n,float strength,float milk){up=normalize(up);Frame f(up);for(int i=0;i<n;i++){float q=i==0?0.f:std::sqrt((i-.3f)/n);float a=i*2.39996f+r.f(-.4f,.4f);vec3 o=(f.t*std::cos(a)+f.b*std::sin(a));vec3 ax=normalize(up+o*(q*r.f(.55f,1.05f))+vec3(r.n(),r.n(),r.n())*.07f);float len=L*mix(1.f,.26f,q)*r.f(.72f,1.08f);int k=std::clamp((int)(r.f(0,3)+(i<2?3:q<.5f?2:0)),0,6);put(l,k,c+o*(q*spread)-ax*(len*.12f),ax,len,strength*r.f(.7f,1.2f),milk*r.f(.5f,1.3f));}
    // the foot: a crowded mass of small stubby points, so that no crystal stands on a bare flat base
    Rng g((uint32_t)(1e4f*std::fabs(c.x*3.1f+c.z*1.7f+c.y))+77);bool onFloor=up.y>.8f&&std::fabs(c.y-floorHeight(c.x,c.z))<.12f;int m=n*6;for(int i=0;i<m;i++){float a=i*2.39996f+g.f(-.5f,.5f),q=mix(.50f,1.22f,(i+.5f)/m)+g.f(-.06f,.06f);vec3 o=f.t*std::cos(a)+f.b*std::sin(a);vec3 ax=normalize(up*.8f+o*(q*g.f(.2f,.9f))+vec3(g.n(),g.n(),g.n())*.22f);float len=L*mix(.09f,.30f,sqr(g.f()))*mix(1.35f,.45f,sat(1.4f*(q-.5f)));vec3 at=c+o*(q*spread*(1+.06f*g.n()))+up*(L*.015f);if(onFloor)at.y=floorHeight(at.x,at.z);if(onFloor&&length((at-gDragonSeat-vec3(.035f,0,-.015f))*vec3(1,0,1))<.27f)continue;float ks=len/l.k[i%4];S.inst(len>.09f?l.in[i%4]:l.o[i%4],xfAlign(at-ax*(len*.16f),ax,len,g.f(0,6.28f)),vec4(1,strength*g.f(.5f,1.f)/(2*ks),sat(milk*g.f(1.2f,2.6f)),g.f()));}};
  auto gy=[&](float x,float z){return floorHeight(x,z)-.02f;};
  // ---- hero: large clear crystal standing in the sunbeam; its faces split the light
  {Mesh m=quartzMesh(1,1/4.6f,77,.004f);int o=S.object({Scene::G(m,w.mHero)});vec3 ax=normalize(vec3(.17f,1,.06f));float L=1.82f;vec3 off=normalize(vec3(.23f,0,.85f))*(getenv("HOFF")?atof(getenv("HOFF")):.25f);S.inst(o,xfAlign(gHeroC+off-ax*(L*.62f),ax,L,getenv("HR")?atof(getenv("HR")):.30f),vec4(1,.35f,.05f,.37f));
   Mesh m2=quartzMesh(1,1/5.2f,81,.004f);int o2=S.object({Scene::G(m2,w.mHero)});auto side=[&](vec3 b,vec3 a,float l,float rot){a=normalize(a);S.inst(o2,xfAlign(b-a*(l*.06f),a,l,rot),vec4(1,.5f,.12f,.71f));};side({-1.95f,.0f,-1.45f},{-.34f,1,.05f},1.45f,.3f);side({-1.06f,.0f,-1.62f},{.48f,1,-.10f},1.15f,1.1f);side({-1.68f,.0f,-1.02f},{-.12f,1,.34f},.82f,.8f);
   cluster(Qz,{gHeroC.x-.16f,gy(gHeroC.x,gHeroC.z)+.03f,gHeroC.z+.12f},{-.1f,1,.25f},.52f,.52f,17,.5f,.25f);}
  // ---- giant selenite beams crossing the chamber (Naica)
  {std::vector<std::pair<int,float>> so;for(int i=0;i<5;i++){float k=17+i*3.f;so.push_back({crystalObj(w,k,70+i,w.mSelenite,true),k});}
   struct B{vec3 a,b;int k;float tint;};std::vector<B> bs={{{-3.9f,-.2f,-5.2f},{1.4f,4.9f,-6.2f},2,.25f},{{3.6f,.0f,-5.0f},{-.9f,4.3f,-6.8f},0,.1f},{{4.4f,.3f,-5.6f},{.6f,4.9f,-6.4f},2,.45f},{{2.2f,-.2f,-5.4f},{-2.3f,3.2f,-6.9f},3,.3f},{{-1.2f,-.2f,-6.0f},{1.9f,4.6f,-7.6f},1,.55f},{{.9f,-.2f,-4.7f},{1.7f,2.1f,-5.5f},4,.2f},{{-2.9f,-.2f,-3.9f},{-1.5f,3.9f,-5.2f},3,.7f},{{4.6f,1.2f,-3.4f},{1.7f,5.0f,-3.7f},0,.5f},{{-4.3f,.7f,-2.8f},{-1.9f,4.8f,-4.6f},0,.6f},{{.4f,-.3f,-7.2f},{3.0f,4.6f,-8.4f},3,.0f},{{-2.4f,-.3f,-6.8f},{-3.0f,4.4f,-7.8f},1,.3f},{{3.3f,-.2f,-7.0f},{.6f,2.7f,-8.2f},4,.2f},{{-4.2f,2.7f,.2f},{-2.1f,4.7f,-1.6f},1,.8f},{{4.0f,2.0f,-.4f},{2.6f,4.7f,-2.2f},2,.7f}};
   for(auto&b:bs){vec3 d=b.b-b.a;float L=length(d);S.inst(so[b.k].first,xfAlign(b.a-d*.06f,d,L,r.f(0,6.28f)),vec4(1,b.tint,.8f,r.f()));}
   // swords: short blades crowding round the feet of the beams and hanging from the roof
   Rng g(61);std::vector<int> sw;for(int i=0;i<5;i++){float k=4.5f+i*1.4f;Mesh m=seleniteMesh(1,1/k,170+i,.02f/k);sw.push_back(S.object({Scene::G(m,w.mSelenite)}));}
   auto blade=[&](vec3 p,vec3 ax,float len,float tint){S.inst(sw[g.i(5)],xfAlign(p-ax*(len*.10f),ax,len,g.f(0,6.28f)),vec4(1,tint,.7f,g.f()));};
   for(auto&b:bs){if(b.a.y>.5f)continue;vec3 ax=normalize(b.b-b.a);float t=(floorHeight(b.a.x,b.a.z)-b.a.y)/ax.y;vec3 c=b.a+ax*t;for(int i=0;i<11;i++){float a=i*2.39996f,q=mix(.16f,.62f,g.f());vec3 o(std::cos(a),0,std::sin(a));vec3 p=c+o*q;p.y=floorHeight(p.x,p.z);blade(p,normalize(vec3(0,1,0)+o*g.f(.2f,1.1f)+vec3(g.n(),0,g.n())*.2f),mix(.18f,.75f,sqr(g.f()))*(1.2f-q),b.tint);}}}
  // ---- clusters framing the pair
  cluster(Am,{-2.35f,gy(-2.35f,.15f),.15f},{.10f,1,.30f},1.05f,.50f,17,1.05f,.35f);
  cluster(Am,{2.45f,gy(2.45f,-1.0f),-1.0f},{-.25f,1,.20f},1.35f,.55f,19,1.1f,.35f);
  cluster(Ro,{1.55f,gy(1.55f,-1.75f),-1.75f},{-.05f,1,.15f},.85f,.42f,14,1.0f,.5f);
  cluster(Aq,{1.05f,gy(1.05f,.05f),.05f},{.20f,1,.25f},.50f,.24f,13,1.1f,.35f);
  cluster(Ci,{-1.62f,gy(-1.62f,.95f),.95f},{-.15f,1,.35f},.34f,.20f,11,1.0f,.35f);
  cluster(Aq,{-.95f,gy(-.95f,-2.3f),-2.3f},{.0f,1,.05f},1.0f,.45f,13,1.0f,.4f);
  cluster(Qz,{.35f,gy(.35f,-2.9f),-2.9f},{.10f,1,.10f},.95f,.50f,13,.8f,.55f);
  cluster(Am,{-3.5f,.55f,-1.5f},{.8f,.55f,.35f},1.05f,.50f,15,1.1f,.4f);
  cluster(Am,{4.0f,1.7f,-2.4f},{-1,.15f,.35f},1.20f,.60f,15,1.1f,.4f);
  cluster(Ro,{-3.3f,.5f,-3.6f},{.6f,.8f,.4f},1.2f,.5f,12,1.0f,.5f);
  cluster(Am,{.6f,4.35f,-3.4f},{.0f,-1,.18f},1.1f,.70f,17,1.1f,.4f);
  // around the boulder: tiny druse that makes the dragon's nest
  for(int i=0;i<60;i++){float a=r.f(0,6.28f),R=r.f(.27f,.38f);vec3 p(gDragonSeat.x+.03f+std::cos(a)*R*1.05f,0,gDragonSeat.z-.02f+std::sin(a)*R*.92f);if(std::sin(a)>.45f&&std::cos(a)<.35f)continue;/*keep the front clear*/p.y=floorHeight(p.x,p.z);float L=r.f(.05f,.17f);Lib&l=i%5==0?Ro:i%7==0?Aq:i%11==0?Ci:Am;put(l,r.i(4),p-vec3(0,L*.15f,0),normalize(vec3(std::cos(a)*.55f,1,std::sin(a)*.55f)+vec3(r.n(),0,r.n())*.12f),L,1.1f,.35f);}
  // the boulder is a broken geode: points have grown out of its flanks in patches, longest low down
  {int n=0;for(int k=0;k<9000&&n<150;k++){float a=r.f(0,6.28f),y=r.f(.03f,gDragonSeat.y-.035f);vec3 d(std::cos(a),0,std::sin(a));vec3 p=vec3(gDragonSeat.x+.035f,y,gDragonSeat.z-.015f)+d*.6f;bool ok=false;for(int i=0;i<60;i++){float D=seatRock(p);if(D<.0008f){ok=true;break;}p-=d*D*.8f;}if(!ok)continue;
     float pt=fbm(p*5.5f+vec3(2,7,1),3)+.28f*(1-y/gDragonSeat.y)-.10f;if(r.f()>smooth(.05f,.30f,pt))continue;if(d.x<-.35f&&d.z>-.1f)continue;/* the gown rests here */
     float e=.004f;vec3 N=normalize(vec3(seatRock(p+vec3(e,0,0))-seatRock(p-vec3(e,0,0)),seatRock(p+vec3(0,e,0))-seatRock(p-vec3(0,e,0)),seatRock(p+vec3(0,0,e))-seatRock(p-vec3(0,0,e))));float L=mix(.016f,.075f,std::pow(r.f(),2.2f))*(1.25f-.6f*y/gDragonSeat.y);Lib&l=pt>.22f?Am:(r.f()<.5f?Ro:Qz);put(l,r.i(4),p-N*(L*.22f),normalize(N+vec3(0,.25f,0)+vec3(r.n(),r.n(),r.n())*.16f),L,1.0f,.4f);n++;}}
  // small companions scattered in families across the floor, larger towards the walls
  {struct K{float x,z,L;int l;float lean=0;};Lib*ls[]={&Am,&Ro,&Aq,&Ci,&Qz};for(K k:{K{-1.95f,.55f,.24f,1},{-1.55f,-.30f,.20f,3},{-.62f,-1.35f,.26f,0},{-.15f,-1.75f,.34f,4},{.62f,-1.15f,.22f,1},{.95f,-.95f,.30f,0},{1.55f,-.55f,.24f,3},{1.95f,.30f,.30f,0},{1.62f,.62f,.17f,1},{-.30f,-2.5f,.46f,0},{1.05f,-2.5f,.50f,2,.24f/*else one face mirrors the key light like a sheet of paper*/},{2.6f,-1.9f,.6f,3},{1.05f,1.22f,.20f,2},{.30f,1.42f,.13f,0},{-1.30f,.62f,.12f,2}})cluster(*ls[k.l],{k.x,floorHeight(k.x,k.z)-.012f,k.z},{r.f(-.25f,.25f)+k.lean,1,r.f(0,.3f)},k.L,k.L*.48f,8+r.i(5),1.0f,.3f);}
  // foreground, out of focus, frames the picture
  cluster(Am,{-1.12f,gy(-1.12f,1.55f),1.55f},{-.10f,1,.10f},.46f,.22f,13,1.1f,.3f);
  cluster(Aq,{1.42f,gy(1.42f,1.72f),1.72f},{.12f,1,.10f},.36f,.20f,12,1.0f,.35f);
}
