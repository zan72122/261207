// anthropometry of the morphed rest head (mm), compared with published female ranges (see RESEARCH.md)
#include "../src/human.h"
int main(){Human&H=princess().H;auto J=H.joint["body"];auto V=[&](int i){return H.P[i];};
  static const int UP[]={14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786},LO[]={14776,14777,14778,14779,14780,14781,14782,14783,14784};
  vec3 in=V(UP[0]),ex=V(UP[11]);float ut=-1e9f,lt=1e9f;for(int i:UP)ut=std::max(ut,V(i).y);for(int i:LO)lt=std::min(lt,V(i).y);
  printf("fissure length %.1f  height %.1f  intercanthal %.1f  outer canthal %.1f  tilt %.1f deg  eyeball d %.1f\n",length(ex-in)*100,(ut-lt)*100,2*std::fabs(in.x)*100,2*std::fabs(ex.x)*100,std::atan2(ex.y-in.y,std::fabs(ex.x-in.x))*180/PI,princess().eyeR*2000);
  float eyeY=(in.y+ex.y)*.5f;
  std::vector<char> ear(H.P.size(),0);for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mEars,H.VT[f.t[k]])>.12f)ear[f.v[k]]=1;
  auto wid=[&](float y){float w=0;for(auto i:J){vec3 p=V(i);if(!ear[i]&&std::fabs(p.y-y)<.06f&&p.z>-.0f&&std::fabs(p.x)<1.0f)w=std::max(w,std::fabs(p.x));}return 2*w*100;};
  // lips
  {float x0=0,yu=-1e9f,yl=1e9f;for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){vec3 p=V(f.v[k]);x0=std::max(x0,std::fabs(p.x));if(std::fabs(p.x)<.05f){yu=std::max(yu,p.y);yl=std::min(yl,p.y);}}printf("mouth width %.1f  lip block %.1f  lip top y %.3f bottom y %.3f\n",2*x0*100,(yu-yl)*100,yu,yl);float nz=-1e9f;vec3 nt;for(auto i:J){vec3 p=V(i);if(std::fabs(p.x)<.05f&&p.y>yu+.08f&&p.y<eyeY&&p.z>nz){nz=p.z;nt=p;}}printf("nose tip y %.3f z %.3f\n",nt.y,nt.z);}
  float chin=1e9f,zc=-1e9f;for(auto i:J){vec3 p=V(i);if(std::fabs(p.x)<.05f&&p.z>.75f&&p.y>5.5f&&p.y<6.6f)chin=std::min(chin,p.y);}(void)zc;float top=-1e9f;for(auto i:J)top=std::max(top,V(i).y);
  printf("chin y %.2f eye y %.2f top y %.2f | head height %.1f, eye->chin %.1f\n",chin,eyeY,top,(top-chin)*100,(eyeY-chin)*100);for(float y=chin+.1f;y<top;y+=.15f)printf("  y %.2f (chin+%.0f mm): width %.1f\n",y,(y-chin)*100,wid(y));}
