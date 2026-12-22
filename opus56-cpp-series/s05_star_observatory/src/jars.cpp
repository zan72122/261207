// jars.cpp — apothecary-style glass jars (profiles measured by eye from Smithsonian CC0 photographs) with living stars inside
#include "world.h"
struct Prof{std::vector<vec2> o;float wall,floorY,H;};
// outer profiles, (radius, height) in metres. Repeated points sharpen a corner
static const std::vector<Prof>&profs(){static std::vector<Prof> P={
  {{{.0005f,.0030f},{.030f,.0025f},{.0415f,.0f},{.0435f,.0012f},{.0442f,.0040f},{.0430f,.0075f},{.0370f,.0125f},{.0350f,.0170f},{.0385f,.0230f},{.0470f,.0350f},{.0520f,.0520f},{.0535f,.0720f},{.0535f,.1000f},{.0520f,.1190f},{.0460f,.1345f},{.0410f,.1425f},{.0392f,.1500f},{.0398f,.1570f},{.0440f,.1625f},{.0468f,.1650f},{.0472f,.1668f},{.0460f,.1682f},{.0440f,.1682f}},.0027f,.0265f,.1682f}, // 0 hero: footed, flared lip
};return P;}
static vec2 cr2(const std::vector<vec2>&p,float t){int n=p.size();float x=clampf(t,0,1)*(n-1);int i=std::min(n-2,(int)x);float u=x-i;vec2 a=i?p[i-1]:p[0]*2-p[1],b=p[i],c=p[i+1],d=i+2<n?p[i+2]:c*2-b;return (b*2+(c-a)*u+(a*2-b*5+c*4-d)*(u*u)+(b*3-a-c*3+d)*(u*u*u))*.5f;}
static std::vector<vec2> dense(const std::vector<vec2>&p,int k){std::vector<vec2> r;int n=(p.size()-1)*k;for(int i=0;i<=n;i++){vec2 q=cr2(p,i/float(n));q.x=std::max(q.x,1e-5f);r.push_back(q);}return r;}
float jarProfile(int k,float y){auto&P=profs()[k];static std::vector<std::vector<vec2>> D;if(D.empty())for(auto&q:profs())D.push_back(dense(q.o,8));if(y<0||y>P.H)return -1;float r=0;auto&d=D[k];for(size_t i=1;i<d.size();i++)if((d[i-1].y<=y)!=(d[i].y<=y)){float t=(y-d[i-1].y)/(d[i].y-d[i-1].y);r=std::max(r,mix(d[i-1].x,d[i].x,t));}return r;}
static float sdPoly(const std::vector<vec2>&d,vec2 p){float b=1e9f;bool in=false;size_t n=d.size();for(size_t i=0,j=n-1;i<n;j=i++){vec2 e=d[j]-d[i],w=p-d[i];vec2 q=w-e*clampf(dot(w,e)/std::max(1e-12f,dot(e,e)),0,1);b=std::min(b,dot(q,q));if((d[i].y>p.y)!=(d[j].y>p.y)&&p.x<(d[j].x-d[i].x)*(p.y-d[i].y)/(d[j].y-d[i].y)+d[i].x)in=!in;}return (in?-1:1)*std::sqrt(b);}
static Xf heroXf(){Frame f(HERO_JAR.up);return xfAlign(HERO_JAR.base,HERO_JAR.up,1,0);}
float heroJarSDF(vec3 p){static Xf I=xfInv(heroXf());static std::vector<vec2> d=[]{auto q=dense(profs()[0].o,3);q.push_back({0,profs()[0].H});q.push_back({0,0});return q;}();vec3 q=I.pt(p);return sdPoly(d,{length(vec2(q.x,q.z)),q.y});}
// closed glass shell: outer wall, fire-polished lip, inner wall and a thick floor
static Mesh shell(int k,int seg){auto&P=profs()[k];auto o=dense(P.o,7);std::vector<vec2> in;for(int i=(int)o.size()-1;i>=0;i--){vec2 a=o[std::max(0,i-1)],b=o[std::min((int)o.size()-1,i+1)];vec2 t=b-a;float l=length(t);t=t*(1/std::max(l,1e-9f));vec2 n(t.y,-t.x);vec2 q=o[i]-n*P.wall;if(o[i].y<P.floorY+.004f)break;if(o[i].y>P.H-.0060f)continue;q.x=std::max(q.x,.001f);in.push_back(q);}
  vec2 l0=o.back(),l1=in.front();std::vector<vec2> pr=o;for(int i=1;i<6;i++){float t=i/6.f;vec2 m=l0*(1-t)+l1*t;m.y+=.0006f*std::sin(PI*t);pr.push_back(m);}
  pr.insert(pr.end(),in.begin(),in.end());vec2 e=in.back();for(int i=1;i<=14;i++){float a=i/14.f*PI/2;pr.push_back({std::max(1e-5f,e.x*(i==14?0.f:std::pow(std::cos(a),.55f))),mix(e.y,P.floorY,std::sin(a))});}
  return lathe(pr,seg);}
void buildJars(World&w){Scene&s=w.s;s.add([&]{Mesh m=shell(0,192),r;r.append(m,heroXf());return r;}(),w.mGlass);}
