import * as THREE from 'https://unpkg.com/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.165.0/examples/jsm/controls/OrbitControls.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
// Shared default captured from the operator's saved placement.
camera.position.set(0.182121, -0.895422, 4.876952);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.05, 0);
controls.minDistance = 2.3;
controls.maxDistance = 7;

scene.add(new THREE.HemisphereLight(0xb9edff, 0x101419, 2.1));
const key = new THREE.DirectionalLight(0xffffff, 3.2);
key.position.set(3, 5, 4); scene.add(key);
const glow = new THREE.PointLight(0x45dfff, 5, 3.5);
glow.position.set(0, 1.55, .3); scene.add(glow);

// The entire object: one thin pin and one solid disc.
const object = new THREE.Group();
// Initial art pose: pull the top 45° toward the viewer, opposite the pushed-away direction.
object.rotation.x = THREE.MathUtils.degToRad(45);
scene.add(object);
const pinMaterial = new THREE.MeshStandardMaterial({ color: 0x718086, metalness: .92, roughness: .2 });
const discMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xbcefff, metalness: 1, roughness: .1, clearcoat: 1,
  clearcoatRoughness: .04, emissive: 0x087b92, emissiveIntensity: 1.6,
});
// The support post drops from the disc toward the ground.
const pin = new THREE.Mesh(new THREE.CylinderGeometry(.075, .1, 1.35, 32), pinMaterial);
pin.position.set(0, .62, 0); object.add(pin);
const pinFoot = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .08, 32), pinMaterial);
pinFoot.position.set(0, -.06, 0); object.add(pinFoot);

const disc = new THREE.Group();
disc.position.set(0, 1.36, 0);
object.add(disc);
const coin = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .14, 96), discMaterial);
// The disc stays level: its axis is the same vertical axis as the pin.
disc.add(coin);
const rim = new THREE.Mesh(new THREE.TorusGeometry(.62, .025, 12, 96), pinMaterial);
disc.add(rim);
// A single inset mark makes rotation readable without adding fins or mechanisms.
const mark = new THREE.Mesh(new THREE.BoxGeometry(.08, .012, .32), new THREE.MeshBasicMaterial({ color: 0x79edff }));
mark.position.set(.25, .075, 0); disc.add(mark);

// Adjustable turbine fins sit outside the disc rim.
const finMaterial = new THREE.MeshStandardMaterial({ color: 0x83aeb5, metalness: .9, roughness: .18, emissive: 0x0b778d, emissiveIntensity: 2.2 });
const finMeshes = [];
const finCount = 6;
let finAngle = THREE.MathUtils.degToRad(45);
let finZAngle = THREE.MathUtils.degToRad(45);
for (let i = 0; i < finCount; i++) {
  const radial = i * Math.PI * 2 / finCount;
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.42, .12, .065), finMaterial);
  fin.position.set(Math.cos(radial) * .76, .08, Math.sin(radial) * .76);
  fin.rotation.set(0, radial + finAngle, finZAngle);
  disc.add(fin); finMeshes.push({ fin, radial });
}

// Stylized light-flow units: they cross the disc, hit the fin field, and bounce outward.
const lightFlow = new THREE.Group();
object.add(lightFlow);
const lightUnits = [];
for (let i = 0; i < 72; i++) {
  const unit = new THREE.Mesh(new THREE.SphereGeometry(.007, 6, 6), new THREE.MeshBasicMaterial({ color: 0x8cf4ff, transparent: true, opacity: .78 }));
  lightFlow.add(unit); lightUnits.push({ unit, phase: i / 72, lane: (i % 9 - 4) * .07 });
}

// A hollow-core fiber enters the globe and delivers the conceptual light units.
const fiberCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.65, 2.35, .38),
  new THREE.Vector3(-1.35, 2.2, .38),
  new THREE.Vector3(-1.05, 1.75, .38),
  new THREE.Vector3(-.45, 1.48, .38),
]);
const fiber = new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 48, .07, 12, false), new THREE.MeshPhysicalMaterial({ color: 0x9cefff, transmission: .7, transparent: true, opacity: .42, roughness: .1 }));
scene.add(fiber);
const fiberCore = new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 48, .025, 8, false), new THREE.MeshBasicMaterial({ color: 0x72efff, transparent: true, opacity: .7 }));
scene.add(fiberCore);
const fiberUnits = [];
for (let i = 0; i < 30; i++) {
  const unit = new THREE.Mesh(new THREE.SphereGeometry(.008, 6, 6), new THREE.MeshBasicMaterial({ color: 0xc0faff }));
  scene.add(unit); fiberUnits.push({ unit, phase: i / 30 });
}
fiberUnits.forEach(({ unit, phase }) => unit.position.copy(fiberCurve.getPoint(phase)));

