// 広間の形（SDF）。座標: x右 / y上 / z手前。単位 m
#pragma once
#include "color.h"
// 尖頭アーチの2D符号付き距離（内側が負）
inline float arch2(float u,float y,float w,float spring,float c){if(y<spring)return std::fabs(u)-w;float R=w+c;float a=hypotf(u+c,y-spring)-R,b=hypotf(u-c,y-spring)-R;return std::max(a,b);}
struct Win{int axis;float at;float c;float w,spring,k;int dir;}; // axis0: x=at 面, 中心 z=c / axis2: z=at 面, 中心 x=c
static const Win WINS[4]={{0,6.15f,-2.95f,2.35f,1.55f,1.0f,1},{0,6.15f,3.05f,2.35f,1.55f,1.0f,1},{2,-7.35f,0.f,2.25f,1.45f,.9f,-1},{2,8.35f,0.f,2.25f,1.45f,.9f,1}};
static const float ZF=7.0f; // 手前の壁。奥の壁(z=-6)と向かい合わせに、同じ飾りをもつ
inline V3 mirZ(V3 p){return V3(p.x,p.y,1.f-p.z);}
inline float nave(V3 p){float y=p.y>2.3f?2.3f+(p.y-2.3f)*1.28f:p.y;return arch2(p.x,y,5.4f,2.3f,.55f);}
inline float ribbon(V3 p,const std::vector<V3>&c,float w,float th,int seg=40){ // 平たい帯（中心線 c に沿い、幅 w・厚み th）
 float best=1e9;V3 bp,bt;for(int i=0;i<seg;i++){V3 a=catmull(c,i/(float)seg),b=catmull(c,(i+1)/(float)seg);V3 ba=b-a;float h=clamp(dot(p-a,ba)/std::max(dot(ba,ba),1e-9f));V3 q=a+ba*h;float d=len(p-q);if(d<best){best=d;bp=q;bt=ba;}}
 if(best>w*2+.1f)return best-w;V3 t=norm(V3(bt.x,bt.y,0)),n(-t.y,t.x,0),d=p-bp;float u=dot(d,n),v=d.z,a=dot(d,t);float q=sdBox({u,v,0},{w,th,1},th*.34f);return std::max(q,std::fabs(a)-w*.6f);}
// 平たい帯: 面は平ら、角は小さな面取り（原画の壁龕の帯）。自分と交わる帯は t0..t1 の半分ずつ測って合わせる
inline float strap(V3 p,const std::vector<V3>&c,float w,float th,int seg,float t0=0,float t1=1){float best=1e9;V3 bp,bt;for(int i=0;i<seg;i++){V3 a=catmull(c,mix(t0,t1,i/(float)seg)),b=catmull(c,mix(t0,t1,(i+1)/(float)seg));V3 ba=b-a;float h=clamp(dot(p-a,ba)/std::max(dot(ba,ba),1e-9f));V3 q=a+ba*h;float d=len(p-q);if(d<best){best=d;bp=q;bt=ba;}}
 if(best>w*2+.1f)return best-w;V3 t=norm(V3(bt.x,bt.y,0)),n(-t.y,t.x,0),d=p-bp;float u=dot(d,n),v=d.z,a=dot(d,t);float q=sdBox({u,v,0},{w,th,1},.007f);return std::max(q,std::fabs(a)-w*.6f);}
// 柱頭: 平らな笠の下に、縦溝を彫った反り（原画の壁龕の迫元）。p.y=0 が上面
inline float capital(V3 p,float hx,float hz,float H,float g=.095f){float y=-p.y,d=sdBox(p-V3(0,-.036f,0),{hx,.036f,hz},.007f);d=std::min(d,sdBox(p-V3(0,-.088f,0),{hx-.030f,.013f,hz-.030f},.011f));float t=clamp((y-.10f)/(H-.10f)),in=.036f+g*powf(t,.62f);float bx=hx-in,bz=hz-in,X=std::fabs(p.x)-bx,Z=std::fabs(p.z)-bz;bool side=X>Z;float L=side?bz:bx,u=(side?p.z:p.x);int n=std::max(3,(int)std::lround(2*(side?hz:hx)/.062f));float s=2*L/n,ph=u/s+.5f*n;ph-=std::floor(ph);float fl=1-std::fabs(ph*2-1);fl=sqrtf(std::max(0.f,1-(1-fl)*(1-fl)));float k=sstep(.0f,.10f,t)*sstep(1.f,.93f,t);
 float b=std::min(std::max(X,Z),0.f)+hypotf(std::max(X,0.f),std::max(Z,0.f));b+=.017f*fl*k*sstep(.004f,.030f,L-std::fabs(u));b=std::max(b,std::max(.09f-y,y-H));d=std::min(d,b);return std::min(d,sdBox(p-V3(0,-H,0),{hx-g-.013f,.019f,hz-g-.013f},.017f));}
