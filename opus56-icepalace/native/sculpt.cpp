// 氷の彫刻（ユニコーン・白鳥・睡蓮）: 自作SDF → メッシュ＋溶け用の属性（なめらか版位置・厚み・中軸点・霜・AO）
#include "common.h"
#include <queue>
std::string OUT="build/raw";
struct Lock{std::vector<V3> c;float r0,r1;V3 lo,hi;float ph;};
static Lock mkLock(std::vector<V3> c,float r0,float r1,float ph=0){Lock l{c,r0,r1,V3(1e9),V3(-1e9),ph};for(int i=0;i<=20;i++){V3 p=catmull(c,i/20.f);for(int k=0;k<3;k++){l.lo[k]=std::min(l.lo[k],p[k]-r0);l.hi[k]=std::max(l.hi[k],p[k]+r0);}}return l;}
static float sdAABB(V3 p,V3 lo,V3 hi){V3 c=(lo+hi)*.5f,h=(hi-lo)*.5f;V3 q=vabs(p-c)-h;return len(vmax(q,0));}
static float sdLock(V3 p,const Lock&l,float cur){float bb=sdAABB(p,l.lo,l.hi);if(bb>cur+.05f||bb>.25f)return bb+.02f;const int N=18;float best=1e9;V3 a=l.c[0],bq,bd;float bt=0;a=catmull(l.c,0);
 for(int i=0;i<N;i++){V3 b=catmull(l.c,(i+1)/(float)N);V3 ba=b-a;float h=clamp(dot(p-a,ba)/std::max(dot(ba,ba),1e-9f));float t=(i+h)/N;float r=mix(l.r0,l.r1,powf(t,1.4f))*(.55f+.45f*sstep(0,.22f,t));V3 q=a+ba*h;float d=len(p-q)-r;if(d<best){best=d;bt=t;bq=p-q;bd=ba;}a=b;}
 // 毛束の彫り溝
 V3 t=norm(bd),u=norm(cross(t,V3(.2f,.9f,.3f))),v=cross(t,u);float an=atan2f(dot(bq,u),dot(bq,v))+bt*3.f+l.ph;float r=mix(l.r0,l.r1,bt);return best+.17f*r*sinf(an*3);}
// 毛筋の座標: 房のまわりの角度（外向き=0）。シェーダーで細い彫り筋にする。0=房ではない
static float strand(V3 p,const std::vector<Lock>&L,V3 out,float lim,float&best){float r0=0;for(size_t k=0;k<L.size();k++){const Lock&l=L[k];if(sdAABB(p,l.lo,l.hi)>.03f)continue;V3 a=catmull(l.c,0);for(int i=0;i<24;i++){V3 b=catmull(l.c,(i+1)/24.f),ba=b-a;float h=clamp(dot(p-a,ba)/std::max(dot(ba,ba),1e-9f)),t=(i+h)/24;V3 q=p-a-ba*h;float d=len(q)-mix(l.r0,l.r1,powf(t,1.4f))*(.55f+.45f*sstep(0,.22f,t));if(d<best){best=d;V3 T=norm(ba),v=norm(out-T*dot(out,T)),u=cross(T,v);r0=.6f+.4f*atan2f(dot(q,u),dot(q,v))/PI;}a=b;}}return best<lim?r0:0.f;}
static float drum(V3 p,float R,float H){float r=hypotf(p.x,p.z);float d=std::max(r-R,std::fabs(p.y-H*.5f)-H*.5f);float a=atan2f(p.z,p.x);
 d=sdBox({r-R*.5f,p.y-H*.5f,0},{R*.5f*.88f,H*.5f,1},.03f);d=smin(d,sdBox({r-R*.5f,p.y-.07f,0},{R*.5f*1.12f,.07f,1},.025f),.03f);d=smin(d,sdBox({r-R*.5f,p.y-H+.05f,0},{R*.5f*1.06f,.05f,1},.022f),.03f);d=std::min(d,sdBox({r-R*.5f,p.y-H+.13f,0},{R*.5f*.96f,.02f,1},.012f));
 float fl=std::fabs(fmodf(a+10*PI,2*PI/22)-PI/22)*R*.88f;float g=hypotf(fl,r-R*.93f)-.036f;d=smax(d,-std::max(g,std::fabs(p.y-H*.47f)-(H*.5f-.21f)),.015f);return d;}
