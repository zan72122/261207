// dress.cpp — ball gown: tailored bodice from the posed body, position-based-simulated satin skirt + tulle overskirt, puff sleeves, trims
#include "world.h"
#include "human.h"
#include "cloth.h"
#include <map>
#include "dressdata.h"
#include "bodysdf.h"
#include "bsdf.h"
#include <embree4/rtcore.h>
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
  auto C=[&](vec3 a,vec3 c,float r0,float r1){b->caps.push_back({vec4(a,r0),vec4(c,r1)});};C(J("upperarm01.R"),J("lowerarm01.R"),.042f,.036f);C(J("lowerarm01.R"),J("wrist.R"),.036f,.026f);C(J("wrist.R"),(J("finger3-1.R")+J("finger4-1.R"))*.5f,.020f,.020f);C(J("wrist.R"),J("finger2-1.R"),.018f,.014f);C(J("wrist.R"),J("finger5-1.R"),.018f,.012f);
  for(int f=1;f<=5;f++)for(int k=1;k<=3;k++){std::string n="finger"+std::to_string(f)+"-"+std::to_string(k)+".R";C(J(n.c_str()),Tl(n.c_str()),.0095f,.0085f);}
  b->wc=H.world.pt(H.B[H.b("spine04")].G.pt({0,1.45f,.45f}));b->wy=b->wc.y;b->fw=normalize(H.world.vec({0,0,1}));return *b;}
static float bellR(float t){return .112f+.118f*(1-std::exp(-t*7.f))+.365f*std::pow(std::max(0.f,t),1.02f);}
static float bellSD(vec3 p,float off){BodyCol&b=bcol();float t=(b.wy-p.y)/(b.wy-DAIS_Y);vec3 c=b.wc-b.fw*(.15f*smooth(.05f,1.f,t));vec2 d(p.x-c.x,p.z-c.z);float r=length(d);float R=bellR(std::max(0.f,t))+off;return t<-.02f?.05f:(r-R)*.88f;}
static Cloth simSkirt(const std::vector<vec3>&waist,float off,float hemCirc,float gather,float lenF,float lenB,uint32_t seed,float bend){BodyCol&b=bcol();int NU=240,NV=72;Cloth c;int W=waist.size();vec3 cen(0);for(auto&p:waist)cen+=p;cen=cen/float(W);float wl=0;for(int i=0;i<W;i++)wl+=length(waist[(i+1)%W]-waist[i]);
  auto wp=[&](float u){float s=fract(u)*W;int i=(int)s%W;return mix(waist[i],waist[(i+1)%W],s-(int)s);};
  auto back=[&](float u){vec3 d=wp(u)-cen;d.y=0;d=normalize(d);return sat(.5f-.5f*dot(d,b.fw));};
  auto len=[&](float u){float k=back(u);return mix(lenF,lenB,k*k*(3-2*k));};
  c.bend=bend;
  c.init(NU,NV,[&](float u,float v){vec3 p=wp(u);vec3 d=p-cen;d.y=0;d=normalize(d);float L=len(u)*v;float pl=std::sin(u*2*PI*34+1.7f*std::sin(u*2*PI*3+seed))*.5f+.5f*std::sin(u*2*PI*21+seed*1.3f+2*std::sin(u*2*PI*5));float a=.0085f*smooth(0,.03f,v)+.075f*v;float y=p.y-L*.80f;float yy=std::max(DAIS_Y+.03f,y);float over=std::max(0.f,yy-y);float t=(b.wy-yy)/(b.wy-DAIS_Y);float R=bellR(std::max(0.f,t))+off+.03f+over*.9f+pl*a;vec3 q=b.wc-b.fw*(.15f*smooth(.05f,1.f,t))+d*R;q.y=yy;return mix(p+d*(.003f+.005f*pl),q,smooth(0,.10f,v));},
    [&](float v){return mix(wl*gather,hemCirc,std::pow(v,.92f));},len,2);
  Rng r(seed);std::vector<vec3> ph;for(int i=0;i<4;i++)ph.push_back({r.f()*9,r.f()*9,r.f()*9});
  c.sdf=[&,off](vec3 p){float d=bellSD(p,off);if(p.y<DAIS_Y+.07f)d=std::min(d,p.y-(floorHeight(p.x,p.z)+.001f+off*.05f));if(b.wy-p.y<.32f&&d<.06f)d=std::min(d,b.sd(p)-.003f);return d;};
  c.wind=[&,ph](vec3 p,int){float a=noise(p*7.f+ph[1])*1.4f;return vec3(a,0,-a*.7f)+ph[3]*.02f;};
  float q=.45f;c.damp=.992f;c.run(150*q,14);c.damp=.97f;c.run(60*q,14);c=c.up();c.wind=nullptr;c.thick=.0022f;c.damp=.975f;c.run(70*q,14);if(gDetail>=.8f){c=c.up();c.damp=.96f;c.run(34,14);}
  return c;}
