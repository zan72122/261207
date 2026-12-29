/* ============================================================
   部品 30  BakedSet  ─ 光を焼き込んだ背景セット（汎用：素材を焼き直せばどの部屋・庭にも使える）
     const set = new PARTS.BakedSet({ pack, parts:{ paint:{}, wood:{map,uvScale}, … }, layers:[{map,scale},…], sun:true })
     set.light = [昼, 夕, 窯]            … 焼いた光の層を何割ずつ重ねるか（毎フレーム変えてよい）
     window:{ sun:[x,y,z], pane:[幅,高], off:[x,y], bar, soft, leaf } … 窓の桟と葉のやわらかい影を部屋だけに落とす（動物には落ちない）
     set.time = 秒（葉のゆれ）   set.gobo = 0..1 影の濃さ   set.direct = 直射光を部屋が受ける割合
   ============================================================ */
PARTS.BakedSet = class {
  constructor({ pack, prefix = 'room_', parts, layers, window: win = {} }) {
    this.group = new THREE.Group(); this.w = { value: new THREE.Vector3(1, 0, 0) }; this.g = { value: new THREE.Vector4(1, 0, 1, win.leaf ?? .5) }; this.mats = {}; const sd = new THREE.Vector3(...(win.sun || [1, 2, 2])).normalize(), sx = new THREE.Vector3(0, 1, 0).cross(sd).normalize(), sy = sd.clone().cross(sx), pane = win.pane || [1.36, 1.55], wu = { uSx: { value: sx }, uSy: { value: sy }, uPane: { value: new THREE.Vector4(pane[0], pane[1], ...(win.off || [0, 0])) }, uBar: { value: new THREE.Vector2(win.bar ?? .05, win.soft ?? .07) } };
    for (const k in parts) {
      const o = parts[k], m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: o.map || null, bumpMap: o.bump ? o.map : null, bumpScale: o.bump || 0 }), us = { value: o.uvScale || 1 };
      m.onBeforeCompile = sh => {
        PARTS.shaderPatch.common(sh, { noIBL: true }); Object.assign(sh.uniforms, wu, { uG: this.g, uW: this.w, uUs: us, uLs: { value: new THREE.Vector3(...layers.map(l => l.scale)) }, l0: { value: layers[0].map }, l1: { value: layers[1].map }, l2: { value: layers[2].map } });
        const A = PARTS.shaderPatch.add; sh.vertexShader = A(sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uv1; attribute vec4 extra; varying vec2 vLm; varying vec2 vRM; varying vec3 vWP; uniform float uUs;'), 'uv_vertex', `vWP=(modelMatrix*vec4(position,1.)).xyz; vLm=uv1; vRM=extra.xy;\n#ifdef USE_MAP\n vMapUv*=uUs;\n#endif\n#ifdef USE_BUMPMAP\n vBumpMapUv*=uUs;\n#endif`);
        let f = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec2 vLm; varying vec2 vRM; varying vec3 vWP; uniform vec3 uW,uLs,uSx,uSy; uniform vec4 uPane,uG; uniform vec2 uBar; uniform sampler2D l0,l1,l2;`);
        f = f.replace('void main() {', `float winMask(){ vec2 q=vec2(dot(vWP,uSx),dot(vWP,uSy))-uPane.zw, p=q/uPane.xy; vec2 d=(.5-abs(fract(p)-.5))*uPane.xy; float b=smoothstep(uBar.x,uBar.x+uBar.y,min(d.x,d.y));
            vec2 w=q+vec2(sin(uG.y*.7+q.y*1.3),cos(uG.y*.53+q.x*1.1))*.06; float n=pNoise(vec3(w*2.3,uG.y*.05))*.62+pNoise(vec3(w*5.1+7.,uG.y*.09))*.38; return mix(1.,b*(1.-smoothstep(.50,.66,n)*uG.w),uG.x); }
          void main() {`);
        f = f.replace('#include <color_fragment>', 'diffuseColor.rgb*=pow(vColor.rgb,vec3(2.2));'); f = A(f, 'roughnessmap_fragment', 'roughnessFactor=vRM.x;'); f = A(f, 'metalnessmap_fragment', 'metalnessFactor=vRM.y;');
        f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=winMask()*uG.z;') + `
          { vec3 a=texture2D(l0,vLm).rgb,b=texture2D(l1,vLm).rgb,c=texture2D(l2,vLm).rgb; irradiance=PI*(a*a*uLs.x*uW.x+b*b*uLs.y*uW.y+c*c*uLs.z*uW.z); }`); sh.fragmentShader = f;
      }; m.customProgramCacheKey = () => 'baked' + (o.map ? 1 : 0) + (o.bump ? 1 : 0);
      const M = new THREE.Mesh(pack.geometry(prefix + k), m); M.receiveShadow = true; M.castShadow = o.cast !== false; M.name = k; this.group.add(M); this.mats[k] = m;
    }
  }
  set light(a) { this.w.value.set(...a); }
  set gobo(k) { this.g.value.x = k; } set time(t) { this.g.value.y = t; } set direct(k) { this.g.value.z = k; }
};
