// pano_main.cpp — 遠景だけを元のパストレーサーで円筒パノラマに描く。昼の光の層と、灯りだけの層を別々に出す
// b4_pano day|lamps OUT x y z tmin w h spp [cropx0 cropx1]
#include "worldmain.h"
int main(int argc,char**argv){std::string mode=argv[1],out=argv[2];auto f=[&](int i){return (float)atof(argv[i]);};bool lamps=mode=="lamps";World W;W.lampsOn=lamps;buildWorld(W,"123456",false);auto&S=W.S;
  auto es=S.envSmooth;S.aerial.beta=.5f/5200;S.aerial.H=1100;S.aerial.start=90;S.aerial.skyDist=0;S.aerial.tint=vec3(.80f,1.f,1.28f);
  if(lamps){S.sun.E=vec3(1e-9f);S.env=[](vec3){return vec3(1e-7f);};S.envSmooth=S.env;S.aerial.col=[](vec3){return vec3(0);};}else{gPano.noEmit=true;S.aerial.col=[es](vec3 d){vec3 q=normalize(vec3(d.x,std::max(.035f,d.y*.35f+.03f),d.z));return es(q)*.92f;};}
  Camera c;c.pos={f(3),f(4),f(5)};c.at=c.pos+vec3(0,0,-1);c.fov=40;c.w=f(7);c.h=f(8);c.exposure=lamps?6.f:1.45f;gPano.on=true;gPano.tmin=f(6);RenderOpts o;o.scale=1;o.spp=f(9);o.out=out;o.clamp=8;o.bloom=0;if(argc>11){o.cx0=f(10);o.cx1=f(11);}renderScene(S,c,o);printf("total %.1fs\n",nowS());fflush(stdout);_exit(0);}
