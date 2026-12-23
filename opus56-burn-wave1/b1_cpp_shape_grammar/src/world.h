// world.h — what the C++ side and the princess share
#pragma once
#include "grammar/sg.h"
struct World { Scene s; int mPearl=-1,mSilver=-1,mGold=-1,mGem=-1; };
struct Shot { Camera c; std::string desc; float focusDist=0; };
std::map<std::string,Shot> shots();
void lights(Scene&s,bool water);
