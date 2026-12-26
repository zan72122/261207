// プリンセスの体の「場」。長さは頭部だけ cm（頭の局所座標）、体は m。
// 顔はガウス形の筆（足す・削る）で彫る。数値はすべて解剖の寸法として読めるようにしてある。
#pragma once
#include "gs.h"
inline float ell(V3 p,V3 c,V3 r){V3 q=p-c;float a=len(q/r),b=len(q/(r*r));return b<1e-9f?-min(r.x,min(r.y,r.z)):a*(a-1)/b;}
inline float cone(V3 p,V3 a,V3 b,float ra,float rb){V3 d=b-a;float t=sat(dot(p-a,d)/dot(d,d));return len(p-a-d*t)-mix(ra,rb,t);}
inline float br(V3 p,V3 c,V3 s,float a){V3 q=(p-c)/s;float d=dot(q,q);return d>18?0:a*std::exp(-.5f*d);}
struct Eye{float cx=3.07f,cy=-.05f,cz=6.38f,R=1.92f; float x0=1.43f,y0=-.26f,x1=4.70f,y1=.20f;};
const Eye EY;
inline float lidU(float x){float t=(x-EY.x0)/(EY.x1-EY.x0);if(t<=0||t>=1)return mix(EY.y0,EY.y1,sat(t));float s=std::pow(4*t*(1-t),.70f)*(1+.16f*(.5f-t));return mix(EY.y0,EY.y1,t)+.575f*s;}
inline float lidL(float x){float t=(x-EY.x0)/(EY.x1-EY.x0);if(t<=0||t>=1)return mix(EY.y0,EY.y1,sat(t));float s=std::pow(4*t*(1-t),.85f)*(1+.22f*(t-.5f));return mix(EY.y0,EY.y1,t)-.510f*s;}
// 口：上唇の山・合わせ目・下唇の縁（x は左右対称、口角はわずかに上がる）
const float MW=2.12f;
inline float squash(float y){return y<-1?-1+(y+1)/.890f:y;} // 顔の下半分を詰める（若い女性の比率）
inline float lipM(float x){float t=x/MW;return -6.56f+.36f*t*t*t*t+.035f*std::cos(t*PI*1.6f)-.02f*0;}
inline float lipU(float x){float t=min(x/MW,1.f);float b=-5.74f-.13f*gaus(x,.24f)-.03f*sq(x-.45f);return mix(b,-6.29f,std::pow(t,2.3f));}
inline float lipLo(float x){float t=min(x/MW,1.f);return mix(-7.50f,-6.34f,std::pow(t,2.7f));}
inline V3 NECKL{0,-17.f,-3.4f}; // 首の付け根（頭の局所座標）。姿勢から決める
inline float headSDF(V3 p){p.y=p.y>-13?squash(p.y):p.y-1.483f;float ax=std::fabs(p.x);V3 q(ax,p.y,p.z);
 float d=ell(q,{0,3.3f,-.7f},{7.0f,7.75f,8.9f});
 d=smin(d,ell(q,{0,2.6f,2.3f},{6.15f,6.3f,6.75f}),1.6f);
 d=smin(d,ell(q,{0,-2.7f,3.1f},{5.78f,7.3f,6.05f}),1.8f);
 d=smin(d,cone(q,{3.70f,-4.7f,1.0f},{.80f,-9.62f,6.7f},1.10f,.95f),2.3f);
 d=smin(d,ell(q,{0,-9.38f,6.40f},{1.12f,1.02f,1.40f}),2.6f);
 // 大きな面
 d-=br(q,{4.95f,-1.75f,6.1f},{1.5f,1.25f,1.9f},.22f);     // 頬骨
 d-=br(q,{3.30f,-3.45f,8.2f},{1.45f,1.25f,1.4f},.26f);    // 頬の丸み
 d+=br(q,{4.6f,-6.5f,5.4f},{1.5f,1.6f,2.0f},.04f);       // 頬の下のくぼみ
 d+=br(q,{6.7f,2.2f,5.2f},{1.1f,1.8f,2.0f},.04f);         // こめかみ
 d+=br(q,{3.10f,.62f,9.0f},{1.50f,.75f,1.5f},.56f);        // 眼窩
 d+=br(q,{1.50f,.25f,9.2f},{.50f,.70f,.9f},.36f);         // 目頭の奥
 d-=br(q,{2.7f,1.95f,8.7f},{1.7f,.60f,1.0f},.09f);        // 眉の丘
 d-=br(q,{0,-6.5f,8.9f},{1.9f,1.35f,1.4f},.62f);          // 口元のふくらみ
 d-=br(q,{3.2f,-1.75f,8.3f},{1.5f,.60f,1.2f},.20f);       // 目の下を頬へつなぐ
 d+=br(q,{0,.75f,9.2f},{.8f,.8f,1.0f},.10f);               // 鼻の付け根
 d-=br(q,{2.55f,-8.6f,6.6f},{1.25f,1.15f,1.4f},.34f);       // 顎の横をつなぐ
 // 鼻
 float n=cone(q,{0,.95f,8.30f},{0,-2.80f,10.26f},.40f,.40f);
 d=smin(d,n,1.25f);
 d=smin(d,ell(q,{0,-3.02f,10.26f},{.72f,.58f,.64f}),.70f);
 d=smin(d,cone(q,{.34f,-3.02f,10.02f},{1.02f,-3.52f,9.05f},.40f,.42f),.62f);
 d=smin(d,cone(q,{0,-3.35f,10.22f},{0,-3.98f,9.20f},.24f,.30f),.45f);
 d=smax(d,-ell(V3(q.x+.22f*(q.z-9.7f),q.y-.25f*(q.z-9.7f),q.z),{.50f,-3.84f,9.66f},{.23f,.34f,.46f}),.12f); // 鼻孔
 d+=br(q,{1.52f,-3.45f,9.15f},{.22f,.46f,.50f},.12f);     // 小鼻の溝
 // 人中・唇
 d+=br(q,{0,-5.32f,10.2f},{.17f,.36f,.7f},.10f); d-=br(q,{.36f,-5.40f,10.2f},{.12f,.36f,.7f},.045f);
 {float x=ax,ym=lipM(x),yu=lipU(x),yl=lipLo(x);float t=sat(x/MW);float fall=1-t*t*t;if(p.z>6&&p.y>-9&&p.y<-4.5f&&x<3.4f){
   float hu=max(yu-ym,.05f),hl=max(ym-yl,.05f);
   float u=(p.y-ym)/hu,l=(ym-p.y)/hl;
   float U=u>-.3f&&u<1.7f?std::exp(-.5f*sq((u-.44f)/.36f)):0,Lw=l>-.3f&&l<1.8f?std::exp(-.5f*sq((l-.50f)/.36f)):0;
   d-=(.30f+.06f*gaus(x,.35f))*U*fall*(.55f+.45f*fall); d-=(.36f-.03f*gaus(x,.25f))*Lw*fall;
   d-=.030f*std::exp(-.5f*sq((p.y-yu-.02f)/.070f))*fall*(1-sstep(.55f,.9f,t));   // 唇の縁の細い光の土手
   float in=x<MW+.12f?1:std::exp(-sq((x-MW-.12f)/.12f)); in*=1-sstep(.80f,1.04f,t);d+=.25f*std::exp(-.5f*sq((p.y-ym)/.075f))*in*(.35f+.65f*fall); d+=.12f*std::exp(-.5f*sq((p.y-ym)/.16f))*in*fall;}
  d+=br(q,{MW+.10f,-6.38f,8.7f},{.30f,.30f,.6f},.10f); d-=br(q,{MW+.62f,-6.5f,8.3f},{.34f,.6f,.7f},.08f);}
 d+=br(q,{0,-8.35f,9.6f},{1.35f,.42f,.75f},.17f);          // 下唇の下
 // 首
 d=smin(d,cone(V3(p.x,p.y,p.z),{0,-6.5f,-1.2f},NECKL,4.45f,4.75f),1.3f);
 // 耳：髪の下に少しだけのぞく
 {V3 e=q-V3(6.55f,-1.5f,-.3f);V3 a(e.x*.97f+e.z*.24f,e.y-.12f*e.z,-e.x*.24f+e.z*.97f);float o=ell(a,V3(0,0,-.35f),{.36f,2.30f,1.25f});o=max(o,-ell(a,V3(.62f,.15f,-.25f),{.36f,1.62f,.72f}));o=smin(o,ell(a,V3(.14f,-2.0f,.22f),{.36f,.60f,.50f}),.4f);d=smin(d,o,.35f);}
 // まぶた：眼球より一回り大きい球の殻を、アーモンド形に開く
 {V3 c(EY.cx,EY.cy,EY.cz);float r=len(q-c);float lid=r-(EY.R+.135f);d=smin(d,lid,.55f);
  if(p.z>EY.cz-.3f&&ax>1.0f&&ax<5.6f){float yu=lidU(ax),yl=lidL(ax);
   d+=.085f*std::exp(-.5f*sq((p.y-yu-.38f-.05f*sat((ax-2.2f)/2))/.065f))*sstep(1.7f,2.3f,ax)*(1-sstep(4.7f,5.3f,ax)); // 二重の線
   d-=.022f*std::exp(-.5f*sq((p.y-yl+.20f)/.13f))*sstep(1.9f,2.7f,ax)*(1-sstep(4.1f,4.8f,ax)); // 涙袋
   float a=max(p.y-yu,yl-p.y);a=max(a,max(EY.x0-ax,ax-EY.x1));d=smax(d,-a*.92f,.085f);}}
 return d;}
