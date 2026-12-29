#pragma once
// ゲームで列車が走る輪: 駅 → 東の高架 → 雲の上の光の線路 → 西の高架 → 駅。弧長 0 = ホームの原点(x=0)、増える向き = 進行方向
#include "../src/kit.h"
inline Spline gameLoop(const World&W){
  const Spline&T=*W.track; std::vector<V3> p; auto near=[&](float x,float z){return T.nearest({x,0,z});};
  float s0=near(0,4.2f),sE=near(283,-262); // 東の信号橋をくぐった所まで本線の上（s は減る向き）
  for(float s=s0;s>sE;s-=9.f)p.push_back(T.at(s)); p.push_back(T.at(sE));
  // 雲の上: 線路を離れてふわりと浮き、裂け目の街の上を越え、西の高架へ降りる
  for(V3 q:{V3(286.5f,-9.6f,-300),V3(282,-6.8f,-355),V3(262,-4.8f,-418),V3(221,-3.6f,-478),V3(160,-3.2f,-524),V3(88,-3.2f,-552),V3(12,-3.4f,-566),V3(-66,-3.6f,-576),V3(-144,-4.0f,-590),V3(-222,-4.8f,-601),V3(-300,-6.4f,-604),V3(-362,-8.6f,-597),V3(-408,-11.2f,-577),V3(-432,-13.8f,-545),V3(-431,-16.4f,-515)})p.push_back(q);
  float sW=near(-409,-497); for(float s=sW;s>s0+4.f;s-=9.f)p.push_back(T.at(s));
  return Spline(p,true);}
