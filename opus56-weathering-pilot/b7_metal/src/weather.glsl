// weather.glsl — 時計塔の金属だけを展開図へ描き、6層の古びを焼くシェーダ（起動時に1回だけ走る）
//   uZ=1: 遮蔽を測る（16方向ぶんの深度図を引いて足し込む）  uZ=2: 6層を重ねて albedo+roughness / normal+metal を書く
in vec3 vP,vQ,vN,vn,vp;in vec4 vC;flat in vec4 vE;flat in vec3 vL;flat in mat3 vR;
uniform float uZ,uX,uB,uF,uS1,uY;uniform vec3 uV1;uniform sampler2D g0;uniform highp sampler2DArrayShadow uA;uniform mat4 uN[16];uniform vec3 uI[16],uG[144],uC[20];
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float px;vec3 c;float r,m,h;
vec2 bk(vec2 u,vec2 z,float o){u/=z;u.x+=o*floor(u.y);vec2 i=floor(u),f=(.5-abs(u-i-.5))*z;return vec2(min(f.x,f.y),hs(vec3(i,3.)));}
float on(int b){return (int(uY)>>b&1)==1?1.:0.;}                       // 層の入り切り（検証用）
// しきい値。境の幅は1.5テクセルぶん（欠けの縁が階段にならない）
float th(float t,float x,float w){w=max(w,fwidth(x)*1.2);return sm(t-w,t+w,x);}
void lay(vec3 C,float a,float R,float M){c=mix(c,C,a);r=mix(r,R,a);m=mix(m,M,a);}
void wx(vec3 P,vec3 p,vec4 A,vec3 N){
  vec3 q=P*vR+mod(vE.x,97.)*vec3(7,0,7)+vE.y*3.,n=abs(vn);vec2 u=n.y>.7?q.xz:n.x>.7?q.zy:q.xy;
  // --- 測った値 ---
  float op=A.x/A.w,nr=A.y/A.w,sk=clamp(A.z/A.w*2.2,0.,1.),E=9.;                             // 開き / 近くの遮り / 空の見え方
  for(int i=0;i<int(uS1);i++){vec3 a=uG[2*i]*vL,b=uG[2*i+1]*vL-a,d=p-a;E=min(E,length(d-b*clamp(dot(d,b)/dot(b,b),0.,1.)));}   // 折れ目の辺までの距離(m)
  E=max(0.,E-uB*.9);vec3 e=vL*uV1;float w=clamp(.11*(e.x+e.y+e.z-max(e.x,max(e.y,e.z))-min(e.x,min(e.y,e.z))),.004,.022);   // 摩耗の幅は部品の太さに合わせる
  float n1=fb(q*2.3),n2=fb(q*9.+5.),n3=fb(q*37.+2.),n4=ns(q*140.),st=fb(vec3(P.x*17.,P.y*1.1,P.z*17.)),s2=fb(vec3(P.x*5.,P.y*.5+9.,P.z*5.));
  float up=max(N.y,0.)*sk,sd=1.-abs(N.y),wet=sm(.35,.75,n1+.35*nr+.15*max(-N.y,0.)),ed=1.-sm(0.,w*(.35+2.2*n2*n2*2.),E);ed*=sm(.35,.75,op)*sm(.36,.56,n1*.45+n2*.55);
  float fe=step(vC.g,.08),gr=step(vC.r,vC.g);c=vC.rgb;h=0.;
  bool gold=vC.r>.47,bell=!gold;       // 材質は色の実値で見分ける: 鉄 g=.03 / 緑青 r<g / 銅 r=.40 / 金 r=.58
  if(fe>.5){                                                       // ---- 鉄：黒い塗膜 → 角で剥げて鋼と赤錆
    r=.52;m=.4;
    if(on(4)>0.){c*=.75+.6*n1;c=mix(c,uC[1],.45*sm(.45,.7,n2));}
    r+=on(3)*((n2-.45)*.5+(n4-.5)*.12);
    float ch=th(.655,n3*.55+n2*.45+.36*ed*(.4+1.2*n1)+.12*nr-.06,.03)*on(0);
    h-=ch*.0006;lay(uC[2]*(.7+.6*n3),ch,.42,.85);
    float ru=on(5)*max(ch*sm(.38,.62,n2+.35*nr-.25*ed),th(.66,n1*.5+n3*.3+.5*nr,.05));
    ru=max(ru,on(5)*.6*sm(.58,.78,st+.45*nr)*sd*sm(.42,.62,n1));
    lay(mix(uC[3],uC[4],sm(.35,.7,n3))*(.7+.6*n4),ru,.88,.0);h+=ru*.0009*n3;
  }else if(gr>.5){                                                 // ---- 緑青をふいた銅の稜線：雨筋で地の銅が出る
    r=.72;m=.1;
    if(on(4)>0.)c=mix(mix(c,uC[5],sm(.35,.65,n1)),uC[6],.55*sm(.5,.75,n2));
    r+=on(3)*(n2-.5)*.3;
    float cu=on(0)*th(.63,st*.55+n2*.35+.12*op,.05);lay(uC[7]*(.7+.6*n3),cu,.45,.8);h-=cu*.0008;
    lay(uC[8],on(5)*.55*sm(.55,.72,s2+.15*n3)*sd,.8,0.);h+=n3*.0007;
  }else{                                                           // ---- 金箔 / 青銅の鐘
    float y=p.y;r=.30;m=1.;
    vec2 b=bk(u+.004*vec2(n3,n2),vec2(.088),.4);
    if(gold){
      if(on(4)>0.){c*=.90+.18*b.y;c=mix(c,uC[9],.20+.55*sm(.40,.66,n1));c=mix(c,uC[10],.45*sm(.52,.74,n2));}
      r+=on(3)*((n2-.42)*.42+.10*b.y+(n4-.5)*.1);h+=(b.y-.5)*.00012+n3*.0003;h-=.00025*sm(.0035,.0,b.x);
      float ls=on(0)*th(.665,n3*.42+n2*.40+.17*sm(.3,.7,n1)+.07*(1.-op)+.10*sm(.0,w,E)*0.,.02);h-=ls*.0004;lay(uC[11]*(.75+.5*n3),ls,.5,.9);
    }else{
      if(on(4)>0.){float k=.45+.5*sm(.36,.62,n1);c=mix(c,uC[12],k);m=1.-.12*k;c=mix(c,uC[13],.45*sm(.50,.72,s2));}
      r+=.10+on(3)*((n2-.42)*.45+(n4-.5)*.1);h+=.00005*sin(y*420.+n1*5.)+n3*.00025;
    }
    lay(gold?uC[15]:uC[14],on(0)*ed*ed*sm(.30,.62,n1*.6+n3*.4)*.8,.20+.1*n3,1.);                                       // 角：曇りが落ちて光る
    float g1=on(5)*max(th(.60,n2*.42+n3*.26+.62*nr+.10*wet-.25*ed,.05),(bell?.8:.55)*sm(.56,.72,st+.30*nr+.08*n3-(bell?0.:.05))*sd*sm(.42,.66,n1+.25*nr+(bell?.25*sm(1.1,1.8,y):0.)));
    lay(mix(uC[5],uC[6],n3)*(.75+.5*n4)*(bell?.5:.75),g1*(1.-ed),.85,.05);h+=g1*.0006*n3;
  }
  float gm=on(1)*sm(.10,.55,nr+.25*(n2-.4));lay(uC[16]*(.7+.6*n3),gm*.85,.82,.05);h+=gm*.0005*n3;           // 凹み・継ぎ目の汚れ
  lay(uC[16]*1.3,on(1)*.22*sm(.55,.80,s2)*sd*(1.-ed),.7,m*.5);                                            // 煤の雨だれ
  float du=on(2)*sm(.12,.75,up*(.55+.9*n2))*(1.-.8*ed)*(1.-.5*sk*sk)*(1.-.45*fe);   // 空に開いた面は雨が洗うので薄い
  lay(uC[17]*(.85+.3*n4),du*.6,.95,.0);h+=du*.0004*n4;   // 上向きの埃
  c=max(c,vec3(.004,.004,.007));r=clamp(r,.12,.97);
}
void main(){
  vec2 I=gl_FragCoord.xy;int F=int(uF);vec3 N=normalize(vN),a=abs(vn),n=normalize(vn);
  // この面に属さない部分は捨てる（少し重ねて、境の補間に余白を残す）
  if(fract(-vE.z)>.3){vec2 s=vec2((F>>1&1)==0?1.:-1.,(F>>2)==0?1.:-1.);if(vp.x*s.x<-1e-4||vp.z*s.y<-1e-4||vp.y*((F&1)==0?1.:-1.)<-1e-4)discard;}
  else{int k=F>>1;if(n[k]*((F&1)==0?1.:-1.)<.45)discard;}
  if(uZ<1.5){vec4 s=vec4(0);for(int i=0;i<16;i++){vec3 L=uI[i];float d=dot(N,L);if(d<=0.)continue;vec4 z=uN[i]*vec4(vP+N*uX*.0022,1);z.xyz=z.xyz*.5+.5;
      float v=texture(uA,vec4(z.xy,i,z.z-3e-5)),w=texture(uA,vec4(z.xy,i,z.z-uX*.075/120.));s+=d*vec4(v,w-v,v*max(L.y,0.),1);}
    o0=s;o1=vec4(0);return;}
  px=length(fwidth(vQ));vec3 X=dFdx(vP),Y=dFdy(vP),x=dFdx(vp)*vL,y=dFdy(vp)*vL;float H[3];ivec2 J=ivec2(I);
  for(int i=2;i>=0;i--){float f=i==1?1.:0.,g=i==2?1.:0.;vec4 A=texelFetch(g0,J+ivec2(i==1,i==2),0);if(A.w<=0.)A=texelFetch(g0,J,0);wx(vP+X*f+Y*g,vp*vL+x*f+y*g,A,N);H[i]=h;}
  vec3 K=cross(Y,N),Q=cross(N,X);float d=dot(X,K);vec3 M=normalize((abs(d)+1e-12)*N-sign(d)*((H[1]-h)*K+(H[2]-h)*Q));
  vec3 T,B;tb(N,vR,vp,F,fract(-vE.z)>.3,T,B);o0=vec4(sqrt(c),r);o1=vec4(vec3(dot(M,T),dot(M,B),m*2.-1.)*.5+.5,1);}
