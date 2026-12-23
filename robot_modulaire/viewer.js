import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#viewer');
const shell = document.querySelector('#viewer-shell');
const hint = document.querySelector('.viewer-hint');
const HINT = matchMedia('(pointer: coarse)').matches ? 'Glisser pour tourner · Pincer pour zoomer' : 'Glisser pour tourner · Cliquer puis molette pour zoomer';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#353535');
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 5000);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
} catch (error) {
  hint.textContent = 'La 3D n’est pas disponible sur ce navigateur.';
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
host.prepend(renderer.domElement);
// The wheel scrolls the page until the viewer has been clicked.
let wheelZoom = false;
renderer.domElement.addEventListener('wheel', event => { if (!wheelZoom) event.stopImmediatePropagation(); }, { capture: true });
renderer.domElement.addEventListener('pointerdown', () => { wheelZoom = true; });
host.addEventListener('pointerleave', () => { wheelZoom = false; });
const controls = new OrbitControls(camera, renderer.domElement);
renderer.domElement.style.touchAction = 'pan-y';
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 150;
controls.maxDistance = 900;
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
const modelSize = new THREE.Vector3(190, 190, 190);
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
    // The T rails are seen end-on from +Z.
    front: [0, 0, 1], right: [1, 0, 0]
  }
};

function resize() {
  const width = host.clientWidth, height = host.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();

function showView(view) {
  currentView = view;
  const d = data[current];
  const front = new THREE.Vector3(...d.front), right = new THREE.Vector3(...d.right);
  const up = new THREE.Vector3(0, 1, 0);
  const extent = axis => Math.abs(axis.dot(modelSize)) / 2;
  const [direction, across, vertical] = view === 'top' ? [up, right, front] : view === 'right' ? [right, front, up] : [front, right, up];
  const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = extent(direction) + 1.35 * Math.max(extent(vertical), extent(across) / camera.aspect) / slope;
  // Flush leftover drag inertia before moving the camera.
  controls.enableDamping = false;
  controls.update();
  controls.enableDamping = true;
  camera.position.copy(direction).multiplyScalar(distance);
  // Orbit controls need a slight offset from the vertical axis.
  if (view === 'top') camera.position.addScaledVector(front, 0.01);
  controls.target.set(0, 0, 0);
  controls.update();
  document.querySelector('.viewer-label').textContent = `${d.title.toUpperCase()} · VUE ${view === 'top' ? 'DE DESSUS' : view === 'right' ? 'DE DROITE' : 'DE FACE'}`;
  document.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.view === view));
  });
}

// Once the piece is turned by hand, no preset view is active any more.
let dragStart = null;
controls.addEventListener('start', () => { dragStart = [controls.getAzimuthalAngle(), controls.getPolarAngle()]; });
controls.addEventListener('end', () => { dragStart = null; });
controls.addEventListener('change', () => {
  if (!dragStart || !currentView) return;
  const moved = Math.abs(controls.getAzimuthalAngle() - dragStart[0]) + Math.abs(controls.getPolarAngle() - dragStart[1]);
  if (moved < 0.02) return;
  currentView = null;
  document.querySelector('.viewer-label').textContent = `${data[current].title.toUpperCase()} · VUE LIBRE`;
  document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', 'false'));
});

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
  const requested = current;
  clearModel();
  hint.textContent = 'Chargement du modèle 3D…';
  new OBJLoader().load(d.obj, object => {
    if (requested !== current) return;
    object.traverse(item => {
      if (item.isMesh) item.material = new THREE.MeshStandardMaterial({ color: 0xbdbdbd, metalness: 0.12, roughness: 0.68, side: THREE.DoubleSide });
    });
    // The OBJ files use Z as the vertical axis.
    object.rotation.x = -Math.PI / 2;
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const scale = 190 / Math.max(size.x, size.y, size.z);
    object.scale.setScalar(scale);
    object.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-scale));
    modelSize.copy(size).multiplyScalar(scale);
    grid.position.y = -modelSize.y / 2 - 3;
    group.add(object);
    showView('face');
    hint.textContent = HINT;
  }, undefined, () => {
    if (requested === current) hint.textContent = 'Le modèle 3D ne peut pas être chargé.';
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
const fullscreenButton = document.querySelector('#fullscreen');
fullscreenButton.hidden = !document.fullscreenEnabled;
fullscreenButton.addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else shell.requestFullscreen().catch(() => {});
});
document.addEventListener('fullscreenchange', () => {
  fullscreenButton.textContent = document.fullscreenElement ? 'Quitter' : 'Plein écran';
  requestAnimationFrame(() => { resize(); if (currentView) showView(currentView); });
});
function frame(time) {
  controls.update();
  group.position.y = reducedMotion.matches ? 0 : Math.sin(time * 0.00055) * 1.2;
  renderer.render(scene, camera);
}
loadModel();
// Render only while the viewer is on screen.
new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? frame : null)).observe(host);
