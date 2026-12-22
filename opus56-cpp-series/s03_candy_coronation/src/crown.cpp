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
struct Rod{std::vector<vec4> p;vec3 lo,hi;struct Ch{vec3 lo,hi;int a,b;};std::vector<Ch> ch; // fine polyline of round cones, boxed in runs of eight
  void fin(){lo=vec3(1e9f);hi=vec3(-1e9f);ch.clear();for(auto&q:p){lo=vmin(lo,q.xyz()-vec3(q.w));hi=vmax(hi,q.xyz()+vec3(q.w));}
    for(int a=0;a+1<(int)p.size();a+=8){Ch c{vec3(1e9f),vec3(-1e9f),a,std::min<int>(a+8,(int)p.size()-1)};for(int i=c.a;i<=c.b;i++){c.lo=vmin(c.lo,p[i].xyz()-vec3(p[i].w));c.hi=vmax(c.hi,p[i].xyz()+vec3(p[i].w));}ch.push_back(c);}}
  static float bx(vec3 q,vec3 l,vec3 h){return length(vmax(vmax(l-q,q-h),vec3(0)));}
  float box(vec3 q)const{return bx(q,lo,hi);}
  float d(vec3 q)const{float r=1e9f;for(auto&c:ch)if(bx(q,c.lo,c.hi)<r)for(int i=c.a;i<c.b;i++)r=std::min(r,sdCap(q,p[i].xyz(),p[i+1].xyz(),p[i].w,p[i+1].w));return r;}};