// ---------------- ユニコーン（原画 benchmark_unicorn と同じ伏せ姿勢。頭を少し手前へ向ける）
static std::vector<Lock> MANE,TAIL,FORE;static const float PH=.66f;
static V3 fromHead(V3 q){V3 o(-.505f,1.04f,.0f);return rotY(rotX(q-o,-.05f),.42f)+o;}
static V3 toHead(V3 p){V3 o(-.505f,1.04f,.0f);V3 q=rotY(p-o,-.42f);q=rotX(q,.05f);return q+o;}
static float uniBody(V3 p);static float uniHead(V3 p0);
static void initUni(){Rng r(5);auto crest=[](float t){return catmull({{-.545f,1.135f,0},{-.42f,1.10f,0},{-.355f,.95f,0},{-.33f,.78f,0},{-.25f,.64f,0},{-.12f,.585f,0}},t);};
auto hug=[](V3 p,float off){for(int k=0;k<8;k++){float d=std::min(uniBody(p),uniHead(p)+.0f);SDF f=[](V3 q){return std::min(uniBody(q),uniHead(q));};V3 g=grad(f,p,.004f);p+=norm(g)*(off-d)*.8f;}return p;}; // 表面から off だけ浮かせる
 for(int side=0;side<2;side++){int n=side?16:30;float s=side?-1.f:1.f;for(int i=0;i<n;i++){float t=.015f+.93f*(i+.5f*(i%2))/n;V3 a=crest(t);int lay=i%3;float L=(.36f+.12f*sinf(t*2.7f))*(1.f+r.r(-.14f,.12f))*(lay==2?.72f:1.f),ph=t*5.2f+r.r(-.25f,.25f),am=.030f+.010f*lay;std::vector<V3> c;c.push_back(hug(a+V3(-.004f,.012f,-s*.012f),.002f));
  for(int k=1;k<=7;k++){float u=k/7.f;V3 q=a+V3(.030f*u+.105f*u*u+am*sinf(ph+u*5.6f)*sstep(.05f,.5f,u),-L*powf(u,1.12f),s*(.050f+.06f*sstep(0,.4f,u)));c.push_back(hug(q,.010f+.009f*lay+.012f*sstep(0,.3f,u)*(1-u)-.004f*u));}
  MANE.push_back(mkLock(c,.0225f+.004f*(lay==0),.0042f,i*1.3f));}}
 for(int i=0;i<6;i++){float g=i<3?-1.f:1.f,a=.030f+.012f*(i%3),L=.105f+.016f*((i*2)%3);std::vector<V3> c={fromHead({-.497f,1.128f,g*a*.45f})};for(int k=1;k<=6;k++){float u=k/6.f;c.push_back(hug(fromHead(V3(-.515f-.088f*u+.007f*sinf(i*2.f+u*5.f),1.140f+.012f*sinf(u*3.1f)-L*u*u,g*(a*(.55f+.75f*u)+.006f*sinf(i*1.4f+u*5.f)))),.010f-.004f*u));}FORE.push_back(mkLock(c,.0150f,.0032f,i*2.f));} // 前髪: 角の両わきへ分かれて額に落ちる
 for(int i=0;i<16;i++){float s=i/15.f;TAIL.push_back(mkLock({{.78f,.40f,0},{.90f,.49f-.05f*s,.02f+.035f*sinf(i*2.6f)},{1.02f+.045f*sinf(i*2.f),.38f-.05f*s,.05f+.07f*s+.02f*cosf(i*2.6f)},{1.05f-.04f*s,.20f,.16f+.10f*s},{.94f-.12f*s,.075f+.02f*sinf(i*3.f),.30f+.09f*s},{.74f-.22f*s,.05f+.015f*(i%3),.40f+.03f*sinf(i*1.9f)},{.62f-.30f*s,.075f,.41f+.05f*sinf(i*1.1f)}},.029f,.005f,i*1.7f));}}
static float uniBody(V3 p){ // 台の天面を y=0 とする
 float d=sdEll(p-V3(.15f,.30f,0),{.47f,.265f,.225f});d=smin(d,sdEll(p-V3(-.24f,.335f,0),{.25f,.275f,.195f}),.10f);d=smin(d,sdEll(p-V3(.55f,.30f,0),{.265f,.275f,.235f}),.10f);
 d=smin(d,sdEll(rotZ(p-V3(-.14f,.535f,0),.25f),{.20f,.07f,.065f}),.12f);
 for(float s:{-1.f,1.f}){V3 q={p.x,p.y,p.z*s};d=smin(d,sdEll(rotZ(q-V3(-.23f,.33f,.135f),-.35f),{.115f,.215f,.075f}),.07f);d=smin(d,sdEll(rotZ(q-V3(.50f,.24f,.17f),.45f),{.235f,.185f,.10f}),.07f);}
 // 首（矢状面で太く、左右は薄い）
 {V3 q={p.x,p.y,p.z/.60f};float n=sdCone(q,{-.25f,.42f,0},{-.42f,.68f,0},.200f,.150f);n=smin(n,sdCone(q,{-.42f,.68f,0},{-.465f,.90f,0},.150f,.112f),.06f);n=smin(n,sdCone(q,{-.465f,.90f,0},{-.49f,1.035f,0},.112f,.092f),.05f);d=smin(d,n*.75f,.09f);}
 return d;}