struct Pose{V3 hc{.0f,1.578f,.012f};M3 hr;V3 toW(V3 l)const{return hc+hr*(l*.01f);}V3 toL(V3 w)const{V3 d=(w-hc)*100.f;return{dot(d,hr.x),dot(d,hr.y),dot(d,hr.z)};}};
const V3 NECKW(0,1.432f,-.030f);
inline Pose thePose(){Pose P;P.hr=euler(.065f,-.49f,.095f);NECKL=P.toL(NECKW);return P;}
// ---- 胴・腕・手（世界座標 m）----
struct Arm{V3 S,E,W;M3 H;};  // H: x=親指側 y=指の向き z=手のひらの法線
inline Arm armR(){Arm a{{-.144f,1.370f,-.012f},{-.258f,1.142f,.030f},{-.318f,1.246f,.244f},{}};V3 y=nrm(V3(-.30f,.16f,1.f)),z=nrm(V3(.20f,1.f,-.06f));z=nrm(z-y*dot(y,z));a.H={cross(y,z),y,z};return a;}
inline Arm armL(){Arm a{{.144f,1.370f,-.012f},{.278f,1.142f,-.050f},{.312f,.915f,.052f},{}};V3 y=nrm(V3(.02f,-.93f,.36f)),z=nrm(V3(-1.f,-.05f,-.10f));z=nrm(z-y*dot(y,z));V3 x=cross(y,z)*-1.f;a.H={x,y,z};return a;}
struct Finger{V3 j[5];float r[4];};
inline vector<Finger> fingers(bool left){vector<Finger> F;const float PIk=PI/180;
 V3 mcp[4]={{2.45f,8.75f,0},{.72f,9.10f,.12f},{-.95f,8.72f,.08f},{-2.45f,7.95f,-.12f}};float L[4][3]={{4.0f,2.35f,2.0f},{4.45f,2.75f,2.1f},{4.15f,2.55f,2.1f},{3.25f,1.95f,1.85f}};
 float cR[4][3]={{6,14,10},{12,18,12},{19,22,14},{24,24,15}},cL[4][3]={{46,52,28},{42,50,28},{34,42,24},{24,32,20}};float spR[4]={.09f,.01f,-.07f,-.20f},spL[4]={.03f,0,-.03f,-.10f};
 for(int i=0;i<4;i++){Finger f;f.j[0]=V3(mcp[i].x*.45f,1.2f,0);f.j[1]=mcp[i];float a=0;V3 p=mcp[i];for(int k=0;k<3;k++){a+=(left?cL:cR)[i][k]*PIk;V3 d(std::sin(left?spL[i]:spR[i])*std::cos(a),std::cos(left?spL[i]:spR[i])*std::cos(a),std::sin(a));p+=d*L[i][k];f.j[k+2]=p;}float rr[4]={.82f,.69f,.610f,.49f};float s=i==3?.86f:1;for(int k=0;k<4;k++)f.r[k]=rr[k]*s;F.push_back(f);}
 Finger t;if(left){t.j[0]={1.6f,1.6f,.6f};t.j[1]={3.3f,4.6f,2.2f};t.j[2]={3.7f,7.3f,3.6f};t.j[3]={3.4f,9.4f,4.8f};}else{t.j[0]={1.6f,1.6f,.4f};t.j[1]={3.9f,4.7f,1.0f};t.j[2]={5.2f,7.5f,1.5f};t.j[3]={5.9f,9.8f,2.2f};}t.j[4]=t.j[3];t.r[0]=1.18f;t.r[1]=.90f;t.r[2]=.80f;t.r[3]=.62f;F.push_back(t);return F;}
