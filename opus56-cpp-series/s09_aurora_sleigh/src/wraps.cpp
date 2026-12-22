// wraps.cpp — winter layer: white fur stole, wind-borne velvet cape, fur throw over the knees and the rim, cuffs, reins
#include "human.h"
#include "cloth.h"
#include "dressdata.h"
#include "lap.h"
#include "fur.h"
#include "bsdf.h"
using namespace sleigh;
extern vec3 gFoxRing[3][2]; extern Mesh gCapeTop;
const std::vector<vec3>& stolePath(){ // ring lying on the shoulders, low in front
  static std::vector<vec3> st;if(st.size())return st;Human&H=princess().H;const VoxSDF&F=bodyField();Xf NX=H.world*H.B[H.b("spine01")].G;const int N=120;
  for(int i=0;i<N;i++){float a=2*PI*i/N,c=std::cos(a),s=std::sin(a);float fr=smooth(-.2f,1.f,c);vec3 Q(1.42f*std::copysign(std::pow(std::fabs(s),.85f),s),4.62f-1.02f*std::pow(fr,1.25f)-.30f*smooth(0,-1,c),.02f+(c>0?1.05f:.92f)*c);vec3 p=NX.pt(Q);for(int k=0;k<14;k++){float d=F(p);p-=F.grad(p)*clampf(d-.014f,-.02f,.02f);}st.push_back(p);}
  for(int it=0;it<10;it++){auto t=st;for(int i=0;i<N;i++)st[i]=(t[(i+N-1)%N]+t[i]*2+t[(i+1)%N])*.25f;}return st;}