static float uniHead(V3 p0){V3 p=toHead(p0);float d=sdEll(rotZ(p-V3(-.535f,1.050f,0),.6f),{.098f,.074f,.064f}); // 頭蓋
 {V3 q={p.x,p.y,p.z/.80f};float n=sdCone(q,{-.565f,1.030f,0},{-.700f,.945f,0},.060f,.040f);n=smin(n,sdCone(q,{-.700f,.945f,0},{-.815f,.862f,0},.040f,.036f),.03f);d=smin(d,n*.86f,.04f);n=sdCone(q,{-.590f,.955f,0},{-.800f,.835f,0},.050f,.034f);d=smin(d,n*.86f,.035f);} // 鼻梁: 中ほどが細くくぼむ
 for(float s:{-1.f,1.f}){V3 q={p.x,p.y,p.z*s};d=smin(d,sdEll(rotZ(q-V3(-.578f,.950f,.026f),.55f),{.084f,.074f,.034f}),.022f); // 丸い頬の板
  d=smin(d,sdCone(q,{-.612f,.905f,.018f},{-.790f,.820f,.010f},.027f,.020f),.034f); // 下あごの骨
  d=smin(d,sdCone(q,{-.655f,.968f,.046f},{-.745f,.905f,.032f},.0085f,.006f),.026f);} // 頬骨の稜線
 d=smin(d,sdEll(rotZ(p-V3(-.838f,.842f,0),.62f),{.050f,.043f,.038f}),.030f); // 鼻先
 d=smin(d,sdEll(rotZ(p-V3(-.856f,.816f,0),.5f),{.030f,.024f,.029f}),.022f);d=smin(d,sdEll(rotZ(p-V3(-.832f,.797f,0),.5f),{.030f,.020f,.026f}),.020f); // 上唇・下唇
 for(float s:{-1.f,1.f}){V3 q={p.x,p.y,p.z*s};
  d=smin(d,sdCone(q,{-.884f,.858f,.026f},{-.856f,.872f,.036f},.0115f,.009f),.010f); // 小鼻のふくらみ
  d=smax(d,-sdCone(q,{-.884f,.850f,.037f},{-.862f,.862f,.044f},.0085f,.0055f),.006f); // 鼻孔
  d=smax(d,-sdEll(rotZ(q-V3(-.652f,1.000f,.066f),.55f),{.030f,.019f,.016f}),.012f);// 目の玉は別の立体（src/melt.js）
  d=smin(d,sdCone(q,{-.626f,1.024f,.044f},{-.684f,1.022f,.040f},.0095f,.006f),.022f);d=smin(d,sdCone(q,{-.632f,.977f,.057f},{-.676f,.980f,.050f},.007f,.005f),.010f); // 眉の骨と下まぶた
  V3 ea(-.488f,1.108f,.040f),eb(-.492f,1.262f,.066f);float ear=sdCone(q,ea,eb,.026f,.0045f);ear=smin(ear,sdEll(rotZ(q-V3(-.489f,1.172f,.052f),-.03f),{.029f,.068f,.022f}),.012f);ear=smax(ear,-sdEll(rotZ(q-V3(-.516f,1.176f,.062f),-.03f),{.021f,.056f,.013f}),.007f);d=smin(d,ear,.016f);}
 {float zz=std::fabs(p.z);float m=std::max(std::fabs((p.y-.806f)-(p.x+.885f)*.36f)-.0012f,std::max(p.x+.815f,-zz+.012f));d=smax(d,-m,.0045f);} // 口の線
 // 角: 根元から先へ細る、二条のらせん
 {V3 a(-.602f,1.078f,0),b(-.762f,1.500f,0);V3 ax=norm(b-a);float L=len(b-a);V3 q=p-a;float t=clamp(dot(q,ax)/L);V3 w=q-ax*(t*L);V3 u=norm(cross(ax,V3(0,0,1))),v=cross(ax,u);float an=atan2f(dot(w,u),dot(w,v));float R=mix(.0285f,.0050f,t),g=.5f+.5f*sinf(an*2-t*46.f);d=smin(d,(len(w)-R-.0048f*(1-t*.72f)*(sqrtf(g)-.6f))*.78f,.012f);}
 return d;}
static float hoof(V3 p,V3 a,V3 dir,float r){V3 b=a+dir*(r*1.5f);V3 q=p-a;float t=dot(q,dir)/(r*1.5f);return smax(sdCone(p,a-dir*(r*.25f),b,r*.98f,r*1.42f),t*r*1.5f-r*1.75f,.006f)+.0035f*exp(-60.f*(t+.02f)*(t+.02f));}
static float uniLegs(V3 p){float d=1e9;auto seg=[&](V3 a,V3 b,float r1,float r2,float k){d=smin(d,sdCone(p,a,b,r1,r2),k);};
 // 手前の前脚（膝を立てて前へ）
 seg({-.29f,.26f,.13f},{-.40f,.18f,.165f},.095f,.070f,.03f);seg({-.40f,.18f,.165f},{-.665f,.205f,.165f},.064f,.042f,.03f);seg({-.665f,.205f,.165f},{-.70f,.195f,.165f},.046f,.040f,.02f);seg({-.70f,.19f,.165f},{-.855f,.070f,.160f},.032f,.026f,.02f);seg({-.855f,.070f,.160f},{-.90f,.050f,.158f},.034f,.029f,.02f);d=smin(d,hoof(p,{-.925f,.044f,.157f},norm(V3(-1,-.14f,0)),.032f),.012f);
 // 奥の前脚（畳む）
 seg({-.29f,.24f,-.12f},{-.36f,.13f,-.15f},.09f,.066f,.03f);seg({-.36f,.13f,-.15f},{-.61f,.075f,-.12f},.060f,.043f,.03f);seg({-.61f,.075f,-.12f},{-.45f,.045f,-.21f},.036f,.028f,.02f);d=smin(d,hoof(p,{-.42f,.043f,-.225f},norm(V3(1,0,-.5f)),.030f),.012f);
 // 後脚（両側、畳む）
 for(float s:{-1.f,1.f}){V3 q={p.x,p.y,p.z*s};float e=sdCone(q,{.50f,.24f,.16f},{.27f,.15f,.255f},.135f,.075f);e=smin(e,sdCone(q,{.27f,.15f,.255f},{.60f,.075f,.295f},.070f,.045f),.03f);e=smin(e,sdCone(q,{.60f,.075f,.295f},{.33f,.045f,.340f},.040f,.030f),.02f);e=smin(e,hoof(q,{.29f,.043f,.345f},norm(V3(-1,0,.08f)),.031f),.012f);d=std::min(d,e);}
 return d;}
