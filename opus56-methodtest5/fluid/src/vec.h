// 小さな数学部品
#pragma once
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <vector>
struct V3{float x=0,y=0,z=0; V3(){} V3(float a,float b,float c):x(a),y(b),z(c){} explicit V3(float a):x(a),y(a),z(a){}};
inline V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};} inline V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
inline V3 operator*(V3 a,float s){return{a.x*s,a.y*s,a.z*s};} inline V3 operator*(float s,V3 a){return a*s;} inline V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
inline V3 operator/(V3 a,float s){return a*(1/s);} inline V3 operator-(V3 a){return{-a.x,-a.y,-a.z};} inline V3&operator+=(V3&a,V3 b){a=a+b;return a;} inline V3&operator-=(V3&a,V3 b){a=a-b;return a;} inline V3&operator*=(V3&a,float s){a=a*s;return a;}
inline float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} inline V3 cross(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float len(V3 a){return std::sqrt(dot(a,a));} inline V3 norm(V3 a){float l=len(a);return l>1e-20f?a/l:V3(0,1,0);}
inline V3 vabs(V3 a){return{std::fabs(a.x),std::fabs(a.y),std::fabs(a.z)};} inline V3 vmax(V3 a,V3 b){return{std::max(a.x,b.x),std::max(a.y,b.y),std::max(a.z,b.z)};} inline V3 vmin(V3 a,V3 b){return{std::min(a.x,b.x),std::min(a.y,b.y),std::min(a.z,b.z)};}
inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;} inline float ss(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);} inline float mix(float a,float b,float t){return a+(b-a)*t;} inline V3 mix(V3 a,V3 b,float t){return a+(b-a)*t;}
inline uint32_t hash32(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
inline uint32_t hash3i(int x,int y,int z){return hash32((uint32_t)x*73856093u^hash32((uint32_t)y*19349663u^hash32((uint32_t)z*83492791u+0x9e3779b9u)));}
struct Rng{uint32_t s;explicit Rng(uint32_t a=1):s(hash32(a*747796405u+2891336453u)|1){} uint32_t u(){s^=s<<13;s^=s>>17;s^=s<<5;return s;} float f(){return (u()>>8)*(1.f/16777216.f);} float r(float a,float b){return a+(b-a)*f();} float g(){float a=f()+1e-9f,b=f();return std::sqrt(-2*std::log(a))*std::cos(6.2831853f*b);} };
// 値ノイズと重ね合わせ（-1..1）
inline float vnoise(V3 p){int ix=(int)std::floor(p.x),iy=(int)std::floor(p.y),iz=(int)std::floor(p.z);float fx=p.x-ix,fy=p.y-iy,fz=p.z-iz;auto q=[](float t){return t*t*t*(t*(t*6-15)+10);};float u=q(fx),v=q(fy),w=q(fz);auto h=[&](int a,int b,int c){return (hash3i(ix+a,iy+b,iz+c)&0xffffff)*(2.f/16777215.f)-1.f;};
  return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w);}
inline float fbm(V3 p,int o){float r=0,a=.5f;for(int i=0;i<o;i++){r+=a*vnoise(p);p=p*2.03f+V3(17.3f,5.1f,9.7f);a*=.5f;}return r;}
