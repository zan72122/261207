#include "image.h"
#include <png.h>
#include <cstdio>
int g_threads=4;
bool writePNG(const std::string&f,int w,int h,const std::vector<uint8_t>&rgb){FILE*fp=fopen(f.c_str(),"wb");if(!fp)return false;png_structp p=png_create_write_struct(PNG_LIBPNG_VER_STRING,0,0,0);png_infop i=png_create_info_struct(p);if(setjmp(png_jmpbuf(p))){fclose(fp);return false;}png_init_io(p,fp);png_set_IHDR(p,i,w,h,8,PNG_COLOR_TYPE_RGB,PNG_INTERLACE_NONE,PNG_COMPRESSION_TYPE_DEFAULT,PNG_FILTER_TYPE_DEFAULT);png_write_info(p,i);for(int y=0;y<h;y++)png_write_row(p,(png_bytep)&rgb[(size_t)y*w*3]);png_write_end(p,0);png_destroy_write_struct(&p,&i);fclose(fp);return true;}
bool writeRaw(const std::string&f,const Image&m){FILE*p=fopen(f.c_str(),"wb");if(!p)return false;int h[3]={m.w,m.h,3};fwrite(h,4,3,p);fwrite(m.d.data(),12,m.d.size(),p);fclose(p);return true;}
bool readRaw(const std::string&f,Image&m){FILE*p=fopen(f.c_str(),"rb");if(!p)return false;int h[3];if(fread(h,4,3,p)!=3){fclose(p);return false;}m=Image(h[0],h[1]);size_t n=fread(m.d.data(),12,m.d.size(),p);fclose(p);return n==m.d.size();}