inline float handSDF(V3 p,const vector<Finger>&F){ // cm・手の局所座標
 float palm=1e9f;for(int i=0;i<4;i++)palm=smin(palm,cone(p,F[i].j[0],F[i].j[1],1.22f,.90f),1.0f);palm=smin(palm,ell(p,{1.9f,3.5f,.75f},{1.25f,2.4f,1.05f}),.7f);palm=smin(palm,ell(p,{-1.9f,3.4f,.55f},{1.0f,2.6f,.95f}),.7f);
 palm=smin(palm,cone(p,{0,-3.f,-.05f},{0,1.8f,0},1.78f,1.75f),1.4f);palm+=br(p,{.3f,6.0f,1.4f},{1.5f,1.8f,.8f},.28f);float d=palm;
 for(int i=0;i<4;i++){float f=1e9f;for(int k=1;k<4;k++)f=smin(f,cone(p,F[i].j[k],F[i].j[k+1],F[i].r[k-1],F[i].r[k]),.12f);for(int k=2;k<4;k++)f-=br(p,F[i].j[k],V3(.6f),.045f);d=smin(d,f,.42f);}
 const Finger&t=F[4];float h=1e9f;for(int k=0;k<3;k++)h=smin(h,cone(p,t.j[k],t.j[k+1],t.r[k],t.r[k+1]),.2f);return smin(d,h,.75f);}
