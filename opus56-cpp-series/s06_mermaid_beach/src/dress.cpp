// dress.cpp — seaside gown: tailored bodice from the posed body, XPBD-simulated silk skirt + chiffon overskirt, trims
#include <unordered_map>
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
// ---- seated drape: everything the skirt can touch, baked to a grid ----
struct GridSDF{vec3 lo;float h=0;int nx=0,ny=0,nz=0;std::vector<float> d;float operator()(vec3 p)const{vec3 q=(p-lo)/h;q=vmin(vmax(q,vec3(0)),vec3(nx-1.001f,ny-1.001f,nz-1.001f));int i=q.x,j=q.y,k=q.z;float a=q.x-i,b=q.y-j,c=q.z-k;auto G=[&](int x,int y,int z){return d[((size_t)z*ny+y)*nx+x];};return mix(mix(mix(G(i,j,k),G(i+1,j,k),a),mix(G(i,j+1,k),G(i+1,j+1,k),a),b),mix(mix(G(i,j,k+1),G(i+1,j,k+1),a),mix(G(i,j+1,k+1),G(i+1,j+1,k+1),a),b),c);}
  void bake(const SDF&f,vec3 l,vec3 u,float H){lo=l;h=H;nx=(u.x-l.x)/H+2;ny=(u.y-l.y)/H+2;nz=(u.z-l.z)/H+2;d.resize((size_t)nx*ny*nz);pfor((size_t)ny*nz,[&](size_t r){int y=r%ny,z=r/ny;for(int x=0;x<nx;x++)d[r*nx+x]=f(lo+vec3(x,y,z)*h);},8);}};
extern const vec3 PELVIS;
struct BodyCol{vec3 wc,fw;float wy;GridSDF g;};
static BodyCol&bcol(){static BodyCol*b=nullptr;if(b)return *b;b=new BodyCol;Human&H=princess().H;b->wc=H.world.pt(H.B[H.b("spine04")].G.pt({0,1.45f,.45f}));b->wy=b->wc.y;b->fw=normalize(H.world.vec({0,0,1}));
  vec3 up=normalize(H.world.vec({0,1,0})),sd=normalize(H.world.vec({1,0,0})),fw=b->fw;Frame hf;hf.t=sd;hf.b=up;hf.n=normalize(cross(sd,up));vec3 hip=PELVIS+up*.010f-fw*.022f,belly=mix(PELVIS,b->wc,.55f);
  b->g.bake([=](vec3 p){float d=tailSDF(p);d=smin(d,sdEllO(p,hip,{.166f,.120f,.128f},hf),.035f);d=smin(d,sdEllO(p,belly,{.128f,.125f,.095f},hf),.04f);float gy=sandH(p.x,p.z),wy=waterY(p.x,p.z);float fl=smooth(-.25f,.35f,fbm(vec3(p.x*9,1.5f,p.z*9),2));gy=std::max(gy+.001f,mix(gy+.001f,wy+.0015f,fl));return std::min(d,p.y-gy);},{-.45f,-.05f,-.75f},{1.15f,.62f,.75f},gDetail<.8f?.007f:.0045f);return *b;}
