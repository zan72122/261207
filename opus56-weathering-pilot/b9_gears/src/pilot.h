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
  std::vector<std::array<vec2,3>> uv; std::vector<vec3> tu; };   // 三角形ごと3隅の UV（頂点は分割しない）と接線（物体座標）
struct Chart { int piece; std::vector<uint32_t> tri; vec3 n,u,v; vec2 lo,hi; float dens=1; int x=0,y=0,w=0,h=0; };
struct Tex { int res=0; bool srgb=false; std::vector<std::vector<uint32_t>> mip; vec4 at(int l,int x,int y)const; vec4 get(vec2 uv,float lod)const; };
struct TexSet { std::string name; int res=0; float texel=0; std::vector<Chart> charts;
  std::vector<int> owner; std::vector<uint32_t> tri; std::vector<vec2> bc;          // 画素 -> 図版・三角形・重心座標（v1,v2）
  std::vector<float> aoS,aoL,up,edge,cave,drip,dripS,curv; std::vector<vec2> bend;      // 幾何マスク
  Tex alb,nrm,orm; };
struct Emitter { vec3 p; float r; int group; float seed; int cls; };
struct Group { std::string name; int shaft=-1; vec3 p,a; double w=0; };
struct Pilot { World W; std::vector<Piece> P; std::vector<TexSet> T; std::vector<Group> G; std::vector<Emitter> E; int mode=0; unsigned layers=L_ALL; };
extern Pilot*gP;
struct TexIn { const Piece*pc; vec3 po,no,pw,nw,g; /*g: 重力の向き（物体座標）*/ vec4 A; float aoS,aoL,up,edge,cave,drip,dripS,curv,texel; vec3 tu; };
struct TexOut { vec3 base; float rough,metal,h; float m[6]; };
void selectPieces(Pilot&K);
void unwrap(Pilot&K,int res);
void bakeMasks(Pilot&K,const std::string&cache);
void composeSets(Pilot&K,unsigned layers,void(*fn)(const TexIn&,TexOut&,unsigned));
void composeTexel(const TexIn&t,TexOut&o,unsigned layers);
void installMaterials(Pilot&K);
void writePNG8(const std::string&fn,int w,int h,int ch,const std::vector<uint8_t>&d);