static float uniBase(V3 p){ // 天面 y=PH。上は布のようなひだの岩、下は透明な角氷、段
 float a=atan2f(p.z*1.7f,p.x);float w=.05f*fbm({p.x*3.2f,1.f,p.z*3.2f},3);float fold=.030f*sinf(a*17+4*fbm({p.x*2,2,p.z*2},2))*sstep(PH+.02f,PH-.10f,p.y);
 float top=sdEll(p-V3(.02f,PH-.17f,.03f),{1.13f,.225f,.60f});float hang=sdBox(p-V3(.02f,PH-.16f,.03f),{1.05f,.13f,.53f},.10f);top=smin(top,hang,.08f)-fold-w*.5f;top=std::max(top,p.y-(PH+.04f+w*.6f));
 float bl=sdBox(p-V3(.02f,.33f,.03f),{.99f,.21f,.49f},.02f)+.010f*fbm(p*4.f,3);{float g=std::fabs(fmodf(a+9*PI,2*PI/30)-PI/30)*1.6f;bl=smax(bl,-(hypotf(g,sdBox(p-V3(.02f,.33f,.03f),{.99f,.6f,.49f},.02f))-.030f-.012f*vnoise({a*9,p.y*3,0})),.02f);}
 float st=sdBox(p-V3(.02f,.055f,.03f),{1.20f,.085f,.68f},.022f)+.004f*fbm(p*5.f,2);
 return std::min(smin(top,bl,.05f),st);}
static float unicorn(V3 p){float b=uniBase(p);V3 q=p-V3(0,PH+.005f,0);float bb=sdAABB(q,{-1.1f,-.1f,-.4f},{1.2f,1.6f,.55f});if(bb>.3f)return std::min(b,bb+.05f);
 float d=uniBody(q);d=smin(d,uniLegs(q),.05f);d=smin(d,uniHead(q),.045f);d=smin(d,sdCone(q,{.74f,.42f,0},{.86f,.455f,.01f},.040f,.022f),.03f);
 return smin(b,d,.030f);}
// ---------------- 白鳥
static float feather(V3 p,V3 a,V3 dir,V3 nrm,float L,float w,float th){V3 t=norm(dir),n=norm(nrm-t*dot(nrm,t)),b=cross(n,t);V3 d=p-a;float u=dot(d,t)/L,v=dot(d,b),z=dot(d,n)-.10f*L*u*(1-u)+v*v*.9f/w*.35f;float hw=w*sqrtf(std::max(.02f,1-powf(std::fabs(clamp(u,0,1)*1.55f-.55f),2.6f)));
 float e=std::max(std::fabs(v)-hw,std::max(-u,u-1)*L);float s=std::fabs(z)-th*(1-.5f*clamp(u));float k=smax(e,s,.010f);k+=.0022f*sinf((v*1.0f+std::fabs(v)*0+u*L*.55f)*260.f)*sstep(.0f,.2f,u);return k+(.0035f*std::max(0.f,1-std::fabs(v)/.006f))*-1.f;}
struct Fe{V3 a,d,n;float L,w;};static std::vector<Fe> WING;
static void initSwan(){ // 左右共通（z>0側）: 持ち上げた翼。前縁の付け根→後方へ扇状に羽を重ねる
 for(int row=0;row<4;row++){int n=row==0?10:row==1?9:row==2?8:6;for(int i=0;i<n;i++){float t=i/(n-1.f);V3 root=catmull({{-.17f,.30f,.150f},{-.15f,.44f,.205f},{-.04f,.55f,.225f},{.10f,.60f,.205f}},t);root+=V3(.045f*row*.8f-.03f,-.012f*row,.017f*(3-row)*-1.f+.03f);
   float ang=mix(-.10f,1.22f,powf(t,.9f));V3 dir(cosf(ang),sinf(ang)*.95f,mix(.10f,-.16f,t));float L=(row==0?.56f:row==1?.40f:row==2?.27f:.17f)*(.78f+.34f*sinf(PI*(.25f+.6f*t)));WING.push_back({root+V3(0,0,row*.012f),dir,V3(-.12f,-.1f,1),L,(row==0?.046f:row==1?.045f:.042f)});}}}
