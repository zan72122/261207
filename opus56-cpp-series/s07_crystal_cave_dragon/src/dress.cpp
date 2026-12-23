// dress.cpp — ball gown: tailored bodice from the posed body, XPBD-simulated satin skirt + tulle overskirt, puff sleeves, trims
#include "world.h"
#include "human.h"
#include "cloth.h"
#include <map>
#include "dressdata.h"
static float topLine(vec3 q){ // sweetheart neckline in rest space (dm): q.z>0 front
  float ax=std::fabs(q.x);float front=3.62f+.34f*std::exp(-sqr((ax-.78f)/.42f))-.10f*gauss(ax,.16f);float side=3.42f,back=3.15f+.1f*ax;float f=smooth(-.05f,.55f,q.z-.15f);float s=smooth(1.05f,1.45f,ax);return mix(mix(back,front,f),side,s*.8f);}
static float botLine(vec3 q){float ax=std::fabs(q.x);float f=smooth(-.1f,.5f,q.z-.2f);return mix(1.42f-.10f*gauss(ax,.5f),1.50f-.62f*std::exp(-ax/.34f),f);}
struct TorsoHit{vec3 p,n,q;};
struct Torso{ PolyMesh pm; std::vector<vec3> Q,N; }; // subdivided posed torso w/ rest coords
static Torso&torso(){static Torso*t=nullptr;if(t)return *t;t=new Torso;Human&H=princess().H;PolyMesh pm;pm.P=H.W;pm.V.assign(4,std::vector<float>(H.P.size()));std::vector<char> armB(H.B.size(),0);for(size_t i=0;i<H.B.size();i++){int k=i;while(k>=0){if(H.B[k].name.rfind("upperarm01",0)==0){armB[i]=1;break;}k=H.B[k].parent;}}
  for(size_t i=0;i<H.P.size();i++){for(int c=0;c<3;c++)pm.V[c][i]=H.P[i][c];float a=0,w=0;for(auto&e:H.wt[i]){w+=e.second;if(armB[e.first])a+=e.second;}pm.V[3][i]=w>0?a/w:0;}
  int body=H.gid["body"];for(auto&f:H.F)if(f.grp==body){float y=0,a=0;for(auto v:f.v){y+=H.P[v].y/f.v.size();a+=pm.V[3][v]/f.v.size();}if(y>-.6f&&y<4.7f&&a<.75f)pm.F.push_back(f.v);}
  for(int l=0;l<2;l++)pm=catmullClark(pm);t->Q.resize(pm.P.size());for(size_t i=0;i<pm.P.size();i++)t->Q[i]={pm.V[0][i],pm.V[1][i],pm.V[2][i]};t->N=triangulate(pm).N;t->pm=pm;return *t;}
// marching-triangles clip: keep g>0; returns boundary segments too
static Mesh clipMesh(const Mesh&m,const std::vector<float>&g,std::vector<vec3>&Q,std::vector<std::array<uint32_t,2>>&cut){Mesh r=m;r.F.clear();std::map<std::pair<uint32_t,uint32_t>,uint32_t> em;auto E=[&](uint32_t a,uint32_t b){auto k=std::minmax(a,b);auto it=em.find(k);if(it!=em.end())return it->second;float t=g[a]/(g[a]-g[b]);uint32_t id=r.P.size();r.P.push_back(mix(m.P[a],m.P[b],t));r.N.push_back(normalize(mix(m.N[a],m.N[b],t)));Q.push_back(mix(Q[a],Q[b],t));em[k]=id;return id;};
  for(auto&f:m.F){int in[3],n=0;for(int k=0;k<3;k++)n+=in[k]=g[f[k]]>0;if(n==3)r.F.push_back(f);else if(n==1){int k=in[0]?0:(in[1]?1:2);uint32_t a=f[k],b=E(a,f[(k+1)%3]),c=E(a,f[(k+2)%3]);r.F.push_back({a,b,c});cut.push_back({b,c});}else if(n==2){int k=!in[0]?0:(!in[1]?1:2);uint32_t a=f[(k+1)%3],b=f[(k+2)%3],c=E(b,f[k]),d=E(a,f[k]);r.F.push_back({a,b,c});r.F.push_back({a,c,d});cut.push_back({c,d});}}
  return r;}
