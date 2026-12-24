// sem.cpp — semantic registry and semantics.json (written in the same run that builds the geometry)
#include "world.h"
#include <set>
Sem& World::begin(const std::string&id,const std::string&type){Sem s;s.id=id;s.type=type;s.zone=curZone;std::string base=id;static std::set<std::string> used;int k=2;while(!used.insert(s.id).second)s.id=base+"#"+std::to_string(k++);sem.reserve(200000);sem.push_back(s);semStack.push_back(sem.size()-1);built.push_back(s.id);return sem.back();}
void World::end(){semStack.pop_back();}
void World::grow(vec3 a,vec3 b){for(int i:semStack){sem[i].lo=vmin(sem[i].lo,a);sem[i].hi=vmax(sem[i].hi,b);}}
Sem& World::note(const std::string&id,const std::string&t,vec3 c,vec3 sz){Sem&s=begin(id,t);sz=vec3(std::fabs(sz.x),std::fabs(sz.y),std::fabs(sz.z));s.lo=c-sz*.5f;s.hi=c+sz*.5f;end();return s;}
static std::string v3(vec3 v){char b[96];snprintf(b,96,"[%.3f,%.3f,%.3f]",v.x,v.y,v.z);return b;}
int writeSemantics(World&W,const std::string&fn,const std::string&list){FILE*f=fopen(fn.c_str(),"w");if(!f)return -1;fprintf(f,"{\"units\":\"metres\",\"axes\":\"x east, y up, z south\",\"time_s\":%.2f,\"entries\":[\n",W.M.T);int n=0;
  for(size_t i=0;i<W.sem.size();i++){const Sem&s=W.sem[i];vec3 lo=s.lo,hi=s.hi;if(lo.x>hi.x){lo=hi=s.pivot;}if(s.cyl&&length2(s.cd)>0){/* round parts: exact extents of the cylinder instead of the box of a rotated prototype */vec3 a=normalize(s.cax);float R=std::max(s.cd.x,s.cd.z)*.5f,L=s.cd.y*.5f;vec3 e;for(int k=0;k<3;k++)e[k]=R*std::sqrt(std::max(0.f,1-a[k]*a[k]))+L*std::fabs(a[k]);lo=s.cc-e;hi=s.cc+e;}vec3 c=(lo+hi)*.5f,d=hi-lo;fprintf(f,"%s{\"id\":\"%s\",\"type\":\"%s\",\"zone\":%d,\"position\":%s,\"bounds\":%s,",n?",\n":"",s.id.c_str(),s.type.c_str(),s.zone,v3(c).c_str(),v3(d).c_str());
    if(s.movable.size())fprintf(f,"\"movable\":{\"kind\":\"%s\",\"axis\":%s,\"pivot\":%s,\"direction\":\"%s\",\"amount_deg_or_m\":%.3f,\"omega_rad_s\":%.6f,\"pose\":%.5f},",s.movable.c_str(),v3(s.axis).c_str(),v3(s.pivot).c_str(),s.dir>0?"ccw_about_axis":"cw_about_axis",s.amount,s.omega,s.angle);else fprintf(f,"\"movable\":null,");
    if(s.react.size())fprintf(f,"\"interact\":{\"point\":%s,\"reaction\":\"%s\"},",v3(s.hasTouch?s.touch:c).c_str(),s.react.c_str());else fprintf(f,"\"interact\":null,");
    if(s.cyl){bool given=length2(s.cd)>0;vec3 cc=given?s.cc:c,cd=given?s.cd:vec3(std::max(d.x,d.z),d.y,std::max(d.x,d.z));fprintf(f,"\"collision\":{\"shape\":\"cylinder\",\"center\":%s,\"size\":%s,\"axis\":%s}",v3(cc).c_str(),v3(cd).c_str(),v3(s.cax).c_str());}else fprintf(f,"\"collision\":{\"shape\":\"box\",\"center\":%s,\"size\":%s}",v3(c).c_str(),v3(d).c_str());
    if(s.extra.size())fprintf(f,",%s",s.extra.c_str());fprintf(f,"}");n++;}
  fprintf(f,"\n],\"count\":%d}\n",n);fclose(f);if(list.size()){FILE*g=fopen(list.c_str(),"w");for(auto&s:W.built)fprintf(g,"%s\n",s.c_str());fclose(g);}return n;}
