import * as THREE from 'https://unpkg.com/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.165.0/examples/jsm/controls/OrbitControls.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(3.9, 2.7, 5.4);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.15, 0);
controls.minDistance = 2.8;
controls.maxDistance = 8;

scene.add(new THREE.HemisphereLight(0xa9e9ff, 0x10151a, 2.2));
const key = new THREE.DirectionalLight(0xffffff, 3.4);
key.position.set(4, 6, 4);
scene.add(key);
const blueLight = new THREE.PointLight(0x35d8ff, 7, 5);
blueLight.position.set(-2, 2.1, 1.5);
scene.add(blueLight);

const model = new THREE.Group();
scene.add(model);
const bulb = new THREE.Group();
model.add(bulb);

const glass = new THREE.MeshPhysicalMaterial({
  color: 0xbcefff, transmission: 0.88, opacity: 0.27, transparent: true,
  roughness: 0.08, metalness: 0.02, ior: 1.45, thickness: 0.18,
  side: THREE.DoubleSide,
});
const glassRim = new THREE.MeshStandardMaterial({ color: 0x8bc7d5, transparent: true, opacity: .62, metalness: .5, roughness: .18 });
const metal = new THREE.MeshStandardMaterial({ color: 0x77858a, metalness: .86, roughness: .23 });
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x192328, metalness: .75, roughness: .28 });
const warm = new THREE.MeshStandardMaterial({ color: 0xffc263, emissive: 0xff5c08, emissiveIntensity: 4.2, roughness: .25 });
const filamentMat = new THREE.LineBasicMaterial({ color: 0xffd18a, transparent: true, opacity: .95 });

// A classic glass envelope, neck, and screw base.
const envelope = new THREE.Mesh(new THREE.SphereGeometry(1.23, 64, 40), glass);
envelope.scale.set(1, 1.12, 1); envelope.position.y = 2.03; bulb.add(envelope);
const neck = new THREE.Mesh(new THREE.CylinderGeometry(.36, .47, .62, 48), glass);
neck.position.y = .73; bulb.add(neck);
for (let i = 0; i < 5; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.51, .055, 12, 48), glassRim);
  ring.position.y = .42 + i * .14; bulb.add(ring);
}
const base = new THREE.Mesh(new THREE.CylinderGeometry(.56, .65, .72, 48), metal);
base.position.y = .02; bulb.add(base);
for (let i = 0; i < 4; i++) {
  const thread = new THREE.Mesh(new THREE.TorusGeometry(.59, .045, 10, 48), darkMetal);
  thread.position.y = -.24 + i * .16; bulb.add(thread);
}
const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(.49, .55, .08, 48), darkMetal);
baseCap.position.y = -.38; bulb.add(baseCap);

// Glowing bulb and a looping filament inside the glass.
const innerBulb = new THREE.Mesh(new THREE.SphereGeometry(.39, 32, 20), warm);
innerBulb.scale.set(.75, 1.22, .75); innerBulb.position.y = 1.84; bulb.add(innerBulb);
const glow = new THREE.PointLight(0xff9b32, 8, 3.8); glow.position.set(0, 1.85, 0); bulb.add(glow);
const filamentPoints = [];
for (let i = 0; i <= 48; i++) {
  const t = i / 48;
  const y = 1.2 + t * 1.18;
  const x = .27 * Math.sin(t * Math.PI * 4);
  filamentPoints.push(new THREE.Vector3(x, y, 0));
}
const filament = new THREE.Line(new THREE.BufferGeometry().setFromPoints(filamentPoints), filamentMat);
bulb.add(filament);

// The central concept is one solid piece: a single light fin, not a collection of parts.
innerBulb.visible = false;
filament.visible = false;

