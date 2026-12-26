#pragma once
#include "gs.h"
// 雨上がりの空：太陽側は蜜色、天頂は澄んだ青、反対側は藤色の雲。値は OKLCH で決めて線形に直し、明るさを掛ける
inline V3 skyRad(V3 d){float up=d.y;float s=max(dot(d,SUN),0.f);V3 zen=oklch(.62f,.135f,248),mid=oklch(.81f,.090f,234),hor=oklch(.95f,.040f,85),opp=oklch(.80f,.050f,285);
 float az=.5f+.5f*dot(nrm(V3(d.x,0,d.z)),nrm(V3(SUN.x,0,SUN.z)));V3 h=mix(opp,hor,sstep(.15f,.9f,az));V3 c=mix(h,mid,sstep(0.f,.32f,up));c=mix(c,zen,sstep(.25f,.95f,up));
 V3 q=d/(max(up,.0f)+.35f);float n=fbm(V3(q.x*1.25f+3.1f,q.z*1.25f,.3f),5,.55f)*.5f+.5f;float cl=sstep(.49f,.70f,n)*sstep(-.02f,.12f,up);
 float th=sstep(.55f,.9f,n);V3 cw=mix(oklch(.965f,.022f,80),oklch(.70f,.060f,282),th*.70f);cw=mix(cw,oklch(.97f,.05f,78),pow(s,6)*.8f);
 V3 r=mix(c*1.05f,cw*1.35f,cl*.85f);r+=oklch(.95f,.07f,78)*(std::pow(s,8.f)*.9f+std::pow(s,90.f)*5.f);
 if(up<0){V3 g=mix(oklch(.60f,.085f,132),oklch(.42f,.07f,140),sat(-up*2))*.55f;r=mix(r,g,sstep(0,-.06f,up));}
 return r;}
const V3 SUNC=oklch(.93f,.078f,72)*2.7f; // 濡れたガラスで和らいだ日差し（鍵：充填 ≒ 3.5：1）
