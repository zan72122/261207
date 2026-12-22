// splash.cpp — water in motion around the scoop: pool held by the palms, overflowing threads that neck and bead (Plateau-Rayleigh), crowns, ligaments, drops
#include "world.h"
#include "bodysdf.h"
#include <unordered_map>
constexpr float G0=9.81f;
// smooth union of many small spheres, looked up through a hash grid; far away it returns a safe lower bound
struct Blobs{float cell=.010f,k=.00045f;std::vector<vec4> s;std::unordered_map<uint64_t,std::vector<uint32_t>> g;vec3 lo{1e9f,1e9f,1e9f},hi{-1e9f,-1e9f,-1e9f};
  static uint64_t key(int x,int y,int z){return (uint64_t(x+100000)*262144u+uint64_t(y+100000))*262144u+uint64_t(z+100000);}
  void add(vec3 p,float r){s.push_back(vec4(p,r));lo=vmin(lo,p-vec3(r+.004f));hi=vmax(hi,p+vec3(r+.004f));}
  void line(vec3 a,vec3 b,float ra,float rb){float L=length(b-a);int n=std::max(1,(int)std::ceil(L/std::max(.00028f,std::min(ra,rb)*.25f)));for(int i=0;i<=n;i++){float t=i/float(n);add(mix(a,b,t),mix(ra,rb,t));}}
  void bake(){for(uint32_t i=0;i<s.size();i++){vec4 q=s[i];float R=q.w+cell*.5f;int x0=std::floor((q.x-R)/cell),x1=std::floor((q.x+R)/cell),y0=std::floor((q.y-R)/cell),y1=std::floor((q.y+R)/cell),z0=std::floor((q.z-R)/cell),z1=std::floor((q.z+R)/cell);for(int z=z0;z<=z1;z++)for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++)g[key(x,y,z)].push_back(i);}}
  float operator()(vec3 p)const{auto it=g.find(key(std::floor(p.x/cell),std::floor(p.y/cell),std::floor(p.z/cell)));if(it==g.end())return cell*.5f;float m=1e9f;for(auto i:it->second)m=std::min(m,length(p-s[i].xyz())-s[i].w);if(m>cell*.5f)return cell*.5f;double a=0;for(auto i:it->second){float d=length(p-s[i].xyz())-s[i].w;if(d-m<k*8)a+=std::exp(-(d-m)/k);}return m-k*std::log((float)a)*.55f;}
};
static const VoxSDF& handField(){static VoxSDF*f=nullptr;if(f)return *f;f=new VoxSDF;Human&H=princess().H;vec3 c=handCup().c;PolyMesh pm;pm.P=H.W;int body=H.gid["body"];for(auto&q:H.F)if(q.grp==body){vec3 m;for(auto v:q.v)m+=H.W[v]/(float)q.v.size();if(length(m-c)<.24f)pm.F.push_back(q.v);}pm=catmullClark(catmullClark(pm));Mesh m=triangulate(pm);std::vector<vec3> P,N;std::vector<char> u(m.P.size(),0);for(auto&t:m.F)for(int k=0;k<3;k++)u[t[k]]=1;for(size_t i=0;i<u.size();i++)if(u[i]){P.push_back(m.P[i]);N.push_back(m.N[i]);}
  f->build(P,N,c-vec3(.17f,.10f,.17f),c+vec3(.17f,.10f,.17f),gDetail<.8f?.0030f:.0018f);return *f;}

