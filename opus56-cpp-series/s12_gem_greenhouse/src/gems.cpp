// gems.cpp — cut gemstones, their media, and a rigid-body settling simulation (sphere-compound XPBD) for the drifts
#include "world.h"
#include <embree4/rtcore.h>
#include <chrono>
// ------------------------------------------------------------------ cuts (girdle diameter = 1, table towards +y)
namespace {
struct FlatMesh { Mesh m;
  void poly(std::vector<vec3> p,vec3 inside){vec3 n(0);for(size_t i=1;i+1<p.size();i++)n+=cross(p[i]-p[0],p[i+1]-p[0]);n=normalize(n);vec3 c(0);for(auto&q:p)c+=q/float(p.size());if(dot(n,c-inside)<0){std::reverse(p.begin(),p.end());n=-n;}
    uint32_t o=m.P.size();for(auto&q:p){m.P.push_back(q);m.N.push_back(n);}for(size_t i=1;i+1<p.size();i++)m.F.push_back({o,o+(uint32_t)i,o+(uint32_t)i+1});}
};
// brilliant family: n-fold crown/pavilion over any star-shaped outline
Mesh brilliant(int n,const std::function<float(float)>&outline,float crownDeg=34.5f,float pavDeg=40.75f,float table=.56f,float gird=.035f){
  FlatMesh f;float tc=std::tan(crownDeg*PI/180),tp=std::tan(pavDeg*PI/180),hc=(1-table)*tc,hp=tp;float half=PI/n,ch=std::cos(half);
  auto P=[&](float r,float y,float k){float a=2*PI*k/n;float o=outline(a)*.5f;return vec3(r*std::cos(a)*o,y*.5f,r*std::sin(a)*o);};
  float rs=mix(table,1.f,.50f),ys=hc-(rs*ch-table)*tc,rp=.24f,yp=-(1-rp*ch)*tp;vec3 in(0,-.05f,0);std::vector<vec3> tb;for(int i=0;i<n;i++)tb.push_back(P(table,hc,i));f.poly(tb,in);
  for(int i=0;i<n;i++){vec3 T0=P(table,hc,i),T1=P(table,hc,i+1),S0=P(rs,ys,i-.5f),S1=P(rs,ys,i+.5f),G=P(1,gird,i),Gh=P(1,gird,i+.5f),G1=P(1,gird,i+1);
    f.poly({T0,S1,G,S0},in);f.poly({T0,T1,S1},in);f.poly({S1,G,Gh},in);f.poly({S1,Gh,G1},in);
    vec3 g=P(1,-gird,i),gh=P(1,-gird,i+.5f),g1=P(1,-gird,i+1);f.poly({G,Gh,gh,g},in);f.poly({Gh,G1,g1,gh},in);
    vec3 c(0,-(hp+gird)*.5f,0),L0=P(rp,yp-gird,i-.5f),L1=P(rp,yp-gird,i+.5f);f.poly({c,L0,g,L1},in);f.poly({L1,g,gh},in);f.poly({L1,gh,g1},in);}
  return f.m;}
// ring-staggered triangular facets on a surface of revolution (beads, briolettes, pears)
Mesh facetedLathe(const std::vector<vec2>&ry,int n,bool capTop,bool capBot){FlatMesh f;vec3 in(0,0,0);auto P=[&](int k,float i){float a=2*PI*(i+(k&1)*.5f)/n;return vec3(ry[k].x*std::cos(a),ry[k].y,ry[k].x*std::sin(a));};int K=ry.size();for(auto&q:ry)in.y+=q.y/K;
  for(int k=0;k+1<K;k++)for(int i=0;i<n;i++){vec3 a=P(k,i),b=P(k,i+1);float o=(k&1)?1.f:0.f;vec3 c=P(k+1,i+o),d=P(k+1,i+o-1);if(ry[k].x>1e-4f)f.poly({a,b,c},in);if(ry[k+1].x>1e-4f)f.poly({a,c,d},in);}
  for(int e=0;e<2;e++)if(e?capBot:capTop){int k=e?K-1:0;std::vector<vec3> p;for(int i=0;i<n;i++)p.push_back(P(k,i));f.poly(p,in);}return f.m;}
Mesh stepCut(float ax,float az,float corner){FlatMesh f;vec3 in(0,-.05f,0);auto ring=[&](float inset,float y){float a=ax-inset,b=az-inset,c=std::max(.02f,corner-inset*.45f);c=std::min(c,std::min(a,b)*.95f);return std::vector<vec3>{{a,y,-b+c},{a,y,b-c},{a-c,y,b},{-a+c,y,b},{-a,y,b-c},{-a,y,-b+c},{-a+c,y,-b},{a-c,y,-b}};};
  std::vector<std::vector<vec3>> R={ring(.15f,.165f),ring(.095f,.135f),ring(.045f,.085f),ring(0,.018f),ring(0,-.018f),ring(.06f,-.115f),ring(.14f,-.215f),ring(.235f,-.30f),ring(std::min(ax,az)*.965f,-.375f)};
  f.poly(R[0],in);for(size_t k=0;k+1<R.size();k++)for(int i=0;i<8;i++){int j=(i+1)%8;f.poly({R[k][i],R[k][j],R[k+1][j],R[k+1][i]},in);}f.poly(R.back(),in);return f.m;}
Mesh rough(){FlatMesh f;vec3 in(0,0,0);auto P=[&](float r,float y,int i){float a=2*PI*i/6;float k=1+.10f*std::sin(i*2.3f);return vec3(r*k*std::cos(a),y,r*k*std::sin(a));};for(int i=0;i<6;i++){vec3 t(.03f,.78f,-.02f),b(0,-.55f,.02f);f.poly({t,P(.27f,.40f,i),P(.27f,.40f,i+1)},in);f.poly({P(.27f,.40f,i),P(.27f,.40f,i+1),P(.30f,-.28f,i+1),P(.30f,-.28f,i)},in);f.poly({b,P(.30f,-.28f,i),P(.30f,-.28f,i+1)},in);}return f.m;}
struct Proxy { std::vector<vec4> s; float bound=0; };
Proxy proxyOf(int cut){Proxy p;auto add=[&](float x,float y,float z,float r){p.s.push_back({x,y,z,r});p.bound=std::max(p.bound,length(vec3(x,y,z))+r);};
  switch(cut){
    case BRIOLETTE:case PEAR:add(0,-.22f,0,.40f);add(0,.06f,0,.32f);add(0,.34f,0,.18f);add(0,.58f,0,.07f);break;
    case BEAD:add(0,0,0,.485f);break;
    case EMERALD:for(int sx=-1;sx<=1;sx+=2)for(int sz=-1;sz<=1;sz+=2)add(sx*.20f,-.02f,sz*.34f,.13f);add(0,-.05f,0,.21f);add(0,-.08f,.22f,.19f);add(0,-.08f,-.22f,.19f);break;
    case CRYSTAL:add(0,.42f,0,.19f);add(0,.1f,0,.27f);add(0,-.22f,0,.27f);break;
    case MARQUISE:add(0,-.05f,0,.22f);for(int s=-1;s<=1;s+=2){add(s*.22f,-.01f,0,.17f);add(s*.40f,0,0,.08f);}break;
    default:{add(0,-.13f,0,.25f);for(int i=0;i<6;i++){float a=2*PI*i/6;float k=cut==OVAL?1.15f:1.f,q=cut==OVAL?.82f:1.f;add(.33f*k*std::cos(a),.02f,.33f*q*std::sin(a),.14f);}break;}}
  return p;}
}
Mesh cutMesh(int c){auto one=[](float){return 1.f;};switch(c){
  case BRILLIANT:return brilliant(8,one);
  case OVAL:return brilliant(8,[](float a){return 1/std::sqrt(sqr(std::cos(a)/1.18f)+sqr(std::sin(a)/.86f));});
  case CUSHION:return brilliant(8,[](float a){float x=std::fabs(std::cos(a)),y=std::fabs(std::sin(a));return .96f/std::pow(std::pow(x,3.4f)+std::pow(y,3.4f),1/3.4f);},33,41,.58f);
  case MARQUISE:return brilliant(10,[](float a){float x=std::fabs(std::cos(a)),y=std::fabs(std::sin(a));return .98f/std::pow(std::pow(x,1.35f)+std::pow(y/.50f,1.35f),1/1.35f);},33,40,.55f);
  case HEART:return brilliant(14,[](float a){float t=a-PI/2;float s=std::sin(t+PI/2),c2=std::cos(t+PI/2);(void)c2;float r=(2-2*s+s*std::sqrt(std::fabs(std::cos(a)))/(s+1.4f));return .43f*r;},32,38,.55f);
  case EMERALD:return stepCut(.36f,.50f,.125f);
  case BRIOLETTE:{std::vector<vec2> p;const float ys[]={.72f,.60f,.44f,.26f,.08f,-.10f,-.28f,-.44f,-.56f,-.62f},rs[]={.0f,.085f,.18f,.285f,.385f,.46f,.47f,.385f,.21f,.0f};for(int i=0;i<10;i++)p.push_back({std::max(rs[i],1e-5f),ys[i]});return facetedLathe(p,10,false,false);}
  case PEAR:{std::vector<vec2> p;const float ys[]={.62f,.55f,.42f,.26f,.08f,-.12f,-.32f,-.48f,-.57f},rs[]={.09f,.16f,.235f,.32f,.42f,.49f,.46f,.32f,.14f};for(int i=0;i<9;i++)p.push_back({rs[i],ys[i]});return facetedLathe(p,11,true,true);}
  case BEAD:{std::vector<vec2> p;for(int i=0;i<8;i++){float a=PI*mix(.105f,.895f,i/7.f);p.push_back({.5f*std::sin(a),.485f*std::cos(a)});}return facetedLathe(p,11,true,true);}
  default:return rough();}}
