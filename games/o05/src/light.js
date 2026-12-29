import { Scene, Mesh, MeshBasicMaterial, SphereGeometry, BoxGeometry, PMREMGenerator, BackSide, Color, ShaderMaterial } from 'three';
// A small painted room, blurred into the reflections: warm windows, soft ceiling, pink bounce.
export function roomLight(renderer) {
  const s = new Scene();
  const dome = new Mesh(new SphereGeometry(20, 24, 16), new ShaderMaterial({
    side: BackSide,
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;void main(){vec3 a=vec3(.62,.36,.33),b=vec3(.98,.86,.78),c=vec3(1.,.97,.95);
      gl_FragColor=vec4(v.y<0.?mix(b*.72,a*.7,-v.y):mix(b*.8,c*.95,v.y),1.);}`,
  }));
  s.add(dome);
  const lamp = (x, y, z, w, h, c, i) => {
    const m = new Mesh(new BoxGeometry(w, h, 0.2), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  lamp(-9, 8, 7, 7, 6, 0xfff2dc, 7);
  lamp(10, 6, 6, 4, 7, 0xdff0ff, 3.2);
  lamp(0, 12, 1, 9, 5, 0xffffff, 3);
  lamp(2, 3, 13, 9, 2, 0xffe6ee, 1.2);
  const g = new PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture;
  g.dispose();
  return t;
}