static Cloth simSkirt(const std::vector<vec3>&waist,float off,float gather,float lenK,float hemFull,uint32_t seed,float bend,float legK=.065f,float trainK=.12f){BodyCol&b=bcol();const int NU=248,NV=40; /* the drape depends on the grid, so it is the same at every detail level */ Cloth c;int W=waist.size();vec3 cen(0);for(auto&p:waist)cen+=p;cen=cen/float(W);float wl=0;for(int i=0;i<W;i++)wl+=length(waist[(i+1)%W]-waist[i]);
  auto wp=[&](float u){float s=fract(u)*W;int i=(int)s%W;return mix(waist[i],waist[(i+1)%W],s-(int)s);};
  // length per direction: short towards the propping hand, to the knees in front, a longer train behind
  auto len=[&](float u){vec3 d=wp(u)-cen;d.y=0;d=normalize(d);float hand=std::max(0.f,dot(d,normalize(vec3(1,0,.05f)))),back=std::max(0.f,dot(d,normalize(vec3(.1f,0,-1)))),leg=std::max(0.f,dot(d,normalize(vec3(-.9f,0,.45f)))),fr=std::max(0.f,dot(d,normalize(vec3(.35f,0,.95f))));return lenK*(.44f-.045f*std::pow(hand,3.f)+trainK*back*back+legK*std::pow(leg,3.f)+.035f*fr*fr)+.012f*std::sin(u*2*PI*7+seed);};
  c.bend=bend;Rng r(seed);float s1=r.f()*6,s2=r.f()*6;
  c.init(NU,NV,[&](float u,float v){vec3 p=wp(u);vec3 d=p-cen;d.y=0;d=normalize(d);float L=len(u)*v;float pl=std::sin(u*2*PI*31+1.6f*std::sin(u*2*PI*3+s1))*.6f+.4f*std::sin(u*2*PI*19+s2+2*std::sin(u*2*PI*5));vec3 q=p+d*(L*.93f+off)+vec3(0,.055f+off+.22f*L+.030f*pl*smooth(0,.5f,v),0);return mix(p+d*(off+.002f+.004f*pl),q,smooth(0,.16f,v));},
    [&](float v){float R=wl/(2*PI);return mix(wl*gather,2*PI*(R+.44f*lenK)*hemFull,std::pow(v,.85f));},len,2);
  c.sdf=[&b,off](vec3 p){return b.g(p)-off*.6f;};vec3 ph(r.f()*9,r.f()*9,r.f()*9);
  c.wind=[ph](vec3 p,int){float a=noise(p*6.f+ph)*1.3f;return vec3(1.0f+a,.15f,-.10f-a*.6f);};c.thick=.0030f;c.fric=.55f;
  const float q=.6f;c.damp=.988f;c.run(150*q,12);c.damp=.965f;c.run(60*q,12);c=c.up();c.wind=nullptr;c.thick=.0024f;c.damp=.97f;c.run(60*q,12);if(gDetail>=.8f){c=c.up();c.damp=.5f;c.run(1,6);} // finals: only a smoother surface through the same folds
  return c;}
void wrapNormals(Mesh&m){m.normals();size_t U=0;while(U<m.UV.size()&&m.UV[U].y==0)U++;for(size_t r=0;U>1&&r+U<=m.N.size();r+=U)m.N[r]=m.N[r+U-1]=normalize(m.N[r]+m.N[r+U-1]);} // a wrapped cloth grid stores its seam column twice: give both the same normal
// two separately draped layers can come to rest in exactly the same surface and flicker through each other: lift the outer one clear
static void separateLayers(Mesh&outer,const Mesh&inner){const float c=.005f;auto key=[&](int x,int y,int z){return (uint64_t(uint32_t(x)&0x1fffff)<<42)|(uint64_t(uint32_t(y)&0x1fffff)<<21)|(uint32_t(z)&0x1fffff);};std::unordered_map<uint64_t,std::vector<uint32_t>> g;for(uint32_t i=0;i<inner.P.size();i++){vec3 p=inner.P[i]/c;g[key((int)std::floor(p.x),(int)std::floor(p.y),(int)std::floor(p.z))].push_back(i);}
  std::vector<vec3> off(outer.P.size(),vec3(0));pfor(outer.P.size(),[&](size_t i){vec3 p=outer.P[i],q=p/c;int X=(int)std::floor(q.x),Y=(int)std::floor(q.y),Z=(int)std::floor(q.z);float bd=1e9f;int bi=-1;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int e=-1;e<=1;e++){auto it=g.find(key(X+a,Y+b,Z+e));if(it==g.end())continue;for(auto v:it->second){float d=length2(inner.P[v]-p);if(d<bd){bd=d;bi=v;}}}
    if(bi<0)return;vec3 n=normalize(inner.N[bi]);if(dot(n,outer.N[i])<0)n=-n;/* both meshes are wound the same way: +n is the outside */float d=dot(p-inner.P[bi],n);if(d<.0020f&&d>-.0046f)off[i]=n*((.0020f-d)*smooth(-.0046f,-.0020f,d));},4096);
  for(size_t i=0;i<off.size();i++)outer.P[i]+=off[i];wrapNormals(outer);}
