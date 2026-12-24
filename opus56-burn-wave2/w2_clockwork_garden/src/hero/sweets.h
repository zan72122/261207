// sweets.h — confectioner's toolbox: running glaze with drips, star-nozzle piping, twisted rope, gumdrops
#pragma once
#include "hworld.h"
inline float h01(uint32_t a,uint32_t b=0){return u2f(hashc(a*7919u+3u,b*104729u+11u));}
inline float sdCap2(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=sat((pa.x*ba.x+pa.y*ba.y)/(ba.x*ba.x+ba.y*ba.y));vec2 q=pa-ba*h;return length(q)-r;}
// A curtain of drips on an unrolled wall. s: arc length (periodic N*pitch), y: distance below the rim. <0 = covered.
struct DripRow{int N;float pitch,lo,hi,w,base;uint32_t seed;
  float L(int k)const{float u=h01((k%N+N)%N,seed);return mix(lo,hi,u*u*(.35f+.65f*h01((k%N+N)%N,seed+5)));}
  float d(float s,float y,float*tipY=nullptr)const{float b=y-base-.35f*w*std::sin(s/pitch*1.7f+seed);int i=(int)std::floor(s/pitch+.5f);for(int k=i-2;k<=i+2;k++){int q=(k%N+N)%N;float sk=(k+.55f*(h01(q,seed+1)-.5f))*pitch,ww=w*mix(.72f,1.25f,h01(q,seed+2)),l=L(k);float c=sdCap2({s-sk,y},{sk*0,-.05f},{0,std::max(.002f,l-ww)},ww*(1-.22f*smooth(.25f*l,.7f*l,y)+.10f*smooth(.8f*l,l,y)));b=smin(b,c,w*1.1f);if(tipY&&std::fabs(s-sk)<ww*1.3f)*tipY=std::max(*tipY,l);}return b;} };
// thickness of the glaze for a given 2-D coverage distance (round contact edge, fat bead at the tip)
inline float glazeThick(float dd,float T,float w){float t=sat(-dd/(w*.9f));return T*std::sqrt(std::max(0.f,t*(2-t)));}
// piped star-nozzle body around +y: radius R, with n ridges, twist per metre
inline float ridge(float a,int n,float depth){float c=.5f+.5f*std::cos(a*n);return 1-depth*(1-std::sqrt(c));}
Mesh rope(const std::vector<vec3>&path,float R,int lobes,float turns,float depth,int nu,int nv,bool closed=false,float uvTurns=1); // twisted candy rope
Mesh icoSphere(int n);                 // unit sphere, smooth
Mesh pipedShell();                     // unit-length star-nozzle shell border piece (along +z, sits on y=0)
Mesh rosette();                        // star-nozzle rosette, unit radius, sits on y=0
