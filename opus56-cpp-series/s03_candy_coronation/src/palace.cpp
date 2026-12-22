// palace.cpp — chocolate pavilion, cake dais, jelly carpet
#include "world.h"
float floorHeight(float x,float z){float r=length(vec2(x-DAIS_C.x,z-DAIS_C.z));for(int i=0;i<3;i++)if(r<DAIS_R[i])return DAIS_Y-STEP*i;return 0;}
void buildPalace(World&w){}
void buildCandy(World&w){}
void buildCastle(World&w){}
void buildClouds(World&w){}
void buildChandelier(World&w){}
