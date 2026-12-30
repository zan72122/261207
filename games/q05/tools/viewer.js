import * as THREE from 'three'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'; import { creature, geom } from '../src/models.js';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(R.domElement); R.setSize(innerWidth, innerHeight); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true;
const s = new THREE.Scene(); s.background = new THREE.Color('#b9d6d8'); s.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .55;
const L = new THREE.DirectionalLight('#fff0d8', 2.6); L.position.set(3, 6, 4); s.add(L);
const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 });
window.show = (name, yaw = .5, pitch = .35, zoom = 1) => {
  s.children.filter(o => o.userData.v).forEach(o => s.remove(o)); const g = creature(name, m), h = new THREE.Group(); h.userData.v = 1; h.add(g); s.add(h); const b = geom(name).boundingSphere, r = b.radius / zoom; const c = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .01, 100);
  c.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(r * 4).add(b.center); c.lookAt(b.center); R.render(s, c);
};
