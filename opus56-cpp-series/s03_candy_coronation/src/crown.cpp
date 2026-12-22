// crown.cpp — the melting crown: pulled-sugar scrolls, flames and vines fused as one SDF body, sagging and dripping onto the hair and into her palm
#include "world.h"
#include "crown.h"
#include "bodysdf.h"
const float VINE_TH=50*PI/180; // front-left of her head
CrownFrame crownFrame(Human&H){H.solve();Xf hd=H.world*H.B[H.b("head")].G;extern vec3 gHeadShift;Xf L=xfT(vec3(0,7.55f,.36f)-gHeadShift)*xfR({1,0,0},-7*PI/180)*xfS(10.f);CrownFrame c;c.X=hd*L;c.I=xfInv(c.X);return c;}
static const std::vector<vec3> VINE={{.092f,-.002f,0},{.098f,.030f,.004f},{.112f,.060f,.006f},{.139f,.080f,.003f},{.172f,.078f,-.002f},{.196f,.054f,-.004f},{.204f,.022f,-.002f}}; // (radius, height, sideways)
static vec3 radial(float th,vec3 q){return vec3(std::sin(th)*q.x+std::cos(th)*q.z,q.y,std::cos(th)*q.x-std::sin(th)*q.z);}
vec3 vineTipLocal(){return radial(VINE_TH,VINE.back());}
namespace {
struct Rod{std::vector<vec4> p;vec3 lo,hi;void fin(){lo=vec3(1e9f);hi=vec3(-1e9f);for(auto&q:p){lo=vmin(lo,q.xyz()-vec3(q.w));hi=vmax(hi,q.xyz()+vec3(q.w));}}
  float box(vec3 q)const{vec3 d=vmax(vmax(lo-q,q-hi),vec3(0));return length(d);}
  float d(vec3 q)const{float r=1e9f;for(size_t i=0;i+1<p.size();i++)r=std::min(r,sdCap(q,p[i].xyz(),p[i+1].xyz(),p[i].w,p[i+1].w));return r;}};
Rod rod(const std::vector<vec3>&k,int n,const std::function<float(float)>&r){Rod o;for(int i=0;i<=n;i++){float t=i/float(n);o.p.push_back(vec4(catmull(k,t),r(t)));}o.fin();return o;}
}
void buildCrown(World&w){Scene&S=w.s;Human&H=princess().H;CrownFrame cf=crownFrame(H);const VoxSDF&F=bodyField();const int U=8;const float WD=2*PI/U;
  // hair surface seen from the crown axis: radius where the scalp distance reaches the hair thickness, table over (theta, y)
  const int NT=96,NY=40;const float Y0=-.135f,Y1=.012f;std::vector<float> R(NT*NY);const float lift=.0205f;
  for(int j=0;j<NY;j++)for(int i=0;i<NT;i++){float th=2*PI*i/NT,y=mix(Y0,Y1,j/float(NY-1));float r=.17f;for(int k=0;k<200&&r>.05f;k++){float d=F(cf.X.pt({std::sin(th)*r,y,std::cos(th)*r}))-lift;if(d<.0004f)break;r-=std::max(.0004f,d*.7f);}R[j*NT+i]=r;}
  for(auto&r:R)r=smax(r,.0735f,.012f);for(int it=0;it<3;it++){auto q=R;for(int j=0;j<NY;j++)for(int i=0;i<NT;i++)R[j*NT+i]=.25f*q[j*NT+(i+NT-1)%NT]+.5f*q[j*NT+i]+.25f*q[j*NT+(i+1)%NT];}
  auto rad=[&](float th,float y){float a=fract(th/(2*PI))*NT,b=clampf((y-Y0)/(Y1-Y0),0,1)*(NY-1);int i=(int)a%NT,j=std::min(NY-2,(int)b);float u=a-(int)a,v=b-j;auto G=[&](int x,int z){return R[z*NT+x%NT];};return mix(mix(G(i,j),G(i+1,j),u),mix(G(i,j+1),G(i+1,j+1),u),v);};
  auto ring=[&](float th){return rad(th,0);};printf("crown ring radius front %.3f side %.3f back %.3f\n",ring(0),ring(PI/2),ring(PI));
  // --- motif in unrolled coordinates (s along the ring, y up, rho outwards) ---
  auto R1=[](float a,float b){return [=](float t){return mix(a,b,t);};};
  std::vector<Rod> mot;for(int m=-1;m<=1;m+=2){auto M=[&](std::vector<vec3> k){for(auto&q:k)q.x*=m;return k;};
    mot.push_back(rod(M({{.002f,.003f,0},{.0135f,.0085f,.0006f},{.0235f,.0205f,.0012f},{.0225f,.0345f,.0014f},{.0125f,.0410f,.0016f},{.0050f,.0345f,.0022f},{.0085f,.0270f,.0028f},{.0135f,.0295f,.0030f}}),26,R1(.0033f,.0019f)));
    mot.push_back(rod(M({{.0225f,.0300f,.0012f},{.0275f,.0375f,.0016f},{.0262f,.0460f,.0022f},{.0205f,.0465f,.0026f},{.0208f,.0412f,.0030f}}),14,R1(.0024f,.0014f)));}
  mot.push_back(rod({{0,.002f,0},{0,.022f,.0008f},{0,.044f,.0012f}},8,R1(.0032f,.0024f)));
  Rod stalk=rod({{0,.002f,0},{0,.0125f,.0006f},{0,.0215f,.0012f}},6,R1(.0026f,.0016f));
  auto hgt=[&](int u){float a=std::fabs(u<=U/2?u:u-U)*WD;return 1.34f-.10f*sat(a/PI*2)-.16f*smooth(1.f,3.f,a);}; // front flames are taller
  auto flare=[](float y){return .10f*y+1.5f*y*y;};
  struct Drip{float th,len,r,b;};std::vector<Drip> dr;{Rng r(17);for(int i=0;i<30;i++){float th=(i+r.f(-.32f,.32f))*2*PI/30;float f=.35f+.65f*sqr(r.f());float side=.75f+.45f*std::cos(th-VINE_TH);dr.push_back({th,std::clamp(.034f*f*side,.005f,.044f),r.f(.0016f,.0023f),r.f(.0024f,.0034f)});}
    // a few have already run far down over the hair at the temples
    for(auto&q:{vec3(44,.074f,.0024f),vec3(57,.106f,.0027f),vec3(73,.060f,.0022f),vec3(-41,.058f,.0022f),vec3(-54,.088f,.0025f),vec3(-71,.066f,.0022f)})dr.push_back({q.x*PI/180,q.y,q.z,q.z*1.65f});}
  // --- vines: one has melted and strings down into her palm, its twin still holds its curl ---
  std::vector<vec3> v1;for(auto&q:VINE)v1.push_back(radial(VINE_TH,q));v1[0]=radial(VINE_TH,{ring(VINE_TH),.0f,0});v1[1]=radial(VINE_TH,{ring(VINE_TH)+.006f,.030f,.004f});
  Rod vine=rod(v1,44,[](float t){return mix(.0040f,.0024f,smooth(0,.8f,t))+.0022f*gauss(t-1.f,.045f);});
  float t2=-58*PI/180;std::vector<vec3> k2={{ring(t2),0,0},{ring(t2)+.007f,.030f,-.004f},{.108f,.056f,-.007f},{.124f,.068f,-.006f},{.139f,.060f,-.002f},{.139f,.046f,.002f},{.128f,.042f,.004f},{.123f,.050f,.005f},{.130f,.055f,.005f}};for(auto&q:k2)q=radial(t2,q);Rod vine2=rod(k2,48,[](float t){return mix(.0038f,.0015f,t);});
  std::vector<Rod> side;auto twig=[&](float th,std::vector<vec3> k,float a,float b){for(auto&q:k)q=radial(th,q);side.push_back(rod(k,18,[=](float t){return mix(a,b,t);}));};
  twig(VINE_TH,{{.108f,.054f,.005f},{.122f,.050f,.016f},{.136f,.052f,.021f},{.143f,.044f,.018f},{.136f,.038f,.014f}},.0023f,.0013f);twig(VINE_TH,{{.150f,.081f,.002f},{.160f,.094f,-.007f},{.171f,.096f,-.013f},{.174f,.088f,-.014f},{.168f,.085f,-.012f}},.0021f,.0012f);twig(t2,{{.110f,.052f,-.006f},{.124f,.046f,-.016f},{.136f,.049f,-.020f},{.140f,.041f,-.017f},{.133f,.036f,-.013f}},.0022f,.0012f);
  // pulled-sugar leaves: thin curved blades with a midrib
  struct Leaf{Xf I;float L;};std::vector<Leaf> lv;auto leaf=[&](float th,vec3 at,vec3 dir,vec3 nrm,float L){vec3 z=normalize(radial(th,dir)),n=radial(th,nrm);n=normalize(n-z*dot(n,z));vec3 x=cross(n,z);lv.push_back({xfInv(xfBasis(x,n,z,radial(th,at))),L});};
  leaf(VINE_TH,{.108f,.056f,.006f},{.45f,.75f,.62f},{-.6f,.8f,0},.030f);leaf(VINE_TH,{.126f,.073f,.004f},{.35f,.80f,-.55f},{-.5f,.8f,.2f},.034f);leaf(VINE_TH,{.158f,.081f,.0f},{.75f,.45f,.60f},{-.2f,1,0},.032f);leaf(VINE_TH,{.186f,.067f,-.003f},{.80f,.05f,-.60f},{.3f,1,0},.027f);
  leaf(t2,{.104f,.050f,-.006f},{.40f,.70f,-.62f},{-.6f,.8f,0},.030f);leaf(t2,{.116f,.064f,-.006f},{.30f,.85f,.50f},{-.5f,.8f,-.2f},.032f);leaf(t2,{.136f,.063f,-.003f},{.80f,.40f,-.45f},{-.2f,1,0},.025f);
  auto leafD=[&](const Leaf&l,vec3 p){vec3 q=l.I.pt(p);float t=q.z/l.L;if(t<-.3f||t>1.35f||std::fabs(q.x)>.4f*l.L||std::fabs(q.y)>.4f*l.L)return length(vmax(vabs(q-vec3(0,0,.5f*l.L))-vec3(.2f,.25f,.55f)*l.L,vec3(0)))+.02f*l.L;float tt=sat(t);float wd=l.L*.235f*std::pow(std::sin(PI*std::pow(mix(.05f,.985f,tt),.78f)),.75f);float y=q.y-l.L*(.16f*tt*tt-.30f*std::pow(tt,4.f))-.9f*q.x*q.x/l.L*1.2f;float th=.00085f+.0011f*std::exp(-sqr(q.x/.0016f))*(1-tt);vec3 e(std::max(0.f,std::fabs(q.x)-wd),std::max(0.f,std::fabs(y)-.0002f),std::max(0.f,std::fabs(q.z-l.L*.5f)-l.L*.5f));return (length(e)-th)*.75f;};
  // --- syrup string: beaded thread to the palm (vertical in world space) ---
  vec3 tipW=cf.X.pt(vineTipLocal()),pal=palmPoint();std::vector<vec4> th;{float L=tipW.y-pal.y;int n=120;Rng r(5);std::vector<vec3> bd={{.13f,.0022f,.016f},{.335f,.0013f,.010f},{.58f,.0034f,.018f},{.80f,.0012f,.010f}};for(int i=0;i<=n;i++){float t=i/float(n);float rr=.00078f+.0021f*std::exp(-t*L/.012f)+.0024f*std::exp(-(1-t)*L/.007f);for(auto&b:bd){float u=(t-b.x)*L/b.z;rr+=b.y*std::exp(-u*u*(u<0?1.6f:4.5f));}th.push_back(vec4(tipW.x+.0009f*std::sin(t*7),mix(tipW.y,pal.y,t),tipW.z+.0009f*std::cos(t*6),rr));}}
  float thLo=pal.y-.02f;
  SDF f=[&](vec3 p)->float{ // world space
    float dt=1e9f;{float hx=length(vec2(p.x-tipW.x,p.z-tipW.z));if(p.y<tipW.y+.02f){float L=tipW.y-pal.y;int c=clampf((tipW.y-p.y)/L,0,1)*120;if(p.y>pal.y-.01f&&hx<.05f){for(int i=std::max(0,c-6);i<std::min(120,c+6);i++)dt=std::min(dt,sdCap(p,th[i].xyz(),th[i+1].xyz(),th[i].w,th[i+1].w));}else dt=std::max(hx-.006f,pal.y-p.y-.01f)*.7f;}
      }
    vec3 l=cf.I.pt(p);float r=length(vec2(l.x,l.z));if(length(l-vec3(0,.02f,0))>.30f)return std::min(dt,length(l-vec3(0,.02f,0))-.26f);
    float t=std::atan2(l.x,l.z);float R0=rad(t,l.y);float d=1e9f;
    if(r>.03f){float R=ring(t);float y=l.y;float yy=std::max(0.f,y);float rho=r-(y>=0?R:R0)-flare(yy);
      float wv=.0022f*noise(vec3(std::sin(t)*4,std::cos(t)*4,2))+.0012f*noise(vec3(std::sin(t)*11,std::cos(t)*11,5));
      {vec3 q(0,y-.0005f,rho);float hy=.0068f+wv;vec3 a=vabs(q)-vec3(0,hy-.0030f,.0004f);d=length(vec3(0,std::max(0.f,a.y),std::max(0.f,a.z)))-.0031f;d=smin(d,length(vec2(y-.0066f,rho-.0008f))-.0024f,.0015f);}
      int u0=(int)std::floor(t/WD+.5f);for(int k=u0-1;k<=u0+1;k++){int u=(k%U+U)%U;float a=t-k*WD;while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;float s=a*(R+flare(yy)*.6f);if(std::fabs(s)>.05f)continue;float h=hgt(u);vec3 q=vec3(s,y,rho)/h;float sag=.0035f*noise(vec3(k*3.1f,q.y*30,1))*smooth(.015f,.05f,q.y);q.x+=sag;
        float m=1e9f;for(auto&o:mot)if(o.box(q)<std::min(m,.02f))m=smin(m,o.d(q),.0012f);
        vec3 fl=q-vec3(0,.0555f,.0024f);float bend=.0014f*std::sin(q.y*70+k);fl.x-=bend;float ty=sat((fl.y+.014f)/.030f);m=smin(m,(length(fl*vec3(1,.46f,1.45f))-.0068f*std::sqrt(std::max(0.f,1-ty*.55f)))*.6f,.002f);d=smin(d,m*h*.92f,.0022f);
        float s2=s-.5f*WD*R*(1);for(int e=0;e<2;e++){float sx=e?s+.5f*WD*R:s2;vec3 b(sx,y,rho);if(std::fabs(sx)<.02f){float g=smin(stalk.d(b),length(b-vec3(0,.0255f,.0020f))-.0046f,.001f);d=smin(d,g,.0018f);}}}
      if(y<.012f)for(auto&D:dr){float a=t-D.th;while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;float s=a*r;if(std::fabs(s)>.02f)continue;float wob=.0009f*std::sin(y*160+D.th*9);vec3 q(s+wob*smooth(0,-.01f,y),y,rho+.0004f);float e=sdCap(q,{0,-.002f,0},{0,-D.len,0},D.r*1.35f,D.r*(D.len>.05f?.62f:.72f));vec3 bb=q-vec3(0,-D.len,.0003f);bb.y*=bb.y>0?.55f:.95f;e=smin(e,length(bb)-D.b,.0022f);d=smin(d,e,.0034f);}
      d*=.92f;}
    for(auto*o:{&vine,&vine2})if(o->box(l)<.03f)d=smin(d,o->d(l),.0024f);else d=std::min(d,o->box(l)*.9f+.002f);for(auto&o:side)if(o.box(l)<.03f)d=smin(d,o.d(l),.0018f);for(auto&o:lv)d=smin(d,leafD(o,l),.0016f);
    return smin(d,dt,.0015f);};
  Mesh m=cached("crown8",[&]{vec3 c=cf.X.pt({0,.02f,0});vec3 lo=vmin(c-vec3(.175f,.13f,.16f),vec3(pal.x-.04f,thLo,pal.z-.04f)),hi=vmax(c+vec3(.24f,.13f,.24f),tipW+vec3(.03f));Mesh q=meshSDF(f,lo,hi,gDetail<.8f?.00100f:.00050f,1.0f);return q;});
  S.add(m,w.M("bekko"));
  // the pool in the hollow of the palm: a shallow dome that has spread between the fingers, with the thread folding into a small coil on top
  SDF fp=[&](vec3 p)->float{vec3 q=p-pal;float an=std::atan2(q.z,q.x),pr=.0158f+.0042f*noise(vec3(std::cos(an)*1.1f,std::sin(an)*1.1f,3));float d=sdEll(q,vec3(0,-.0004f,0),{pr,.0044f,pr*1.12f});
    float hx=length(vec2(q.x,q.z));for(int k=0;k<2;k++){float R=.0040f-.0014f*k,y=.0038f+.0014f*k;d=smin(d,length(vec2(length(vec2(q.x-.0004f*k,q.z+.0003f))-R,q.y-y))-.00125f,.0013f);}
    float y=q.y-.004f;if(y>-.004f&&y<.030f)d=smin(d,(hx-(.00078f+.0021f*std::exp(-std::max(0.f,y)/.0045f)))*.8f,.0022f);return std::max(d,q.y-.013f)*.9f;};
  S.add(cached("palmpool1",[&]{return meshSDF(fp,pal-vec3(.026f,.008f,.028f),pal+vec3(.026f,.016f,.028f),.00028f,1.f);}),w.M("palmSyrup"));
  // jewels: fruit-drop cabochons set in the band, sugar pearls on the stalks and flames, tiny air bubbles trapped in the candy
  Mesh cab=lathe({{1e-5f,-.35f},{.62f,-.33f},{.92f,-.20f},{1.f,0},{.93f,.30f},{.72f,.56f},{.40f,.72f},{1e-5f,.78f}},48);const char*jm[4]={"rose","mint","cherry","grape"};std::vector<int> oj;for(auto n:jm)oj.push_back(S.object({Scene::G(cab,w.M(n))}));Spheres pr,bub;
  auto place=[&](float th,float y,float rho){float R=ring(th)+flare(std::max(0.f,y))+rho;return cf.X.pt({std::sin(th)*R,y,std::cos(th)*R});};
  for(int u=0;u<U;u++){float th=u*WD;float h=hgt(u);vec3 n=normalize(cf.X.vec({std::sin(th),.12f,std::cos(th)}));vec3 up=normalize(cf.X.vec({0,1,0}));up=normalize(up-n*dot(up,n));vec3 x=cross(n,up);float k=u==0?1.25f:1.f;S.inst(oj[u==0?0:(u%4)],xfBasis(x*(.0068f*k),n*.0062f,-up*(.0082f*k),place(th,.0012f,.0026f)));
    pr.P.push_back(vec4(place(th,.0690f*h,.0012f),.0036f*h));for(int s=-1;s<=1;s+=2){pr.P.push_back(vec4(place(th+s*.020f/.09f,.0010f,.0034f),.0021f));pr.P.push_back(vec4(place(th+s*.0265f/.09f,.0010f,.0032f),.0016f));}}
  Rng rb(3);for(int i=0;i<260;i++){float th=rb.f(-PI,PI),y=rb.f(-.005f,.0065f);bub.P.push_back(vec4(place(th,y,rb.f(-.0016f,.0016f)),rb.f(.00012f,.00042f)));}
  S.add(pr,w.M("pearl"));S.add(bub,w.M("bubble"));}
