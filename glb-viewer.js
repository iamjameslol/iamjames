/* Transparent 3D viewer: rotates each GLB a full 360°, then moves to the next. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GLB_FILES = [
  '/glb/Meshy_AI_Man_Wearing_Glasses_Examining_Eyeglasses_20261231_texture.glb',
  '/glb/Meshy_AI_Doctor_Working_at_a_Desk_with_Laptop_20261231_texture.glb',
  '/glb/Meshy_AI_Guitarist_Illustration_on_a_Black_20261231_texture.glb'
];

const TURN_SECONDS = 12; // time for one full 360° turn

function createViewer(el) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.1, 5.6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.background = 'transparent';
  el.appendChild(renderer.domElement);

  const status = document.createElement('span');
  status.className = 'glb-status';
  status.textContent = 'Loading 3D…';
  el.appendChild(status);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1c2030, 2.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(3, 5, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x88aaff, 1.0);
  fill.position.set(-4, 1, -3);
  scene.add(fill);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const loader = new GLTFLoader();
  const cache = new Map();
  let currentIndex = -1;
  let currentObject = null;
  let turn = 0;
  let loaded = false;
  let visible = true;
  let size = 300;

  function loadModel(index) {
    if (!cache.has(index)) {
      cache.set(
        index,
        new Promise((resolve, reject) => {
          loader.load(
            encodeURI(GLB_FILES[index]),
            (gltf) => {
              const root = gltf.scene;
              const box = new THREE.Box3().setFromObject(root);
              const dims = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const maxDim = Math.max(dims.x, dims.y, dims.z) || 1;
              const scale = 2.9 / maxDim;
              root.position.sub(center);
              const holder = new THREE.Group();
              holder.add(root);
              holder.scale.setScalar(scale);
              resolve(holder);
            },
            undefined,
            reject
          );
        })
      );
    }
    return cache.get(index);
  }

  function showModel(index) {
    currentIndex = index;
    el.dataset.glbIndex = String(index + 1) + '/' + GLB_FILES.length;
    turn = 0;
    pivot.rotation.y = 0;
    loaded = false;
    status.textContent = 'Loading 3D…';
    status.classList.remove('is-hidden');
    loadModel(index)
      .then((holder) => {
        if (currentIndex !== index) return;
        if (currentObject) pivot.remove(currentObject);
        currentObject = holder;
        pivot.add(holder);
        loaded = true;
        status.classList.add('is-hidden');
        // Preload the next model in the background.
        const next = (index + 1) % GLB_FILES.length;
        if (!cache.has(next)) {
          try { loadModel(next); } catch (e) {}
        }
      })
      .catch((err) => {
        console.error('GLB load error:', err);
        if (currentIndex !== index) return;
        status.textContent = 'Model could not load';
        status.classList.remove('is-hidden');
        window.setTimeout(() => {
          if (currentIndex === index) showModel((index + 1) % GLB_FILES.length);
        }, 2500);
      });
  }

  function resize() {
    const rect = el.getBoundingClientRect();
    size = Math.max(1, Math.min(rect.width, rect.height || rect.width));
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(el);
  else window.addEventListener('resize', resize);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => { visible = entries[0].isIntersecting; },
      { threshold: 0.05 }
    ).observe(el);
  }

  let last = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.5);
    last = now;
    if (!visible) return;

    if (loaded) {
      const step = (Math.PI * 2 / TURN_SECONDS) * dt;
      turn += step;
      pivot.rotation.y += step;
      if (turn >= Math.PI * 2) {
        pivot.rotation.y = 0;
        showModel((currentIndex + 1) % GLB_FILES.length);
      }
    }
    renderer.render(scene, camera);
  }

  resize();
  showModel(0);
  requestAnimationFrame(tick);
}

document.querySelectorAll('[data-glb-viewer]').forEach(createViewer);
