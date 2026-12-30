// 接触影の範囲を測る: カメラから見えている点のまわり半径 R の内側に、どれだけ物が迫っているか(0..1)。
// 真珠・オパール・金属は自分の色を守るため、目は影の青紫が虹彩や白目に乗ると傷に見えるため、対象から外す。
// 光の計算ではなく、現像で「接触影は暗い青紫」の約束を守るための範囲指定に使う。場面の読み込み・カメラ・レイの追跡は第1題材のものをそのまま使う
#define main spectral_main
#include "../build/src/render.cpp"
#undef main
int main(int c,char**v){ // scene cam scale R out [aa=12] [rays=8]
  std::string scn=v[1],cam=v[2];float sc=atof(v[3]),R=atof(v[4]);int AA=c>6?atoi(v[6]):12,NR=c>7?atoi(v[7]):8;gJH.build();S.load(scn);S.build();Cam m=S.cams[cam];int w=(int)(m.w*sc),h=(int)(m.h*sc);
  V3 f=norm(m.at-m.p),r=norm(cross(f,m.up)),u=cross(r,f);float ty=std::tan(m.fov*PI/360),tx=ty*w/h,fo=m.focus>0?m.focus:len(m.at-m.p);std::vector<uint8_t> o(w*h);
  parFor(h,4,[&](int a,int b,int){for(int y=a;y<b;y++){Rng q;q.seed(y*7717+5);for(int x=0;x<w;x++){float s=0;for(int k=0;k<AA;k++){float px=((x+q.f())/w*2-1)*tx,py=(1-(y+q.f())/h*2)*ty,lr=m.lens*std::sqrt(q.f()),lp=2*PI*q.f();V3 L=r*(lr*std::cos(lp))+u*(lr*std::sin(lp)),d=norm((f+r*px+u*py)*fo-L);Isect is;V3 O_=m.p+L;bool ok=false;
      for(int z=0;z<6;z++){if(!trace(O_,d,1e-4f,1e9f,~0u,is))break;const Mat&mm=S.mats[S.geo[is.g].mat];const std::string&nm=mm.name;MT t=mm.type;if(t==M_DIEL||t==M_SHELL||t==M_FILMW){O_=is.p+d*1e-4f;continue;}ok=t!=M_EMIT&&t!=M_OPAL&&t!=M_NACRE&&t!=M_COND&&!S.geo[is.g].curve&&nm!="sclera"&&nm!="iris"&&nm!="pupil";break;}
      if(!ok)continue;V3 n=dot(is.ng,d)<0?is.ng:-is.ng;Frame F(n);float e=0;for(int j=0;j<NR;j++){V3 g=F.from(cosHemi((j+q.f())/NR,q.f()));Isect i2;if(trace(offs(is.p,n),g,0,R,MASK_SOLID|MASK_SKIN|MASK_WAX,i2)&&S.mats[S.geo[i2.g].mat].type!=M_EMIT)e+=(1-sqr(i2.t/R))*(i2.g==is.g?0.30f:1.f);}/*自分自身のひだは弱く数える*/s+=e/NR;}
    o[y*w+x]=(uint8_t)std::min(255.f,s/AA*255+.5f);}}});
  FILE*g=fopen(v[5],"wb");int hd[2]={w,h};fwrite(hd,4,2,g);fwrite(o.data(),1,o.size(),g);fclose(g);return 0;}
