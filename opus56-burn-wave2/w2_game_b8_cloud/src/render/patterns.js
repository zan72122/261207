// 材質の模様：起動時に GPU で焼く。煉瓦・切石・板・鱗瓦・敷石・羽目板・縞（原典の模様の寸法そのまま、継ぎ目なし）と、3次元のむら
import { gl, Program, fullscreen, FSQ, cap } from '../base/gl.js';
export const TILE = [[2, 2], [3.6, 3.36], [4.2, 1.12], [1.84, 1.36], [2.909, 2.909], [1.2, 1.08], [1, 1]]; // 1枚が覆う実寸 m
const N = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 g2(vec2 p){float a=h1(p)*6.2831;return vec2(cos(a),sin(a));}
float pn(vec2 p,vec2 per){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a,b) dot(g2(mod(i+vec2(a,b),per)),f-vec2(a,b))
return mix(mix(G(0.,0.),G(1.,0.),u.x),mix(G(0.,1.),G(1.,1.),u.x),u.y)*1.5;}
float fb(vec2 p,vec2 per){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*pn(p,per);p=p*2.+vec2(17.,5.);per*=2.;a*=.5;}return s;}`;
export function makePatterns(S = 512) {
  const L = TILE.length, P = new Program('模様', FSQ, `in vec2 vU;out vec4 o;uniform int uL;uniform vec2 uT;${N}
  // 高さ・色の寄り・明るさ
  vec3 ev(vec2 u){float m=.4,t=1.,h=0.;vec2 q=u*uT;
   if(uL==0){float r=floor(u.y*24.);float x=u.x*8.+.5*mod(r,2.),c=mod(floor(x),8.);vec2 f=vec2(fract(x),fract(u.y*24.));float j=min(min(f.x,1.-f.x)*.25,min(f.y,1.-f.y)*.0833);float e=smoothstep(.003,.0095,j);float k=h1(vec2(c,r));m=.65*k;t=.82+.36*h1(vec2(c+31.,r));t*=1.+.10*fb(u*32.,vec2(32));m=mix(-.0,m,e);t=mix(.70,t,e);h=e*(.75+.25*k)+.10*fb(u*48.,vec2(48));}
   else if(uL==1){float r=floor(u.y*8.);float n=3.+floor(h1(vec2(r,7.))*3.);float x=u.x*n+h1(vec2(r,3.)),c=mod(floor(x),n);vec2 f=vec2(fract(x),fract(u.y*8.));float j=min(min(f.x,1.-f.x)*3.6/n,min(f.y,1.-f.y)*.42);float e=smoothstep(.004,.02,j);m=.5*h1(vec2(c,r));t=(.86+.28*h1(vec2(c+9.,r)))*(1.+.20*fb(u*18.+c,vec2(18)));t*=mix(.58,1.,e);h=e+.35*fb(u*24.,vec2(24))+.25*smoothstep(0.,.09,j);}
   else if(uL==2){float r=floor(u.y*8.);float x=u.x*2.+h1(vec2(r,5.)),c=mod(floor(x),2.);vec2 f=vec2(fract(x),fract(u.y*8.));float gr=fb(vec2(u.x*8.+h1(vec2(c,r))*8.,u.y*160.),vec2(8,160));m=clamp(.35*h1(vec2(c,r))+.45*(gr*1.4+.35),0.,1.);t=.85+.3*h1(vec2(c+3.,r));float j=smoothstep(0.,.05,min(f.y,1.-f.y))*smoothstep(0.,.003,min(f.x,1.-f.x));t*=mix(.30,1.,j);h=j+.35*gr;}
   else if(uL==3){float ry=u.y*8.,r=floor(ry);float x=u.x*8.+.5*mod(r,2.),c=floor(x);float fx=x-c-.5,fy=ry-r;float ar=fy-(.5-sqrt(max(0.,.25-fx*fx)))*.9;if(ar<0.){r-=1.;x=u.x*8.+.5*mod(r+8.,2.);c=floor(x);fx=x-c-.5;fy+=1.;ar=1.;}float k=h1(vec2(mod(c,8.),mod(r,8.)));m=.8*k;t=.8+.4*h1(vec2(mod(c,8.)+5.,mod(r,8.)));float e=smoothstep(0.,.18,ar);t*=mix(.36,1.,e)*(1.+.12*fb(u*40.,vec2(40)));h=e*.4+(1.-fy*.5)*1.6-fx*fx*1.2;}
   else if(uL==4){vec2 p=u*16.,i=floor(p);float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=mod(i+vec2(x,y),16.);vec2 w=i+vec2(x,y)+.15+.7*vec2(h1(c),h1(c+77.));float d=length(w-p);if(d<a){b=a;a=d;id=c;}else if(d<b)b=d;}float e=smoothstep(.03,.17,b-a);m=.8*h1(id+3.);t=.8+.4*h1(id+11.);t*=mix(.42,1.,e)*(1.+.14*fb(u*40.,vec2(40)));h=smoothstep(.0,.35,b-a)*1.4+.15*fb(u*50.,vec2(50));}
   else if(uL==5){vec2 f=vec2(fract(u.x*2.),u.y);float e=smoothstep(0.,.02,min(f.x,1.-f.x))*smoothstep(0.,.011,min(f.y,1.-f.y));t=.45+.55*e;m=0.;float rv=min(abs(f.x-.07),abs(f.x-.93))*.6,ry=abs(fract(u.y*7.2)-.5)*.15;float rr=length(vec2(rv,ry));if(rr<.013){t*=1.2;h+=.6*(1.-rr/.013);}h+=e;t*=1.+.06*fb(u*24.,vec2(24));}
   else{m=step(.5,fract(u.x*2.));t=1.+.08*fb(u*30.,vec2(30));h=.1*fb(u*60.,vec2(60));}
   return vec3(h,m,t);}
  void main(){vec3 a=ev(vU);float e=1./${S}.;float hx=ev(vU+vec2(e,0)).x-ev(vU-vec2(e,0)).x,hy=ev(vU+vec2(0,e)).x-ev(vU-vec2(0,e)).x;vec2 n=-vec2(hx,hy)*.010/(2.*e*uT);n/=max(1.,length(n)/1.1);o=vec4(a.y,a.z*.5,n*.42+.5);}`);
  const t = gl.createTexture(), T = gl.TEXTURE_2D_ARRAY; gl.bindTexture(T, t); gl.texStorage3D(T, Math.log2(S) + 1, gl.RGBA8, S, S, L); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.REPEAT); if (cap.aniso) gl.texParameterf(T, cap.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(6, cap.aniso));
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, S, S); const u = P.use(); for (let l = 0; l < L; l++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, l); gl.uniform1i(u.uL, l); gl.uniform2f(u.uT, ...TILE[l]); fullscreen(); } gl.bindTexture(T, t); gl.generateMipmap(T);
  const mean = [], px = new Uint8Array(4); for (let l = 0; l < L; l++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, Math.log2(S), l); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); mean.push([px[0] / 255, px[1] / 127.5]); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); return { tex: { t, target: T }, mean };
}
// 3次元のむら: r,g=なめらかなむら2種, b=細胞の境目, a=細胞ごとの番号
export function makeNoise(S = 64) {
  const P = new Program('むら', FSQ, `in vec2 vU;out vec4 o;uniform float uZ;vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  float g3(vec3 p,float per,float s){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,k>>2);vec3 g=h3(mod(i+c,per)+s)*2.-1.;vec3 w=mix(1.-u,u,c);r+=w.x*w.y*w.z*dot(normalize(g+1e-4),f-c);}return r;}
  void main(){vec3 p=vec3(vU,uZ);float a=0.,b=0.,k=.55,per=4.;for(int i=0;i<4;i++){a+=k*g3(p*per,per,3.+float(i)*7.);b+=k*g3(p*per,per,51.+float(i)*9.);per*=2.;k*=.52;}
   vec3 q=p*6.,i=floor(q);float d1=9.,d2=9.;float id=0.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 c=i+vec3(x,y,z);vec3 h=h3(mod(c,6.)+9.);float d=length(c+h-q);if(d<d1){d2=d1;d1=d;id=h3(mod(c,6.)+29.).x;}else if(d<d2)d2=d;}
   o=vec4(clamp(.5+a*.95,0.,1.),clamp(.5+b*.95,0.,1.),clamp((d2-d1)*1.6,0.,1.),id);}`);
  const t = gl.createTexture(), T = gl.TEXTURE_3D; gl.bindTexture(T, t); gl.texStorage3D(T, Math.log2(S) + 1, gl.RGBA8, S, S, S); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of ['S', 'T', 'R']) gl.texParameteri(T, gl['TEXTURE_WRAP_' + k], gl.REPEAT); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, S, S); const u = P.use(); for (let z = 0; z < S; z++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, z); gl.uniform1f(u.uZ, (z + 0.5) / S); fullscreen(); } gl.bindTexture(T, t); gl.generateMipmap(T); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); return { t, target: T };
}
