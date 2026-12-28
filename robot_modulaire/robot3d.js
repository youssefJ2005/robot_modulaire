// Le robot en 3D sur l'accueil : assemblé à la place de la photo, il tourne et suit le pointeur.
// En descendant, il se sépare en pièces et chaque bloc .piece-band montre une pièce en gros plan.
// Pièces : assets/modeles (corps et liaison en OBJ, caméra en 3MF), en millimètres.
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { ThreeMFLoader } from 'three/addons/loaders/3MFLoader.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = 'assets/modeles/';
const CAM = new THREE.Vector3(-40, 160, 0); // pied de la caméra sur le dessus du corps

// État de chaque étape : écartement, opacité des pièces, point visé et taille à faire tenir dans la scène.
const STATES = {
  assemble: { lift: 0, gap: 0, liaison: [0, 50, -260], op: { corps: 1, camera: 1, liaison: 0 }, focus: [0, 100, 0], size: 300, show: 1 },
  corps: { lift: 70, gap: 16, liaison: [0, 50, -190], op: { corps: 1, camera: .35, liaison: .35 }, focus: [0, 80, 0], size: 300, show: 1 },
  liaison: { lift: 90, gap: 24, liaison: [0, 50, -190], op: { corps: 0, camera: 0, liaison: 1 }, focus: [0, 50, -190], size: 120, show: 1 },
  camera: { lift: 60, gap: 34, liaison: [0, 50, -190], op: { corps: .07, camera: 1, liaison: 0 }, focus: [-40, 290, 0], size: 210, show: 1 },
};

function material(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: .72, metalness: .05, flatShading: true, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
}
// Contour sombre façon logiciel de CAO, sur les arêtes vives.
function outline(mesh) {
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), new THREE.LineBasicMaterial({ color: 0x2a2621, transparent: true, opacity: .55 }));
  mesh.add(lines);
  return lines;
}
// Met une pièce debout (axe y vers le haut), la pose sur son pied ou la centre, et lui donne sa couleur.
function prepare(object, { zUp, color, anchor = 'bottom', offset }) {
  const pivot = new THREE.Group(), inner = new THREE.Group();
  inner.add(object);
  if (zUp) inner.rotation.x = -Math.PI / 2;
  pivot.add(inner);
  const box = new THREE.Box3().setFromObject(pivot), c = box.getCenter(new THREE.Vector3());
  const shift = offset || new THREE.Vector3(-c.x, anchor === 'bottom' ? -box.min.y : -c.y, -c.z);
  inner.position.copy(shift);
  const mat = material(color), lineMats = [];
  object.traverse(item => {
    if (!item.isMesh) return;
    item.geometry.computeVertexNormals();
    item.material = mat;
    lineMats.push(outline(item).material);
  });
  pivot.userData = { mats: [mat, ...lineMats], base: lineMats.map(m => m.opacity), shift };
  return pivot;
}
function setOpacity(piece, op) {
  piece.visible = op > .01;
  const [mat, ...lines] = piece.userData.mats;
  mat.opacity = op;
  lines.forEach((m, i) => { m.opacity = piece.userData.base[i] * op; });
}