static const float SH=.60f;
static float swan(V3 p){float b=drum(p,.56f,SH-.05f);{float r=hypotf(p.x,p.z);float w=sdBox({r-.24f,p.y-SH+.03f,0},{.24f,.05f,1},.03f)-.010f*sinf(r*46.f)*sstep(.48f,.2f,r);b=smin(b,w,.03f);}
 V3 q=p-V3(.03f,SH-.02f,0);float bb=sdAABB(q,{-.72f,-.1f,-.45f},{.80f,1.25f,.45f});if(bb>.25f)return std::min(b,bb+.05f);
 // 胴: 舟形
 float d=sdEll(q-V3(.02f,.17f,0),{.40f,.185f,.205f});d=smin(d,sdEll(q-V3(-.20f,.185f,0),{.19f,.175f,.165f}),.10f);d=smin(d,sdCone({q.x,q.y,q.z/1.35f},{.28f,.20f,0},{.52f,.295f,0},.105f,.022f)*.85f,.09f);
 // S字の首
 static const std::vector<V3> N={{-.24f,.20f,0},{-.375f,.32f,0},{-.405f,.47f,0},{-.330f,.62f,0},{-.265f,.77f,0},{-.300f,.90f,0},{-.390f,.945f,0}};
 {float best=1e9;V3 a=catmull(N,0);for(int i=0;i<26;i++){V3 c=catmull(N,(i+1)/26.f);float t=(i+.5f)/26;float r1=lerpA({.118f,.088f,.066f,.056f,.050f,.048f,.050f},i/26.f),r2=lerpA({.118f,.088f,.066f,.056f,.050f,.048f,.050f},(i+1)/26.f);best=std::min(best,sdCone(q,a,c,r1,r2));a=c;(void)t;}d=smin(d,best,.075f);}
 // 頭と嘴
 d=smin(d,sdEll(rotZ(q-V3(-.415f,.943f,0),.28f),{.082f,.054f,.050f}),.03f);{V3 h={q.x,q.y,q.z/1.15f};d=smin(d,sdCone(h,{-.475f,.925f,0},{-.605f,.868f,0},.030f,.015f),.022f);d=smin(d,sdEll(rotZ(q-V3(-.600f,.866f,0),.4f),{.028f,.011f,.021f}),.012f);d=smin(d,sdSphere(q-V3(-.482f,.956f,0),.019f),.012f);}
 for(float s:{-1.f,1.f})d=smax(d,-sdSphere(q-V3(-.448f,.955f,s*.052f),.0125f),.008f);
 // 翼
 V3 w={q.x,q.y,std::fabs(q.z)};float f=1e9;f=sdEll(rotZ(w-V3(-.085f,.36f,.165f),-.75f),{.20f,.085f,.055f});for(auto&e:WING){V3 c=e.a+e.d*(e.L*.5f);if(len(w-c)-e.L*.62f>std::min(f,.12f)+.02f)continue;f=smin(f,feather(w,e.a,e.d,e.n,e.L,e.w,.0135f)*.8f,.007f);}
 d=smin(d,f,.022f);
 for(int i=0;i<5;i++){float a=(i-2)*.30f;d=smin(d,feather(q,{.36f,.235f,a*.10f},{cosf(a)*.9f,.42f,sinf(a)},{-.4f,1,0},.27f,.050f,.013f)*.8f,.012f);}
 return smin(b,d,.022f);}
// ---------------- 睡蓮（大きな氷の花）
static const float FH=.62f;struct Pe{float az,tilt,L,W,R,y;};static std::vector<Pe> PET;
static void initLily(){auto ring=[&](int n,float off,float tilt,float L,float W,float R,float y){for(int i=0;i<n;i++)PET.push_back({off+i*2*PI/n,tilt,L,W,R,y});};ring(9,0,.30f,.62f,.150f,.80f,.00f);ring(8,.35f,.62f,.56f,.145f,.62f,.02f);ring(7,.1f,.93f,.47f,.125f,.50f,.035f);ring(5,.5f,1.20f,.36f,.10f,.42f,.05f);}
static float petal(V3 p,const Pe&e){V3 q=rotY(p-V3(0,e.y,0),e.az);q=rotZ(q,-e.tilt);float u=q.x/e.L,v=q.z; // x方向へ伸び、上に反る
 float bend=q.y-e.R*(1-sqrtf(std::max(.02f,1-std::min(.96f,(q.x*q.x*.55f+v*v*2.2f)/(e.R*e.R)))));float hw=e.W*powf(std::max(1e-3f,sinf(PI*clamp(powf(clamp(u,0,1),.80f)*.92f+.06f))),.72f);float ed=std::max(std::fabs(v)-hw,std::max(-q.x,(u-1)*e.L));
 float vein=.0022f*cosf(v/hw*9.f)*sstep(.05f,.4f,u);return smax(ed*.8f,std::fabs(bend)-.0125f-vein,.013f);}
