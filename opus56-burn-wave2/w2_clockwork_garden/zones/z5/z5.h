// z5.h — 区画 Z5（時計塔と宮殿）内部の共有宣言：多角形の平面から塔・宮殿の壁、蛇腹、屋根を起こす道具と、占有マップ
#pragma once
#include "garden.h"
namespace z5 {
using Poly=std::vector<vec2>;                       // 平面形。頂点は (x,z)、辺0が +z を向き、+z 側を左→右に進む向きで並べる
Poly regular(int n,float apothem); Poly rect(float hw,float hd); Poly octa(float a,float cut); Poly grow(const Poly&p,float o); // grow: 外へ o だけ太らせる
struct Side{Xf S;float L;};                         // 壁1面の枠：原点=辺の中央、+z=外向き、+y=上
std::vector<Side> sides(const Poly&p);
Mesh ring(const Poly&p,const std::vector<vec2>&prof); // 断面 (外への張り出し, 高さ) を平面形に沿って一周させる（留め継ぎ、平らな面、UVはm）
Mesh lid(const Poly&p,float y,bool up);
struct Look{Lch wall{.90f,.026f,84},trim{.93f,.020f,88},roof{.70f,.075f,300},roof2{.68f,.075f,172},accent{.62f,.09f,250};};
struct Ctx{World&W;Xf X;Look L;Bin b;Rng r;int st,mb;std::string id; // b は局所座標（石の目が局所座標に乗る）
  Ctx(World&w,const Xf&x,const Look&l,int seed,const std::string&i):W(w),X(x),L(l),r(seed),id(i){st=W.K.stone(l.wall,.70f,.36f,.05f);mb=W.K.marble(l.trim);}
  void put(int obj,const Xf&x,vec4 ia=vec4()){W.place(obj,X*x,ia);} vec4 j(float a=.12f,float moss=.05f){return vec4(r.f(-a,a),r.f(-a,a),r.f(0,moss*2),r.f());}
  void flush(){W.place(W.object(std::move(b)),X,vec4());b=Bin();} };
// 窓・開口：0 尖頭/丸アーチの格子窓 1 二連窓（小円柱と丸窓） 2 まぐさと三角破風 3 歯車の丸窓 4 細い矢狭間 5 開いたアーチ（ガラスなし） 6 扉
struct Win{int style=0;float w=1.1f,h=2.2f,sill=1.f;};
int windowProto(World&W,Win w,Lch trim,Lch wall,int glassSeed);
void storey(Ctx&c,const Poly&p,float y0,float y1,float bayW,Win w,float strip,const std::function<bool(int side,int bay)>&skip=nullptr,int altStyle=-1); // 壁1段：格間ごとに窓、隅に付け柱
void cornice(Ctx&c,const Poly&p,float y,float s,bool dentil=true); // 高さ .8s の蛇腹
void corbels(Ctx&c,const Poly&p,float y,float out,float h,float pitch);
void balcony(Ctx&c,Bin&world,const Poly&p,float y,float out);   // 持ち送りの露台と欄干（上面 y）
void quarterButtress(Ctx&c,vec3 foot,vec3 dir,float reach,float hPier,float hWall,float w); // 飛び梁：foot=外側の控え柱の足、dir=壁へ向かう水平方向
void lucarne(Ctx&c,const Xf&S,float w,float h,int roofMat);     // 屋根窓
int bellProto(World&W,float r); int doveProto(World&W,int pose); int villagerProto(World&W,int i); inline int walkerProto(World&W,int i){int k=((i%10)+10)%10;return villagerProto(W,k==8?5:k);} /* 8 番は腰かけた姿勢なので、道や広場には出さない */ int pinnacleProto(World&W,float r,float h,Lch trim,Lch roof);
int gearRose(World&W,float r,int z,int style,int look);          // 飾り歯車（浮き彫り。動かない）
Lch roofLch(int i);                                             // 桃・ミント・藤・空・薔薇・若草
struct Occ{int nx,nz;float x0,z0;std::vector<uint8_t> g;Occ();void disc(float x,float z,float r,int v=1);void seg(vec2 a,vec2 b,float hw,int v=1);bool free(float x,float z,float r)const;int at(float x,float z)const;}; // 1 m 格子の占有
extern Occ gOcc; extern std::vector<LRow> gL; const LRow*row(const std::string&k,int i); std::vector<const LRow*> rows(const std::string&k); int seedOf();
extern int gDoves; void dove(World&W,vec3 p,float yaw,int pose,float s=1); // 鳩1羽（足元 p）
struct TowerOut{vec3 base;float top,half,bal=0;vec3 dial;vec3 front;std::vector<vec3> hands;}; extern std::vector<TowerOut> gTowers;
bool inZone(float x,float z);
void buildTowers(World&W); void buildPalace(World&W); void buildRidge(World&W); void buildTown(World&W); void buildPosterns(World&W); void buildLand(World&W); void buildLife(World&W);
void prepareGround(World&W); Xf palaceXf(); void palaceGround(World&W); void townGround(World&W); int streetProp(World&W,int i);
void buildSlope(World&W); int bushProto(World&W,int i);
float azElev(vec3 p);                                           // 主カメラからの仰角(度)
}
