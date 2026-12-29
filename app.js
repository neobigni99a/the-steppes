import * as THREE from "three";

const world = document.querySelector("#world");
const motionButton = document.querySelector("#motionToggle");
const motionLabel = document.querySelector("#motionLabel");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let motionEnabled = !reducedMotion;
let scene, camera, renderer, terrain, stars, riderGroup, frameId;
let scrollProgress = 0;
let pointerX = 0;
let pointerY = 0;

function makeTerrain() {
  const geometry = new THREE.PlaneGeometry(90, 90, 150, 150);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const hills = Math.sin(x * .12) * .32 + Math.cos(y * .095) * .42 + Math.sin((x + y) * .055) * .5;
    const ridges = Math.sin(x * .31 + Math.cos(y * .13)) * .11;
    pos.setZ(i, hills + ridges);
  }
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ color: 0x77704e, roughness: 1, metalness: 0, flatShading: true });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, -2.6, -8);
  return mesh;
}
function makeRider() {
  const group = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x171d17, roughness: 1 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x4a3b2b, roughness: 1 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .82, 4, 8), dark);
  body.position.set(0, .35, 0); body.rotation.z = -.12; group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.23, 12, 10), dark);
  head.position.set(.03, 1.02, .02); group.add(head);
  const horseBody = new THREE.Mesh(new THREE.CapsuleGeometry(.42, 1.45, 5, 9), bronze);
  horseBody.rotation.z = Math.PI / 2; horseBody.position.set(0, -.12, .05); group.add(horseBody);
  const horseHead = new THREE.Mesh(new THREE.ConeGeometry(.22, .72, 7), bronze);
  horseHead.rotation.z = -Math.PI / 2.8; horseHead.position.set(.92, .08, .04); group.add(horseHead);
  for (const x of [-.48, .42]) for (const z of [-.13, .2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.055, .075, .78, 7), dark);
    leg.position.set(x, -.67, z); leg.rotation.z = x > 0 ? -.08 : .08; group.add(leg);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.08, .65, 6), dark);
  tail.position.set(-1.0, -.05, .03); tail.rotation.z = Math.PI / 2.5; group.add(tail);
  group.scale.setScalar(.78);
  group.position.set(1.9, -.1, -3.2);
  return group;
}
function initScene() {
  try {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x44483a, .018);
    camera = new THREE.PerspectiveCamera(42, world.clientWidth / world.clientHeight, .1, 150);
    camera.position.set(0, 3.2, 15);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(world.clientWidth, world.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    world.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xc9c5a5, 0x252c22, 2.1));
    const sun = new THREE.DirectionalLight(0xf1c994, 3.2);
    sun.position.set(-7, 9, 6); scene.add(sun);
    const horizonLight = new THREE.PointLight(0xd38f5b, 45, 38);
    horizonLight.position.set(5, 3, -15); scene.add(horizonLight);
    terrain = makeTerrain(); scene.add(terrain);
    const distant = new THREE.Mesh(new THREE.PlaneGeometry(100, 25), new THREE.MeshBasicMaterial({ color: 0x4e5140 }));
    distant.position.set(0, -1.1, -28); scene.add(distant);
    riderGroup = makeRider(); scene.add(riderGroup);
    const particleCount = 750;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - .5) * 70;
      particlePositions[i * 3 + 1] = Math.random() * 18 - 2;
      particlePositions[i * 3 + 2] = -Math.random() * 65;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    stars = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xe7d2a7, size: .035, transparent: true, opacity: .52 }));
    scene.add(stars);
    animate();
  } catch (error) {
    world.classList.add("scene-fallback");
    console.warn("3D scene unavailable; using CSS landscape fallback.", error);
  }
}
function animate() {
  frameId = requestAnimationFrame(animate);
  const t = performance.now() * .0001;
  if (motionEnabled) {
    camera.position.x += ((pointerX * .9) - camera.position.x) * .018;
    camera.position.y += ((3.2 - pointerY * .35 + scrollProgress * 1.4) - camera.position.y) * .012;
    camera.position.z += ((15 - scrollProgress * 3.2) - camera.position.z) * .012;
    camera.lookAt(0, -.8 - scrollProgress * .8, -8);
    terrain.position.x = Math.sin(t * 3) * .12;
    riderGroup.position.x = 1.9 + Math.sin(t * 2.2) * .13;
    riderGroup.rotation.z = Math.sin(t * 3) * .018;
    stars.rotation.y = t * .08;
  }
  renderer.render(scene, camera);
}
function resize() {
  if (!renderer || !camera) return;
  camera.aspect = world.clientWidth / world.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(world.clientWidth, world.clientHeight);
}
if ("IntersectionObserver" in window) {
  const heroObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
    else if (entry.isIntersecting && renderer && !frameId) animate();
  });
  heroObserver.observe(document.querySelector(".hero"));
}
initScene();
window.addEventListener("resize", resize, { passive: true });
window.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / window.innerWidth - .5) * 2;
  pointerY = (event.clientY / window.innerHeight - .5) * 2;
}, { passive: true });
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
}, { passive: true });

motionButton.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  document.body.classList.toggle("motion-paused", !motionEnabled);
  motionButton.setAttribute("aria-pressed", String(!motionEnabled));
  motionLabel.textContent = motionEnabled ? "MOTION ON" : "MOTION OFF";
  if (motionEnabled && renderer && !frameId) animate();
});
const points = [...document.querySelectorAll(".time-point")];
const sections = ["top", "chapter-2", "chapter-3", "chapter-4", "chapter-5"];
points.forEach((point) => point.addEventListener("click", () => {
  points.forEach((p) => p.classList.remove("active"));
  point.classList.add("active");
  document.getElementById(point.dataset.target)?.scrollIntoView({ behavior: motionEnabled ? "smooth" : "auto" });
}));
const chapterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id || "top";
    const index = sections.indexOf(id);
    if (index >= 0) {
      points.forEach((p, i) => p.classList.toggle("active", i === index));
    }
  });
}, { threshold: .42 });
sections.forEach((id) => { const el = document.getElementById(id); if (el) chapterObserver.observe(el); });
