// palace.cpp — chocolate pavilion: bar-tablet floor, layered-cake dais with running ganache, twisted couverture columns, candy arches, throne, jelly carpet
#include "sweets.h"
float floorHeight(float x,float z){float r=length(vec2(x-DAIS_C.x,z-DAIS_C.z));for(int i=0;i<3;i++)if(r<DAIS_R[i])return DAIS_Y-STEP*i;return 0;}
float daisSDF(vec3 p){float r=length(vec2(p.x-DAIS_C.x,p.z-DAIS_C.z)),d=p.y;for(int i=0;i<3;i++){float top=DAIS_Y-STEP*i,bot=top-STEP;float a=r-(DAIS_R[i]+.020f-.014f),b=p.y-(top-.014f+.001f);
    float box=length(vec2(std::max(a,0.f),std::max(b,0.f)))+std::min(std::max(a,b),0.f)-.014f;float cream=length(vec2(r-(DAIS_R[i]+.032f),p.y-(bot+.026f)))-.043f;d=std::min(d,smin(box,cream,.02f));}return d;}
Mesh rope(const std::vector<vec3>&path,float R,int lobes,float turns,float depth,int nu,int nv,bool closed,float uvT){Mesh m=sweep(path,[&](float t,float a){float r=R*ridge((a-2*PI*turns*t)*.5f,lobes,depth);return vec2(r*std::cos(a),r*std::sin(a));},nu,nv,closed);for(auto&u:m.UV)u.x*=uvT;return m;}
Mesh icoSphere(int n){return lathe([&]{std::vector<vec2> p;for(int i=0;i<=n;i++){float a=PI*(i/float(n)-.5f);p.push_back({std::max(1e-5f,std::cos(a)),std::sin(a)});}return p;}(),2*n);}
static float ridged8(float a,int n,float dep){float c=std::fabs(std::sin(a*n*.5f));return 1-dep*(1-std::pow(c,.55f));}
Mesh pipedShell(){return cached("shell2",[]{SDF f=[](vec3 p){float z=p.z;float t=sat(z);float R=.40f*std::pow(std::sin(PI*std::pow(mix(.10f,.99f,t),.55f)),.8f);float cy=.24f*(1-.75f*t)+.05f;vec3 q=p-vec3(0,cy,0);float a=std::atan2(q.y,q.x),r=length(vec2(q.x,q.y));float d=(r-R*ridged8(a+t*.5f,9,.26f))*.55f;float e=std::max(z-1.f,-z);d=smax(d,e,.05f);return smax(d,-p.y-.02f,.02f);};return meshSDF(f,{-.55f,-.1f,-.15f},{.55f,.85f,1.15f},gDetail<.8f?.03f:.013f,1.6f);});}
Mesh rosette(){return cached("rosette2",[]{SDF f=[](vec3 p){ // a star rope spiralling inwards and up, with a pulled tip
    float r=length(vec2(p.x,p.z)),a=std::atan2(p.z,p.x);float d=1e9f;for(int k=0;k<4;k++){float th=a+2*PI*k;float s=th/(2*PI)+.5f;/*turns 0..*/float rr=.74f-.27f*s;if(s<-.0f||s>2.6f)continue;float yy=.20f+.21f*s;float rad=.27f-.045f*s;vec2 q(r-rr,p.y-yy);float b=std::atan2(q.y,q.x);float w=rad*ridged8(b-th*1.6f,8,.24f);d=smin(d,(length(q)-w)*.55f,.03f);}
    float ty=p.y-.72f;float tr=.20f*std::sqrt(sat(1-ty/.55f))*sat(1.1f-ty*1.2f);d=smin(d,(ty<0?length(vec3(p.x,ty,p.z))-.2f:length(vec2(p.x-.05f*ty,p.z))-tr*ridged8(a-ty*5,8,.2f))*.55f,.05f);return smax(d,-p.y,.02f);};return meshSDF(f,{-1.1f,-.05f,-1.1f},{1.1f,1.35f,1.1f},gDetail<.8f?.045f:.02f,1.6f);});}
