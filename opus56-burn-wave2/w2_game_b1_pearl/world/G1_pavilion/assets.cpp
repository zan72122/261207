#include "grammar/asset.h"
#include "amplify/shapes.h"
// one vault with one round window: the window is cut where the shell of the vault looks at the sun, so that the light that comes in is a clean round pool on the floor
ASSET(g_vault,"hw rise len ox oz or(radius) oh(overhang)  barrel vault along z, springing at y=0, solid (.45 m), with a round window whose centre is over (ox,oz); eaves on both sides"){
  const float hw=c.f("hw",7.2f),rs=c.f("rise",4.4f),L=c.f("len",20.f),ox=c.f("ox",-5.6f),oz=c.f("oz",0),R=c.f("or",1.7f),oh=c.f("oh",1.6f),T=.45f;const int U=120,V=140;
  float ao=std::acos(clampf(ox/hw,-1.f,1.f));vec3 oc(hw*std::cos(ao),rs*std::sin(ao),oz),on=normalize(vec3(std::cos(ao)/hw,std::sin(ao)/rs,0));vec3 ou=normalize(cross(on,vec3(0,0,1))),ov(0,0,1);
  auto P=[&](float a,float z,float k){vec3 n=normalize(vec3(std::cos(a)/hw,std::sin(a)/rs,0));return vec3(hw*std::cos(a),rs*std::sin(a),z)+n*(k*T);};
  // the grid is warped so that a ring of it falls on the rim of the window
  auto snap=[&](vec3 q,float k){vec3 d=q-(oc+on*(k*T));float x=dot(d,ou),y=dot(d,ov),r=std::hypot(x,y),h=dot(d,on);if(std::fabs(h)>1.6f||r<1e-5f)return q;const float w=.30f;if(std::fabs(r-R)<w*.5f){float s=R/r;return oc+on*(k*T+h)+ou*(x*s)+ov*(y*s);}return q;};
  auto in=[&](vec3 q,float k){vec3 d=q-(oc+on*(k*T));return std::fabs(dot(d,on))<1.6f&&std::hypot(dot(d,ou),dot(d,ov))<R*1.0005f;};
  Mesh m;for(int k=0;k<2;k++){uint32_t o=m.P.size();for(int i=0;i<=U;i++)for(int j=0;j<=V;j++)m.P.push_back(snap(P(PI*i/U,(j/float(V)-.5f)*L,k),k));for(int i=0;i<U;i++)for(int j=0;j<V;j++){uint32_t a=o+i*(V+1)+j,b=a+1,e=a+V+1,f=e+1;auto tri=[&](uint32_t x,uint32_t y,uint32_t z){if(in(m.P[x],k)&&in(m.P[y],k)&&in(m.P[z],k))return;if(k)m.F.push_back({x,z,y});else m.F.push_back({x,y,z});};tri(a,b,e);tri(b,f,e);}}
  // ends
  for(int s=-1;s<=1;s+=2){uint32_t o=m.P.size();for(int i=0;i<=U;i++)for(int k=0;k<2;k++)m.P.push_back(P(PI*i/U,s*L*.5f,k));for(int i=0;i<U;i++){uint32_t a=o+i*2,b=a+1,e=a+2,f=a+3;if(s>0){m.F.push_back({a,e,b});m.F.push_back({b,e,f});}else{m.F.push_back({a,b,e});m.F.push_back({b,f,e});}}}
  c.add(m,"body","hall_vault");
  Mesh g;std::vector<vec3> ring;for(int i=0;i<=72;i++){float a=2*PI*i/72;ring.push_back(oc+ou*(R*std::cos(a))+ov*(R*std::sin(a)));}Mesh tube=gridMesh(72,1,[&](float u,float v){float a=2*PI*u;return oc+on*(mix(-.10f,T+.14f,v))+ou*(R*std::cos(a))+ov*(R*std::sin(a));});g.append(tube);{Mesh t2=tube;for(auto&f:t2.F)std::swap(f[1],f[2]);for(auto&q:t2.P){vec3 d=q-oc;float h=dot(d,on);d=d-on*h;q=oc+on*h+d*1.09f;}t2.N.clear();g.append(t2);}g.append(tubeAlong(ring,[](float){return .13f;},10,72));c.add(g,"rim","hall_rib");
  // three plain ribs and the eaves, which keep the high sun off the floor
  Mesh r;for(float z:{-L*.5f+.3f,-L*.5f+6.75f,L*.5f-7.2f,L*.5f-.3f}){std::vector<vec3> q;for(int i=0;i<=48;i++)q.push_back(P(PI*i/48,z,-.12f));r.append(tubeAlong(q,[](float){return .17f;},10,96));}c.add(r,"rib","hall_rib");
  Mesh e;for(int s=-1;s<=1;s+=2){Mesh b=box(oh+.3f,.22f,L+.6f,.03f,{0,0,0});for(auto&q:b.P){float x=q.x+(oh+.3f)*.5f;q.y-=x*.28f;q.x=s*(hw+.1f+x);}if(s<0)for(auto&f:b.F)std::swap(f[1],f[2]);b.N.clear();e.append(b);}c.add(e,"eave","hall_stone");}
