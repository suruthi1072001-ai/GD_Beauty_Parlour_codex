
import * as THREE from "three";

import { OrbitControls } from
  "three/addons/controls/OrbitControls.js";

import { GLTFLoader } from
  "three/addons/loaders/GLTFLoader.js";

const container = document.getElementById("car3d-container");
const loadingMessage = document.getElementById("loading-message");

if (!container) {
  throw new Error("3D viewer container not found.");
}

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color("#17130c");

// Camera
const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);

camera.position.set(5, 3, 7);

// Renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(5, 8, 6);
mainLight.castShadow = true;
scene.add(mainLight);

const goldLight = new THREE.PointLight(0xd4af37, 30, 20);
goldLight.position.set(-4, 2, 3);
scene.add(goldLight);

const backLight = new THREE.PointLight(0xffffff, 20, 20);
backLight.position.set(2, 3, -5);
scene.add(backLight);

// Ground
const groundGeometry = new THREE.CircleGeometry(5, 64);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x242019,
  metalness: 0.65,
  roughness: 0.35
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.03;
ground.receiveShadow = true;
scene.add(ground);

// 3D Controls
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.06;

controls.enableRotate = true;
controls.enableZoom = true;
controls.enablePan = false;

// No automatic rotation
controls.autoRotate = false;

// Rotation limits
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = Math.PI / 2;

// Zoom limits
controls.minDistance = 3;
controls.maxDistance = 13;

let carModel = null;
let initialCameraPosition = new THREE.Vector3(5, 3, 7);

// Load 3D Car Model
const loader = new GLTFLoader();

loader.load(
  "models/car.glb",

  function (gltf) {
    carModel = gltf.scene;

    // Enable shadows
    carModel.traverse(function (object) {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    // Find model dimensions
    const box = new THREE.Box3().setFromObject(carModel);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Center model
    carModel.position.sub(center);

    // Scale model to fit viewer
    const maxDimension = Math.max(size.x, size.y, size.z);

    if (maxDimension > 0) {
      const scale = 4 / maxDimension;
      carModel.scale.setScalar(scale);
    }

    // Position car on ground
    const adjustedBox = new THREE.Box3().setFromObject(carModel);
    carModel.position.y -= adjustedBox.min.y;

    scene.add(carModel);

    // Set camera target
    controls.target.set(0, 0.8, 0);
    controls.update();

    if (loadingMessage) {
      loadingMessage.style.display = "none";
    }
  },

  function (progress) {
    if (progress.total > 0 && loadingMessage) {
      const percent = Math.round(
        (progress.loaded / progress.total) * 100
      );

      loadingMessage.textContent = `Loading 3D Car... ${percent}%`;
    }
  },

  function (error) {
    console.error("3D model loading failed:", error);

    if (loadingMessage) {
      loadingMessage.textContent =
        "Unable to load car.glb. Please check the model file path.";
    }
  }
);

// Zoom In
document.getElementById("zoomIn").addEventListener("click", () => {
  camera.position.multiplyScalar(0.85);
  controls.update();
});

// Zoom Out
document.getElementById("zoomOut").addEventListener("click", () => {
  camera.position.multiplyScalar(1.15);
  controls.update();
});

// Reset View
document.getElementById("resetView").addEventListener("click", () => {
  camera.position.copy(initialCameraPosition);
  controls.target.set(0, 0.8, 0);
  controls.update();
});

// Responsive resize
window.addEventListener("resize", () => {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

// Animation
function animate() {
  requestAnimationFrame(animate);

  // No automatic car rotation.
  // User controls the view by dragging.

  controls.update();
  renderer.render(scene, camera);
}

animate();
