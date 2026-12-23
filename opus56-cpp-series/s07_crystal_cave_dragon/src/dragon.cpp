// dragon.cpp — baby dragon: one watertight SDF sculpture (baby proportions: big head, low wide-set eyes, round belly, short limbs),
// membranous wings and ear fins, wet refracting eyes, soft pebbled skin with subsurface scattering
#include "world.h"
#include "dragon.h"
namespace {
const vec3 NECK(0,.224f,.026f);           // head pivot, body space
constexpr float HS=1.20f;                  // baby schema: the head is enlarged against the body
constexpr float ER=.0345f;                 // eyeball radius
struct Pose{Xf W,WI,Hd,HdI;};              // dragon->world, head->dragon
Pose&P(){static Pose*p=nullptr;if(p)return *p;p=new Pose;p->W=xfT(gDragonSeat)*xfR({0,1,0},-20*PI/180)*xfS(1.04f);p->WI=xfInv(p->W);
  p->Hd=xfT(NECK)*xfR({0,1,0},-24*PI/180)*xfR({0,0,1},9*PI/180)*xfR({1,0,0},-13*PI/180)*xfT({0,.098f,.022f})*xfS(HS);p->HdI=xfInv(p->Hd);return *p;}
vec3 eyeC(int s){return {s*.0545f,.006f,.0560f};} // head space
Frame eyeF(int s){vec3 z=normalize(vec3(s*.52f,.06f,.85f));vec3 x=normalize(cross(vec3(0,1,0),z));Frame f;f.t=x;f.b=cross(z,x);f.n=z;return f;}
const vec3 JH(0,-.030f,.012f); const float JA=15*PI/180; // jaw hinge and opening
float grin(float x){return 9.5f*x*x;} // corners of the mouth curl up
vec3 toJaw(vec3 p){p.y-=.55f*grin(p.x);return xfR({1,0,0},-JA).vec(p-JH)+JH;}
float mouthCut(vec3 p){p.y-=grin(p.x);vec3 q=xfR({1,0,0},-JA*.5f).vec(p-JH)+JH;float d=sdEll(q,{0,-.0355f,.082f},{.0440f,.0140f,.0530f});return d;}
// ---- head (head space)
// signed offset from the edge of the eye opening (negative inside), roughly in metres; r = distance to the eyeball centre
static float lidWin(vec3 q,float&r,float&sy,float&lz){Frame f=eyeF(1);vec3 e=q-eyeC(1);r=length(e);vec3 l=f.toLocal(e);lz=l.z;float sx=l.x/ER;sy=(l.y-.0010f+.10f*l.x)/ER;
  float top=.77f+.05f*sx,bot=.66f,ep=sy>0?2.25f:2.6f; // a round, slightly squashed opening: wide soft arc above, flatter smiling lid below, no corners
  return l.z<0?.02f:(std::pow(std::pow(std::fabs(sx)/.985f,ep)+std::pow(std::fabs(sy)/(sy>0?top:bot),ep),1/ep)-1)*mix(.80f,.96f,sat(1.3f*std::fabs(sx)))*ER;}
static float lidRim(vec3 q){float r,sy,lz,w=lidWin(q,r,sy,lz);return std::hypot(w-.0013f,r-ER-.0040f)-mix(.0011f,.0018f,smooth(-.35f,.45f,sy));} // signed distance to the rolled lid margin, fuller above than below
float headSDF(vec3 p){float ax=std::fabs(p.x);vec3 q(ax,p.y,p.z);
  float d=sdEll(p,{0,.018f,-.010f},{.101f,.092f,.096f});
  d=smin(d,sdEll(q,{.052f,-.032f,.036f},{.047f,.036f,.045f}),.040f);              // cheeks
  d=smin(d,sdEll(p,{0,-.019f,.074f},{.047f,.027f,.046f}),.030f);                   // muzzle
  d=smin(d,sdEll(q,{.0145f,-.006f,.107f},{.0155f,.013f,.015f}),.016f);               // nostril mounds
  vec3 j=toJaw(p);float jw=sdEll(j,{0,-.048f,.058f},{.044f,.0165f,.053f});jw=smax(jw,-sdEll(j,{0,-.030f,.070f},{.0325f,.018f,.041f}),.006f);d=smin(d,jw,.016f);
  float mc=mouthCut(p);d=smax(d,-mc,.007f);
  d=smax(d,-sdEll(q,{.0145f,.0005f,.1210f},{.0034f,.0026f,.0060f}),.004f);
  // eyes: socket, then lids as a thin shell opened by an almond-shaped window
  float r,sy,lz,win=lidWin(q,r,sy,lz);d=smax(d,-(r-ER-.0004f),.003f);
  float shell=std::fabs(r-ER-.0024f)-.0021f;float lid=smax(shell,-win,.0028f);d=smin(d,lid,.0100f);
  d=smin(d,lidRim(q),.0016f); // like a gecko's: a thick rolled margin around the whole opening
  d+=-.0011f*gauss(r-ER-.0082f,.0014f)*smooth(.0f,.4f,lz/ER)*smooth(.10f,.5f,sy); // upper lid fold
  d=smin(d,sdCap(q,{.028f,.066f,.064f},{.074f,.055f,.038f},.0085f,.0065f),.020f);  // brow
  return d;}
float horn(vec3 p){vec3 q(std::fabs(p.x),p.y,p.z);vec3 a(.046f,.084f,-.012f),b(.060f,.118f,-.034f),c(.060f,.140f,-.066f);float d=smin(sdCap(q,a,b,.0150f,.0108f),sdCap(q,b,c,.0108f,.0036f),.006f);float t=dot(q-a,normalize(c-a));return d+.0007f*std::sin(t*900);}
// ---- crest plates along the spine
struct Pl{vec3 p,n,t;float s;};
std::vector<vec3>&tailPts(){static std::vector<vec3> t={{0,.062f,-.062f},{.034f,.044f,-.130f},{.112f,.030f,-.166f},{.192f,.024f,-.118f},{.226f,.020f,-.030f},{.218f,.022f,.058f},{.176f,.036f,.122f}};return t;}
float tailR(float t){return mix(.058f,.0105f,std::pow(t,.72f));}
float bodyOnly(vec3 p);
std::vector<Pl>&plates(){static std::vector<Pl> v;if(v.size())return v;Pose&o=P();auto add=[&](vec3 p,vec3 n,vec3 t,float s){v.push_back({p,normalize(n),normalize(t),s});};
  for(int i=0;i<4;i++){float a=mix(.50f,2.05f,i/3.f);vec3 h(0,.016f+.092f*std::sin(a),-.008f+.098f*std::cos(a));vec3 n(0,std::sin(a),std::cos(a));add(o.Hd.pt(h),o.Hd.vec(n),o.Hd.vec({0,std::cos(a),-std::sin(a)}),(i==0?.55f:i==1?.85f:1.f));}
  for(int i=0;i<4;i++){float y=.215f-.045f*i,z=-.20f;for(int k=0;k<40;k++)z+=bodyOnly({0,y,z})*.8f;add({0,y,z+.004f},{0,.30f,-1},{0,-1,-.2f},1.0f-.06f*i);}
  for(int i=1;i<8;i++){float t=i/8.f*.86f;vec3 p=catmull(tailPts(),t),q=catmull(tailPts(),t+.02f);add(p+vec3(0,tailR(t)*.92f,0),{0,1,0},q-p,.85f-.55f*t);}return v;}
float plateSDF(vec3 p){float d=1e9f;for(auto&a:plates()){vec3 q=p-a.p;float R=.030f*a.s;if(length2(q)>sqr(R*1.8f)){d=std::min(d,length(q)-R*1.2f);continue;}vec3 b=cross(a.n,a.t);vec3 l(dot(q,b),dot(q,a.n),dot(q,a.t));l.z-=.30f*std::max(0.f,l.y);float w=sdEll(l,{0,.002f,0},{.0070f*a.s+.0015f,.0225f*a.s,.0165f*a.s});d=std::min(d,w);}return d;}
// ---- limbs
struct Limb{vec3 a,b,c;float r0,r1,r2;};
struct HandD{vec3 c;vec3 tip[4];};
HandD hand(int s){vec3 c=s>0?vec3(.058f,.166f,.146f):vec3(-.122f,.206f,.150f);vec3 fw=normalize(s>0?vec3(-.45f,.60f,.55f):vec3(-.30f,.74f,.52f)),sd=normalize(cross(fw,vec3(0,.3f,1)));HandD h;h.c=c;for(int k=0;k<3;k++)h.tip[k]=c+normalize(fw+sd*((k-1)*.66f))*.0335f;h.tip[3]=c+normalize(fw*.25f+sd*(s>0?1.f:-1.f)*1.0f+vec3(0,.1f,.35f))*.0275f;return h;}
float claws(vec3 p){float d=1e9f;for(int s:{1,-1}){auto h=hand(s);if(length2(p-h.c)<.0064f)for(int k=0;k<4;k++){vec3 u=normalize(h.tip[k]-h.c);d=std::min(d,sdCap(p,h.tip[k]+u*.004f,h.tip[k]+u*.0155f+vec3(0,-.002f,0),.0046f,.0008f));}
    for(int k=-1;k<=1;k++){vec3 t(s*(.106f+k*.0190f),.049f-.006f*std::abs(k),.160f);d=std::min(d,sdCap(p,t+vec3(0,.006f,.006f),t+vec3(s*k*.002f,.0085f,.0170f),.0050f,.0010f));}}return d;}
struct Part{float d;float belly,horn,blush,pad;};
float torso(vec3 p){float d=sdEll(p,{0,.098f,.008f},{.120f,.106f,.112f});d=smin(d,sdEll(p,{0,.178f,.012f},{.084f,.070f,.074f}),.060f);d=smin(d,sdEll(p,{0,.222f,.018f},{.062f,.050f,.056f}),.045f);return d;} // egg-shaped belly, hardly any neck
float limbs(vec3 p){vec3 q(std::fabs(p.x),p.y,p.z);
  float d=sdEllO(q,{.096f,.056f,.050f},{.050f,.056f,.076f},Frame(normalize(vec3(.35f,0,1)),vec3(1,0,0))); // thighs
  d=smin(d,sdCap(q,{.104f,.036f,.090f},{.106f,.040f,.136f},.032f,.032f),.020f); // feet, soles towards the viewer
  for(int k=-1;k<=1;k++)d=smin(d,sdEll(q,{.106f+k*.0195f,.052f-.007f*std::abs(k),.158f},{.0120f,.0132f,.0148f}),.007f);
  for(int s:{1,-1}){auto h=hand(s);vec3 sh(s*.070f,.190f,.024f),el=s>0?vec3(.116f,.150f,.082f):vec3(-.136f,.158f,.082f);d=std::min(d,smin(sdCap(p,sh,el,.0275f,.0245f),sdCap(p,el,h.c,.0245f,.0200f),.012f));float hd=sdEll(p,h.c,vec3(.0215f));if(hd<.05f){for(int k=0;k<4;k++)hd=smin(hd,sdCap(p,h.c,h.tip[k],.0112f,.0088f),.006f);}d=smin(d,hd,.010f);}
  return d;}
float bodyOnly(vec3 p){float d=smin(torso(p),limbs(p),.024f);
  // tail
  if(p.y<.18f){float b=1e9f;const int N=46;static std::vector<vec4> C;static bool init=[]{for(int i=0;i<=N;i++){float t=i/float(N);C.push_back(vec4(catmull(tailPts(),t),tailR(t)));}return true;}();(void)init;for(int i=0;i<N;i++)b=std::min(b,sdCap(p,C[i].xyz(),C[i+1].xyz(),C[i].w,C[i+1].w));d=smin(d,b,.030f);
     vec3 e=C[N].xyz(),u=normalize(e-C[N-3].xyz());vec3 sd=normalize(cross(vec3(0,1,0),u));vec3 l=p-e;vec3 ql(dot(l,sd),l.y,dot(l,u));float hx=std::fabs(ql.x);float heart=sdEllO(vec3(hx,ql.y,ql.z),{.0185f,.004f,.018f},{.0215f,.0078f,.0330f},Frame(normalize(vec3(.45f,0,1)),vec3(1,0,0)));d=smin(d,heart,.008f);}
  return d;}
float scutes(vec3 p,float m){float y=p.y+.10f*p.x*p.x*8;float s=fract(y/.0215f)-.5f;return m*(-.0016f*std::exp(-sqr(s/.10f))+.0007f*std::cos(s*2*PI)*-1.f);}
float bellyMask(vec3 p){ // shield-shaped, torso only: never spills onto the arms and thighs
  float a=std::fabs(std::atan2(p.x,p.z+.020f))*180/PI;float w=mix(30.f,43.f,smooth(.0f,.10f,p.y))-21*smooth(.12f,.225f,p.y);float lm=smooth(-.002f,.008f,limbs(p)-torso(p)-.004f);return smooth(w+3,w-3,a)*smooth(.004f,.022f,p.y)*smooth(.030f,.055f,p.z)*lm;}
float dragonSDF(vec3 p){vec3 h=P().HdI.pt(p);float hd=(length(h-vec3(0,0,.02f))<.24f?headSDF(h):length(h)-.17f)*HS;float b=bodyOnly(p);{float m=bellyMask(p);if(m>0&&b<.02f&&std::fabs(p.x)<.110f)b+=scutes(p,m);}
  float d=smin(hd,b,.030f);if(length(h)<.24f)d=smin(d,horn(h)*HS,.0045f);d=smin(d,plateSDF(p),.0045f);d=smin(d,claws(p),.0016f);return d;}
void attrs(vec3 p,vec3 n,vec4&A,vec2&uv){vec3 h=P().HdI.pt(p);float hs=length(h)<.22f?headSDF(h)*HS:1.f,b=bodyOnly(p);bool head=hs<b;
  float hc=length(h)<.24f?horn(h)*HS:1.f,cl=claws(p),pl=plateSDF(p),base=std::min(hs,b);float hk=smooth(.0012f,-.0012f,std::min(hc,cl)-base),pk=smooth(.0016f,-.0016f,pl-base);
  float belly=bellyMask(p),hw=smooth(.010f,-.010f,hs-b);if(hw>0){ // underside of jaw and muzzle in the belly colour, fading up on the cheeks
    float dm=sdEll(vec3(std::fabs(h.x),h.y,h.z),{0,-.052f,.070f},{.068f,.044f,.084f});belly=mix(belly,smooth(.007f,-.007f,dm),hw);}
  float blush=0;for(int s:{1,-1}){vec3 c(s*.0800f,-.024f,.056f);blush+=std::exp(-length2(h-c)/sqr(.0205f));}
  float in=smooth(.0012f,-.0010f,mouthCut(h))*(length(h)<.2f);float pad=0;for(int s:{1,-1}){pad=std::max(pad,smooth(.0190f,.0145f,length(p-vec3(s*.106f,.036f,.168f))));for(int k=-1;k<=1;k++)pad=std::max(pad,smooth(.0075f,.0050f,length(p-vec3(s*(.106f+k*.0195f),.0525f-.007f*std::abs(k),.1730f))));}
  A=vec4(belly,hk>pk?hk:-pk,sat(blush),in>.02f?-in:pad);float back=n.y*.5f+.5f;uv={back,head?smooth(.0015f,.0003f,lidRim(vec3(std::fabs(h.x),h.y,h.z))):0.f};}
}
Xf dragonWorld(){return P().W;} Xf dragonHead(){return P().W*P().Hd;}
vec3 dragonEyes(){return dragonHead().pt({0,.006f,.075f});}
vec3 dragonMouth(){return dragonHead().pt({0,-.034f,.118f});}
static Mesh smoothMesh(const SDF&f,vec3 lo,vec3 hi,float h){return meshSDF(f,lo,hi,h,1.25f,true);}
void buildDragon(World&w){Scene&S=w.s;Pose&o=P();Xf X=o.W,HX=o.W*o.Hd;
  // ---------------- materials ----------------
  Material sk;sk.name="dragonSkin";sk.sssGroup=1;sk.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float belly=h.A.x,horn=std::max(0.f,h.A.y),plate=std::max(0.f,-h.A.y),blush=h.A.z,pad=std::max(0.f,h.A.w),in=std::max(0.f,-h.A.w);float back=h.uv.x;
      float n=fbm(p*17.f,3),n2=fbm(p*55.f+vec3(5),2);
      vec3 mint=mix(oklch(.80f,.085f,172),oklch(.67f,.105f,186),smooth(.45f,1.0f,back+.20f*n));Vor sp=worley(p*30.f+vec3(1.5f*n),.95f);float spot=smooth(.36f,.24f,sp.f1)*smooth(.50f,.80f,back+.15f*n)*(sp.id.x<.55f);mint=mix(mint,oklch(.58f,.105f,200),.60f*spot);
      vec3 cream=mix(oklch(.915f,.050f,82),oklch(.88f,.065f,58),sat(.4f+.6f*n));vec3 c=mix(mint,cream,smooth(.25f,.75f,belly+.10f*n2));c=mix(c,oklch(.74f,.135f,16),.62f*blush);
      c=mix(c,mix(oklch(.86f,.070f,75),oklch(.93f,.040f,90),sat(.5f+n)),horn);c=mix(c,mix(oklch(.74f,.130f,350),oklch(.82f,.095f,20),sat(.5f+n)),plate);c=mix(c,oklch(.80f,.095f,12),.8f*pad);c=mix(c,oklch(.62f,.135f,14),in);c=mix(c,oklch(.895f,.078f,98),.85f*h.uv.y);
      s.base=c;s.sss=true;s.sssW=.80f;s.sssMfp=mix(vec3(2.4f,1.7f,1.3f),vec3(3.0f,1.5f,1.0f),std::max(belly,in))*.001f;s.ior=1.45f;s.spec=1.1f;s.rough=.42f+.08f*n;s.coat=.30f+.5f*in+.3f*horn;s.coatRough=mix(.26f,.08f,std::max(in,.6f*horn));s.sheen=oklch(.86f,.07f,200)*.10f;
      if(h.pix<.0022f){float k=(1-in)*(1-horn)*(1-.8f*pad)*(1-.75f*h.uv.y);float e=std::max(.00025f,h.pix*.6f);float big=mix(1.f,.45f,belly);s.n=bump(h.ns,p,e,[&](vec3 q){/* gecko-like: soft round granules that meet in shallow valleys, a few larger ones, not cracked plates */Vor v=worley(q*vec3(225.f,250.f,225.f)+vec3(.35f*noise(q*60.f)),.72f);float R=.52f+.20f*v.id.x;float dome=std::max(0.f,1-sqr(v.f1/R));float r=.00062f*big*(.55f+.75f*v.id.y*v.id.y)*dome*(1+.35f*(1-dome))+.00010f*fbm(q*90.f,2);if(h.pix<.0007f)r+=.00006f*noise(q*900.f);return r*k+.0004f*horn*std::sin(q.y*700)+.00012f*in*noise(q*420.f);});}};
  int mSk=S.mat(sk);
  Material me;me.name="wingMembrane";me.eval=[](const Hit&h,Surf&s){vec2 u=h.uv;float n=fbm(h.po*24.f,3);vec3 a=oklch(.80f,.100f,355),b=oklch(.76f,.105f,320);vec3 c=mix(a,b,smooth(.2f,1.f,u.y+.2f*n));
      // as in a bat's wing: a vein runs out between two fingers and forks towards them, fine elastic fibres cross from bone to bone, the free edge is a pale cord
      float sd=h.A.x*37;auto tree=[&](vec2 q){float len=.15f,wd=.13f*(.12f+q.y);float um=.5f+.10f*noise(vec3(q.y*2.6f,sd,1))+.03f*noise(vec3(q.y*9,sd,2));float x=(q.x-um)*wd,y=q.y*len;float w=mix(.0011f,.0003f,q.y);float r=smooth(w,w*.35f,std::fabs(x))*smooth(.98f,.80f,q.y);
        for(int k=0;k<7;k++){float side=k&1?1.f:-1.f;float y0=len*(.10f+.115f*k+.03f*noise(vec3(k*3.1f,sd,5)));float t=x*side;if(t<0)continue;float yc=y0+.62f*t+3.f*t*t+.0022f*noise(vec3(t*150,k*5.f,sd));float bw=.00062f*std::max(.25f,1-t/.055f);r=std::max(r,.85f*smooth(bw,bw*.3f,std::fabs(y-yc)*.8f)*smooth(.060f,.030f,t));
          for(int j=0;j<2;j++){float t0=.012f+.013f*j+.004f*noise(vec3(k*2.f,j*4.f,sd));if(t<t0)continue;float yd=y0+.62f*t0+3.f*t0*t0+(j?-.25f:1.75f)*(t-t0);r=std::max(r,.55f*smooth(.00036f,.0001f,std::fabs(y-yd)*(j?1.f:.5f))*smooth(.022f,.008f,t-t0));}}return r;};
      auto fibre=[&](vec2 q){float v=q.y*150+3.2f*std::sin(PI*q.x)+1.6f*noise(vec3(q.x*3,q.y*7,sd));float a=.5f+.5f*std::sin(v*1.25f),b=.5f+.5f*std::sin((q.x*(.25f+q.y))*95+2.f*noise(vec3(q.y*4,sd,q.x*2)));return .75f*a*a*a+.35f*b*b*b*b;};
      float fk=smooth(.0016f,.0005f,h.pix),ve=tree(u),fi=fibre(u)*fk,hem=smooth(.955f,.985f,u.y),bn=std::exp(-std::min(u.x,1-u.x)*(.12f+u.y)*.13f/.0045f); // bn: thicker skin where it joins the bones
      c=mix(c,oklch(.56f,.150f,8),ve*.60f);c=mix(c,oklch(.86f,.070f,345),.22f*fi);c=mix(c,oklch(.88f,.060f,20),.75f*hem);c=mix(c,oklch(.74f,.080f,330),.45f*bn);
      s.base=c*.60f;s.trans=mix(oklch(.82f,.125f,8),oklch(.75f,.135f,335),u.y)*.66f*(1-.50f*ve)*(1-.55f*hem)*(1-.40f*bn)*(1-.10f*fi);s.rough=.38f;s.spec=1.f;s.coat=.40f;s.coatRough=.20f;s.sheen=oklch(.9f,.05f,340)*.12f;
      if(h.pix<.002f)s.n=bump(h.ns,h.po,std::max(.0005f,h.pix),[&](vec3 q){return .0007f*fbm(q*46.f,3);});};int mMe=S.mat(me);
  Material to;to.name="tongue";to.sssGroup=1;to.eval=[](const Hit&h,Surf&s){s.base=oklch(.71f,.135f,12);s.sss=true;s.sssW=.8f;s.sssMfp=vec3(3.f,1.2f,.9f)*.001f;s.rough=.34f;s.coat=1;s.coatRough=.10f;s.coatIor=1.38f;s.n=bump(h.ns,h.po,.0004f,[](vec3 q){Vor v=worley(q*620.f);return .00022f*(1-smooth(0.f,.5f,v.f1));});};int mTo=S.mat(to);
  Material tt;tt.name="tooth";tt.eval=[](const Hit&h,Surf&s){s.base=oklch(.93f,.030f,90);s.rough=.25f;s.coat=1;s.coatRough=.05f;s.trans=oklch(.9f,.05f,70)*.2f;};int mTt=S.mat(tt);
  // ---------------- body ----------------
  float h=gDetail<.8f?.0030f:.0015f;
  Mesh b=cached(CK("dragon"),[&]{Mesh m=smoothMesh(dragonSDF,{-.23f,-.05f,-.26f},{.30f,.56f,.29f},h);m.A.resize(m.P.size());m.UV.resize(m.P.size());pfor(m.P.size(),[&](size_t i){attrs(m.P[i],m.N[i],m.A[i],m.UV[i]);},256);return m;});
  {Mesh q=b;for(auto&p:q.P)p=X.pt(p);for(auto&n:q.N)n=normalize(X.nrm(n));S.add(q,mSk);}
  // ---------------- tongue & teeth (head space) ----------------
  {auto tf=[](vec3 p){vec3 j=toJaw(p);float d=sdEll(j,{0,-.0385f,.076f},{.0225f,.0085f,.0400f});d=smin(d,sdEll(j,{0,-.0345f,.106f},{.0180f,.0068f,.0175f}),.012f);return d+.0022f*gauss(j.x,.0035f)*smooth(.05f,.09f,j.z);};Mesh t=smoothMesh(tf,{-.035f,-.09f,.02f},{.035f,.02f,.15f},gDetail<.8f?.0016f:.0009f);Mesh q;q.append(t,HX);S.add(q,mTo);
   Mesh th=lathe({{1e-5f,-1.f},{.22f,-.86f},{.48f,-.45f},{.62f,.0f},{.64f,.5f}},18);Mesh all;
   // each tooth grows from just inside the upper lip: search the lip edge at its x (where the skin suddenly gives way to the open mouth)
   auto hitZ=[&](float x,float y){float z=.20f;for(int i=0;i<400&&z>0;i++){float d=headSDF({x,y,z});if(d<.0002f)return z;z-=std::max(d*.6f,.0003f);}return 0.f;};
   auto tooth=[&](float x,float r,float lean){float pz=hitZ(x,-.004f),y=-.004f;for(;y>-.075f;y-=.0004f){float z=hitZ(x,y);if(pz-z>.0055f)break;pz=z;}all.append(th,HX*xfT({x,y+r*.10f,pz-r*.64f-.0012f})*xfR({0,0,1},lean)*xfS(r));};
   for(int s:{1,-1}){tooth(s*.0275f,.0056f,s*.10f);tooth(s*.0125f,.0034f,0);}
   S.add(all,mTt);}
  // ---------------- eyes ----------------
  {const float R=ER,ri=.80f*R;float zl=std::sqrt(R*R-ri*ri);Medium cm;cm.ior=1.376f;cm.sigA=vec3(.5f,.4f,.4f);int dc=S.medium(cm);
   Material sc;sc.name="dragonIris";sc.eval=[=](const Hit&h,Surf&s){vec3 p=h.po;float r=std::sqrt(p.x*p.x+p.y*p.y),a=std::atan2(p.y,p.x);
     if(h.uv.y>.5f){float t=r/ri;float f1=fbm(vec3(std::cos(a)*7,std::sin(a)*7,t*2),4),f2=noise(vec3(std::cos(a)*30,std::sin(a)*30,t*3));float pr=.56f*(1+.0f*a);vec3 in=oklch(.80f,.155f,85),mid=oklch(.70f+.10f*f1,.165f,58),out=oklch(.42f,.135f,20);vec3 c=mix(in,mid,smooth(pr,pr+.22f,t+.08f*f1));c=mix(c,out,smooth(.72f,.99f,t+.05f*f1));c=c*(1+.6f*f2*(1-smooth(.85f,1.f,t)))*mix(.75f,1.55f,smooth(.35f,-.75f,p.y/ri));c=vmax(c,vec3(.004f));c=mix(oklch(.14f,.035f,320),c,smooth(pr-.015f,pr+.022f,t+.010f*f1));s.base=c;s.rough=.55f;s.spec=.3f;return;}
     float ang=std::atan2(r,p.z);s.base=mix(oklch(.34f,.090f,25),oklch(.90f,.030f,70),smooth(ri*1.0f,ri*1.12f,r))*(1-.3f*smooth(1.1f,1.5f,ang));s.rough=.3f;s.spec=.6f;s.coat=1;s.coatRough=.03f;s.coatIor=1.38f;};int msc=S.mat(sc);
   Material co;co.name="dragonCornea";co.kind=MK::DIELECTRIC;co.medium=dc;co.glint=6;co.eval=[](const Hit&,Surf&s){s.rough=0;};int mco=S.mat(co);
   auto prof=[&](std::vector<vec2> pr,std::vector<float> tag){Mesh m;int n=160,k=pr.size();for(int i=0;i<k;i++)for(int j=0;j<n;j++){float a=2*PI*j/n;m.P.push_back({pr[i].x*std::cos(a),pr[i].x*std::sin(a),pr[i].y});m.UV.push_back({j/float(n),tag[i]});}for(int i=0;i+1<k;i++)for(int j=0;j<n;j++){int j1=(j+1)%n;m.quad(i*n+j,i*n+j1,(i+1)*n+j1,(i+1)*n+j);}m.normals();return m;};
   std::vector<vec2> p1;std::vector<float> t1;float a0=std::asin(ri/R);for(int i=0;i<=70;i++){float a=PI-(PI-a0)*i/70.f;p1.push_back({std::max(1e-6f,R*std::sin(a)),R*std::cos(a)});t1.push_back(0);}for(int i=1;i<=40;i++){float t=i/40.f;p1.push_back({std::max(1e-6f,ri*(1-t)),zl-.0022f*smooth(0,.12f,t)-.0014f*smooth(.1f,.6f,t)});t1.push_back(1);}Mesh ball=prof(p1,t1);
   std::vector<vec2> p2;std::vector<float> t2;float rc=ri*1.03f,zc=std::sqrt(std::max(0.f,R*R-rc*rc))-.0002f,bul=std::sqrt(R*R)-zc+.0012f,Rc=(rc*rc+bul*bul)/(2*bul);for(int i=0;i<=48;i++){float r=rc*(1-i/48.f);p2.push_back({std::max(1e-6f,r),zc+std::sqrt(std::max(0.f,Rc*Rc-r*r))-(Rc-bul)});t2.push_back(0);}Mesh cap=prof(p2,t2);
   int ob=S.object({Scene::G(ball,msc),Scene::G(cap,mco)});vec3 look=gCandy;for(int s:{1,-1}){vec3 c=HX.pt(eyeC(s));vec3 rest=normalize(HX.vec(eyeF(s).n)),z=normalize(mix(rest,normalize(look-c),.42f)),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);float k=length(HX.c0);S.inst(ob,xfBasis(x*k,y*k,z*k,c));}}
  // ---------------- wings & ear fins: finger bones (SDF) + membranes stretched between them ----------------
  {Mesh mem,bone;
   auto wing=[&](const Xf&T,std::vector<vec3> root,vec3 wr,std::vector<vec3> tips,std::vector<float> scal,float cup,float rb,float sd){ // root: joints up to the wrist; tips ordered from the leading edge to the body side
     std::vector<std::vector<vec3>> fin;for(size_t i=0;i<tips.size();i++){vec3 d=tips[i]-wr;vec3 n=normalize(cross(tips[0]-wr,tips.back()-wr));vec3 k=cross(n,normalize(d));fin.push_back({wr,wr+d*.34f+k*(length(d)*.05f)+n*(cup*.3f),wr+d*.70f+k*(length(d)*.045f)+n*(cup*.35f),tips[i]});}
     vec3 n=normalize(cross(tips[0]-wr,tips.back()-wr));for(size_t i=0;i+1<tips.size();i++){int nu=26,nv=30;Mesh m=gridMesh(nu,nv,[&](float u,float v){float r=mix(.02f,1.f,v)*(1-scal[i]*std::sin(PI*u)*smooth(.25f,1.f,v)*v);vec3 a=catmull(fin[i],r),b=catmull(fin[i+1],r);return mix(a,b,u)+n*(cup*std::sin(PI*u)*v*(1-.35f*v));});m.A.assign(m.P.size(),vec4(sd+i*.37f,0,0,0));mem.append(m,T);}
     auto bf=[&](vec3 p){float d=1e9f;for(size_t i=0;i+1<root.size();i++)d=smin(d,sdCap(p,root[i],root[i+1],rb*(1.35f-.18f*i),rb*(1.2f-.2f*i)),rb*.6f);for(auto&f:fin){for(int k=0;k<9;k++){float a=k/9.f,b2=(k+1)/9.f;d=smin(d,sdCap(p,catmull(f,a),catmull(f,b2),rb*mix(.72f,.24f,a),rb*mix(.72f,.24f,b2)),rb*.35f);}}return d;};
     vec3 lo(1e9f),hi(-1e9f);for(auto&f:fin)for(auto&p:f){lo=vmin(lo,p);hi=vmax(hi,p);}for(auto&p:root){lo=vmin(lo,p);hi=vmax(hi,p);}Mesh bm=smoothMesh(bf,lo-vec3(.02f),hi+vec3(.02f),gDetail<.8f?.0022f:.0012f);bm.A.assign(bm.P.size(),vec4(0,0,0,0));bm.UV.assign(bm.P.size(),vec2(.62f,0));bone.append(bm,T);};
   for(int s:{1,-1}){Xf M=X*xfT({0,-.055f,-.004f})*xfS(vec3((float)s,1,1));vec3 R(.040f,.246f,-.058f),El(.098f,.292f,-.118f),Wr(.150f,.392f,-.112f);
     wing(M,{R,El,Wr},Wr,{{.262f,.505f,-.118f},{.318f,.410f,-.150f},{.288f,.300f,-.170f},{.180f,.215f,-.150f},{.060f,.170f,-.088f}},{.16f,.20f,.22f,.20f},-.016f,.0092f,.1f+(s>0?.0f:.5f));
     // inner membrane: elbow - wrist - body
     Mesh m=gridMesh(14,14,[&](float u,float v){vec3 a=mix(El,Wr,v),b=mix(R+vec3(.004f,-.030f,-.012f),vec3(.060f,.170f,-.088f),v);return mix(a,b,u)+vec3(0,0,-.012f)*std::sin(PI*u)*v;});m.A.assign(m.P.size(),vec4(.77f,0,0,0));mem.append(m,M);
     // ear fin
     Xf Eh=HX*xfS(vec3((float)s,1,1));vec3 e0(.086f,.030f,-.030f);wing(Eh,{e0-vec3(.012f,.004f,-.004f),e0},e0,{{.128f,.112f,-.052f},{.164f,.078f,-.066f},{.170f,.030f,-.068f},{.142f,-.010f,-.056f}},{.17f,.18f,.18f},-.006f,.0062f,.3f);}
   S.add(mem,mMe);S.add(bone,mSk);}
  vec3 mo=dragonMouth();printf("dragon mouth %.3f %.3f %.3f  gap to candy %.3f\n",mo.x,mo.y,mo.z,length(mo-gCandy));
}
