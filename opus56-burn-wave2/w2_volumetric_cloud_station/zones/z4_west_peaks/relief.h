#pragma once
// 地形を読む道具: 等高線追跡・尾根追跡・駅からの見え・天際線・敷地さがし・占有マスク
#include "../../src/kit.h"
#include <unordered_map>
#include <unordered_set>
namespace z4{
const V3 UP(0,1,0);
struct Relief{ const World&W; V3 eye{0,8,10}; std::unordered_map<uint64_t,uint8_t> occ;
  explicit Relief(const World&w):W(w){}
  float H(float x,float z)const{return W.terrainH(x,z);} float H(V3 p)const{return W.terrainH(p.x,p.z);}
  V2 grad(V3 p,float e=12)const{return{(H(p.x+e,p.z)-H(p.x-e,p.z))/(2*e),(H(p.x,p.z+e)-H(p.x,p.z-e))/(2*e)};}
  float slope(V3 p,float e=12)const{return len(grad(p,e));}          // tan(傾斜角)
  float ny(V3 p,float e=10)const{float g=slope(p,e);return 1/sqrtf(1+g*g);}
  V3 out(V3 p,float e=22)const{V2 g=grad(p,e);return norm(V3(-g.x,0,-g.y)+V3(1e-5f,0,0));} // 谷側（水平）
  V3 right(V3 p,float e=22)const{return cross(UP,out(p,e));}        // 谷から山を見て右
  float deck(V3 p)const{return W.deckTop(p.x,p.z);} float shade(V3 p)const{return W.shadeT(p.x,p.z);}
  V3 ground(V3 p,float up=0)const{return{p.x,H(p)+up,p.z};}
  V3 slideTo(V3 p,float y,int it=14)const{for(int i=0;i<it;i++){float h=H(p);if(std::fabs(h-y)<.15f)break;V2 g=grad(p,9);float g2=std::max(g.x*g.x+g.y*g.y,.08f);float k=clampf((y-h)/g2,-26.f/sqrtf(g2),26.f/sqrtf(g2))*.8f;p.x+=g.x*k;p.z+=g.y*k;}p.y=y;return p;}
  // 高さ y の等高線を、p0 から左 l0・右 l1 だけたどる（左→右の順）。滑らかにして返す
  std::vector<V3> contour(V3 p0,float y,float l0,float l1,float st=6,int sm=3)const{std::vector<V3> a,b;p0=slideTo(p0,y);for(int s=0;s<2;s++){V3 p=p0;float L=s?l1:l0,sg=s?1.f:-1.f;V3 pd=right(p)*sg;for(float d=0;d<L;d+=st){V3 t=norm(right(p,16)*sg*.6f+pd*.4f);if(dot(t,pd)<.1f)break;p=slideTo(p+t*st,y,5);pd=t;(s?b:a).push_back(p);}}
    std::vector<V3> o(a.rbegin(),a.rend());o.push_back(p0);o.insert(o.end(),b.begin(),b.end());for(int k=0;k<sm;k++){auto q=o;for(size_t i=1;i+1<o.size();i++)o[i]=(q[i-1]+q[i]*2.f+q[i+1])*.25f;}return o;}
  bool sees(V3 p,float up=6)const{V3 a=p;a.y=std::max(a.y,H(p))+up;V3 d=eye-a;float L=len(d);d=d/L;for(float t=18;t<std::min(L,4200.f);t+=std::max(10.f,t*.03f)){V3 q=a+d*t;if(q.y>1400)break;if(H(q)>q.y)return false;}return true;}
  bool skyline(V3 p,float up=30)const{V3 a=p;a.y+=up;V3 d=norm(a-eye);for(float t=30;t<9000;t+=std::max(16.f,t*.03f)){V3 q=a+d*t;if(q.y>2200)break;if(H(q)>q.y)return false;}return sees(p,up);}
  // 頂から尾根を下る折れ線群
  std::vector<std::vector<V3>> ridges(const Peak&P,float yMin,float step=22)const{std::vector<std::vector<V3>> o;const int K=96;float r0=P.r*.055f;std::vector<float> h(K);for(int i=0;i<K;i++){float a=TAU*i/K;h[i]=H(P.top.x+r0*cosf(a),P.top.z+r0*sinf(a));}
    for(int i=0;i<K;i++){bool mx=true;for(int j=-5;j<=5&&mx;j++)if(j&&h[(i+j+K)%K]>h[i])mx=false;if(!mx)continue;float a=TAU*i/K;std::vector<V3> l{P.top};V3 p=ground(P.top+V3(cosf(a),0,sinf(a))*r0);l.push_back(p);float dir=a;for(int s=0;s<200;s++){float b=-1e9,ba=dir;for(int q=-9;q<=9;q++){float aa=dir+radians(q*6.f);float hh=.6f*H(p.x+step*cosf(aa),p.z+step*sinf(aa))+.4f*H(p.x+2.2f*step*cosf(aa),p.z+2.2f*step*sinf(aa))-std::fabs((float)q)*.35f;if(hh>b){b=hh;ba=aa;}}dir=ba;p=ground(p+V3(cosf(dir),0,sinf(dir))*step);if(p.y<yMin)break;bool dup=false;for(auto&r:o)for(auto&q:r)if(len(V3(q.x-p.x,0,q.z-p.z))<step*.8f&&s>6)dup=true;if(dup)break;l.push_back(p);}
      if(l.size()>6)o.push_back(l);} return o;}
  // 占有マスク（6m格子）: 1=建物 2=道 3=樹木禁止帯
  static uint64_t key(float x,float z){return((uint64_t)(uint32_t)((int)floorf(x/6)+100000)<<32)|(uint32_t)((int)floorf(z/6)+100000);}
  void mark(V3 p,float r,uint8_t v=1){for(float z=-r;z<=r;z+=4)for(float x=-r;x<=r;x+=4)if(x*x+z*z<=r*r){auto&q=occ[key(p.x+x,p.z+z)];if(!q||v<q)q=v;}}
  void markBox(const M34&m,float x0,float x1,float z0,float z1,uint8_t v=1){for(float z=z0;z<=z1;z+=4)for(float x=x0;x<=x1;x+=4){auto&q=occ[key(m.pt({x,0,z}).x,m.pt({x,0,z}).z)];if(!q||v<q)q=v;}}
  int at(V3 p)const{auto it=occ.find(key(p.x,p.z));return it==occ.end()?0:it->second;}
  bool freeDisc(V3 p,float r,int maxv=0)const{for(float z=-r;z<=r;z+=5)for(float x=-r;x<=r;x+=5)if(x*x+z*z<=r*r+1){int v=at(p+V3(x,0,z));if(v&&v>maxv)return false;if(v&&maxv==0)return false;}return true;}
  // 敷地枠: +X=右, +Z=谷側, 原点=等高線上
  M34 frame(V3 p,V3 o)const{return frameY(p,UP,o);} };
struct Arc{ std::vector<V3> p;std::vector<float> s; explicit Arc(std::vector<V3> q):p(std::move(q)){s.resize(p.size(),0);for(size_t i=1;i<p.size();i++)s[i]=s[i-1]+len(p[i]-p[i-1]);} float L()const{return s.empty()?0:s.back();} V3 at(float t)const{if(t<=0)return p[0];if(t>=L())return p.back();size_t i=std::upper_bound(s.begin(),s.end(),t)-s.begin();float u=(t-s[i-1])/std::max(s[i]-s[i-1],1e-5f);return lerp(p[i-1],p[i],u);} V3 x_(float t)const{V3 d=tan(t,12);return norm(cross(UP,V3(d.x,0,d.z)));} V3 tan(float t,float e=8)const{V3 a=at(std::max(0.f,t-e)),b=at(std::min(L(),t+e));return norm(b-a);} };
// 斜面を一定勾配でつづら折りに登る道: p0 から y1 まで。half=横の振れ幅
inline std::vector<V3> zigzag(const Relief&T,V3 p0,float y1,float half,float g,float st=3,int sg=1,V3 axisTo=V3(0,-1e9,0)){std::vector<V3> o;V3 p=T.ground(p0);V3 r0=T.right(p,40);V3 org=p;o.push_back(p);float hold=0;for(int i=0;i<4000&&p.y<y1;i++){V3 u=-T.out(p,10),r=T.right(p,10);float G=std::max(T.slope(p,8),.05f);float sn=clampf(g/G,.12f,1.f),cs=sqrtf(1-sn*sn);V3 c=org;if(axisTo.y>-1e8f){float t=sat((p.y-org.y)/std::max(y1-org.y,1.f));c=lerp(org,axisTo,t);}float lat=dot(p-c,r0);hold-=st;if(hold<=0&&((lat>half&&dot(r,r0)*sg>0)||(lat<-half&&dot(r,r0)*sg<0))){sg=-sg;hold=half*.6f;}
    V3 d=r*(cs*sg)+u*sn;V3 q=T.ground(p+norm(V3(d.x,0,d.z))*st);if(q.y<p.y-.6f&&hold<=0){sg=-sg;hold=half*.5f;}p=q;o.push_back(p);} for(int k=0;k<3;k++){auto q=o;for(size_t i=1;i+1<o.size();i++){o[i]=(q[i-1]+q[i]*2.f+q[i+1])*.25f;}}for(auto&q:o)q.y=std::max(q.y,T.H(q));return o;}
}