struct Stream{std::vector<vec3> p;std::vector<float> r;size_t free0=0;vec3 foot;};
struct Plan{Blobs b;std::vector<vec4> drops;std::vector<Stream> st;float lvl;};
static Plan& plan(){static Plan P;return P;}
// what the palms can actually hold: a height map of the hand from above, gaps between the fingers bridged by surface tension
struct Hold{static constexpr int N=176;static constexpr float R=.115f;std::vector<float> base,edge;float at(const std::vector<float>&m,float x,float z,float out)const{float u=(x/R*.5f+.5f)*(N-1),v=(z/R*.5f+.5f)*(N-1);if(u<0||v<0||u>=N-1||v>=N-1)return out;int i=u,j=v;u-=i;v-=j;return mix(mix(m[j*N+i],m[j*N+i+1],u),mix(m[(j+1)*N+i],m[(j+1)*N+i+1],u),v);}
  Hold(float lvl){auto&H=handCup();const VoxSDF&F=handField();std::vector<float> top(N*N,-9);auto W=[&](int i,int j){return H.c+H.rt*((i/float(N-1)-.5f)*2*R)+H.fw*((j/float(N-1)-.5f)*2*R);};
    pfor(N,[&](size_t j){for(int i=0;i<N;i++){vec3 p=W(i,j);for(float y=.055f;y>-.040f;y-=.0009f)if(F(p+vec3(0,y,0))<=0){top[j*N+i]=y;break;}}});
    float px=2*R/(N-1);int K=(int)std::ceil(.0085f/px);auto near=[&](const std::vector<char>&m,int i,int j,int k,bool val){for(int b=-k;b<=k;b++)for(int a=-k;a<=k;a++)if(a*a+b*b<=k*k){int x=i+a,y=j+b;bool q=x>=0&&y>=0&&x<N&&y<N&&m[y*N+x];if(q==val)return true;}return false;};
    std::vector<char> m(N*N),d(N*N),c(N*N);for(int i=0;i<N*N;i++)m[i]=top[i]>-1;pfor(N,[&](size_t j){for(int i=0;i<N;i++)d[j*N+i]=near(m,i,j,K,true);});pfor(N,[&](size_t j){for(int i=0;i<N;i++)c[j*N+i]=d[j*N+i]&&!near(d,i,j,K,false);});
    // keep the arms dry: only the palm region counts
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=(i/float(N-1)-.5f)*2*R,z=(j/float(N-1)-.5f)*2*R;if(length(vec2(x/.080f,(z-.004f)/.068f))>1)c[j*N+i]=0;}
    base.assign(N*N,0);edge.assign(N*N,0);int E=(int)(.020f/px);pfor(N,[&](size_t j){for(int i=0;i<N;i++){float w=0,s=0;for(int b=-K-2;b<=K+2;b++)for(int a=-K-2;a<=K+2;a++){int x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N||!m[y*N+x])continue;float g=std::exp(-(a*a+b*b)/sqr(K*.45f));w+=g;s+=g*(top[y*N+x]-.0075f);}base[j*N+i]=m[j*N+i]?top[j*N+i]:(w>0?s/w:-.04f);
      float e=1e9f;bool in=c[j*N+i];for(int b=-E;b<=E;b++)for(int a=-E;a<=E;a++){int x=i+a,y=j+b;bool q=x>=0&&y>=0&&x<N&&y<N&&c[y*N+x];if(q!=in)e=std::min(e,std::sqrt(float(a*a+b*b)));}e=std::min(e,(float)E)*px;edge[j*N+i]=in?e:-e;}});(void)lvl;}
};
static float bowl(vec3 p){auto&H=handCup();const VoxSDF&F=handField();static Hold M(plan().lvl);vec3 q=p-H.c;float x=dot(q,H.rt),z=dot(q,H.fw),y=q.y;float f=F(p),e=M.at(M.edge,x,z,-.02f),b=M.at(M.base,x,z,-.04f);
  float film=.0052f*std::sqrt(std::max(0.f,1-sqr(1-std::min(1.f,std::max(0.f,e)/.0070f)))); // rounded edge of the held water
  float lv=std::min(plan().lvl,b+film+std::max(0.f,e-.004f)*.9f);lv+=.0020f*std::exp(-std::max(0.f,f)/.0030f)+.0009f*std::sin(x*210+z*90)+.0007f*std::sin(z*260-x*70+1);
  float side=-e;float bot=(b-.0015f)-y;if(f<.004f&&y>b-.0035f)bot=std::min(bot,-f);float d=smax(smax(smax(y-lv,side,.002f),bot,.003f),-(f+.0007f),.0012f);
  // around the rim the water only stays on skin that faces up; a sub-millimetre film on the steep flank would break into crumbs
  if(f<.007f&&d<.004f&&(e<.014f||y<b)){float ny=F.grad(p).y,rim=y<b-.001f?.014f:.014f-std::max(e,0.f);d=smax(d,std::min({(.62f-ny)*.012f,.007f-f,rim}),.0015f);}
  return d*.7f;}
