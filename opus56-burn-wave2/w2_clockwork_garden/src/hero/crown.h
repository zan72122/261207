#pragma once
#include "human.h"
struct CrownFrame{Xf X,I;}; // local crown space (metres): origin = ring centre, +y crown axis, +z front, +x her left
CrownFrame crownFrame(Human&H);
extern const float VINE_TH; // direction of the melting vine
vec3 vineTipLocal();
vec3 palmPoint();
void palmFrame(vec3&fd,vec3&pn); // finger direction and palm normal of the open left hand (world)
