#pragma once
// ゲームで列車が走る輪: 駅 → 東の高架と鉄橋 → 雲の上の光の線路 → 西の高架 → 駅。弧長 0 = ホームの原点(x=0)、増える向き = 進行方向
// 本線から離れる所・戻る所では、欄干と街灯より高く（車体の床下で約5 m）浮くまで真上から外れない（sweep.cpp で列車の箱を全行程動かして確かめる）
#include "../src/kit.h"
inline Spline gameLoop(const World&W){
  const Spline&T=*W.track; std::vector<V3> p; auto near=[&](float x,float z){return T.nearest({x,0,z});};
  float s0=near(0,4.2f),sE=near(286,-416); // 東の鉄橋を3つとも抜けた所まで本線の上（s は減る向き）
  for(float s=s0;s>sE;s-=9.f)p.push_back(T.at(s)); p.push_back(T.at(sE));
  // 鉄橋を出たら、線路の真上をまっすぐ駆けのぼって空へ
  {const float up[][2]={{12,.35f},{26,1.6f},{40,3.1f},{54,4.7f},{66,6.0f}};for(auto&u:up)p.push_back(T.at(sE-u[0])+V3(0,u[1],0));}
  // 雲の上を大きく曲がり、裂け目の街を越えて西へ。曲がりは円に沿わせる
  for(V3 q:{V3(278.5f,-9.4f,-506),V3(265,-7.4f,-538),V3(241,-5.6f,-566),V3(207,-4.2f,-585),V3(166,-3.4f,-593),V3(88,-3.2f,-595),V3(12,-3.4f,-595),V3(-66,-3.6f,-596),V3(-144,-4.0f,-600),V3(-222,-4.7f,-607),V3(-285,-5.6f,-611),V3(-335,-6.8f,-612.5f),V3(-374.8f,-7.8f,-610.2f),V3(-404.8f,-8.9f,-602.2f),V3(-426.8f,-10.0f,-580.2f),V3(-434.8f,-11.1f,-550.2f)})p.push_back(q);
  // 西の高架: 真上でそろえてから、まっすぐ降りる
  float sW=near(-426.4f,-519.f);{const float dn[][2]={{0,6.0f},{24,4.2f},{48,2.4f},{72,1.0f},{94,.22f}};for(auto&d:dn)p.push_back(T.at(sW-d[0])+V3(0,d[1],0));}
  for(float s=sW-108;s>s0+4.f;s-=9.f)p.push_back(T.at(s));
  return Spline(p,true);}
