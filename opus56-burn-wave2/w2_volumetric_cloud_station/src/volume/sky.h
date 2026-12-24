#pragma once
// 大気: レイリー＋ミー＋オゾンの単散乱行進＋多重散乱LUT(Hillaire 2020方式)。巻雲は薄い体積層として重ねる
#include "../core/vmath.h"
struct Sky{ V3 sunDir; V3 sunCol; float sunI=1; std::vector<V3> lut; int w=768,h=384; std::vector<V3> trLut,msLut; bool cirrus=true; uint32_t seed=1;
  void build(V3 sunDir,uint32_t seed);
  V3 trans(float r,float mu)const; V3 ms(float r,float mu)const; V3 march(V3 d,float tmax,V3*Tr=nullptr)const;
  V3 rad(V3 d)const;        // 太陽円盤を除く空の放射輝度（LUT）
  V3 cirrusRad(V3 d,V3 bg)const; // 巻雲の薄層
  V3 sunE(float y)const;    // 高さ y での太陽直達照度（色つき）
};
