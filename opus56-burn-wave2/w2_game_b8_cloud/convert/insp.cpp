#include <set>
#include "world_setup.h"
void addGameThings(Game&){}
int main(int c,char**v){Game G;G.build0(v[1]);Scene&S=G.S;for(int a=2;a<c;a++){int sid=-1;for(size_t i=0;i<S.st.size();i++)if(S.st[i].id==v[a])sid=i;std::map<int,int> m;for(auto&i:S.insts)if(i.sid==sid)m[i.mesh]++;printf("%s sid %d meshes %zu\n",v[a],sid,m.size());int k=0;for(auto&p:m){auto&q=*S.meshes[p.first];std::set<int> ms;for(auto&t:q.T)ms.insert(t.mat);V3 z=q.bb.size();printf("  mesh %d x%d tris %zu curves %zu spheres %zu size %.1f %.1f %.1f mats:",p.first,p.second,q.T.size(),q.cv.idx.size(),q.sc.size(),z.x,z.y,z.z);for(int x:ms)printf(" %s",S.mats[x].name.c_str());printf("\n");if(++k>8)break;}}}
