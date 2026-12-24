#include "garden.h"
extern "C" void zone_build(World&W){
  vec3 D=gTrunk.brDir,N=gTrunk.brN;printf("dir %.3f %.3f N %.3f %.3f\n",D.x,D.z,N.x,N.z);vec3 A(BR_AX,0,BR_AZ),B(BR_BX,0,BR_BZ);float L=length(B-A);printf("L %.1f\n",L);
  for(float s=-30;s<=L+30;s+=5){vec3 p=A+D*s;printf("s %.0f (%.0f,%.0f) h %.1f  +5 %.1f -5 %.1f +12 %.1f -12 %.1f canal d %.1f\n",s,p.x,p.z,W.T.h(p.x,p.z),W.T.h(p.x+N.x*5,p.z+N.z*5),W.T.h(p.x-N.x*5,p.z-N.z*5),W.T.h(p.x+N.x*12,p.z+N.z*12),W.T.h(p.x-N.x*12,p.z-N.z*12),Terrain::canal(p.x,p.z));}
  for(auto&s:gTrunk.spans)printf("span s=%.2f c(%.2f %.2f %.2f) r %.2f\n",dot(vec3(s.c.x,0,s.c.z)-A,D),s.c.x,s.c.y,s.c.z,s.r);
  for(int i:gTrunk.idlers){vec3 c=W.M.centre(i).f();printf("idler s=%.2f y %.2f r %.2f h %.2f\n",dot(vec3(c.x,0,c.z)-A,D),c.y,W.M.G[i].ra(),W.T.h(c.x,c.z));}
  {vec3 c=W.M.centre(0).f();for(auto&g:W.M.G)if(g.name=="bridge.pinion"){c=W.M.centre(g.id).f();printf("pinion s=%.2f y %.2f n %.2f\n",dot(vec3(c.x,0,c.z)-A,D),c.y,dot(vec3(c.x,0,c.z)-A,N));}}
  for(auto&l:gTrunk.lines)if(l.first=="north-line"||l.first.find("mills")!=std::string::npos){printf("line %s:",l.first.c_str());for(auto&p:l.second)printf(" (%.1f %.1f %.1f h%.1f s%.1f n%.1f)",p.x,p.y,p.z,W.T.h(p.x,p.z),dot(vec3(p.x,0,p.z)-A,D),dot(vec3(p.x,0,p.z)-A,N));printf("\n");}
  for(auto&s:W.M.S)if(s.visible&&s.hi>s.lo){vec3 p=(s.p+s.A*s.lo).f(),q=(s.p+s.A*s.hi).f();if(std::min(p.z,q.z)<-95&&std::max(p.z,q.z)>-200&&p.x>-110&&p.x<110)printf("shaft %d %s r %.2f (%.1f %.1f %.1f)->(%.1f %.1f %.1f) lo %.2f hi %.2f\n",s.id,s.name.c_str(),s.r,p.x,p.y,p.z,q.x,q.y,q.z,s.lo,s.hi);}
  float cl=canalLength();printf("canal L %.1f\n",cl);for(float s=0;s<=cl;s+=8){vec3 p=canalPoint(s),d=canalDir(s);vec3 r(-d.z,0,d.x);printf("c %.0f (%.1f %.1f %.1f) R: ",s,p.x,p.y,p.z);for(float o:{-30.f,-20.f,-12.f,-8.f,-5.f,-4.f,-3.f,0.f,3.f,4.f,5.f,8.f,12.f,20.f,30.f}){printf("%.1f ",W.T.h(p.x+r.x*o,p.z+r.z*o));}printf("\n");}
}
