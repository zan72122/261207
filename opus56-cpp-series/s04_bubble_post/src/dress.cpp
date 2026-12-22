// dress.cpp — ball gown: tailored bodice from the posed body, XPBD-simulated satin skirt + tulle overskirt, puff sleeves, trims
#include "world.h"
#include "human.h"
#include "cloth.h"
#include <map>
#include "dressdata.h"
#include "bodysdf.h"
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
constexpr float R_IN=BUB_R*.978f; // the cloth lies on the inside of the film
struct BodyCol{ std::vector<std::array<vec4,2>> caps; size_t legs=0; vec3 wc,fw,lf;
  // stiff petticoat: a low dome over the folded legs, trimmed so that the skirt always has room between it and the film
  float dome(vec3 p)const{const vec3 r(.375f,.185f,.425f);vec3 q=p-(PELVIS+fw*.13f-lf*.03f-vec3(0,.045f,0));q=vec3(dot(q,lf),q.y,dot(q,fw));float az=std::atan2(q.x,q.z);float k=1+.022f*std::sin(az*7+.8f)+.016f*std::sin(az*11+2.f);q=vec3(q.x/k,q.y,q.z/k);float a=length(q/r),b=length(q/(r*r));float e=b>1e-6f?a*(a-1)/b:-.18f;return std::max(e,length(p-BUB_C)-(R_IN-.040f));}
  float sd(vec3 p,bool arm=true)const{float d=dome(p);for(size_t i=0;i<(arm?caps.size():legs);i++){auto&c=caps[i];d=smin(d,sdCap(p,c[0].xyz(),c[1].xyz(),c[0].w,c[1].w),i<legs?.06f:.012f);}return d;} };
static BodyCol&bcol(){static BodyCol*b=nullptr;if(b)return *b;b=new BodyCol;Human&H=princess().H;auto J=[&](const char*n){return H.world.pt(H.jpos(n));};auto Tl=[&](const char*n){auto&x=H.B[H.b(n)];return H.world.pt(x.G.pt(x.t));};
  auto C=[&](vec3 a,vec3 c,float r0,float r1){b->caps.push_back({vec4(a,r0),vec4(c,r1)});};b->fw=normalize(H.world.vec({0,0,1}));b->lf=normalize(H.world.vec({1,0,0}));vec3 f=b->fw,l=b->lf,Y(0,1,0);
  // legs folded to one side under the skirt
  vec3 pl=PELVIS;C(pl+l*.06f+Y*.0f,pl-l*.06f+Y*.0f,.135f,.135f);vec3 kL=pl+f*.40f+l*.20f-Y*.045f,kR=pl+f*.42f-l*.02f-Y*.045f;C(pl+l*.08f,kL,.095f,.066f);C(pl-l*.08f,kR,.095f,.066f);C(kL,pl+f*.10f-l*.20f-Y*.06f,.058f,.045f);C(kR,pl-f*.02f-l*.30f-Y*.02f,.055f,.042f);C(pl-f*.02f-l*.30f-Y*.02f,pl-f*.10f-l*.42f+Y*.03f,.040f,.025f);
  b->legs=b->caps.size();
  C(J("lowerarm01.L"),J("wrist.L"),.034f,.024f);C(J("wrist.L"),J("finger3-1.L"),.018f,.013f);C(J("wrist.L"),J("finger2-1.L"),.018f,.012f);C(J("wrist.L"),J("finger5-1.L"),.018f,.011f);for(int q=1;q<=5;q++)for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(q)+"-"+std::to_string(k)+".L";C(J(n.c_str()),Tl(n.c_str()),.0085f,.0075f);}
  b->wc=H.world.pt(H.B[H.b("spine04")].G.pt({0,1.45f,.45f}));return *b;}
