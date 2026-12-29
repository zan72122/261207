// 場面の形（陰関数）。見た目の網も、水の衝突の距離場も、同じ関数から作る。
// 単位 m。x 右、y 上、z 手前。池の水面がおよそ y=0
#pragma once
#include "vec.h"
#include <string>
namespace sc{
inline float smin(float a,float b,float k){float h=std::max(k-std::fabs(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;}
inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
inline float box(V3 p,V3 c,V3 b,float r=0){V3 q=vabs(p-c)-b+V3(r);return len(vmax(q,V3(0)))+std::min(std::max(q.x,std::max(q.y,q.z)),0.f)-r;}
struct P2{float x,z;};
// 割れ面：最寄りの種点ごとに、向きと出入りの違う平面を割り当てる（岩の角ばり）。戻り値はおよそ -1..1
inline float facet(V3 p,V3 s,int sd,float tilt=1.3f){V3 q{p.x/s.x,p.y/s.y,p.z/s.z};int X=(int)std::floor(q.x),Y=(int)std::floor(q.y),Z=(int)std::floor(q.z);float b=1e9;V3 bd;uint32_t bh=0;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint32_t h=hash3i(X+i,Y+j,(Z+k)*7+sd*131);V3 f(X+i+(h&1023)/1023.f,Y+j+((h>>10)&1023)/1023.f,Z+k+((h>>20)&1023)/1023.f);V3 d=q-f;float l=dot(d,d);if(l<b){b=l;bd=d;bh=h;}}uint32_t g=hash3i(bh&0xffff,bh>>16,sd);V3 n((g&255)/127.5f-1,((g>>8)&255)/127.5f-1,((g>>16)&255)/127.5f-1);return ((g>>24)/255.f-.5f)*1.1f+dot(n,bd)*tilt;}
inline float poly(P2 p,const P2*v,int n){float d=1e9,s=1;for(int i=0,j=n-1;i<n;j=i++){P2 e{v[j].x-v[i].x,v[j].z-v[i].z},w{p.x-v[i].x,p.z-v[i].z};float t=clampf((w.x*e.x+w.z*e.z)/(e.x*e.x+e.z*e.z),0,1);float a=w.x-e.x*t,b=w.z-e.z*t;d=std::min(d,a*a+b*b);bool c1=p.z>=v[i].z,c2=p.z<v[j].z,c3=e.x*w.z>e.z*w.x;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s;}return s*std::sqrt(d);}
// 折れ線までの距離と、線に沿った媒介変数
inline float line(P2 p,const P2*v,int n,float&t){float d=1e9;for(int i=0;i+1<n;i++){float ex=v[i+1].x-v[i].x,ez=v[i+1].z-v[i].z,wx=p.x-v[i].x,wz=p.z-v[i].z;float u=clampf((wx*ex+wz*ez)/(ex*ex+ez*ez),0,1);float a=wx-ex*u,b=wz-ez*u,q=std::sqrt(a*a+b*b);if(q<d){d=q;t=i+u;}}return d;}
inline float tab(const float*v,int n,float t){t=clampf(t,0,n-1);int i=std::min((int)t,n-2);float u=t-i;u=u*u*(3-2*u);return mix(v[i],v[i+1],u);}
// ---- 水車小屋と水車の寸法
static const V3 WC{1.78f,1.40f,-2.92f}; static const float WR=1.24f,WRi=.96f,WW=.27f; static const int NB=16; // 外径・内径・半幅・羽根数
static const float MWZ=-3.34f,MX0=.42f,MX1=4.3f; // 小屋の前壁
static const float FZ=-2.92f,FX0=-1.35f,FX1=2.00f,FW=.21f; inline float fy(float x){return 2.850f-.030f*(x-FX0);} // 樋の底の高さ（内側）
// ---- 岩
struct Rock{V3 c,r;float yaw;uint32_t s;float lim;V3 pl[14];float pd[14];};
struct Rocks{std::vector<Rock> v;std::vector<std::vector<int>> g;static constexpr float G=.5f;static constexpr int NX=60,NZ=60;
  static int cx(float x){return std::min(std::max((int)((x+15)/G),0),NX-1);}static int cz(float z){return std::min(std::max((int)((z+14)/G),0),NZ-1);}
  void add(V3 c,V3 r,float yaw,uint32_t s,float flat=.8f){Rock k;k.c=c;k.r=r;k.yaw=yaw;k.s=s;Rng q(s*7919+13);for(int i=0;i<14;i++){V3 n;do{n=V3(q.r(-1,1),q.r(-1,1),q.r(-1,1));}while(dot(n,n)>1||dot(n,n)<.05);if(i==0)n=V3(q.r(-.12f,.12f),1,q.r(-.12f,.12f));k.pl[i]=norm(n);k.pd[i]=i==0?flat:q.r(.72f,.98f);}k.lim=std::max(r.x,std::max(r.y,r.z))*1.12f;v.push_back(k);}
  void index(){g.assign(NX*NZ,{});for(int i=0;i<(int)v.size();i++){auto&k=v[i];float R=k.lim+.30f;for(int a=cx(k.c.x-R);a<=cx(k.c.x+R);a++)for(int b=cz(k.c.z-R);b<=cz(k.c.z+R);b++)g[b*NX+a].push_back(i);}}
  static float one(const Rock&k,V3 p){V3 q=p-k.c;float l=dot(q,q);if(l>(k.lim+.3f)*(k.lim+.3f))return std::sqrt(l)-k.lim;float c=std::cos(k.yaw),s=std::sin(k.yaw);q=V3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);float m=std::min(k.r.x,std::min(k.r.y,k.r.z));V3 u{q.x/k.r.x,q.y/k.r.y,q.z/k.r.z};float e=len(u)-1;float f=e;for(int i=0;i<14;i++)f=smax(f,dot(u,k.pl[i])-k.pd[i],k.s==100?.16f:.055f);
    V3 w=q*(1/m)+V3(k.s*3.1f,0,k.s*1.7f);float d=f*m;if(d<.3f*m+.1f){if(k.s==100){/* 姫の岩：衣装の衝突計算と同じ形に固定 */d+=m*(.13f*vnoise(w*1.1f)+.055f*vnoise(w*2.7f)+.025f*vnoise(w*6.1f));d+=.05f*m*std::max(0.f,1-std::fabs(std::fabs(vnoise(w*.9f+V3(5,9,2)))-.02f)*14);return d;}
      d+=m*(.10f*vnoise(w*1.1f)+.035f*vnoise(w*2.9f));if(m>.15f){d-=m*(.085f*facet(w,{.62f,.44f,.62f},k.s)+.034f*facet(w,{.25f,.19f,.25f},k.s+3));d+=.010f*vnoise(q*13.f);}}return d;}
  float eval(V3 p,int&id)const{float d=1e9;id=-1;for(int i:g[cz(p.z)*NX+cx(p.x)]){float f=one(v[i],p);if(f<d){d=f;id=i;}}return d;}
};
// ---- 地面・崖・流れの筋
static const P2 CL[]={{-11,-11},{-11,2.6f},{-7.6f,2.1f},{-6.1f,.9f},{-5.2f,-.9f},{-4.5f,-2.35f},{-3.75f,-3.0f},{-2.6f,-3.12f},{-1.9f,-2.98f},{-1.45f,-2.55f},{-.98f,-2.60f},{-.80f,-3.25f},{-.72f,-4.4f},{.4f,-6.4f},{6,-7.2f},{12,-7.5f},{12,-11}};
static const P2 ST[]={{-1.35f,-1.4f},{-1.75f,-.1f},{-2.05f,.75f},{-2.75f,1.75f},{-3.9f,2.55f},{-5.4f,3.0f},{-8,3.3f},{-14,3.6f}};
static const float SB[]={-.42f,-.30f,-.17f,-.62f,-.80f,-1.02f,-1.10f,-1.30f},SWd[]={1.2f,.85f,.72f,.82f,.80f,.85f,.9f,.9f};
struct Ground{
  Rocks rk;
  static float basin(V3 p){ // 崖の上の水たまりと、樋への切り欠き（負が水の通る所）
    float w=.68f+.10f*vnoise(V3(p.z*1.3f,3,1)),cx=-2.72f+.10f*std::sin(p.z*2.1f);float a=std::max(std::fabs(p.x-cx)-w,p.z+2.55f);float bot=2.90f+.03f*vnoise(p*3.f)+.085f*ss(-3.6f,-3.1f,p.z);
    a=smax(a,bot-p.y,.10f);
    P2 v[]={{-2.6f,-3.75f},{-1.75f,-3.55f},{-1.40f,-3.0f},{-1.1f,-2.92f},{-.2f,-2.92f}};float t;float n=line({p.x,p.z},v,5,t)-FW;n=std::max(n,2.846f-.006f*ss(-1.40f,-1.05f,p.x)-p.y);return std::min(a,n);}
  static float cliff(V3 p){float c=poly({p.x,p.z},CL,17)-.02f;if(c>1.6f)return c-.7f;
    // 層になった岩：厚みの違う層ごとに出入りし、縦の割れ目で塊に分かれる。目地は作らず、面のずれだけで段を出す
    float s=p.x*.86f-p.z*.5f;float wy=p.y+.13f*vnoise(V3(p.x*.55f,p.y*.3f,p.z*.55f))+.075f*p.x;float dsp=0;
    {float k=wy/.50f+.95f*vnoise(V3(wy*1.35f,3.3f,.12f*s));int i=(int)std::floor(k);float fy_=k-i;auto h01=[](int a,int b,int c){return (hash3i(a,b,c)&1023)/1023.f;};
     float bed=h01(i,7,1),wv=.60f+1.6f*h01(i,5,2);float u=s/wv+h01(i,1,3)*5+.16f*vnoise(p*.8f+V3(0,i*3.f,0));int j=(int)std::floor(u);float fu=u-j;float h0=h01(i,j,11),h1=h01(i,j,61),h2=h01(i,j,97);
     dsp+=.40f*(bed-.5f)+.24f*(h0-.5f)+(fu-.5f)*(h1-.5f)*.46f-fy_*.09f*(.3f+h2);
     dsp-=.12f*ss(.72f,1.f,fy_)*h2*h2+.16f*ss(.14f,.0f,fy_)*bed*h0;
     // 大きな塊のなかの、ひとまわり小さい割れ
     float u2=fu*(1.6f+1.8f*h1),v2=fy_*(1+2.2f*h0);int a2=(int)std::floor(u2),b2=(int)std::floor(v2);float g0=h01(i*31+a2,j*17+b2,5),g1=h01(i*31+a2,j*17+b2,6);dsp+=.085f*(g0-.5f)+.10f*(u2-a2-.5f)*(g1-.5f);}
    dsp+=.045f*facet(p+V3(0,.05f*p.x,0),{.34f,.15f,.34f},3,1.6f)+.014f*facet(p,{.12f,.075f,.12f},5);
    dsp+=.34f*vnoise(V3(p.x*.42f+3,p.y*.16f,p.z*.42f))+.05f*vnoise(p*1.7f);
    // 滝の落ち口の下：途中の棚で水が一度はねる
    float fx=std::exp(-(p.x+2.72f)*(p.x+2.72f)/(.62f*.62f));dsp=mix(dsp,dsp*.35f-.05f,fx*ss(2.4f,2.8f,p.y));dsp+=fx*(.40f*ss(1.72f,1.50f,p.y)+.30f*ss(.75f,.55f,p.y))*(1+.5f*vnoise(V3(p.x*3.1f,1,7)));
    float aw=ss(1.0f,2.1f,std::fabs(p.x+2.25f));float top=3.08f+aw*(.42f*vnoise(V3(p.x*.55f,2,p.z*.55f))+.22f*facet({p.x,0,p.z},{.75f,1,.75f},21))-.55f*ss(-4.6f,-6.8f,p.x)-.6f*ss(-1.f,1.6f,p.z)+.55f*ss(-4.2f,-6.5f,p.z)*1.2f+.09f*vnoise(p*1.1f)+.03f*vnoise(p*3.7f)+.3f*ss(.5f,3,p.x);
    return smax(c-dsp,p.y-top,.12f);}
  static float height(float x,float z,float&wet){ // 川床と岸
    float t;float d=line({x,z},ST,8,t);float bed=tab(SB,8,t),w=tab(SWd,8,t);
    float n1=vnoise(V3(x*.45f,0,z*.45f)),n2=vnoise(V3(x*1.7f,4,z*1.7f)),n3=vnoise(V3(x*5.1f,8,z*5.1f));
    float bank=.24f+.10f*n1+.05f*n2; bank+=.28f*ss(2.2f,4.6f,z)*ss(-4.5f,-1.5f,x)*1.f-.32f*ss(-1.6f,-4.2f,x)*ss(1.0f,2.4f,z)+.22f*ss(1.2f,3.5f,x)*ss(-2.2f,.2f,z);
    float ch=mix(bed+.09f*(d/w)*(d/w),bank,ss(w*.82f,w*1.75f,d+.10f*n2)); // 流路
    // 池（滝つぼから水車の下まで）
    float ex=(x+1.75f)/2.55f,ez=(z+1.75f)/1.25f;float e1=std::sqrt(ex*ex+ez*ez)-1;float ex2=(x-1.4f)/2.05f,ez2=(z+2.25f)/.92f;float e2=std::sqrt(ex2*ex2+ez2*ez2)-1;float e=smin(e1,e2,.35f)+.07f*n2;
    float px=x+2.7f,pz=z+2.2f;float pool=-.40f-.42f*std::exp(-(px*px+pz*pz)/.85f)+.05f*n2+.02f*n3;
    float pk=1-ss(-.14f,.16f,e);float h=mix(ch,std::min(ch,pool),pk);wet=d-w;{float r=std::hypot(x+.4f,z+.6f);h+=(1.6f+1.3f*n1)*ss(8.2f,15.f,r)+(5.f+3.5f*vnoise(V3(x*.06f,9,z*.06f)))*ss(14.f,42.f,r);}return h+.025f*n2+.012f*n3+.05f*n1;}
  void build(){rk.v.clear();
    // 大きな岩（手で置いた）
    struct R{float x,y,z,a,b,c,w;};static const R L[]={
      {-.50f,.06f,.86f,.80f,.46f,.62f,.30f},       // 0 姫の平らな岩
      {-4.35f,.05f,-1.15f,.62f,.55f,.50f,.4f},{-3.95f,-.12f,-.25f,.48f,.38f,.42f,1.1f},{-4.9f,.20f,.35f,.75f,.62f,.62f,.2f},{-3.55f,-.22f,-2.45f,.42f,.40f,.36f,.9f},{-1.65f,-.18f,-2.45f,.36f,.42f,.34f,2.1f},
      {-.55f,-.10f,-2.35f,.46f,.44f,.40f,.2f},{-.05f,-.16f,-1.95f,.27f,.26f,.24f,1.2f},{-3.05f,.06f,.55f,.46f,.40f,.40f,1.9f},{-2.95f,-.32f,1.0f,.27f,.24f,.24f,.7f},{-1.02f,-.22f,1.42f,.36f,.30f,.30f,.1f},
      {-1.55f,-.48f,1.80f,.27f,.26f,.24f,1.4f},{-2.25f,-.62f,1.62f,.20f,.20f,.18f,.4f},{-2.70f,-.72f,2.25f,.24f,.22f,.22f,.4f},{-3.55f,-.45f,1.55f,.52f,.44f,.44f,2.4f},{-3.55f,-.72f,3.25f,.42f,.36f,.36f,.6f},{-4.5f,-.86f,2.35f,.26f,.24f,.22f,1.3f},{-4.75f,-.55f,1.75f,.55f,.50f,.45f,.9f},{-2.55f,-.42f,3.05f,.48f,.40f,.40f,.3f},
      {-1.25f,-.05f,2.75f,.46f,.36f,.42f,1.0f},{-.35f,.05f,2.05f,.34f,.24f,.30f,2.2f},{1.35f,.02f,-.75f,.44f,.36f,.36f,.3f},{2.15f,.03f,-.95f,.36f,.30f,.30f,1.5f},{2.95f,.05f,-1.35f,.46f,.38f,.38f,.8f},{3.45f,.10f,-2.2f,.42f,.44f,.42f,.2f},{.42f,.02f,-.42f,.38f,.30f,.32f,2.7f},
      {1.02f,.38f,.22f,.40f,.66f,.36f,.5f},       // 26 木の樋を支える苔岩
      {-2.05f,-.30f,.62f,.20f,.24f,.18f,.5f},{-1.55f,-.32f,.30f,.17f,.20f,.16f,1.5f},{-2.55f,-.30f,.28f,.19f,.22f,.18f,2.5f}, // 27-29 落ち口の飛び石
      {-2.35f,-.38f,-2.05f,.24f,.30f,.22f,.6f},{-3.15f,-.42f,-2.15f,.22f,.30f,.22f,1.6f},{-1.0f,-.36f,-.85f,.24f,.26f,.22f,1.f},{-3.2f,-.36f,-.95f,.22f,.25f,.2f,.3f}};
    int k=0;for(auto&r:L){rk.add({r.x,r.y,r.z},{r.a,r.b,r.c},r.w,100+k,k==0?.62f:.85f);k++;}
    // 小さな石（川床と岸）
    Rng q(77);for(int i=0;i<760;i++){float x=q.r(-7,4.5f),z=q.r(-2.7f,4.2f);float w;float h=height(x,z,w);if(cliff({x,h+.1f,z})<.05f)continue;float d=std::hypot(x+.35f,z-.85f);if(d<.75f)continue;float s=.045f+.13f*std::pow(q.f(),2.6f);bool inw=h<.02f&&z<1||w<.1f;if(!inw&&q.f()<.62f)continue;if(!inw)s*=1.15f;rk.add({x,h+s*.18f,z},{s*q.r(.9f,1.5f),s*q.r(.55f,.8f),s*q.r(.85f,1.2f)},q.r(0,6.28f),1000+i,.86f);}
    rk.index();}
  // 地形全体。mat: 0 土と草、1 崖、2 岩
  float eval(V3 p,int*mat=nullptr,int*rid=nullptr)const{float w;float h=height(p.x,p.z,w);float g=(p.y-h)*.86f;float c=cliff(p);if(c<.9f)c=smax(c,-basin(p),.05f);int id;float r=rk.eval(p,id);float f=smin(g,c,.10f);float a=smin(f,r,id>=0&&id<34?.05f:.015f);if(mat)*mat=r<f?2:(c<g?1:0);if(rid)*rid=r<f?id:-1;return a;}
};
// ---- 作りものの固いもの（樋・小屋の壁）
inline float solids(V3 p){float d=box(p,{(MX0+MX1)/2,1.2f,MWZ-1.5f},{(MX1-MX0)/2,2.4f,1.5f});
  // 樋：底板と側板（厚みは衝突用に少し厚い）
  if(p.x>FX0-.1f&&p.x<FX1+.1f){float b=fy(p.x);float bx=std::max(FX0-p.x,p.x-FX1);float bo=std::max(std::max(std::fabs(p.z-FZ)-FW-.05f,std::fabs(p.y-(b-.03f))-.03f),bx);float s=std::max(std::max(std::fabs(std::fabs(p.z-FZ)-FW-.025f)-.025f,std::fabs(p.y-(b+.12f))-.18f),bx);d=std::min(d,std::min(bo,s));}
  return d;}
// ---- 水車：輪板（両側）、底板の筒、L 字の羽根
struct WheelShape{ // 羽根一枚ぶんの断面（極座標で繰り返す）
  static float seg(float x,float y,float ax,float ay,float bx,float by){float ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay;float t=clampf((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1);return std::hypot(wx-ex*t,wy-ey*t);}
  static float d2(float x,float y){float r=std::hypot(x,y),a=std::atan2(y,x);float d=std::fabs(r-WRi)-.016f;const float pt=6.2831853f/NB;float k=std::floor(a/pt);for(int i=-1;i<=1;i++){float b=(k+i+.5f)*pt;float c=std::cos(b),s=std::sin(b);float lx=c*x+s*y,ly=-s*x+c*y; // lx 半径方向, ly 反時計回り
      float m=(WRi+WR)*.5f-.02f;d=std::min(d,seg(lx,ly,WRi,0,m,0)-.014f);d=std::min(d,seg(lx,ly,m,0,WR-.005f,.17f)-.014f);}return d;}
  static float d3(V3 q){float r=std::hypot(q.x,q.y);float a=std::max(d2(q.x,q.y),std::fabs(q.z)-WW);float s=std::max(std::max(r-WR,WRi-.10f-r),std::fabs(std::fabs(q.z)-WW-.022f)-.022f);return std::min(a,s);}
};
}