static void hemPts(const Mesh&m,int U,std::vector<vec3>&o,int row){for(int i=0;i<U-1;i++)o.push_back(m.P[(size_t)row*U+i]);}
// coronation mantle: raspberry velvet, laid along a curved train and dropped with the cloth solver; border of spun-sugar fluff
static void buildMantle(World&w,const Mesh&skirt){Scene&S=w.s;Human&H=princess().H;Torso&T=torso();
  RTCDevice dv=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dv);auto addG=[&](const std::vector<vec3>&P,const std::vector<std::array<uint32_t,3>>&F){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,P.size());for(size_t i=0;i<P.size();i++)for(int k=0;k<3;k++)v[i*3+k]=P[i][k];auto*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,F.size());for(size_t i=0;i<F.size();i++)for(int k=0;k<3;k++)f[i*3+k]=F[i][k];rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);};
  Mesh tm=triangulate(T.pm);addG(tm.P,tm.F);rtcCommitScene(sc);
  auto pt=[&](vec3 rest){return H.toWorld(rest,"spine01");};
  // neckline attachment: from her left shoulder round the back to her right shoulder
  std::vector<vec3> nk={{1.62f,3.98f,.42f},{1.40f,4.16f,-.10f},{.85f,4.02f,-.62f},{0,3.86f,-.82f},{-.85f,4.02f,-.62f},{-1.40f,4.16f,-.10f},{-1.62f,3.98f,.42f}};std::vector<vec3> att;for(auto&q:nk)att.push_back(pt(q));
  const VoxSDF&F=bodyField();for(auto&p:att)for(int k=0;k<16;k++){float d=F(p);p-=F.grad(p)*(d-.012f);}
  // training path on the floor: down her back, then sweeping to her right (camera-left) and forward over the steps
  float fy=DAIS_Y;vec3 B=pt({0,3.6f,-1.0f});std::vector<vec3> path={B,{B.x-.02f,fy+.62f,B.z-.34f},{B.x-.10f,fy+.12f,B.z-.62f},{B.x-.42f,fy+.03f,B.z-.80f},{-.98f,fy+.03f,-.72f},{-1.42f,fy+.03f,-.18f},{-1.62f,fy+.02f,.42f},{-1.66f,fy-.10f,1.02f},{-1.60f,fy-.30f,1.62f}};
  Mesh m=cached("mantle5",[&]{Cloth c;c.wrap=false;const int NU=96,NV=190;float Ltot=0;{vec3 a=path[0];for(int i=1;i<=400;i++){vec3 b=catmull(path,i/400.f);Ltot+=length(b-a);a=b;}}
      std::vector<float> at;std::vector<vec3> cp;{float L=0;vec3 a=path[0];cp.push_back(a);at.push_back(0);for(int i=1;i<=400;i++){vec3 b=catmull(path,i/400.f);L+=length(b-a);cp.push_back(b);at.push_back(L/Ltot);a=b;}}
      auto arc=[&](float v){size_t k=std::upper_bound(at.begin(),at.end(),v)-at.begin();k=std::clamp<size_t>(k,1,at.size()-1);float t=sat((v-at[k-1])/std::max(1e-6f,at[k]-at[k-1]));return mix(cp[k-1],cp[k],t);};
      auto width=[&](float v){return mix(.62f,1.18f,smooth(0,.45f,v))*mix(1.f,1.12f,smooth(.6f,1.f,v));};
      c.bend=.60f;c.init(NU,NV,[&](float u,float v){float s=(u-.5f)*2;vec3 p=arc(v),t=normalize(arc(std::min(1.f,v+.01f))-arc(std::max(0.f,v-.01f)));vec3 sd=normalize(cross(vec3(0,1,0),vec3(t.x,0,t.z)));if(v<.12f||length2(vec3(t.x,0,t.z))<.02f)sd=vec3(1,0,0);{vec3 s2=normalize(cross(vec3(0,1,0),normalize(arc(.30f)-arc(.12f))));sd=normalize(mix(s2,sd,smooth(.12f,.34f,v)));if(dot(sd,vec3(1,0,0))<0&&v<.3f)sd=-sd;}
            float W=width(v);vec3 q=p+sd*(s*W*.5f*.92f)+vec3(0,.028f*std::sin(s*11+v*9)*smooth(.05f,.2f,v)+.02f,0);if(v<.10f){vec3 a=catmull(att,1-u);float k=smooth(0,.10f,v);q=mix(a,q,k);}return q;},
        [&](float v){return width(v)*(v<.03f?.95f:1.f);},[&](float){return Ltot;},1);
      // outer edge of the sweep is longer than the inner one: take column rest lengths from the laid-out shape
      for(int i=0;i<NU;i++){float L=0;for(int j=1;j<NV;j++)L+=length(c.x[c.id(i,j)]-c.x[c.id(i,j-1)]);c.lv[i]=L/(NV-1)*.985f;}
      c.sdf=[&](vec3 p){float d=daisSDF(p)-.004f;if(p.y>fy+.35f)d=std::min(d,F(p)-.006f);if(p.y>fy-.02f)d=std::min(d,bellSD(p,.045f+.03f));return d;};c.fric=.6f;c.wind=[](vec3 p,int){return vec3(noise(p*5.f)*1.2f,0,noise(p*5.f+vec3(9))*1.2f);};
      c.damp=.98f;c.run(gDetail<.8f?50:70,12);c.wind=nullptr;
      // fitting: columns that slid inwards over the tiers have length to spare and would lie in flat pleats, so take the surplus out and let it settle again
      for(int f=0;f<3;f++){for(int i=0;i<NU;i++){std::vector<vec3> q(NV);for(int j=0;j<NV;j++)q[j]=c.x[c.id(i,j)];for(int k=0;k<40;k++){auto o=q;for(int j=1;j+1<NV;j++)q[j]=o[j]*.5f+(o[j-1]+o[j+1])*.25f;}float L=0;for(int j=1;j<NV;j++)L+=length(q[j]-q[j-1]);c.lv[i]=std::min(c.lv[i],L*1.008f/(NV-1));}
        auto o=c.lv;for(int i=0;i<NU;i++){float a=0,b=0;for(int k=-4;k<=4;k++){int z=std::clamp(i+k,0,NU-1);a+=o[z];b+=1;}c.lv[i]=a/b;}c.fric=.25f;c.damp=.97f;c.run(24,12);}
      c.fric=.6f;c=c.up();c.damp=.965f;c.run(gDetail<.8f?14:34,12);if(gDetail>=.8f){c=c.up();c.damp=.95f;c.run(12,12);}
      // smoothing by hand: pleats that have collapsed on the flat treads are drawn out level; the falls over the risers keep their folds
      {int nu=c.nu,nv=c.nv;std::vector<float> w(c.x.size());for(size_t i=0;i<w.size();i++){vec3 p=c.x[i];float r=length(vec2(p.x-DAIS_C.x,p.z-DAIS_C.z)),e=1;for(float R:DAIS_R)e=std::min(e,std::fabs(r-R-.035f));w[i]=smooth(.055f,.125f,e)*(1-smooth(.030f,.060f,p.y-floorHeight(p.x,p.z)));}
        for(int k=0;k<12;k++){auto o=w;for(int j=1;j+1<nv;j++)for(int i=1;i+1<nu;i++)w[c.id(i,j)]=.25f*(o[c.id(i-1,j)]+o[c.id(i+1,j)]+o[c.id(i,j-1)]+o[c.id(i,j+1)]);}
        int IT=gDetail>=.8f?700:180;for(int k=0;k<IT;k++){auto o=c.x;pfor(nv-2,[&](size_t q){int j=q+1;for(int i=0;i<nu;i++){size_t n=c.id(i,j);if(w[n]<.002f||c.inv[n]==0)continue;vec3 a=(i==0||i==nu-1)?(o[c.id(i,j-1)]+o[c.id(i,j+1)])*.5f:(o[c.id(i-1,j)]+o[c.id(i+1,j)]+o[c.id(i,j-1)]+o[c.id(i,j+1)])*.25f;c.x[n]=mix(o[n],a,.92f*w[n]);}},8);
          if(k%10==9||k==IT-1)for(auto&p:c.x){float top=floorHeight(p.x,p.z)+.0062f;if(p.y<top&&p.y>top-.03f&&daisSDF(p)<.0062f)p.y=top;}}}
      return c.mesh();});
  rtcReleaseScene(sc);rtcReleaseDevice(dv);(void)skirt;
  Material v;v.name="velvet";v.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(p*9.f,3),nap=fbm(p*vec3(26,26,26),2);bool lining=dot(h.ng,h.wo)>0;if(lining){s.base=oklch(.90f,.035f,40);s.rough=.35f;s.sheen=oklch(.95f,.02f,40)*.2f;s.aniso=.5f;return;}s.base=oklch(.40f+.035f*n+.02f*nap,.155f,14);s.rough=.75f;s.spec=.35f;s.sheen=oklch(.74f,.150f,8)*(.95f+.4f*nap);s.sheenRough=.30f;if(h.pix<.0008f)s.n=bump(h.ns,p,.0006f,[](vec3 q){return .00010f*fbm(q*900.f,2);});
      // piped golden icing motif near the border
      float eu=std::min(h.uv.x,1-h.uv.x)*1.2f,ev=(1-h.uv.y)*3.6f;float e=std::min(eu,ev);float al=(ev<eu?h.uv.x*1.2f:h.uv.y*3.6f);float c=std::fabs(e-.105f-.012f*std::sin(al*2*PI/.085f));float d2=length(vec2(e-.135f,(fract(al/.085f)-.5f)*.085f));float g=std::max(1-smooth(.0018f,.0030f+h.pix,c),1-smooth(.0055f,.0066f+h.pix,d2));if(g>0){s.base=mix(s.base,oklch(.86f,.100f,84),g);s.sheen=s.sheen*(1-g);s.rough=mix(s.rough,.32f,g);s.metal=.55f*g;s.spec=1;}};
  int mv=S.mat(v);S.add(m,mv);
  // spun-sugar border: dense curly fibres rolled round every free edge
  int nu=0;while(nu+1<(int)m.UV.size()&&m.UV[nu+1].x>m.UV[nu].x)nu++;nu++;int nv=m.P.size()/nu;std::vector<vec3> ed,en;std::vector<float> tp; /* the floss thins to nothing at the shoulder clasps, so it never pushes through the puff sleeves */ auto pu=[&](int i,int j){tp.push_back(mix(.04f,1.f,smooth(.10f,.52f,3.6f*j/float(nv-1))));ed.push_back(m.P[(size_t)j*nu+i]);en.push_back(m.N[(size_t)j*nu+i]);};
  for(int j=0;j<nv;j++)pu(0,j);for(int i=1;i<nu;i++)pu(i,nv-1);for(int j=nv-2;j>=0;j--)pu(nu-1,j);for(int i=nu-2;i>=0;i--)pu(i,0);
  std::vector<float> al={0};for(size_t i=1;i<ed.size();i++)al.push_back(al.back()+length(ed[i]-ed[i-1]));int NF=int(al.back()*(gDetail<.8f?5200:15000));
  std::vector<Curves> parts(32);pfor(32,[&](size_t b){Rng r(b*77+3);for(int k=0;k<NF/32;k++){float s=r.f()*al.back();size_t i=std::clamp<size_t>(std::upper_bound(al.begin(),al.end(),s)-al.begin(),1,ed.size()-1);float t=(s-al[i-1])/std::max(1e-6f,al[i]-al[i-1]);vec3 c=mix(ed[i-1],ed[i],t),T2=normalize(ed[std::min(ed.size()-1,i+6)]-ed[i>6?i-6:0]);float tk=mix(tp[i-1],tp[i],t);if(r.f()>tk*1.02f-.03f)continue;Frame f(T2);float R=(.004f+.030f*tk)*(1+.22f*noise(vec3(s*14,0,3)))*std::sqrt(r.f(.35f,1.f));float a=r.f(0,6.28f),da=r.f(1.2f,3.4f)*(r.f()<.5f?-1:1),dz=r.f(-.035f,.035f);std::vector<vec3> q;vec3 sd(r.f()*50,r.f()*50,r.f()*50);int M=8;for(int j=0;j<=M;j++){float u=j/float(M);float an=a+da*u;float rr=R*(1+.30f*noise(vec3(u*3,0,0)+sd)+(r.f()<.02f?.25f:0));vec3 p=c+(f.t*std::cos(an)+f.b*std::sin(an))*rr+T2*(dz*(u-.5f)+.006f*noise(vec3(u*4,7,0)+sd));for(int z=0;z<2;z++){float d=daisSDF(p)-.0012f;if(d>=0)break;const float e=.001f;p-=normalize(vec3(daisSDF(p+vec3(e,0,0))-daisSDF(p-vec3(e,0,0)),daisSDF(p+vec3(0,e,0))-daisSDF(p-vec3(0,e,0)),daisSDF(p+vec3(0,0,e))-daisSDF(p-vec3(0,0,e))))*d;}q.push_back(p);}parts[b].strand(q,[](float){return .000085f;},r.f());}});Curves fl;for(auto&c:parts)fl.append(c);
  Mesh core=sweep([&]{std::vector<vec3> q;for(size_t i=0;i<ed.size();i+=std::max<size_t>(1,ed.size()/420))q.push_back(ed[i]);return q;}(),[&](float t,float th){float R=.026f*tp[std::min(tp.size()-1,size_t(t*(tp.size()-1)))]*(1+.12f*std::sin(t*300));return vec2(R*std::cos(th),R*std::sin(th));},900,14,false);
  Material cm;cm.name="fluffCore";cm.eval=[](const Hit&h,Surf&s){s.base=oklch(.93f,.030f,10);s.trans=oklch(.93f,.035f,10)*.5f;s.rough=.9f;s.spec=.1f;};S.add(core,S.mat(cm));
  Material fm;fm.name="fluff";fm.kind=MK::HAIR;fm.eval=[](const Hit&h,Surf&s){s.base=oklch(.94f,.028f,12);static const vec3 sg=hairSigmaFromColor(oklch(.955f,.022f,20),.45f);s.hairSigma=sg;s.hairBm=.35f;s.hairBn=.5f;};S.addC(fl,S.mat(fm),true);}