// a crown: thin wall flaring outwards, thick rim, cusps that stretch into ligaments and pinch off drops
static void crown(Blobs&B,std::vector<vec4>&dr,Rng&r,vec3 c,float R,float Ht,int n,float th,float lean=0){float sd=r.f(0,90);float step=th*.75f;std::vector<float> ph(n),am(n);for(int i=0;i<n;i++){ph[i]=2*PI*(i+r.f(-.28f,.28f))/n;am[i]=r.f(.55f,1.25f);}
  auto rim=[&](float a){float h=.62f+.22f*noise({std::cos(a)*2.2f+sd,std::sin(a)*2.2f,1});for(int i=0;i<n;i++){float d=std::fabs(std::remainder(a-ph[i],2*PI));h+=.30f*am[i]*std::exp(-sqr(d*n/2.1f));}return h*(1+lean*std::cos(a-2.4f));};
  auto pt=[&](float a,float s){float rr=R*(1+.10f*s+.42f*s*s+.05f*noise({std::cos(a)*3+sd,std::sin(a)*3,s*2}));return c+vec3(std::cos(a)*rr,Ht*s,std::sin(a)*rr);};
  int NA=(int)(2*PI*R*1.2f/step);for(int i=0;i<NA;i++){float a=2*PI*i/NA,h=rim(a);int NS=std::max(2,(int)(Ht*h/step));for(int j=-20;j<=NS;j++){float s=h*j/NS;float tear=noise({std::cos(a)*7+sd,std::sin(a)*7,s*3.4f});if(tear>.62f-.25f*s&&s>.25f&&s<h-.06f)continue;B.add(pt(a,s)+vec3(r.f(-1,1),r.f(-1,1),r.f(-1,1))*(step*.12f),th*(1.05f-.35f*s/h)*(1+.18f*noise({a*14,s*9,sd})));}B.add(pt(a,h),th*1.45f*(1+.25f*std::sin(a*n*1.7f+sd)));}
  for(int i=0;i<n;i++){float h=rim(ph[i]);vec3 p=pt(ph[i],h),d=normalize(pt(ph[i],h)-pt(ph[i],h-.12f));d=normalize(d+vec3(r.f(-.18f,.18f),r.f(.0f,.35f),r.f(-.18f,.18f)));float L=Ht*r.f(.12f,.48f)*am[i],w=th*r.f(1.1f,1.6f);vec3 q=p;int K=14;for(int k=1;k<=K;k++){float t=k/float(K);vec3 x=p+d*(L*t)-vec3(0,1,0)*(L*L*t*t*1.1f);float rr=w*(1-.55f*t)*(1+.22f*std::sin(t*13+i));B.line(q,x,rr,rr);q=x;}B.add(q,w*r.f(1.15f,1.7f));
    int m=r.i(4);vec3 e=q;for(int k=0;k<m;k++){e+=d*(L*r.f(.18f,.45f))+vec3(r.n(),r.n(),r.n())*(L*.05f)-vec3(0,1,0)*(L*.05f*k);dr.push_back(vec4(e,w*r.f(.45f,1.25f)));}}
  int M=n*5;for(int k=0;k<M;k++){float a=r.f(0,2*PI),s=r.f(.5f,2.3f);vec3 x=c+vec3(std::cos(a)*R*(1+.55f*s),Ht*s*r.f(.35f,1.05f),std::sin(a)*R*(1+.55f*s));dr.push_back(vec4(x,th*r.f(.25f,.95f)));}}
