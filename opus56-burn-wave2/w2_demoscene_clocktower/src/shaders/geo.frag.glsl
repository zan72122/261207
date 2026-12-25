// 模様の座標 q: 部品の向きに揃えた世界座標を、構造物ごと（番号 vE.x）にずらす。ずらさないと、広場を中心に同じ半径で並ぶ家が全部同じ模様になる
// 手続き材質。各材質は 色c 粗さr 金属m 凹凸h(m) 発光e 濡れw を決め、共通部が法線を曲げて G-buffer へ
in vec3 vP,vQ,vN,vn,vV;in vec4 vC;flat in vec4 vE;in float vA;uniform float uR;       // uR: 鏡映パスなら 鏡面の高さ+100
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;
float px;                                                                              // 1画素の実寸(m)
// 積み模様: x=目地までの距離 y=個体乱数
vec2 bk(vec2 u,vec2 z,float o){u/=z;u.x+=o*floor(u.y);vec2 i=floor(u),f=(.5-abs(u-i-.5))*z;return vec2(min(f.x,f.y),hs(vec3(i,3.)));}
float ln(float d,float w){return sm(w+px,w*.3,d);}                                      // 太さwの線（遠くでは薄れる）
void main(){
  vec3 c=vC.rgb,q=vQ+mod(vE.x,97.)*vec3(7,0,7),n=abs(vn),e=vec3(0),N=normalize(vN);int k=int(vC.a+.5);float s=vE.y,g=vE.z,r=.85,m=0.,h=0.,w=0.,H=vP.y-vE.w;
  if(uR>0.&&(vP.y<uR-99.97||length(vP.xz)<4.7&&vP.y<.62))discard;
  vec2 u=n.y>.7?q.xz:n.x>.7?q.zy:q.xy;px=length(fwidth(q));
  float f=fb(q*1.7),F=fb(q*.31),D=hs(vec3(gl_FragCoord.xy,uJ));vec2 b;
  if(k==0){                                                                             // 漆喰: 雨だれ・裾の湿り・剥落して煉瓦
    float t=fb(vec3(u.x*2.6,q.y*.22,4.));c*=.80+.4*f;c*=1.-.45*sm(.48,.75,t)*sm(.2,.7,F);
    c=mix(c,c*vec3(.55,.56,.50),sm(1.6,0.,H+f*1.5));h=f*.006+ns(q*40.)*.0015;
    float a=sm(.66,.68,fb(q*.55+3.)+.12*sm(2.,0.,H));b=bk(u,vec2(.25,.08),.5);
    c=mix(c,mix(vec3(.42,.36,.30),vec3(.36,.13,.07)*(.6+.8*b.y),sm(.004,.012+px,b.x)),a);h-=a*(.02-.008*sm(0.,.015,b.x));
  }else if(k==1){b=bk(u,vec2(.72,.36),.5);float j=sm(.004,.02+px,b.x);c*=(.62+.55*b.y+.3*(f-.5))*mix(.5,1.,j);
    c=mix(c,c*vec3(.55,.62,.42),sm(.55,.75,fb(q*.8+9.)+.35*sm(2.,0.,H)));h=j*.02+f*.012;
  }else if(k==2){b=bk(u,vec2(.25,.085),.5);float j=sm(.004,.012+px,b.x);c=mix(vec3(.45,.40,.34),c*(.55+.9*b.y),j)*(.75+.5*f);h=j*.012+f*.004;
  }else if(k==3){                                                                       // 瓦: 段と丸み、個体差、苔
    vec2 z=vec2(.27,.34),v=u;v.x=n.y>.7||n.z>.7?q.x:q.z;v.y=n.y>.7?q.z:q.y;vec2 i=floor(v/z),j=v/z-i;float a=hs(vec3(i,1.));
    c*=.55+.85*a*mix(1.,.5,sm(.05,.4,px))+.25*f;c=mix(c,vec3(.10,.12,.045),sm(.56,.74,fb(q*.9+5.))*.7);h=(sin(j.x*3.14)*.05+j.y*.03)*step(.02,uR+.5);
    c*=.6+.4*sm(0.,.18,j.y);
  }else if(k==4){float a=ns(vec3(u.x*38.,u.y*3.,s*9.)),z=ns(vec3(u.x*3.,u.y*38.,s*9.));a=length(fwidth(q.xy))>0.&&fract(s*7.)>.5?a:z;
    c*=.65+.55*a*f+.35*s;h=a*.002;r=.7;
  }else if(k==5){m=1.;r=.32+.3*f;c*=.7+.6*f;h=f*.002;if(vC.r<.2)m=.4,r=.6;
  }else if(k==6){                                                                       // 窓: 奥行きのある室内を視線で交差計算
    vec3 v=normalize(vV);v=n.x>.7?v.zyx:v;v.z=-abs(v.z);vec3 o=vec3(u,0.),z=vec3(1.7,2.6,2.2);o.xy=mod(o.xy+vec2(s*3.,0.),z.xy);
    vec3 t=(mix(vec3(0),z,step(0.,v))-o)/v;t.z=-z.z/v.z;float a=min(t.x,min(t.y,t.z));vec3 p=o+v*a;
    float on=step(.001,g)*sm(g-.2,g+.05,uT*1.15);vec3 l=vec3(1.,.55,.18)*(1.6/(1.+dot(p-vec3(.8,2.,-1.),p-vec3(.8,2.,-1.))))*(.6+.4*ns(p*3.));
    float cu=sm(.32,.3,abs(fract(u.x/1.7+s)-.5))*.5+.5;e=l*on*1.8*cu*(1.-.7*step(fract(p.y*1.3),.1+.8*hs(floor(vec3(p.x*7.,p.y*1.3,s*99.)))));      // 棚と品物の影
    c=mix(vec3(.02,.03,.045),vec3(.10,.07,.05),sm(.1,0.,p.y*.2))*(1.-on);r=.06;w=-1.;h=ns(q*2.5)*.004;
  }else if(k==7){                                                                       // 地面: vA=1 石敷きの道 / 0 草地・畑・森
    vec2 p=vP.xz;float R=length(p);
    b=bk((p+.1*ns(vP*2.))*mat2(.8,.6,-.6,.8),vec2(.34,.22),.5);                         // 広場から離れると、石が1つずつ抜けて草地になる
    if(vA>.5||fb(vP*.09)+b.y*.3>.4*sm(35.,44.,R)+sm(40.,66.,R)){float j=sm(.004,.03+px,b.x);c=mix(vec3(.08,.07,.065),vec3(.22,.19,.17)*(.4+b.y),j)*(.7+.6*f)*(.5+fb(vP*.4));h=j*.012+b.y*.01;}
    else{vec2 i=p/60.+1.6*vec2(ns(vec3(p*.008,1.)),ns(vec3(p*.008,8.))),t=abs(fract(i)-.5);i=floor(i);float a=hs(vec3(i,5.)),z=sm(110.,260.,R);
      r=1.;c=mix(vec3(.1,.1,.03),vec3(.05,.088,.012),f);vec3 l=(a<.3?vec3(.13,.12,.04):a<.75?vec3(.05,.088,.012):vec3(.08,.05,.04))*(.8+.35*sin((a>.5?p.x:p.y)*(.6+a))*sm(1.,.2,px))*(1.-.65*sm(.465,.48,max(t.x,t.y)));
      a=fb(vP*.012);c=mix(c,l*(.7+.6*f),z*sm(.62,.5,a));c=mix(c,vec3(.03,.05,.012)*(.8+.5*ns(vP*.35)),z*sm(.53,.6,a));
      c=mix(c*(.7+.9*ns(vP*3.)+1.3*ns(vP*13.)),vec3(.12,.10,.13),sm(80.,330.,vP.y+90.*(f-.5)));h=f*.12+ns(vP*.35)*.4*z*sm(.53,.6,a);}
  }else if(k==8){c*=.55+.9*s*f+.3*ns(q*9.);m=-3.;r=.6;h=ns(q*14.)*.012+vA*(ns(q*1.7)+.5*ns(q*4.)+.2*ns(q*9.))*.4;if(vA*ns(q*5.)>.3+1.5*abs(dot(N,normalize(vP-uE)))||g*ns(q*7.)>.57)discard;                   // g=1: 大きく使った葉の部品。葉の1枚1枚を小葉に刻む
  }else if(k==9){if(g>0.)c=mix(c,vec3(.80,.70,.55),step(.5,fract(u.x*2.2)));c*=.8+.35*f;m=-3.;h=ns(q*vec3(9.,3.,9.))*.01;
  }else if(k==10){vec3 v=vP;float a=uT*90.+uD*2.;h=(ns(v*5.+a*vec3(.3,.7,.2))+.5*ns(v*12.-a))*.012*sm(1.,.1,px)+ns(v*vec3(.7,.7,2.2)+a*.2)*.03;r=.05;w=1.;
    c=mix(c*.25,vec3(.62,.70,.78),vA);if(vA>0.){r=.25;w=.35;e=vec3(.02,.03,.04);}if(D>(vA>0.?.2+.65*sm(.4,.75,ns(vec3(v.x*13.,v.y*1.4+uD*5.,v.z*13.))):.55)&&vP.y>-9.)discard;          // 幕は落ちる縦筋で切れ切れにする
    
    if(vP.y<-9.){vec3 v=vP*vec3(.45,1.,.45)+uD*.3;N=normalize(vec3(ns(v)+ns(v*3.1)-1.,11.,ns(v+9.)+ns(v*3.1+5.)-1.));}               // 川: 1〜7m の波で鏡像を縦に引き伸ばす
  }else if(k==15){e=c*(.25+4.5*sm(.35,.85,uT+s*.3))*vec3(1.,.72,.36);c*=.3;
  }else if(k==16){c*=.72+.45*f;c=mix(c,c*vec3(.5,.55,.42),sm(.55,.8,fb(q*2.3+2.))*.6);h=f*.008+ns(q*30.)*.0015;r=.6;
  }else if(k==17){float a=(abs(length(vP.xz-vec2(9.,-14.))-38.)-.75)*6.;c*=(.6+.7*s*(.6+.8*f))*(1.-.35*exp(-a*a))*mix(vec3(1.25,1.,.8),vec3(.65,.73,.9),sm(.38,.62,fb(vec3(vP.xz*.15,3.))));   // 荷車の轍と、敷き替えた石の色むら
    h=ns(vP*45.)*.004+f*.006;r=.62;c=mix(c,c*vec3(.7,.75,.5),sm(.6,.7,F)*.5);}
#include princess
  // 広場の濡れと影の跡（水平に近い面だけ）
  if((k==17||k==16||k==7)&&length(vP.xz)<33.&&vP.y<.25&&N.y>.3){vec3 a=wet(vP.xz);float y=sm(0.,.1,a.y)*sm(.006,-.006,vP.y+.02-.034*a.y);c*=mix(vec3(1),vec3(.25,.28,.33),a.x)*(1.+a.z*.8);c+=a.z*vec3(.05,.03,.01);r=mix(r,.16-.13*y,a.x);
    h*=1.-.97*y;N=normalize(mix(N,vec3(0,1,0),y*.69+a.x*.3));w=a.x*(.25+.75*a.y);
    for(int i=0;i<6;i++){vec4 M=uM[i];if(M.w>uT||M.w<=0.)continue;vec2 d=vP.xz-M.xy,v=vec2(cos(M.z),sin(M.z));d=vec2(dot(d,v),dot(d,vec2(-v.y,v.x)));
      float l=min(min(abs(length(d)-.55),length(vec2(max(abs(d.x)-1.1,0.),d.y))),length(vec2(d.x,max(abs(d.y)-.8,0.))));          // 白墨の丸十字
      l=min(l,length(vec2(max(d.x,0.)+max(-d.x-4.,0.),abs(d.y)+d.x*.18)));                                                        // 尖塔の輪郭
      if(i>0){vec2 A=uM[i-1].xy,E=M.xy-A;float z=clamp(dot(vP.xz-A,E)/dot(E,E),0.,1.);l=min(l,length(vP.xz-A-E*z)+.3*step(.6,fract(z*7.)));}                      // 先端の道筋(破線)
      c=mix(c,vec3(.80,.76,.80),sm(.10,.04,l)*sm(.2,.5,ns(vP*24.))*(1.-.6*a.x));}}
  // 高さ勾配から法線を曲げる（Mikkelsen）。1e-12: 画面の縁の細い三角形で d=0 になり、法線が非数→白い点になるのを防ぐ
  vec3 x=dFdx(vP),y=dFdy(vP),X=cross(y,N),Y=cross(N,x);float d=dot(x,X);N=normalize((abs(d)+1e-12)*N-sign(d)*(dFdx(h)*X+dFdy(h)*Y)*sm(.6,.03,px/(.2+abs(h)*9.)));
  if((k==8||k==9||k==12||k==14)&&dot(N,vP-uE)>0.)N=-N;
  o0=vec4(c,r);o1=vec4(N,m);o2=vec4(vP,1.+float(k));o3=vec4(e,w);}