void buildDress(World&w){Scene&S=w.s;Human&H=princess().H;Torso&T=torso();BodyCol&bc=bcol();(void)bc;(void)H;
  // ---- materials ----
  (void)0;auto weave=[](vec2 q,float pix){ // satin weave micro relief, q in mm
    if(pix>.00045f)return 0.f;float a=std::sin(q.x*2*PI/.22f),b=std::sin(q.y*2*PI/.30f+(std::floor(q.x/.22f)*2.2f));return .000010f*(a*.6f+.4f*b);};
  Material sat_;sat_.name="satin";sat_.eval=[=](const Hit&h,Surf&s){float v=h.uv.y;vec3 p=h.p;float n=fbm(p*6.f,3);
    vec3 c=mix(oklch(.905f,.040f,32),oklch(.800f,.105f,6),smooth(.05f,1.f,v));c*=1+.05f*n;s.base=c;s.rough=.36f;s.spec=1.3f;s.specTint=oklch(.93f,.05f,10);s.aniso=.55f;s.sheen=oklch(.9f,.05f,15)*.22f;s.sheenRough=.38f;s.trans=c*.22f;
    if(h.pix<.0012f){float L=1.1f;vec2 q(h.uv.x*3500.f,v*L*1000.f);Frame f(h.ns,h.T);float e=.03f;float h0=weave(q,h.pix),hu=weave({q.x+e,q.y},h.pix),hv=weave({q.x,q.y+e},h.pix);vec3 n1=normalize(h.ns-f.t*((hu-h0)/(e*.001f))-f.b*((hv-h0)/(e*.001f)));s.n=bump(n1,p,.004f,[](vec3 q){return .00045f*fbm(q*38.f,2);});}};
  int mSat=S.mat(sat_);
  Material bod=sat_;bod.name="bodiceSatin";auto Qs=std::make_shared<std::vector<vec3>>();auto Fs=std::make_shared<std::vector<std::array<uint32_t,3>>>();
  bod.eval=[=](const Hit&h,Surf&s){auto&f=(*Fs)[h.prim];vec3 q=(*Qs)[f[0]]*h.bary.x+(*Qs)[f[1]]*h.bary.y+(*Qs)[f[2]]*h.bary.z;float ax=std::fabs(q.x);
    // princess seams & centre front, boning channels with stitch rows
    float a=std::atan2(q.x,q.z-.3f);float seam=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f})seam=std::min(seam,std::fabs(std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0))*std::max(.6f,length(vec2(q.x,q.z-.3f))));
    s.base=oklch(.885f,.050f,24);s.base*=1+.05f*fbm(q*5.f,3);s.rough=.33f;s.spec=1.3f;s.specTint=oklch(.93f,.05f,10);s.aniso=-.5f;s.T=vec3(0,1,0);s.sheen=oklch(.9f,.05f,15)*.2f;s.trans=vec3(0);(void)ax;
    auto hf=[&](float d,float y){float r=-.0011f*gauss(d,.012f)+.0009f*gauss(d-.055f,.022f);float st=.5f+.5f*std::sin(y*100*2*PI/2.2f);r-=.00035f*gauss(d-.10f,.0055f)*smooth(.25f,.6f,st);return r;};
    Frame fr(h.ns,vec3(0,1,0));float e=.004f;float ss=0;{float q2=0;(void)q2;}
    // derivative of seam distance w.r.t. horizontal is approx +-1 (dm -> 0.1 m)
    float dd=(hf(seam+e,q.y)-hf(std::max(0.f,seam-e),q.y))/(2*e*.1f);float sgn=0;{float best=1e9f;for(float sa:{0.f,.52f,1.05f,1.75f,2.45f}){float v=std::fabs(a)-sa-.10f*std::sin((q.y-1.5f)*1.1f)*(sa>.1f?1:0);if(std::fabs(v)<best){best=std::fabs(v);sgn=v>0?1:-1;}}sgn*=a>0?1:-1;}
    vec3 side=normalize(cross(vec3(0,1,0),h.ns));ss=dd*sgn;s.n=normalize(h.ns-side*ss);s.n=bump(s.n,h.p,.002f,[&](vec3 p){float r=.0003f*fbm(p*45.f,2);if(h.pix<.0004f)r+=.000010f*std::sin(p.y*2*PI/.00028f);return r;});};
  int mBod=S.mat(bod);
  Material pip=sat_;pip.name="piping";pip.eval=[](const Hit&h,Surf&s){s.base=oklch(.84f,.095f,82);s.metal=.8f;s.rough=.34f;s.spec=1.3f;s.sheen=oklch(.9f,.05f,15)*.2f;float tw=std::sin(h.uv.x*2600.f+h.uv.y*2*PI);Frame f(h.ns,h.T);s.n=normalize(h.ns+f.t*(.25f*tw));};int mPip=S.mat(pip);
  // tulle: hexagonal net; at distance becomes average opacity. glitter dots
  Material tul;tul.name="tulle";tul.thin=true;tul.eval=[](const Hit&h,Surf&s){float graz=std::fabs(dot(h.ns,h.wo));float a=.20f;vec2 q(h.uv.x*4200.f,h.uv.y*1180.f);if(h.pix<.00022f){vec2 g=q*(1/1.15f);float sx=1.7320508f;auto hexd=[&](vec2 p){vec2 r(1,sx),hh=r*.5f;auto md=[](float x,float m){return x-m*std::floor(x/m);};vec2 A(md(p.x,r.x)-hh.x,md(p.y,r.y)-hh.y),B(md(p.x-hh.x,r.x)-hh.x,md(p.y-hh.y,r.y)-hh.y);vec2 G=dot(A,A)<dot(B,B)?A:B;G.x=std::fabs(G.x);G.y=std::fabs(G.y);return .5f-std::max(G.x,G.x*.5f+G.y*(sx*.5f));};float d=hexd(g);float w=clampf(h.pix*1000/1.15f,.02f,.3f);a=mix(.20f,1-smooth(.055f,.055f+w,d),1-smooth(.00012f,.00022f,h.pix));}
    s.alpha=1-std::pow(1-a,1/std::max(.22f,graz));s.alpha=sat(s.alpha);{float hv=h.uv.y;s.base=mix(oklch(.93f,.030f,30),oklch(.86f,.080f,6),smooth(.1f,1.f,hv));}s.trans=s.base*.55f;s.rough=.45f;s.spec=.8f;s.alphaTint=vec3(1);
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
    *Qs=Q2;*Fs=b.F;S.add(b,mBod);{auto&D=gDress;D.bodice=b;D.loops=bl;D.mSatin=mSat;D.mPiping=mPip;D.mLace=mLac;D.mThread=mThr;D.axis=bc.wc;D.fw=bc.fw;D.topY=-1e9f;D.botY=1e9f;for(auto&f:b.F)for(auto v:f){D.topY=std::max(D.topY,b.P[v].y);D.botY=std::min(D.botY,b.P[v].y);}D.midY=.5f*(D.topY+D.botY);}
    for(auto&l:bl){auto p=resample(l,900,true);smoothLoop(p,14);S.add(sweep(p,[](float,float th){return vec2(.0021f*std::cos(th),.0021f*std::sin(th));},1400,14,true),mPip);} 
  }
  // ---- skirts ----
  Mesh sk=cached("skirt7",[&]{Cloth c=simSkirt(waist,.0f,8.4f,2.2f,1.095f,1.54f,3,.10f);return c.mesh();});S.add(sk,mSat);
  Mesh tl=cached("tulle7",[&]{Cloth c=simSkirt(waist,.022f,9.8f,2.5f,1.115f,1.65f,11,.05f);return c.mesh();});S.add(tl,mTul);gDress.tulle=tl;gDress.skirt=sk;
  for(auto*m:{&sk}){int U=0;while(U<(int)m->UV.size()&&m->UV[U].y==0)U++;std::vector<vec3> hp;hemPts(*m,U,hp,(int)(m->P.size()/U)-1);S.add(sweep(hp,[](float,float th){return vec2(.0024f*std::cos(th),.0024f*std::sin(th));},(int)hp.size(),8,true),mPip);}
  buildMantle(w,sk);
}