// ------------------------------------------------------------------ media: RI from gem tables, dispersion about 1.6x physical, colour by Beer-Lambert absorption
struct GemDef{const char*n;float ior,disp;float L,C,h;float d;/*path (m) after which white light has turned into this colour*/};
static const GemDef GD[NGEM]={ {"ruby",1.766f,.018f,.62f,.235f,14,.022f},{"sapphire",1.766f,.018f,.58f,.17f,262,.021f},{"emerald",1.580f,.014f,.72f,.17f,160,.022f},{"citrine",1.620f,.014f,.86f,.155f,88,.026f},{"amethyst",1.550f,.013f,.66f,.17f,306,.026f},{"aquamarine",1.580f,.014f,.86f,.095f,212,.028f},{"morganite",1.585f,.014f,.84f,.10f,8,.028f},{"diamond",2.417f,.044f,.965f,.018f,235,.030f},{"peridot",1.670f,.020f,.85f,.165f,122,.026f},{"spessartine",1.800f,.027f,.74f,.17f,54,.023f},{"spinel",1.718f,.020f,.72f,.195f,356,.024f},{"tanzanite",1.695f,.030f,.64f,.165f,284,.024f},{"unripe",1.560f,.010f,.88f,.075f,128,.030f} };
static vec3 absorb(vec3 T,float d){return {-std::log(sat(T.x)*.998f+1e-4f)/d,-std::log(sat(T.y)*.998f+1e-4f)/d,-std::log(sat(T.z)*.998f+1e-4f)/d};}
static int gMat[NGEM*2]; /* second half: paler glass for fruit-sized stones */static std::map<int,int> gObj;
void buildGemMaterials(World&w){gObj.clear();for(int ci=0;ci<NGEM*2;ci++){int c=ci%NGEM;auto&g=GD[c];Medium m;m.ior=g.ior;m.disp=g.disp*.5f*1.6f;m.sigA=absorb(oklch(g.L,g.C,g.h),g.d*(ci<NGEM?1.75f:3.6f));if(c==UNRIPE){m.sigS=22;m.g=.35f;}int med=w.s.medium(m);
    Material a;a.name=g.n;a.kind=MK::DIELECTRIC;a.medium=med;a.caustic=true;if(c==UNRIPE){a.eval=[](const Hit&h,Surf&s){s.rough=.16f;s.frost=.10f;s.base=oklch(.86f,.09f,128);s.spec=.5f;s.trans=s.base*.5f;(void)h;};a.caustic=false;}else a.eval=[](const Hit&,Surf&s){s.rough=0;};gMat[ci]=w.s.mat(a);}
  w.mGem=gMat[SPINEL];}
