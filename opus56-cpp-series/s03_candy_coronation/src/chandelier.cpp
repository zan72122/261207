// chandelier.cpp — blown-sugar chandelier: twisted cane arms, sugar bobeches that have begun to run, boiled-sweet swags
#include "sweets.h"
static std::vector<vec2> smoothProf(const std::vector<vec2>&k,int n){std::vector<vec3> q;for(auto&a:k)q.push_back({a.x,a.y,0});std::vector<vec2> r;for(int i=0;i<=n;i++){vec3 c=catmull(q,i/float(n));r.push_back({std::max(1e-4f,c.x),c.y});}return r;}
void buildChandelier(World&w){Scene&S=w.s;const vec3 O(envF("CHX",-.30f),envF("CHY",2.74f),envF("CHZ",-2.2f));const float CS=envF("CHS",.80f);Xf X=xfT(O)*xfS(CS);bool lo=gDetail<.8f;
  auto add=[&](Mesh m,const char*mat){Mesh a;a.append(m,X);S.add(a,w.M(mat));};
  // stem: a run of blown bubbles
  add(lathe(smoothProf({{0,.02f},{.030f,.035f},{.040f,.075f},{.018f,.115f},{.030f,.135f},{.105f,.215f},{.118f,.290f},{.070f,.370f},{.032f,.400f},{.050f,.425f},{.050f,.455f},{.030f,.480f},{.038f,.60f},{.062f,.70f},{.085f,.80f},{.060f,.885f},{.030f,.92f},{.046f,.95f},{.030f,.985f},{.030f,1.10f},{.080f,1.20f},{.094f,1.26f},{.060f,1.33f},{.026f,1.37f},{.020f,1.42f},{0,1.44f}},lo?90:260),72),"big_honey");
  int ball=S.object({Scene::G(icoSphere(28),w.M("big_cherry"))}),prl=S.object({Scene::G(icoSphere(20),w.M("pearl"))});const char*bn[6]={"big_rose","big_lemon","big_mint","big_soda","big_orange","clear"};int bd[6];for(int i=0;i<6;i++)bd[i]=S.object({Scene::G(icoSphere(22),w.M(bn[i]))});
  auto dropM=lathe(smoothProf({{0,-1.f},{.30f,-.93f},{.46f,-.68f},{.40f,-.36f},{.19f,-.08f},{.07f,.10f},{0,.16f}},50),36);int dr[4]={S.object({Scene::G(dropM,w.M("clear"))}),S.object({Scene::G(dropM,w.M("big_rose"))}),S.object({Scene::G(dropM,w.M("big_honey"))}),S.object({Scene::G(dropM,w.M("clear"))})};
  S.inst(ball,X*xfT({0,-.012f,0})*xfS(.034f));
  Mesh flame=lathe(smoothProf({{0,0},{.0065f,.006f},{.0105f,.019f},{.0085f,.036f},{.0035f,.053f},{0,.064f}},30),20);
  // bobeche: scalloped sugar dish with runs, merged by SDF
  Mesh dish=cached("bobeche2",[&]{DripRow D;D.N=9;D.pitch=2*PI*.078f/9;D.lo=.018f;D.hi=.085f;D.w=.0082f;D.base=.004f;D.seed=5;SDF f=[&](vec3 p){float r=length(vec2(p.x,p.z)),a=std::atan2(p.z,p.x);float R=.078f+.006f*std::cos(a*9);float yy=.030f*std::pow(sat(r/R),2.2f);float d=length(vec2(std::max(0.f,r-R),std::max(0.f,std::fabs(p.y-yy)-.0002f)))-.0042f;d*=.7f;
      float s=(a+PI)*.078f;float dd=D.d(s,.030f-p.y);float w=std::fabs(r-R-.001f);float t=glazeThick(dd,.0055f,D.w);d=smin(d,std::max(w-t,dd*.7f)*.7f,.004f);d=smin(d,smax(r-.017f,std::fabs(p.y-.012f)-.018f,.004f),.008f);return d;};return meshSDF(f,{-.10f,-.085f,-.10f},{.10f,.05f,.10f},lo?.0032f:.0014f,1.6f);});
  Mesh candle=lathe(smoothProf({{0,.012f},{.0125f,.012f},{.0128f,.05f},{.0122f,.110f},{.0095f,.1165f},{0,.112f}},40),32);for(auto&u:candle.UV)std::swap(u.x,u.y);for(auto&u:candle.UV)u.x*=2;
  const char*dm[2]={"big_rose","big_honey"};int cup[2];for(int i=0;i<2;i++)cup[i]=S.object({Scene::G(dish,w.M(dm[i])),Scene::G(candle,w.M("stickPeach")),});int fl=S.object({Scene::G(flame,w.M("flame"))});
  std::vector<vec3> ends[2];
  auto tier=[&](int T,int n,float R,float y0,float yl,float ye,float rad,float off){for(int i=0;i<n;i++){float a=2*PI*(i+off)/n;vec3 d(std::cos(a),0,std::sin(a));std::vector<vec3> P;const float k[9][2]={{.05f,y0},{.16f*R/.6f,y0-.02f},{.32f*R,yl+.03f},{.52f*R,yl-.005f},{.74f*R,yl+.030f},{.93f*R,ye-.15f},{1.02f*R,ye-.07f},{1.01f*R,ye-.02f},{R,ye}};for(auto&q:k)P.push_back(d*q[0]+vec3(0,q[1],0));
      add(rope(P,rad,3,9,.26f,lo?90:240,lo?20:36),i%2?"big_bekko":"big_honey");
      // curl under the arm
      std::vector<vec3> C;for(int j=0;j<=26;j++){float t=j/26.f,b=-.6f+2*PI*1.35f*t;float rr=.085f*R/.6f*(1-.75f*t);C.push_back(d*(.50f*R+rr*std::cos(b)*1.f)+vec3(0,yl-.085f*R/.6f*.62f+rr*std::sin(b)*-1.f+.0f,0));}add(sweep(C,[&](float t,float q){float r=rad*.62f*(1-.45f*t);return vec2(r*std::cos(q),r*std::sin(q));},lo?50:120,18),"rose");
      vec3 e=d*R+vec3(0,ye,0);ends[T].push_back(e);S.inst(cup[i%2],X*xfT(e)*xfR({0,1,0},a*3));S.inst(fl,X*xfT(e+vec3(0,.119f,0)));S.pts.push_back({O+(e+vec3(0,.142f,0))*CS,.010f,lightcol(.060f,66,envF("CI",.42f))});
      S.inst(dr[(i+T)%4],X*xfT(e+vec3(0,-.115f,0))*xfS(.052f));S.inst(prl,X*xfT(e+vec3(0,-.048f,0))*xfS(.008f));}};
  tier(0,8,.66f,.43f,.36f,.62f,.0165f,0);tier(1,6,.37f,.93f,.90f,1.10f,.0130f,.5f);
  auto swag=[&](vec3 a,vec3 b,float sag,int n,int c0,float r0){for(int j=1;j<n;j++){float t=j/float(n),x=2*t-1;vec3 q=mix(a,b,t)-vec3(0,sag*(1-x*x),0);float r=r0*(.72f+.5f*(1-x*x));S.inst(j%2?bd[(c0+j/2)%6]:prl,X*xfT(q)*xfS(j%2?r:r*.55f));}};
  for(int i=0;i<8;i++){vec3 a=ends[0][i]-vec3(0,.03f,0),b=ends[0][(i+1)%8]-vec3(0,.03f,0);swag(a,b,.13f,22,i,.0125f);swag(vec3(std::cos(i*PI/4+.39f)*.09f,1.24f,std::sin(i*PI/4+.39f)*.09f),(a+b)*.5f*1.02f+vec3(0,-.02f,0),.16f,38,i+2,.0105f);S.inst(dr[i%4],X*xfT((a+b)*.5f-vec3(0,.205f,0))*xfS(.060f));}
  for(int i=0;i<6;i++){swag(ends[1][i]-vec3(0,.03f,0),ends[1][(i+1)%6]-vec3(0,.03f,0),.10f,16,i,.0105f);}
  // syrup strings from the lowest scrolls: the whole thing is quietly melting
  Rng r(8);for(int i=0;i<8;i++){if(i%3==2)continue;float a=2*PI*i/8;float R=.66f*.52f+r.f(-.03f,.03f);vec3 p(std::cos(a)*R,.352f,std::sin(a)*R);float L=r.f(.10f,.30f);std::vector<vec3> P={p,p-vec3(0,L*.5f,0),p-vec3(0,L,0)};add(sweep(P,[=](float t,float q){float rr=.0016f+.006f*std::exp(-t*18)+.0052f*std::exp(-sqr((t-.955f)/.030f*L/.2f));rr*=t>.995f?.1f:1;return vec2(rr*std::cos(q),rr*std::sin(q));},lo?60:160,16),"bekko");}
  // hanging rope
  add(rope({{0,1.43f,0},{0,1.9f,0},{0,2.6f,0},{0,3.4f,0}},.017f,3,14,.24f,lo?120:300,24,false,10),"stickRed");}
