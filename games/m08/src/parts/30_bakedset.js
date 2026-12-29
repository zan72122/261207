/* ============================================================
   部品 30  BakedSet  ─ 光を焼き込んだ背景セット（汎用：素材を焼き直せばどの部屋・庭にも使える）
     const set = new PARTS.BakedSet({ pack, parts:{ paint:{}, wood:{map,uvScale}, … }, layers:[{map,scale},…], sun:true })
     set.light = [昼, 夕, 窯]            … 焼いた光の層を何割ずつ重ねるか（毎フレーム変えてよい）
   ============================================================ */
PARTS.BakedSet = class {
  constructor({ pack, prefix = 'room_', parts, layers }) {
    this.group = new THREE.Group(); this.w = { value: new THREE.Vector3(1, 0, 0) }; this.mats = {};
    for (const k in parts) {
      const o = parts[k], m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: o.map || null, bumpMap: o.bump ? o.map : null, bumpScale: o.bump || 0 }), us = { value: o.uvScale || 1 };
      m.onBeforeCompile = sh => {
        PARTS.shaderPatch.common(sh, { noIBL: true }); Object.assign(sh.uniforms, { uW: this.w, uUs: us, uLs: { value: new THREE.Vector3(...layers.map(l => l.scale)) }, l0: { value: layers[0].map }, l1: { value: layers[1].map }, l2: { value: layers[2].map } });
        const A = PARTS.shaderPatch.add; sh.vertexShader = A(sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uv1; attribute vec4 extra; varying vec2 vLm; varying vec2 vRM; uniform float uUs;'), 'uv_vertex', `vLm=uv1; vRM=extra.xy;\n#ifdef USE_MAP\n vMapUv*=uUs;\n#endif\n#ifdef USE_BUMPMAP\n vBumpMapUv*=uUs;\n#endif`);
        let f = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLm; varying vec2 vRM; uniform vec3 uW,uLs; uniform sampler2D l0,l1,l2;');
        f = f.replace('#include <color_fragment>', 'diffuseColor.rgb*=pow(vColor.rgb,vec3(2.2));'); f = A(f, 'roughnessmap_fragment', 'roughnessFactor=vRM.x;'); f = A(f, 'metalnessmap_fragment', 'metalnessFactor=vRM.y;');
        f = A(f, 'lights_fragment_begin', `{ vec3 a=texture2D(l0,vLm).rgb,b=texture2D(l1,vLm).rgb,c=texture2D(l2,vLm).rgb; irradiance=PI*(a*a*uLs.x*uW.x+b*b*uLs.y*uW.y+c*c*uLs.z*uW.z); }`); sh.fragmentShader = f;
      }; m.customProgramCacheKey = () => 'baked' + (o.map ? 1 : 0) + (o.bump ? 1 : 0);
      const M = new THREE.Mesh(pack.geometry(prefix + k), m); M.receiveShadow = true; M.castShadow = o.cast !== false; M.name = k; this.group.add(M); this.mats[k] = m;
    }
  }
  set light(a) { this.w.value.set(...a); }
};