static float lily(V3 p){float r=hypotf(p.x,p.z);float b=drum(p,.44f,.20f);float st=sdCone({p.x,p.y,p.z},{0,.12f,0},{0,FH-.10f,0},.10f,.075f);float a=atan2f(p.z,p.x);st+=.010f*sinf(a*7+p.y*14);b=smin(b,st,.10f);b=smin(b,sdEll(p-V3(0,FH-.02f,0),{.16f,.10f,.16f}),.06f);
 V3 q=p-V3(0,FH,0);if(sdAABB(q,{-.72f,-.12f,-.72f},{.72f,.66f,.72f})>.25f)return std::min(b,std::max(.2f,sdAABB(q,{-.72f,-.12f,-.72f},{.72f,.66f,.72f})));
 float d=1e9;for(auto&e:PET)d=smin(d,petal(q,e)*.75f,.008f);
 float c=sdEll(q-V3(0,.10f,0),{.075f,.060f,.075f});for(int i=0;i<16;i++){float t=i*2.399f,k=.028f+.0042f*i;c=smin(c,sdCone(q,{k*.6f*cosf(t),.12f,k*.6f*sinf(t)},{k*1.35f*cosf(t),.235f-.003f*i,k*1.35f*sinf(t)},.0075f,.0105f),.008f);}
 // 葉の皿
 float lf=1e9;for(int i=0;i<4;i++){V3 s=rotY(q-V3(0,-.10f,0),i*PI/2+.4f);float rr=hypotf(s.x-.36f,s.z);lf=std::min(lf,smax(rr-.25f,std::fabs(s.y-.10f*rr*rr*6.f+.02f)-.012f,.012f)*.8f);}
 return smin(b,smin(std::min(d,c),lf,.02f),.025f);}
static V3 uniEye(float s){V3 o(-.505f,1.04f,.0f);V3 e=V3(-.652f,1.000f,.050f*s)-o;return rotY(rotX(e,-.05f),.42f)+o+V3(0,PH+.005f,0);}
// 房1本の掃引立体: 断面は外向きに平たく、縦の畝が先へ向かって撚れながら細る。y=房のまわりの角度（毛筋の座標、継ぎ目は裏側）
struct Hair{std::vector<float> y;std::vector<int> body;};
static void sweep(Mesh&o,Hair&H,const Lock&l,const SDF&f,int NR,int NS,V3 up){int b0=o.p.size();std::vector<V3> P(NR+1),T(NR+1),U(NR+1);for(int j=0;j<=NR;j++)P[j]=catmull(l.c,j/(float)NR);for(int j=0;j<=NR;j++)T[j]=norm(P[std::min(NR,j+1)]-P[std::max(0,j-1)]);
 for(int j=0;j<=NR;j++){V3 g=up;if(dot(up,up)<.01f)g=grad(f,P[j],.01f);U[j]=norm(g-T[j]*dot(g,T[j]));}for(int it=0;it<10;it++){auto z=U;for(int j=0;j<=NR;j++){V3 g=U[std::max(0,j-1)]+U[j]+U[std::min(NR,j+1)];z[j]=norm(g-T[j]*dot(g,T[j]));}U=z;}
 for(int j=0;j<=NR;j++){float t=j/(float)NR,R=mix(l.r0,l.r1,powf(t,1.25f))*(.50f+.50f*sstep(0,.20f,t))*(1+.10f*sinf(t*9+l.ph*2));if(j==NR)R*=.25f;V3 B=cross(T[j],U[j]);for(int k=0;k<=NS;k++){float a=(k/(float)NS*2-1)*PI,tw=l.ph+t*1.5f;float rg=.5f+.5f*cosf(a*5+tw*2+.9f*sinf(a+tw)),r2=.5f+.5f*cosf(a*3-tw*3);float q=R*(1.06f-.30f*powf(1-rg,2.0f)-.10f*(1-r2));V3 e=B*(sinf(a)*1.24f)+U[j]*(cosf(a)*.86f);o.p.push_back(P[j]+e*q);H.y.push_back(.6f+.4f*a/PI);}}
 for(int j=0;j<NR;j++)for(int k=0;k<NS;k++){uint32_t a=b0+j*(NS+1)+k,b=a+1,c=a+NS+1,d=c+1;for(uint32_t v:{a,b,c,b,d,c})o.i.push_back(v);}
 for(int e=0;e<2;e++){uint32_t c=o.p.size(),j=e?NR:0;o.p.push_back(P[j]+T[j]*(e?l.r1*.4f:0.f));H.y.push_back(.6f);for(int k=0;k<NS;k++){uint32_t a=b0+j*(NS+1)+k,b=a+1;if(e)for(uint32_t v:{a,b,c})o.i.push_back(v);else for(uint32_t v:{b,a,c})o.i.push_back(v);}}}
