// world.h — shared build context: material ids, scene layout, builders.  World units: metres, still water level y = 0, camera looks towards -z
#pragma once
#include "geom.h"
struct World { Scene s;
  int mWater=-1,mDrop,mHeld=-1,mSheet=-1,mCrystal=-1,mGold=-1,mSilver=-1,mPearl=-1,mGem=-1,mMoss=-1,mLeaf=-1,mPetal=-1,mStamen=-1,mRock=-1,mBed=-1;
  int dWater=-1,dDrop,dHeld=-1,dSheet=-1,dCrystal=-1,dGem=-1,dAqua=-1; };
inline float envF(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;} // look-dev overrides
extern const vec3 SUN_DIR;                 // towards the sun (behind the camera, to the left): puts the 42 degree bow in the right half of the frame
constexpr float FALL_X=-2.35f, FALL_Z=-8.3f, FALL_TOP=4.7f, FALL_W=4.1f; // centre of the plunge line, lip height, width
float waterH(float x,float z);             // pool surface including ripples
float bedH(float x,float z);               // pool floor
float floorHeight(float x,float z);        // what cloth rests on
float cliffFront(float x);                 // z of the rock front at x
float rockTop(float x,float z);            // top of the basalt stub/ledge at (x,z), -9 if none
std::vector<vec4>& ripples();              // x,z,radius,amplitude: rings on the pool (drips, fish, splash)
std::vector<vec4>& ledgePoints();          // plantable points on the rock: xyz, w=up-ness
struct HandCup{ vec3 c; vec3 fw,rt; float r; }; HandCup& handCup(); // cup formed by the two palms (world)
inline const vec3 LEAP(-.98f,0,-1.15f);       // where the second fish left the water
void planSplash();                         // decides drip feet and registers the rings before the pool is meshed
void buildMaterials(World&w);
void buildCliff(World&w); void buildPool(World&w); void buildFalls(World&w); void buildClouds(World&w); void buildSky(World&w);
int blossomHead(World&w,int cls,int var);
void buildFish(World&w); void buildSplash(World&w); void buildFlora(World&w); void buildPrincess(World&w,const std::string&parts);