// 組紐（原画の壁龕の結び模様を画素から読んだもの）: 帯A=左右の脚を渡すアーチ / 帯B=右脚から上がって頂部で輪を描き左脚へ戻る。
// 局所座標 u=横(迫元の半幅を1), y=迫元からの高さ(頂点を1), z手前。脚は B が A に寄り添い、下端 yb まで届く
inline float knot(V3 p,float W,float H,float yb,float w,float th,float zs,bool flat=false){
 static const std::vector<V3> A0={{-.92f,0,-.5f},{-.895f,.24f,-.6f},{-.70f,.50f,-1.f},{-.42f,.685f,-.8f},{0,.745f,1.f},{.42f,.685f,-.8f},{.70f,.50f,-1.f},{.895f,.24f,-.6f},{.92f,0,-.5f}};
 static const std::vector<V3> B0={{-.66f,0,.4f},{-.60f,.20f,.6f},{-.40f,.385f,1.f},{0,.565f,.9f},{.27f,.68f,-1.f},{.315f,.80f,-.9f},{.19f,.915f,0},{0,.945f,.3f},{-.19f,.915f,0},{-.315f,.80f,-.9f},{-.27f,.68f,-1.f},{0,.565f,-1.f},{.40f,.385f,1.f},{.60f,.20f,.6f},{.66f,0,.4f}};
 auto mk=[&](const std::vector<V3>&S,bool b){std::vector<V3> r;V3 e=S.front();auto leg=[&](float sx){std::vector<V3> l;float x=std::fabs(e.x)*W;if(b&&yb<-1.5f){/* 帯の端は宙で切らず、柱の中へ差し込む */l={{sx*1.17f*W,-.66f*H,-.3f*zs},{sx*1.03f*W,-.46f*H,-.4f*zs},{sx*.81f*W,-.22f*H,.4f*zs}};}else if(b){l={{sx*.86f*W,std::max(yb-.05f,-.68f*H),-.4f*zs},{sx*.83f*W,-.42f*H,-.5f*zs},{sx*.71f*W,-.20f*H,.4f*zs}};}else{l={{sx*x,yb,-.3f*zs},{sx*x,yb*.66f,-.3f*zs},{sx*x,yb*.33f,-.4f*zs}};}return l;};
  for(auto&q:leg(-1))r.push_back(q);for(auto&q:S)r.push_back({q.x*W,q.y*H,q.z*zs});auto l=leg(1);for(int i=(int)l.size()-1;i>=0;i--)r.push_back(l[i]);return r;};
 struct K{float W,H,yb,zs;std::vector<V3> A,B;};static thread_local std::vector<K> C;K*k=nullptr;for(auto&c:C)if(c.W==W&&c.H==H&&c.yb==yb&&c.zs==zs)k=&c;if(!k){C.push_back({W,H,yb,zs,mk(A0,false),mk(B0,true)});k=&C.back();}
 if(flat)return std::min(strap(p,k->A,w,th,220),std::min(strap(p,k->B,w*.92f,th,150,0,.505f),strap(p,k->B,w*.92f,th,150,.495f,1)));
 return smin(ribbon(p,k->A,w,th,56),ribbon(p,k->B,w*.90f,th*.90f,76),.016f);}
inline float snowAir(V3 p){float d=std::max(nave(p),std::max(-6.f-p.z,p.z-ZF));
 for(int i=0;i<2;i++){const Win&w=WINS[i];d=smin(d,std::max(arch2(p.z-w.c,p.y,w.w,w.spring,w.k),std::max(-p.x,p.x-8)),.10f);}
 d=smin(d,std::max(arch2(p.x,p.y,2.25f,1.45f,.9f),std::max(p.z,-8.5f-p.z)),.10f);
 {V3 q=mirZ(p);d=smin(d,std::max(arch2(q.x,q.y,2.25f,1.45f,.9f),std::max(q.z,-8.5f-q.z)),.10f);}return d;}