static std::vector<std::vector<vec3>> loops(const Mesh&m,const std::vector<std::array<uint32_t,2>>&cut,std::vector<std::vector<uint32_t>>*ids=nullptr){std::map<uint32_t,uint32_t> nx;for(auto&c:cut)nx[c[0]]=c[1];std::vector<std::vector<vec3>> out;std::map<uint32_t,bool> done;for(auto&c:cut){if(done[c[0]])continue;std::vector<vec3> l;std::vector<uint32_t> li;uint32_t a=c[0];while(!done[a]&&nx.count(a)){done[a]=true;l.push_back(m.P[a]);li.push_back(a);a=nx[a];}if(l.size()>40){out.push_back(l);if(ids)ids->push_back(li);}}return out;}
static std::vector<vec3> resample(const std::vector<vec3>&p,int n,bool closed){std::vector<float> d={0};int m=p.size();for(int i=1;i<m+(closed?1:0);i++)d.push_back(d.back()+length(p[i%m]-p[i-1]));std::vector<vec3> r;for(int i=0;i<n;i++){float s=d.back()*i/(closed?n:n-1);int k=std::upper_bound(d.begin(),d.end(),s)-d.begin()-1;k=std::min(k,(int)d.size()-2);float t=(s-d[k])/std::max(1e-9f,d[k+1]-d[k]);r.push_back(mix(p[k],p[(k+1)%m],t));}return r;}
static void smoothLoop(std::vector<vec3>&p,int it){int n=p.size();for(int k=0;k<it;k++){auto q=p;for(int i=0;i<n;i++)p[i]=(q[(i+n-1)%n]+q[i]*2+q[(i+1)%n])*.25f;}}
struct BodyCol{ std::vector<std::array<vec4,2>> caps; vec3 wc; float wy; vec3 fw; float sd(vec3 p)const{float d=1e9f;for(auto&c:caps)d=std::min(d,sdCap(p,c[0].xyz(),c[1].xyz(),c[0].w,c[1].w));return d;} };
static BodyCol&bcol(){static BodyCol*b=nullptr;if(b)return *b;b=new BodyCol;Human&H=princess().H;auto J=[&](const char*n){return H.world.pt(H.jpos(n));};auto Tl=[&](const char*n){auto&x=H.B[H.b(n)];return H.world.pt(x.G.pt(x.t));};
  auto C=[&](vec3 a,vec3 c,float r0,float r1){b->caps.push_back({vec4(a,r0),vec4(c,r1)});};C(J("upperarm01.L"),J("lowerarm01.L"),.042f,.036f);C(J("lowerarm01.L"),J("wrist.L"),.036f,.026f);C(J("wrist.L"),(J("finger3-1.L")+J("finger4-1.L"))*.5f,.020f,.020f);C(J("wrist.L"),J("finger2-1.L"),.018f,.014f);C(J("wrist.L"),J("finger5-1.L"),.018f,.012f);
  for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+".L";C(J(n.c_str()),Tl(n.c_str()),.0095f,.0085f);}
  b->wc=H.world.pt(H.B[H.b("spine04")].G.pt({0,1.45f,.45f}));b->wy=b->wc.y;b->fw=normalize(H.world.vec({0,0,1}));return *b;}