// ------------------------------------------------------------------------------------------------ dais
static Mesh ganacheTop(float R,float top,uint32_t seed){DripRow D;D.pitch=.105f;D.N=(int)std::round(2*PI*R/D.pitch);D.pitch=2*PI*R/D.N;D.lo=.030f;D.hi=.150f;D.w=.021f;D.base=.020f;D.seed=seed;const float T=.0125f;
  SDF f=[=](vec3 p){float r=length(vec2(p.x,p.z));vec2 q(r-R+.018f,p.y-top+.018f);float b=length(vec2(std::max(0.f,q.x),std::max(0.f,q.y)))+std::min(0.f,std::max(q.x,q.y))-.018f; // rounded cylinder
    float s=(std::atan2(p.x,p.z)+PI)*R,yy=top-p.y,tip=0;float dd=D.d(s,yy,&tip);float t=glazeThick(dd,T,D.w);t+=.0055f*std::exp(-sqr((yy-tip+.018f)/.016f))*sat(-dd/.010f)*smooth(.03f,.06f,tip);float d=b-t;d=smax(d,dd*.6f,.003f);d=std::max(d,-(b+.012f));return std::max(d,(R-.17f)-r)*.8f;};
  return meshSDF(f,{-R-.03f,top-.20f,-R-.03f},{R+.03f,top+.03f,R+.03f},gDetail<.8f?.011f:.0042f,1.5f,true);}
static void dais(World&w){Scene&S=w.s;auto shell=S.object({Scene::G(pipedShell(),w.M("cream"))}),shellP=S.object({Scene::G(pipedShell(),w.M("icingPink"))});
  for(int i=0;i<3;i++){float R=DAIS_R[i],top=DAIS_Y-STEP*i-.0125f,bot=i<2?DAIS_Y-STEP*(i+1)-.02f:-.02f;char k[32];snprintf(k,32,"ganache3.%d",i);Mesh g=cached(k,[&]{return ganacheTop(R,top,11+i*7);});
    S.add([&]{Mesh q;q.append(g,xfT(DAIS_C));Mesh disc=gridMesh(256,40,[&](float u,float v){float r=(R-.155f)*v,a=2*PI*u;return vec3(r*std::cos(a),top+.0125f-.0004f,-r*std::sin(a));},true);if(i==2||true)q.append(disc,xfT(DAIS_C));return q;}(),w.M("ganache"));
    // cake wall: sponge / cream / jam / sponge
    float H=top-bot;const float lay[6]={0,.40f,.52f,.585f,.70f,1.f};const char*mt[5]={"sponge","cream","jam","cream","sponge"};for(int l=0;l<5;l++){float y0=bot+H*lay[l],y1=bot+H*lay[l+1];bool soft=l==1||l==3||l==2;Mesh m=gridMesh(1400,soft?10:14,[&](float u,float v){float a=2*PI*u;vec3 q(std::cos(a)*R,mix(y0,y1,v),std::sin(a)*R);float b=soft?.0035f*std::sqrt(std::max(0.f,1-sqr(2*v-1)))+.0018f*fbm(q*22.f+vec3(l),2):-.0030f*(1-smooth(0,.12f,std::min(v,1-v)))+.0016f*fbm(q*40.f,3);float r=R-.004f+b;return vec3(r*std::cos(a),q.y+(v>.01f&&v<.99f?0:.0012f*fbm(vec3(a*30,l,2),2)),-r*std::sin(a));},true);Mesh t;t.append(m,xfT(DAIS_C));S.add(t,w.M(mt[l]));}
    // piped shell border at the foot of each tier
    float Rb=R+.030f,pit=.088f;int n=2*PI*Rb/pit;for(int j=0;j<n;j++){float a=2*PI*j/n;float yb=i<2?DAIS_Y-STEP*(i+1):0;vec3 c=DAIS_C+vec3(Rb*std::sin(a),yb-.001f,Rb*std::cos(a));if(c.z>DAIS_C.z&&std::fabs(c.x)<.54f)continue;vec3 z(std::cos(a),0,-std::sin(a));vec3 x(std::sin(a),0,std::cos(a));float s=.098f*(1+.07f*(h01(j,i)-.5f));S.inst((j%2)?shell:shellP,xfBasis(-x*s,vec3(0,s*.92f,0),z*s,c-z*(.5f*s)),vec4(h01(j,3),0,0,0));}}
}
// ------------------------------------------------------------------------------------------------ floor of chocolate tablets
static void tileFloor(World&w){Scene&S=w.s;const float a=.262f;Mesh t=boxMesh({0,-.04f,0},{a-.0015f,.04f,a-.0015f},.016f);int o[3]={S.object({Scene::G(t,w.M("tileDark"))}),S.object({Scene::G(t,w.M("tileMilk"))}),S.object({Scene::G(t,w.M("tileRuby"))})};
  const float RF=5.35f;Rng r(4);for(int j=-22;j<=22;j++)for(int i=-22;i<=22;i++){vec3 c((i-j)*a*1.41421f,0,(i+j)*a*1.41421f);c.z+=DAIS_C.z;float rr=length(vec2(c.x,c.z-DAIS_C.z));if(rr>RF||rr<DAIS_R[2]-.45f)continue;int k=((i+j)&1)?1:0;if(((i-j)%4==0)&&((i+j)%4==0))k=2;
      Xf X=xfT(c+vec3(0,r.f(-.0012f,.0005f),0))*xfR(normalize(vec3(r.f(-1,1),.01f,r.f(-1,1))),r.f(-.0022f,.0022f))*xfR({0,1,0},PI/4);S.inst(o[k],X,vec4(r.f(),0,0,0));}
  S.add(lathe({{1e-4f,-.075f},{RF+.2f,-.075f},{RF+.2f,-.3f},{1e-4f,-.3f}},128),w.M("chocDark"));
  Mesh rim=gridMesh(900,18,[&](float u,float v){float th=2*PI*u,b=2*PI*v;float sc=.022f*std::fabs(std::sin(th*42));float rr=RF+.20f+(.17f+sc)*std::cos(b),y=-.045f+(.085f)*std::sin(b);return vec3(rr*std::sin(th),y,DAIS_C.z+rr*std::cos(th));},true);for(auto&n:rim.N)n=-n;for(auto&f:rim.F)std::swap(f[1],f[2]);S.add(rim,w.M("biscuit"));}
