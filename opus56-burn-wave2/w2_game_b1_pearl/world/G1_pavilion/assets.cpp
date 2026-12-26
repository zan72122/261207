#include "grammar/asset.h"
#include "amplify/shapes.h"
// one vault with one round window: the window is cut where the shell of the vault looks at the sun, so that the light that comes in is a clean round pool on the floor
ASSET(g_vault,"hw rise len ox oz or(radius) oh(overhang)  barrel vault along z, springing at y=0, solid (.45 m), with a round window whose centre is over (ox,oz); eaves on both sides"){
  const float hw=c.f("hw",7.2f),rs=c.f("rise",4.4f),L=c.f("len",20.f),ox=c.f("ox",-5.6f),oz=c.f("oz",0),R=c.f("or",1.7f),oh=c.f("oh",1.6f),T=.45f;const int U=72,V=104;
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
  Mesh r;for(float z:{-L*.5f+.3f,-L*.5f+6.75f,L*.5f-7.2f,L*.5f-.3f}){std::vector<vec3> q;for(int i=0;i<=48;i++)q.push_back(P(PI*i/48,z,-.12f));r.append(tubeAlong(q,[](float){return .17f;},8,48));}c.add(r,"rib","hall_rib");
  Mesh e;for(int s=-1;s<=1;s+=2){Mesh b=box(oh+.3f,.22f,L+.6f,.03f,{0,0,0});for(auto&q:b.P){float x=q.x+(oh+.3f)*.5f;q.y-=x*.28f;q.x=s*(hw+.1f+x);}if(s<0)for(auto&f:b.F)std::swap(f[1],f[2]);b.N.clear();e.append(b);}c.add(e,"eave","hall_stone");}
// the lamp of the bay: a globe of warm glass on a small cup of shell, so that the place the light comes from is plain to see
ASSET(g_lamp,"h power hue  globe of glass on a shell cup with a small cap, light included, origin at base"){const float h=c.f("h",.6f),R=h*.30f,y=h*.54f,pw=c.f("power",3),hue=c.f("hue",66);
  Mesh m=latheRib({{1e-6f,0},{R*.62f,0},{R*.34f,h*.05f},{R*.24f,h*.13f},{R*.52f,h*.20f},{R*.86f,h*.32f},{R*1.06f,h*.44f},{R*1.00f,h*.44f},{R*.78f,h*.33f},{1e-6f,h*.27f}},54,9,.07f,0,true);
  m.append(latheRib({{R*.62f,y+R*.80f},{R*.66f,y+R*.92f},{R*.34f,y+R*1.12f},{R*.10f,y+R*1.28f},{R*.14f,y+R*1.40f},{1e-6f,y+R*1.55f}},28));for(int k=0;k<3;k++){float a=k*2*PI/3+.5f;std::vector<vec3> q;for(int i=0;i<=8;i++){float t=mix(-.22f,.95f,i/8.f);float r=R*1.05f*std::cos(t);q.push_back({r*std::cos(a),y+R*1.05f*std::sin(t),r*std::sin(a)});}m.append(tubeAlong(q,[=](float){return h*.014f;},6,8));}
  c.add(m,"body","g_gilt");c.add(sphereMesh({0,y,0},R,24),"glow","glow_warm");if(pw>0)c.light({0,y,0},R*.97f,lightcol(.10f,hue,pw));c.cast=false;}
