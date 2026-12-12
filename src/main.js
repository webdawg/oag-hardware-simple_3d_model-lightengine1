import * as THREE from 'https://unpkg.com/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.165.0/examples/jsm/controls/OrbitControls.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(4.4, 3.2, 5.2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0.65, 0);
controls.minDistance = 3;
controls.maxDistance = 9;

scene.add(new THREE.HemisphereLight(0x9ddfff, 0x111519, 2.1));
const key = new THREE.DirectionalLight(0xe8f8ff, 3.2);
key.position.set(4, 7, 5); key.castShadow = true; scene.add(key);
const rim = new THREE.PointLight(0x28bfe6, 8, 8); rim.position.set(-3, 2, -2); scene.add(rim);

const hardware = new THREE.Group();
scene.add(hardware);
const shell = new THREE.MeshStandardMaterial({ color: 0x202b30, roughness: .58, metalness: .65 });
const edge = new THREE.MeshStandardMaterial({ color: 0x52656b, roughness: .36, metalness: .82 });
const black = new THREE.MeshStandardMaterial({ color: 0x080d0f, roughness: .32, metalness: .35 });
const cyan = new THREE.MeshStandardMaterial({ color: 0x5de1ff, emissive: 0x25b9e3, emissiveIntensity: 3.5, metalness: .2, roughness: .25 });
const amber = new THREE.MeshStandardMaterial({ color: 0xffb65b, emissive: 0xff6500, emissiveIntensity: 2.5 });

function box(size, material, position, bevel = 0) {
  const geometry = new THREE.BoxGeometry(...size);
  if (bevel) { /* Keep the concept model portable without a geometry dependency. */ }
  const mesh = new THREE.Mesh(geometry, material); mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true; hardware.add(mesh); return mesh;
}
box([2.8, 1.55, 2.15], shell, [0, .72, 0]);
box([2.94, .08, 2.25], edge, [0, 1.53, 0]);
box([2.94, .08, 2.25], edge, [0, -.08, 0]);
box([2.48, .06, 1.75], black, [0, 1.59, 0]);

// Top light engine: layered discs and a glowing lens.
const disc = new THREE.Mesh(new THREE.CylinderGeometry(.68, .68, .12, 48), edge); disc.rotation.x = Math.PI / 2; disc.position.set(0, 1.68, 0); hardware.add(disc);
const lens = new THREE.Mesh(new THREE.CylinderGeometry(.51, .51, .14, 48), cyan); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.76, 0); hardware.add(lens);
const halo = new THREE.PointLight(0x31d9ff, 5, 3); halo.position.set(0, 1.75, 0); hardware.add(halo);

// Front panel, status light, and I/O ports.
box([1.7, .72, .055], black, [0, .62, 1.105]);
const status = new THREE.Mesh(new THREE.SphereGeometry(.075, 20, 12), amber); status.position.set(.72, .83, 1.15); hardware.add(status);
for (let i = -1; i <= 1; i++) box([.28, .16, .08], edge, [i * .42, .58, 1.16]);
for (let i = -1; i <= 1; i++) box([.24, .14, .1], black, [i * .38, .22, 1.15]);
// Side ventilation slots.
for (let i = -2; i <= 2; i++) { box([.055, .1, 1.15], black, [-1.43, .48 + i * .18, 0]); box([.055, .1, 1.15], black, [1.43, .48 + i * .18, 0]); }

const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x070b0d, roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.14; floor.receiveShadow = true; scene.add(floor);

const intensity = document.querySelector('#intensity');
const value = document.querySelector('#intensity-value');
function setIntensity(raw) { const n = Number(raw); value.textContent = `${n}%`; halo.intensity = n / 15; rim.intensity = n / 16; cyan.emissiveIntensity = .5 + n / 22; }
intensity.addEventListener('input', e => setIntensity(e.target.value));
document.querySelector('#reset').addEventListener('click', () => { camera.position.set(4.4, 3.2, 5.2); controls.target.set(0, .65, 0); controls.update(); });

function resize() { const { width, height } = host.getBoundingClientRect(); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(host); resize();
function animate() { requestAnimationFrame(animate); hardware.rotation.y += .0015; controls.update(); renderer.render(scene, camera); }
animate();
