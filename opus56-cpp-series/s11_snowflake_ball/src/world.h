// world.h — shared build context: material ids + builders
#pragma once
#include "geom.h"
struct World { Scene s;
  int mIce,mFrostIce,mFlake,mRose,mCrystal,mGem,mSnowWall,mVault,mFloor,mMountain,mSilver,mGold,mPearl,mLamp,mFlame,mWax,mLantern,mBubble,mCrack;
  int dIce,dFlake,dCrystal,dAir,dGem; std::vector<int> flakes; /* unit-radius grown crystals (object ids), all different */ };
void buildMaterials(World&w); void buildFlakes(World&w); void buildHall(World&w); void buildChandeliers(World&w); void buildPrincess(World&w,int parts);
// hexagonal ballroom: centre, apothem, circumradius
const vec3 HALLC(0,0,-1.6f); constexpr float HAP=8.6f, HRC=HAP/.8660254f, VSPR=5.2f, VAPEX=12.4f;
extern const vec3 gCrystalAbovePalm; // the small falling crystal she is greeting
