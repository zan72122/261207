// sleigh.h — hull parameterisation shared with the passenger, the lap robe and the harness
#pragma once
#include "world.h"
namespace sleigh{
constexpr float Y0=.30f,ZC=-.02f,EXP=2.5f,SEAT=.545f;
inline float hb(float y){float t=(y-Y0)/.95f;return .275f+.205f*std::sin(PI*.62f*sat(t*1.25f));}
inline float haf(float y){float t=std::max(0.f,(y-Y0)/.95f);return .60f+.40f*std::pow(t,1.15f)+.10f*smooth(.55f,.95f,t);}
inline float hab(float y){float t=std::max(0.f,(y-Y0)/.95f);return .58f+.42f*std::pow(t,.95f)+.07f*smooth(.6f,1.05f,t);}
inline float topY(float th){float s=std::sin(th);return .690f+.43f*std::pow(smooth(.30f,1.f,s),1.25f)+.60f*std::pow(smooth(.18f,1.f,-s),1.15f);}
inline vec3 hull(float th,float y){float c=std::cos(th),s=std::sin(th);auto sp=[](float v){return std::copysign(std::pow(std::fabs(v),2/EXP),v);};return {hb(y)*sp(c),y,ZC+(s>0?haf(y):hab(y))*sp(s)};}
inline vec3 hullN(float th,float y){float e=.004f;vec3 a=hull(th+e,y)-hull(th-e,y),b=hull(th,y+e)-hull(th,y-e);vec3 n=normalize(cross(b,a));vec3 p=hull(th,y);if(n.x*p.x+n.z*(p.z-ZC)<0)n=-n;return n;}
inline float sideX(float z,float y){float a=z>ZC?haf(y):hab(y);float r=std::pow(std::fabs((z-ZC)/a),EXP);return hb(y)*std::pow(std::max(0.f,1-r),1/EXP);}
inline vec3 sideP(float sx,float z,float y,float off){float e=.003f;auto P=[&](float z,float y){return vec3(sideX(z,y),y,z);};vec3 a=P(z+e,y)-P(z-e,y),b=P(z,y+e)-P(z,y-e);vec3 n=normalize(cross(b,a));if(n.x<0)n=-n;vec3 p=P(z,y)+n*off;p.x*=sx;return p;}
inline vec3 sideN(float sx,float z,float y){vec3 n=sideP(1,z,y,1)-sideP(1,z,y,0);n.x*=sx;return normalize(n);}
const vec3 LANTERN(-.20f,1.500f,1.200f); // flame position
}
