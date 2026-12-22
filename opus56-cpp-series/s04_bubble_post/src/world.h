// world.h — shared build context: material ids, layout constants, builders
#pragma once
#include "geom.h"
struct World { Scene s; int mCrystal,mGem,mGold,mSilver,mPearl,mPetal,mLeaf,mStamen,mGrass,mPaper,mWax,mLeather,mRed,mNavy,mCream,mBrass,mWood,mFilmBig,mFilmSmall,mBark,mFoliage,mBloom; };
// ---- layout (metres, y up; the lead camera looks towards -z) ----
const vec3 BUB_C(1.10f,2.02f,0.f); constexpr float BUB_R=1.02f;      // the princess' bubble
const vec3 KNOLL(-3.75f,0.f,-5.6f);                                  // the post-master's knoll (y from landH)
extern vec3 gSunDir;
float landH(float x,float z); vec3 landN(float x,float z,float e=.5f); float riverX(float z);
struct FloraMix{ float dens; int cls; float mix2; int cls2; }; FloraMix floraAt(float x,float z); // which flowers cover the ground here
vec3 floraColour(int cls,float j); // mean colour of a species, for far fields painted on the terrain itself
void buildSky(World&w); void buildMaterials(World&w); void buildLand(World&w); void buildFlora(World&w); void buildTrees(World&w); void buildCastle(World&w);
void buildBubbles(World&w); void buildPostmaster(World&w); void buildPrincess(World&w,int parts);
Xf letterXf(vec3 pos,vec3 face,vec3 up,float width); // envelope placed so that its back (with the seal) looks along `face`
void addLetter(World&w,const Xf&x,int variant); void addBubble(World&w,vec3 c,float R,uint32_t seed,float wobble,float thick,bool big=false);
