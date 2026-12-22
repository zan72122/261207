// world.h — shared build context: material ids, layout constants, builders
#pragma once
#include "geom.h"
struct World { Scene s; int mCrystal=0,mGem=0,mGold=0,mSilver=0,mPearl=0,mPetal=0,mLeaf=0,mStamen=0,mGrass=0,mPaper=0,mWax=0,mLeather=0,mRed=0,mNavy=0,mCream=0,mBrass=0,mWood=0,mFilmBig=0,mFilmSmall=0,mFilmHero=0,mBark=0,mFoliage=0,mBloom=0; };
// ---- layout (metres, y up; the lead camera looks towards -z) ----
const vec3 CAM_POS(0,2.25f,5.9f),CAM_AT(.10f,2.07f,0); constexpr float CAM_FOV=29; // lead camera
const vec3 BUB_C(.95f,2.05f,.90f); constexpr float BUB_R=.86f;      // the princess' bubble
const vec3 CASTLE(-23.f,0.f,-420.f);
const vec3 KNOLL(-3.25f,0.f,-5.6f);                                  // the post-master's knoll (y from landH)
const vec3 PELVIS=BUB_C+vec3(.03f,-.675f,-.05f); constexpr float BODY_YAW=-42; const vec3 MAIL_C=BUB_C+vec3(-.440f,.140f,.420f); constexpr float MAIL_R=.145f; // seat of the princess; the letter bubble she has just released
extern vec3 gSunDir;
float landH(float x,float z); vec3 landN(float x,float z,float e=.5f); float riverX(float z);
struct FloraMix{ float dens; int cls; float mix2; int cls2; }; FloraMix floraAt(float x,float z); // which flowers cover the ground here
vec3 floraColour(int cls,float j); // mean colour of a species, for far fields painted on the terrain itself
void buildSky(World&w); void buildMaterials(World&w); void buildLand(World&w); void buildFlora(World&w); void buildTrees(World&w); void buildCastle(World&w);
void buildBubbles(World&w); void buildPostmaster(World&w); void buildPrincess(World&w,int parts);
Xf letterXf(vec3 pos,vec3 face,vec3 up,float width); // envelope placed so that its back (with the seal) looks along `face`
void addLetter(World&w,const Xf&x,int variant); void addBubble(World&w,vec3 c,float R,uint32_t seed,float wobble,float thick,bool big=false);