// ------------------------------------------------------------------------------------------------ twisted couverture column
constexpr float COL_H=3.86f;
static float shaftR(float y){float t=sat((y-.80f)/2.36f);return .205f*(1+.10f*std::sin(PI*std::min(1.f,t*1.12f))-.16f*t);}
static float colBody(vec3 p){float r=length(vec2(p.x,p.z)),a=std::atan2(p.z,p.x);float d;
  {vec3 q=p-vec3(0,.045f,0);d=sdBox(q,{.385f,.047f,.385f},.018f);} {vec3 q=p-vec3(0,.120f,0);d=std::min(d,sdBox(q,{.345f,.035f,.345f},.016f));}
  {vec3 q=p-vec3(0,.40f,0);const float s=.095f;vec3 h(.270f,.255f,.270f);float b=sdBox(q,h,.02f); // die: raised tablet pieces
    auto cell=[&](float x,float y){float cx=(std::floor(x/(2*s)+.5f))*2*s,cy=(std::floor(y/(2*s*.88f)+.5f))*2*s*.88f;vec2 e(std::fabs(x-cx),std::fabs(y-cy));return vec2(s-e.x,s*.88f-e.y);};
    vec3 aq=vabs(q);vec2 c=aq.x>aq.z?cell(q.z,q.y):cell(q.x,q.y);float e=std::min(c.x,c.y);float rise=.021f*smooth(.004f,.030f,e);b-=rise;d=std::min(d,b*.72f);}
  {vec3 q=p-vec3(0,.690f,0);d=smin(d,sdBox(q,{.330f,.030f,.330f},.014f),.006f);}
  auto tor=[&](float y,float R,float rr){return length(vec2(r-R,p.y-y))-rr;};
  d=smin(d,tor(.745f,.225f,.036f),.012f);d=smin(d,tor(.795f,.200f,.022f),.008f);
  {float R=shaftR(p.y);float tw=a-p.y*2.55f;float c=std::cos(tw*2);float lobe=std::pow(std::fabs(c),.75f);float rs=R*(.80f+.28f*lobe);float ds=(r-rs)*.70f;ds=smax(ds,std::max(.70f-p.y,p.y-3.30f),.02f);d=smin(d,ds,.012f);}
  d=smin(d,tor(3.185f,.180f,.026f),.010f);d=smin(d,tor(3.235f,.185f,.016f),.006f);
  {float y=p.y-3.25f;float t=sat(y/.40f);float R=mix(.165f,.290f,t*t*t);d=smin(d,smax((r-R)*.8f,std::max(-y,y-.42f),.02f),.012f);} // bell
  {vec3 q=p-vec3(0,3.705f,0);d=smin(d,sdBox(q,{.345f,.040f,.345f},.018f),.01f);} {vec3 q=p-vec3(0,3.790f,0);d=std::min(d,sdBox(q,{.385f,.045f,.385f},.022f));}
  return d;}
