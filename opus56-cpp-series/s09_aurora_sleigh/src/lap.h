// lap.h — analytic colliders of the seated figure: thighs, shins, cushion, sleigh shell
#pragma once
#include "sleigh.h"
#include "bodysdf.h"
namespace lap{ using namespace sleigh;
inline float legs(vec3 p){float d=1e9f;for(int s=-1;s<=1;s+=2){vec3 h(s*.088f,.655f,-.42f),k(s*.082f+.030f,.690f,.055f),a(s*.075f+.035f,.36f,.235f),t(s*.075f+.040f,.335f,.40f);d=std::min(d,sdCap(p,h,k,.088f,.062f));d=std::min(d,sdCap(p,k,a,.060f,.042f));d=std::min(d,sdCap(p,a,t,.042f,.034f));}return d;}
inline float gauge(vec3 p,float&a,float&th){float A=p.z>ZC?haf(p.y):hab(p.y),B=hb(p.y);a=A;float x=std::fabs(p.x)/B,z=std::fabs(p.z-ZC)/A;float g=std::pow(std::pow(x,EXP)+std::pow(z,EXP),1/EXP);float cx=std::pow(x/std::max(1e-5f,g),EXP*.5f),sz=std::pow(z/std::max(1e-5f,g),EXP*.5f);th=std::atan2(std::copysign(sz,p.z-ZC),std::copysign(cx,p.x));vec2 gr(std::pow(x,EXP-1)/B,std::pow(z,EXP-1)/A);float gm=length(gr)*std::pow(std::max(1e-5f,g),1-EXP);return (g-1)/std::max(.8f,gm);}
inline float shell(vec3 p,float grow){if(p.y<Y0-.05f)return .1f;float a,th;vec3 q=p;q.y=std::min(p.y,1.3f);float d=gauge(q,a,th);float w=std::fabs(d+.020f)-(.026f+grow);float up=p.y-(topY(th)+.012f+grow);return smax(w,up,.010f);}
inline float cushion(vec3 p){return smax(p.y-.575f,p.z-.0f,.02f);}
inline float sit(vec3 p,float grow){const VoxSDF&F=bodyField();float d=std::min(legs(p),cushion(p));d=std::min(d,shell(p,0));if(p.y>.70f&&sqr(p.x+.01f)+sqr(p.z+.45f)<.175f*.175f)d=std::min(d,F(p));return d-grow;}
}
