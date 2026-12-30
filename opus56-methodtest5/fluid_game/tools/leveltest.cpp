// leveltest.cpp : plays the valley without pictures: spring, digging, stones, wheel, lake. prints what the water does
#include "../sim/water.cpp"
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <math.h>
static double now(){timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec+t.tv_nsec*1e-9;}
static double tsim=0,wall=0;static int steps=0; static int ITER=3;
static void dump(const char*f){FILE*o=fopen(f,"wb");int hd[2]={N,nx*ny};fwrite(hd,4,2,o);fwrite(X,16,N,o);fwrite(Vv,16,N,o);fwrite(H,4,nx*ny,o);surface(0.f);fwrite(surf,16,nx*ny,o);fclose(o);}
static void run(float s,const char*tag){int n=(int)(s*60);double a=now();for(int i=0;i<n;i++)step(1/60.f,ITER);double b=now();for(int i=0;i<12;i++)surface(.5f);wall+=b-a;steps+=n;tsim+=s;printf("%-22s t=%5.1f N=%5d nb=%4.1f err=%5.2f%% ms/step=%5.2f v2=%.2f | pool %.2f bed %d %d %d | river13 %.2f race15 %.2f | wheel w=%5.2f tq=%6.1f | lake %d lvl %.2f | sink %g %g %g\n",tag,tsim,N,stat[1],stat[2]*100,(b-a)/n*1e3,stat[3],level(3,7.2f,.6),inside(6.3,8,.95),inside(8.35,5.75,1.),inside(5.3,4.3,.95),level(13.4,4.35,.3),level(15.2,6.85,.25),wh[7],stat[6],inside(26.3,5.9,2.6),level(26,5.8,.5),stat[8],stat[9],stat[10]);fflush(stdout);}
static void digline(float x0,float y0,float x1,float y1,float r=.34f,float dp=1.f){float L=hypotf(x1-x0,y1-y0);int n=(int)(L/.08f)+1;for(int i=0;i<=n;i++){dig(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,r,dp);step(1/60.f,ITER);tsim+=1/60.;}}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int NXx=311,NYy=125;float D=c>3?atof(v[3]):.10f;init(NXx,NYy,.1f,D);fread(B0,4,nx*ny,f);fread(Sd,4,nx*ny,f);fclose(f);ground_reset();char p[200];
  #define DUMP(n) {snprintf(p,200,"%s/%s.bin",v[2],n);dump(p);}
  float rate=c>4?atof(v[4]):140; rate*=powf(.09f/D,3);
  emitter(0,3.0f,8.62f,5.9f,.38f,0,-.25f,-.5f,rate); sink(0,-.1,5,0,.15,9,9); sink(1,17,-1,-2,20,.15,5); sink(2,30.7,4,-2,40,8,5); sink(3,24,-1,-2,27,.15,5);
  wheel(21.2f,7.6f,.66f,.86f,.60f,.36f,12,26.f,1.2f);
  for(float x=1.2f;x<4.8f;x+=D)for(float y=6.2f;y<8.9f;y+=D)for(float z=2.6f;z<3.12f;z+=D)if(z>height(x,y)+D*.5f&&hypotf((x-3)/1.8f,(y-7.55f)/1.45f)<1.f)add(x,y,z,0,0,0,0);
  printf("start N=%d\n",N); run(6,"spring only");DUMP("a_start");if(getenv("START"))return 0;
  if(getenv("NOSTONE")){/* no stone: the race must stay dry, whatever has been dug */int k=atoi(getenv("NOSTONE"));if(k&1)digline(4.15,7.45,5.65,7.9);if(k&2)digline(6.75,7.45,7.8,6.35);if(k&4)digline(5.95,7.35,5.45,5.1);
    float mx=-9,rm=0;for(int q=0;q<11;q++){run(12,"no stone");mx=fmaxf(mx,level(15.2,6.85,.25));rm=fmaxf(rm,fabsf(wh[7]));}snprintf(p,200,"%s/ns%d.bin",v[2],k);dump(p);printf("NOSTONE %d race %.2f wheel %.2f N %d\n",k,mx,rm,N);return 0;}
  digline(4.2,7.5,5.7,7.9);run(3,"dug to bed 1");DUMP("b_bed1");run(7,"");
  digline(6.6,7.4,7.9,6.3);run(6,"dug bed1-bed2");digline(5.9,7.3,5.4,5.0);run(10,"dug bed1-bed3");DUMP("c_beds");run(15,"");run(15,"brook to river");DUMP("d_river");
  stone(0,14.75,3.86,.60,.72,1);run(4,"stone 1");run(8,"");DUMP("e_dam");run(15,"");run(15,"");DUMP("f_wheel");
  gate(0,25.92,3.45,1,.06,.62,.12,.22,1);run(20,"gate shut");run(20,"");DUMP("g_lake");run(20,"");run(30,"");DUMP("h_lake");
  printf("mean ms/step %.3f\n",wall/steps*1e3);}
