// 照明: 太陽(GGX+影) + 乱択した16灯（空の方向光／日なたの照り返し点光源）+ 街灯 + 鏡映
uniform sampler2D g0,g1,g2,g3,uX;uniform highp sampler2DArrayShadow uG,uA,uF;
uniform mat4 uO[2],uN[16],uW[16],uY;uniform vec4 uI[16],uK[16],uL[24];uniform vec3 uH[16],uC,uP[3];uniform float uZ,uQ,uR;   // uZ: 鏡映パスなら1 uQ: 霞
out vec4 o;
float vs(mat4 M,highp sampler2DArrayShadow s,float i,vec3 p,float b,float z){vec4 c=M*vec4(p,1);c.xyz=c.xyz/c.w*.5+.5;
  return c.w<0.||max(max(abs(c.x-.5),abs(c.y-.5)),c.z-.5)>.5?z:texture(s,vec4(c.xy,i,c.z-b));}
float sun(vec3 p){float a=vs(uO[0],uG,0.,p,2e-6,-1.);return a<0.?vs(uO[1],uG,1.,p,2e-4,1.):a;}
vec3 cl(vec3 d){vec3 c=sky(d);if(d.y>.01){vec2 q=d.xz/(d.y+.12);float a=fb(vec3(q*vec2(1.1,2.6),1.)),b=fb(vec3(q*vec2(1.1,2.6)-uS.xz*.12,1.)),k=sm(.50,.72,a)*sm(.01,.12,d.y),s=max(dot(d,uS),0.);
    c=mix(c,mix(vec3(.36,.27,.42),vec3(1.12,.50,.33)*(.75+s*s*.6),clamp(.55+(a-b)*6.,0.,1.)),k*.8);}
  return c+vec3(9.,4.5,1.4)*sm(.99985,.99993,dot(d,uS))*(1.-uZ);}
void main(){ivec2 I=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(g0,I,0),b=texelFetch(g1,I,0),p=texelFetch(g2,I,0),e=texelFetch(g3,I,0);
  vec2 S=vec2(textureSize(g0,0)),u=(gl_FragCoord.xy/S*2.-1.);vec3 rd=normalize(uP[2]+uP[0]*u.x+uP[1]*u.y);
  if(p.w<.5){o=vec4(min(cl(rd),30.),1);return;}
  vec3 P=p.xyz,V=normalize(uE-P),N=normalize(b.xyz),c=a.rgb;float r=a.a,m=max(b.a,0.),w=e.a,t=-b.a,dl=length(uE-P);vec3 Z=P+N*(.0014/length(vec3(uO[0][0].x,uO[0][1].x,uO[0][2].x))+dl*.0004);
  float n=dot(N,uS),v=sun(Z),q=t>2.5?max(n,0.)+.45*max(-n,0.):t>.5&&t<1.5?max((n+.25)/1.25,0.):max(n,0.);
  if(t>2.5&&n<0.)v=sun(P+P-Z);
  vec3 k=c*(1.-m),F=mix(vec3(.04),c,m),d=uC*v*q,s=vec3(0),R=reflect(-V,N);
  if(t>.5&&t<1.5)d+=uC*v*vec3(.30,.07,.02)*max(.4-abs(n),0.);                                                    // 肌: 明暗境界の赤み
  vec3 H=normalize(V+uS);float nv=max(dot(N,V),.02),A=r*r,x=max(dot(N,H),0.),y=x*x*(A*A-1.)+1.,fr=pow(1.-nv,5.);
  s+=uC*v*max(n,0.)*(F+(1.-r)*pow(1.-max(dot(V,H),0.),5.))*min(A*A/(y*y*max(4.*mix(nv,1.,A)*mix(max(n,0.),1.,A),.02)),40.);
  float ao=0.,at=.001;
  for(int i=0;i<16;i++){vec3 L=uI[i].xyz,h;float g=1.,z;if(uI[i].w>0.){L-=P;float D=dot(L,L);L/=sqrt(D);g=max(dot(-L,uK[i].xyz),0.)/max(D,uI[i].w);h=uH[i];}else h=sky(L)*uH[i];
    z=max(dot(N,L),0.)+(t>2.5?.35*max(-dot(N,L),0.):0.);if(z*g<=0.)continue;
    float y=vs(uN[i],uA,float(i),Z,uI[i].w>0.?2e-4:3e-6,-1.);if(y<0.)y=uI[i].w>0.?0.:vs(uW[i],uF,float(i),Z,2e-4,1.);
    d+=h*g*z*y;if(uI[i].w==0.)ao+=z*y,at+=z;}
  ao/=at;d+=vec3(.105,.062,.050)*(.55-.45*N.y)*(.35+.65*ao)+vec3(.012,.012,.030);                                        // 遠方の照り返しと最低限の青紫
  for(int i=0;i<24;i++){vec3 L=uL[i].xyz-P;float D=dot(L,L);d+=vec3(1.,.50,.16)*uL[i].w*max(dot(N,L)/sqrt(D),0.)/(D+.4);}
  vec3 re=w<0.||P.y<-9.?sky(R)*(R.y<.12?mix(.45,1.,sm(-.05,.12,R.y)):1.):sky(R)*sm(.0,.5,ao+.2);
  if(w>0.&&uZ<.5&&abs(P.y-uR+100.)<1.){vec3 J=vec3(hs(vec3(gl_FragCoord.xy,uJ))-.5,0,hs(vec3(gl_FragCoord.yx,uJ+3.))-.5);R=reflect(-V,normalize(N+J*r*.35));R.y=max(R.y,.01);
    vec4 z=uY*vec4(P+R*(9.+dl*.3),1);vec2 h=z.xy/z.w*.5+.5;h=clamp(h,.002,.998);re=mix(re,texture(uX,h).rgb,sm(0.,.2,w));}
  s+=re*(F+(max(vec3(1.-r*.8),F)-F)*fr)*(w>0.?1.:mix(1.,.35,r));
  o=vec4(min(k*d+s*(w==0.&&m<.5?1.-r*.4:1.)+e.rgb,30.),1);
  // 夕霞: 視線を6点で区切り、日の当たる区間だけ陽の色を足す（塔の影が空気に筋を引く）。背景監査の通過後だけ uQ>0
  if(uQ>0.){float l=min(dl,240.),f=0.;for(float i=0.;i<6.;i++)f+=sun(uE-V*l*(i+hs(vec3(gl_FragCoord.xy,uJ)))/6.)/6.;
    vec3 h=normalize(vec3(-V.x,.03,-V.z));o.rgb=mix(o.rgb,sky(h)*.55+uC*f*(.04+.13*pow(max(dot(h,uS),0.),6.)),1.-exp(-uQ*dl*exp(-max(P.y,0.)*.012)));}}
