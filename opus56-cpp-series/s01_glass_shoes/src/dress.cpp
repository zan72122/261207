// dress.cpp — gown: tailored bodice from the posed body, simulated satin skirt + tulle overskirt, trims
#include "world.h"
#include "pose.h"
#include "dressdata.h"
// marching-triangles clip: keep g>0; returns boundary segments too
static Mesh clipMesh(const Mesh&m,const std::vector<float>&g,std::vector<vec3>&Q,std::vector<std::array<uint32_t,2>>&cut){Mesh r=m;r.F.clear();std::map<std::pair<uint32_t,uint32_t>,uint32_t> em;auto E=[&](uint32_t a,uint32_t b){auto k=std::minmax(a,b);auto it=em.find(k);if(it!=em.end())return it->second;float t=g[a]/(g[a]-g[b]);uint32_t id=r.P.size();r.P.push_back(mix(m.P[a],m.P[b],t));r.N.push_back(normalize(mix(m.N[a],m.N[b],t)));Q.push_back(mix(Q[a],Q[b],t));em[k]=id;return id;};
  for(auto&f:m.F){int in[3],n=0;for(int k=0;k<3;k++)n+=in[k]=g[f[k]]>0;if(n==3)r.F.push_back(f);else if(n==1){int k=in[0]?0:(in[1]?1:2);uint32_t a=f[k],b=E(a,f[(k+1)%3]),c=E(a,f[(k+2)%3]);r.F.push_back({a,b,c});cut.push_back({b,c});}else if(n==2){int k=!in[0]?0:(!in[1]?1:2);uint32_t a=f[(k+1)%3],b=f[(k+2)%3],c=E(b,f[k]),d=E(a,f[k]);r.F.push_back({a,b,c});r.F.push_back({a,c,d});cut.push_back({c,d});}}
  return r;}