// ---- kneeling volume under the gown: thighs forward, shins folded, petticoats filling a low dome
struct Under{vec3 c,fw,sd;float wy;std::vector<std::array<vec4,2>> caps;};
static Under&under(){static Under*u=nullptr;if(u)return *u;u=new Under;Human&H=princess().H;BodyCol&b=bcol();u->c=vec3(b.wc.x,0,b.wc.z);u->fw=b.fw;u->fw.y=0;u->fw=normalize(u->fw);u->sd=cross(vec3(0,1,0),u->fw);u->wy=b.wc.y;
  for(int s:{1,-1}){vec3 h=H.world.pt(H.jpos(s>0?"upperleg01.L":"upperleg01.R"));vec3 k=h+u->fw*.395f+u->sd*(s*.035f);k.y=.115f;u->caps.push_back({vec4(h+vec3(0,-.03f,0),.105f),vec4(k,.068f)});u->caps.push_back({vec4(k-vec3(0,.04f,0),.060f),vec4(h-u->fw*.10f+vec3(0,.055f-h.y,0),.055f)});}return *u;}
static float domeSD(vec3 p,float off){Under&U=under();vec3 q=p-(U.c+U.fw*.075f);vec3 l(dot(q,U.sd),p.y,dot(q,U.fw));float d=sdEll(l,vec3(0,-.04f,0),vec3(.375f+off,U.wy-.035f+off*.3f,.400f+off*.6f));for(auto&c:U.caps)d=smin(d,sdCap(p,c[0].xyz(),c[1].xyz(),c[0].w+off*.3f,c[1].w+off*.3f),.05f);return d;}
static Cloth simSkirt(const std::vector<vec3>&waist,float off,float hemCirc,float gather,float extra,uint32_t seed,float bend){Under&U=under();BodyCol&bc=bcol();int NU=280,NV=76;Cloth c;int W=waist.size();vec3 cen(0);for(auto&p:waist)cen+=p;cen=cen/float(W);float wl=0;for(int i=0;i<W;i++)wl+=length(waist[(i+1)%W]-waist[i]);
  auto wp=[&](float u){float s=fract(u)*W;int i=(int)s%W;return mix(waist[i],waist[(i+1)%W],s-(int)s);};
  auto dirOf=[&](float u){vec3 d=wp(u)-cen;d.y=0;return normalize(d);};
  auto len=[&](float u){vec3 d=dirOf(u);float f=dot(d,U.fw),r=-dot(d,U.sd);/* her right = camera side */float L=.98f+.10f*r;L=mix(L,.70f,smooth(.15f,.80f,f));L=mix(L,1.28f,smooth(.10f,.95f,-f));return L+extra;};
  c.bend=bend;
  c.init(NU,NV,[&](float u,float v){vec3 w0=wp(u),d=dirOf(u);float s=len(u)*v;float pl=std::sin(u*2*PI*38+1.7f*std::sin(u*2*PI*3+seed))*.5f+.5f*std::sin(u*2*PI*23+seed*1.3f+2*std::sin(u*2*PI*5));
      // profile: over the dome, then out along the floor
      float R=.44f+off+.05f*std::max(0.f,-dot(d,U.fw)),H=w0.y;float qa=0,r=0,y=H,acc=0;const int N=40;float pr=0,py=H;for(int i=1;i<=N;i++){float a=PI/2*i/N;float r1=R*std::sin(a),y1=H*std::cos(a)*.985f+.03f+off*.4f;float dl=std::sqrt(sqr(r1-pr)+sqr(y1-py));if(acc+dl>=s*.86f){float t=(s*.86f-acc)/dl;r=mix(pr,r1,t);y=mix(py,y1,t);qa=1;break;}acc+=dl;pr=r1;py=y1;}if(qa==0){r=pr+(s*.86f-acc);y=.03f+off*.4f;}
      float a=.0085f*smooth(0,.03f,v)+.060f*v;vec3 p=w0+d*(r+pl*a*.8f);p.y=y+.020f*std::fabs(pl)*smooth(.4f,.8f,v)+.004f;return mix(w0+d*(.003f+.005f*pl),p,smooth(0,.06f,v));},
    [&](float v){return mix(wl*gather,hemCirc,std::pow(v,.88f));},len,2);
  Rng r(seed);std::vector<vec3> ph;for(int i=0;i<4;i++)ph.push_back({r.f()*9,r.f()*9,r.f()*9});
  c.sdf=[&,off](vec3 p){float d=domeSD(p,off);d=std::min(d,p.y-(floorHeight(p.x,p.z)+.0015f+off*.10f));if(length2(p-gDragonSeat)<.30f)d=std::min(d,seatRock(p)-.004f-off*.15f);if(p.y>.33f&&d<.06f)d=std::min(d,bc.sd(p)-.003f);return d;};
  c.wind=[&,ph](vec3 p,int){float a=noise(p*7.f+ph[1])*1.2f;return vec3(a,0,-a*.7f)+ph[3]*.02f;};
  float q=gDetail<.8f?.30f:.60f;c.fric=.5f;c.damp=.992f;c.run(150*q,14);c.damp=.97f;c.run(60*q,14);c=c.up();c.wind=nullptr;c.thick=.0022f;c.damp=.975f;c.run(60*q,14);if(gDetail>=.8f){c=c.up();c.damp=.96f;c.run(34,14);}
  return c;}