inline float hallSnow(V3 p,bool detail=true){float f=-snowAir(p); // f<0 が雪の内部
 if(!detail)return f;
 /* 手彫りのゆがみ: 繰形は型で抜いた管にならないよう、ゆるく波打ち、ところどころ痩せる */const V3 p0=p;p=p+V3(vnoise(p0*.83f+V3(3.1f,0,0))-.5f,vnoise(p0*.83f+V3(0,7.7f,0))-.5f,vnoise(p0*.83f+V3(0,0,5.3f))-.5f)*.013f+V3(vnoise(p0*5.2f+V3(1.f))-.5f,vnoise(p0*5.2f+V3(9.f))-.5f,vnoise(p0*5.2f+V3(4.f))-.5f)*.0009f;/* 細かいゆがみは小さく: 大きいとアーチの輪郭が多角形に見える */
 // 横断リブ（ベイの境）
 for(float z:{-6.f+.18f,.05f,ZF-.18f}){float dn=nave(p);float r=sdBox({dn+.10f,p.z-z,0},{.24f,.26f,1},.022f);r=smin(r,sdBox({dn+.30f,p.z-z,0},{.10f,.13f,1},.016f),.02f);if(z<-5)r=std::max(r,-(p.z+6.2f));if(z>5)r=std::max(r,p.z-ZF-.2f);f=smin(f,r,.035f);}
 // 窓アーチの繰形（室内側）
 for(int i=0;i<2;i++){const Win&w=WINS[i];float a=arch2(p.z-w.c,p.y,w.w,w.spring,w.k);
  float dn=nave(p);float r=std::max(sdBox({a-.13f,dn+.02f,0},{.20f,.16f,1},.016f),-a-.10f);float zf=dn+.18f;r=smin(r,hypotf(a-.01f,zf)-.080f,.008f);r=smax(r,-(hypotf(a-.150f,(zf+.010f)*1.1f)-.042f),.007f);r=smin(r,hypotf(a-.262f,zf-.004f)-.050f,.008f);f=smin(f,r,.025f);}
 const V3 pk=p;for(int side=0;side<2;side++){p=side?mirZ(pk):pk;if(p.z>-4.4f)continue;
 {float a=arch2(p.x,p.y,2.25f,1.45f,.9f);float r=sdBox({a-.16f,p.z+5.98f,0},{.21f,.17f,1},.016f);float zf=p.z+5.81f;r=smin(r,hypotf(a-.045f,zf-.005f)-.082f,.008f);r=smax(r,-(hypotf(a-.185f,(zf-.012f)*1.1f)-.044f),.007f);r=smin(r,hypotf(a-.290f,zf+.004f)-.052f,.008f);f=smin(f,r,mix(.13f,.022f,sstep(-6.16f,-6.00f,p.z)));/* 奥の側はなだらかに抱きへつなぐ: 段が残ると、内側の面に定規で引いた白い線が走る */
  /* 柱の足元の台 */V3 b={std::fabs(p.x)-2.45f,p.y,p.z+5.9f};float pl=sdBox(b-V3(0,.10f,0),{.36f,.20f,.27f},.014f);pl=std::min(pl,sdBox(b-V3(0,.345f,0),{.315f,.035f,.235f},.026f));f=std::min(f,pl);}
 // 壁龕＋組紐（奥壁の左右）
 for(float s:{-1.f,1.f}){V3 q={p.x-s*3.93f,p.y,p.z+6.f};if(std::fabs(q.z)>1.0f||std::fabs(q.x)>2.0f||p.y>3.9f)continue;float a=arch2(q.x,q.y,.92f,1.55f,.42f);f=smax(f,-std::max(a,std::fabs(q.z)-.38f),.06f);
  float r=sdBox({a-.10f,q.z-.03f,0},{.13f,.11f,1},.012f);r=smax(r,-(hypotf(a-.115f,q.z-.148f)-.030f),.006f);f=smin(f,r,.022f);
  V3 b={std::fabs(q.x)-1.02f,q.y,q.z-.05f};float cap=sdBox(b-V3(0,.08f,0),{.185f,.18f,.17f},.012f);cap=std::min(cap,sdBox(b-V3(0,.295f,0),{.155f,.028f,.145f},.020f));
  f=std::min(f,cap);
  float sill=sdBox({q.x,q.y-.86f,q.z+.03f},{1.04f,.10f,.13f},.012f)/* 両端は細柱の中まで差し込む（柱の手前で切り口を見せない） */;f=smin(f,sill,.02f);}}
 p=p0;
 // 手彫りのゆらぎ
 f+=.013f*fbm(p*1.1f,3)+.0040f*fbm(p*5.f,2);
 return f;}