void planSplash(){static bool done=false;if(done)return;done=true;Plan&P=plan();auto&H=handCup();const VoxSDF&F=handField();P.lvl=envF("LVL",.0105f);Rng r(31);auto W=[&](float x,float z,float y){return H.c+H.rt*x+H.fw*z+vec3(0,y,0);};
  // rivulets: creep down the outside of the hands while they cling, then fall free
  std::vector<vec3> src={{.0f,-.062f,.0012f},{-.004f,.050f,.0014f},{.026f,.055f,.0010f},{-.034f,.052f,.0013f},{.058f,.040f,.0010f},{-.066f,.030f,.0012f},{.006f,.020f,.0010f},{-.080f,-.030f,.0009f},{.082f,-.045f,.0009f}};
  for(int i=0;i<12;i++){float a=r.f(0,2*PI),q=std::sqrt(r.f(.25f,1.f));src.push_back({.080f*q*std::cos(a),-.004f+.060f*q*std::sin(a),r.f(.0006f,.0011f)});}
  for(auto&s:src){Stream st;vec3 p=W(s.x,s.y,P.lvl-.002f);float R0=s.z*r.f(.72f,1.15f);int k=0;for(;k<260;k++){st.p.push_back(p);float f=F(p);vec3 n=F.grad(p);float rr=R0*(1.25f+.35f*noise({p.x*160,p.y*160,p.z*160}));st.r.push_back(rr);vec3 g(0,-1,0);if(f<.006f){if(n.y<-.80f&&k>12)break;vec3 t=g-n*dot(g,n);float l=length(t);t=l>.05f?t/l:normalize(g+n*.8f);p+=t*.0012f;f=F(p);p+=F.grad(p)*(rr*.35f-f);}else{p+=g*.0012f;if(k>60)break;}}
    // free fall: a cone where the water leaves the skin, a twisting thread that thins as it accelerates, necks at the Rayleigh wavelength (~4.5 diameters) and breaks early into unequal drops
    st.free0=st.p.size();vec3 o=p;float v0=r.f(.20f,.45f),sd=r.f(0,90),zb=r.f(.012f,.075f)*(R0/.0010f),ph=r.f(0,6.28f);zb=std::min(zb,.085f);vec3 drift(r.f(-.16f,.16f),0,r.f(-.10f,.18f));auto pos=[&](float z){float w=std::min(1.f,z*30);return o+vec3(0,-z,0)+drift*(z*.55f)+vec3(noise({z*34,sd,1})+.6f*noise({z*90,sd,3}),0,noise({z*34,sd,5})+.6f*noise({z*90,sd,8}))*((.0016f+.030f*z)*w);};auto rad=[&](float z){return R0*std::pow(v0*v0/(v0*v0+2*G0*z),.25f)*(1+1.9f*std::exp(-z/.0045f));};
    float z=0;for(;z<zb&&o.y-z>-.004f;z+=.0005f){float A=.10f*std::exp(z/(zb*.38f));ph+=2*PI*.0005f/(rad(z)*8.5f)*(1+.5f*noise({z*60,sd,11}));float m=1+std::min(A,.97f)*std::cos(ph);st.p.push_back(pos(z));st.r.push_back(std::max(.00016f,rad(z)*std::sqrt(m)*(1+.22f*noise({z*120,sd,13}))));}
    {float tip=std::max(rad(z)*1.8f,.0011f);st.p.push_back(pos(z));st.r.push_back(tip);} // the pendant end pulls itself into a bead
    float zz=z;while(true){float g=.010f*std::sqrt((v0*v0+2*G0*zz)/(v0*v0+2*G0*zb))*r.f(.25f,1.9f);zz+=g;if(o.y-zz<.004f)break;float R=std::exp(.42f*r.n())*.00155f;R=clampf(R,.0006f,.0036f);float spread=.0016f+.055f*std::max(0.f,zz-zb);vec3 c=pos(zz)+vec3(r.n(),0,r.n())*spread*.6f;float e=.50f*std::exp(-(zz-zb)/.030f)+.10f*r.n();if(e>.12f)P.b.line(c+vec3(0,R*e*1.6f,0),c-vec3(0,R*e*.7f,0),R*.62f,R*.95f);else P.drops.push_back(vec4(c,R));int ns=r.i(3);for(int q=0;q<ns;q++)P.drops.push_back(vec4(pos(zz-g*r.f(.1f,.9f))+vec3(r.n(),0,r.n())*spread,R*r.f(.18f,.5f)));}
    st.foot=pos(o.y);
    for(size_t i=st.free0>7?st.free0-7:0;i+1<st.p.size();i++)P.b.line(st.p[i],st.p[i+1],st.r[i],st.r[i+1]);st.foot.y=0;P.st.push_back(st);
    if(P.st.size()<=9){float a=r.f(.0014f,.0026f);ripples().push_back(vec4(st.foot.x,st.foot.z,r.f(.03f,.10f),a));if(r.f()<.6f)ripples().push_back(vec4(st.foot.x,st.foot.z,r.f(.12f,.22f),a*.6f));}
    if(st.foot.z>.42f)crown(P.b,P.drops,r,st.foot+vec3(0,-.002f,0),r.f(.0055f,.011f),r.f(.007f,.014f),5+r.i(4),.00085f);}
  // the tail flicks: ligaments torn from the bowl on ballistic arcs
  vec3 sd=normalize(H.rt*.96f-H.fw*.28f);for(int i=0;i<30;i++){float u=r.f(-1,1);bool strand=i<11;vec3 o=H.c-sd*r.f(.030f,.095f)+H.fw*(u*.030f)+vec3(0,P.lvl,0);vec3 v=-sd*r.f(-.15f,1.05f)+vec3(0,r.f(.55f,1.75f),0)+H.fw*(u*.55f+r.f(-.25f,.25f));float T=r.f(.035f,.13f),dT=r.f(.010f,.026f),w=r.f(.0005f,.0011f);auto at=[&](float t){return o+v*t-vec3(0,.5f*G0*t*t,0)+vec3(noise({t*40,(float)i,1}),noise({t*40,(float)i,2}),noise({t*40,(float)i,3}))*.0022f;};
    if(strand){vec3 q=at(T);P.b.add(q,w*1.9f);int K=16;for(int k=1;k<=K;k++){float t=k/float(K);vec3 x=at(T-dT*t);float rr=w*(1.0f-.75f*t)*(1+.45f*std::sin(t*17+i));P.b.line(q,x,rr,rr);q=x;}}for(int k=0;k<9;k++)P.drops.push_back(vec4(at(std::max(.01f,T-dT-r.f(0,.05f)))+vec3(r.n(),r.n(),r.n())*.004f,w*r.f(.35f,1.f)));for(int k=0;k<2;k++)P.drops.push_back(vec4(at(T+r.f(.004f,.03f))+vec3(r.n(),r.n(),r.n())*.004f,w*r.f(.5f,1.25f)));}
  // the leaping fish: crown at the exit point, water still running off its tail
  crown(P.b,P.drops,r,LEAP+vec3(-.03f,-.004f,0),.120f,.072f,25,.0018f,.22f);
  for(int i=0;i<70;i++){float az=r.f(0,2*PI),ra=r.f(.045f,.115f);vec3 o=LEAP+vec3(-.03f+ra*std::cos(az),.004f,ra*std::sin(az));vec3 v(std::cos(az)*r.f(.15f,.75f)-.10f,r.f(.55f,1.75f),std::sin(az)*r.f(.15f,.75f));float T=r.f(.05f,.17f),dT=r.f(.02f,.055f),w=r.f(.0011f,.0026f);auto at=[&](float t){return o+v*t-vec3(0,.5f*G0*t*t,0)+vec3(noise({t*32,(float)i,1}),noise({t*32,(float)i,2}),noise({t*32,(float)i,3}))*.004f;};vec3 q=at(T);if(q.y<.01f)continue;P.b.add(q,w*1.7f);for(int k=1;k<=18;k++){float t=k/18.f;vec3 x=at(T-dT*t);float rr=w*(1-.60f*t)*(1+.35f*std::sin(t*16+i));P.b.line(q,x,rr,rr);q=x;}
    for(int k=0;k<4;k++)P.drops.push_back(vec4(at(std::max(.01f,T-dT-r.f(0,.06f)))+vec3(r.n(),r.n(),r.n())*.007f,w*r.f(.35f,1.f)));for(int k=0;k<3;k++)P.drops.push_back(vec4(at(T+r.f(.006f,.045f))+vec3(r.n(),r.n(),r.n())*.007f,w*r.f(.5f,1.3f)));}
  for(int i=0;i<26;i++){vec3 a=LEAP+vec3(-.02f+r.n()*.014f,.27f+r.f(-.02f,.03f),r.n()*.014f);float L=r.f(.05f,.20f),w=r.f(.0010f,.0021f);vec3 q=a;int K=18;float ph=r.f(0,6);for(int k=1;k<=K;k++){float t=k/float(K);vec3 x=a+vec3(r.n()*.0008f-.012f*t*t,-L*t,r.n()*.0008f);float m=1+1.5f*t*std::cos(t*L/.0085f+ph);if(m>.1f)P.b.line(q,x,w*std::sqrt(m)*(1-.4f*t),w*std::sqrt(m)*(1-.4f*t));q=x;}}
  for(int i=0;i<420;i++){float t=r.f(.02f,.24f);vec3 v(r.n()*.50f,r.f(.6f,3.0f),r.n()*.50f);vec3 p=LEAP+v*t-vec3(0,.5f*G0*t*t,0);if(p.y>.006f)P.drops.push_back(vec4(p,r.f(.0008f,.0032f)));}
  ripples().push_back(vec4(LEAP.x-.02f,LEAP.z,.20f,.010f));ripples().push_back(vec4(LEAP.x-.02f,LEAP.z,.36f,.0065f));ripples().push_back(vec4(LEAP.x-.02f,LEAP.z,.58f,.004f));
  // where stray drops already fell
  for(int i=0;i<16;i++)ripples().push_back(vec4(r.f(-1.5f,1.1f),r.f(-1.2f,1.9f),r.f(.02f,.11f),r.f(.0008f,.0020f)));
}
void buildSplash(World&w){Scene&S=w.s;Plan&P=plan();auto&H=handCup();float hq=gDetail<.8f?.0011f:.00055f;
  P.b.bake();vec3 c=H.c;
  // the held water and its rivulets are one body near the hands
  auto near=[&](vec3 p){float b=P.b(p);vec3 q=p-c;if(length(q)<.14f)return smin(b,bowl(p),.0035f);return b;};
  {Mesh m=meshSDF(near,{c.x-.17f,-.007f,c.z-.17f},c+vec3(.17f,.21f,.17f),hq*1.1f,1.0f);printf("held water %zu\n",m.F.size());S.add(m,w.mHeld);}
  auto box=[&](vec3 lo,vec3 hi,float h){Mesh m=meshSDF(P.b,lo,hi,h,1.0f);printf("splash part %zu\n",m.F.size());if(m.F.size())S.add(m,w.mDrop);};
  /* the wall reaches well below the ripple troughs, so its open foot never shows */box(LEAP+vec3(-.34f,-.040f,-.30f),LEAP+vec3(.28f,.36f,.30f),hq*2.2f);
  Spheres d;for(auto&q:P.drops)if(q.y>.001f)d.P.push_back(q);
  // beads of water left on wet skin: hands and forearms
  Human&Hu=princess().H;Rng r(9);int body=Hu.gid["body"];for(auto&q:Hu.F)if(q.grp==body){vec3 m;for(auto v:q.v)m+=Hu.W[v]/(float)q.v.size();float d0=length(m-c);if(d0>.25f||m.y>c.y+.10f)continue;vec3 a=Hu.W[q.v[0]],b=Hu.W[q.v[1]],e=Hu.W[q.v[2]];vec3 n=normalize(cross(b-a,e-a));float ar=length(cross(b-a,e-a));float ex=ar*envF("BEAD",1500)*smooth(.25f,.10f,d0);int k=(int)ex+(r.f()<fract(ex));for(int i=0;i<k;i++){vec3 p=mix(mix(a,b,r.f()),e,r.f()*.6f);float R=.0005f+.0019f*std::pow(r.f(),3.2f);d.P.push_back(vec4(p+n*(R*.15f),R));}}
  S.add(d,w.mDrop);
}
