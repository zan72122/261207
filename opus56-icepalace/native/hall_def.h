// 広間の形（SDF）。座標: x右 / y上 / z手前。単位 m
#pragma once
#include "color.h"
// 尖頭アーチの2D符号付き距離（内側が負）
inline float arch2(float u,float y,float w,float spring,float c){if(y<spring)return std::fabs(u)-w;float R=w+c;float a=hypotf(u+c,y-spring)-R,b=hypotf(u-c,y-spring)-R;return std::max(a,b);}
struct Win{int axis;float at;float c;float w,spring,k;int dir;}; // axis0: x=at 面, 中心 z=c / axis2: z=at 面, 中心 x=c
static const Win WINS[4]={{0,6.15f,-2.95f,2.35f,1.55f,1.0f,1},{0,6.15f,3.05f,2.35f,1.55f,1.0f,1},{2,-7.35f,0.f,2.25f,1.45f,.9f,-1},{2,9.6f,0.f,2.2f,1.6f,1.0f,1}};
inline float nave(V3 p){float y=p.y>2.3f?2.3f+(p.y-2.3f)*1.28f:p.y;return arch2(p.x,y,5.4f,2.3f,.55f);}
inline float ribbon(V3 p,const std::vector<V3>&c,float w,float th,int seg=40){ // 平たい帯（中心線 c に沿い、幅 w・厚み th）
 float best=1e9;V3 bp,bt;for(int i=0;i<seg;i++){V3 a=catmull(c,i/(float)seg),b=catmull(c,(i+1)/(float)seg);V3 ba=b-a;float h=clamp(dot(p-a,ba)/std::max(dot(ba,ba),1e-9f));V3 q=a+ba*h;float d=len(p-q);if(d<best){best=d;bp=q;bt=ba;}}
 if(best>w*2+.1f)return best-w;V3 t=norm(V3(bt.x,bt.y,0)),n(-t.y,t.x,0),d=p-bp;float u=dot(d,n),v=d.z,a=dot(d,t);float q=sdBox({u,v,0},{w,th,1},th*.34f);return std::max(q,std::fabs(a)-w*.6f);}
// 組紐レリーフ（原画の壁龕の結び模様）: 局所座標 u,y,z（z手前）
inline float knot(V3 p,float s){static const std::vector<V3> A={{-.80f,.86f,.02f},{-.80f,1.35f,.02f},{-.80f,1.78f,.03f},{-.62f,2.15f,.05f},{-.30f,2.38f,.02f},{.05f,2.40f,-.02f},{.27f,2.58f,.03f},{.20f,2.83f,.05f},{-.02f,2.90f,.0f},{-.24f,2.80f,-.03f},{-.26f,2.57f,.05f},{-.02f,2.40f,.05f},{.32f,2.38f,-.02f},{.62f,2.15f,.05f},{.80f,1.78f,.03f},{.80f,1.35f,.02f},{.80f,.86f,.02f}};
 static const std::vector<V3> B={{-.55f,.86f,-.04f},{-.56f,1.25f,-.04f},{-.58f,1.6f,-.02f},{-.45f,1.95f,.04f},{-.15f,2.2f,.05f},{.12f,2.12f,.0f},{.45f,1.95f,-.03f},{.58f,1.6f,-.02f},{.56f,1.25f,-.04f},{.55f,.86f,-.04f}};
 V3 q=p/s;return std::min(ribbon(q,A,.105f,.075f,64),ribbon(q,B,.085f,.07f,40))*s;}
inline float snowAir(V3 p){float d=std::max(nave(p),std::max(-6.f-p.z,p.z-9.6f));
 for(int i=0;i<2;i++){const Win&w=WINS[i];d=smin(d,std::max(arch2(p.z-w.c,p.y,w.w,w.spring,w.k),std::max(-p.x,p.x-8)),.10f);}
 d=smin(d,std::max(arch2(p.x,p.y,2.25f,1.45f,.9f),std::max(p.z,-8.5f-p.z)),.10f);
 d=std::min(d,std::max(arch2(p.x,p.y,2.2f,1.6f,1.f),std::max(-p.z,p.z-11.f)));return d;}
