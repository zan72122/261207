// pose.h — seated try-on pose: limbs by IK, foot moulded into the glass last, shoe settled on the open palm, gown draped over it all
#pragma once
#include "human.h"
#include "cloth.h"
struct HandRest{vec3 fd,pn;}; HandRest handRest(Human&H,const std::string&side); // finger direction, palm normal in rest space
struct BodiceSurf{ Mesh m; std::vector<vec3> Q; std::vector<vec3> waist; }; // relaxed shell just off the torso + waist loop where the skirts hang
const BodiceSurf& bodiceSurf(); void resetBodice();
float topLine(vec3 q); float botLine(vec3 q);
struct Skirts{ Mesh satin,tulle; }; const Skirts& skirts(); // simulated over seat, legs and floor (cached on disk)
Xf shoeCanon(bool worn); // canonical last coordinates (x toe, y up, z little-toe side) -> world
