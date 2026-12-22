// world.h — shared build context: media / material ids + scene builders
#pragma once
#include "geom.h"
#include "shoe.h"
struct World { Scene s;
  int dCrystal,dGlass[8],dGem,dHot; int mCrystal,mPrism,mGlass[8],mGem,mHot;           // glass: hero crystal, coloured shoe glass, gems, molten gather
  int mFloor,mPlaster,mStone,mBrick,mFireBrick,mChamber,mWood,mWoodDark,mBeam,mIron,mSteel,mBrass,mCopper,mGold,mSilver,mPearl,mVelvet,mCord,mLead,mRope,mCork,mPaper,mFrit[6],mCoal,mWater,mClay,mLinen,mPlinth;
  int oFlower=-1,oGem=-1; };
constexpr float ROOM_L=-3.0f, ROOM_R=3.6f, ROOM_ZB=-2.9f, ROOM_ZF=6.4f, ROOM_H=3.35f;
float floorHeight(float x,float z);
void buildMaterials(World&w);
void buildWorkshop(World&w); void buildTools(World&w); void buildShoes(World&w); void buildPrincess(World&w,int parts);
Mesh facet(int n,float r,float h);
constexpr float PLX=-.262f,PLZ=.532f,PLR=.215f,PLH=.070f; // the fitting plinth: a low disc of pale marble
struct ShoePlace{ Xf x; int left; }; // world placement of the two hero shoes
extern ShoePlace gShoeWorn,gShoeHeld; const Shoe& heroShoe();