// a pulled-sugar scroll: a soft stem that runs into a logarithmic spiral (centre c, first radius a, turning towards b) and closes in a round bead
Rod scroll(vec3 p0,vec3 t0,vec3 c,vec3 a,vec3 b,float k,float turns,float lift,float r0,float r1,float bead,float stemPull=.9f){std::vector<vec3> q;vec3 n=normalize(cross(a,b));float ra=length(a);vec3 A=a/ra,B=normalize(b-A*dot(b,A));
  vec3 S=c+a,T=normalize(B-A*k);float L=length(S-p0);vec3 p1=p0+t0,p2=S-T*(L*.42f*stemPull);for(int i=0;i<60;i++){float t=i/60.f,u=1-t;q.push_back(p0*(u*u*u)+p1*(3*u*u*t)+p2*(3*u*t*t)+S*(t*t*t));}
  float E=turns*2*PI;int N=int(turns*90);for(int i=0;i<=N;i++){float f=E*i/N,r=ra*std::exp(-k*f);q.push_back(c+(A*std::cos(f)+B*std::sin(f))*r+n*(lift*smooth(0,1.f,i/float(N))));}
  std::vector<float> l={0};for(size_t i=1;i<q.size();i++)l.push_back(l.back()+length(q[i]-q[i-1]));int M=std::max(24,int(l.back()/.00045f));Rod o;size_t j=1;
  for(int i=0;i<=M;i++){float s=l.back()*i/M;while(j+1<q.size()&&l[j]<s)j++;float u=sat((s-l[j-1])/std::max(1e-9f,l[j]-l[j-1])),t=i/float(M);o.p.push_back(vec4(mix(q[j-1],q[j],u),mix(r0,r1,t)+(bead-r1)*std::exp(-sqr((l.back()-s)/(bead*.9f)))));}o.fin();return o;}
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
    (void)M;vec3 sx(m,0,0);auto V=[&](float x,float y,float z){return vec3(x*m,y,z);};
    mot.push_back(scroll(V(.002f,.003f,0),V(.0130f,.0035f,.0004f),V(.0138f,.0318f,.0014f),V(.0102f,0,0),V(0,.0102f,0),.165f,1.20f,m*.0030f,.0034f,.0014f,.0021f));
    mot.push_back(scroll(V(.0222f,.0290f,.0012f),V(.0030f,.0045f,.0003f),V(.0208f,.0472f,.0020f),V(.0057f,0,0),V(0,.0057f,0),.165f,.84f,m*.0016f,.0025f,.0013f,.0018f));}
  mot.push_back(rod({{0,.002f,0},{0,.022f,.0008f},{0,.044f,.0012f}},8,R1(.0032f,.0024f)));
  Rod stalk=rod({{0,.002f,0},{0,.0125f,.0006f},{0,.0215f,.0012f}},6,R1(.0026f,.0016f));
  auto hgt=[&](int u){float a=std::fabs(u<=U/2?u:u-U)*WD;return 1.34f-.10f*sat(a/PI*2)-.16f*smooth(1.f,3.f,a);}; // front flames are taller
  auto flare=[](float y){return .10f*y+1.5f*y*y;};
  struct Drip{float th,len,r,b;};std::vector<Drip> dr;{Rng r(17);for(int i=0;i<30;i++){float th=(i+r.f(-.32f,.32f))*2*PI/30;float f=.35f+.65f*sqr(r.f());float side=.75f+.45f*std::cos(th-VINE_TH);dr.push_back({th,std::clamp(.034f*f*side,.005f,.044f),r.f(.0016f,.0023f),r.f(.0024f,.0034f)});}
    // a few have already run far down over the hair at the temples
    for(auto&q:{vec3(44,.074f,.0024f),vec3(57,.106f,.0027f),vec3(73,.060f,.0022f),vec3(-41,.058f,.0022f),vec3(-54,.088f,.0025f),vec3(-71,.066f,.0022f)})dr.push_back({q.x*PI/180,q.y,q.z,q.z*1.65f});}
  // --- vines: one has melted and strings down into her palm, its twin still holds its curl ---
  std::vector<vec3> v1;for(auto&q:VINE)v1.push_back(radial(VINE_TH,q));v1[0]=radial(VINE_TH,{ring(VINE_TH),.0f,0});v1[1]=radial(VINE_TH,{ring(VINE_TH)+.006f,.030f,.004f});
  Rod vine=rod(v1,220,[](float t){return mix(.0040f,.0024f,smooth(0,.8f,t))+.0022f*gauss(t-1.f,.045f);});
  float t2=-58*PI/180;Rod vine2;{ // stem along the ring's outside, then a full curl
    std::vector<vec3> k2={{ring(t2),0,0},{ring(t2)+.007f,.030f,-.004f},{.106f,.054f,-.007f},{.121f,.0665f,-.0065f},{.1355f,.0655f,-.0045f}};for(auto&q:k2)q=radial(t2,q);Rod a=rod(k2,120,[](float t){return mix(.0038f,.0026f,t);});vec3 e=a.p.back().xyz(),tn=normalize(e-a.p[a.p.size()-4].xyz()),dn=normalize(radial(t2,{-.40f,-1,.12f}));dn=normalize(dn-tn*dot(dn,tn));
    float R=.0112f;Rod c=scroll(e,tn*.0008f,e+dn*R+tn*.0018f,dn*-R,tn*R,.150f,1.32f,.0050f,.0026f,.0013f,.0021f,.5f);vine2=a;for(size_t i=1;i<c.p.size();i++)vine2.p.push_back(c.p[i]);vine2.fin();}
  std::vector<Rod> side; // tendrils: wiry shoots that end in a small curl
  auto twig=[&](float th,vec3 p0,vec3 t0,vec3 c,vec3 a,vec3 b,float turns,float lift,float r0,float r1){side.push_back(scroll(radial(th,p0),radial(th,t0),radial(th,c),radial(th,a),radial(th,b),.17f,turns,lift,r0,r1,r1*1.55f));};
  twig(VINE_TH,{.107f,.053f,.005f},{.010f,-.003f,.007f},{.1370f,.0440f,.019f},{.0010f,.0078f,.0004f},{.0078f,-.0010f,-.0012f},1.15f,.0030f,.0022f,.0011f);
  twig(VINE_TH,{.150f,.081f,.002f},{.004f,.007f,-.005f},{.1705f,.0935f,-.0125f},{-.0012f,.0066f,-.0006f},{.0066f,.0012f,-.0010f},1.12f,.0026f,.0020f,.0010f);
  twig(t2,{.109f,.0515f,-.006f},{.009f,-.003f,-.008f},{.1345f,.0415f,-.0185f},{.0010f,.0074f,-.0004f},{.0074f,-.0010f,.0012f},1.15f,-.0030f,.0021f,.0010f);
  // pulled-sugar leaves: thin curved blades with a midrib
  struct Leaf{Xf I;float L;};std::vector<Leaf> lv;auto leaf=[&](float th,vec3 at,vec3 dir,vec3 nrm,float L){vec3 z=normalize(radial(th,dir)),n=radial(th,nrm);n=normalize(n-z*dot(n,z));vec3 x=cross(n,z);lv.push_back({xfInv(xfBasis(x,n,z,radial(th,at))),L});};
  leaf(VINE_TH,{.108f,.056f,.006f},{.45f,.75f,.62f},{-.6f,.8f,0},.030f);leaf(VINE_TH,{.126f,.073f,.004f},{.35f,.80f,-.55f},{-.5f,.8f,.2f},.034f);leaf(VINE_TH,{.158f,.081f,.0f},{.75f,.45f,.60f},{-.2f,1,0},.032f);leaf(VINE_TH,{.186f,.067f,-.003f},{.80f,.05f,-.60f},{.3f,1,0},.027f);
  leaf(t2,{.104f,.050f,-.006f},{.40f,.70f,-.62f},{-.6f,.8f,0},.030f);leaf(t2,{.116f,.064f,-.006f},{.30f,.85f,.50f},{-.5f,.8f,-.2f},.032f);leaf(t2,{.136f,.063f,-.003f},{.80f,.40f,-.45f},{-.2f,1,0},.025f);
  auto leafD=[&](const Leaf&l,vec3 p){vec3 q=l.I.pt(p);float t=q.z/l.L;if(t<-.3f||t>1.35f||std::fabs(q.x)>.4f*l.L||std::fabs(q.y)>.4f*l.L)return length(vmax(vabs(q-vec3(0,0,.5f*l.L))-vec3(.2f,.25f,.55f)*l.L,vec3(0)))+.02f*l.L;float tt=sat(t);float wd=l.L*.235f*std::pow(std::sin(PI*std::pow(mix(.05f,.985f,tt),.78f)),.75f);float y=q.y-l.L*(.16f*tt*tt-.30f*std::pow(tt,4.f))-.9f*q.x*q.x/l.L*1.2f;float th=.00085f+.0011f*std::exp(-sqr(q.x/.0016f))*(1-tt);vec3 e(std::max(0.f,std::fabs(q.x)-wd),std::max(0.f,std::fabs(y)-.0002f),std::max(0.f,std::fabs(q.z-l.L*.5f)-l.L*.5f));return (length(e)-th)*.75f;};
  // --- syrup string: beaded thread to the palm (vertical in world space) ---
  vec3 tipW=cf.X.pt(vineTipLocal()),pal=palmPoint();const float thL=tipW.y-pal.y;
  auto thR=[=](float t){static const vec3 bd[]={{.13f,.0022f,.016f},{.335f,.0013f,.010f},{.58f,.0034f,.018f},{.80f,.0012f,.010f}};float r=.00078f+.0021f*std::exp(-t*thL/.012f)+.0024f*std::exp(-(1-t)*thL/.007f);for(auto&b:bd){float u=(t-b.x)*thL/b.z;r+=b.y*std::exp(-u*u*(u<0?1.6f:4.5f));}return r;};
  float thLo=pal.y-.02f;
  SDF f=[&](vec3 p)->float{ // world space
    float dt=1e9f;{ // the thread is a smooth radius function of height, so its beads stay round and glassy
      if(p.y<tipW.y+.02f){float L=tipW.y-pal.y,t=clampf((tipW.y-p.y)/L,0,1);float hx=length(vec2(p.x-tipW.x-.0009f*std::sin(t*7),p.z-tipW.z-.0009f*std::cos(t*6)));if(hx<.05f){float ey=std::max(0.f,std::max(p.y-tipW.y,pal.y-p.y));dt=(length(vec2(hx,ey))-thR(t))*.82f;}else dt=std::max(hx-.006f,pal.y-p.y-.01f)*.7f;}}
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
  Mesh m=cached("crown10",[&]{vec3 c=cf.X.pt({0,.02f,0});vec3 lo=vmin(c-vec3(.175f,.13f,.16f),vec3(pal.x-.04f,thLo,pal.z-.04f)),hi=vmax(c+vec3(.24f,.13f,.24f),tipW+vec3(.03f));Mesh q=meshSDF(f,lo,hi,gDetail<.8f?.00100f:.00050f,1.0f);return q;});
  S.add(m,w.M("bekko"));
  // the pool in the hollow of the palm: a shallow dome that has spread between the fingers, with the thread folding into a small coil on top
  SDF fp=[&](vec3 p)->float{vec3 q=p-pal;float an=std::atan2(q.z,q.x),pr=.0148f+.0011f*std::sin(2*an+.7f)+.0007f*std::sin(3*an+2.1f);static const float dh=envF("DH",.0066f);float d=sdEll(q,vec3(0,-.0008f,0),{pr,dh,pr*1.10f});
    float hx=length(vec2(q.x,q.z));for(int k=0;k<2;k++){float R=.0040f-.0014f*k,y=dh-.0012f+.0014f*k;d=smin(d,length(vec2(length(vec2(q.x-.0004f*k,q.z+.0003f))-R,q.y-y))-.00125f,.0013f);}
    float y=q.y-dh+.0010f;if(y>-.004f&&y<.030f)d=smin(d,(hx-(.00078f+.0021f*std::exp(-std::max(0.f,y)/.0045f)))*.8f,.0022f);return std::max(d,q.y-.0145f)*.9f;};
  S.add(cached("palmpool2",[&]{return meshSDF(fp,pal-vec3(.026f,.008f,.028f),pal+vec3(.026f,.016f,.028f),.00028f,1.f);}),w.M("palmSyrup"));
  // jewels: fruit-drop cabochons set in the band, sugar pearls on the stalks and flames, tiny air bubbles trapped in the candy
  Mesh cab=lathe({{1e-5f,-.35f},{.62f,-.33f},{.92f,-.20f},{1.f,0},{.93f,.30f},{.72f,.56f},{.40f,.72f},{1e-5f,.78f}},48);const char*jm[4]={"rose","mint","cherry","grape"};std::vector<int> oj;for(auto n:jm)oj.push_back(S.object({Scene::G(cab,w.M(n))}));Spheres pr,bub;
  auto place=[&](float th,float y,float rho){float R=ring(th)+flare(std::max(0.f,y))+rho;return cf.X.pt({std::sin(th)*R,y,std::cos(th)*R});};
  for(int u=0;u<U;u++){float th=u*WD;float h=hgt(u);vec3 n=normalize(cf.X.vec({std::sin(th),.12f,std::cos(th)}));vec3 up=normalize(cf.X.vec({0,1,0}));up=normalize(up-n*dot(up,n));vec3 x=cross(n,up);float k=u==0?1.25f:1.f;S.inst(oj[u==0?0:(u%4)],xfBasis(x*(.0068f*k),n*.0062f,-up*(.0082f*k),place(th,.0012f,.0026f)));
    pr.P.push_back(vec4(place(th,.0690f*h,.0012f),.0036f*h));for(int s=-1;s<=1;s+=2){pr.P.push_back(vec4(place(th+s*.020f/.09f,.0010f,.0034f),.0021f));pr.P.push_back(vec4(place(th+s*.0265f/.09f,.0010f,.0032f),.0016f));}}
  Rng rb(3);for(int i=0;i<260;i++){float th=rb.f(-PI,PI),y=rb.f(-.005f,.0065f);bub.P.push_back(vec4(place(th,y,rb.f(-.0016f,.0016f)),rb.f(.00012f,.00042f)));}
  S.add(pr,w.M("pearl"));S.add(bub,w.M("bubble"));}
