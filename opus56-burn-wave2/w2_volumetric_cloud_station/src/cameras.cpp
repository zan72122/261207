#include "render/render.h"
// 納品画角8点＋監査用。すべて同一シーンを撮る
std::vector<Camera> cameras(const World&W){std::vector<Camera> v;auto add=[&](const char*n,V3 e,V3 a,float f,int w=1920,int h=1080,float ex=1){Camera c;c.name=n;c.eye=e;c.at=a;c.hfov=f;c.w=w;c.h=h;c.expo=ex;v.push_back(c);};
  V3 E(4,9.2f,20.5f);auto dirc=[](float az,float el){float a=radians(az),e=radians(el);return V3(sinf(a)*cosf(e),sinf(e),-cosf(a)*cosf(e));};
  add("01_wide",E,E+dirc(-22.5f,-7.5f)*100,76);add("02_wide_noprincess",E,E+dirc(-22.5f,-7.5f)*100,76);
  V3 pr(-12.6f,0,.55f);add("03_princess",pr+V3(-2.6f,1.35f,2.7f),pr+V3(.12f,.86f,0),38,1440,1800,.78f);v.back().local=.36f;add("04_face",pr+V3(-.80f,1.37f,.72f),pr+V3(-.035f,1.318f,.05f),23,1600,1600,.756f);v.back().local=.36f;
  add("05_mid_train",V3(-246,49,-196),V3(-143,-10,-167),56);
  add("06_far_tele",V3(6,12,10),W.tower+V3(60,322,0),19.5f);
  add("07_overhead",V3(60,640,190),V3(-130,-60,-190),62);
  add("08_cloudlight",V3(-102.5f,.3f,-64.5f),V3(-119.5f,-3.0f,-113),58);add("t_station",V3(-24,2.8f,22),V3(4,.2f,-2),48);add("t_awning",V3(13.5f,1.55f,1.1f),V3(-4,1.6f,-1.6f),60);
  add("t_cloud",V3(0,120,0),V3(0,120,0)+dirc(-25,-9)*100,80);add("t_top",V3(-300,2600,-300),V3(-301,0,-301),70);add("t_side",V3(60,30,60),V3(-10,-10,-10),60);
  add("t_loco",V3(-74,13,-122),V3(-119,-3.0f,-100),60);add("t_zoom",E,E+dirc(-44.5f,-3.6f)*100,16);add("t_wake",V3(-168,16,-34),V3(-120,-5,-126),58);add("t_wake2",V3(-60,34,-250),V3(-128,-5,-150),55);add("t_w3",V3(-58,26,-214),V3(-126,-7,-140),60);add("t_w4",V3(-120,52,-370),V3(-170,-9,-225),62);add("t_w5",V3(-62,25,-306),V3(-160,-9,-206),62);add("t_w6",V3(70,470,150),V3(-150,-60,-215),58);add("t_beam",V3(-3.6f,1.7f,5.2f),V3(6.5f,1.9f,-3.4f),62);add("t_gap",V3(-60,46,-170),V3(-300,-300,-560),62);
  return v;}