static void hemPts(const Mesh&m,int U,std::vector<vec3>&o,int row){for(int i=0;i<U-1;i++)o.push_back(m.P[(size_t)row*U+i]);}
void buildDress(World&w){Scene&S=w.s;Human&H=princess().H;Torso&T=torso();BodyCol&bc=bcol();(void)bc;(void)H;
  // ---- materials ----
  auto weave=[](vec2 q,float pix){ // satin weave micro relief, q in mm
    if(pix>.00045f)return 0.f;float a=std::sin(q.x*2*PI/.22f),b=std::sin(q.y*2*PI/.30f+(std::floor(q.x/.22f)*2.2f));return .000010f*(a*.6f+.4f*b);};
  Material sat_;sat_.name="satin";sat_.eval=[=](const Hit&h,Surf&s){float v=h.uv.y;vec3 p=h.p;float n=fbm(p*6.f,3);
    vec3 c=mix(oklch(.735f,.130f,8),oklch(.870f,.075f,52),smooth(.10f,.95f,v));c*=1+.05f*n;s.base=c;s.rough=.36f;s.spec=1.3f;s.specTint=oklch(.93f,.05f,10);s.aniso=.55f;s.sheen=oklch(.9f,.05f,15)*.22f;s.sheenRough=.38f;s.trans=oklch(.80f,.11f,8)*.22f;
    if(h.pix<.0012f){float L=1.1f;vec2 q(h.uv.x*3500.f,v*L*1000.f);Frame f(h.ns,h.T);float e=.03f;float h0=weave(q,h.pix),hu=weave({q.x+e,q.y},h.pix),hv=weave({q.x,q.y+e},h.pix);vec3 n1=normalize(h.ns-f.t*((hu-h0)/(e*.001f))-f.b*((hv-h0)/(e*.001f)));s.n=bump(n1,p,.004f,[](vec3 q){return .00045f*fbm(q*38.f,2);});}};
  int mSat=S.mat(sat_);
  Material slv=sat_;slv.name="sleeveSatin";slv.eval=[base=sat_.eval](const Hit&h,Surf&s){base(h,s);s.base=mix(oklch(.755f,.124f,13),oklch(.822f,.098f,40),smooth(.05f,1.f,h.uv.y))*(1+.05f*fbm(h.p*6.f,3));}; // one gentle blush: on a short puff the gown's full pink-to-peach ramp turns every overlapping fold into a colour patch
  int mSlv=S.mat(slv);
  Material bod=sat_;bod.name="bodiceSatin";auto Qs=std::make_shared<std::vector<vec3>>();auto Fs=std::make_shared<std::vector<std::array<uint32_t,3>>>();
  bod.eval=[=](const Hit&h,Surf&s){auto&f=(*Fs)[h.prim];vec3 q=(*Qs)[f[0]]*h.bary.x+(*Qs)[f[1]]*h.bary.y+(*Qs)[f[2]]*h.bary.z;float ax=std::fabs(q.x);
    // princess seams & centre front, boning channels with stitch rows
    float a=std::atan2(q.x,q.z-.3f);float seam=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f})seam=std::min(seam,std::fabs(std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0))*std::max(.6f,length(vec2(q.x,q.z-.3f))));
    s.base=oklch(.715f,.135f,8);s.base*=1+.05f*fbm(q*5.f,3);s.rough=.33f;s.spec=1.3f;s.specTint=oklch(.93f,.05f,10);s.aniso=-.5f;s.T=vec3(0,1,0);s.sheen=oklch(.9f,.05f,15)*.2f;s.trans=vec3(0);(void)ax;
    auto hf=[&](float d,float y){float r=-.0011f*gauss(d,.012f)+.0009f*gauss(d-.055f,.022f);float st=.5f+.5f*std::sin(y*100*2*PI/2.2f);r-=.00035f*gauss(d-.10f,.0055f)*smooth(.25f,.6f,st);return r;};
    Frame fr(h.ns,vec3(0,1,0));float e=.004f;float ss=0;{float q2=0;(void)q2;}
    // derivative of seam distance w.r.t. horizontal is approx +-1 (dm -> 0.1 m)
    float dd=(hf(seam+e,q.y)-hf(std::max(0.f,seam-e),q.y))/(2*e*.1f);float sgn=0;{float best=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f}){float v=std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0);if(std::fabs(v)<best){best=std::fabs(v);sgn=v>0?1:-1;}}sgn*=a>0?1:-1;}
    vec3 side=normalize(cross(vec3(0,1,0),h.ns));ss=dd*sgn;s.n=normalize(h.ns-side*ss);s.n=bump(s.n,h.p,.002f,[&](vec3 p){float r=.0003f*fbm(p*45.f,2);if(h.pix<.0004f)r+=.000010f*std::sin(p.y*2*PI/.00028f);return r;});};
  int mBod=S.mat(bod);
  Material pip=sat_;pip.name="piping";pip.eval=[](const Hit&h,Surf&s){s.base=oklch(.74f,.118f,2);s.rough=.34f;s.spec=1.3f;s.sheen=oklch(.9f,.05f,15)*.2f;float tw=std::sin(h.uv.x*2600.f+h.uv.y*2*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.25f*tw));};int mPip=S.mat(pip);
  // tulle: hexagonal net; at distance becomes average opacity. glitter dots
  Material tul;tul.name="tulle";tul.thin=true;tul.eval=[](const Hit&h,Surf&s){float graz=std::fabs(dot(h.ns,h.wo));float a=.20f;vec2 q(h.uv.x*4200.f,h.uv.y*1180.f);if(h.pix<.00022f){vec2 g=q*(1/1.15f);float sx=1.7320508f;auto hexd=[&](vec2 p){vec2 r(1,sx),hh=r*.5f;auto md=[](float x,float m){return x-m*std::floor(x/m);};vec2 A(md(p.x,r.x)-hh.x,md(p.y,r.y)-hh.y),B(md(p.x-hh.x,r.x)-hh.x,md(p.y-hh.y,r.y)-hh.y);vec2 G=dot(A,A)<dot(B,B)?A:B;G.x=std::fabs(G.x);G.y=std::fabs(G.y);return .5f-std::max(G.x,G.x*.5f+G.y*(sx*.5f));};float d=hexd(g);float w=clampf(h.pix*1000/1.15f,.02f,.3f);a=mix(.20f,1-smooth(.055f,.055f+w,d),1-smooth(.00012f,.00022f,h.pix));}
    s.alpha=1-std::pow(1-a,1/std::max(.22f,graz));s.alpha=sat(s.alpha);vec3 tc=mix(oklch(.86f,.085f,12),oklch(.92f,.050f,60),smooth(.1f,.9f,h.uv.y));s.base=tc;s.trans=tc*.55f;s.rough=.45f;s.spec=.8f;s.alphaTint=vec3(1);
    vec3 cid=hash3((int)std::floor(q.x/9),(int)std::floor(q.y/9),3);if(cid.x<.10f+.25f*h.uv.y){vec2 c((std::floor(q.x/9)+.2f+.6f*cid.y)*9,(std::floor(q.y/9)+.2f+.6f*cid.z)*9);float rr=length(q-c);if(rr<.85f){s.alpha=.85f;s.base=oklch(.955f,.028f,350);s.metal=.25f;s.rough=.14f;s.spec=1.f;vec3 r=hash3((int)(c.x*7),(int)(c.y*7),9)*2-1;s.n=normalize(h.ns+r*.42f);}}};
  int mTul=S.mat(tul);
  Material lac;lac.name="lace";lac.thin=true;lac.eval=[](const Hit&h,Surf&s){vec2 q(h.uv.x*1000,h.uv.y*17);float cell=6.2f;float x=q.x/cell;float cx=(x-std::floor(x)-.5f)*cell;float edge=15.2f+1.7f*std::cos(cx/cell*2*PI);float a=0;auto ln=[&](float d,float wd){a=std::max(a,1-smooth(wd,wd+.10f+h.pix*600,std::fabs(d)));};
    float r=length(vec2(cx,q.y-10.2f)),an=std::atan2(q.y-10.2f,cx);ln(r-(1.75f+.65f*std::cos(5*an)),.20f);a=std::max(a,1-smooth(.55f,.75f,r));ln(q.y-edge,.38f);ln(q.y-edge+1.1f,.14f);ln(q.y-4.6f-1.1f*std::cos(cx/cell*2*PI+PI),.24f);ln(q.y-3.2f,.2f);if(q.y<3)a=std::max(a,.92f);
    float n1=std::fabs(fract((q.x+q.y)/1.05f)-.5f),n2=std::fabs(fract((q.x-q.y)/1.05f)-.5f);float net=1-smooth(.06f,.13f+h.pix*500,std::min(n1,n2)*1.f);a=std::max(a,.85f*net);if(q.y>edge+.35f)a=0;s.alpha=sat(a);s.base=oklch(.93f,.040f,10);s.trans=oklch(.92f,.045f,10)*.35f;s.rough=.55f;s.sheen=oklch(.95f,.02f,10)*.25f;s.alphaTint=vec3(1);};int mLac=S.mat(lac);
  Material thr;thr.name="thread";thr.eval=[](const Hit&h,Surf&s){float j=h.ia.x;s.base=h.ia.y>.5f?oklch(.86f,.055f,20+30*j):mix(oklch(.90f,.055f,4),oklch(.95f,.022f,40),j);s.rough=.30f;s.spec=1.5f;s.aniso=.6f;s.sheen=oklch(.95f,.03f,10)*.25f;s.trans=s.base*.15f;Frame f(h.ns,h.T);float st=std::sin(h.uv.x*62.f);s.n=normalize(h.ns+f.b*(.35f*st*(1-smooth(.0002f,.0006f,h.pix))));};int mThr=S.mat(thr);
  // ---- bodice ----
  std::vector<vec3> waist;std::vector<std::vector<vec3>> bl;
  {Mesh m;m.P=T.pm.P;m.N=T.N;for(auto&f:T.pm.F)m.quad(f[0],f[1],f[2],f[3]);std::vector<vec3> Q=T.Q;
    std::vector<std::vector<uint32_t>> nb(m.P.size());for(auto&f:T.pm.F)for(int k=0;k<4;k++){nb[f[k]].push_back(f[(k+1)%4]);nb[f[k]].push_back(f[(k+3)%4]);}
    std::vector<vec3> B0=m.P;for(size_t i=0;i<m.P.size();i++)m.P[i]+=m.N[i]*.0045f;
    for(int it=0;it<90;it++){auto P=m.P;pfor(P.size(),[&](size_t i){if(nb[i].empty())return;vec3 s(0);for(auto n:nb[i])s+=P[n];s=s/float(nb[i].size());vec3 p=mix(P[i],s,.7f);float d=dot(p-B0[i],m.N[i]);float mn=.0028f;if(d<mn)p+=m.N[i]*(mn-d);m.P[i]=p;},512);}
    m.normals();std::vector<float> g(m.P.size());for(size_t i=0;i<g.size();i++)g[i]=std::min(topLine(Q[i])-Q[i].y,Q[i].y-botLine(Q[i]));std::vector<std::array<uint32_t,2>> cut;std::vector<vec3> Q2=Q;Mesh b=clipMesh(m,g,Q2,cut);bl=loops(b,cut);
    // skirt waist loop: a little above the bodice bottom edge, just inside
    std::vector<float> g2(m.P.size());for(size_t i=0;i<g2.size();i++)g2[i]=Q[i].y-(botLine(Q[i])+.10f);std::vector<std::array<uint32_t,2>> c2;std::vector<vec3> Q3=Q;std::vector<float> dummy;Mesh wm=clipMesh(m,g2,Q3,c2);auto wl=loops(wm,c2);size_t bi=0;for(size_t i=0;i<wl.size();i++)if(wl[i].size()>wl[bi].size())bi=i;waist=resample(wl[bi],720,true);smoothLoop(waist,30);
    vec3 cen(0);for(auto&p:waist)cen+=p;cen=cen/720.f;for(auto&p:waist){vec3 d=p-cen;d.y=0;p-=normalize(d)*.0015f;}
    // orientation: counter-clockwise seen from above so that outward normals result
    {float ar=0;for(int i=0;i<720;i++){vec3 a=waist[i]-cen,c=waist[(i+1)%720]-cen;ar+=a.x*c.z-a.z*c.x;}if(ar>0)std::reverse(waist.begin(),waist.end());}
    *Qs=Q2;*Fs=b.F;S.add(b,mBod);{auto&D=gDress;D.bodice=b;D.loops=bl;D.mSatin=mSat;D.mSleeve=mSlv;D.mPiping=mPip;D.mLace=mLac;D.mThread=mThr;D.axis=bc.wc;D.fw=bc.fw;D.topY=-1e9f;D.botY=1e9f;for(auto&f:b.F)for(auto v:f){D.topY=std::max(D.topY,b.P[v].y);D.botY=std::min(D.botY,b.P[v].y);}D.midY=.5f*(D.topY+D.botY);}
    for(auto&l:bl){auto p=resample(l,900,true);smoothLoop(p,14);S.add(sweep(p,[](float,float th){return vec2(.0021f*std::cos(th),.0021f*std::sin(th));},1400,14,true),mPip);} 
  }
  // ---- skirts ----
  Mesh sk=cached(CK("skirt")+poseKey(),[&]{Cloth c=simSkirt(waist,.0f,8.6f,2.3f,.0f,3,.10f);return c.mesh();});S.add(sk,mSat);
  Mesh tl=cached(CK("tulle")+poseKey(),[&]{Cloth c=simSkirt(waist,.024f,10.0f,2.6f,.05f,11,.05f);return c.mesh();});S.add(tl,mTul);gDress.tulle=tl;gDress.skirt=sk;
  for(auto*m:{&sk}){int U=0;while(U<(int)m->UV.size()&&m->UV[U].y==0)U++;std::vector<vec3> hp;hemPts(*m,U,hp,(int)(m->P.size()/U)-1);S.add(sweep(hp,[](float,float th){return vec2(.0024f*std::cos(th),.0024f*std::sin(th));},(int)hp.size(),8,true),mPip);}
}
