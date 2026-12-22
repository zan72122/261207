// world.h — shared build context: material ids, layout constants, builders
#pragma once
#include "geom.h"
struct World {
  Scene s;
  int mGlass,mGlassTint,mCrystal,mGem,mBrass,mBrassDark,mGold,mSilver,mPearl,mCork,mWood,mWoodDark,mFloor,mDome,mPlaster,mIron,mPaper,mLeather,mRope,mVelvet,mStar,mGlow,mSpark,mSky,mScale,mLabel,mChart,mInk,mSugar;
  int dGlass,dGlassTint,dCrystal,dGem,dAir;
};
// ---- layout (metres). +Y up, camera looks towards -Z ----
constexpr float ROOM_R=4.7f, WALL_H=2.55f;                 // round room, hemispherical dome on top
constexpr float SLIT_AZ=.72f;                               // azimuth of the dome slit: angle from -Z towards +X (rad)
constexpr float SLIT_HW=.80f;                               // half width of the slit
extern const vec3 PRINCESS_POS; constexpr float PRINCESS_YAW=52; // degrees, 0 = facing camera(+Z), + = towards +X
struct JarPose{vec3 base,up;}; constexpr float HERO_SCALE=1.20f;                              // hero jar in her hands
extern const JarPose HERO_JAR; extern const vec3 HERO_STAR; // world position of the star that is being caught
float jarProfile(int kind,float y);                         // outer radius at height y (metres), <0 above/below
float heroJarSDF(vec3 p);
struct ShelfRow{int bay,lev;float p0,p1,y,r0,r1,h;};
void shelfLayout(std::vector<ShelfRow>&rows);
struct StarCol{float C,h;const char*name;};
extern const StarCol STAR_COL[7];
vec3 starLight(int col,float power);                        // OKLCH-authored emission colour
void buildMaterials(World&w);
void buildRoom(World&w); void buildTelescope(World&w); void buildJars(World&w); void buildProps(World&w); void buildTrail(World&w);
void buildPrincess(World&w,const std::string&parts);
void measureFace();