static Mesh seedMesh(int cut){float y0=cut==PEAR?-.13f:(cut==BRIOLETTE?-.10f:0.f);return gridMesh(28,18,[=](float u,float v){float a=2*PI*u,t=PI*mix(.002f,.998f,v);float R=.082f*std::sin(t)*(1-.18f*std::cos(t));return vec3(R*std::cos(a),y0+.125f*std::cos(t),R*std::sin(a));},true);}
int gemObject(World&w,int cut,int col,bool fruit,bool seed){int c0=col;if(fruit&&col!=UNRIPE)col+=NGEM;if(col<NGEM)seed=false;int k=cut*100+col+(seed?10000:0);auto it=gObj.find(k);if(it!=gObj.end())return it->second;
  if(!seed)return gObj[k]=w.s.object({Scene::G(cutMesh(cut),gMat[col])});
  static std::map<int,int> sm;static World*W0=nullptr;if(W0!=&w){W0=&w;sm.clear();}if(!sm.count(c0)){Material m;m.name="kernel";float hue=GD[c0].h,ch=GD[c0].C;static const float G=getenv("SEED")?atof(getenv("SEED")):1.05f;m.eval=[=](const Hit&h,Surf&s){s.base=oklch(.90f,.06f,hue);s.rough=.45f;s.spec=.6f;float f=sat(dot(h.ns,h.wo));s.emit=lightcol(std::min(.17f,ch*.80f),hue,G*(.45f+.55f*f));};sm[c0]=w.s.mat(m);}
  return gObj[k]=w.s.object({Scene::G(cutMesh(cut),gMat[col]),Scene::G(seedMesh(cut),sm[c0])});}
