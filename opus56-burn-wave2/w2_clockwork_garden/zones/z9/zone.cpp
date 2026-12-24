// z9 — showroom for the shared generators (not part of the scene; load with --zones 9)
#include "garden.h"
extern "C" void zone_build(World&W){
  Rng r(5);float z0=-58;auto P=[&](float x,float z){return W.T.p(x,z);};
  // row 1: trees
  {TreeKind k[5]={ROUND,COLUMN,BLOSSOM,WILLOW,UMBRELLA};float x=16;for(int i=0;i<5;i++)for(int l=0;l<3;l++){int o=W.object(makeTree(W,i*3+l+1,i==1?9:7,k[i],l));W.place(o,xfT(P(x+l*5.2f-0,z0-16-i*7)));}}
  for(int s=0;s<6;s++){int o=W.object(makeTopiary(W,s+1,s,2.2f,0));W.place(o,xfT(P(16+s*2.2f,z0)));o=W.object(makeTopiary(W,s+1,s,2.2f,1));W.place(o,xfT(P(16+s*2.2f,z0-3)));}
  for(int k=0;k<7;k++)for(int l=0;l<3;l++){Pal p=palette(k);int o=flowerPatch(W,(FlowerKind)k,p.c[k%4],.5f,l==2?1:l*.5f,1,l);W.place(o,xfT(P(16+k*1.25f,z0+6-l*1.3f)));}
  {Bin b;hedge(W,b,Path({P(30,z0+4),P(34,z0+3),P(37,z0+5)}),1.0f,.6f,0,2);b.merge(balustrade(W,Path({P(30,z0+6.5f),P(37,z0+6.5f)})));W.addStatic(b);}
  {Lch iv{.88f,.024f,84};Bin b;b.merge(column(W,.35f,4.5f,iv,0),xfT(P(31,z0)));b.merge(archway(W,3,1.5f,2,1,4.3f,iv,0),xfT(P(34,z0)));b.merge(dome(W,2,2.2f,W.K.copperRoof(),12,0),xfT(P(40,z0)+vec3(0,2,0)));b.merge(finial(W,1.6f,0),xfT(P(40,z0)+vec3(0,4.2f,0)));b.merge(spire(W,1.6f,5,W.K.slate({.62f,.06f,300}),8,0),xfT(P(45,z0)+vec3(0,2,0)));b.merge(urn(W,.4f,.8f,iv,0),xfT(P(37.5f,z0+2)));b.merge(bench(W,1.6f,0),xfT(P(39.5f,z0+4)));b.merge(gearLamp(W,2.6f,0),xfT(P(41.5f,z0+4)));W.addStatic(b);}
  // kinematics
  Mech&M=W.M;M.prefix="show";vec3 c=P(50,z0+2);int s=M.root(c+vec3(-7,.35f,3),{1,0,0},2*PI/40,"show.shaft");M.S[s].hi=9;M.S[s].r=.045f;for(int i=0;i<8;i++){vec3 b=c+vec3(-6.4f+i*1.05f,.9f,3);auto q=camFlower(W,"show.flower."+std::to_string(i),s,.6+i*1.05,i*.75,b,1.5f,palette(i).c[0],i<4?0:1);printf("flower %d open %.2f lift %.3f\n",i,q.open,q.lift);}bearings(W,s,.1,8.8,2.9,{.86f,.03f,84},0);
  int s2=M.root(c+vec3(2,3.4f,-4),{0,0,1},.03,"show.wheelshaft");M.S[s2].lo=-1.2;M.S[s2].hi=1.2;M.S[s2].r=.14f;scoopWheel(W,"show.wheel",s2,0,3.2f,1.2f,24,{.60f,.07f,62},c.y+.8f,0);
  int s3=M.root(c+vec3(-4,3.2f,-4),{0,0,1},-2*PI/3600,"show.arbor");auto st=solveRatio(1/12.,2,18,72);printf("ratio stages:");for(auto&q:st)printf(" %d/%d",q.first,q.second);printf("\n");auto t=goingTrain(W,s3,.2,.03,4,st,"show.train");clockFace(W,"show.clock",c+vec3(-4,3.2f,-3.4f),{0,0,1},1.3f,s3,t.back(),0);
  {GearStyle g;g.body=4;g.width=.35f;int s4=M.root(c+vec3(-12,.4f,8),{0,1,0},.02,"show.bed-shaft");int gi=M.gear(s4,.12,34,0,g,EXT,"show.bed");plantBed(W,gi,3,0,500);int g2=M.meshAt(gi,28,c+vec3(-8,.4f,8),g,"show.bed2");plantBed(W,g2,4,0,90);}
}
