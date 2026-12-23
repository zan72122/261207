// world.h — what the C++ side and the look file share
#pragma once
#include "grammar/sg.h"
struct Shot { Camera c; std::string desc; float focusDist=0; };
std::map<std::string,Shot> shots();
void lights(Scene&s,bool water);