static float acanthus(vec3 p){ // two rows of piped leaves curling away from the bell
  float a=std::atan2(p.z,p.x),r=length(vec2(p.x,p.z));float d=1e9f;for(int row=0;row<2;row++){int n=8;float off=row*PI/n;float st=2*PI/n;float k=std::floor((a-off)/st+.5f);float th=(a-off)-k*st;vec3 q(r*std::sin(th),p.y-(3.255f+.115f*row),r*std::cos(th)); // x across, z outward
    float H=.225f-.02f*row;float t=sat(q.y/H);float zc=.180f+.030f*row+.045f*t*t+.070f*std::pow(t,6.f);float wd=.066f*std::pow(std::sin(PI*mix(.20f,.93f,t)),.7f);float rib=.010f*std::fabs(std::cos(q.x/wd*2.6f));float th2=.016f*(1-.35f*t)+rib*.8f;vec3 e(std::max(0.f,std::fabs(q.x)-wd),std::max(0.f,std::max(-q.y,q.y-H)),q.z-zc+1.6f*q.x*q.x);float b=(length(e)-th2)*.62f;
    vec3 tip=q-vec3(0,H-.012f,zc+.030f);b=smin(b,(length(vec2(tip.y,tip.z))-.021f+.25f*std::fabs(tip.x)*0.5f+std::max(0.f,std::fabs(tip.x)-.040f))*.6f,.014f);d=std::min(d,b);}
  return d;}
