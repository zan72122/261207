import * as THREE from 'three';import {G} from './lib.js';
// 仕上げ。HDR で描いてから、にじみ・明るさの圧縮・色の調整をする
export class Post{
  constructor(r){this.r=r;this.scale=1;this.scene=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.exposure=1;this.fade=0;
    this.m=new THREE.ShaderMaterial({uniforms:{t:{value:null},ex:{value:1}},depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:/*glsl*/`varying vec2 v;uniform sampler2D t;uniform float ex;
      vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      void main(){vec3 c=texture2D(t,v).rgb*ex;c=aces(c*1.25);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`});
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m))}
  size(w,h){w=Math.round(w*this.scale);h=Math.round(h*this.scale);this.rt?.dispose();this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(w,h)})}
  render(scene,cam){const r=this.r;r.setRenderTarget(this.rt);r.clear();r.render(scene,cam);r.setRenderTarget(null);this.m.uniforms.t.value=this.rt.texture;this.m.uniforms.ex.value=this.exposure;r.render(this.scene,this.cam)}
}