// The pin and disc sit inside a single glass globe.
const globe = new THREE.Mesh(
  new THREE.SphereGeometry(1.48, 64, 40),
  new THREE.MeshPhysicalMaterial({ color: 0x9eeeff, transmission: .9, thickness: .12, roughness: .08, transparent: true, opacity: .2, side: THREE.DoubleSide })
);
globe.position.set(0, 1.36, 0); scene.add(globe);
const globeRim = new THREE.Mesh(new THREE.TorusGeometry(1.48, .018, 10, 96), new THREE.MeshBasicMaterial({ color: 0x58dff5, transparent: true, opacity: .35 }));
globeRim.rotation.x = Math.PI / 2; globeRim.position.set(0, 1.36, 0); scene.add(globeRim);

const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.MeshStandardMaterial({ color: 0x081014, roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.12; scene.add(floor);

let moving = false;
let discAngularVelocity = 0;
const angleSlider = document.querySelector('#fin-angle');
const angleValue = document.querySelector('#fin-angle-value');
angleSlider.addEventListener('input', () => {
  finAngle = THREE.MathUtils.degToRad(Number(angleSlider.value));
  angleValue.textContent = `${angleSlider.value}°`;
  finMeshes.forEach(({ fin, radial }) => { fin.rotation.set(0, radial + finAngle, finZAngle); });
});
const zAngleSlider = document.querySelector('#fin-z-angle');
const zAngleValue = document.querySelector('#fin-z-angle-value');
zAngleSlider.addEventListener('input', () => {
  finZAngle = THREE.MathUtils.degToRad(Number(zAngleSlider.value));
  zAngleValue.textContent = `${zAngleSlider.value}°`;
  finMeshes.forEach(({ fin, radial }) => { fin.rotation.set(0, radial + finAngle, finZAngle); });
});
const modeButton = document.querySelector('#mode');
const modeValue = document.querySelector('#mode-value');
let lightPower = 0;
const spinSlider = document.querySelector('#spin-speed');
const spinValue = document.querySelector('#spin-speed-value');
spinSlider.addEventListener('input', () => {
  lightPower = Number(spinSlider.value);
  spinValue.textContent = `${lightPower}%`;
  moving = lightPower > 0;
  modeValue.textContent = moving ? 'MOVING' : 'STATIC';
});
modeButton.addEventListener('click', () => {
  moving = !moving;
  modeValue.textContent = moving ? 'MOVING' : 'STATIC';
});
const savedView = localStorage.getItem('oag-lightengine-view');
if (savedView) {
  try {
    const view = JSON.parse(savedView);
    camera.position.fromArray(view.camera);
    controls.target.fromArray(view.target);
    controls.update();
  } catch { localStorage.removeItem('oag-lightengine-view'); }
}
document.querySelector('#set-view').addEventListener('click', () => {
  localStorage.setItem('oag-lightengine-view', JSON.stringify({
    camera: camera.position.toArray(),
    target: controls.target.toArray(),
  }));
});
document.querySelector('#reset').addEventListener('click', () => {
  camera.position.set(0.182121, -0.895422, 4.876952);
  controls.target.set(0, 1.05, 0);
  controls.update();
  localStorage.removeItem('oag-lightengine-view');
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
  if (moving && lightPower > 0) {
    // One-way light units deliver forward impulses when they strike the fins.
    // More units means more impulses, which increases angular velocity.
    discAngularVelocity = Math.min(8, discAngularVelocity + delta * (lightPower / 100) * 4);
    fiberUnits.forEach(({ unit, phase }) => {
      const t = (now / 1000 * (.12 + lightPower / 500) + phase) % 1;
      unit.position.copy(fiberCurve.getPoint(t));
    });
    lightUnits.forEach(({ unit, phase, lane }) => {
      // Every unit travels left-to-right; after the fin field it exits on a new path.
      const t = (now / 1000 * (.16 + lightPower / 420) + phase) % 1;
      if (t < .5) {
        unit.position.set(-1.02 + t * 2.04, 1.36 + lane + Math.sin(t * 18 + phase * 9) * .08, .48);
      } else {
        const bounce = (t - .5) * 2;
        unit.position.set(.02 + bounce * .92, 1.36 + lane + Math.sin(bounce * 11 + phase * 7) * (.16 + lane), .48);
      }
    });
  } else {
    discAngularVelocity = Math.max(0, discAngularVelocity - delta * 1.8);
  }
  disc.rotation.y += discAngularVelocity * delta;
  controls.update();
  renderer.render(scene, camera);
}
animate(previous);
