import * as THREE from 'https://unpkg.com/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.165.0/examples/jsm/controls/OrbitControls.js';

// Seeded randomness keeps the art reproducible while removing the mechanical loop.
let randomSeed = 0x41c0ffee;
function rand() {
  randomSeed = (randomSeed * 1664525 + 1013904223) >>> 0;
  return randomSeed / 0x100000000;
}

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
// Initial art pose: pull the top 45° toward the viewer, pivoting around the globe center.
const tilt = THREE.MathUtils.degToRad(45);
object.rotation.x = tilt;
object.position.set(0, 1.36 * (1 - Math.cos(tilt)), -1.36 * Math.sin(tilt));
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
// One stationary laser stream per fin, all parallel to the shaft.
const streamMaterial = new THREE.MeshBasicMaterial({ color: 0x55eaff, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false });
for (let i = 0; i < finCount; i++) {
  const radial = i * Math.PI * 2 / finCount;
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.5, 12), streamMaterial);
  stream.position.set(Math.cos(radial) * .76, 1.36, Math.sin(radial) * .76);
  object.add(stream);
}

// Tiny aerodynamic light units move across the fins like wind; the larger laser streams stay stationary.
const lightFlow = new THREE.Group();
object.add(lightFlow);
// Visible continuous ribbons make the matter-like flow readable over the fins.
// Every ribbon is parallel to the shaft, one ribbon per fin.
const streamRibbonMaterial = new THREE.LineBasicMaterial({ color: 0x67efff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
for (let i = 0; i < finCount; i++) {
  const radial = i * Math.PI * 2 / finCount;
  const x = Math.cos(radial) * .76;
  const z = Math.sin(radial) * .76;
  const ribbonPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, .58, z), new THREE.Vector3(x, 1.1, z),
    new THREE.Vector3(x, 1.65, z), new THREE.Vector3(x, 2.18, z),
  ]);
  lightFlow.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ribbonPath.getPoints(12)), streamRibbonMaterial));
}
// Hollow-core fiber is attached to both ends of every shaft-parallel stream.
const fiberJacketMaterial = new THREE.MeshBasicMaterial({ color: 0x8eefff, transparent: true, opacity: .38, wireframe: true, depthWrite: false });
const fiberCoreMaterial = new THREE.MeshBasicMaterial({ color: 0x61eaff, transparent: true, opacity: .7 });
function attachFiber(x, z, start, end) {
  const path = new THREE.LineCurve3(new THREE.Vector3(x, start, z), new THREE.Vector3(x, end, z));
  object.add(new THREE.Mesh(new THREE.TubeGeometry(path, 20, .055, 10, false), fiberJacketMaterial));
  object.add(new THREE.Mesh(new THREE.TubeGeometry(path, 20, .018, 8, false), fiberCoreMaterial));
}
for (let i = 0; i < finCount; i++) {
  const radial = i * Math.PI * 2 / finCount;
  const x = Math.cos(radial) * .76;
  const z = Math.sin(radial) * .76;
  attachFiber(x, z, .2, .58);
  attachFiber(x, z, 2.18, 2.58);
}
// Four additional hollow-core escape fibers provide occasional exits from the globe.
const globeCenterLocal = new THREE.Vector3(0, 1.36, 0);
const escapeTargets = [
  new THREE.Vector3(-1.18, 2.15, .2), new THREE.Vector3(1.18, 2.05, .2),
  new THREE.Vector3(-1.02, .55, .2), new THREE.Vector3(1.02, .62, .2),
];
const outputEndpoints = escapeTargets.map((target) => globeCenterLocal.clone().add(target.clone().sub(globeCenterLocal).normalize().multiplyScalar(2.1)));
for (const target of escapeTargets) {
  const path = new THREE.LineCurve3(globeCenterLocal, outputEndpoints[escapeTargets.indexOf(target)]);
  object.add(new THREE.Mesh(new THREE.TubeGeometry(path, 24, .045, 8, false), fiberJacketMaterial));
  object.add(new THREE.Mesh(new THREE.TubeGeometry(path, 24, .014, 6, false), fiberCoreMaterial));
}
const lightUnits = [];
const bounceUnits = [];
for (let i = 0; i < 24; i++) {
  const unit = new THREE.Mesh(new THREE.SphereGeometry(.012, 7, 7), new THREE.MeshBasicMaterial({ color: 0x8cf4ff, transparent: true, opacity: .9, depthTest: false }));
  unit.visible = false; object.add(unit);
  const stream = Math.floor(rand() * finCount);
  bounceUnits.push({ unit, stream, phase: rand(), travelTime: .65 + rand() * .5, age: 0, state: 'stream', origin: new THREE.Vector3(), velocity: new THREE.Vector3(), escape: true, target: outputEndpoints[Math.floor(rand() * outputEndpoints.length)].clone() });
}
for (let i = 0; i < 72; i++) {
  const unit = new THREE.Mesh(new THREE.SphereGeometry(.014, 6, 6), new THREE.MeshBasicMaterial({ color: 0x8cf4ff, transparent: true, opacity: .95, depthTest: false }));
  unit.visible = false;
  lightFlow.add(unit); lightUnits.push({ unit, phase: i / 72, stream: i % finCount });
}