float stoleSD(vec3 p){auto&s=stolePath();float d=1e9f;for(size_t i=0;i<s.size();i+=3)d=std::min(d,sdCap(p,s[i],s[(i+3)%s.size()],.036f,.036f));return d;}
static vec3 gradF(const std::function<float(vec3)>&f,vec3 p,float e=.003f){return normalize(vec3(f(p+vec3(e,0,0))-f(p-vec3(e,0,0)),f(p+vec3(0,e,0))-f(p-vec3(0,e,0)),f(p+vec3(0,0,e))-f(p-vec3(0,0,e))));}
static std::vector<vec3> smoothOpen(std::vector<vec3> p,int it,bool closed=false){int n=p.size();for(int k=0;k<it;k++){auto q=p;for(int i=closed?0:1;i<(closed?n:n-1);i++)p[i]=(q[(i+n-1)%n]+q[i]*2+q[(i+1)%n])*.25f;}return p;}
void buildWraps(World&w){Scene&S=w.s;Princess&P=princess();Human&H=P.H;DressData&D=gDress;const VoxSDF&F=bodyField();(void)H;
  Material fur;fur.name="furTrim";fur.kind=MK::HAIR;fur.eval=[](const Hit&h,Surf&s){float t=h.uv.x,r=h.A.z,tone=h.A.w;vec3 c=mix(oklch(.86f,.026f,55),oklch(.955f,.010f,85),smooth(0,.5f,t));c=mix(c,oklch(.92f,.018f,20),.5f*tone)*(.95f+.08f*r);s.base=c;static const vec3 s0=hairSigmaFromColor(oklch(.890f,.026f,60)),s1=hairSigmaFromColor(oklch(.955f,.012f,85));s.hairSigma=mix(s0,s1,smooth(0,.5f,t))*(1.15f-.3f*r);s.hairBm=.34f;s.hairBn=.45f;};int mFur=S.mat(fur);
  Material hide;hide.name="furHide";hide.eval=[](const Hit&,Surf&s){s.base=oklch(.84f,.022f,55);s.rough=.8f;s.spec=.2f;};int mHide=S.mat(hide);
  Material lin;lin.name="lining";lin.eval=[](const Hit&h,Surf&s){s.base=oklch(.72f,.105f,8)*(1+.05f*fbm(h.po*8.f,2));s.rough=.38f;s.spec=1.2f;s.aniso=.5f;s.sheen=oklch(.9f,.05f,10)*.2f;s.trans=oklch(.7f,.1f,8)*.1f;};int mLin=S.mat(lin);
  float K=gDetail<.8f?.28f:1.f;float rad=gDetail<.8f?.00062f:.00034f;
  auto plant=[&](const char*key,const Mesh&m,int n,uint32_t seed,float len,float lift,std::function<vec3(vec3,vec3,vec2)> flow,std::function<float(vec3,vec2)> mask){Curves c=cachedC(key,[&]{return growFur(m,int(n*K),seed,rad,.010f,[&](vec3 p,vec3 nn,vec2 uv){FurP o;o.len=len*(mask?mask(p,uv):1.f);o.lift=lift;o.clump=.60f;o.curl=.10f;o.flow=flow(p,nn,uv);o.tone=.1f;return o;});});S.add(c,mFur);};
  // ---- stole ----
  auto&st=stolePath();int NS=st.size();vec3 sc(0);for(auto&p:st)sc+=p/float(NS);
  Mesh sm=gridMesh(240,28,[&](float u,float v){float x=fract(u)*NS;vec3 p=mix(st[(int)x%NS],st[((int)x+1)%NS],x-(int)x);vec3 T=normalize(st[((int)x+2)%NS]-st[((int)x+NS-1)%NS]);vec3 n=F.grad(p);n=normalize(n-T*dot(n,T));vec3 b=cross(n,T);float th=2*PI*v;float fr=std::exp(-sqr((u<.5f?u:1-u)/.045f));float wd=.043f*(1-.35f*fr);return p+n*(.021f*std::sin(th)+.004f)+b*(wd*std::cos(th));},true);sm.normals();
  S.add(sm,mHide);plant("stoleA2",sm,360000,5,.036f,.62f,[&](vec3 p,vec3,vec2){vec3 o=p-sc;o.y=0;return normalize(normalize(o)*.6f+vec3(0,-.8f,-.35f));},nullptr);
  // clasp at the breast: gold rosette with a rose gem
  {vec3 p=st[0],n=F.grad(p);n=normalize(n+vec3(0,.05f,0));p+=n*.046f;Mesh ro;for(int k=0;k<10;k++){float a=2*PI*k/10;Frame f(n);vec3 d=f.t*std::cos(a)+f.b*std::sin(a);Mesh pet=gridMesh(8,8,[&](float u,float v){float x=u*2-1;float wd=.0052f*std::pow(std::sin(PI*mix(.12f,.95f,v)),.7f);return p+d*(.004f+.0125f*v)+cross(n,d)*(x*wd)+n*(.0020f*std::sin(PI*v)*(1-x*x)-.002f*v);});ro.append(pet);}ro.normals();S.add(ro,w.mGold);Spheres pe;for(int k=0;k<10;k++){float a=2*PI*(k+.5f)/10;Frame f(n);pe.P.push_back(vec4(p+(f.t*std::cos(a)+f.b*std::sin(a))*.0125f+n*.0010f,.0021f));}S.add(pe,w.mPearl);
   Mesh dome=lathe({{.0068f,0},{.0066f,.0018f},{.0054f,.0040f},{.0030f,.0054f},{1e-5f,.0058f}},36);Mesh dw;dw.append(dome,xfAlign(p+n*.0015f,n,1.f,0));S.add(dw,w.mGem);
   for(int s=-1;s<=1;s+=2){std::vector<vec3> c;vec3 T=normalize(st[2]-st[NS-2])*(float)s;for(int i=0;i<=14;i++){float t=i/14.f;c.push_back(p+T*(.010f+.050f*t)-vec3(0,.030f*std::sin(PI*t)-.004f*t,0)+n*(.004f-.014f*t*t));}S.add(sweep(c,[](float t,float th){float r=.0011f*(1+.45f*std::fabs(std::sin(t*70)));return vec2(r*std::cos(th),r*std::sin(th));},160,8),w.mGold);}}
  // ---- cape: pinned under the stole from shoulder to shoulder, carried by the wind of travel ----
  Mesh cape=cached("capeA4",[&]{Cloth c;c.wrap=false;const float a0=.255f,a1=.745f;auto pin=[&](float u){float x=mix(a0,a1,u)*NS;vec3 p=mix(st[(int)x%NS],st[((int)x+1)%NS],x-(int)x);return p-F.grad(p)*.006f;};float top=0;for(int i=0;i<60;i++)top+=length(pin((i+1)/60.f)-pin(i/60.f));
      c.bend=.10f;c.init(150,84,[&](float u,float v){vec3 p=pin(u);float L=1.32f*v;float x=(u-.5f);vec3 q=p+vec3(x*1.35f*v,.10f*std::sin(PI*std::min(1.f,v*1.4f))+.02f*std::sin(u*46+3*std::sin(u*11))*smooth(0,.1f,v),-L*.95f);return q;},[&](float v){return mix(top*1.75f,2.75f,std::pow(v,.8f));},[&](float u){return 1.22f+.16f*std::sin(PI*u);},1);
      float tm=0;c.sdf=[&](vec3 p){float d=lap::sit(p,.012f);if(p.y>1.0f)d=std::min(d,stoleSD(p)+.010f);return d;};
      c.wind=[&](vec3 p,int){float n1=noise(vec3(p.x*1.7f,p.y*1.5f,p.z*1.9f+tm*2.6f)),n2=noise(vec3(p.x*2.3f+7,p.y*2.1f,p.z*2.4f+tm*3.1f)),n3=noise(vec3(p.x*4.6f,p.y*4.f+3,p.z*4.4f+tm*4.4f));return vec3(9.f*n2+4.f*n3,4.6f-17.f*p.x+15.f*n1+5.5f*n3,-11.f+5.f*n2);};
      c.damp=.985f;c.thick=.004f;for(int f=0;f<96;f++){tm+=1/60.f;c.run(1,10);}c=c.up();c.damp=.975f;for(int f=0;f<(gDetail<.8f?10:26);f++){tm+=1/60.f;c.run(1,10);}if(gDetail>=.8f){c=c.up();c.damp=.96f;c.run(8,10);}return c.mesh();});
  {Mesh in=cape;for(size_t i=0;i<cape.P.size();i++){cape.P[i]+=cape.N[i]*.0012f;in.P[i]-=cape.N[i]*.0012f;}for(auto&f:in.F)std::swap(f[1],f[2]);for(auto&n:in.N)n=-n;
    // which side is the outside? the one facing away from her back
    int U=0;while(U<(int)cape.UV.size()&&cape.UV[U].y==0)U++;int V=cape.P.size()/U;vec3 m=cape.N[(size_t)(V/3)*U+U/2];bool out=m.y>0||m.z<0;gCapeTop=out?cape:in;S.add(out?cape:in,D.mVelvet);S.add(out?in:cape,mLin);printf("cape n %.2f %.2f %.2f\n",m.x,m.y,m.z);
    std::vector<vec3> ed;for(int j=2;j<V;j+=2)ed.push_back(cape.P[(size_t)j*U]);for(int i=2;i<U;i+=2)ed.push_back(cape.P[(size_t)(V-1)*U+i]);for(int j=V-2;j>1;j-=2)ed.push_back(cape.P[(size_t)j*U+U-1]);ed=smoothOpen(ed,6);
    Mesh tr=sweep(ed,[](float,float th){return vec2(.017f*std::cos(th),.017f*std::sin(th));},900,14);S.add(tr,mHide);plant("capefurA4",tr,300000,8,.028f,.75f,[&](vec3,vec3 n,vec2){return normalize(vec3(.1f,-.3f,-.8f)+n*.1f);},nullptr);}
  // ---- throw: heavy white fur over the knees, falling across the near rim ----
  Mesh th=cached("throwA2",[&]{Cloth c;c.wrap=false;const float WX=1.36f,WZ=.74f;c.bend=.45f;c.init(110,62,[&](float u,float v){return vec3(-.60f+WX*u,1.00f+.012f*std::sin(u*17+v*5)*std::sin(v*13),-.215f+WZ*v+.10f*(u-.5f));},[&](float){return WX;},[&](float){return WZ;},0);
      c.sdf=[&](vec3 p){float d=std::min(lap::legs(p),lap::cushion(p));d=std::min(d,lap::shell(p,0));return d-.022f;};c.fric=.8f;c.thick=.006f;c.damp=.985f;c.run(75,12);c.damp=.955f;c.run(25,12);c=c.up();c.damp=.95f;c.run(gDetail<.8f?6:14,12);return c.mesh();});
  {int U=0;while(U<(int)th.UV.size()&&th.UV[U].y==0)U++;int V=th.P.size()/U;if(th.N[(size_t)(V/2)*U+U/2].y<0){for(auto&f:th.F)std::swap(f[1],f[2]);for(auto&n:th.N)n=-n;}Mesh under=th;for(size_t i=0;i<th.P.size();i++){float u=th.UV[i].x,v=th.UV[i].y;float e=std::min(std::min(u,1-u)*1.36f,std::min(v,1-v)*.74f);float t=.0095f*std::pow(sat(e/.022f),.5f);th.P[i]+=th.N[i]*t;under.P[i]-=under.N[i]*(.0035f*sat(e/.01f));}for(auto&f:under.F)std::swap(f[1],f[2]);for(auto&n:under.N)n=-n;th.normals();S.add(th,mHide);S.add(under,mLin);
    plant("throwfurA2",th,620000,11,.040f,.52f,[&](vec3 p,vec3 n,vec2 uv){vec3 e=vec3((uv.x-.5f)*1.6f,-.9f,(uv.y-.5f)*1.2f);(void)n;return normalize(e+vec3(fbm(p*9.f,2),0,fbm(p*9.f+vec3(5),2))*.9f);},nullptr);}
  // ---- cuffs ----
  if(D.cuffs.P.size()){S.add(D.cuffs,mHide);plant("cuffA2",D.cuffs,110000,17,.020f,.70f,[&](vec3 p,vec3,vec2){int k=length2(p-D.cuffC[0])<length2(p-D.cuffC[1])?0:1;return normalize(D.cuffT[k]*.7f+vec3(0,-.5f,0));},nullptr);}
  // ---- reins: fist -> over the dash -> the pair and the leader ----
  if(length(gFoxRing[0][0])>0){Mesh rein;auto strap=[&](std::vector<vec3> k,int n){std::vector<vec3> q;for(int i=0;i<=n;i++)q.push_back(catmull(k,i/float(n)));rein.append(sweep(q,[](float,float t){return vec2(.0017f*std::cos(t),.0058f*std::sin(t));},n*4,10));};
    for(int k=0;k<2;k++){float s=k?-1:1;vec3 g=P.palm[k],d=P.grip[k];vec3 rail=hull(PI/2-s*.20f,topY(PI/2)-.0f)+vec3(0,.020f,0);vec3 f1=gFoxRing[k][k?1:0],f2=gFoxRing[2][k?1:0];auto sag=[&](vec3 a,vec3 b,float t,float z){return mix(a,b,t)-vec3(0,z*4*t*(1-t),0);};
      vec3 up=-d*(float)s;up=up.z>0||true?up:up;vec3 e=normalize(rail-g);
      strap({g-e*.030f+vec3(0,-.004f,0),g,g+e*.05f+vec3(0,.004f,0),sag(g,rail,.35f,.035f),sag(g,rail,.7f,.035f),rail,sag(rail,f1,.10f,.05f),sag(rail,f1,.35f,.06f),sag(rail,f1,.65f,.06f),sag(rail,f1,.88f,.06f),f1},90);
      strap({g-e*.026f+vec3(0,-.012f,0),g+vec3(0,-.008f,0),g+e*.05f+vec3(0,-.006f,0),sag(g,rail,.35f,.045f),sag(g,rail,.7f,.045f),rail+vec3(-s*.012f,.003f,0),sag(rail,f2,.10f,.06f),sag(rail,f2,.35f,.09f),sag(rail,f2,.65f,.09f),sag(rail,f2,.88f,.06f),f2},120);
      // the bight hangs from the little-finger side on to the fur
      strap({g,g-e*.030f+vec3(0,-.012f,0),g-e*.055f+vec3(s*.008f,-.060f,0),g-e*.045f+vec3(s*.020f,-.115f,.012f),g+vec3(s*.034f,-.125f,.030f),g+e*.020f+vec3(s*.022f,-.075f,.012f),g+e*.006f+vec3(s*.004f,-.014f,0)},40);}
    Material l;l.name="rein";l.eval=[](const Hit&h,Surf&s){s.base=oklch(.42f,.135f,14)*(1+.10f*fbm(h.po*40.f,3));s.rough=.42f;s.coat=.4f;s.coatRough=.22f;};S.add(rein,S.mat(l));}
  printf("wraps done\n");
}
