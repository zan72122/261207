// face.h — face genome (params/face_params.txt), genome -> morphed head, princess singleton, hero build context
#pragma once
#include "human.h"
struct FaceDef{std::string name,kind,neg,pos;float gain=1,lo=-1,hi=1,sigma=.4f;};
const std::vector<FaceDef>& faceDefs();                              // order of the genome
struct FaceGenome{ std::string id="zero"; std::vector<float> v; float get(const char*n)const; };
FaceGenome loadGenome(const std::string&fn);                         // "name value" per line
const Human& baseHuman();                                            // CC0 body, body macros applied, no face morphs
void applyFace(Human&H,const FaceGenome&g);                          // adds the face morphs (rest space)
struct FaceProc{ float hairline=0,iris=1,browDy=0,browAng=0,browArch=0,browX=0,browAsym=0; }; extern FaceProc gFace; // procedural genes, set by applyFace()
void setPrincess(Princess*p); Princess& princess();
void placeEyes(Princess&P,vec3 look);                                // after H.skin(): eyeballs, gaze towards a world point
struct HW{ Scene&s; int mCrystal=0,mSilver=0,mGold=0,mPearl=0,mGem=0,dCrystal=0,dGem=0; explicit HW(Scene&S):s(S){} };
void buildSkin(HW&w,float yMin=-99); void buildEyes(HW&w); void buildLashes(HW&w);
extern bool gFaceLab;                                                // breeding renders: no freckles, no pores (placement only)
float scalpMask(vec3 Q);