static void columns(World&w){Scene&S=w.s;float h=gDetail<.8f?.013f:.0055f;Mesh body=cached("colbody4",[&]{return meshSDF(colBody,{-.42f,-.02f,-.42f},{.42f,COL_H+.02f,.42f},h,1.4f);});
  Mesh leaf=cached("colleaf4",[&]{return meshSDF(acanthus,{-.42f,3.20f,-.42f},{.42f,3.70f,.42f},h*.7f,1.6f);});
  Mesh drip=cached("coldrip4",[&]{DripRow D;D.N=10;D.pitch=2*PI*.19f/10;D.lo=.10f;D.hi=1.05f;D.w=.030f;D.base=.03f;D.seed=31;SDF f=[&](vec3 p){float b=colBody(p);float a=std::atan2(p.z,p.x);float s=(a+PI)*.19f,yy=3.225f-p.y,tip=0;float dd=D.d(s,yy,&tip);float t=glazeThick(dd,.017f,D.w)+.007f*std::exp(-sqr((yy-tip+.025f)/.026f))*sat(-dd/.015f);float d=smax(b-t,dd*.6f,.003f);d=std::max(d,-(b+.014f));return std::max(d,p.y-3.245f)*.72f;};return meshSDF(f,{-.32f,1.9f,-.32f},{.32f,3.27f,.32f},h*.75f,1.6f);});
  // glaze running over the abacus as well
  Mesh cap=cached("colcap4",[&]{DripRow D;D.N=26;D.pitch=.120f;D.lo=.03f;D.hi=.17f;D.w=.026f;D.base=.02f;D.seed=77;SDF f=[&](vec3 p){vec3 q=p-vec3(0,3.790f,0);float b=sdBox(q,{.385f,.045f,.385f},.022f);float H=.385f;float s=std::fabs(p.x)>std::fabs(p.z)?(p.x>0?H+p.z:5*H-p.z):(p.z>0?3*H-p.x:7*H+p.x);float yy=3.835f-p.y,tip=0;float dd=D.d(s,yy,&tip);float t=glazeThick(dd,.014f,D.w)+.006f*std::exp(-sqr((yy-tip+.02f)/.02f))*sat(-dd/.012f);float bb=yy>.09f?std::max(std::fabs(p.x),std::fabs(p.z))-H:b;float d=smax(bb-t,dd*.6f,.003f);d=std::max(d,-(bb+.014f));return d*.75f;};return meshSDF(f,{-.43f,3.62f,-.43f},{.43f,3.87f,.43f},h*.8f,1.6f);});
  int o=S.object({Scene::G(body,w.M("chocMilk")),Scene::G(leaf,w.M("chocWhite")),Scene::G(drip,w.M("ganache")),Scene::G(cap,w.M("ganache"))});
  int o2=S.object({Scene::G(body,w.M("chocDark")),Scene::G(leaf,w.M("chocRuby")),Scene::G(drip,w.M("chocWhite")),Scene::G(cap,w.M("chocWhite"))});
  const float R=4.30f;std::vector<float> az={-150,-110,-70,-30,30,70,110,150};int k=0;std::vector<vec3> top;for(float d:az){float a=d*PI/180;vec3 c=DAIS_C+vec3(R*std::sin(a),0,-R*std::cos(a));top.push_back(c);if(std::fabs(d)>140){k++;continue;}S.inst((k%2)?o2:o,xfT(c)*xfR({0,1,0},-a+PI*.5f*(k%3)),vec4(k*.13f,0,0,0));k++;}
  // arches: a fat striped rope, a clear amber cane riding on it, bead studs — all bent as if pulled warm
  auto ball=[&](const char*m){return S.object({Scene::G(icoSphere(24),w.M(m))});};int bd[6]={ball("big_rose"),ball("big_lemon"),ball("big_mint"),ball("big_soda"),ball("big_orange"),ball("big_grape")};int prl=ball("pearl");
  for(size_t i=0;i+1<top.size();i++){vec3 a=top[i]+vec3(0,COL_H+.05f,0),b=top[i+1]+vec3(0,COL_H+.05f,0);if(length(a-b)>3.2f)continue;std::vector<vec3> P,Q;float rise=1.25f;vec3 out=normalize((a+b)*.5f-(DAIS_C+vec3(0,a.y,0)));for(int j=0;j<=16;j++){float t=j/16.f,x=2*t-1;float y=rise*std::sqrt(std::max(0.f,1-x*x*.985f));P.push_back(mix(a,b,.5f+.485f*x)+vec3(0,y-.16f,0));Q.push_back(mix(a,b,.5f+.515f*x)+vec3(0,y*1.17f-.21f,0)+out*.02f);}
    S.add(rope(P,.078f,3,9,.20f,gDetail<.8f?260:700,gDetail<.8f?30:72,false,9),w.M(i%2?"stickRed":"stickPeach"));S.add(rope(Q,.052f,4,14,.16f,gDetail<.8f?260:900,gDetail<.8f?28:64),w.M(i%2?"bekko":"rose"));
    for(int j=1;j<24;j++){float t=j/24.f;vec3 q=catmull(Q,t);vec3 T=normalize(catmull(Q,std::min(1.f,t+.01f))-catmull(Q,t-.01f));vec3 n=normalize(cross(T,out));if(n.y<0)n=-n;S.inst(prl,xfT(q+n*.072f)*xfS(j%2?.030f:.020f));}
    // garland of boiled sweets
    for(int L=0;L<2;L++){int n=30-6*L;float sag=.78f-.40f*L;for(int j=1;j<n;j++){float t=j/float(n),x=2*t-1;vec3 q=mix(a,b,.5f+.46f*x)+vec3(0,-.12f-sag*(1-x*x)+.10f*L,0)-out*.05f;float r=.030f+.012f*h01(j,i);if(j%5==0)r*=1.35f;S.inst(j%2?bd[(j*7+i*3+L)%6]:prl,xfT(q)*xfR({0,0,1},h01(j,9)*3)*xfS(vec3(r,r*(j%2?1.f:.7f),r)*(j%2?1.f:.62f)));}}}
}
// ------------------------------------------------------------------------------------------------ throne
static void throne(World&w){Scene&S=w.s;Xf X=xfT({.66f,DAIS_Y,-1.72f})*xfR({0,1,0},-6*PI/180)*xfS(.85f);
  auto backShape=[](float x,float y){x=std::fabs(x);float w=.335f+.05f*smooth(.6f,1.5f,y);float d=std::max(x-w,-(y-.05f));float top=1.52f+.16f*std::cos(std::min(PI,x/w*PI*1.0f))+.05f*gauss(x-.30f,.07f);return smax(d,y-top,.08f);}; // 2-D outline
  SDF f=[&](vec3 p){float x=std::fabs(p.x);float lean=.10f*smooth(.45f,1.6f,p.y);float z=p.z+.30f+lean;float o=backShape(p.x,p.y);float d=smax(o,std::fabs(z)-.034f,.016f);
    float fr=length(vec2(o+.012f,z-.030f))-.030f;d=smin(d,fr,.012f);float fr2=length(vec2(o+.075f,z-.034f))-.010f;d=smin(d,fr2,.006f); // mouldings
    for(int s=0;s<1;s++){vec3 q(x-.235f,p.y-1.60f,z);float a=std::atan2(q.y,q.x),r=length(vec2(q.x,q.y));for(int k=0;k<2;k++){float rr=.022f+.0125f*(a+PI+2*PI*k)/PI*1.4f;d=smin(d,length(vec2(r-rr,q.z*.8f))-.0165f,.008f);}} // scrolls on the shoulders
    d=smin(d,sdBox(p-vec3(0,.40f,.02f),{.365f,.055f,.330f},.03f),.02f);{vec3 q(p.x,p.y-.335f,p.z-.02f);float sc=.022f*std::fabs(std::sin(p.x*26));d=smin(d,sdBox(q,{.345f,.045f+sc,.310f},.02f)*.8f,.012f);}
    {vec3 q(x-.300f,p.y,p.z-.270f);float t=sat(p.y/.34f);float r=.030f+.030f*t*t+.020f*gauss(t-.10f,.10f);d=smin(d,(length(vec2(q.x+.02f*std::sin(t*PI),q.z-.03f*std::sin(t*PI)))-r)*.8f+std::max(0.f,p.y-.36f),.02f);} // cabriole legs
    {vec3 q(x-.300f,p.y,p.z+.250f);d=smin(d,sdCap(q,{0,.02f,-.03f},{0,.36f,0},.034f,.044f),.02f);}
    {vec3 q(x-.355f,p.y,p.z);d=smin(d,sdCap(q,{0,.42f,.25f},{.01f,.66f,.27f},.030f,.026f),.02f);d=smin(d,sdCap(q,{0,.70f,-.28f},{.01f,.675f,.27f},.034f,.036f),.02f);vec2 e(p.y-.635f,p.z-.300f);float a=std::atan2(e.x,e.y),r=length(e);float rr=.020f+.024f*(a+PI)/PI;d=smin(d,length(vec2(r-rr,q.x*.7f))-.020f,.012f);}
    return d*.9f;};
  Mesh m=cached("throne3",[&]{return meshSDF(f,{-.50f,-.02f,-.55f},{.50f,1.82f,.42f},gDetail<.8f?.012f:.005f,1.4f);});Mesh a;a.append(m,X);S.add(a,w.M("chocDark"));
  auto tuft=[](float u,float v){float a=u/.115f,b=v/.115f;float s=a+b,t=a-b;float cs=std::fabs(std::sin(s*PI*.5f)),ct=std::fabs(std::sin(t*PI*.5f));return std::pow(cs*ct,.42f);}; // diamond quilting
  SDF cu=[&](vec3 p){float lean=.10f*smooth(.45f,1.6f,p.y);float z=p.z+.30f+lean-.030f;float o=backShape(p.x,p.y)+.098f;float h=.060f*tuft(p.x,p.y-.9f)*smooth(0,-.05f,o)+.016f;float d=smax(o,std::fabs(z)-h,.02f);d=std::max(d,.50f-p.y);vec3 q=p-vec3(0,.485f,.035f);float sb=sdBox(q,{.310f,.045f,.265f},.040f)-.022f*tuft(p.x,p.z)*smooth(.02f,.05f,q.y);d=std::min(d,sb);return d*.62f;};
  Mesh c=cached("cushion3",[&]{return meshSDF(cu,{-.44f,.40f,-.52f},{.44f,1.72f,.36f},gDetail<.8f?.011f:.005f,1.7f);});Mesh b;b.append(c,X);S.add(b,w.M("icingBerry"));
  Spheres st,go;for(int j=0;j<7;j++)for(int i=-3;i<=3;i++){float x=(i+(j&1)*.5f)*.115f*1.0f*2*.5f;float y=.9f+(j-2)*.115f;y=.9f+(j-3)*.115f;x=((j&1)?(i+.0f)*.23f+.115f:i*.23f);float o=backShape(x,y)+.098f;if(o>-.05f||y<.56f)continue;float lean=.10f*smooth(.45f,1.6f,y);st.P.push_back(vec4(X.pt({x,y,-.30f-lean+.030f+.022f}),.0135f));}
  for(int j=0;j<=60;j++){} S.add(st,w.M("pearl"));
  // sweets crowning the back
  int b1=S.object({Scene::G(icoSphere(32),w.M("big_cherry"))}),b2=S.object({Scene::G(icoSphere(32),w.M("big_honey"))});S.inst(b1,X*xfT({0,1.745f,-.385f})*xfS(.058f));for(int s=-1;s<=1;s+=2){S.inst(b2,X*xfT({s*.335f,1.665f,-.385f})*xfS(.038f));}}
