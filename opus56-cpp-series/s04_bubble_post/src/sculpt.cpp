// sculpt.cpp — hand sculpting of the rest-pose head after the morph targets: smooth spatial warps in decimetres, plus a proportion report in mm
#include "human.h"
static float bell(float d,float r0,float r1){return 1-smooth(r0,r1,d);}
void sculptPrincess(Human&H){
  auto&P=H.P;vec3 e0=H.jc("joint-l-eye");float ey=e0.y;
  // landmarks before the warp
  const int INN=14772,OUT=14786;vec3 c0=(P[INN]+P[OUT])*.5f;
  std::vector<vec3> Q=P;
  pfor(P.size(),[&](size_t i){vec3 p=P[i];float sg=p.x<0?-1.f:1.f,ax=std::fabs(p.x);
    // 1. narrow the skull and cheeks without touching the features in the middle
    float wh=smooth(ey-1.45f,ey-.75f,p.y);if(ax>0&&ax<1.4f){float x0=.30f,t=std::max(0.f,ax-x0);float k=mix(.66f,.76f,smooth(ey+.15f,ey+.75f,p.y));k=mix(k,.60f,gauss(p.y-(ey-.72f),.24f));float nx=x0+t-(1-k)*t*t/(t+.10f);if(ax>x0)ax=mix(ax,nx,wh);}
    // 2. taper the jaw towards a small chin
    {float t=smooth(ey-.50f,ey-1.12f,p.y)*smooth(ey-1.75f,ey-1.25f,p.y)*smooth(-.25f,.35f,p.z);ax*=1-.10f*t;}
    p.x=sg*ax;
    // 3. larger eyes: scale lids, socket and eyeball together about the lid centre
    {vec3 c(sg*std::fabs(c0.x),c0.y,c0.z);vec3 d=p-c;d.z*=.55f;float w=bell(length(d),.15f,.40f);if(p.z>.2f){vec3 q=p-c;p.x+=w*(q.x*.270f+sg*.022f);p.y+=w*(q.y*.060f);p.z+=w*(q.z*.09f);}}
    // 4. slender neck, set slightly back
    {float w=smooth(ey-2.35f,ey-1.75f,p.y)*(1-smooth(ey-1.22f,ey-.86f,p.y+.55f*(p.z-.15f)));if(std::fabs(p.x)<1.1f){p.x*=1-.23f*w;float zc=-.12f;p.z=zc+(p.z-zc)*(1-.12f*w);}}
    Q[i]=p;},4096);
  P=Q;}
void faceReport(Human&H){auto&P=H.P;std::vector<vec3> b;for(auto&f:H.F)if(f.grp==H.gid["body"])for(auto v:f.v)b.push_back(P[v]);vec3 inn=P[14772],out=P[14786];float upY=-1e9f,loY=1e9f;for(int i:{14772,14773,14774,14775,14794,14795,14791,14790,14789,14788,14787,14786})upY=std::max(upY,P[i].y);for(int i:{14776,14777,14778,14779,14780,14781,14782,14783,14784})loY=std::min(loY,P[i].y);
  vec3 lo(1e9f),hi(-1e9f);for(auto&f:H.F)if(f.grp==H.gid["helper-l-eye"])for(auto v:f.v){lo=vmin(lo,P[v]);hi=vmax(hi,P[v]);}vec3 e=(lo+hi)*.5f;
  auto w=[&](float y,float dy,float zmin,float xmax){float m=0;for(auto&p:b)if(std::fabs(p.y-y)<dy&&p.z>zmin&&std::fabs(p.x)<xmax)m=std::max(m,std::fabs(p.x));return m*200;};
  float nz=-1e9f,ny=0;for(auto&p:b)if(std::fabs(p.x)<.03f&&p.y<e.y-.1f&&p.y>e.y-.6f&&p.z>nz){nz=p.z;ny=p.y;}float lx=0,lt=-1e9f,lb=1e9f;for(auto&f:H.F)if(f.grp==H.gid["body"])for(size_t k=0;k<f.v.size();k++)if(sampleMask(H.mLips,H.VT[f.t[k]])>.5f){vec3 p=P[f.v[k]];lx=std::max(lx,std::fabs(p.x));lt=std::max(lt,p.y);lb=std::min(lb,p.y);}
  float cy=1e9f;for(auto&p:b)if(std::fabs(p.x)<.04f&&p.z>nz-.42f&&p.y>e.y-1.6f&&p.y<e.y-.6f)cy=std::min(cy,p.y);float zn=-1e9f;for(auto&p:b)if(std::fabs(p.y-(e.y-1.65f))<.06f&&std::fabs(p.x)<.7f)zn=std::max(zn,p.z);
  printf("[face mm] fissure %.1f aperture %.1f intercanthal %.1f PD %.1f eyeball %.1f tilt %.1f\n",length(out-inn)*100,(upY-loY)*100,inn.x*200,e.x*200,(hi.x-lo.x)*100,std::atan2(out.y-inn.y,out.x-inn.x)*180/PI);
  printf("[face mm] width eye %.0f cheek(-25) %.0f mouth-level(-68) %.0f jaw(-90) %.0f chin(-103) %.0f neck %.0f\n",w(e.y,.05f,.12f,1),w(e.y-.25f,.05f,.12f,1),w(e.y-.68f,.05f,.2f,1),w(e.y-.90f,.04f,.3f,1),w(e.y-1.03f,.04f,.4f,1),w(e.y-1.6f,.06f,-2,.9f));
  printf("[face mm] eye->nosetip %.1f eye->liptop %.1f eye->lipbot %.1f eye->chin %.1f mouth width %.1f nose z over eye %.1f nose width %.1f eye y %.3f z %.3f\n",(e.y-ny)*100,(e.y-lt)*100,(e.y-lb)*100,(e.y-cy)*100,lx*200,(nz-e.z)*100,w(ny-.06f,.05f,nz-.34f,.30f),e.y,e.z);}
