#pragma once
// 世界の骨格: 太陽・線路・峰・塔・雲海の巨視形・地形(浸食済み高さ場)・影の履歴
#include "core/vmath.h"
#include <memory>
struct Peak{std::string id;V3 top;V2 c;float H,r;float phase;int spurs;int ring;};
struct Cumulus{V2 c;float base,h,r;uint32_t seed;};
struct Spline;
struct HField{int n=0;float x0=0,z0=0,cell=1;std::vector<float> h;std::vector<float> shade; // shade: 0=今も日向, 1=最初の段で陰った（長く陰っている）
  std::vector<float> flow; float at(float x,float z)const;float shadeAt(float x,float z)const;float flowAt(float x,float z)const; bool in(float x,float z,float m=0)const{return x>x0+m&&z>z0+m&&x<x0+cell*(n-1)-m&&z<z0+cell*(n-1)-m;}};
struct WorldImpl;
struct World{
  uint32_t seed=1; 
  V3 sunDir;               // 太陽へ向かう単位ベクトル
  float sunElevDeg=8.4f, sunAzDeg=-86; // 方位は -Z を0度、+Xへ正
  V3 tower;                // 空の塔の中心（雲頂付近 y=-60）
  std::vector<Peak> peaks; std::vector<Cumulus> cumuli;
  HField near,far;         // 7m格子(±7.2km) と 27m格子(±28km)
  std::shared_ptr<Spline> track;   // 本線: 東端(右の峰のトンネル)→駅→西→空の塔。弧長 s
  float sStation=0;        // ホーム西端(姫の足元)に対応する弧長
  float trainHead=0;       // 列車先頭の弧長（駅へ向かって走る＝s減少方向）
  std::vector<std::shared_ptr<Spline>> farTracks; // 遠景の線路 A:塔→左の峰 B:塔→右奥の峰 C:奥の峰どうし
  float terrainH(float x,float z)const; V3 terrainN(float x,float z,float e=4)const; float shadeT(float x,float z)const; float flowAt(float x,float z)const;
  // 雲海の巨視形（表面の凹凸 ±20m 程度はこの上に載る）
  float deckTop(float x,float z)const; float calm(float x,float z,float*cap=nullptr)const; float deckThick(float x,float z)const; // thick<0 は切れ間
  float deckTopFar(float x,float z)const;
  V3 dirAz(float azDeg,float dist,float y=0)const{float a=radians(azDeg);return{sinf(a)*dist,y,-cosf(a)*dist};}
  void build(uint32_t seed,const std::string&cacheDir);
  std::shared_ptr<Spline> t; };
