// fur.h — strand fur planted on any mesh: length / flow / lift fields, two-level tufting, tapered tips
#pragma once
#include "geom.h"
struct FurP{ float len=0,lift=.4f,clump=.6f,curl=0; vec3 flow{0,-1,0}; float tone=0; }; // len<=0 : bald
inline Curves growFur(const Mesh&m,int count,uint32_t seed,float rad,float tuft,const std::function<FurP(vec3 p,vec3 n,vec2 uv)>&f,vec3 grav=vec3(0,-1,0)){
  std::vector<double> cdf;double A=0;for(auto&t:m.F){A+=.5*length(cross(m.P[t[1]]-m.P[t[0]],m.P[t[2]]-m.P[t[0]]));cdf.push_back(A);}
  std::vector<Curves> part(64);pfor(64,[&](size_t b){Rng r(seed*7919ull+b*104729ull+1);Curves&C=part[b];for(int k=0;k<count/64;k++){size_t i=std::min(cdf.size()-1,(size_t)(std::lower_bound(cdf.begin(),cdf.end(),r.f()*A)-cdf.begin()));auto&t=m.F[i];float a=std::sqrt(r.f()),q=r.f();float w0=1-a,w1=a*(1-q),w2=a*q;vec3 p=m.P[t[0]]*w0+m.P[t[1]]*w1+m.P[t[2]]*w2,n=normalize(m.N[t[0]]*w0+m.N[t[1]]*w1+m.N[t[2]]*w2);vec2 uv;if(m.UV.size())uv=m.UV[t[0]]*w0+m.UV[t[1]]*w1+m.UV[t[2]]*w2;
      FurP P=f(p,n,uv);if(P.len<=0)continue;bool guard=r.f()<.16f;float L=P.len*(guard?r.f(1.0f,1.28f):r.f(.55f,1.02f));
      vec3 fl=P.flow-n*dot(P.flow,n);fl=normalize(fl);vec3 jit(r.n(),r.n(),r.n());vec3 d=normalize(n*(P.lift+.25f*P.lift*r.n())+fl*(1-P.lift*.55f)+jit*.09f);
      // tufts: fine and coarse cells share a tip
      Vor v1=worley(p*(1/tuft)+vec3(seed*3.1f)),v2=worley(p*(1/(tuft*3.1f))+vec3(seed*1.7f));vec3 c1=(v1.c-vec3(seed*3.1f))*tuft-p,c2=(v2.c-vec3(seed*1.7f))*(tuft*3.1f)-p;c1-=n*dot(c1,n);c2-=n*dot(c2,n);float kc=P.clump*(guard?.45f:1.f);
      vec3 hd=(v2.id-.5f)*.55f;std::vector<vec3> s;const int M=5;vec3 x=p-n*(L*.03f);vec3 cu=normalize(cross(n,fl));float ph=v1.id.x*6.28f;
      for(int j=0;j<=M;j++){float u=j/float(M);vec3 y=x+c1*(kc*.80f*u*u)+c2*(kc*.30f*u*u)+cu*(P.curl*L*std::sin(u*5+ph)*u);s.push_back(y);vec3 bend=fl*.34f+grav*.10f+hd*.35f*P.clump;d=normalize(d+bend*(.55f*(1-P.lift*.4f)));x+=d*(L/M);}
      float rr=rad*(guard?1.25f:.9f);C.strand(s,[&](float u){return rr*(1-.80f*smooth(.45f,1.f,u));},r.f(),sat(P.tone+.25f*(v2.id.y-.5f)));}});
  Curves o;for(auto&c:part)o.append(c);return o;}
