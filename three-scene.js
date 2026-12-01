import * as THREE from "./vendor/three.module.js";

const canvas = document.getElementById("systemsCanvas");
const sceneElement = document.querySelector(".network-scene");
const controls = Array.from(document.querySelectorAll(".network-control"));

if (canvas && sceneElement && controls.length) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const network = new THREE.Group();
  scene.add(network);

  const nodePositions = [
    [-2.45, 0.55, -0.2], [-1.35, 1.15, 0.45], [-0.45, 0.22, -0.35],
    [0.55, 1.2, 0.25], [1.75, 0.65, -0.4], [2.35, -0.3, 0.2],
    [1.2, -1.05, 0.35], [-0.15, -0.9, -0.25], [-1.45, -1.0, 0.3],
    [-2.35, -0.35, -0.4], [0.15, 0.15, 0.7]
  ];
  const edgePairs = [
    [0, 1], [0, 2], [0, 9], [1, 2], [1, 3], [2, 3], [2, 7], [2, 10],
    [3, 4], [3, 10], [4, 5], [4, 6], [4, 10], [5, 6], [6, 7], [6, 8],
    [7, 8], [7, 10], [8, 9], [9, 10]
  ];
  const nodes = [];
  const dotGeometry = new THREE.SphereGeometry(0.075, 18, 18);
  const coreGeometry = new THREE.IcosahedronGeometry(0.28, 2);
  const nodeGroups = {
    odoo: [0, 1, 2, 3, 10],
    integrations: [3, 4, 5, 10],
    data: [0, 1, 7, 8, 9],
    growth: [4, 5, 6, 7]
  };
  const normalColor = new THREE.Color("#9b8afb");
  const activeColor = new THREE.Color("#d7d1ff");

  nodePositions.forEach((position, index) => {
    const isCore = index === 10;
    const material = new THREE.MeshStandardMaterial({
      color: isCore ? activeColor : normalColor,
      emissive: normalColor,
      emissiveIntensity: isCore ? 0.5 : 0.22,
      metalness: 0.28,
      roughness: 0.32,
      transparent: true,
      opacity: isCore ? 0.95 : 0.74
    });
    const mesh = new THREE.Mesh(isCore ? coreGeometry : dotGeometry, material);
    mesh.position.set(...position);
    mesh.userData.basePosition = new THREE.Vector3(...position);
    mesh.userData.isCore = isCore;
    network.add(mesh);
    nodes.push(mesh);
  });

  const edgePositions = [];
  edgePairs.forEach(([from, to]) => {
    const start = nodePositions[from];
    const end = nodePositions[to];
    edgePositions.push(...start, ...end);
  });
  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x9b8afb,
    transparent: true,
    opacity: 0.28
  });
  const lineMesh = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  network.add(lineMesh);

  scene.add(new THREE.AmbientLight(0xcac2ff, 1.1));
  const keyLight = new THREE.PointLight(0x9b8afb, 34, 13);
  keyLight.position.set(0.4, 1.1, 3.4);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0xffffff, 12, 10);
  fillLight.position.set(-3, -2, 2);
  scene.add(fillLight);

  let activeKey = "odoo";
  const updateSelection = (key) => {
    if (!nodeGroups[key]) return;
    activeKey = key;

    const selected = new Set(nodeGroups[key]);
    nodes.forEach((node, index) => {
      const isSelected = selected.has(index);
      const isCore = node.userData.isCore;
      node.material.color.copy(isSelected || isCore ? activeColor : normalColor);
      node.material.emissive.copy(isSelected || isCore ? activeColor : normalColor);
      node.material.emissiveIntensity = isSelected ? (isCore ? 0.7 : 0.43) : 0.16;
      node.material.opacity = isSelected || isCore ? 1 : 0.44;
      node.scale.setScalar(isSelected && !isCore ? 1.2 : 1);
    });
    edgeMaterial.color.set(key === "growth" ? 0xd7d1ff : 0x9b8afb);
    edgeMaterial.opacity = 0.2;
    renderer.render(scene, camera);
  };

  document.addEventListener("portfolio:capability", (event) => updateSelection(event.detail.key));

  let targetX = 0;
  let targetY = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  sceneElement.addEventListener("pointermove", (event) => {
    if (reduceMotion) return;
    const bounds = sceneElement.getBoundingClientRect();
    targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.3;
    targetX = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.22;
  });
  sceneElement.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });

  const resize = () => {
    const width = sceneElement.clientWidth;
    const height = sceneElement.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 480 ? 10 : 8.8;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(sceneElement);

  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    if (!reduceMotion) {
      network.rotation.y += (targetY - network.rotation.y) * 0.025;
      network.rotation.x += (targetX - network.rotation.x) * 0.025;
      network.position.y = Math.sin(time * 0.6) * 0.045;
      nodes.forEach((node, index) => {
        if (node.userData.isCore) return;
        node.position.z = node.userData.basePosition.z + Math.sin(time * 0.8 + index) * 0.055;
      });
    }
    renderer.render(scene, camera);
  };

  updateSelection(activeKey);
  resize();
  sceneElement.classList.add("is-3d-ready");
  if (!reduceMotion) animate();
}
