// crystalgeo.cpp — crystal polyhedra from face normals and distances, the way real habits are described
#include "world.h"
#include <map>
Mesh convexMesh(const std::vector<Plane>&pl,float bevel){
  struct FP{std::vector<vec3> v;std::vector<int> nb;std::vector<int> id;}; int n=pl.size();std::vector<FP> fp(n);std::vector<vec3> V;
  auto vid=[&](vec3 p){for(size_t i=0;i<V.size();i++)if(length2(V[i]-p)<1e-10f)return (int)i;V.push_back(p);return (int)V.size()-1;};
  for(int i=0;i<n;i++){Frame f(pl[i].n);vec3 o=pl[i].n*pl[i].d;std::vector<vec3> v={o-f.t*50.f-f.b*50.f,o+f.t*50.f-f.b*50.f,o+f.t*50.f+f.b*50.f,o-f.t*50.f+f.b*50.f};std::vector<int> nb(4,-1); // nb[k]: plane that made edge k -> k+1
    for(int j=0;j<n&&v.size();j++){if(j==i)continue;std::vector<vec3> w;std::vector<int> wb;int m=v.size();for(int k=0;k<m;k++){vec3 a=v[k],b=v[(k+1)%m];float da=dot(a,pl[j].n)-pl[j].d,db=dot(b,pl[j].n)-pl[j].d;
          if(da<=0){w.push_back(a);if(db>0){wb.push_back(nb[k]);w.push_back(mix(a,b,da/(da-db)));wb.push_back(j);}else wb.push_back(nb[k]);}else if(db<=0){w.push_back(mix(a,b,da/(da-db)));wb.push_back(nb[k]);}}
      v.swap(w);nb.swap(wb);}
    // drop degenerate edges
    std::vector<vec3> w;std::vector<int> wb;int m=v.size();for(int k=0;k<m;k++)if(length2(v[k]-v[(k+1)%m])>1e-10f){w.push_back(v[k]);wb.push_back(nb[k]);}
    if(w.size()>=3){fp[i].v=w;fp[i].nb=wb;}}
  Mesh M;std::map<std::pair<int,int>,uint32_t> at;/*(face,vertex)->inset vertex*/std::map<int,std::vector<std::pair<int,uint32_t>>> cap;
  for(int i=0;i<n;i++){auto&F=fp[i];int m=F.v.size();if(m<3)continue;F.id.resize(m);for(int k=0;k<m;k++)F.id[k]=vid(F.v[k]);
    vec3 c(0);for(auto&p:F.v)c+=p/float(m);float rin=1e9f;std::vector<vec3> in(m);for(int k=0;k<m;k++){vec3 e=normalize(F.v[(k+1)%m]-F.v[k]);in[k]=cross(pl[i].n,e);if(dot(in[k],c-F.v[k])<0)in[k]=-in[k];rin=std::min(rin,dot(in[k],c-F.v[k]));}
    float b=std::min(bevel,rin*.35f);std::vector<uint32_t> q;for(int k=0;k<m;k++){vec3 a=in[(k+m-1)%m],d=in[k];float g=dot(a,d);float s=b/std::max(.12f,1+g);vec3 p=F.v[k]+(a+d)*s;uint32_t id=M.P.size();M.P.push_back(p);M.N.push_back(pl[i].n);at[{i,F.id[k]}]=id;cap[F.id[k]].push_back({i,id});q.push_back(id);}
    for(int k=1;k+1<m;k++)M.F.push_back({q[0],q[k],q[k+1]});}
  auto tri=[&](uint32_t a,uint32_t b,uint32_t c){vec3 g=cross(M.P[b]-M.P[a],M.P[c]-M.P[a]);if(length2(g)<1e-18f)return;if(dot(g,M.N[a]+M.N[b]+M.N[c])<0)std::swap(b,c);M.F.push_back({a,b,c});};
  for(auto&f:M.F){vec3 g=cross(M.P[f[1]]-M.P[f[0]],M.P[f[2]]-M.P[f[0]]);if(dot(g,M.N[f[0]])<0)std::swap(f[1],f[2]);}
  for(int i=0;i<n;i++){auto&F=fp[i];int m=F.v.size();for(int k=0;k<m;k++){int j=F.nb[k];if(j<=i||j<0||fp[j].v.empty())continue;int A=F.id[k],B=F.id[(k+1)%m];auto q=[&](int f,int v)->int{auto it=at.find({f,v});return it==at.end()?-1:(int)it->second;};int a=q(i,A),b=q(i,B),c=q(j,B),d=q(j,A);if(a<0||b<0||c<0||d<0)continue;tri(a,b,c);tri(a,c,d);}}
  for(auto&[v,l]:cap){if(l.size()<3)continue;vec3 nn(0),c(0);for(auto&e:l){nn+=M.N[e.second];c+=M.P[e.second]/float(l.size());}Frame f(normalize(nn));std::sort(l.begin(),l.end(),[&](auto&a,auto&b){vec3 x=M.P[a.second]-c,y=M.P[b.second]-c;return std::atan2(dot(x,f.b),dot(x,f.t))<std::atan2(dot(y,f.b),dot(y,f.t));});for(size_t k=1;k+1<l.size();k++)tri(l[0].second,l[k].second,l[k+1].second);}
  return M;}
Mesh quartzMesh(float L,float r,uint32_t seed,float bevel){Rng q(seed);std::vector<Plane> P;float tw=q.f(0,1.f);const float A=51.8f*PI/180; // angle between a rhombohedral face normal and the c-axis
  for(int k=0;k<6;k++){float a=tw+k*PI/3;float tilt=q.f(.004f,.030f);P.push_back({normalize(vec3(std::cos(a),tilt,std::sin(a))),r*q.f(.80f,1.08f)});}
  int big=q.i(2);for(int k=0;k<6;k++){float a=tw+k*PI/3;bool R=(k&1)==big;vec3 n(std::cos(a)*std::sin(A),std::cos(A),std::sin(a)*std::sin(A));P.push_back({n,L*std::cos(A)+r*(R?q.f(-.05f,.16f):q.f(.10f,.42f))});}
  P.push_back({vec3(0,-1,0),r*1.2f});return convexMesh(P,bevel);}
Mesh seleniteMesh(float L,float r,uint32_t seed,float bevel){Rng q(seed);std::vector<Plane> P;auto add=[&](float a,float d){a*=PI/180;P.push_back({normalize(vec3(std::cos(a),q.f(-.006f,.006f),std::sin(a))),d});};
  // {010} pinacoid pair (wide faces) + {120} prism faces (angle 111 deg), ends cut by a steep slanted form
  float w=r*q.f(.50f,.66f);add(90,w);add(270,w*q.f(.95f,1.05f));for(float a:{34.f,146.f,214.f,326.f})add(a+q.f(-1,1),r*q.f(.86f,1.05f));
  float s=q.f(.8f,1.2f);P.push_back({normalize(vec3(.95f*s,.62f,.12f)),(L)*.62f/length(vec3(.95f*s,.62f,.12f))});P.push_back({normalize(vec3(-.75f,.80f,-.2f)),(L+.7f*r)*.80f/length(vec3(.75f,.80f,.2f))});P.push_back({vec3(0,-1,0),r});return convexMesh(P,bevel);}