// ------------------------------------------------------------------------------------------------ strawberry-jelly carpet over the steps
static void carpet(World&w){Scene&S=w.s;const float W=.52f;std::vector<vec2> pr;/*(r,y)*/pr.push_back({.95f,DAIS_Y});for(int i=0;i<3;i++){float y=DAIS_Y-STEP*i,R=DAIS_R[i]+.012f;pr.push_back({R-.10f,y+.001f});pr.push_back({R-.020f,y});pr.push_back({R+.016f,y-.030f});pr.push_back({R+.022f,y-.080f});pr.push_back({R+.030f,y-STEP+.035f});pr.push_back({R+.075f,y-STEP+.002f});pr.push_back({R+.14f,y-STEP});}
  for(float r=2.95f;r<8.f;r+=.25f)pr.push_back({r,0});
  auto at=[&](float t,float x){std::vector<vec3> q;for(auto&p:pr)q.push_back({p.x,p.y,0});vec3 a=catmull(q,t);float xx=x;return vec3(xx,a.y,DAIS_C.z+std::sqrt(std::max(.01f,a.x*a.x-xx*xx)));};
  auto slab=[&](float hw,float y0,float y1,float wob){int nu=gDetail<.8f?260:700;const int K=64;Mesh m;float along=0;vec3 lastC;for(int i=0;i<=nu;i++){float t=i/float(nu);{vec3 c0=at(t,0);if(i)along+=length(c0-lastC);lastC=c0;}for(int k=0;k<K;k++){float a=2*PI*k/K;float c=std::cos(a),s=std::sin(a);float ex=.22f;float X=hw*(std::fabs(c)>1e-6f?std::copysign(std::pow(std::fabs(c),ex),c):0);float Y=std::copysign(std::pow(std::fabs(s),.55f),s);/*superellipse*/float w0=wob*fbm(vec3(t*60,c*1.5f,3),2)*std::fabs(c);float x=X+w0;vec3 p=at(t,x),q=at(std::min(1.f,t+.002f),x);vec3 T=q-p;if(length2(T)<1e-12f)T=vec3(0,0,1);T=normalize(vec3(0,T.y,T.z));vec3 n(0,T.z,-T.y);float th=mix(y0,y1,.5f+.5f*Y);m.P.push_back(p+n*(th+.004f*wob*40*fbm(vec3(x*3,t*50,7),2)*(Y>0)));m.UV.push_back({x,along});}}
      for(int i=0;i<nu;i++)for(int k=0;k<K;k++){int k1=(k+1)%K;m.quad(i*K+k,(i+1)*K+k,(i+1)*K+k1,i*K+k1);}m.normals();vec3 c=m.P[K*(nu/2)+K/4]-m.P[K*(nu/2)+3*K/4];if(dot(c,m.N[K*(nu/2)+K/4])<0){for(auto&f:m.F)std::swap(f[1],f[2]);m.normals();}return m;};
  S.add(slab(W*.985f,.0005f,.008f,.0f),w.M("icingPink"));S.add(slab(W,.0085f,.044f,.006f),w.M("jelly"));
  Spheres pe;for(int s=-1;s<=1;s+=2)for(int i=0;i<900;i++){float t=i/900.f;vec3 p=at(t,s*(W+.018f));if(pe.P.size()&&length(p-pe.P.back().xyz())<(pe.P.size()%2?.026f:.026f))continue;float r=pe.P.size()%2?.0145f:.0095f;pe.P.push_back(vec4(p+vec3(0,r,0),r));}S.add(pe,w.M("pearl"));}
void buildPalace(World&w){dais(w);tileFloor(w);columns(w);throne(w);carpet(w);}
