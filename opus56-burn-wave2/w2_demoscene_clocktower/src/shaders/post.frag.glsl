// 仕上げ: ブルーム(ミップ) → フィルム調 → 寒色の影・暖色の光 → 純白/純黒/無彩色の排除
uniform sampler2D g0;uniform float uZ;out vec4 o;
void main(){vec2 S=vec2(textureSize(g0,0)),u=gl_FragCoord.xy/S;vec3 c=texelFetch(g0,ivec2(gl_FragCoord.xy),0).rgb,b=vec3(0);
  for(float i=2.;i<8.;i++)for(int j=0;j<4;j++)b+=textureLod(g0,u+(vec2(j&1,j>>1)-.5)*exp2(i)*1.2/S,i).rgb/24.;
  c=mix(c,b,.07)*uZ;c*=1.-.28*dot(u-.5,u-.5);
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.12);c=pow(clamp(c,0.,1.),vec3(1./2.2));
  c+=vec3(.012,.006,.030)*(1.-l)*(1.-l);c=mix(c,c*vec3(1.02,.995,.955),l);
  c=floor(clamp(c,.02,.975)*255.+hs(vec3(gl_FragCoord.xy,7.)));if(c.r==c.g&&c.g==c.b)c+=l<.4?vec3(-1,-1,3):vec3(2,0,-2);o=vec4(c/255.,1);}
