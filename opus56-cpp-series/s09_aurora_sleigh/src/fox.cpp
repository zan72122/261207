// fox.cpp — arctic foxes in winter coat: SDF anatomy from two-bone legs, bone-driven fur flow, harness, traces, bells
#include "sleigh.h"
#include "fur.h"
#include "bsdf.h"
namespace {
constexpr float FS=.60f; // world metres per fox unit (1 = shoulder height)
struct Leg{ vec3 a,b,c,d; }; // proximal joint, elbow/knee, wrist/hock, paw
struct Pose{ vec3 fore[2],hind[2]; vec3 wrist[2],hock[2]; float yaw=0,pitch=0,roll=0,bob=0,arch=0,tailUp=0,tailSide=0; uint32_t seed=1; };
struct Bone2{ vec3 a,b;float ra,rb;vec3 flow;float len,lift; };
struct Fox{ Pose P; std::vector<Bone2> bones; Xf head,headI; std::vector<vec3> tail; Leg fl[2],hl[2]; std::vector<vec3> collar; vec3 cC,cN;
  static vec3 ik(vec3 a,vec3 c,float l1,float l2,vec3 pole){vec3 d=c-a;float L=std::min(length(d),(l1+l2)*.995f);d=normalize(d);float x=(l1*l1+L*L-l2*l2)/(2*L);float h=std::sqrt(std::max(0.f,l1*l1-x*x));vec3 p=normalize(pole-d*dot(pole,d));return a+d*x+p*h;}
  void build(){float bo=P.bob;vec3 S(0,.685f+bo,.33f),H(0,.69f+bo,-.40f);
    for(int s=0;s<2;s++){float x=s?-.105f:.105f;Leg L;L.a=vec3(x,.63f+bo,.35f);L.c=P.wrist[s];L.b=ik(L.a,L.c,.27f,.24f,{0,-.1f,-1});L.d=P.fore[s];fl[s]=L;Leg K;K.a=vec3(x*.95f,.64f+bo,-.38f);K.c=P.hock[s];K.b=ik(K.a,K.c,.27f,.26f,{0,.1f,1});K.d=P.hind[s];hl[s]=K;}
    auto B=[&](vec3 a,vec3 b,float ra,float rb,vec3 fl,float len,float lift){bones.push_back({a,b,ra,rb,fl,len,lift});};
    vec3 back(0,-.10f,-1);B(S,H,.205f,.185f,back,.150f,.50f);                                       // trunk
    B({0,.555f+bo,.38f},{0,.56f+bo,-.28f},.10f,.08f,{0,-.55f,-.8f},.150f,.42f);                        // brisket and belly
    B({0,.79f+bo,.42f},{0,.945f+bo*.6f,.60f},.170f,.140f,{0,-.60f,-.80f},.185f,.52f);                   // neck ruff
    for(int s=0;s<2;s++){auto&L=fl[s];B(L.a,L.b,.088f,.060f,{0,-1,-.35f},.085f,.42f);B(L.b,L.c,.054f,.040f,{0,-1,-.1f},.052f,.44f);B(L.c,L.d,.038f,.038f,{0,-1,0},.036f,.40f);
      auto&K=hl[s];B(K.a,K.b,.125f,.074f,{0,-.9f,-.5f},.120f,.46f);B(K.b,K.c,.062f,.040f,{0,-1,-.35f},.062f,.44f);B(K.c,K.d,.038f,.038f,{0,-1,0},.036f,.40f);}
    head=xfT({0,.930f+bo*.6f,.585f})*xfR({0,1,0},P.yaw*PI/180)*xfR({1,0,0},P.pitch*PI/180)*xfR({0,0,1},P.roll*PI/180)*xfS(1.13f);headI=xfInv(head);
    // brush: streams behind in the slipstream
    vec3 r(0,.75f+bo,-.575f);tail={r,r+vec3(P.tailSide*.10f,.035f+P.tailUp*.35f,-.17f),r+vec3(P.tailSide*.32f,.015f+P.tailUp*.62f,-.38f),r+vec3(P.tailSide*.50f,-.075f+P.tailUp*.60f,-.62f),r+vec3(P.tailSide*.48f,-.120f+P.tailUp*.95f,-.86f)}; // S-curve: droops, then the tip lifts
    cC=vec3(0,.800f+bo*.8f,.455f);cN=normalize(vec3(0,.62f,.80f));}
  // head space: origin at the atlas, +z towards the nose
  static float mz(float z){return z>.24f?.24f+(z-.24f)*.80f:z;} // muzzle foreshortening (arctic fox: short, blunt)
  static float skull(vec3 p){vec3 q(std::fabs(p.x),p.y,p.z>.24f?.24f+(p.z-.24f)/.80f:p.z);float d=sdEll(q,{0,.115f,.135f},{.130f,.118f,.150f});d=smin(d,sdEll(q,{.082f,.058f,.130f},{.084f,.082f,.105f}),.06f);d=smin(d,sdCap(q,{0,.080f,.225f},{0,.040f,.400f},.066f,.034f),.075f);d=smin(d,sdCap(q,{0,.020f,.190f},{0,.004f,.362f},.046f,.022f),.030f);d=smin(d,sdEll(q,{.026f,.030f,.350f},{.026f,.024f,.045f}),.020f); // whisker pads
    d=smax(d,-sdEll(q,{.066f,.118f,.262f},{.030f,.024f,.032f}),.030f);d=smin(d,sdEll(q,{.050f,.154f,.220f},{.034f,.014f,.045f}),.034f);return d;} // eye socket and brow
  static float headSD(vec3 p){return skull(p);}
  float sd(vec3 p)const{float d=1e9f;d=sdCap(p,bones[0].a,bones[0].b,bones[0].ra,bones[0].rb);d=smin(d,sdEll(p,{0,.675f+P.bob,.29f},{.190f,.225f,.26f}),.10f);d=smin(d,sdEll(p,{0,.695f+P.bob,-.40f},{.180f,.190f,.21f}),.08f);d=smin(d,sdCap(p,bones[1].a,bones[1].b,bones[1].ra,bones[1].rb),.12f);d=smin(d,sdCap(p,bones[2].a,bones[2].b,bones[2].ra,bones[2].rb),.12f);
    for(size_t i=3;i<bones.size();i++)d=smin(d,sdCap(p,bones[i].a,bones[i].b,bones[i].ra,bones[i].rb),i%3==0?.075f:.035f);
    for(int s=0;s<2;s++)for(const Leg*L:{&fl[s],&hl[s]}){vec3 f=normalize(vec3(L->d.x-L->c.x,0,.10f));(void)f;vec3 c=L->d+vec3(0,.012f,.030f);d=smin(d,sdEll(p,c,{.050f,.034f,.066f}),.025f);for(int k=-1;k<=1;k++)d=smin(d,sdEll(p,c+vec3(k*.027f,-.006f,.044f-.008f*std::abs(k)),{.0165f,.022f,.030f}),.010f);}
    float t=1e9f;for(int i=0;i<8;i++)t=std::min(t,sdCap(p,catmull(tail,i/8.f),catmull(tail,(i+1)/8.f),.050f-.003f*i,.047f-.003f*i));d=smin(d,t,.05f);
    vec3 h=headI.pt(p);d=smin(d,headSD(h)*1.13f,.09f);return d;}
  float tailT(vec3 p,vec3&T,float&dist)const{float b=1e9f,bt=0;for(int i=0;i<=40;i++){float t=i/40.f;float e=length2(p-catmull(tail,t));if(e<b){b=e;bt=t;}}T=normalize(catmull(tail,std::min(1.f,bt+.03f))-catmull(tail,std::max(0.f,bt-.03f)));dist=std::sqrt(b);return bt;}
  FurP fur(vec3 p,vec3 n)const{FurP o;vec3 h=headI.pt(p);float hd=headSD(h);float wh=smooth(.075f,.0f,hd)*smooth(-.06f,.06f,h.z+h.y*.3f);
    // body: blend the flows of the nearest bones
    vec3 F(0);float L=0,li=0,W=0;for(auto&b:bones){float d=std::max(0.f,sdCap(p,b.a,b.b,b.ra,b.rb));float w=std::exp(-d*d/(.040f*.040f))+1e-9f;F+=b.flow*w;L+=b.len*w;li+=b.lift*w;W+=w;}F=F/W;L/=W;li/=W;
    vec3 T;float td;float tt=tailT(p,T,td);float wt=smooth(.10f,.055f,td)*smooth(.02f,.14f,tt);F=mix(F,T,wt);L=mix(L,.250f*(.55f+.45f*std::sin(PI*std::pow(tt,.75f)))*(1-.25f*smooth(.85f,1,tt)),wt);li=mix(li,.55f,wt);
    if(p.y<.15f&&wt<.1f)L*=mix(.55f,1,smooth(.03f,.15f,p.y)); // paws
    o.clump=mix(.62f,.72f,wt);
    if(wh>0){vec3 q=h;float ax=std::fabs(q.x);vec3 fl(q.x*2.6f,(q.y-.085f)*1.8f+.10f*smooth(.10f,.2f,q.z),-1.f);fl.y-=.35f*smooth(.03f,-.05f,q.y);vec3 fw=normalize(head.vec(fl));float l=mix(.150f,.044f,smooth(.02f,.17f,q.z)*smooth(.02f,.10f,q.y));l=mix(l,.115f,smooth(.05f,.10f,ax)*smooth(.10f,.03f,q.y)*smooth(.24f,.12f,q.z));l=mix(l,.0115f,smooth(.205f,.275f,q.z));l=mix(l,.0065f,smooth(.30f,.36f,q.z));F=mix(F,fw,wh);L=mix(L,l*1.1f,wh);li=mix(li,mix(.52f,.28f,smooth(.1f,.25f,q.z)),wh);o.clump=mix(o.clump,mix(.50f,.08f,smooth(.06f,.20f,q.z)),wh);
      vec3 e(.0680f,.116f,.262f);vec3 d=vec3(ax,q.y,q.z)-e;d.y-=.10f*(ax-.068f);float el=sqr(d.x/.0245f)+sqr(d.y/.0180f)+sqr(d.z/.05f);if(el<1.0f)L=0;else if(el<2.2f)L=std::min(L,.013f); // almond opening
      float nd=length(vec3(q.x,q.y-.046f,q.z-mz(.432f)));if(nd<.030f)L=0;}
    {vec3 d=p-cC;float a=std::fabs(dot(d,cN));if(length(d)<.38f&&wh<.6f){L*=mix(.14f,1,smooth(.018f,.110f,a));}} // coat flattened under the collar
    {float a=std::fabs(p.z-.16f);if(wt<.1f&&p.y>.38f)L*=mix(.16f,1,smooth(.016f,.090f,a));}                     // and under the girth
    o.len=L;o.lift=li;o.flow=F;o.tone=0;(void)n;return o;}
};
Mesh earMesh(float sx,bool inner){return gridMesh(26,22,[=](float u,float v){float a=(u*2-1);float w=.064f*std::pow(std::max(0.f,1-std::pow(v,2.6f)),.5f)*mix(1.f,.94f,v)+.0015f;float y=.112f*v;float x=a*w;float cup=.055f*(1-v*.45f)*(1-a*a);float z=-cup+(inner?.0085f*(1-std::pow(std::fabs(a),4.f))*(1-std::pow(v,5.f)):0)+.012f*v*v;return vec3(x*sx,y,z);});}
Pose poseOf(int k){Pose P;P.seed=k+1;auto F=[&](int s,vec3 paw,vec3 wrist){P.fore[s]=paw;P.wrist[s]=wrist;};auto R=[&](int s,vec3 paw,vec3 hock){P.hind[s]=paw;P.hock[s]=hock;};
  if(k==0){F(0,{.095f,.035f,.66f},{.10f,.21f,.60f});F(1,{-.095f,.24f,.40f},{-.10f,.30f,.55f});R(1,{-.09f,.035f,-.24f},{-.095f,.27f,-.42f});R(0,{.10f,.075f,-.92f},{.10f,.29f,-.90f});P.yaw=9;P.pitch=5;P.bob=.015f;P.tailUp=.20f;P.tailSide=.35f;}
  else if(k==1){F(1,{-.095f,.035f,.60f},{-.10f,.21f,.555f});F(0,{.095f,.20f,.30f},{.10f,.27f,.46f});R(0,{.09f,.035f,-.20f},{.095f,.27f,-.39f});R(1,{-.10f,.11f,-.90f},{-.10f,.32f,-.86f});P.yaw=-6;P.pitch=2;P.bob=-.005f;P.tailUp=.08f;P.tailSide=-.40f;}
  else{F(0,{.095f,.23f,.76f},{.10f,.37f,.64f});F(1,{-.095f,.035f,.52f},{-.10f,.21f,.49f});R(0,{.09f,.035f,-.34f},{.095f,.27f,-.51f});R(1,{-.10f,.15f,-.98f},{-.10f,.36f,-.92f});P.yaw=22;P.pitch=6;P.roll=-5;P.bob=.03f;P.tailUp=.10f;P.tailSide=-.25f;}
  return P;}
}
vec3 gFoxTop[3];      // top of the collar
vec3 gFoxRing[3][2]; // where the reins and traces attach (world)
void buildFoxes(World&w){Scene&S=w.s;
  Material hide;hide.name="hide";hide.eval=[](const Hit&h,Surf&s){s.base=oklch(.86f,.020f,60);s.trans=oklch(.86f,.03f,40)*.1f;s.rough=.7f;s.spec=.3f;(void)h;};int mHide=S.mat(hide);
  Material earIn;earIn.name="earIn";earIn.eval=[](const Hit&h,Surf&s){float v=h.uv.y;s.base=mix(oklch(.70f,.050f,22),oklch(.84f,.034f,28),v);s.trans=oklch(.70f,.09f,25)*.4f;s.rough=.6f;};int mEar=S.mat(earIn);
  Material fur;fur.name="fur";fur.kind=MK::HAIR;fur.eval=[](const Hit&h,Surf&s){float t=h.uv.x,r=h.A.z,tone=h.A.w;vec3 c=mix(oklch(.89f,.020f,72),oklch(.945f,.010f,85),smooth(0,.45f,t));c=mix(c,oklch(.93f,.012f,250),.5f*tone);c*=.94f+.08f*r;s.base=c;static const vec3 s0=hairSigmaFromColor(oklch(.935f,.018f,76)),s1=hairSigmaFromColor(oklch(.978f,.007f,90));s.hairSigma=mix(s0,s1,smooth(0,.5f,t))*(1.15f-.3f*r);s.hairBm=.32f;s.hairBn=.42f;};int mFur=S.mat(fur);
  Material blk;blk.name="noseLeather";blk.eval=[](const Hit&h,Surf&s){s.base=oklch(.17f,.018f,290);s.rough=.42f;s.spec=1;s.coat=.8f;s.coatRough=.16f;s.n=bump(h.ns,h.po,.0012f,[](vec3 q){return -.0011f*(1-smooth(0,.35f,worley(q*260.f).f1));});};int mBlk=S.mat(blk);
  Material eye;eye.name="foxEye";eye.eval=[](const Hit&h,Surf&s){vec3 q=normalize(h.po);float a=std::acos(clampf(q.z,-1,1));float r=a/.80f;float fb=fbm(vec3(std::atan2(q.y,q.x)*4,r*2,1),3);vec3 c=mix(oklch(.52f,.115f,66),oklch(.24f,.060f,48),smooth(.60f,.98f,r+.1f*fb));c=mix(oklch(.13f,.02f,290),c,smooth(.47f,.55f,r));c=mix(c,oklch(.15f,.02f,290),smooth(.98f,1.05f,r));s.base=c;s.rough=.3f;s.coat=1;s.coatRough=.05f;s.coatIor=1.8f;vec3 R=normalize(cross(vec3(0,1,0),h.wo));auto cl=[&](float up,float rt,float a,float b){return smooth(a,b,dot(h.ns,normalize(h.wo+vec3(0,up,0)+R*rt)));};s.emit=lightcol(.040f,75,.85f)*cl(.24f,-.15f,.976f,.987f)+lightcol(.060f,170,.045f)*cl(-.22f,.16f,.960f,.990f);/* catch-light */};int mEye=S.mat(eye);
  Material lea;lea.name="harness";lea.eval=[](const Hit&h,Surf&s){float v=h.uv.y;s.base=oklch(.44f,.150f,12)*(1+.12f*fbm(h.po*30.f,3));s.rough=.45f;s.coat=.35f;s.coatRough=.25f;float d=std::fabs(fract(v*2)-.5f);float st=smooth(.03f,.0f,std::fabs(d-.17f)-.012f)*smooth(.2f,.45f,.5f+.5f*std::sin(h.uv.x*420));s.base=mix(s.base,oklch(.86f,.10f,85),st);};int mLea=S.mat(lea);
  Mesh gold,strap;Spheres bells;
  const vec3 at[3]={{.40f,0,2.62f},{-.40f,0,2.50f},{.02f,0,4.62f}};const float yaw[3]={1.5f,-1.5f,3.f};
  int NF=gDetail<.8f?150000:560000;float rad=gDetail<.8f?.00150f:.00082f;
  for(int k=0;k<3;k++){Fox F;F.P=poseOf(k);F.build();Xf X=xfT(at[k])*xfR({0,1,0},yaw[k]*PI/180)*xfS(FS*(k==2?1.03f:1.f));std::string id="foxA_"+std::to_string(k);
    Mesh body=cached(id+"_body",[&]{return meshSDF([&](vec3 p){return F.sd(p);},{-.45f,-.03f,-1.80f},{.45f,1.45f,1.25f},gDetail<.8f?.011f:.007f,1.f);});
    Mesh ears,earFur;for(int s=-1;s<=1;s+=2){Xf E=F.head*xfT({s*.082f,.205f,.105f})*xfR({0,1,0},s*24*PI/180)*xfR({0,0,1},-s*17*PI/180)*xfR({1,0,0},-10*PI/180);Mesh o=earMesh(s,false),i=earMesh(s,true);ears.append(o,E);Mesh ii;ii.append(i,E);{Mesh g=ii;g.normals();vec3 fz=E.vec({0,0,1});for(auto&n:g.N)if(dot(n,fz)<0)n=-n;Mesh&t=earFur;uint32_t o0=t.P.size();for(size_t q=0;q<g.P.size();q++){t.P.push_back(g.P[q]);t.N.push_back(g.N[q]);t.UV.push_back(g.UV[q]);}for(auto f:g.F){for(auto&q:f)q+=o0;t.F.push_back(f);}}Mesh wi;wi.append(ii,X);S.add(wi,mEar);}ears.normals();
    Curves fc=cachedC(id+"_fur",[&]{Curves c=growFur(body,NF,31+k,rad,.026f,[&](vec3 p,vec3 n,vec2){return F.fur(p,n);});
        c.append(growFur(ears,NF/9,51+k,rad*.8f,.014f,[&](vec3 p,vec3 n,vec2 uv){FurP o;vec3 up=F.head.vec({0,1,0}),bk=F.head.vec({0,0,-1});vec3 out=dot(n,bk)>0?n:n;(void)out;o.len=.030f+.048f*smooth(.55f,0.f,uv.y);o.lift=.55f;o.clump=.3f;o.flow=normalize(up*1.f+bk*.35f);if(dot(n,bk)<0)o.len*=.9f;return o;}));
        // the opening itself is lined with soft down leaning up and inwards
        c.append(growFur(earFur,NF/12,61+k,rad*.75f,.016f,[&](vec3 p,vec3 n,vec2 uv){FurP o;(void)p;(void)n;vec3 up=F.head.vec({0,1,0}),sx=F.head.vec({1,0,0});float a=uv.x*2-1;o.len=.026f+.030f*smooth(.8f,.05f,uv.y);o.lift=.72f;o.clump=.45f;o.flow=normalize(up*1.f-sx*(a*.9f));return o;}));
        // long pale hairs springing from the inner edge of the ear across the opening
        for(int s=-1;s<=1;s+=2){Xf E=F.head*xfT({s*.082f,.205f,.105f})*xfR({0,1,0},s*24*PI/180)*xfR({0,0,1},-s*17*PI/180)*xfR({1,0,0},-10*PI/180);Rng r(7+s);for(int i=0;i<(gDetail<.8f?1100:4200);i++){float v=r.f(0,.62f);float side=r.f()<.72f?-1.f:1.f;float w=.062f*std::pow(1-std::pow(v,2.6f),.5f);vec3 p=vec3(s*side*w*r.f(.55f,1),.112f*v,-.012f*r.f());vec3 d=normalize(vec3(-s*side*r.f(.3f,.9f),r.f(.5f,1.1f),r.f(.15f,.45f)));float L=r.f(.045f,.085f)*(1-.4f*v);std::vector<vec3> q;for(int j=0;j<6;j++){q.push_back(E.pt(p));p+=d*(L/5);d=normalize(d+vec3(0,.05f,-.08f));}c.strand(q,[&](float t){return rad*(1-.8f*t);},r.f(),.3f);}}
        // whiskers
        Rng r(3);for(int s=-1;s<=1;s+=2)for(int i=0;i<16;i++){vec3 p(s*r.f(.030f,.046f),r.f(.018f,.042f),F.mz(r.f(.325f,.385f)));vec3 d=normalize(vec3(s*1.f,r.f(-.25f,.25f),r.f(-.55f,.05f)));float L=r.f(.09f,.20f);std::vector<vec3> q;for(int j=0;j<7;j++){q.push_back(F.head.pt(p));p+=d*(L/6);d=normalize(d+vec3(0,-.05f,-.10f));}c.strand(q,[&](float t){return .0010f*(1-.85f*t);},r.f(),0);}
        return c;});
    int ob=S.object({Scene::G(body,mHide),Scene::G(ears,mHide),Scene::G(fc,mFur)});S.inst(ob,X,vec4(k,0,0,0));
    // eyes, lids, nose, mouth
    {Mesh ball=lathe({{1e-5f,-1},{.38f,-.92f},{.71f,-.71f},{.92f,-.38f},{1,0},{.92f,.38f},{.71f,.71f},{.38f,.92f},{1e-5f,1}},28);{Mesh b;const int n=40;for(int j=0;j<=n;j++)for(int i=0;i<2*n;i++){float a=PI*j/n,q=PI*i/n;b.P.push_back({std::sin(a)*std::cos(q),std::cos(a),std::sin(a)*std::sin(q)});}for(int j=0;j<n;j++)for(int i=0;i<2*n;i++){int i1=(i+1)%(2*n);b.quad(j*2*n+i,j*2*n+i1,(j+1)*2*n+i1,(j+1)*2*n+i);}b.N=b.P;ball=b;}
     int oe=S.object({Scene::G(ball,mEye)});for(int s=-1;s<=1;s+=2){vec3 c=F.head.pt({s*.0600f,.1165f,.2475f});vec3 z=normalize(F.head.vec({s*.42f,-.02f,1.f})),x=normalize(cross(F.head.vec({0,1,0}),z)),y=cross(z,x);S.inst(oe,X*xfBasis(x*.0232f,y*.0232f,z*.0232f,c));
       std::vector<vec3> lid;for(int i=0;i<40;i++){float a=2*PI*i/40;float cx=std::cos(a),sy=std::sin(a);float xx=.0235f*cx,yy=.0178f*std::copysign(std::pow(std::fabs(sy),1.08f),sy);yy+=.09f*xx;/* slant: outer corner higher */vec3 dir=normalize(vec3(s*(.42f+xx*36),-.02f+yy*40,1.f));vec3 q=vec3(s*.0600f,.1165f,.2475f)+dir*.0238f;lid.push_back(X.pt(F.head.pt(q)));}S.add(sweep(lid,[](float t,float th){float r=.0021f*(1+.5f*std::fabs(std::cos(t*2*PI)));return vec2(r*std::cos(th),r*std::sin(th));},120,8,true),mBlk);}
     Mesh ns=meshSDF([](vec3 p){vec3 q(std::fabs(p.x),p.y,p.z);float d=sdEll(q,{0,0,0},{.0260f,.0195f,.0200f});d=smin(d,sdEll(q,{.012f,-.003f,.008f},{.0125f,.0115f,.0115f}),.008f);d=smax(d,-sdCap(q,{.0105f,-.002f,.024f},{.0235f,.001f,.012f},.0042f,.0030f),.004f);d=smax(d,-sdBox(q-vec3(0,-.012f,.018f),{.0010f,.012f,.010f},.0005f),.003f);return d;},{-.04f,-.03f,-.03f},{.04f,.03f,.03f},.0012f);Mesh nw;nw.append(ns,X*F.head*xfT({0,.0470f,Fox::mz(.4300f)}));S.add(nw,mBlk);
     for(int s=-1;s<=1;s+=2){std::vector<vec3> m={{0,.024f,.425f},{s*.010f,.0165f,.417f},{s*.0275f,.0140f,.385f},{s*.040f,.0115f,.340f},{s*.050f,.0145f,.290f},{s*.060f,.0260f,.250f}};std::vector<vec3> q;for(auto&v:m)v.z=Fox::mz(v.z);for(int i=0;i<=20;i++){vec3 p=catmull(m,i/20.f);for(int it=0;it<6;it++){float e=.002f;float d=Fox::headSD(p);vec3 g=normalize(vec3(Fox::headSD(p+vec3(e,0,0))-Fox::headSD(p-vec3(e,0,0)),Fox::headSD(p+vec3(0,e,0))-Fox::headSD(p-vec3(0,e,0)),Fox::headSD(p+vec3(0,0,e))-Fox::headSD(p-vec3(0,0,e))));p-=g*(d-.0040f*(i>1));}q.push_back(X.pt(F.head.pt(p)));}S.add(sweep(q,[](float t,float th){float r=.0022f*(1-.6f*t);return vec2(r*std::cos(th),r*std::sin(th));},60,8),mBlk);}}
    // harness: padded collar in the neck fur, girth strap, gold rings and bells
    auto ring=[&](vec3 c,vec3 n,float off,float a0,int N){std::vector<vec3> r;Frame f(n,vec3(1,0,0));for(int i=0;i<N;i++){float a=a0+2*PI*i/N;vec3 d=f.t*std::cos(a)+f.b*std::sin(a);float t=.02f;for(int q=0;q<120;q++){float s=F.sd(c+d*t);if(s>-.0005f)break;t+=std::max(.002f,-s*.8f);}r.push_back(c+d*(t+off));}for(int it=0;it<6;it++){auto q=r;for(int i=0;i<N;i++)r[i]=(q[(i+N-1)%N]+q[i]*2+q[(i+1)%N])*.25f;}return r;};
    auto col=ring(F.cC,F.cN,.040f,0,72),gir=ring({0,.64f+F.P.bob,.16f},{0,0,1},.032f,0,72);std::vector<vec3> cw,gw;for(auto&p:col)cw.push_back(X.pt(p));for(auto&p:gir)gw.push_back(X.pt(p));vec3 cn=normalize(X.vec(F.cN)),gn=normalize(X.vec({0,0,1}));
    auto band=[&](const std::vector<vec3>&p,vec3 ax,float wd,float th0){Mesh m=sweep(p,[=](float,float th){float c=std::cos(th),s=std::sin(th);return vec2(wd*std::copysign(std::pow(std::fabs(c),.45f),c),th0*std::copysign(std::pow(std::fabs(s),.6f),s));},280,20,true,ax);strap.append(m);};
    gFoxTop[k]=cw[0];for(auto&p:cw)if(p.y>gFoxTop[k].y)gFoxTop[k]=p;vec3 cc(0),gc(0);for(auto&p:cw)cc+=p/72.f;for(auto&p:gw)gc+=p/72.f;
    // orient the band: profile x along the axis. rebuild by explicit frames
    auto band2=[&](const std::vector<vec3>&p,vec3 ax,vec3 c,float wd,float th0){Mesh m=gridMesh(280,16,[&](float u,float v){vec3 q=catmull(p,fract(u)*0+u*(1.f));(void)q;float x=fract(u)*p.size();int i=(int)x%p.size();vec3 a=mix(p[i],p[(i+1)%p.size()],x-(int)x);vec3 o=normalize((a-c)-ax*dot(a-c,ax));float th=2*PI*v;float cs=std::cos(th),sn=std::sin(th);return a+ax*(wd*std::copysign(std::pow(std::fabs(cs),.4f),cs))+o*(th0*std::copysign(std::pow(std::fabs(sn),.7f),sn));},true);strap.append(m);};(void)band;
    band2(cw,cn,cc,.0135f,.0065f);band2(gw,gn,gc,.0105f,.0042f);
    for(int i=0;i<13;i++){int j=(72*3/4+36+ (i-6)*4+72*4)%72;/* lower front arc */vec3 p=cw[j];vec3 o=normalize((p-cc)-cn*dot(p-cc,cn));vec3 c=p+o*.0185f+cn*.004f;Mesh b=lathe({{.001f,-1},{.45f,-.92f},{.82f,-.60f},{.99f,-.16f},{1.06f,-.05f},{1.06f,.05f},{.99f,.16f},{.82f,.60f},{.45f,.92f},{.18f,1.02f},{.18f,1.25f},{.001f,1.28f}},24);gold.append(b,xfAlign(c,-o+vec3(0,.6f,0),.0122f,i));}
    for(int s=0;s<2;s++){int j=s?36:0;vec3 p=gw[j];vec3 o=normalize(p-gc);vec3 r=p+o*.010f;std::vector<vec3> t;for(int i=0;i<16;i++){float a=2*PI*i/16;t.push_back(r+vec3(0,std::sin(a)*.016f,std::cos(a)*.016f));}gold.append(sweep(t,[](float,float th){return vec2(.0026f*std::cos(th),.0026f*std::sin(th));},40,8,true));gFoxRing[k][o.x>0?0:1]=r;}
    // strap from collar to girth along the flank
    for(int s=0;s<2;s++){vec3 a=cw[s?36:0],b=gw[s?36:0];std::vector<vec3> q;for(int i=0;i<=12;i++){float t=i/12.f;vec3 p=mix(a,b,t);vec3 l=xfInv(X).pt(p);for(int it=0;it<8;it++){float e=.004f;float d=F.sd(l);vec3 g=normalize(vec3(F.sd(l+vec3(e,0,0))-F.sd(l-vec3(e,0,0)),F.sd(l+vec3(0,e,0))-F.sd(l-vec3(0,e,0)),F.sd(l+vec3(0,0,e))-F.sd(l-vec3(0,0,e))));l+=g*(.050f-d);}q.push_back(X.pt(l));}strap.append(sweep(q,[](float,float th){return vec2(.0040f*std::cos(th),.0085f*std::sin(th));},60,10));}
  }
  // traces: from the girth rings back to the sleigh; the leader pulls between the pair
  auto rope=[&](vec3 a,vec3 b,float sag,float r){std::vector<vec3> p;for(int i=0;i<=16;i++){float t=i/16.f;p.push_back(mix(a,b,t)-vec3(0,sag*4*t*(1-t),0));}strap.append(sweep(p,[=](float t,float th){float q=r*(1+.10f*std::sin(th*2+t*900));return vec2(q*std::cos(th),q*std::sin(th));},700,8));};
  for(int k=0;k<2;k++)for(int s=0;s<2;s++)rope(gFoxRing[k][s],{(k?-.20f:.20f)+(s?-.085f:.085f),TRACE_Y,TRACE_Z+.012f},.03f,.0042f);
  rope(gFoxRing[2][0],{.045f,TRACE_Y,TRACE_Z+.012f},.05f,.0042f);rope(gFoxRing[2][1],{-.045f,TRACE_Y,TRACE_Z+.012f},.05f,.0042f);
  S.add(strap,mLea);S.add(gold,w.mGold);printf("foxes done\n");
}