// The light is visibly split at the center before it reaches the wheel.
const splitter = new THREE.Mesh(
  new THREE.OctahedronGeometry(.17, 1),
  new THREE.MeshPhysicalMaterial({ color: 0xd9fbff, emissive: 0x4bdcff, emissiveIntensity: 3, transmission: .45, transparent: true, opacity: .9 })
);
splitter.position.set(0, 1.83, .08); bulb.add(splitter);
const splitGlow = new THREE.PointLight(0x55e6ff, 3, 2.4);
splitGlow.position.copy(splitter.position); bulb.add(splitGlow);
function lightPath(from, to) {
  const direction = new THREE.Vector3().subVectors(to, from);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(.045, .12, direction.length(), 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x59e8ff, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  beam.position.copy(from).add(direction.multiplyScalar(.5));
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  bulb.add(beam);
}
lightPath(new THREE.Vector3(0, 1.83, .08), new THREE.Vector3(-.98, 1.83, .08));
lightPath(new THREE.Vector3(0, 1.83, .08), new THREE.Vector3(.98, 1.83, .08));

// A small metal figure is suspended at the center of the glass envelope.
const metalMan = new THREE.Group();
bulb.add(metalMan);
const manMaterial = new THREE.MeshStandardMaterial({ color: 0x9baeb2, metalness: .9, roughness: .2 });
const manDark = new THREE.MeshStandardMaterial({ color: 0x26363b, metalness: .8, roughness: .25 });
const manHead = new THREE.Mesh(new THREE.SphereGeometry(.18, 24, 16), manMaterial);
manHead.position.set(0, 2.35, .04); metalMan.add(manHead);
const manBody = new THREE.Mesh(new THREE.BoxGeometry(.28, .5, .18), manMaterial);
manBody.position.set(0, 1.88, .04); metalMan.add(manBody);
const manChest = new THREE.Mesh(new THREE.BoxGeometry(.38, .18, .22), manDark);
manChest.position.set(0, 2.03, .13); metalMan.add(manChest);
function limb(a, b, radius = .045) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const part = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 12), manMaterial);
  part.position.copy(start).add(end).multiplyScalar(.5);
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  metalMan.add(part);
}
limb([-.13, 2.02, .04], [-.38, 1.76, .04]);
limb([.13, 2.02, .04], [.38, 1.76, .04]);
limb([-.09, 1.64, .04], [-.14, 1.28, .04]);
limb([.09, 1.64, .04], [.14, 1.28, .04]);
metalMan.visible = false;

// A frisbee-like wheel: a flat disc spins around its vertical axle.
const rotor = new THREE.Group();
rotor.position.y = 1.83;
bulb.add(rotor);
const axle = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, 1.25, 16), darkMetal);
rotor.add(axle);
const frisbee = new THREE.Mesh(
  new THREE.CylinderGeometry(.86, .86, .045, 64),
  new THREE.MeshPhysicalMaterial({ color: 0x728b91, metalness: .92, roughness: .12, transparent: true, opacity: .62, emissive: 0x073b48, emissiveIntensity: 1.2 })
);
rotor.add(frisbee);
for (let i = 0; i < 4; i++) {
  const angle = i * Math.PI / 2;
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.58, .035, .16), darkMetal);
  fin.position.set(Math.cos(angle) * .46, .04, Math.sin(angle) * .46);
  fin.rotation.y = -angle;
  rotor.add(fin);
}
const rotorHub = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 12), metal);
rotor.add(rotorHub);
const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(.86, .035, 12, 64), new THREE.MeshStandardMaterial({ color: 0x4e727a, emissive: 0x0b809c, emissiveIntensity: 1.2, metalness: .7, roughness: .25 }));
wheelRim.rotation.x = Math.PI / 2;
rotor.add(wheelRim);

