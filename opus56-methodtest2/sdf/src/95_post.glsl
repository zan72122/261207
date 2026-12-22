// ------------------------------------------------------------ 10 後処理
#ifdef PASS_RAW
uniform sampler2D tCol; layout(location=0) out vec4 o; void main(){ o=vec4(pow(max(texelFetch(tCol,ivec2(gl_FragCoord.xy),0).rgb,0.),vec3(1./2.2)),1); }
#endif
#ifdef PASS_DENOISE
// à-trous 型の双方向フィルタ。下地色・法線・奥行きの近い画素だけを混ぜる（下地色で割ってから平滑化）
uniform sampler2D tCol,tAlb,tNrm,tRaw; layout(location=0) out vec4 o;
float lum(vec3 c){ return dot(c,vec3(.25,.6,.15)); }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy),S=textureSize(tCol,0); vec4 a=texelFetch(tAlb,c,0); vec3 n=texelFetch(tNrm,c,0).xyz; vec3 cc=texelFetch(tCol,c,0).rgb; float spp=max(texelFetch(tRaw,c,0).a,1.); vec3 ac=a.rgb+.03;
  float m=0.,m2=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float l=log(1.+lum(texelFetch(tCol,clamp(c+ivec2(x,y)*uStep,ivec2(0),S-1),0).rgb)); m+=l; m2+=l*l; } m/=9.; float sd=sqrt(max(m2/9.-m*m,0.));
  vec3 s=vec3(0); float w=0.; float lc=log(1.+lum(cc)); float sg=mix(.9,.25,clamp((log2(spp)-3.)/6.,0.,1.))*sd+.02/sqrt(spp)*4.;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ ivec2 q=clamp(c+ivec2(x,y)*uStep,ivec2(0),S-1); vec4 b=texelFetch(tAlb,q,0); vec3 m_=texelFetch(tNrm,q,0).xyz; vec3 k=texelFetch(tCol,q,0).rgb; vec3 da=b.rgb-a.rgb,dn=m_-n; float dz=abs(b.a-a.a)/(a.a*.02+.004); float dl=(log(1.+lum(k))-lc)/sg;
    float g=exp(-.5*float(x*x+y*y)/1.6-dot(da,da)*220.-dot(dn,dn)*9.-dz*dz*.25-dl*dl*.5); s+=g*k/(b.rgb+.03); w+=g; }
  o=vec4(s/w*ac,1); }
#endif
#ifdef PASS_FINAL
uniform sampler2D tCol; layout(location=0) out vec4 o;
vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
void main(){ vec2 S=vec2(textureSize(tCol,0)); vec2 uv=gl_FragCoord.xy/S; vec3 c=texelFetch(tCol,ivec2(gl_FragCoord.xy),0).rgb;
  vec3 b=vec3(0); float w=0.; for(int i=1;i<96;i++){ float r=pow(float(i)/96.,1.6)*.075*uRes.y,a=float(i)*2.39996; float g=1./(1.+r*r/(uRes.y*uRes.y*1.5e-4)); vec2 q=(gl_FragCoord.xy+r*vec2(cos(a),sin(a)))/S; b+=g*min(textureLod(tCol,q,0.).rgb,vec3(14.)); w+=g; }
  c=mix(c,b/w,.075); c*=uExp*.92; vec2 v=(gl_FragCoord.xy+uOfs)/uRes-.5; c*=1.-.35*dot(v,v); c=aces(c); c=max(c,lch(.13,.03,265.)*.55); c=min(c,lch(.992,.008,90.)); o=vec4(mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)),1); }
#endif
