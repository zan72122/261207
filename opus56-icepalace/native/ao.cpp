// 静止姿勢の自己遮蔽(AO)を焼く: ao <出力> <対象p> <対象n> <距離> <本数> <遮蔽p> <遮蔽i> ...
#include "common.h"
std::string OUT;template<class T>static std::vector<T> rd(const char*f){FILE*h=fopen(f,"rb");fseek(h,0,2);size_t n=ftell(h);fseek(h,0,0);std::vector<T> v(n/sizeof(T));fread(v.data(),1,n,h);fclose(h);return v;}
int main(int c,char**a){auto p=rd<V3>(a[2]),n=rd<V3>(a[3]);float D=atof(a[4]);int R=atoi(a[5]);Mesh m;for(int k=6;k+1<c;k+=2){auto q=rd<V3>(a[k]);auto i=rd<uint32_t>(a[k+1]);uint32_t o=m.p.size();m.p.insert(m.p.end(),q.begin(),q.end());for(auto x:i)m.i.push_back(x+o);}BVH B;B.build(m);std::vector<float> o(p.size());
 parallel(p.size(),[&](int k){Rng r(k+9);float u=r.f(),v=r.f(),s=0;for(int j=0;j<R;j++){V3 d=cosDir(n[k],fmodf((j+u)/R,1),fmodf(j*.61803399f+v,1));Hit h;s+=B.hit(p[k]+n[k]*.0009f,d,D,h)?sqrtf(h.t/D)*.6f:1;}o[k]=s/R;},128);FILE*f=fopen(a[1],"wb");fwrite(o.data(),4,o.size(),f);fclose(f);printf("ao %zu verts / %zu tris\n",p.size(),m.i.size()/3);}