// 細かい網目で作る彫り物: 柱頭と、壁龕の組紐
inline float capsF(V3 p){float ax=std::fabs(p.x);float d=capital({ax-2.44f,p.y-1.56f,p.z+5.88f},.39f,.315f,.34f);V3 q={std::fabs(ax-3.93f)-1.02f,p.y-1.535f,p.z+5.94f};d=std::min(d,capital(q,.225f,.215f,.27f,.045f));return d+.0022f*fbm(p*6.f,2)+.0010f*fbm(p*23.f,2);}
inline float knotsF(V3 p){V3 q={std::fabs(p.x)-3.93f,p.y,p.z+6.f};if(p.x<0)q.x=-q.x;float a=arch2(q.x,q.y,.92f,1.55f,.42f);return std::max(knot({q.x,q.y-1.55f,q.z+.09f},.92f,1.27f,-.72f,.098f,.040f,.046f,true),a-.03f)+.0022f*fbm(p*6.f,2)+.0010f*fbm(p*23.f,2);}
// 床: 雪面の高さ。中央の浅い窪みと、彫刻の足元から流れ出る緩い溝（融け水の道）
static const V3 POOL(-.25f,0,.95f);
static const std::vector<V3> CH[4]={{{.10f,0,-2.75f},{.45f,0,-2.0f},{.05f,0,-1.2f},{.18f,0,-.35f},{-.10f,0,.55f}},{{-2.25f,0,-.85f},{-1.95f,0,-.15f},{-1.35f,0,.10f},{-1.0f,0,.70f},{-.55f,0,.90f}},{{2.20f,0,-.75f},{2.05f,0,.0f},{1.35f,0,.25f},{.95f,0,.80f},{.25f,0,.95f}},{{-.25f,0,1.2f},{.05f,0,1.9f},{-.25f,0,2.6f},{.10f,0,3.5f}}};
inline float chanD(float x,float z){V3 p(x,0,z);float b=1e9;for(auto&c:CH)for(int i=0;i<20;i++){V3 a=catmull(c,i/20.f),d=catmull(c,(i+1)/20.f)-a;float t=clamp(dot(p-a,d)/dot(d,d));b=std::min(b,len(p-a-d*t));}return b;}
inline float floorH0(float x,float z);
inline float floorH(float x,float z){float h=floorH0(x,z);if((z<-4.9f||z>5.9f)&&std::fabs(x)<5.4f){float d=std::max(hallSnow({x,h+.10f,z},false),0.f);float e=1e9;for(float y:{.12f,.30f})e=std::min(e,hallSnow({x,h+y,z}));d=std::max(e,0.f);h+=.044f*expf(-sqrtf(d*d+.0016f)/.155f)*(.80f+.35f*vnoise({x*2.3f,2,z*2.3f}));}return h;}
inline float floorH0(float x,float z){float h=.022f*fbm({x*.55f,3.1f,z*.55f},3)+.007f*fbm({x*2.1f,7.f,z*2.1f},2);
 float dw=std::min(std::min(5.4f-std::fabs(x),z+6.f),ZF-z);if(x>0){dw=std::max(dw,-1.f);}{const float e_=std::max(dw+.05f,0.f);h+=.30f*(.45f*expf(-e_*e_/(.20f*.20f))+.55f*expf(-e_*e_/(.42f*.42f)))*(0.8f+.5f*vnoise({x*1.7f,1,z*1.7f}));}
 float w=.02f*fbm({x*4,1,z*4},2);float d=chanD(x,z)+w,e=hypotf((x-POOL.x)/1.05f,(z-POOL.z)/.52f)+w*2; // 池までの緩い下り・溝・池
 h+=.016f*std::min(hypotf(x-POOL.x,z-POOL.z),4.f)-.02f;h-=.036f*expf(-d*d/(.115f*.115f));h-=.050f*(1-sstep(.45f,1.12f,e));
 {/* 角柱の根元に吹き寄せた雪 */float qx=std::max(std::fabs(std::fabs(x)-2.98f)-.35f,0.f),qz=std::max(std::min(std::fabs(z+4.75f),std::fabs(z-5.75f))-.35f,0.f),q=hypotf(qx,qz);if(q<1.1f)h+=.098f*expf(-(sqrtf(q*q+.0025f)-.05f)/.15f)*(.30f+.70f*vnoise({x*2.3f,5,z*2.3f})+.62f*vnoise({x*6.9f,15,z*6.9f}));}
 if(x<-3.4f){/* 左のアーケードの台の根元にも、同じ吹き寄せを置く */float qz=9;for(int i=0;i<5;i++)qz=std::min(qz,std::max(std::fabs(z+4.9f-2.5f*i)-.49f,0.f));float qx=std::max(std::fabs(x+4.62f)-.28f,0.f),q=hypotf(qx,qz);if(q<1.f)h+=.100f*expf(-(sqrtf(q*q+.0025f)-.05f)/.14f)*(.26f+.72f*vnoise({x*2.7f,9,z*2.7f})+.66f*vnoise({x*7.3f,19,z*7.3f}));}
 return h;}
