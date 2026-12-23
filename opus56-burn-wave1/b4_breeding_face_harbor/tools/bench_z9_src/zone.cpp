// amplifier test bench (not part of the scene): one of everything
#include "amp.h"
extern "C" void zone_build(World&W){
  HouseSpec s;float x=-9;for(int i=0;i<6;i++){s.seed=i+1;s.w=6+i%3;s.d=9;s.floors=2+i%3;s.roof=(HouseSpec::Roof)(i%5);s.wall=(HouseSpec::Wall)(i%6);s.lod=0;s.shop=i%3;s.wreath=i%2;s.dormers=i==1?2:0;s.balcony=i==3;s.shutters=i==4;static Lch cs[6]={{.62f,.12f,35},{.70f,.09f,75},{.86f,.03f,85},{.45f,.10f,30},{.62f,.02f,70},{.55f,.08f,230}};s.col=cs[i];s.d=9;Bin b=makeHouse(W,s);printf("house %d: %zu tris\n",i,b.tris());int o=W.object(b);W.place(o,xfT({-9-s.d*.5f,0,-6.f-i*9.f})*xfR({0,1,0},PI/2));}
  int lp=W.object(makeLampPost(W,1));for(int i=0;i<6;i++)W.place(lp,xfT({3.8f,0,-2.f-i*9}));
  for(int l=0;l<4;l++){Bin b=makeConifer(W,l+1,6,l);printf("conifer lod%d %zu\n",l,b.tris());int o=W.object(b);W.place(o,xfT({0.f+l*4,0,-24.f}));}
  Bin t=makeBareTree(W,3,6,0);printf("bare tree %zu\n",t.tris());W.place(W.object(t),xfT({-4,0,-14}));
  W.place(W.object(makeRock(W,2,{1,.7f,.8f})),xfT({2,.2f,-9}));
  for(int p=0;p<6;p++){Villager v;v.seed=p+2;v.pose=p;v.skirt=p%2;v.coat={.4f+.05f*p,.1f,p*60.f};Bin b=makeVillager(W,v);if(!p)printf("villager %zu\n",b.tris());W.place(W.object(b),xfT({-5.f+p*1.3f,0,-10}));}
  Bin g;Mesh gr=sheet({-9,0,60},{14.5f,0,0},{0,0,-140},1,1);g.add(W.K.cobble({.45f,.02f,260}),gr);fence(W,g,Path({{-2,0,-18},{4,0,-18}}));lightString(W,g,{-8,4,-12},{4,3.6f,-11},.6f);W.addStatic(g);}