static float bowl(vec3 p){return R_IN-length(p-BUB_C);}
static Cloth simSkirt(const std::vector<vec3>&waist,float hemCirc,float gather,float len,uint32_t seed,float bend,const VoxSDF*under){BodyCol&b=bcol();int NU=260,NV=64;Cloth c;int W=waist.size();vec3 cen(0);for(auto&p:waist)cen+=p;cen=cen/float(W);float wl=0;for(int i=0;i<W;i++)wl+=length(waist[(i+1)%W]-waist[i]);
  auto wp=[&](float u){float s=fract(u)*W;int i=(int)s%W;return mix(waist[i],waist[(i+1)%W],s-(int)s);};c.bend=bend;float lift=under?.05f:0;
  c.init(NU,NV,[&](float u,float v){vec3 p=wp(u);vec3 d=p-cen;d.y=0;d=normalize(d);float L=len*v;float pl=std::sin(u*2*PI*30+1.7f*std::sin(u*2*PI*3+seed))*.5f+.5f*std::sin(u*2*PI*19+seed*1.3f+2*std::sin(u*2*PI*5));vec3 q=p+d*(L*.80f)+vec3(0,.10f*std::sin(PI*std::min(1.f,v*1.3f))+lift*smooth(0,.2f,v)+(.012f*smooth(0,.05f,v)+.045f*v)*pl,0);vec3 e=q-BUB_C;float el=length(e);if(el>R_IN*.97f)q=BUB_C+e*(R_IN*.97f/el);return q;},
    [&](float v){return mix(wl*gather,hemCirc,std::pow(v,.90f));},[&](float){return len;},2);
  Rng r(seed);std::vector<vec3> ph;for(int i=0;i<4;i++)ph.push_back({r.f()*9,r.f()*9,r.f()*9});
  bool arm=false; // the hand is laid on the skirt once it has settled
  c.sdf=[&,under](vec3 p){float d=bowl(p);d=std::min(d,b.sd(p,arm)-(under?.0175f:.006f));return d;};
  c.wind=[&,ph](vec3 p,int){float a=noise(p*6.f+ph[1])*1.6f;return vec3(a,.0f,-a*.7f);};c.fric=.12f;
  c.damp=.992f;c.run(80,14);arm=true;c.damp=.97f;c.run(36,14);c=c.up();c.wind=nullptr;c.thick=.0022f;c.damp=.975f;c.run(gDetail<.8f?18:36,14);if(gDetail>=.8f){c=c.up();c.damp=.96f;c.run(16,14);}
  if(!under){ // press the hem: the last rows settle into soft waves instead of sharp paper-like pleats
    int it=std::max(6,int(70*sqr(c.nu/1040.f)));for(int k=0;k<it;k++){auto x=c.x;pfor(c.nv,[&](size_t j){float v=j/float(c.nv-1),w=.62f*smooth(.62f,.90f,v);if(w<=0)return;for(int i=0;i<c.nu;i++){vec3 a=(x[c.id((i+1)%c.nu,j)]+x[c.id((i+c.nu-1)%c.nu,j)])*.5f;vec3 q=mix(x[c.id(i,j)],a,w);vec3 e=q-BUB_C;float el=length(e),m=R_IN-.0015f;if(el>m)q=BUB_C+e*(m/el);c.x[c.id(i,j)]=q;}},4);}}
  if(under){int in=0;for(int it=0;it<3;it++)pfor(c.x.size(),[&](size_t i){if(c.inv[i]==0)return;float e=(*under)(c.x[i]);if(e>-.035f&&e<.0030f){c.x[i]+=under->grad(c.x[i])*(.0030f-e);if(!it)in++;}},1024);printf("[tulle] %d of %zu points lifted off the satin\n",in,c.x.size());} // keep the veil just clear of the satin folds
  return c;}
