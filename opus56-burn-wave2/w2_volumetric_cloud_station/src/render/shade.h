#pragma once
#include "../scene.h"
struct Surf{V3 P,N,Ng,V; V2 uv; V3 pl; /*局所座標*/ V3 tan; V3 tint; float fp; /*画素の実寸(m)*/ uint32_t seed; int mat; float curveU=0,rnd=0; bool curve=false,ball=false; int sid=-1;
  // 評価結果
  V3 alb,emit; float rough,metal,spec,trans,sheen,sss; };
struct World;
void shadeMat(const Scene&S,const World&W,Surf&s,float time);
