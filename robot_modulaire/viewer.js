import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#viewer');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#353535');
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 5000);
const idleClock = new THREE.Clock();
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.prepend(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2));
for (const [position, intensity] of [[[250, 300, 250], 2.3], [[-250, 160, -180], 1.3]]) {
  const light = new THREE.DirectionalLight(0xffffff, intensity);
  light.position.set(...position);
  scene.add(light);
}
const grid = new THREE.GridHelper(500, 25, 0x444444, 0x252525);
grid.position.y = -80;
scene.add(grid);
const group = new THREE.Group();
scene.add(group);
let current = 'module-principal';
let currentView = 'face';
const data = {
  'module-principal': {
    obj: 'assets/modeles/module-principal.obj', mtl: 'assets/modeles/module-principal.mtl',
    title: 'Le module principal', kind: 'LE CORPS DU ROBOT',
    description: 'C’est la base du robot. Elle est conçue pour accueillir les cartes, les capteurs, la caméra et l’écran.',
    facts: ['Point de départ du projet', 'Prévu pour recevoir des pièces amovibles'],
    // The screen sits on the +X side of this model.
    front: [1, 0, 0], right: [0, 0, 1]
  },
  'module-general': {
    obj: 'assets/modeles/module-general.obj', mtl: 'assets/modeles/module-general.mtl',
    title: 'La pièce de liaison', kind: 'UNE PIÈCE QUI S’ATTACHE AU CORPS',
    description: 'Cette pièce se glisse dans les rails du module principal et sert de lien avec une autre configuration.',
    facts: ['Une première façon de relier deux pièces', 'L’ajustement doit encore être vérifié par impression'],
    // The T rails are visible from the +Z end of the connector.
    front: [0, 0, 1], right: [1, 0, 0]
  }
};

function resize() {
  const width = host.clientWidth, height = host.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();

function showView(view) {
  currentView = view;
  const d = data[current];
  const distance = 320;
  let direction;
  if (view === 'top') {
    direction = new THREE.Vector3(0, 1, 0);
    camera.up.set(...d.front);
  } else if (view === 'right') {
    direction = new THREE.Vector3(...d.right);
    camera.up.set(0, 1, 0);
  } else {
    direction = new THREE.Vector3(...d.front);
    camera.up.set(0, 1, 0);
  }
  camera.position.copy(direction.multiplyScalar(distance));
  controls.target.set(0, 0, 0);
  controls.update();
  document.querySelector('.viewer-label').textContent = `${d.title.toUpperCase()} · VUE ${view === 'top' ? 'DE DESSUS' : view === 'right' ? 'DE DROITE' : 'DE FACE'}`;
  document.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.view === view));
  });
}

function clearModel() {
  for (const object of [...group.children]) {
    group.remove(object);
    object.traverse(item => {
      item.geometry?.dispose();
      if (item.material) for (const material of (Array.isArray(item.material) ? item.material : [item.material])) material.dispose();
    });
  }
}
function loadModel() {
  const d = data[current];
  clearModel();
  new OBJLoader().load(d.obj, object => {
    object.traverse(item => {
      if (item.isMesh) item.material = new THREE.MeshStandardMaterial({ color: 0xbdbdbd, metalness: 0.12, roughness: 0.68, side: THREE.DoubleSide });
    });
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    object.position.sub(box.getCenter(new THREE.Vector3()));
    object.scale.setScalar(190 / Math.max(size.x, size.y, size.z));
    group.add(object);
    showView('face');
    document.querySelector('.viewer-hint').textContent = 'Glisser pour tourner · Molette ou pincement pour zoomer';
  }, undefined, () => {
    document.querySelector('.viewer-hint').textContent = 'Le modèle 3D ne peut pas être chargé.';
  });
  document.querySelector('#model-title').textContent = d.title;
  document.querySelector('.viewer-label').textContent = `${d.title.toUpperCase()} · VUE DE FACE`;
  document.querySelector('#model-kind').textContent = d.kind;
  document.querySelector('#model-description').textContent = d.description;
  document.querySelector('#model-facts').innerHTML = d.facts.map(item => `<li>${item}</li>`).join('');
  document.querySelector('#obj-download').href = d.obj;
  document.querySelector('#obj-download').download = d.obj.split('/').pop();
  document.querySelector('#mtl-download').href = d.mtl;
  document.querySelector('#mtl-download').download = d.mtl.split('/').pop();
  document.querySelector('#mtl-download').hidden = false;
  document.querySelectorAll('[data-model]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.model === current)));
}
document.querySelectorAll('[data-model]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.model !== current) { current = button.dataset.model; loadModel(); }
}));
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
document.querySelector('#fullscreen').addEventListener('click', () => host.requestFullscreen?.());
function frame() { requestAnimationFrame(frame); controls.update(); group.position.y = Math.sin(idleClock.elapsedTime * 0.55) * 1.2; renderer.render(scene, camera); }
loadModel();
frame();
