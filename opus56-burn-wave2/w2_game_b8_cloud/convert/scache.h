#pragma once
// 場面の丸ごと保存・読み込み（書き出しの試行を速くするためだけの物）
#include "../src/scene.h"
#include <cstdio>
template<class T> void wv(FILE*f,const std::vector<T>&v){uint64_t n=v.size();fwrite(&n,8,1,f);if(n)fwrite(v.data(),sizeof(T),n,f);}
template<class T> void rv(FILE*f,std::vector<T>&v){uint64_t n;if(fread(&n,8,1,f)!=1)abort();v.resize(n);if(n&&fread((void*)v.data(),sizeof(T),n,f)!=n)abort();}
inline void ws(FILE*f,const std::string&s){uint32_t n=s.size();fwrite(&n,4,1,f);fwrite(s.data(),1,n,f);}
inline void rs(FILE*f,std::string&s){uint32_t n;if(fread(&n,4,1,f)!=1)abort();s.resize(n);if(n&&fread(s.data(),1,n,f)!=n)abort();}
inline void saveScene(const Scene&S,const char*p){FILE*f=fopen(p,"wb");setvbuf(f,nullptr,_IOFBF,1<<22);uint32_t n=S.mats.size();fwrite(&n,4,1,f);for(auto&m:S.mats){ws(f,m.name);const char*b=(const char*)&m.base;fwrite(b,1,(const char*)(&m+1)-b,f);}
  n=S.meshes.size();fwrite(&n,4,1,f);for(auto&q:S.meshes){const Mesh&m=*q;wv(f,m.P);wv(f,m.N);wv(f,m.UV);wv(f,m.C);wv(f,m.T);wv(f,m.cv.p);wv(f,m.cv.r);wv(f,m.cv.idx);wv(f,m.cv.mat);wv(f,m.cv.rnd);wv(f,m.sc);wv(f,m.sr);wv(f,m.sm);fwrite(&m.bb,sizeof(Box3),1,f);}
  wv(f,S.insts);wv(f,S.lights);n=S.st.size();fwrite(&n,4,1,f);for(auto&s:S.st){ws(f,s.id);ws(f,s.type);ws(f,s.role);ws(f,s.movable);ws(f,s.interact);ws(f,s.note);fwrite(&s.zone,4,1,f);fwrite(&s.bb,sizeof(Box3),1,f);}fclose(f);}
inline bool loadScene(Scene&S,const char*p){FILE*f=fopen(p,"rb");if(!f)return false;setvbuf(f,nullptr,_IOFBF,1<<22);uint32_t n;if(fread(&n,4,1,f)!=1)return false;S.mats.resize(n);for(auto&m:S.mats){rs(f,m.name);char*b=(char*)&m.base;if(fread(b,1,(char*)(&m+1)-b,f)==0)abort();S.matByName[m.name]=(int)(&m-&S.mats[0]);}
  if(fread(&n,4,1,f)!=1)abort();for(uint32_t i=0;i<n;i++){auto q=std::make_unique<Mesh>();Mesh&m=*q;rv(f,m.P);rv(f,m.N);rv(f,m.UV);rv(f,m.C);rv(f,m.T);rv(f,m.cv.p);rv(f,m.cv.r);rv(f,m.cv.idx);rv(f,m.cv.mat);rv(f,m.cv.rnd);rv(f,m.sc);rv(f,m.sr);rv(f,m.sm);if(!fread(&m.bb,sizeof(Box3),1,f))abort();S.meshes.push_back(std::move(q));}
  rv(f,S.insts);rv(f,S.lights);if(!fread(&n,4,1,f))abort();S.st.resize(n);for(auto&s:S.st){rs(f,s.id);rs(f,s.type);rs(f,s.role);rs(f,s.movable);rs(f,s.interact);rs(f,s.note);if(!fread(&s.zone,4,1,f)||!fread(&s.bb,sizeof(Box3),1,f))abort();S.stByName[s.id]=(int)(&s-&S.st[0]);}fclose(f);return true;}