// A hollow-core fiber follows the shaft axis, delivering parallel laser streams.
const fiberCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-.45, 2.75, .32),
  new THREE.Vector3(-.45, 2.25, .32),
  new THREE.Vector3(-.45, 1.75, .32),
  new THREE.Vector3(-.45, 1.05, .32),
]);
const fiber = new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 48, .07, 12, false), new THREE.MeshPhysicalMaterial({ color: 0x9cefff, transmission: .7, transparent: true, opacity: .42, roughness: .1 }));
object.add(fiber);
const fiberCore = new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 48, .025, 8, false), new THREE.MeshBasicMaterial({ color: 0x72efff, transparent: true, opacity: .7 }));
object.add(fiberCore);
// Replace the single prototype feed with the paired fiber attachments above.
fiber.visible = false;
fiberCore.visible = false;
const fiberUnits = [];
for (let i = 0; i < 30; i++) {
  const unit = new THREE.Mesh(new THREE.SphereGeometry(.008, 6, 6), new THREE.MeshBasicMaterial({ color: 0xc0faff }));
  unit.visible = false;
  object.add(unit); fiberUnits.push({ unit, phase: i / 30 });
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
// Mark each true globe penetration with a dark opening and a visible port collar.
const portRingMaterial = new THREE.MeshStandardMaterial({ color: 0x263b42, metalness: .8, roughness: .25 });
const portHoleMaterial = new THREE.MeshBasicMaterial({ color: 0x020608 });
for (const localTarget of escapeTargets) {
  const localDirection = localTarget.clone().sub(globeCenterLocal).normalize();
  const localPort = globeCenterLocal.clone().add(localDirection.clone().multiplyScalar(1.48));
  const worldPort = object.localToWorld(localPort.clone());
  const worldDirection = object.localToWorld(localPort.clone().add(localDirection)).sub(worldPort).normalize();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.11, .025, 10, 32), portRingMaterial);
  ring.position.copy(worldPort); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), worldDirection); scene.add(ring);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .025, 24), portHoleMaterial);
  hole.position.copy(worldPort).add(worldDirection.clone().multiplyScalar(.012));
  hole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), worldDirection); scene.add(hole);
}