void buildDress(World&w){Scene&S=w.s;Human&H=princess().H;Torso&T=torso();BodyCol&bc=bcol();(void)bc;(void)H;
  // ---- materials ----
  auto weave=[](vec2 q,float pix){ // satin weave micro relief, q in mm
    if(pix>.00045f)return 0.f;float a=std::sin(q.x*2*PI/.22f),b=std::sin(q.y*2*PI/.30f+(std::floor(q.x/.22f)*2.2f));return .000010f*(a*.6f+.4f*b);};
  Material sat_;sat_.name="satin";sat_.eval=[=](const Hit&h,Surf&s){float v=h.uv.y;vec3 p=h.p;float n=fbm(p*6.f,3);
    vec3 c=mix(oklch(.865f,.045f,325),oklch(.80f,.062f,282),smooth(.05f,1.f,v));c*=1+.05f*n;s.base=c;s.rough=.34f;s.spec=1.5f;s.specTint=oklch(.95f,.03f,330);s.aniso=.55f;s.sheen=oklch(.93f,.035f,320)*.20f;s.sheenRough=.38f;s.trans=oklch(.88f,.055f,330)*.34f;s.film=.10f;s.filmLam=600+70*n;
    if(h.pix<.0012f){float L=1.1f;vec2 q(h.uv.x*3500.f,v*L*1000.f);Frame f(h.ns,h.T);float e=.03f;float h0=weave(q,h.pix),hu=weave({q.x+e,q.y},h.pix),hv=weave({q.x,q.y+e},h.pix);vec3 n1=normalize(h.ns-f.t*((hu-h0)/(e*.001f))-f.b*((hv-h0)/(e*.001f)));s.n=bump(n1,p,.004f,[](vec3 q){return .00045f*fbm(q*38.f,2);});}};
  int mSat=S.mat(sat_);
  Material bod=sat_;bod.name="bodiceSatin";auto Qs=std::make_shared<std::vector<vec3>>();auto Fs=std::make_shared<std::vector<std::array<uint32_t,3>>>();
  bod.eval=[=](const Hit&h,Surf&s){auto&f=(*Fs)[h.prim];vec3 q=(*Qs)[f[0]]*h.bary.x+(*Qs)[f[1]]*h.bary.y+(*Qs)[f[2]]*h.bary.z;float ax=std::fabs(q.x);
    // princess seams & centre front, boning channels with stitch rows
    float a=std::atan2(q.x,q.z-.3f);float seam=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f})seam=std::min(seam,std::fabs(std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0))*std::max(.6f,length(vec2(q.x,q.z-.3f))));
    s.base=mix(oklch(.835f,.052f,300),oklch(.875f,.040f,335),smooth(1.4f,3.2f,q.y));s.base*=1+.05f*fbm(q*5.f,3);s.rough=.45f;s.spec=1.1f;s.specTint=oklch(.95f,.03f,330);s.aniso=-.5f;s.T=vec3(0,1,0);s.sheen=oklch(.93f,.035f,320)*.18f;s.film=.12f;s.filmLam=590+60*fbm(q*2.f,2);s.trans=vec3(0);(void)ax;
    auto hf=[&](float d,float y){float r=-.0011f*gauss(d,.012f)+.0009f*gauss(d-.055f,.022f);float st=.5f+.5f*std::sin(y*100*2*PI/2.2f);r-=.00035f*gauss(d-.10f,.0055f)*smooth(.25f,.6f,st);return r;};
    Frame fr(h.ns,vec3(0,1,0));float e=.004f;float ss=0;{float q2=0;(void)q2;}
    // derivative of seam distance w.r.t. horizontal is approx +-1 (dm -> 0.1 m)
    float dd=(hf(seam+e,q.y)-hf(std::max(0.f,seam-e),q.y))/(2*e*.1f);float sgn=0;{float best=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f}){float v=std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0);if(std::fabs(v)<best){best=std::fabs(v);sgn=v>0?1:-1;}}sgn*=a>0?1:-1;}
    vec3 side=normalize(cross(vec3(0,1,0),h.ns));ss=dd*sgn;s.n=normalize(h.ns-side*ss);s.n=bump(s.n,h.p,.002f,[&](vec3 p){float r=.0003f*fbm(p*45.f,2);if(h.pix<.0004f)r+=.000010f*std::sin(p.y*2*PI/.00028f);return r;});};
  int mBod=S.mat(bod);
  Material pip=sat_;pip.name="piping";pip.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.095f,78);s.metal=1;s.rough=.30f;float tw=std::sin(h.uv.x*2600.f+h.uv.y*2*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.25f*tw));};int mPip=S.mat(pip);
  // tulle: hexagonal net; at distance becomes average opacity. glitter dots
  Material tul;tul.name="tulle";tul.thin=true;tul.eval=[](const Hit&h,Surf&s){float graz=std::fabs(dot(h.ns,h.wo));float a=mix(.30f,.42f,h.uv.y);vec2 q(h.uv.x*4200.f,h.uv.y*1180.f);if(h.pix<.00022f){vec2 g=q*(1/1.15f);float sx=1.7320508f;auto hexd=[&](vec2 p){vec2 r(1,sx),hh=r*.5f;auto md=[](float x,float m){return x-m*std::floor(x/m);};vec2 A(md(p.x,r.x)-hh.x,md(p.y,r.y)-hh.y),B(md(p.x-hh.x,r.x)-hh.x,md(p.y-hh.y,r.y)-hh.y);vec2 G=dot(A,A)<dot(B,B)?A:B;G.x=std::fabs(G.x);G.y=std::fabs(G.y);return .5f-std::max(G.x,G.x*.5f+G.y*(sx*.5f));};float d=hexd(g);float w=clampf(h.pix*1000/1.15f,.02f,.3f);a=mix(a,mix(.22f,1.f,1-smooth(.055f,.055f+w,d)),1-smooth(.00012f,.00022f,h.pix));}
    s.alpha=1-std::pow(1-a,1/std::max(.22f,graz));s.alpha=sat(s.alpha);{float g=sat(h.uv.y*1.15f-.12f+.22f*fbm(h.p*5.f,3));vec3 c=g<.55f?mix(oklch(.92f,.028f,335),oklch(.86f,.060f,300),g/.55f):mix(oklch(.86f,.060f,300),oklch(.84f,.075f,205),(g-.55f)/.45f);s.base=c;s.trans=c*.70f;s.rough=.42f;s.spec=.9f;}s.alphaTint=vec3(1);
    vec3 cid=hash3((int)std::floor(q.x/9),(int)std::floor(q.y/9),3);if(cid.x<.05f+.26f*sqr(h.uv.y)){vec2 c((std::floor(q.x/9)+.2f+.6f*cid.y)*9,(std::floor(q.y/9)+.2f+.6f*cid.z)*9);float rr=length(q-c);if(rr<.85f){s.alpha=.85f;s.base=oklch(.93f,.045f,190);s.metal=.7f;s.film=.6f;s.filmLam=470+190*cid.y;s.rough=.13f;s.spec=1.f;vec3 r=hash3((int)(c.x*7),(int)(c.y*7),9)*2-1;s.n=normalize(h.ns+r*.42f);}}};
  int mTul=S.mat(tul);
  Material lac;lac.name="lace";lac.thin=true;lac.eval=[](const Hit&h,Surf&s){vec2 q(h.uv.x*1000,h.uv.y*17);float cell=6.2f;float x=q.x/cell;float cx=(x-std::floor(x)-.5f)*cell;float edge=15.2f+1.7f*std::cos(cx/cell*2*PI);float a=0;auto ln=[&](float d,float wd){a=std::max(a,1-smooth(wd,wd+.10f+h.pix*600,std::fabs(d)));};
    float r=length(vec2(cx,q.y-10.2f)),an=std::atan2(q.y-10.2f,cx);ln(r-(1.75f+.65f*std::cos(5*an)),.20f);a=std::max(a,1-smooth(.55f,.75f,r));ln(q.y-edge,.38f);ln(q.y-edge+1.1f,.14f);ln(q.y-4.6f-1.1f*std::cos(cx/cell*2*PI+PI),.24f);ln(q.y-3.2f,.2f);if(q.y<3)a=std::max(a,.92f);
    float n1=std::fabs(fract((q.x+q.y)/1.05f)-.5f),n2=std::fabs(fract((q.x-q.y)/1.05f)-.5f);float net=1-smooth(.06f,.13f+h.pix*500,std::min(n1,n2)*1.f);a=std::max(a,.85f*net);if(q.y>edge+.35f)a=0;s.alpha=sat(a);s.base=oklch(.94f,.025f,335);s.trans=oklch(.93f,.030f,335)*.40f;s.rough=.55f;s.sheen=oklch(.95f,.02f,330)*.25f;s.alphaTint=vec3(1);};int mLac=S.mat(lac);
  Material thr;thr.name="thread";thr.eval=[](const Hit&h,Surf&s){float j=h.ia.x;s.base=h.ia.y>.5f?mix(oklch(.86f,.070f,195),oklch(.84f,.065f,285),j):mix(oklch(.93f,.030f,340),oklch(.95f,.024f,70),j);s.rough=.30f;s.spec=1.5f;s.aniso=.6f;s.sheen=oklch(.95f,.03f,320)*.25f;s.trans=s.base*.18f;Frame f(h.ns,h.T);float st=std::sin(h.uv.x*62.f);s.n=normalize(h.ns+f.b*(.35f*st*(1-smooth(.0002f,.0006f,h.pix))));};int mThr=S.mat(thr);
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
    *Qs=Q2;*Fs=b.F;S.add(b,mBod);{auto&D=gDress;D.bodice=b;D.loops=bl;D.mSatin=mSat;D.mPiping=mPip;D.mLace=mLac;D.mThread=mThr;D.mSheer=mTul;D.axis=bc.wc;D.fw=bc.fw;D.topY=-1e9f;D.botY=1e9f;for(auto&f:b.F)for(auto v:f){D.topY=std::max(D.topY,b.P[v].y);D.botY=std::min(D.botY,b.P[v].y);}D.midY=.5f*(D.topY+D.botY);}
    for(auto&l:bl){auto p=resample(l,900,true);smoothLoop(p,14);S.add(sweep(p,[](float,float th){return vec2(.0021f*std::cos(th),.0021f*std::sin(th));},1400,14,true),mPip);} 
  }
  // ---- skirts ----
  Mesh sk=cached("skirtB3",[&]{Cloth c=simSkirt(waist,.0f,1.6f,.94f,1.55f,3,.07f,.02f,.16f);return c.mesh();});S.add(sk,mSat);
  Mesh tl=cached("chiffB4",[&]{Cloth c=simSkirt(waist,.006f,2.1f,1.18f,2.15f,11,.03f,.0f,.24f);Mesh m=c.mesh();separateLayers(m,sk);return m;});S.add(tl,mTul);gDress.tulle=tl;gDress.skirt=sk;
}