static std::vector<std::vector<vec3>> loops(const Mesh&m,const std::vector<std::array<uint32_t,2>>&cut,std::vector<std::vector<uint32_t>>*ids=nullptr){std::map<uint32_t,uint32_t> nx;for(auto&c:cut)nx[c[0]]=c[1];std::vector<std::vector<vec3>> out;std::map<uint32_t,bool> done;for(auto&c:cut){if(done[c[0]])continue;std::vector<vec3> l;std::vector<uint32_t> li;uint32_t a=c[0];while(!done[a]&&nx.count(a)){done[a]=true;l.push_back(m.P[a]);li.push_back(a);a=nx[a];}if(l.size()>40){out.push_back(l);if(ids)ids->push_back(li);}}return out;}
static std::vector<vec3> resample(const std::vector<vec3>&p,int n,bool closed){std::vector<float> d={0};int m=p.size();for(int i=1;i<m+(closed?1:0);i++)d.push_back(d.back()+length(p[i%m]-p[i-1]));std::vector<vec3> r;for(int i=0;i<n;i++){float s=d.back()*i/(closed?n:n-1);int k=std::upper_bound(d.begin(),d.end(),s)-d.begin()-1;k=std::min(k,(int)d.size()-2);float t=(s-d[k])/std::max(1e-9f,d[k+1]-d[k]);r.push_back(mix(p[k],p[(k+1)%m],t));}return r;}
static void smoothLoop(std::vector<vec3>&p,int it){int n=p.size();for(int k=0;k<it;k++){auto q=p;for(int i=0;i<n;i++)p[i]=(q[(i+n-1)%n]+q[i]*2+q[(i+1)%n])*.25f;}}
static void hemPts(const Mesh&m,int U,std::vector<vec3>&o,int row){for(int i=0;i<U-1;i++)o.push_back(m.P[(size_t)row*U+i]);}
void buildDress(World&w){Scene&S=w.s;Human&H=princess().H;
  // ---- materials ----
  auto weave=[](vec2 q,float pix){ // satin weave micro relief, q in mm
    if(pix>.00045f)return 0.f;float a=std::sin(q.x*2*PI/.22f),b=std::sin(q.y*2*PI/.30f+(std::floor(q.x/.22f)*2.2f));return .000010f*(a*.6f+.4f*b);};
  Material sat_;sat_.name="satin";sat_.eval=[=](const Hit&h,Surf&s){float v=h.uv.y;vec3 p=h.p;float n=fbm(p*6.f,3);
    vec3 c=mix(oklch(.775f,.082f,302),oklch(.845f,.058f,338),smooth(.25f,1.f,v));c*=1+.05f*n;s.base=c;s.rough=.36f;s.spec=1.3f;s.specTint=oklch(.93f,.035f,300);s.aniso=.55f;s.sheen=oklch(.9f,.04f,320)*.22f;s.sheenRough=.38f;s.trans=oklch(.80f,.08f,315)*.22f;
    if(h.pix<.0012f){float L=1.1f;vec2 q(h.uv.x*3500.f,v*L*1000.f);Frame f(h.ns,h.T);float e=.03f;float h0=weave(q,h.pix),hu=weave({q.x+e,q.y},h.pix),hv=weave({q.x,q.y+e},h.pix);vec3 n1=normalize(h.ns-f.t*((hu-h0)/(e*.001f))-f.b*((hv-h0)/(e*.001f)));s.n=bump(n1,p,.004f,[](vec3 q){return .00045f*fbm(q*38.f,2);});}};
  int mSat=S.mat(sat_);
  Material bod=sat_;bod.name="bodiceSatin";auto Qs=std::make_shared<std::vector<vec3>>();auto Fs=std::make_shared<std::vector<std::array<uint32_t,3>>>();
  bod.eval=[=](const Hit&h,Surf&s){auto&f=(*Fs)[h.prim];vec3 q=(*Qs)[f[0]]*h.bary.x+(*Qs)[f[1]]*h.bary.y+(*Qs)[f[2]]*h.bary.z;float ax=std::fabs(q.x);
    // princess seams & centre front, boning channels with stitch rows
    float a=std::atan2(q.x,q.z-.3f);float seam=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f})seam=std::min(seam,std::fabs(std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0))*std::max(.6f,length(vec2(q.x,q.z-.3f))));
    s.base=oklch(.745f,.092f,300);s.base*=1+.05f*fbm(q*5.f,3);s.rough=.33f;s.spec=1.3f;s.specTint=oklch(.93f,.035f,300);s.aniso=-.5f;s.T=vec3(0,1,0);s.sheen=oklch(.9f,.04f,320)*.2f;s.trans=vec3(0);(void)ax;
    auto hf=[&](float d,float y){float r=-.0011f*gauss(d,.012f)+.0009f*gauss(d-.055f,.022f);float st=.5f+.5f*std::sin(y*100*2*PI/2.2f);r-=.00035f*gauss(d-.10f,.0055f)*smooth(.25f,.6f,st);return r;};
    Frame fr(h.ns,vec3(0,1,0));float e=.004f;float ss=0;{float q2=0;(void)q2;}
    // derivative of seam distance w.r.t. horizontal is approx +-1 (dm -> 0.1 m)
    float dd=(hf(seam+e,q.y)-hf(std::max(0.f,seam-e),q.y))/(2*e*.1f);float sgn=0;{float best=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f}){float v=std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0);if(std::fabs(v)<best){best=std::fabs(v);sgn=v>0?1:-1;}}sgn*=a>0?1:-1;}
    vec3 side=normalize(cross(vec3(0,1,0),h.ns));ss=dd*sgn;s.n=normalize(h.ns-side*ss);s.n=bump(s.n,h.p,.002f,[&](vec3 p){float r=.0003f*fbm(p*45.f,2);if(h.pix<.0004f)r+=.000010f*std::sin(p.y*2*PI/.00028f);return r;});};
  int mBod=S.mat(bod);
  Material pip=sat_;pip.name="piping";pip.eval=[](const Hit&h,Surf&s){s.base=oklch(.76f,.080f,300);s.rough=.34f;s.spec=1.3f;s.sheen=oklch(.9f,.04f,320)*.2f;float tw=std::sin(h.uv.x*2600.f+h.uv.y*2*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.25f*tw));};int mPip=S.mat(pip);
  // tulle: hexagonal net; at distance becomes average opacity. glitter dots
  Material tul;tul.name="tulle";tul.thin=true;tul.eval=[](const Hit&h,Surf&s){float graz=std::fabs(dot(h.ns,h.wo));float a=.20f;vec2 q(h.uv.x*4200.f,h.uv.y*1180.f);if(h.pix<.00022f){vec2 g=q*(1/1.15f);float sx=1.7320508f;auto hexd=[&](vec2 p){vec2 r(1,sx),hh=r*.5f;auto md=[](float x,float m){return x-m*std::floor(x/m);};vec2 A(md(p.x,r.x)-hh.x,md(p.y,r.y)-hh.y),B(md(p.x-hh.x,r.x)-hh.x,md(p.y-hh.y,r.y)-hh.y);vec2 G=dot(A,A)<dot(B,B)?A:B;G.x=std::fabs(G.x);G.y=std::fabs(G.y);return .5f-std::max(G.x,G.x*.5f+G.y*(sx*.5f));};float d=hexd(g);float w=clampf(h.pix*1000/1.15f,.02f,.3f);a=mix(.20f,1-smooth(.055f,.055f+w,d),1-smooth(.00012f,.00022f,h.pix));}
    s.alpha=1-std::pow(1-a,1/std::max(.22f,graz));s.alpha=sat(s.alpha);{float hu=310+70*std::sin(3.2f*graz+2.2f*h.uv.y+1.3f*std::sin(h.uv.x*12));s.base=oklch(.880f,.058f,hu);s.trans=oklch(.885f,.058f,hu+25)*.55f;}s.rough=.45f;s.spec=.8f;s.alphaTint=vec3(1);
    vec3 cid=hash3((int)std::floor(q.x/9),(int)std::floor(q.y/9),3);if(cid.x<.10f+.25f*h.uv.y){vec2 c((std::floor(q.x/9)+.2f+.6f*cid.y)*9,(std::floor(q.y/9)+.2f+.6f*cid.z)*9);float rr=length(q-c);if(rr<.85f){s.alpha=.85f;s.base=oklch(.955f,.028f,350);s.metal=.25f;s.rough=.14f;s.spec=1.f;vec3 r=hash3((int)(c.x*7),(int)(c.y*7),9)*2-1;s.n=normalize(h.ns+r*.42f);}}};
  int mTul=S.mat(tul);
  Material lac;lac.name="lace";lac.thin=true;lac.eval=[](const Hit&h,Surf&s){vec2 q(h.uv.x*1000,h.uv.y*17);float cell=6.2f;float x=q.x/cell;float cx=(x-std::floor(x)-.5f)*cell;float edge=15.2f+1.7f*std::cos(cx/cell*2*PI);float a=0;auto ln=[&](float d,float wd){a=std::max(a,1-smooth(wd,wd+.10f+h.pix*600,std::fabs(d)));};
    float r=length(vec2(cx,q.y-10.2f)),an=std::atan2(q.y-10.2f,cx);ln(r-(1.75f+.65f*std::cos(5*an)),.20f);a=std::max(a,1-smooth(.55f,.75f,r));ln(q.y-edge,.38f);ln(q.y-edge+1.1f,.14f);ln(q.y-4.6f-1.1f*std::cos(cx/cell*2*PI+PI),.24f);ln(q.y-3.2f,.2f);if(q.y<3)a=std::max(a,.92f);
    float n1=std::fabs(fract((q.x+q.y)/1.05f)-.5f),n2=std::fabs(fract((q.x-q.y)/1.05f)-.5f);float net=1-smooth(.06f,.13f+h.pix*500,std::min(n1,n2)*1.f);a=std::max(a,.85f*net);if(q.y>edge+.35f)a=0;s.alpha=sat(a);s.base=oklch(.93f,.026f,320);s.trans=oklch(.92f,.030f,320)*.35f;s.rough=.55f;s.sheen=oklch(.95f,.02f,10)*.25f;s.alphaTint=vec3(1);};int mLac=S.mat(lac);
  Material thr;thr.name="thread";thr.eval=[](const Hit&h,Surf&s){float j=h.ia.x;s.base=h.ia.y>.5f?oklch(.86f,.040f,165+40*j):mix(oklch(.90f,.048f,320),oklch(.95f,.024f,60),j);s.rough=.30f;s.spec=1.5f;s.aniso=.6f;s.sheen=oklch(.95f,.03f,320)*.25f;s.trans=s.base*.15f;Frame f(h.ns,h.T);float st=std::sin(h.uv.x*62.f);s.n=normalize(h.ns+f.b*(.35f*st*(1-smooth(.0002f,.0006f,h.pix))));};int mThr=S.mat(thr);
  // ---- bodice ----
  std::vector<std::vector<vec3>> bl;
  {const BodiceSurf&T=bodiceSurf();const Mesh&m=T.m;const std::vector<vec3>&Q=T.Q;
    std::vector<float> g(m.P.size());for(size_t i=0;i<g.size();i++)g[i]=std::min(topLine(Q[i])-Q[i].y,Q[i].y-botLine(Q[i]));std::vector<std::array<uint32_t,2>> cut;std::vector<vec3> Q2=Q;Mesh b=clipMesh(m,g,Q2,cut);bl=loops(b,cut);
    *Qs=Q2;*Fs=b.F;S.add(b,mBod);{auto&D=gDress;D.bodice=b;D.loops=bl;D.mSatin=mSat;D.mPiping=mPip;D.mLace=mLac;D.mThread=mThr;D.axis=H.world.pt(H.B[H.b("spine04")].G.pt({0,1.45f,.45f}));D.fw=normalize(H.world.vec({0,0,1}));D.topY=-1e9f;D.botY=1e9f;for(auto&f:b.F)for(auto v:f){D.topY=std::max(D.topY,b.P[v].y);D.botY=std::min(D.botY,b.P[v].y);}D.midY=.5f*(D.topY+D.botY);}
    for(auto&l:bl){auto p=resample(l,900,true);smoothLoop(p,14);S.add(sweep(p,[](float,float th){return vec2(.0021f*std::cos(th),.0021f*std::sin(th));},1400,14,true),mPip);} 
  }
  // ---- skirts ----
  Mesh sk=skirts().satin,tl=skirts().tulle;S.add(sk,mSat);
  S.add(tl,mTul);gDress.tulle=tl;gDress.skirt=sk;
  for(auto*m:{&sk}){int U=0;while(U<(int)m->UV.size()&&m->UV[U].y==0)U++;std::vector<vec3> hp;hemPts(*m,U,hp,(int)(m->P.size()/U)-1);S.add(sweep(hp,[](float,float th){return vec2(.0024f*std::cos(th),.0024f*std::sin(th));},(int)hp.size(),8,true),mPip);}
}
