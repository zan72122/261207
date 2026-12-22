#include "human.h"
#include <nlohmann/json.hpp>
#include <zlib.h>
#include <sstream>
std::vector<uint8_t> gunzip(const std::string&fn){gzFile f=gzopen(fn.c_str(),"rb");std::vector<uint8_t> o;if(!f){printf("missing %s\n",fn.c_str());exit(1);}uint8_t b[65536];int n;while((n=gzread(f,b,sizeof b))>0)o.insert(o.end(),b,b+n);gzclose(f);return o;}
float sampleMask(const std::vector<uint8_t>&m,vec2 uv){float x=sat(uv.x)*2047,y=(1-sat(uv.y))*2047;int i=std::min(2046,(int)x),j=std::min(2046,(int)y);float a=x-i,b=y-j;auto G=[&](int p,int q){return m[(size_t)q*2048+p]/255.f;};return mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b);}
void Human::load(){std::string d=gData+"/makehuman_cc0/";auto o=gunzip(d+"base.obj.gz");std::istringstream in(std::string(o.begin(),o.end()));std::string l;int cur=-1;
  while(std::getline(in,l)){if(l[0]=='v'&&l[1]==' '){vec3 p;sscanf(l.c_str()+2,"%f %f %f",&p.x,&p.y,&p.z);P.push_back(p);}else if(l[0]=='v'&&l[1]=='t'){vec2 p;sscanf(l.c_str()+3,"%f %f",&p.x,&p.y);VT.push_back(p);}else if(l[0]=='g'){std::string n=l.substr(2);while(n.size()&&(n.back()=='\r'||n.back()==' '))n.pop_back();if(!gid.count(n)){gid[n]=grp.size();grp.push_back(n);}cur=gid[n];}
    else if(l[0]=='f'){Face f;f.grp=cur;std::istringstream s(l.substr(2));std::string t;while(s>>t){int a=0,b=0;sscanf(t.c_str(),"%d/%d",&a,&b);f.v.push_back(a-1);f.t.push_back(b-1);}F.push_back(f);}}
  auto js=gunzip(d+"rig.json.gz");auto J=nlohmann::json::parse(js.begin(),js.end());
  for(auto&[k,v]:J["groups"].items()){if(k.rfind("joint-",0)!=0&&k!="body")continue;auto&vv=joint[k];for(auto&r:v)for(int i=r[0];i<=(int)r[1];i++)vv.push_back(i);}
  // topological order
  std::map<std::string,bool> done;auto&JB=J["bones"];std::function<void(const std::string&)> addb=[&](const std::string&n){if(done[n])return;auto&b=JB[n];std::string p=b.value("parent","");if(p.size())addb(p);done[n]=true;Bone x;x.name=n;x.parent=p.size()?bi[p]:-1;bi[n]=B.size();B.push_back(x);};for(auto&[k,v]:JB.items())addb(k);
  wt.resize(P.size());for(auto&[k,v]:J["weights"].items()){int b=bi[k];for(auto&e:v)wt[(int)e[0]].push_back({b,(float)e[1]});}
  // head/tail strategies
  jointSpec=JB.dump();
  mLips=gunzip(d+"mask_lips.gray.gz");mNails=gunzip(d+"mask_fingernails.gray.gz");mLids=gunzip(d+"mask_eyelids.gray.gz");mEars=gunzip(d+"mask_ears.gray.gz");mMouth=gunzip(d+"mask_inside-mouth.gray.gz");}
void Human::target(const std::string&f,float w){if(w==0)return;auto o=gunzip(gData+"/makehuman_cc0/targets/"+f+".target.gz");usedTargets.push_back(f);const char*s=(const char*)o.data(),*e=s+o.size();std::string buf(s,e);std::istringstream in(buf);std::string l;while(std::getline(in,l)){if(l.empty()||l[0]=='#')continue;int i;float x,y,z;if(sscanf(l.c_str(),"%d %f %f %f",&i,&x,&y,&z)==4&&i<(int)P.size())P[i]+=vec3(x,y,z)*w;}}
vec3 Human::jc(const std::string&n)const{auto&v=joint.at(n);vec3 s(0);for(auto i:v)s+=P[i];return s/float(v.size());}
void Human::rig(){auto JB=nlohmann::json::parse(jointSpec);for(auto&b:B){auto&j=JB[b.name];auto pos=[&](nlohmann::json&e)->vec3{std::string s=e["strategy"];if(s=="CUBE")return jc(e["cube_name"]);if(s=="VERTEX")return P[(int)e["vertex_index"]];vec3 q(0);int n=0;for(auto&i:e["vertex_indices"]){q+=P[(int)i];n++;}return q/float(n);};b.h=pos(j["head"]);b.t=pos(j["tail"]);b.G=Xf();}}
void Human::rot(const std::string&n,vec3 ax,float deg){int i=b(n);Xf R=xfR(ax,deg*PI/180);loc[i]=loc.count(i)?R*loc[i]:R;}
void Human::rotG(const std::string&n,const Xf&R){glob[b(n)]=R;}
void Human::solve(int upto){for(size_t i=0;i<B.size();i++){auto&x=B[i];Xf pg=x.parent>=0?B[x.parent].G:Xf();Xf R=pg;R.t=vec3(0);if(glob.count(i))R=glob[i];else if(loc.count(i))R=R*loc[i];vec3 nh=pg.pt(x.h);R.t=nh-R.vec(x.h);x.G=R;if((int)i==upto)return;}}
vec3 Human::jpos(const std::string&n){solve();auto&x=B[b(n)];return x.G.pt(x.h);}
vec3 Human::toWorld(vec3 r,const std::string&n){return world.pt(B[b(n)].G.pt(r));}
void Human::skin(){solve();W.resize(P.size());int hd=b("head");for(size_t i=0;i<P.size();i++){vec3 s(0);float w=0;for(auto&e:wt[i]){s+=B[e.first].G.pt(P[i])*e.second;w+=e.second;}W[i]=world.pt(w>0?s/w:B[hd].G.pt(P[i]));}}
