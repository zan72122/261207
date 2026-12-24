#pragma once
#include "vmath.h"
struct Image{int w=0,h=0;std::vector<V3> d;Image()=default;Image(int W,int H):w(W),h(H),d((size_t)W*H){} V3& at(int x,int y){return d[(size_t)y*w+x];} const V3& at(int x,int y)const{return d[(size_t)y*w+x];}};
bool writePNG(const std::string&f,int w,int h,const std::vector<uint8_t>&rgb);
bool writeRaw(const std::string&f,const Image&m); bool readRaw(const std::string&f,Image&m);
