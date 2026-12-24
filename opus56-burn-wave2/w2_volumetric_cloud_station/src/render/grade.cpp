// 現像: HDR(線形) → 露出 → 眩しさのにじみ → OKLCH で階調・彩度を整え → 8bit。純白・純黒・無彩色を作らない
#include "render.h"
static Image blur(const Image&a,float sig){int w=a.w,h=a.h;Image t(w,h),o(w,h);int R=(int)ceilf(sig*2.6f);std::vector<float> k(R+1);float s=0;for(int i=0;i<=R;i++){k[i]=expf(-i*i/(2*sig*sig));s+=i?2*k[i]:k[i];}for(auto&x:k)x/=s;parFor(h,[&](int y){for(int x=0;x<w;x++){V3 c=a.at(x,y)*k[0];for(int i=1;i<=R;i++)c+=(a.at(std::max(0,x-i),y)+a.at(std::min(w-1,x+i),y))*k[i];t.at(x,y)=c;}},8);parFor(h,[&](int y){for(int x=0;x<w;x++){V3 c=t.at(x,y)*k[0];for(int i=1;i<=R;i++)c+=(t.at(x,std::max(0,y-i))+t.at(x,std::min(h-1,y+i)))*k[i];o.at(x,y)=c;}},8);return o;}
static Image half(const Image&a){Image o((a.w+1)/2,(a.h+1)/2);for(int y=0;y<o.h;y++)for(int x=0;x<o.w;x++){int X=std::min(x*2+1,a.w-1),Y=std::min(y*2+1,a.h-1);o.at(x,y)=(a.at(x*2,y*2)+a.at(X,y*2)+a.at(x*2,Y)+a.at(X,Y))*.25f;}return o;}
static V3 bil(const Image&a,float x,float y){x=clampf(x,0,a.w-1.001f);y=clampf(y,0,a.h-1.001f);int X=(int)x,Y=(int)y;int X1=std::min(X+1,a.w-1),Y1=std::min(Y+1,a.h-1);float u=x-X,v=y-Y;return lerp(lerp(a.at(X,Y),a.at(X1,Y),u),lerp(a.at(X,Y1),a.at(X1,Y1),u),v);} 
std::vector<uint8_t> grade(const Image&hdr,const GradeOpts&g,GradeStats&st){int w=hdr.w,h=hdr.h;Image im=hdr;for(auto&p:im.d)p=p*g.expo;
  if(g.bloom>0){Image b=im;for(auto&p:b.d){float m=maxc(p);float k=smooth(.9f,2.6f,m);p=vmin(p,V3(14.f))*k;}float sc=w/1920.f;std::vector<Image> py;std::vector<int> f;Image c=b;int fac=1;for(int i=0;i<6;i++){c=half(c);fac*=2;py.push_back(blur(c,1.6f*std::max(sc,.5f)));f.push_back(fac);}float wt[6]={.30f,.24f,.18f,.13f,.09f,.06f};parFor(h,[&](int y){for(int x=0;x<w;x++){V3 s(0,0,0);for(int i=0;i<6;i++)s+=bil(py[i],(x+.5f)/f[i]-.5f,(y+.5f)/f[i]-.5f)*wt[i];im.at(x,y)+=s*g.bloom;}},8);} 
  std::vector<uint8_t> o((size_t)w*h*3);std::vector<GradeStats> ss(h);parFor(h,[&](int y){Rng r(y*131+7);for(int x=0;x<w;x++){V3 c=vmax(im.at(x,y),V3(1e-6f));
      // 階調: 輝度の肩を OKLab の L で丸める
      float Y=std::max(lum(c),1e-6f);float a=2.05f,b=1.02f,k=1.95f,e=.52f; // filmic 肩
      float T=(Y*(a*Y+.045f))/(Y*(k*Y+e)+.105f);(void)b;T=clampf(T,0,.985f);V3 c2=c*(T/Y);
      V3 lab=lin2oklab(c2);float L=lab.x,C=sqrtf(lab.y*lab.y+lab.z*lab.z),H=atan2f(lab.z,lab.y);
      L=.082f+L*(.975f-.082f); // 黒は青紫の床、白は 0.975 の天井
      // 影は青紫へ、光は暖色へ（L に応じて弱く寄せる）
      float sh=smooth(.46f,.10f,L),hi=smooth(.70f,.96f,L);float ax=lab.y,bx=lab.z;ax+=.0035f*sh+.006f*hi*g.warm;bx+=-.021f*sh+.017f*hi*g.warm;C=sqrtf(ax*ax+bx*bx);H=atan2f(bx,ax);C*=1.10f;float Cmin=.0085f;if(C<Cmin){if(C<1e-5f)H=L<.5f?-1.4f:1.2f;C=Cmin;}
      V3 rgb;for(int it=0;it<24;it++){rgb=oklab2lin({L,C*cosf(H),C*sinf(H)});if(rgb.x>=-.0004f&&rgb.y>=-.0004f&&rgb.z>=-.0004f&&rgb.x<=1&&rgb.y<=1&&rgb.z<=1)break;C*=.93f;}
      float d=(r.u()+r.u()-1)*.6f;int q[3];for(int i=0;i<3;i++){q[i]=(int)clampf(lrintf(srgbEnc(sat(rgb[i]))*255+d),0,255);} if(q[0]==q[1]&&q[1]==q[2]){ss[y].fixedGray++;if(L>.55f){q[2]=std::max(0,q[2]-1);q[0]=std::min(254,q[0]+1);}else{q[2]=std::min(255,q[2]+1);q[1]=std::max(0,q[1]-1);}}
      if(q[0]==255&&q[1]==255&&q[2]==255)ss[y].white++;if(q[0]==0&&q[1]==0&&q[2]==0)ss[y].black++;if(q[0]==q[1]&&q[1]==q[2])ss[y].gray++;ss[y].n++;for(int i=0;i<3;i++)o[((size_t)y*w+x)*3+i]=(uint8_t)q[i];}},4);st=GradeStats();for(auto&s:ss){st.white+=s.white;st.black+=s.black;st.gray+=s.gray;st.n+=s.n;st.fixedGray+=s.fixedGray;}return o;}