const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.MeshStandardMaterial({ color: 0x081014, roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.12; scene.add(floor);

let moving = false;
let locked = true;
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
let dissipation = 3;
let bounceInterval = 1;
const spinSlider = document.querySelector('#spin-speed');
const spinValue = document.querySelector('#spin-speed-value');
spinSlider.addEventListener('input', () => {
  lightPower = Number(spinSlider.value);
  spinValue.textContent = `${lightPower}%`;
  moving = lightPower > 0;
  modeValue.textContent = moving ? 'MOVING' : 'STATIC';
});
const dissipationSlider = document.querySelector('#dissipation');
const dissipationValue = document.querySelector('#dissipation-value');
dissipationSlider.addEventListener('input', () => {
  dissipation = Number(dissipationSlider.value);
  dissipationValue.textContent = `${dissipation.toFixed(1)}s`;
});
const bounceSlider = document.querySelector('#bounce-interval');
const bounceValue = document.querySelector('#bounce-interval-value');
bounceSlider.addEventListener('input', () => {
  bounceInterval = Number(bounceSlider.value);
  bounceValue.textContent = `${bounceInterval.toFixed(1)}s`;
});
modeButton.addEventListener('click', () => {
  moving = !moving;
  modeValue.textContent = moving ? 'MOVING' : 'STATIC';
});
const lockButton = document.querySelector('#lock');
const lockValue = document.querySelector('#lock-value');
lockButton.addEventListener('click', () => {
  locked = !locked;
  lockValue.textContent = locked ? 'LOCKED' : 'UNLOCKED';
  if (!locked) {
    moving = true;
    modeValue.textContent = 'MOVING';
  }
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
  // Laser streams are always active, whether the disc is stopped or spinning.
  const laserTime = now / 1000;
  const streamTime = laserTime * (locked ? 1 : 4);
  const flowFactor = lightPower / 100;
  bounceUnits.forEach((particle, index) => {
    // The visual energy stream remains active even at zero torque; flow power only controls force.
    const visualFlow = Math.max(flowFactor, .35);
    particle.unit.visible = true;
    if (particle.state === 'stream') {
      particle.age += delta * (.45 + visualFlow * 1.8);
      const t = Math.min(particle.age / (bounceInterval * particle.travelTime), 1);
      const radial = particle.stream * Math.PI * 2 / finCount;
      const jitterX = Math.sin(laserTime * 17 + index * 1.7) * .006;
      const jitterZ = Math.cos(laserTime * 13 + index * 2.1) * .006;
      particle.unit.position.set(Math.cos(radial) * .76 + jitterX, 2.18 - t * .82, Math.sin(radial) * .76 + jitterZ);
      if (t >= 1) {
        particle.state = 'bounce'; particle.age = 0;
        particle.origin.copy(particle.unit.position);
        const radial = particle.stream * Math.PI * 2 / finCount;
        const deflection = radial + (rand() - .5) * 1.1;
        const speed = .32 + rand() * .5;
        particle.travelTime = .65 + rand() * .5;
        // Randomized tangential deflection makes each fin impact distinct.
        particle.velocity.set(
          Math.cos(deflection) * speed,
          .18 + rand() * .4,
          Math.sin(deflection) * speed,
        );
      }
    } else {
      particle.age += delta;
      if (particle.age >= dissipation) {
        particle.state = 'stream'; particle.age = 0; particle.unit.visible = true;
      } else if (particle.escape && particle.age > bounceInterval * .45) {
        const escapeStart = bounceInterval * .45;
        const t = Math.min((particle.age - escapeStart) / Math.max(dissipation - escapeStart, .1), 1);
        // Once released, the unit is constrained to the exact center-to-port fiber path.
        particle.unit.position.copy(globeCenterLocal).lerp(particle.target, t);
        particle.unit.position.x += Math.sin(laserTime * 19 + index) * .006;
        particle.unit.position.z += Math.cos(laserTime * 15 + index * 1.4) * .006;
        if (t >= 1) { particle.state = 'stream'; particle.age = 0; }
      } else {
        const t = particle.age;
        particle.unit.position.set(
          particle.origin.x + particle.velocity.x * t + Math.sin(laserTime * 23 + index) * .01,
          particle.origin.y + particle.velocity.y * t - .045 * t * t + Math.cos(laserTime * 18 + index) * .008,
          particle.origin.z + particle.velocity.z * t + Math.sin(laserTime * 20 + index * 1.3) * .01,
        );
      }
    }
  });
  fiberUnits.forEach(({ unit, phase }) => {
    const t = (streamTime * (.22 + lightPower / 500) + phase) % 1;
    unit.position.copy(fiberCurve.getPoint(t));
  });
  lightUnits.forEach(({ unit, phase, stream }) => {
    // Units travel one-way along the shaft, over each corresponding fin.
    const t = (streamTime * (.2 + lightPower / 420) + phase) % 1;
    const radial = stream * Math.PI * 2 / finCount;
    unit.position.set(Math.cos(radial) * .76 + Math.sin(laserTime * 16 + phase * 10) * .006, 2.18 - t * 1.6 + Math.cos(laserTime * 14 + phase * 8) * .006, Math.sin(radial) * .76 + Math.sin(laserTime * 12 + phase * 9) * .006);
  });
  if (!locked && moving && lightPower > 0) {
    // Unlocking removes the safety lock: energy adds continuing torque.
    // The cap keeps the browser visualization numerically stable.
    discAngularVelocity = Math.min(30, discAngularVelocity + delta * (lightPower / 100) * 4);
  } else {
    discAngularVelocity = Math.max(0, discAngularVelocity - delta * 1.8);
  }
  disc.rotation.y += discAngularVelocity * delta;
  controls.update();
  renderer.render(scene, camera);
}
animate(previous);
