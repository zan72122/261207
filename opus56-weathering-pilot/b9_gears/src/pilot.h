// pilot.h — B9 の歯車群と時計機構を「形はそのまま・材質だけ」作り直すパイロットの共通定義
#pragma once
#include "world.h"
#include "bsdf.h"
#include <string>
#include <vector>
#include <array>
#include <embree4/rtcore.h>
// 材質の種類（0..6 は B9 の look 番号と同じ。GILT/STEEL は B9 の gold()/metal()）
enum Cls{BRASS=0,BLUED=1,COPPER=2,PAINTED=3,BRONZE=4,ENAMEL=5,GILT=6,STEEL=7};
enum Layer:unsigned{L_EDGE=1,L_CAVITY=2,L_DUST=4,L_ROUGH=8,L_HUE=16,L_OXIDE=32,L_BEVEL=64,L_ALL=127}; // a b c d e f ＋ 丸めた角の法線
struct Piece {                       // 1部品＝B9 の Geo 1つ（位置・法線・番号は B9 のまま。触らない）
  std::string name; std::shared_ptr<Geo> geo; int inst=-1,slot=0; Xf X,inv; vec4 ia; int origMat=-1; Cls cls=BRASS; int set=0,group=0; float sc=1,dens=1,sectorR=0;
  vec3 S=vec3(1); /*物体座標1単位の長さ[m]。軸だけ (r,L,r)*/ vec3 Xc[3]; /*回転だけの列*/ std::shared_ptr<Geo> src; uint64_t hash0=0; /*B9 の元の形と、選んだ時点の指紋*/ std::vector<std::array<vec2,3>> uv; std::vector<vec3> tu; };   // 三角形ごと3隅の UV（頂点は分割しない）と接線（物体座標）
struct Chart { int piece; std::vector<uint32_t> tri; vec3 n,u,v; vec2 lo,hi,tx=vec2(0,0); /*1画素の長さ[m] u,v*/ float dens=1; bool strip=false; /*長い軸：u 方向に周期で繰り返す帯*/ int x=0,y=0,w=0,h=0; };
struct Tex { int res=0; bool srgb=false,wrapV=false; std::vector<std::vector<uint32_t>> mip; vec4 at(int l,int x,int y)const; vec4 get(vec2 uv,float lod)const; };
struct TexSet { std::string name; int res=0; float texel=0; std::vector<Chart> charts;
  std::vector<int> owner; std::vector<uint32_t> tri; std::vector<vec2> bc;          // 画素 -> 図版・三角形・重心座標（v1,v2）
  std::vector<float> aoS,aoL,up,edge,cave,drip,dripS,curv; std::vector<vec2> bend;      // 幾何マスク
  Tex alb,nrm,orm; };
struct Emitter { vec3 p; float r; int group; float seed; int cls; };
struct Group { std::string name; int shaft=-1; vec3 p,a; double w=0; };
struct Pilot { World W; std::vector<Piece> P; std::vector<TexSet> T; std::vector<Group> G; std::vector<Emitter> E; std::vector<TexSet> D; /*細部の3枚組 0=turned 1=coat 2=crust*/ float detailTile=.8f,stripPeriod=24.f; int mode=0; bool detail=true; unsigned layers=L_ALL; };
extern Pilot*gP;
struct TexIn { const Piece*pc; vec3 po,no,pw,nw,g; /*g: 重力の向き（物体座標）*/ vec4 A; float aoS,aoL,up,edge,cave,drip,dripS,curv,texel; vec3 tu; };
struct TexOut { vec3 base; float rough,metal,h,crust=0; float m[6]; };
inline vec3 mulv(vec3 a,vec3 b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
inline vec3 divv(vec3 a,vec3 b){return {a.x/b.x,a.y/b.y,a.z/b.z};}
inline vec3 toW(const Piece&p,vec3 v){return p.Xc[0]*v.x+p.Xc[1]*v.y+p.Xc[2]*v.z;} // 長さ[m]の物体座標 -> 世界（回転のみ）
// 面の本当の向き：B9 の陰影法線が面から 37° 以上ずれている所（かさ歯車の端面など）は、三角形の向きを使う
inline vec3 trueN(vec3 n,vec3 a,vec3 b,vec3 c){vec3 k=cross(b-a,c-a);if(length2(k)<1e-18f)return n;k=normalize(k);float d=dot(k,n);if(d<0){k=-k;d=-d;}return d<.8f?k:n;}
void selectPieces(Pilot&K);
uint64_t geoHash(const Geo&g);
bool checkGeometry(Pilot&K,const std::string&fn);
void unwrap(Pilot&K,int res);
void bakeMasks(Pilot&K,const std::string&cache);
void composeSets(Pilot&K,unsigned layers,void(*fn)(const TexIn&,TexOut&,unsigned));
void composeTexel(const TexIn&t,TexOut&o,unsigned layers);
void buildDetail(Pilot&K,int res);
void detailMips(TexSet&t);
void installMaterials(Pilot&K);
void writePNG8(const std::string&fn,int w,int h,int ch,const std::vector<uint8_t>&d);
void checkDetailStretch(Pilot&K);
