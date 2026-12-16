// AURON install guide: a small 3D viewer for the sample files in resources/.
// Loaded only when someone clicks "Preview in 3D", so the page itself stays light.
// Uses the same three.js loaders (GLTF, OBJ, FBX) that AURON's 3D Studio uses.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

const OBJ_MATERIAL = () => new THREE.MeshStandardMaterial({ color: 0xd9f6fa, roughness: 0.45, metalness: 0.15 });

export function loadModel(url, format) {
  const loader = format === "fbx" ? new FBXLoader() : format === "obj" ? new OBJLoader() : new GLTFLoader();
  return loader.loadAsync(url).then(res => {
    const obj = res.scene || res;
    // OBJ files carry no materials (AURON's Studio shows them plain too), so give them a neutral one.
    if (format === "obj") obj.traverse(o => { if (o.isMesh) o.material = OBJ_MATERIAL(); });
    let triangles = 0;
    obj.traverse(o => {
      if (!o.isMesh) return;
      const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    });
    return { obj, triangles: Math.round(triangles) };
  });
}

// A renderer with soft studio light, a floor shadow and the model framed in view.
export function makeStage(canvas, { transparent = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent, preserveDrawingBuffer: transparent });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -2; sun.shadow.camera.right = sun.shadow.camera.top = 2;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const glow = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.47, 96), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.35 }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.002; scene.add(glow);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
  const holder = new THREE.Group(); scene.add(holder);

  function show(obj) {
    holder.clear();
    // Same normalising as AURON's Studio: longest side 2 units, centred, standing on the floor.
    const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
    const k = 2 / Math.max(size.x, size.y, size.z), c = box.getCenter(new THREE.Vector3());
    obj.scale.multiplyScalar(k);
    obj.position.set(obj.position.x * k - c.x * k, obj.position.y * k - box.min.y * k, obj.position.z * k - c.z * k);
    obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    holder.add(obj);
    const h = size.y * k;
    camera.position.set(2.6, Math.max(1.4, h * 0.9 + 0.6), 3.4);
    camera.lookAt(0, h / 2, 0);
    return new THREE.Vector3(0, h / 2, 0);
  }
  function resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  return { renderer, scene, camera, show, resize, render: () => renderer.render(scene, camera) };
}

// Modal viewer opened from a resource card.
let modal, stage, controls, raf, onClose;
function buildModal() {
  modal = document.createElement("div");
  modal.className = "viewer"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
  modal.innerHTML =
    '<div class="viewer-box glass">' +
      '<div class="viewer-head"><div><p class="viewer-kicker"></p><h3 class="viewer-title"></h3></div>' +
      '<button type="button" class="viewer-close" aria-label="Close preview"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
      '<div class="viewer-stage"><canvas></canvas><p class="viewer-status">Loading…</p></div>' +
      '<div class="viewer-foot"><span class="viewer-hint">Drag to turn · scroll or pinch to zoom</span>' +
      '<a class="btn primary viewer-dl" download>Download</a></div>' +
    '</div>';
  document.body.appendChild(modal);
  stage = makeStage(modal.querySelector("canvas"));
  controls = new OrbitControls(stage.camera, stage.renderer.domElement);
  controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 1.4;
  controls.addEventListener("start", () => { controls.autoRotate = false; });
  modal.querySelector(".viewer-close").addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
}
function onKey(e) { if (e.key === "Escape") close(); }
function fit() {
  const el = modal.querySelector(".viewer-stage");
  stage.resize(el.clientWidth, el.clientHeight);
}
function loop() { controls.update(); stage.render(); raf = requestAnimationFrame(loop); }
export function close() {
  if (!modal || modal.hidden) return;
  modal.hidden = true; cancelAnimationFrame(raf);
  document.removeEventListener("keydown", onKey); removeEventListener("resize", fit);
  document.documentElement.classList.remove("viewer-open");
  if (onClose) { const cb = onClose; onClose = null; cb(); }
}
export function open({ url, format, name, meta, onClose: done }) {
  if (!modal) buildModal();
  onClose = done || null;
  modal.hidden = false;
  document.documentElement.classList.add("viewer-open");
  modal.querySelector(".viewer-title").textContent = name;
  modal.querySelector(".viewer-kicker").textContent = meta || format.toUpperCase();
  const dl = modal.querySelector(".viewer-dl"); dl.href = url; dl.textContent = "Download " + url.split("/").pop();
  const status = modal.querySelector(".viewer-status"); status.textContent = "Loading…"; status.hidden = false;
  document.addEventListener("keydown", onKey); addEventListener("resize", fit);
  fit(); cancelAnimationFrame(raf); loop();
  modal.querySelector(".viewer-close").focus();
  const want = url;
  loadModel(url, format).then(({ obj, triangles }) => {
    if (dl.getAttribute("href") !== want) return;          // another model was opened meanwhile
    controls.target.copy(stage.show(obj)); controls.autoRotate = true; controls.update();
    status.hidden = true;
    modal.querySelector(".viewer-kicker").textContent = (meta || format.toUpperCase()) + " · " + triangles.toLocaleString() + " triangles";
  }).catch(err => { status.textContent = "Couldn't open this file: " + (err && err.message || err); });
}
