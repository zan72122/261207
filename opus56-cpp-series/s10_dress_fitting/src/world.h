// world.h — shared build context: material ids + builders
#pragma once
#include "geom.h"
struct World { Scene s;
  int mCrystal,mCandle,mGold,mSilver,mPearl,mGem,mWick,mGlassBead,mIceGem;
  int dCrystal,dGem,dIceGem; };
float floorHeight(float x,float z);
void buildMaterials(World&w);
void buildRoom(World&w); void buildChandelier(World&w); void buildPrincess(World&w,int parts); void buildMagic(World&w);
// ---- room: a square salon seen diagonally. K = far corner, A/B = inward normals of the two far walls
constexpr float ROOM_S=5.2f, ROOM_H=3.55f;
struct RoomFrame{ vec3 K,A,B; vec3 at(float a,float b,float y)const{return K+A*a+B*b+vec3(0,y,0);} vec2 inv(vec3 p)const{return {dot(p-K,A),dot(p-K,B)};} };
const RoomFrame& room();
extern const vec3 gStand; extern const float gYaw; // where the princess stands / which way she faces
float envF(const char*n,float d); // look-dev override
extern vec3 gLook; // point her gaze rests on (set per shot before the figure is built)
