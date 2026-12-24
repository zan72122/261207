#!/bin/bash
# builds wip/R2_west/tools/cross from the current engine sources (nothing outside this folder is written)
R=$(cd "$(dirname "$0")/../../.." && pwd); D=$R/wip/R2_west/tools; cd $D; python3 - $R <<'P'
import sys
R=sys.argv[1]; s=open(R+'/src/main.cpp').read(); i=s.index('  printf("%6.1fs dressed:'); j=s.index('\n',i)+1
s=s[:j]+'#include "cross.inc"\n'+s[j:]; k=s.index('int main('); s='#include <regex>\n#include <numeric>\n#include <functional>\n#include <tuple>\n'+s; open('cross_main.cpp','w').write(s)
g=open(R+'/src/grammar/sg_run.cpp').read(); a='      struct B{std::shared_ptr<Geo> g;};'; assert g.count(a)==1
g=g.replace(a,'      {auto&v=g_bakeParts[key];v.clear();for(auto&I:tmp.insts)v.push_back({S.objs[I.obj].name,S.objs[I.obj].g,I.x});}\n'+a)
q=g.index('namespace sg') if 'namespace sg' in g else 0
g=g[:q]+'#include <tuple>\n#include <map>\nstd::map<std::string,std::vector<std::tuple<std::string,std::vector<std::shared_ptr<Geo>>,Xf>>> g_bakeParts;\n'+g[q:]; open('cross_run.cpp','w').write(g)
P
F="-O2 -march=native -ffast-math -fno-finite-math-only -DNDEBUG -std=gnu++20 -fopenmp -I$R/src -I$R/src/grammar -I$R/src/amplify -I$R/src/core -I$R/third_party/oidn/include"
g++ $F -c cross_main.cpp -o cross_main.o & g++ $F -c cross_run.cpp -o cross_run.o & wait
O=$(find $R/build/CMakeFiles/engine.dir/src -name '*.o' | grep -v 'main.cpp.o' | grep -v sg_run.cpp.o)
g++ -O2 -rdynamic -fopenmp cross_main.o cross_run.o $O -o cross -Wl,-rpath,$R/third_party/oidn/lib -L$R/third_party/oidn/lib -lembree4 -ltbb -lz -ldl -lgomp $R/third_party/oidn/lib/libOpenImageDenoise.so && rm -f *.o && ls -la cross