async function start() {
  const hero = document.querySelector('.hero-photo');
  const bands = [...document.querySelectorAll('.piece-band')];
  if (!hero || !bands.length) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'robot3d';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return; // pas de WebGL : la photo et le texte restent
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const obj = new OBJLoader(), mf = new ThreeMFLoader();
  const [corpsObj, liaisonObj, supportObj, fourcheObj, berceauObj, palonnierObj] = await Promise.all([
    obj.loadAsync(M + 'module-principal.obj'), obj.loadAsync(M + 'module-general.obj'),
    mf.loadAsync(M + 'support-arbre-camera-corrige.3mf'), mf.loadAsync(M + 'fourche-camera.3mf'),
    mf.loadAsync(M + 'berceau-camera-corrige.3mf'), mf.loadAsync(M + 'palonnier-camera-corrige.3mf'),
  ]);
  const corps = prepare(corpsObj, { zUp: true, color: 0xcbb994 });
  const liaison = prepare(liaisonObj, { zUp: true, color: 0xcbb994, anchor: 'center' });
  const support = prepare(supportObj, { zUp: true, color: 0xa39d93 });
  const fourche = prepare(fourcheObj, { color: 0xd4913a });
  const berceau = prepare(berceauObj, { color: 0xb4553f, anchor: 'center' });
  // Le palonnier est dessiné dans le même repère que le berceau : même décalage, pour qu'il reste à sa place.
  const palonnier = prepare(palonnierObj, { color: 0x8f8a82, offset: berceau.userData.shift });

  const root = new THREE.Group(), camera3d = new THREE.Group();
  camera3d.position.copy(CAM);
  camera3d.rotation.y = Math.PI / 2; // l'objectif regarde le côté de l'écran (+X)
  camera3d.add(support, fourche, berceau, palonnier);
  root.add(corps, liaison, camera3d);
  const cameraParts = [support, fourche, palonnier, berceau]; // ordre de la liste du bloc caméra
  const scene = new THREE.Scene();
  scene.add(root);
  scene.add(new THREE.HemisphereLight(0xf6efe4, 0x3a352e, 2.1));
  for (const [p, i] of [[[4, 6, 5], 2.6], [[-5, 2, -3], 1.1]]) {
    const light = new THREE.DirectionalLight(0xfff4e2, i);
    light.position.set(...p);
    scene.add(light);
  }
  const DIST = 10, FOV = 30;
  const view = new THREE.PerspectiveCamera(FOV, 1, .1, 100);
  view.position.set(0, 0, DIST);
  const halfH = DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  // Repères numérotés de la caméra (même ordre que la liste du bloc caméra).
  const callouts = cameraParts.map((_, i) => {
    const el = document.createElement('span');
    el.className = 'callout';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<b>${i + 1}</b>`;
    document.body.append(el);
    return el;
  });

  // Étapes dans l'ordre de la page ; entre deux blocs, le robot s'efface derrière les sections de texte.
  const steps = [{ el: hero, state: STATES.assemble }];
  bands.forEach(band => {
    const rest = band.previousElementSibling;
    const state = STATES[band.dataset.piece];
    if (steps.length > 1 && rest) steps.push({ el: rest, state: { ...state, show: 0 } });
    steps.push({ el: band.querySelector('.piece-stage'), state });
  });
  const after = bands.at(-1).nextElementSibling;
  if (after) steps.push({ el: after, state: { ...STATES.assemble, show: 0 } });

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(innerWidth, innerHeight, false);
    view.aspect = innerWidth / innerHeight;
    view.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const pointer = new THREE.Vector2(), look = new THREE.Vector2();
  addEventListener('pointermove', e => pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)), { passive: true });
  document.documentElement.addEventListener('pointerleave', () => pointer.set(0, 0));

  const lerp = THREE.MathUtils.lerp, ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  function blend() {
    const c = innerHeight / 2;
    const ys = steps.map(s => { const r = s.el.getBoundingClientRect(); return { r, y: r.top + r.height / 2 }; });
    let i = 0;
    while (i < steps.length - 1 && ys[i + 1].y <= c) i++;
    const j = Math.min(i + 1, steps.length - 1);
    let t = j === i ? 0 : Math.min(Math.max((c - ys[i].y) / (ys[j].y - ys[i].y), 0), 1);
    t = reduce ? Math.round(t) : ease(t);
    const a = steps[i].state, b = steps[j].state, ra = ys[i].r, rb = ys[j].r;
    return {
      t, a, b,
      lift: lerp(a.lift, b.lift, t), gap: lerp(a.gap, b.gap, t), liaison: mix(a.liaison, b.liaison, t),
      op: Object.fromEntries(Object.keys(a.op).map(k => [k, lerp(a.op[k], b.op[k], t)])),
      focus: mix(a.focus, b.focus, t), size: lerp(a.size, b.size, t), show: lerp(a.show, b.show, t),
      stage: { x: lerp(ra.left + ra.width / 2, rb.left + rb.width / 2, t), y: lerp(ra.top + ra.height / 2, rb.top + rb.height / 2, t), s: lerp(Math.min(ra.width, ra.height), Math.min(rb.width, rb.height), t) },
      camWeight: (a === STATES.camera ? 1 - t : 0) + (b === STATES.camera ? t : 0),
    };
  }

  const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), focus = new THREE.Vector3(), box = new THREE.Box3();
  let previous = performance.now(), time = 0;
  function frame(now) {
    const dt = Math.min((now - previous) / 1000, .05);
    previous = now;
    if (!reduce) {
      time += dt;
      look.lerp(pointer, Math.min(dt * 2.5, 1));
    }
    const s = blend();
    canvas.style.opacity = (s.show ** 4).toFixed(3); // s'efface vite derrière les textes
    callouts.forEach(el => { el.style.opacity = (s.camWeight * s.show).toFixed(3); });
    if (s.show > .005) {
      // Écartement : la caméra monte, ses pièces s'espacent, le palonnier sort sur le côté.
      camera3d.position.set(CAM.x, CAM.y + s.lift, CAM.z);
      support.position.y = 0;
      fourche.position.set(0, 13 + s.gap, 0);
      berceau.position.set(0, 47 + s.gap * 2, 0);
      palonnier.position.set(s.gap * .9, 47 + s.gap * 2, 0);
      liaison.position.set(...s.liaison);
      setOpacity(corps, s.op.corps);
      setOpacity(liaison, s.op.liaison);
      cameraParts.forEach(p => setOpacity(p, s.op.camera));
      // Placement : le point visé tourne sur lui-même, au centre de la zone réservée dans la page.
      const unit = 2 * halfH / innerHeight;
      const scale = s.stage.s * unit * .82 / s.size;
      e.set(.38 - look.y * .25, (reduce ? .7 : time * .22) + look.x * .55, 0, 'XYZ');
      q.setFromEuler(e);
      root.quaternion.copy(q);
      root.scale.setScalar(scale);
      focus.set(...s.focus).multiplyScalar(scale).applyQuaternion(q);
      root.position.set((s.stage.x - innerWidth / 2) * unit, -(s.stage.y - innerHeight / 2) * unit, 0).sub(focus);
      renderer.render(scene, view);
      if (s.camWeight > .01) cameraParts.forEach((p, k) => {
        box.setFromObject(p).getCenter(v).project(view);
        callouts[k].style.transform = `translate(${(v.x + 1) / 2 * innerWidth + 18}px, ${(1 - v.y) / 2 * innerHeight - 11}px)`;
      });
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  document.body.prepend(canvas);
  document.documentElement.classList.add('robot3d-pret');
  requestAnimationFrame(now => { previous = now; frame(now); });
  if (reduce) {
    addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true });
    addEventListener('resize', () => requestAnimationFrame(frame));
  }
}

start().catch(error => {
  console.warn('Robot 3D indisponible :', error);
  document.documentElement.classList.remove('robot3d-pret');
  document.querySelectorAll('canvas.robot3d, .callout').forEach(el => el.remove());
});
