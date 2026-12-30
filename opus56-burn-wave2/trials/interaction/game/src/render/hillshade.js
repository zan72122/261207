// 丘の地面が受ける大樹の影を1枚の絵に焼く。さえぎる枝が遠いほど縁がやわらかい（根もとはくっきり、樹冠の縁はふんわり）。
// 木の咲き具合が変わったときだけ焼き直すので、毎コマの負担は絵を1回読むだけになる
import { gl, Program, colorTarget } from '../gl.js'; import { COMMON, LIGHTING } from '../glsl.js';
export const GS_N = 512, GS_R = 75;
const VS = `out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);vU=p;gl_Position=vec4(p,0.0,1.0);}`;
const FS = COMMON + LIGHTING + `
in vec2 vU;out vec4 o;uniform sampler2D hT;uniform highp sampler2D shR;
vec4 hBil(vec2 p){vec2 u=p/0.75+144.0;ivec2 i=clamp(ivec2(floor(u)),ivec2(0),ivec2(287));vec2 f=u-vec2(i);return mix(mix(texelFetch(hT,i,0),texelFetch(hT,i+ivec2(1,0),0),f.x),mix(texelFetch(hT,i+ivec2(0,1),0),texelFetch(hT,i+ivec2(1,1),0),f.x),f.y);}
const float R1=74.0,DZ=300.0;
vec2 vog(int i,float n,float a){float r=sqrt((float(i)+0.5)/n),t=float(i)*2.39996+a;return vec2(cos(t),sin(t))*r;}
void main(){vec2 p=vU*${GS_R.toFixed(1)};vec4 H=hBil(p);vec3 w=vec3(p.x,H.x+0.10,p.y),a=(SH[1]*vec4(w,1.0)).xyz*0.5+0.5;float an=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711,0.00584))))*TAU,b=0.0,n=0.0;
 for(int i=0;i<32;i++){float z=textureLod(shR,a.xy+vog(i,32.0,an)*2.6/(2.0*R1),0.0).x;if(z<a.z-0.0004){b+=(a.z-z)*DZ;n+=1.0;}}
 float s=1.0;if(n>0.5){float r=clamp(b/n*0.062,0.14,2.3)/(2.0*R1);s=0.0;for(int i=0;i<48;i++)s+=textureLod(sh1,vec3(a.xy+vog(i,48.0,an)*r,a.z-0.0004),0.0);s/=48.0;}
 o=vec4(s,s,s,1.0);}`;
const BL = `in vec2 vU;out vec4 o;uniform sampler2D srcT;void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 s=vec4(0.0);float w=0.0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float k=float((2-abs(i))*(2-abs(j)));s+=k*texelFetch(srcT,clamp(c+ivec2(i,j),ivec2(0),ivec2(${GS_N - 1})),0);w+=k;}o=s/w;}`;
export function makeHillShade(tx) {
  const A = colorTarget(GS_N, GS_N), B = colorTarget(GS_N, GS_N), P = new Program('hillshade', VS, FS), Q = new Program('hillblur', VS, BL), va = gl.createVertexArray(), sm = gl.createSampler();
  gl.samplerParameteri(sm, gl.TEXTURE_COMPARE_MODE, gl.NONE); gl.samplerParameteri(sm, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(sm, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.samplerParameteri(sm, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(sm, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  tx.gsT = B.tex;
  return { draw() { gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindVertexArray(va); gl.viewport(0, 0, GS_N, GS_N); gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb); P.use({ ...tx, shR: tx.sh1 }); const u = P.tex.shR; gl.bindSampler(u, sm); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindSampler(u, null); gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb); Q.use({ srcT: A.tex }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST); } };
}