// A speculative transformed material: mirror-like, but not a claim of a real dimension portal.
const mirrorMaterial = new THREE.MeshPhysicalMaterial({ color: 0xb7f7ff, metalness: 1, roughness: .07, clearcoat: 1, clearcoatRoughness: .04, emissive: 0x1599b4, emissiveIntensity: 2.4 });
// A solid dime-like disc, facing the user, balanced on the pin.
const multidimensionalMirror = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .12, 64), mirrorMaterial);
multidimensionalMirror.rotation.x = Math.PI / 2;
multidimensionalMirror.position.set(0, 1.65, .28);
bulb.add(multidimensionalMirror);
const coinEdge = new THREE.Mesh(new THREE.TorusGeometry(.42, .025, 10, 64), glassRim);
coinEdge.rotation.x = Math.PI / 2; coinEdge.position.set(0, 1.65, .28); bulb.add(coinEdge);
// Only a small sector of the rim carries turbine fins: roughly 10% of the edge.
for (const angle of [-.22, .22]) {
  const edgeFin = new THREE.Mesh(new THREE.BoxGeometry(.22, .035, .07), darkMetal);
  edgeFin.position.set(Math.sin(angle) * .44, 1.65 + Math.cos(angle) * .44, .28);
  edgeFin.rotation.z = -angle;
  bulb.add(edgeFin);
}
const finPin = new THREE.Mesh(new THREE.CylinderGeometry(.085, .11, .58, 32), metal);
finPin.position.set(0, .98, .28);
bulb.add(finPin);
const pinTip = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .07, 32), glassRim);
pinTip.position.set(0, 1.27, .28); bulb.add(pinTip);
const finGlow = new THREE.PointLight(0x50eaff, 4, 2.5);
finGlow.position.set(0, 1.83, .3); bulb.add(finGlow);

// Light-flow particles make the split beams behave visually like wind through the frisbee.
const flow = new THREE.Group();
bulb.add(flow);
const flowParticles = [];
for (let i = 0; i < 18; i++) {
  const particle = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0x9af5ff, transparent: true, opacity: .8 }));
  flow.add(particle); flowParticles.push({ mesh: particle, phase: i / 18 });
}

// A simple presentation plinth and soft shadow.
const floor = new THREE.Mesh(new THREE.CircleGeometry(3.5, 64), new THREE.MeshStandardMaterial({ color: 0x081014, roughness: .9 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.45; floor.receiveShadow = true; scene.add(floor);
const halo = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.75, 64), new THREE.MeshBasicMaterial({ color: 0x1b9ab5, transparent: true, opacity: .13, side: THREE.DoubleSide }));
halo.rotation.x = -Math.PI / 2; halo.position.y = -.43; scene.add(halo);

let moving = false;
let role = 'transmitter';
const roleDescriptions = {
  transmitter: 'Sends a modulated light signal through the hollow core.',
  receiver: 'Accepts incoming light and converts it into wheel motion.',
  generator: 'Uses wheel motion as a conceptual source of generated light.',
  decoder: 'Reads split-light timing and maps it to a decoded signal.',
  encoder: 'Maps information onto the intensity and timing of the light.',
};
const roleSelect = document.querySelector('#role');
const roleDescription = document.querySelector('#role-description');
roleSelect.addEventListener('change', () => {
  role = roleSelect.value;
  roleDescription.textContent = roleDescriptions[role];
});
const modeButton = document.querySelector('#mode');
const modeValue = document.querySelector('#mode-value');
modeButton.addEventListener('click', () => {
  moving = !moving;
  modeValue.textContent = moving ? 'MOVING' : 'STATIC';
});
document.querySelector('#reset').addEventListener('click', () => {
  camera.position.set(3.9, 2.7, 5.4);
  controls.target.set(0, 1.15, 0);
  controls.update();
});

function resize() {
  const { width, height } = host.getBoundingClientRect();
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();
let previous = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const delta = Math.min((now - previous) / 1000, .05);
  previous = now;
  if (moving) {
    const flowTime = now / 1000;
    flowParticles.forEach(({ mesh, phase }) => {
      const t = (flowTime * .42 + phase) % 1;
      const side = phase < .5 ? -1 : 1;
      mesh.position.set(side * (.08 + t * .8), 1.83 + Math.sin(t * Math.PI * 4 + phase * 8) * .11, .28 + Math.cos(t * Math.PI * 3) * .16);
    });
    const roleSpeed = { transmitter: 3.5, receiver: 2.2, generator: 4.6, decoder: 1.5, encoder: 2.9 }[role];
    rotor.rotation.y += delta * roleSpeed;
    // The transformed core is a solid, stationary shape; only the flat frisbee wheel spins.
  }
  controls.update();
  renderer.render(scene, camera);
}
animate(previous);