inline float hallSnow(V3 p,bool detail=true){float f=-snowAir(p); // f<0 が雪の内部
 if(!detail)return f;
 // 横断リブ（ベイの境）
 for(float z:{-6.f+.18f,.05f,6.1f}){float dn=nave(p);float r=sdBox({dn+.10f,p.z-z,0},{.24f,.26f,1},.022f);r=smin(r,sdBox({dn+.30f,p.z-z,0},{.10f,.13f,1},.016f),.02f);if(z<-5)r=std::max(r,-(p.z+6.2f));f=smin(f,r,.035f);}
 // 窓アーチの繰形（室内側）
 for(int i=0;i<2;i++){const Win&w=WINS[i];float a=arch2(p.z-w.c,p.y,w.w,w.spring,w.k);
  float dn=nave(p);float r=std::max(sdBox({a-.13f,dn+.02f,0},{.20f,.16f,1},.016f),-a-.10f);float zf=dn+.18f;r=smin(r,hypotf(a-.01f,zf)-.080f,.008f);r=smax(r,-(hypotf(a-.150f,(zf+.010f)*1.1f)-.042f),.007f);r=smin(r,hypotf(a-.262f,zf-.004f)-.050f,.008f);f=smin(f,r,.025f);}
 {float a=arch2(p.x,p.y,2.25f,1.45f,.9f);float r=sdBox({a-.16f,p.z+5.98f,0},{.21f,.17f,1},.016f);float zf=p.z+5.81f;r=smin(r,hypotf(a-.045f,zf-.005f)-.082f,.008f);r=smax(r,-(hypotf(a-.185f,(zf-.012f)*1.1f)-.044f),.007f);r=smin(r,hypotf(a-.290f,zf+.004f)-.052f,.008f);f=smin(f,r,.022f);
  float cap=sdBox({std::fabs(p.x)-2.45f,p.y-1.42f,p.z+5.9f},{.34f,.13f,.26f},.014f);cap=std::min(cap,sdBox({std::fabs(p.x)-2.45f,p.y-1.26f,p.z+5.92f},{.27f,.07f,.21f},.014f));f=smin(f,cap,.02f);}
 // 壁龕＋組紐（奥壁の左右）
 for(float s:{-1.f,1.f}){V3 q={p.x-s*3.93f,p.y,p.z+6.f};float a=arch2(q.x,q.y,.92f,1.55f,.42f);f=smax(f,-std::max(a,std::fabs(q.z)-.38f),.06f);
  float r=sdBox({a-.10f,q.z-.03f,0},{.13f,.11f,1},.012f);r=smax(r,-(hypotf(a-.115f,q.z-.148f)-.030f),.006f);f=smin(f,r,.022f);f=smin(f,std::max(knot({q.x,q.y+.02f,q.z+.12f},.98f),a-.02f),.03f);
  float cap=sdBox({std::fabs(q.x)-1.02f,q.y-1.45f,q.z-.06f},{.17f,.075f,.16f},.010f);cap=std::min(cap,sdBox({std::fabs(q.x)-1.02f,q.y-1.33f,q.z-.05f},{.13f,.05f,.13f},.010f));
  float dent=sdBox({fmodf(std::fabs(q.x)-1.02f+5.f,.055f)-.0275f,q.y-1.385f,q.z-.19f},{.016f,.03f,.02f},.006f);cap=std::min(cap,std::max(dent,std::fabs(std::fabs(q.x)-1.02f)-.15f));f=smin(f,cap,.02f);
  float sill=sdBox({q.x,q.y-.86f,q.z-.02f},{1.0f,.10f,.17f},.012f);f=smin(f,sill,.02f);}
 // 手彫りのゆらぎ
 f+=.013f*fbm(p*1.1f,3)+.0028f*fbm(p*5.f,2);
 return f;}
// 床: 雪面の高さ。中央の浅い窪みと、彫刻の足元から流れ出る緩い溝（融け水の道）
static const V3 POOL(-.25f,0,.95f);
static const std::vector<V3> CH[4]={{{.10f,0,-2.75f},{.45f,0,-2.0f},{.05f,0,-1.2f},{.18f,0,-.35f},{-.10f,0,.55f}},{{-2.25f,0,-.85f},{-1.95f,0,-.15f},{-1.35f,0,.10f},{-1.0f,0,.70f},{-.55f,0,.90f}},{{2.20f,0,-.75f},{2.05f,0,.0f},{1.35f,0,.25f},{.95f,0,.80f},{.25f,0,.95f}},{{-.25f,0,1.2f},{.05f,0,1.9f},{-.25f,0,2.6f},{.10f,0,3.5f}}};
inline float chanD(float x,float z){V3 p(x,0,z);float b=1e9;for(auto&c:CH)for(int i=0;i<20;i++){V3 a=catmull(c,i/20.f),d=catmull(c,(i+1)/20.f)-a;float t=clamp(dot(p-a,d)/dot(d,d));b=std::min(b,len(p-a-d*t));}return b;}
inline float floorH(float x,float z){float h=.022f*fbm({x*.55f,3.1f,z*.55f},3)+.007f*fbm({x*2.1f,7.f,z*2.1f},2);
 float dw=std::min(5.4f-std::fabs(x),z+6.f);if(x>0){dw=std::max(dw,-1.f);}h+=.30f*expf(-std::max(dw+.05f,0.f)/.20f)*(0.8f+.5f*vnoise({x*1.7f,1,z*1.7f}));
 float w=.02f*fbm({x*4,1,z*4},2);float d=chanD(x,z)+w,e=hypotf((x-POOL.x)/1.05f,(z-POOL.z)/.52f)+w*2; // 池までの緩い下り・溝・池
 h+=.016f*std::min(hypotf(x-POOL.x,z-POOL.z),4.f)-.02f;h-=.036f*expf(-d*d/(.115f*.115f));h-=.050f*(1-sstep(.45f,1.12f,e));
 return h;}
