// geomstat DIR/geom.bin — 種類×距離×構造物の三角形数
#include <cstdint>
#include "geomio.h"
#include <map>
#include <fstream>
#include <sstream>
int main(int c,char**v){std::vector<Piece> P;loadGeom(v[1],P);std::vector<std::string> nm;{std::ifstream f(std::string(v[2])+"/sems.tsv");std::string l;while(std::getline(f,l)){std::stringstream s(l);std::string a,b;std::getline(s,a,'\t');std::getline(s,b,'\t');std::string q;for(char ch:b){if(isdigit(ch)){if(q.empty()||q.back()!='#')q+='#';}else q+=ch;}nm.push_back(q);}}
 static const char*KN[]={"solid","foliage","mover","far","water","window","mfol"};size_t kt[7]={},kv[7]={};std::map<std::pair<int,int>,size_t> kd;std::map<std::string,size_t> kn[7],kc[7];for(auto&p:P){size_t n=p.I.size()/3;kt[p.kind]+=n;kv[p.kind]+=p.V.size();kd[{p.kind,p.d<10?0:p.d<30?1:p.d<70?2:p.d<140?3:p.d<400?4:5}]+=n;kn[p.kind][p.sem<(int)nm.size()&&p.sem>=0?nm[p.sem]:"extra"]+=n;kc[p.kind]["c"+std::to_string(p.cls)]+=n;}
 printf("pieces %zu\n%-9s %9s %9s |   <10     <30     <70    <140    <400    more\n",P.size(),"","tris","verts");for(int k=0;k<7;k++){printf("%-9s %9zu %9zu |",KN[k],kt[k],kv[k]);for(int b=0;b<6;b++)printf(" %7zu",kd[{k,b}]);printf("\n");}
 int top=c>3?atoi(v[3]):14;for(int k=0;k<7;k++){for(auto*m:{&kc[k],&kn[k]}){std::vector<std::pair<size_t,std::string>> o;for(auto&q:*m)o.push_back({q.second,q.first});std::sort(o.rbegin(),o.rend());printf("%s:",KN[k]);for(int i=0;i<(int)o.size()&&i<top;i++)printf(" %s=%zuk",o[i].second.c_str(),(o[i].first+500)/1000);printf("\n");}}}
