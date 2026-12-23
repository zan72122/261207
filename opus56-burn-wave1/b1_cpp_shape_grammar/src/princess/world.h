// world.h (princess) — what the character builders share
#pragma once
#include "../core/geom.h"
struct World { Scene&s; int mPearl,mSilver,mGold,mGem,mCrystal,mNacre; };
void buildPrincess(World&w,int parts);
extern const vec3 gCrystalAbovePalm; // the newborn pearl she is greeting (character space)
const vec3 WALKBACK(.5592f,0,-.8290f); // where the current of her own steps carries cloth and hair (character space)
