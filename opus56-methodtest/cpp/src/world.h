// world.h — shared build context: material ids + builders
#pragma once
#include "geom.h"
struct World { Scene s; 
  int mIce,mIceFrost,mIceBlock,mIceUni,mIceMelt,mCrystal,mWater,mSnowWall,mSnowFloor,mSnowPile,mCrack,mCandle,mGold,mSilver,mPearl,mGem,mMoss,mLeaf,mPetal,mStamen,mBubble,mWick;
  int dIce,dWater,dCrystal,dAir,dBlock,dUni,dGem;
  float puddle(float x,float z) const; };  // signed "wetness" field on the floor (>0 = under water), metres
extern std::vector<std::pair<vec3,float>> gPuddles; // blobs (x,?,z), r
float floorHeight(float x,float z); float puddleField(float x,float z);
void buildMaterials(World&w);
void buildHall(World&w); void buildChandelier(World&w); void buildUnicorn(World&w,bool preview); void buildSwan(World&w); void buildWaterFlowers(World&w); void buildPrincess(World&w,int parts);
constexpr float HALL_X=5.2f, HALL_ZB=-9.f, HALL_ZF=9.f; constexpr float WATER_Y=.012f;