static void hemPts(const Mesh&m,int U,std::vector<vec3>&o,int row){for(int i=0;i<U-1;i++)o.push_back(m.P[(size_t)row*U+i]);}
void buildDress(World&w){Scene&S=w.s;Human&H=princess().H;Torso&T=torso();BodyCol&bc=bcol();(void)bc;(void)H;
  // ---- materials ----
  auto weave=[](vec2 q,float pix){ // satin weave micro relief, q in mm
    if(pix>.00045f)return 0.f;float a=std::sin(q.x*2*PI/.22f),b=std::sin(q.y*2*PI/.30f+(std::floor(q.x/.22f)*2.2f));return .000010f*(a*.6f+.4f*b);};
  Material sat_;sat_.name="satin";sat_.eval=[=](const Hit&h,Surf&s){float v=h.uv.y;vec3 p=h.p;float n=fbm(p*6.f,3);
    vec3 c=mix(oklch(.735f,.092f,244),oklch(.815f,.066f,238),smooth(.10f,1.f,v));c*=1+.05f*n;s.base=c;s.rough=.36f;s.spec=1.3f;s.specTint=oklch(.93f,.04f,235);s.aniso=.55f;s.sheen=oklch(.9f,.05f,232)*.22f;s.sheenRough=.38f;s.trans=oklch(.78f,.09f,236)*.22f;
    if(h.pix<.0012f){float L=1.1f;vec2 q(h.uv.x*3500.f,v*L*1000.f);Frame f(h.ns,h.T);float e=.03f;float h0=weave(q,h.pix),hu=weave({q.x+e,q.y},h.pix),hv=weave({q.x,q.y+e},h.pix);vec3 n1=normalize(h.ns-f.t*((hu-h0)/(e*.001f))-f.b*((hv-h0)/(e*.001f)));s.n=bump(n1,p,.004f,[](vec3 q){return .00045f*fbm(q*38.f,2);});}};
  int mSat=S.mat(sat_);
  Material skm=sat_;skm.name="ivorySatin";skm.eval=[=](const Hit&h,Surf&s){sat_.eval(h,s);float v=h.uv.y;vec3 c=mix(oklch(.845f,.058f,242),oklch(.935f,.030f,78),smooth(.04f,.62f,v));c*=1+.04f*fbm(h.p*6.f,3);
    if(v>.905f&&v<.968f){float t=fract((h.uv.x*6.4f+(v-.93f)*.93f)/.150f),aa=.02f;auto band=[&](float a,float b){return smooth(a-aa,a+aa,t)*(1-smooth(b-aa,b+aa,t));};c=mix(c,oklch(.955f,.020f,85),.8f);c=mix(c,oklch(.60f,.195f,28),band(.05f,.38f));c=mix(c,oklch(.53f,.130f,252),band(.55f,.88f));}
    s.base=c;{vec3 o=h.p-BUB_C;vec3 n=h.ns*(dot(h.ns,h.wo)>0?1.f:-1.f);if(dot(n,o)>0){vec3 lin=oklch(.82f,.070f,240);c=mix(c,mix(lin,c,smooth(.90f,.915f,v)*.85f),smooth(.875f,.94f,length(o)/BUB_R)*smooth(.25f,.55f,-n.y));}}
    s.specTint=oklch(.95f,.03f,60);s.sheen=oklch(.93f,.03f,50)*.20f;s.base=c;s.trans=c*.40f;s.base=c*.76f;};int mSkirt=S.mat(skm);
  Material bod=sat_;bod.name="bodiceSatin";auto Qs=std::make_shared<std::vector<vec3>>();auto Fs=std::make_shared<std::vector<std::array<uint32_t,3>>>();
  bod.eval=[=](const Hit&h,Surf&s){auto&f=(*Fs)[h.prim];vec3 q=(*Qs)[f[0]]*h.bary.x+(*Qs)[f[1]]*h.bary.y+(*Qs)[f[2]]*h.bary.z;float ax=std::fabs(q.x);
    // princess seams & centre front, boning channels with stitch rows
    float a=std::atan2(q.x,q.z-.3f);float seam=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f})seam=std::min(seam,std::fabs(std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0))*std::max(.6f,length(vec2(q.x,q.z-.3f))));
    s.base=oklch(.640f,.118f,249);s.base*=1+.05f*fbm(q*5.f,3);s.rough=.33f;s.spec=1.3f;s.specTint=oklch(.93f,.04f,235);s.aniso=-.5f;s.T=vec3(0,1,0);s.sheen=oklch(.9f,.05f,235)*.2f;s.trans=vec3(0);(void)ax;
    auto hf=[&](float d,float y){float r=-.0011f*gauss(d,.012f)+.0009f*gauss(d-.055f,.022f);float st=.5f+.5f*std::sin(y*100*2*PI/2.2f);r-=.00035f*gauss(d-.10f,.0055f)*smooth(.25f,.6f,st);return r;};
    Frame fr(h.ns,vec3(0,1,0));float e=.004f;float ss=0;{float q2=0;(void)q2;}
    // derivative of seam distance w.r.t. horizontal is approx +-1 (dm -> 0.1 m)
    float dd=(hf(seam+e,q.y)-hf(std::max(0.f,seam-e),q.y))/(2*e*.1f);float sgn=0;{float best=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f}){float v=std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0);if(std::fabs(v)<best){best=std::fabs(v);sgn=v>0?1:-1;}}sgn*=a>0?1:-1;}
    vec3 side=normalize(cross(vec3(0,1,0),h.ns));ss=dd*sgn;s.n=normalize(h.ns-side*ss);s.n=bump(s.n,h.p,.002f,[&](vec3 p){float r=.0003f*fbm(p*45.f,2);if(h.pix<.0004f)r+=.000010f*std::sin(p.y*2*PI/.00028f);return r;});};
  int mBod=S.mat(bod);
  Material pip=sat_;pip.name="piping";pip.eval=[](const Hit&h,Surf&s){s.base=oklch(.83f,.095f,82);s.rough=.34f;s.spec=1.3f;s.sheen=oklch(.9f,.05f,15)*.2f;float tw=std::sin(h.uv.x*2600.f+h.uv.y*2*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.25f*tw));};int mPip=S.mat(pip);
  // tulle: hexagonal net; at distance becomes average opacity. glitter dots
  Material tul;tul.name="tulle";tul.thin=true;tul.eval=[](const Hit&h,Surf&s){float graz=std::fabs(dot(h.ns,h.wo));float a=.20f;vec2 q(h.uv.x*4200.f,h.uv.y*1180.f);if(h.pix<.00022f){vec2 g=q*(1/1.15f);float sx=1.7320508f;auto hexd=[&](vec2 p){vec2 r(1,sx),hh=r*.5f;auto md=[](float x,float m){return x-m*std::floor(x/m);};vec2 A(md(p.x,r.x)-hh.x,md(p.y,r.y)-hh.y),B(md(p.x-hh.x,r.x)-hh.x,md(p.y-hh.y,r.y)-hh.y);vec2 G=dot(A,A)<dot(B,B)?A:B;G.x=std::fabs(G.x);G.y=std::fabs(G.y);return .5f-std::max(G.x,G.x*.5f+G.y*(sx*.5f));};float d=hexd(g);float w=clampf(h.pix*1000/1.15f,.02f,.3f);a=mix(.20f,1-smooth(.055f,.055f+w,d),1-smooth(.00012f,.00022f,h.pix));}
    s.alpha=1-std::pow(1-a,1/std::max(.22f,graz));s.alpha=sat(s.alpha);s.base=oklch(.92f,.034f,235);s.trans=oklch(.92f,.034f,235)*.55f;s.rough=.45f;s.spec=.8f;s.alphaTint=vec3(1);
    vec3 cid=hash3((int)std::floor(q.x/9),(int)std::floor(q.y/9),3);if(cid.x<.10f+.25f*h.uv.y){vec2 c((std::floor(q.x/9)+.2f+.6f*cid.y)*9,(std::floor(q.y/9)+.2f+.6f*cid.z)*9);float rr=length(q-c);if(rr<.85f){s.alpha=.85f;s.base=oklch(.93f,.060f,86);s.metal=.45f;s.rough=.14f;s.spec=1.f;vec3 r=hash3((int)(c.x*7),(int)(c.y*7),9)*2-1;s.n=normalize(h.ns+r*.42f);}}};
  int mTul=S.mat(tul);
  Material lac;lac.name="lace";lac.thin=true;lac.eval=[](const Hit&h,Surf&s){vec2 q(h.uv.x*1000,h.uv.y*17);float cell=6.2f;float x=q.x/cell;float cx=(x-std::floor(x)-.5f)*cell;float edge=15.2f+1.7f*std::cos(cx/cell*2*PI);float a=0;auto ln=[&](float d,float wd){a=std::max(a,1-smooth(wd,wd+.10f+h.pix*600,std::fabs(d)));};
    float r=length(vec2(cx,q.y-10.2f)),an=std::atan2(q.y-10.2f,cx);ln(r-(1.75f+.65f*std::cos(5*an)),.20f);a=std::max(a,1-smooth(.55f,.75f,r));ln(q.y-edge,.38f);ln(q.y-edge+1.1f,.14f);ln(q.y-4.6f-1.1f*std::cos(cx/cell*2*PI+PI),.24f);ln(q.y-3.2f,.2f);if(q.y<3)a=std::max(a,.92f);
    float n1=std::fabs(fract((q.x+q.y)/1.05f)-.5f),n2=std::fabs(fract((q.x-q.y)/1.05f)-.5f);float net=1-smooth(.06f,.13f+h.pix*500,std::min(n1,n2)*1.f);a=std::max(a,.85f*net);if(q.y>edge+.35f)a=0;s.alpha=sat(a);s.base=oklch(.94f,.028f,82);s.trans=oklch(.93f,.030f,80)*.35f;s.rough=.55f;s.sheen=oklch(.95f,.02f,80)*.25f;s.alphaTint=vec3(1);};int mLac=S.mat(lac);
  Material thr;thr.name="thread";thr.eval=[](const Hit&h,Surf&s){float j=h.ia.x;s.base=h.ia.y>.5f?oklch(.84f,.080f,88+14*j):mix(oklch(.93f,.035f,60),oklch(.955f,.022f,90),j);if(h.ia.z>.5f&&h.ia.y<.5f)s.base=j<.52f?mix(oklch(.60f,.125f,252),oklch(.72f,.105f,244),j*1.9f):(j<.88f?oklch(.94f,.035f,78):oklch(.68f,.150f,26));s.rough=.30f;s.spec=1.5f;s.aniso=.6f;s.sheen=oklch(.95f,.03f,80)*.25f;s.trans=s.base*.15f;Frame f(h.ns,h.T);float st=std::sin(h.uv.x*62.f);s.n=normalize(h.ns+f.b*(.35f*st*(1-smooth(.0002f,.0006f,h.pix))));};int mThr=S.mat(thr);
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
    *Qs=Q2;*Fs=b.F;S.add(b,mBod);{auto&D=gDress;D.bodice=b;D.loops=bl;D.mSatin=mSat;D.mPiping=mPip;D.mLace=mLac;D.mThread=mThr;D.axis=bc.wc;D.fw=bc.fw;D.mSkirt=mSkirt;D.topY=-1e9f;D.botY=1e9f;for(auto&f:b.F)for(auto v:f){D.topY=std::max(D.topY,b.P[v].y);D.botY=std::min(D.botY,b.P[v].y);}D.midY=.5f*(D.topY+D.botY);}
    for(auto&l:bl){auto p=resample(l,900,true);smoothLoop(p,14);S.add(sweep(p,[](float,float th){return vec2(.0021f*std::cos(th),.0021f*std::sin(th));},1400,14,true),mPip);} 
  }
  // a vermilion ribbon sash where the bodice meets the skirt
  {Material rb=sat_;rb.name="sash";rb.eval=[=](const Hit&h,Surf&s){sat_.eval(h,s);s.base=oklch(.605f,.180f,29)*(1+.06f*fbm(h.p*9.f,3));s.specTint=oklch(.92f,.06f,30);s.sheen=oklch(.85f,.10f,30)*.2f;s.trans=vec3(0);};int mR=S.mat(rb);std::vector<vec3> r;vec3 cen(0);for(auto&p:waist)cen+=p/720.f;for(int i=0;i<720;i+=6){vec3 d=waist[i]-cen;d.y=0;r.push_back(waist[i]+normalize(d)*.0062f+vec3(0,.0065f,0));}S.add(sweep(r,[](float t,float th){float k=.0135f+.0012f*std::sin(t*40);return vec2(.0021f*std::cos(th)+.0007f*std::sin(th*5+t*30),k*std::sin(th));},720,28,true,vec3(0,1,0)),mR);}
  // ---- skirts: ivory satin pooling in the bowl of the bubble, a shorter veil of tulle over it ----
  Mesh sk=cached("skirt14",[&]{Cloth c=simSkirt(waist,4.9f,2.3f,.655f,3,.10f,nullptr);return c.mesh();});S.add(sk,mSkirt);
  VoxSDF us;{vec3 lo=BUB_C-vec3(1.05f,1.05f,1.05f),hi=BUB_C+vec3(1.05f,-.30f,1.05f);{/* the field must be positive above the cloth, whichever way the grid is wound */std::vector<vec3> N=sk.N;double up=0;for(size_t i=0;i<N.size();i++)if(sk.UV[i].y<.4f)up+=N[i].y;if(up<0)for(auto&n:N)n=-n;us.build(sk.P,N,lo,hi,gDetail<.8f?.012f:.009f);}}
  Mesh tl=cached("tulle16",[&]{Cloth c=simSkirt(waist,4.5f,2.6f,.445f,11,.05f,&us);return c.mesh();});S.add(tl,mTul);gDress.tulle=tl;gDress.skirt=sk;
  for(auto*m:{&sk,&tl}){vec3 cen(0);for(auto&p:waist)cen+=p/720.f;std::map<int,std::array<double,4>> R;for(size_t i=0;i<m->P.size();i++){int k=int(m->UV[i].y*8);vec3 d=m->P[i]-cen;auto&r=R[k];r[0]+=std::sqrt(d.x*d.x+d.z*d.z);r[1]+=d.y;r[2]+=1;}printf("[drape]");for(auto&e:R)printf(" %.2f/%.2f",e.second[0]/e.second[2],e.second[1]/e.second[2]);printf("\n");}
  for(auto*m:{&sk}){int U=0;while(U<(int)m->UV.size()&&m->UV[U].y==0)U++;std::vector<vec3> hp;hemPts(*m,U,hp,(int)(m->P.size()/U)-1);S.add(sweep(hp,[](float,float th){return vec2(.0022f*std::cos(th),.0022f*std::sin(th));},(int)hp.size(),8,true),w.mGold);}
}
