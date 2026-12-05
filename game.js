
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050817);
scene.fog = new THREE.Fog(0x050817, 25, 100);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 200
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0x789cff, 0x17102d, 2));

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(10, 20, 10);
light.castShadow = true;
scene.add(light);

const blueLight = new THREE.PointLight(0x008cff, 35, 40);
blueLight.position.set(0, 5, -10);
scene.add(blueLight);

// ARENA
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({
    color: 0x101a32,
    roughness: 0.7,
    metalness: 0.4
  })
);

floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// GRID
const grid = new THREE.GridHelper(100, 50, 0x008cff, 0x26375d);
grid.position.y = 0.03;
scene.add(grid);

// MECH
const mech = new THREE.Group();
scene.add(mech);

function part(w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.75,
      roughness: 0.3
    })
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mech.add(mesh);
  return mesh;
}

const body = part(1.3, 1.5, 0.8, 0x263e70, 0, 2.1, 0);
part(1.0, 0.65, 0.7, 0x345a91, 0, 3.2, 0);
part(0.65, 0.45, 0.55, 0x00c8ff, 0, 3.25, -0.3);

// ARMS
part(0.4, 1.3, 0.5, 0x263e70, -1, 2.1, 0);
part(0.4, 1.3, 0.5, 0x263e70, 1, 2.1, 0);

// LEGS
part(0.48, 1.2, 0.55, 0x344b78, -0.4, 0.7, 0);
part(0.48, 1.2, 0.55, 0x344b78, 0.4, 0.7, 0);

// CAMERA
camera.position.set(0, 5, 9);
camera.lookAt(0, 2, 0);

// CONTROLS
const keys = {};

window.addEventListener('keydown', e => {
  keys[e.code] = true;
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

let velocityY = 0;
let grounded = true;

function animate() {
  requestAnimationFrame(animate);

  const speed = keys.ShiftLeft ? 0.18 : 0.10;

  if (keys.KeyW) mech.position.z -= speed;
  if (keys.KeyS) mech.position.z += speed;
  if (keys.KeyA) mech.position.x -= speed;
  if (keys.KeyD) mech.position.x += speed;

  if (keys.Space && grounded) {
    velocityY = 0.25;
    grounded = false;
  }

  velocityY -= 0.012;
  mech.position.y += velocityY;

  if (mech.position.y < 0) {
    mech.position.y = 0;
    velocityY = 0;
    grounded = true;
  }

  mech.position.x = THREE.MathUtils.clamp(mech.position.x, -40, 40);
  mech.position.z = THREE.MathUtils.clamp(mech.position.z, -40, 40);

  camera.position.x += (mech.position.x - camera.position.x) * 0.06;
  camera.position.z += (mech.position.z + 9 - camera.position.z) * 0.06;
  camera.lookAt(mech.position.x, mech.position.y + 2, mech.position.z);

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

setTimeout(() => {
  document.getElementById('loading').style.opacity = '0';
  setTimeout(() => {
    document.getElementById('loading').style.display = 'none';
  }, 1000);
}, 1500);
