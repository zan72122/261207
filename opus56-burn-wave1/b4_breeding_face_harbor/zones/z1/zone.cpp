// zone.cpp — Z1 assembly: reads layout.txt, carves the ground, places everything on it
#include "common.h"
#include <chrono>
using namespace z1;
static std::vector<vec3> pts(const LRow&l,size_t i0){std::vector<vec3> p;for(size_t i=i0;i+1<l.v.size();i+=2)p.push_back({l.v[i],0,l.v[i+1]});return p;}
static void ground(const std::vector<LRow>&L){static Ground g;g=Ground();G=&g;for(auto&l:L){if(l.k=="lane")g.lane({l[0],l[1]},{l[2],l[3]},l[4],l[5]);else if(l.k=="bank"){std::vector<vec2> p;for(auto&q:pts(l,2))p.push_back({q.x,q.z});static uint32_t s=1;g.bank(p,l[0],l[1],s++);}}
  // the princess: small heeled boots, 38 cm apart, from the market down to the origin
  Path pp({{-2.5f,0,-22.f},{-2.3f,0,-17.f},{-1.45f,0,-11.5f},{-.72f,0,-6.5f},{-.20f,0,-2.6f},{0,0,0}},24);for(auto&c:pp.c)g.trail.push_back({c.x,c.z});{std::vector<vec2> t;for(size_t i=0;i<g.trail.size();i+=6)t.push_back(g.trail[i]);t.push_back({0,0});g.trail=t;}
  Rng r(5);int n=0;for(float s=pp.L-.46f;s>.2f;s-=.38f*(1+r.f(-.035f,.035f)),n++){vec3 c=pp.at(s),d=pp.dir(s);vec2 f(d.x,d.z),rt(-d.z,d.x);int sd=n&1?1:-1;float yaw=sd*.10f+r.f(-.05f,.05f);g.boot(vec2(c.x,c.z)+rt*(sd*.066f+r.f(-.008f,.008f)),f*std::cos(yaw)+rt*std::sin(yaw),sd,.172f,.068f,.026f*r.f(.9f,1.1f),.30f,.0055f);}
  g.finish();}
extern "C" void zone_build(World&W){auto t0=std::chrono::steady_clock::now();auto el=[&](const char*n){printf("  z1 %-10s %.1fs\n",n,std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());};
  auto L=readLayout("zones/z1/layout.txt");ground(L);buildPaving(W);el("paving");buildQuayEdge(W,L);el("edge");}
