// 全シェーダ共通: ノイズ・空・濡れの広がり。uniform 名は短いまま固定（mangle対象外）
uniform vec3 uS,uE;           // 太陽の向き / 視点
uniform float uT,uJ,uD;       // 過程 t(0..1) / フレーム乱数 / 水の時刻(秒)
uniform vec4 uM[6];           // 塔の影の先端が通った跡 (x,z,影の向き,t)
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
  return mix(mix(mix(hs(i),hs(i+e.yxx),f.x),mix(hs(i+e.xyx),hs(i+e.yyx),f.x),f.y),mix(mix(hs(i+e.xxy),hs(i+e.yxy),f.x),mix(hs(i+e.xyy),hs(i+e.yyy),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03+7.)*.25+ns(p*4.1+3.)*.15+ns(p*8.3)*.1;}
float sm(float a,float b,float x){return smoothstep(a,b,x);}
// 夕空: 太陽側は橙〜金、反対側は薔薇色、天頂は青紫。uS.y が下がるほど深くなる
vec3 sky(vec3 d){float h=max(d.y,0.),s=max(dot(d,uS),0.),l=sm(.5,.15,uS.y),z=pow(1.-h,3.);
  vec3 c=mix(vec3(.10,.17,.42),vec3(.20,.22,.46),l*.4);
  c=mix(c,mix(vec3(.52,.50,.60),vec3(.80,.42,.38),l*(.55+.45*s)),z);
  c+=vec3(1.,.52,.16)*(pow(s,5.)*.35*z+pow(s,40.)*.7+pow(s,400.)*2.)*(.5+l*.7);
  return d.y<0.?mix(c,vec3(.30,.20,.20),sm(0.,-.3,d.y)):c;}
// 噴水から広がる濡れ: x=濡れ(0..1) y=水膜(鏡) z=前線の跡の線
vec3 wet(vec2 p){float d=length(p),a=atan(p.y,p.x),n=fb(vec3(p*.55,2.)),g=abs(fract(a*8./6.2832+.5)-.5)*d*.785;   // g: 放射状の溝8本までの距離
  float f=5.2+15.*sqrt(uT)*(.45+.75*ns(vec3(cos(a)*1.6,sin(a)*1.6,3.)))+5.*uT*exp(-g*g*3.),e=f-d+(n-.5)*3.;
  float w=sm(-.5,1.2,e),m=sm(.42,.62,n*.75+w*.2+.12*exp(-g*g*8.)-.02)*sm(.3,2.5,e),k=0.;
  for(float i=1.;i<4.;i++){float r=d-(5.2+(f-5.2)*i*.26)-(n-.5)*2.;k+=exp(-r*r*90.)*.5;}
  float q=hs(vec3(floor(p*9.),1.));w=max(w,step(1.-.9*exp(-max(d-5.2,0.)*.55),q)*sm(.45,.2,length(fract(p*9.)-.5))*.8);   // 飛沫の点
  return vec3(w,m,k*w);}
