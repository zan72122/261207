// hero.cpp — assembles the princess in hero space (adult-sized metres) and sets her down in the harbour at a child's height
#include "hero.h"
#include "face.h"
#include "hair.h"
#include "costume.h"
#include <unistd.h>
static const float HERO=.735f; // scale: about 1.24 m tall with the enlarged head
void buildHero(World&W,const std::string&mode){Scene&S=W.S;size_t g0=S.geos.size(),i0=S.insts.size(),o0=S.objs.size(),m0=S.mats.size();
  FaceGenome g;std::string fn=getenv("FACE")?getenv("FACE"):"params/face_final.txt";if(access(fn.c_str(),F_OK)==0)g=loadGenome(fn);else{g.v.assign(faceDefs().size(),0);printf("no %s: average face\n",fn.c_str());}
  auto*P=new Princess;P->H=baseHuman();applyFace(P->H,g);setPrincess(P);poseWalk(*P);HW w(S);heroMaterials(w);
  bool face=mode=="face";buildSkin(w,2.2f);buildEyes(w);buildLashes(w);
  if(!face)buildCostume(w);
  gHairCfg.key="heroA_"+std::to_string(std::hash<std::string>()([&]{std::string s;for(float x:g.v)s+=std::to_string((int)(x*1000))+",";return s;}())%1000000);if(mode!="bald"){buildHair(w);buildTiara(w,.0150f,true);}
  // bake the scale: static geometry in world units, instanced jewels through their transforms
  Xf X=xfS(HERO);for(size_t i=g0;i<S.geos.size();i++){auto&G=*S.geos[i];for(auto&p:G.mesh.P)p=p*HERO;for(auto*V:{&G.cur.P,&G.sph.P})for(auto&p:*V)p=vec4(p.x*HERO,p.y*HERO,p.z*HERO,p.w*HERO);}for(size_t i=i0;i<S.insts.size();i++){S.insts[i].x=X*S.insts[i].x;S.insts[i].inv=xfInv(S.insts[i].x);}(void)o0;(void)m0;
  S.eyeDir=normalize(vec3(.42f,.40f,.90f));S.eyeL=lightcol(.05f,75,6.f);
  size_t t=0,c=0;for(size_t i=g0;i<S.geos.size();i++){t+=S.geos[i]->mesh.F.size();c+=S.geos[i]->cur.I.size();}printf("hero: %.2fM tris, %.2fM curve segments\n",t*1e-6,c*1e-6);}