const Arm AR=armR(),AL=armL();const vector<Finger> FR=fingers(false),FL=fingers(true);const float HS=.0095f;
inline V3 toHand(const Arm&A,V3 w){V3 d=(w-A.W)/HS;return{dot(d,A.H.x),dot(d,A.H.y),dot(d,A.H.z)};} inline V3 fromHand(const Arm&A,V3 l){return A.W+A.H*(l*HS);}
inline float armSDF(V3 p,const Arm&A,const vector<Finger>&F){float d=cone(p,A.S,A.E,.0368f,.0255f);V3 fa=nrm(A.W-A.E),ua=nrm(A.S-A.E),m=mix(A.E,A.W,.27f);float f=smin(cone(p,A.E,m,.0245f,.0260f),cone(p,m,A.W,.0260f,.0166f),.02f);d=smin(d,f,.016f);d=smin(d,len(p-(A.E-nrm(fa+ua)*.0105f))-.0165f,.012f);{V3 q=mix(A.E,A.W,.90f)-A.H.z*.010f+A.H.x*(dot(fa,A.H.y)>0?-.012f:-.012f);d=smin(d,len(p-q)-.0085f,.010f);}if(len(p-A.W)<.24f)d=smin(d,handSDF(toHand(A,p),F)*HS,.018f);return d;}
inline float torsoSDF(V3 p){V3 q(std::fabs(p.x),p.y,p.z);float d=ell(q,{0,1.215f,-.012f},{.121f,.175f,.086f});
 d=smin(d,cone(q,{0,1.355f,-.018f},{.112f,1.366f,-.018f},.064f,.044f),.06f);d=smin(d,cone(q,{.022f,1.452f,-.040f},{.128f,1.388f,-.022f},.034f,.030f),.045f);
 d=smin(d,ell(q,{0,1.055f,-.004f},{.104f,.15f,.077f}),.05f);d=smin(d,ell(q,{0,.92f,-.012f},{.156f,.14f,.112f}),.06f);
 d=smin(d,ell(q,{.058f,1.238f,.040f},{.060f,.068f,.048f}),.050f);
 d=smin(d,cone(q,{.020f,1.400f,.032f},{.130f,1.414f,.000f},.0002f,.0030f),.030f);d+=br(q,{0,1.412f,.046f},{.013f,.014f,.02f},.009f);d+=br(q,{.075f,1.425f,.020f},{.035f,.012f,.02f},.003f);return d;}
inline float bodySDF(V3 p,const Pose&P){float d=torsoSDF(p);d=smin(d,armSDF(p,p.x<0?AR:AL,p.x<0?FR:FL),.030f);if(p.y>1.36f)d=smin(d,cone(p,P.toW({0,-6.5f,-1.2f}),NECKW,.0445f,.0475f),.036f);return d;}
