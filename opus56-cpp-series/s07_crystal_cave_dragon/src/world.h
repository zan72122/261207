// world.h — shared build context: material ids + builders + scene layout constants
#pragma once
#include "geom.h"
struct World { Scene s;
  // solids
  int mRock,mGravel,mWater,mGold,mSilver,mPearl,mGem,mCrystal,mShell,mBubble,mCrack;
  // crystals: transparent (true refraction) and druse (translucent surface shading for the thousands of small ones)
  int mQuartz,mAmethyst,mRose,mAqua,mCitrine,mSelenite,mHero,mDruse;
  int dQuartz,dAmethyst,dRose,dAqua,dCitrine,dSelenite,dHero,dWater,dGem,dCrystal,dAir;
};
// ---- layout (metres). The princess kneels left of centre, the baby dragon sits right of centre, the candy is held between them, nearer the camera.
extern const vec3 gCandy;        // centre of the held candy
extern const vec3 gDragonSeat;   // where the dragon sits (top of the rock)
extern const vec3 gPrincessAt;   // floor point under her pelvis
extern const vec3 gSunDir;       // towards the sun
extern const vec3 gHeroHit;     // where the sunbeam strikes it
extern const vec3 gHeroC;        // centre of the big clear crystal that splits the beam
float floorHeight(float x,float z);   // cave floor
float seatRock(vec3 p);               // SDF of the boulder the dragon sits on
float caveSDF(vec3 p);                // <0 inside the rock, >0 in the open chamber
void buildMaterials(World&w); void buildCave(World&w); void buildGrit(World&w); void buildCrystals(World&w); void buildDragon(World&w); void buildCandy(World&w); void buildPrincess(World&w,int parts);
constexpr float WATER_Y=-.055f;
// ---- crystal polyhedra
struct Plane{vec3 n;float d;};
Mesh convexMesh(const std::vector<Plane>&pl,float bevel);                 // half-space intersection with rounded edges
Mesh fractureMesh(float L,float r,uint32_t seed,int cracks,int specks);     // what lives inside that crystal: thin air-filled cracks and trails of tiny bubbles
Mesh quartzMesh(float L,float r,uint32_t seed,float bevel);               // hexagonal prism, rhombohedral tip, axis +y, base slightly below 0
Mesh seleniteMesh(float L,float r,uint32_t seed,float bevel);             // gypsum blade