int main(int argc,char**argv){float q=argc>1?atof(argv[1]):1.f;std::string only=argc>2?argv[2]:"";initUni();initSwan();initLily();
 struct J{const char*n;SDF f;V3 lo,hi;float h;}js[]={{"unicorn",unicorn,{-1.35f,-.06f,-.80f},{1.35f,2.35f,.90f},.0116f},{"swan",swan,{-.80f,-.06f,-.72f},{.95f,1.75f,.72f},.0098f},{"lily",lily,{-.80f,-.06f,-.80f},{.80f,1.35f,.80f},.0092f}};
 for(auto&j:js){if(only.size()&&only!=j.n)continue;Timer T;Mesh m=std::string(j.n)=="unicorn"?surfaceNetsAx(j.f,axis(j.lo.x,j.hi.x,.0150f*q/1.12f,-.95f,-.36f,.0082f*q/1.12f),axis(j.lo.y,j.hi.y,.0150f*q/1.12f,PH+.74f,PH+1.52f,.0082f*q/1.12f),axis(j.lo.z,j.hi.z,.0150f*q/1.12f,-.13f,.25f,.0082f*q/1.12f),3):surfaceNets(j.f,j.lo,j.hi,j.h*q,3);
  {Mesh o=m;o.i.clear();for(size_t t=0;t<m.i.size();t+=3){V3 c=(m.p[m.i[t]]+m.p[m.i[t+1]]+m.p[m.i[t+2]])/3;if(c.y>-.03f)for(int k=0;k<3;k++)o.i.push_back(m.i[t+k]);}compact(o);m=o;}
  // 最大連結成分だけ残す
  {std::vector<int> pa(m.p.size());for(size_t i=0;i<pa.size();i++)pa[i]=i;std::function<int(int)> F=[&](int x){while(pa[x]!=x)x=pa[x]=pa[pa[x]];return x;};for(size_t t=0;t<m.i.size();t+=3){int a=F(m.i[t]);pa[F(m.i[t+1])]=a;pa[F(m.i[t+2])]=a;}std::vector<int> c(m.p.size());for(size_t i=0;i<pa.size();i++)c[F(i)]++;int b=std::max_element(c.begin(),c.end())-c.begin();Mesh o=m;o.i.clear();for(size_t t=0;t<m.i.size();t+=3)if(F(m.i[t])==b)for(int k=0;k<3;k++)o.i.push_back(m.i[t+k]);printf("%s comps kept %zu/%zu\n",j.n,o.i.size(),m.i.size());compact(o);m=o;}
  Hair HR;const size_t NB=m.p.size();std::vector<int> ln;if(std::string(j.n)=="unicorn"){Mesh h;SDF f=[](V3 q){return std::min(uniBody(q),uniHead(q));};for(auto&l:MANE)sweep(h,HR,l,f,40,30,V3());for(auto&l:FORE)sweep(h,HR,l,f,26,24,V3());for(auto&l:TAIL)sweep(h,HR,l,f,44,28,V3(.35f,.6f,.7f));for(auto&p:h.p)p.y+=PH+.005f;
   h.n.assign(h.p.size(),V3());for(size_t t=0;t<h.i.size();t+=3){V3 a=h.p[h.i[t]],g=cross(h.p[h.i[t+1]]-a,h.p[h.i[t+2]]-a);for(int k=0;k<3;k++)h.n[h.i[t+k]]+=g;}size_t v=0;for(auto*L:{&MANE,&FORE,&TAIL}){int NR=L==&MANE?40:L==&FORE?26:44,NS=L==&MANE?30:L==&FORE?24:28;for(size_t k=0;k<L->size();k++){for(int r=0;r<=NR;r++){size_t a=v+r*(NS+1),b=a+NS;V3 g=h.n[a]+h.n[b];h.n[a]=h.n[b]=g;}v+=(NR+1)*(NS+1)+2;}}for(auto&n:h.n)n=norm(n);
   ln.resize(h.p.size());parallel(h.p.size(),[&](int i){float b=1e9;for(size_t k=0;k<NB;k+=2){float d=dot(m.p[k]-h.p[i],m.p[k]-h.p[i]);if(d<b){b=d;ln[i]=k;}}},256);append(m,h);printf("hair v=%zu\n",h.p.size());}
  size_t N=m.p.size();std::vector<std::vector<int>> nb(N);for(size_t t=0;t<m.i.size();t+=3)for(int k=0;k<3;k++){nb[m.i[t+k]].push_back(m.i[t+(k+1)%3]);}
  // 体積を保つ平滑（λ|μ, Taubin 1995）: 彫り溝だけ消え、角・耳・脚の太さは残る
  std::vector<V3> ps=m.p;for(int it=0;it<72;it++){std::vector<V3> z=ps;const float kf=it&1?-.575f:.55f;parallel(N,[&](int i){V3 s;for(int a:nb[i])s+=ps[a];if(nb[i].size()&&m.p[i].y>.0f)z[i]=ps[i]+(s/nb[i].size()-ps[i])*kf;},2048);ps=z;}
  BVH B;B.build(m);std::vector<float> D(N),A(N),fr(N);parallel(N,[&](int i){V3 n=m.n[i],p=m.p[i];Rng r(i+3);float s=0,w=0;for(int k=0;k<10;k++){V3 d=k?cosDir(-n,.22f*k/10.f,k*.618f+r.f()):-n;Hit h;float c=std::max(.2f,dot(d,-n));if(B.hit(p-n*.002f,d,2,h)){s+=std::min(h.t,.9f)*.5f*c;w+=1;}}D[i]=w>0?s/w:.01f;
   float a=0;for(int k=0;k<40;k++){V3 d=cosDir(n,(k+.5f)/40,k*.61803f+r.f()*.1f);Hit h;if(p.y+d.y*.5f<0){a+=.5f;continue;}a+=B.hit(p+n*.003f,d,.45f,h)?h.t/.45f*.7f:1;}A[i]=a/40;
   // 霜: 凸の稜線と細い溝（彫り跡）ほど白い
   V3 s2;for(int q:nb[i])s2+=m.p[q]-p;float el=1e-6f;for(int q:nb[i])el+=len(m.p[q]-p);el/=std::max<size_t>(nb[i].size(),1);float cv=nb[i].size()?dot(s2/nb[i].size(),n)*j.h/(el*el):0;fr[i]=cv;},64);
  for(int it=0;it<4;it++){auto z=D;auto y=A;auto x=fr;for(size_t i=0;i<N;i++){float s=D[i],a=A[i],f=fr[i];for(int q:nb[i]){s+=D[q];a+=A[q];f+=fr[q];}float k=nb[i].size()+1;z[i]=s/k;y[i]=a/k;if(it<2)x[i]=f/k;}D=z;A=y;fr=x;}
  // 溶けの行き先: 表面を「より厚く・より低い」方へ登った先の芯。先端は細い棘にならず、形を保ったまま根元へ縮む
  std::vector<float> Db(N),Tm(N);for(size_t i=0;i<N;i++){Db[i]=D[i];Tm[i]=std::max(D[i],.055f);}for(int it=0;it<40;it++){auto z=Db;auto y=Tm;for(size_t i=0;i<N;i++){float s=Db[i],t=Tm[i];for(int q:nb[i]){s+=Db[q];t+=Tm[q];}float k=nb[i].size()+1;z[i]=s/k;y[i]=t/k;}Db=z;Tm=y;}
  {double a=0;for(float t:Tm)a+=t;a/=N;const float BY=std::string(j.n)=="unicorn"?PH+.80f:std::string(j.n)=="swan"?SH+.62f:9.f;for(size_t i=0;i<N;i++){float hd=sstep(BY,BY+.25f,m.p[i].y);Tm[i]=std::max((float)a*.80f+Tm[i]*.20f,Tm[i])*(1+.30f*hd);}} // 細い所も全体と同じ割合で痩せる。頭と角は最後まで残る
  // 台座から網目をたどった道のり（最短路木）を根元側へ戻り、十分に太い所（胴の芯）に着いたら止まる
  std::vector<int> pa(N,-1),qu;std::vector<float> ds(N,1e9f);const float BT=std::string(j.n)=="unicorn"?PH-.02f:std::string(j.n)=="swan"?SH-.03f:.17f;const float TH=std::string(j.n)=="unicorn"?.150f:std::string(j.n)=="swan"?.120f:9.f;
  {std::vector<std::vector<int>> n2(N);for(size_t i=0;i<N;i++)for(int q:nb[i]){n2[i].push_back(q);n2[q].push_back(i);}typedef std::pair<float,int> PI2;std::priority_queue<PI2,std::vector<PI2>,std::greater<PI2>> Q;for(size_t i=0;i<ln.size();i++){n2[NB+i].push_back(ln[i]);n2[ln[i]].push_back(NB+i);}for(size_t i=0;i<N;i++)if(m.p[i].y<BT){ds[i]=0;pa[i]=i;Q.push({0,(int)i});}while(!Q.empty()){auto [d,i]=Q.top();Q.pop();if(d>ds[i])continue;for(int q:n2[i]){float e=d+len(m.p[q]-m.p[i]);if(e<ds[q]){ds[q]=e;pa[q]=i;Q.push({e,q});}}}}
  std::vector<int> go(N);for(size_t i=0;i<N;i++){int g=i,k=0;if(pa[i]>=0)while(m.p[g].y>=BT&&Db[g]<TH&&k++<600)g=pa[g];go[i]=g;}
  std::vector<float> ey(N,0);for(size_t i=0;i<HR.y.size();i++)ey[NB+i]=HR.y[i];
  std::vector<V3> C(N);for(size_t i=0;i<N;i++){int g=go[i];C[i]=m.p[g]-m.n[g]*D[g];if(m.p[i].y>=BT&&TH<1)C[i].y=std::min(C[i].y,BT-.05f);} // 像の芯は台の上へ沈む（膜を残さない）
  for(int it=0;it<90;it++){auto z=C;for(size_t i=0;i<N;i++){V3 s=C[i];for(int q:nb[i])s+=C[q];z[i]=s/(nb[i].size()+1.f);}C=z;}
  std::string n=j.n;saveMesh(n,m);save(n+"@s","f4",ps,3);save(n+"@c","f4",C,3);save(n+"@d","f4",D,1);save(n+"@o","f4",A,1);save(n+"@f","f4",fr,1);save(n+"@t","f4",Tm,1);save(n+"@y","f4",ey,1);printf("  %.1fs\n",T.s());}
}
