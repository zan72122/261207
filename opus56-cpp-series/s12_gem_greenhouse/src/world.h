// world.h — shared build context of the gem greenhouse
#pragma once
#include "geom.h"
struct World { Scene s;
  int mIron,mIronDark,mGold,mSilver,mBrass,mPearl,mStone,mMarble,mTile,mSoil,mTerra,mWoodPaint,mPane,mGlass,mCrystal,mGem/*pink accent gem*/,mWater,mLeaf,mGloss,mPalm,mBark,mStemGreen,mPetal,mStamen,mGrass,mMoss,mWillow,mHusk,mLawn,mTreeLeaf;
  int dGlass,dCrystal,dWater,dAir;
  std::vector<Mesh> solid; // static colliders for the settling simulation (world space)
  std::vector<int> leafObj,glossObj,grapeObj; // leaf variants
};
constexpr float NAVE_W=3.30f, NAVE_ZB=-9.0f, NAVE_ZF=6.0f, PATH_W=1.12f, BED_H=.40f, EAVE_Y=2.15f;
inline float floorHeight(float,float){return 0;}
// ---- gems (gems.cpp) ----
enum Cut { BRILLIANT, OVAL, CUSHION, EMERALD, HEART, MARQUISE, BRIOLETTE, BEAD, PEAR, CRYSTAL, NCUT };
enum GemCol { RUBY, SAPPHIRE, EMERALD_G, CITRINE, AMETHYST, AQUA, MORGANITE, DIAMOND, PERIDOT, SPESS, SPINEL, TANZANITE, UNRIPE, NGEM };
struct GemBody { vec3 x; vec4 q{0,0,0,1}; float s=.02f; uint8_t cut=0,col=0; float tag=0; };
Mesh cutMesh(int cut); int gemObject(World&w,int cut,int col,bool fruit=false,bool seed=false); /* seed: a softly glowing kernel inside fruit that grew on a plant */ Xf gemXf(const GemBody&b);
void settle(std::vector<GemBody>&b,const std::vector<const Mesh*>&statics,float seconds,float killY=-.5f);
void buildGemMaterials(World&w); void buildGemRain(World&w); void buildDrifts(World&w,bool sim);
extern const std::vector<vec4> gGemWeights;
int pickGemCol(Rng&r); int pickGemCut(Rng&r);
inline float roofLimit(float x){float a=std::fabs(x);if(a<.75f)return EAVE_Y+3.2f;float c=(a-.75f)/(NAVE_W-.75f);return EAVE_Y+2.6f*std::sqrt(std::max(0.f,1-c*c));}
float basketSDF(vec3 p); Xf basketXf();
// ---- the rest ----
void buildMaterials(World&w); void buildGreenhouse(World&w); void buildGarden(World&w); void buildPlants(World&w); void buildFruitTree(World&w); void buildProps(World&w); void buildBasket(World&w); void buildPrincess(World&w,int parts);
extern vec3 gFruitAt; extern float gFruitR; // the fruit between the princess's fingers (centre, radius), set by the pose
extern vec3 gBasketC,gBasketUp,gBasketX; // basket rim centre