static vec3 qrot(vec4 q,vec3 v){vec3 u=q.xyz();return v+cross(u,cross(u,v)+v*q.w)*2.f;}
Xf gemXf(const GemBody&b){return xfBasis(qrot(b.q,{1,0,0})*b.s,qrot(b.q,{0,1,0})*b.s,qrot(b.q,{0,0,1})*b.s,b.x);}
int pickGemCol(Rng&r){static const float W[NGEM]={1.05f,.95f,.9f,1.1f,1.15f,1.6f,1.6f,2.7f,.7f,.75f,.9f,.7f,0};float s=0;for(float x:W)s+=x;float u=r.f()*s;for(int i=0;i<NGEM;i++){if(u<W[i])return i;u-=W[i];}return DIAMOND;}
int pickGemCut(Rng&r){static const float W[NCUT]={2.2f,1.1f,1.0f,1.0f,.8f,.6f,2.0f,.4f,.5f,0};float s=0;for(float x:W)s+=x;float u=r.f()*s;for(int i=0;i<NCUT;i++){if(u<W[i])return i;u-=W[i];}return BRILLIANT;}
// ------------------------------------------------------------------ settling: Jacobi XPBD, bodies = sphere compounds, statics = triangle meshes (closest-point queries)
struct PQ{const Mesh*const*ms;vec3 best;bool hit=false;};
static vec3 closestTri(vec3 p,vec3 a,vec3 b,vec3 c){vec3 ab=b-a,ac=c-a,ap=p-a;float d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return a;vec3 bp=p-b;float d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return b;float vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return a+ab*(d1/(d1-d3));vec3 cp=p-c;float d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return c;float vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return a+ac*(d2/(d2-d6));float va=d3*d6-d5*d4;if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0)return b+(c-b)*((d4-d3)/((d4-d3)+(d5-d6)));float dn=1/(va+vb+vc);return a+ab*(vb*dn)+ac*(vc*dn);}
static bool pqFn(RTCPointQueryFunctionArguments*a){PQ*q=(PQ*)a->userPtr;auto&m=*q->ms[a->geomID];auto&f=m.F[a->primID];vec3 p(a->query->x,a->query->y,a->query->z);vec3 c=closestTri(p,m.P[f[0]],m.P[f[1]],m.P[f[2]]);float d=length(c-p);if(d<a->query->radius){a->query->radius=d;q->best=c;q->hit=true;return true;}return false;}
void settle(std::vector<GemBody>&B,const std::vector<const Mesh*>&st,float seconds,float killY){
  auto t0=std::chrono::steady_clock::now();RTCDevice dv=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dv);for(size_t g=0;g<st.size();g++){auto*m=st[g];RTCGeometry e=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(vec3*)rtcSetNewGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m->P.size());std::copy(m->P.begin(),m->P.end(),v);auto*f=(std::array<uint32_t,3>*)rtcSetNewGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m->F.size());std::copy(m->F.begin(),m->F.end(),f);rtcSetGeometryPointQueryFunction(e,pqFn);rtcCommitGeometry(e);rtcAttachGeometryByID(sc,e,g);rtcReleaseGeometry(e);}rtcCommitScene(sc);
  std::vector<Proxy> px;for(int c=0;c<NCUT;c++)px.push_back(proxyOf(c));size_t N=B.size();struct St{vec3 xp,v,w;vec4 qp;vec3 dx,dr;int n;float im,ii;};std::vector<St> S(N);
  for(size_t i=0;i<N;i++){auto&s=S[i];float m=B[i].s*B[i].s*B[i].s*3500*.35f;s.im=1/m;s.ii=1/(m*sqr(B[i].s*.30f));}
  float maxS=0;for(auto&b:B)maxS=std::max(maxS,b.s*px[b.cut].bound*2);float cell=maxS*1.02f+1e-6f;size_t H=std::max<size_t>(1024,N*2);std::vector<uint32_t> cs(H+1),ord(N);std::vector<uint32_t> hc(N);auto hs=[&](int x,int y,int z){return hash32((uint32_t)x*73856093u^(uint32_t)y*19349663u^(uint32_t)z*83492791u)%H;};
  std::vector<std::vector<uint32_t>> nb(N);const int SUB=8;const float h=1/60.f/SUB;int frames=seconds*60;auto rotAdd=[](vec4 q,vec3 w){vec3 u=q.xyz();vec3 v=(w*q.w+cross(w,u))*.5f;vec4 r(q.x+v.x,q.y+v.y,q.z+v.z,q.w-.5f*dot(w,u));float l=1/std::sqrt(r.x*r.x+r.y*r.y+r.z*r.z+r.w*r.w);return vec4(r.x*l,r.y*l,r.z*l,r.w*l);};
  for(int fr=0;fr<frames;fr++){
    std::fill(cs.begin(),cs.end(),0);for(size_t i=0;i<N;i++){auto&x=B[i].x;hc[i]=hs((int)std::floor(x.x/cell),(int)std::floor(x.y/cell),(int)std::floor(x.z/cell));cs[hc[i]+1]++;}for(size_t i=0;i<H;i++)cs[i+1]+=cs[i];{auto c=cs;for(size_t i=0;i<N;i++)ord[c[hc[i]]++]=i;}
    pfor(N,[&](size_t i){auto&v=nb[i];v.clear();vec3 x=B[i].x;float ri=B[i].s*px[B[i].cut].bound;int cx=std::floor(x.x/cell),cy=std::floor(x.y/cell),cz=std::floor(x.z/cell);uint32_t seen[27];int ns=0;for(int c=-1;c<=1;c++)for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){uint32_t k=hs(cx+a,cy+b,cz+c);bool d=false;for(int q=0;q<ns;q++)d|=seen[q]==k;if(d)continue;seen[ns++]=k;for(uint32_t q=cs[k];q<cs[k+1];q++){uint32_t j=ord[q];if(j==i)continue;float R=ri+B[j].s*px[B[j].cut].bound+.004f;if(length2(B[j].x-x)<R*R)v.push_back(j);}}},64);
    float damp=fr>frames*.75f?.93f:.9985f;
    for(int ss=0;ss<SUB;ss++){
      pfor(N,[&](size_t i){auto&s=S[i];auto&b=B[i];s.v.y-=9.8f*h;s.v*=damp;s.w*=damp*.997f;float vm=length(s.v);if(vm>4)s.v*=4/vm;s.xp=b.x;s.qp=b.q;b.x+=s.v*h;b.q=rotAdd(b.q,s.w*h);},1024);
      for(int it=0;it<2;it++){
        pfor(N,[&](size_t i){auto&s=S[i];auto&b=B[i];s.dx=s.dr=vec3(0);s.n=0;auto&P=px[b.cut];vec3 wp[8],op[8];float wr[8];int n=P.s.size();for(int k=0;k<n;k++){wp[k]=qrot(b.q,P.s[k].xyz())*b.s;op[k]=qrot(s.qp,P.s[k].xyz())*b.s+s.xp;wr[k]=P.s[k].w*b.s;}
          auto push=[&](vec3 r,vec3 nn,float c,float wo,vec3 rel,float mu){float w=s.im+s.ii*length2(cross(r,nn));float lam=c/(w+wo);vec3 imp=nn*lam;vec3 vt=rel-nn*dot(rel,nn);float lt=length(vt);if(lt>1e-9f){float wt=s.im+s.ii*length2(cross(r,vt/lt));float lf=std::min(mu*lam,lt/(wt+wo));imp-=vt/lt*lf;}s.dx+=imp*s.im;s.dr+=cross(r,imp)*s.ii;s.n++;};
          for(int k=0;k<n;k++){vec3 p=b.x+wp[k];RTCPointQuery q;q.x=p.x;q.y=p.y;q.z=p.z;q.radius=wr[k];q.time=0;RTCPointQueryContext cx;rtcInitPointQueryContext(&cx);PQ u;u.ms=st.data();rtcPointQuery(sc,&q,&cx,pqFn,&u);if(u.hit){vec3 d=p-u.best;float l=length(d);if(l<1e-7f)continue;vec3 nn=d/l;push(wp[k]-nn*wr[k],nn,wr[k]-l,0,p-op[k],.55f);}}
          for(uint32_t j:nb[i]){auto&c=B[j];float R=b.s*P.bound+c.s*px[c.cut].bound;if(length2(c.x-b.x)>R*R)continue;auto&Q=px[c.cut];for(auto&sq:Q.s){vec3 qr=qrot(c.q,sq.xyz())*c.s,qp=c.x+qr;float rr=sq.w*c.s;for(int k=0;k<n;k++){vec3 d=b.x+wp[k]-qp;float l2=length2(d),rs=rr+wr[k];if(l2>=rs*rs||l2<1e-14f)continue;float l=std::sqrt(l2);vec3 nn=d/l;auto&sj=S[j];vec3 rj=qr+nn*rr;float wo=sj.im+sj.ii*length2(cross(rj,nn));vec3 mv=(b.x+wp[k]-op[k])-(qp-(qrot(sj.qp,sq.xyz())*c.s+sj.xp));push(wp[k]-nn*wr[k],nn,rs-l,wo,mv,.42f);}}}},64);
        pfor(N,[&](size_t i){auto&s=S[i];if(!s.n)return;float k=1.f/std::max(1.f,s.n*.55f);B[i].x+=s.dx*k;vec3 r=s.dr*k;float l=length(r);if(l>.35f)r*=.35f/l;B[i].q=rotAdd(B[i].q,r);},1024);}
      pfor(N,[&](size_t i){auto&s=S[i];auto&b=B[i];s.v=(b.x-s.xp)/h;vec4 c(-s.qp.x,-s.qp.y,-s.qp.z,s.qp.w);vec3 a=b.q.xyz(),d=c.xyz();vec3 v=d*b.q.w+a*c.w+cross(a,d);float w=b.q.w*c.w-dot(a,d);s.w=v*(2/h*(w<0?-1.f:1.f));if(s.n&&length2(s.v)<.0004f){s.v*=.8f;s.w*=.8f;}},1024);}
    if(fr%60==59||fr==frames-1){double e=0;for(auto&s:S)e+=length(s.v);printf("  settle t=%.1fs meanv %.4f  (%.0fs)\n",(fr+1)/60.f,e/N,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());fflush(stdout);}}
  std::vector<GemBody> o;for(auto&b:B)if(b.x.y>killY&&std::isfinite(b.x.x+b.x.y+b.x.z))o.push_back(b);B.swap(o);rtcReleaseScene(sc);rtcReleaseDevice(dv);}
