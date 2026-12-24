#pragma once
// 手続き増幅器の道具箱: 基本立体・回転体・スプライン掃引・カテナリ・散布・再帰分割
#include "scene.h"
#include "world.h"
struct Spline{ // 中心型 Catmull-Rom。弧長表つき
  std::vector<V3> p; bool closed=false; std::vector<float> acc; std::vector<V3> dense; 
  Spline()=default; Spline(std::vector<V3> q,bool c=false):p(std::move(q)),closed(c){build();}
  V3 raw(float t)const; void build(int sub=24); float length()const{return acc.empty()?0:acc.back();}
  V3 at(float s)const; V3 tan(float s)const; float nearest(V3 q,float*dist=nullptr)const; };
struct MB{ // メッシュ組立器。X=現在の変換, m=現在の材質
  Mesh M; M34 X; int m=0; V3 tint{1,1,1}; bool useTint=false;
  explicit MB(int mat=0):m(mat){}
  MB& mat(int k){m=k;return*this;} MB& xf(const M34&x){X=x;return*this;}
  uint32_t v(V3 p,V3 n,V2 uv);           // 局所→変換して頂点追加
  void tri(uint32_t a,uint32_t b,uint32_t c); void quadI(uint32_t a,uint32_t b,uint32_t c,uint32_t d){tri(a,b,c);tri(a,c,d);} 
  void quad(V3 a,V3 b,V3 c,V3 d);         // 平面四角形(反時計回り), UVは実寸
  void poly(const std::vector<V3>&p);     // 凸多角形
  void box(V3 c,V3 size,float bevel=0);   // 中心c・全寸size。bevel>0で面取り(見た目が良くなる。0.5〜3cmが目安)
  void cyl(V3 a,V3 b,float r0,float r1,int seg=16,bool caps=true); // 円柱・円錐台
  void sphere(V3 c,float r,int seg=16,V3 sc=V3(1,1,1));
  void lathe(const std::vector<V2>&prof,int seg=32,float a0=0,float a1=TAU,bool smooth=true); // prof=(半径,高さ) 下から上へ。Y軸回転体
  void torus(V3 c,V3 axis,float R,float r,int seg=32,int sides=10,float a0=0,float a1=TAU);
  void tube(const std::vector<V3>&path,float r,int sides=8,bool caps=true); // 折れ線に沿う管
  void tubeR(const std::vector<V3>&path,const std::vector<float>&r,int sides=8,bool caps=true);
  // 断面掃引: sec=(横,上)の折れ線。path上の各点に上方向up基準の枠を立てる。closedSec=断面が閉じている
  void sweep(const std::vector<V3>&path,const std::vector<V2>&sec,bool closedSec,V3 up=V3(0,1,0),bool caps=true,bool smoothLong=true);
  void extrude(const std::vector<V2>&poly,float depth,float bevel=0); // XY平面の多角形を+Zへ押し出し（凹多角形可・耳切り）
  void arch(float w,float h,float rise,float thick,float depth,int seg=16); // 原点=足元中央。アーチ額縁(XY面, 奥行+-depth/2)
  void append(const Mesh&o,const M34&x,int overrideMat=-1);
  void curve(const std::vector<V3>&p,const std::vector<float>&r,float rnd=0); // 太さ付き曲線(毛・綱・ケーブル)
  void curve(const std::vector<V3>&p,float r,float rnd=0){curve(p,std::vector<float>(p.size(),r),rnd);} 
  void ball(V3 c,float r);                 // Embree球(電球など軽い球)
  void displace(const std::function<V3(V3,V3)>&f); // (位置,法線)->新位置。後で法線再計算
  void recalcNormals(float creaseDeg=60);
  Mesh done(){return std::move(M);} };
std::vector<V3> catenary(V3 a,V3 b,float sag,int n=16);
std::vector<V3> resample(const Spline&s,float step);
std::vector<V2> circleSec(float r,int n,float ox=0,float oy=0); std::vector<V2> rectSec(float w,float h,float ox=0,float oy=0);
// レイキャスト散布: 既に置いたインスタンス [i0,i1) に対する交差（Embree小シーン）
struct Caster{ void*impl=nullptr; Caster(const Scene&S,int i0,int i1); ~Caster(); Caster(const Caster&)=delete; bool hit(V3 o,V3 d,float tmax,V3&p,V3&n,int&mat)const; bool down(float x,float z,float y0,V3&p,V3&n)const{int m;return hit({x,y0,z},{0,-1,0},1e5f,p,n,m);} };
// 平面上のポアソン円盤風散布（棄却法）。accept(x,z)->確率0..1
std::vector<V2> poisson(Rng&r,V2 lo,V2 hi,float dmin,int tries,const std::function<float(float,float)>&accept);
// 再帰分割: 矩形を規則的に割って区画を返す（街区・ファサード文法の素）
struct Rect{float x0,y0,x1,y1;int depth;float w()const{return x1-x0;}float h()const{return y1-y0;}V2 c()const{return{(x0+x1)/2,(y0+y1)/2};}};
void splitRect(Rng&r,Rect q,float minSize,float gap,std::vector<Rect>&out,float irregular=.25f);
// 共用小物（各区画で使ってよい。返り値は mesh id、使い回してインスタンスにする）
struct Props{ int lampPost,lantern,bench,crate,barrel,rock[6],pine[4],tree[4],bush[3],house[8],flagpole,ladder,fence2m,sack,bird; };
const Props& props(Scene&S); // 初回呼出しで作成
void lampAt(Scene&S,V3 p,float r,V3 col,float I,bool vol=false); // 発光球＋灯
void ropeLights(Scene&S,V3 a,V3 b,float sag,int n,V3 col,float I); // 電飾の綱
// 建物文法: 幅w奥行d高さh、階数、屋根種(0切妻 1寄棟 2平 3尖塔)。原点=底面中央、正面=+Z。窓は一部点灯
Mesh buildHouse(Scene&S,Rng&r,float w,float d,float h,int floors,int roof,int wallMat,int roofMat,float litProb);
// 区画の登録（各 zones/zN_*/zone.cpp で ZONE(n,"名"){...} と書く。S,W,R が使える）
struct ZoneReg{int n;const char*name;void(*fn)(Scene&,const World&,Rng&);ZoneReg*next;static ZoneReg*head;ZoneReg(int a,const char*b,void(*f)(Scene&,const World&,Rng&)):n(a),name(b),fn(f),next(head){head=this;}};
#define ZONE(n,nm) static void zoneBuild##n(Scene&S,const World&W,Rng&R); static ZoneReg zoneReg##n(n,nm,zoneBuild##n); static void zoneBuild##n(Scene&S,const World&W,Rng&R)
