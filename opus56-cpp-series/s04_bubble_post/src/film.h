// film.h — soap film optics: Airy reflectance of a free-standing film, integrated over the visible spectrum with the
// CIE 1931 observer (Wyman et al. 2013 fit) and tabulated as linear-sRGB reflectance over (thickness, angle).
#pragma once
#include "core.h"
struct FilmLUT {
  static constexpr int NT=1600, NC=72; static constexpr float DMAX=2400.f; // nm
  float n; std::vector<vec3> v;
  explicit FilmLUT(float ior):n(ior),v((size_t)NT*NC){
    auto g=[](float x,float m,float a,float b){float t=(x-m)/(x<m?a:b);return std::exp(-.5f*t*t);};
    std::vector<std::array<float,4>> cm; vec3 W(0); // lambda, rgb weights
    for(float l=385;l<=740;l+=5){float X=1.056f*g(l,599.8f,37.9f,31.f)+.362f*g(l,442.f,16.f,26.7f)-.065f*g(l,501.1f,20.4f,26.2f),Y=.821f*g(l,568.8f,46.9f,40.5f)+.286f*g(l,530.9f,16.3f,31.1f),Z=1.217f*g(l,437.f,11.8f,36.f)+.681f*g(l,459.f,26.f,13.8f);
      vec3 c(3.2406f*X-1.5372f*Y-.4986f*Z,-.9689f*X+1.8758f*Y+.0415f*Z,.0557f*X-.2040f*Y+1.0570f*Z);W+=c;cm.push_back({l,c.x,c.y,c.z});}
    pfor(NT,[&](size_t i){float d=DMAX*i/(NT-1);for(int j=0;j<NC;j++){float ci=std::max(1e-3f,j/float(NC-1));ci=ci*ci;/*denser at grazing*/float ct=std::sqrt(1-(1-ci*ci)/(n*n));
        float rs=(ci-n*ct)/(ci+n*ct),rp=(n*ci-ct)/(n*ci+ct);vec3 s(0);
        for(auto&q:cm){float del=4*PI*n*d*ct/q[0],c=std::cos(del);auto A=[&](float r){float r2=r*r;return 2*r2*(1-c)/(1-2*r2*c+r2*r2);};float R=.5f*(A(rs)+A(rp));s+=vec3(q[1],q[2],q[3])*R;}
        s=s/W;float l=std::max(1e-6f,lum(s));float mn=minc(s);if(mn<0){float k=l/(l-mn);s=mix(vec3(l),s,k);} // pull out-of-gamut spectral colours back towards their own grey
        v[i*NC+j]=vmin(s,vec3(1));}});}
  vec3 R(float d,float ci)const{float x=clampf(d/DMAX,0,.9999f)*(NT-1),y=std::sqrt(clampf(ci,0,1))*(NC-1);int i=std::min(NT-2,(int)x),j=std::min(NC-2,(int)y);float a=x-i,b=y-j;return mix(mix(v[(size_t)i*NC+j],v[(size_t)i*NC+j+1],b),mix(v[(size_t)(i+1)*NC+j],v[(size_t)(i+1)*NC+j+1],b),a);}
};
