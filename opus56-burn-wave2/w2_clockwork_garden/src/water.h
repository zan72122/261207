// water.h — (b) the water that the scoop wheel lifts: channel network with solved depth (Manning), front speed and arrival times.
#pragma once
#include "world.h"
struct Reach { std::string name; std::vector<vec3> path/*bed centre line, downstream order*/; float width=.5f, wall=.12f, depthWall=.30f; int from=-1; double share=1; // share of the parent's discharge
  // solved
  std::vector<vec3> c; std::vector<float> s; float L=0; double Q=0,slope=0,depth=0,v=0,tIn=1e18,tOut=1e18,front=0; /* front = metres already wetted at time T */ };
struct Water { std::vector<Reach> R; double Qwheel=0,tStart=0; // discharge of the scoop wheel and the time its first bucket emptied
  int add(const std::string&name,const std::vector<vec3>&path,float width,int from,double share=1);
  void solve(double T);                                   // steady depth and velocity by Manning, moving front with celerity 1.0 v minus infiltration into the dry bed
  double arrival(int reach,float along)const;             // time the front reaches this point
  // nearest wetted distance: how long has the water been here (seconds, <0 = still dry). used by flowers and soil
  double wetFor(vec3 p,double T,float reachDist,int*r=nullptr)const;
};
// geometry of a masonry rill: walls, bed, the water surface with a tapering tongue at the front, wet margins, dry silt and leaves ahead of it
void buildReach(World&W,const Reach&r,double T,Lch stoneCol,bool coping=true);
// big canal: bed, walls, copings, water, falls between along=s0 and s1 (metres on the canal centre line)
vec3 canalPoint(float along); vec3 canalDir(float along); float canalLength();
void buildCanal(World&W,float s0,float s1,Lch stoneCol);
void waterSheet(World&W,Bin&b,const std::vector<vec3>&path,float width,float speed,float foam); // flat water ribbon following a path (world space)
void fallSheet(World&W,Bin&b,vec3 lip,vec3 dir,float width,float drop,float speed,int seed,int lod=1); // a real curved nappe with torn strands and splash
