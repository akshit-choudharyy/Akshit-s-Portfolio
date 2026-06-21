import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function initBackgroundScene(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020306, 0.015);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(0, 0, 10);

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Background Particles
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 1200 : 2500;
  const geo = new THREE.BufferGeometry();
  const posArray = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    const r = 3 + Math.random() * 10;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    posArray[i] = r * Math.sin(phi) * Math.cos(theta);
    posArray[i + 1] = r * Math.sin(phi) * Math.sin(theta);
    posArray[i + 2] = r * Math.cos(phi);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
  const mat = new THREE.PointsMaterial({
    size: isMobile ? 0.06 : 0.04,
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const mesh = new THREE.Points(geo, mat);
  scene.add(mesh);

  return { scene, camera, renderer, mesh };
}

export function initDeskScene(container) {
  const scene = new THREE.Scene();

  const width = container.clientWidth || 500;
  const height = container.clientHeight || 450;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 2.0, 5.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Add OrbitControls for interactive rotation (click & drag)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enableZoom = false; // Prevent page scroll interference
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minPolarAngle = 0.2;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  const deskGroup = new THREE.Group();
  scene.add(deskGroup);

  // Center desk setup vertically around y = 0
  const deskCenterY = -0.5;

  // Texture Loaders
  const textureLoader = new THREE.TextureLoader();
  const metalTex = textureLoader.load("/metal.png");
  const mousepadTex = textureLoader.load("/mousepad.png");

  // Dynamic canvas texture for monitor screen (draws actual profile.jpg photo)
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  // Default background while image loads
  ctx.fillStyle = "#06060c";
  ctx.fillRect(0, 0, 1024, 512);

  const screenTex = new THREE.CanvasTexture(canvas);

  // Load and render user's profile image dynamically
  const profileImg = new Image();
  profileImg.src = "/profile.jpg";
  profileImg.onload = () => {
    // 1. Draw LinkedIn mockup on the left
    ctx.fillStyle = "#0d1117";
    ctx.fillRect(20, 20, 472, 472);

    // Header Banner
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(20, 20, 472, 100);

    // Profile Picture Circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(80, 120, 50, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(profileImg, 30, 70, 100, 100);
    ctx.restore();

    // Details
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("Akshit Choudhary", 150, 140);

    ctx.fillStyle = "#00f0ff";
    ctx.font = "16px monospace";
    ctx.fillText("Full Stack Developer", 150, 165);

    ctx.fillStyle = "#8892b0";
    ctx.font = "14px sans-serif";
    ctx.fillText("MCA '25 | Galgotias University", 150, 190);

    // Experience Card
    ctx.fillStyle = "#161b22";
    ctx.fillRect(40, 230, 432, 230);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("Experience", 60, 260);
    ctx.fillStyle = "#8892b0";
    ctx.font = "14px sans-serif";
    ctx.fillText("• Full Stack Developer @ Techsage (Present)", 60, 290);
    ctx.fillText("• Built Rewardify SaaS & LetUsNudge Platforms", 60, 315);
    ctx.fillText("• Engineered Siyaram's collection site UI", 60, 340);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("Skills", 60, 385);
    ctx.fillStyle = "#00f0ff";
    ctx.font = "14px monospace";
    ctx.fillText("React · Node.js · Express · MongoDB · Three.js", 60, 415);

    // 2. Draw VS Code editor mockup on the right
    ctx.fillStyle = "#1e1e1e";
    ctx.fillRect(512, 20, 492, 472);

    ctx.fillStyle = "#2d2d2d";
    ctx.fillRect(512, 20, 492, 35);
    ctx.fillStyle = "#858585";
    ctx.font = "13px monospace";
    ctx.fillText("main.js - latest-portfolio - Visual Studio Code", 540, 42);

    ctx.fillStyle = "#252526";
    ctx.fillRect(512, 55, 45, 437);

    // Draw code lines
    ctx.fillStyle = "#569cd6";
    ctx.font = "14px monospace";
    ctx.fillText("import", 575, 90);
    ctx.fillStyle = "#9cdcfe";
    ctx.fillText(" THREE ", 635, 90);
    ctx.fillStyle = "#569cd6";
    ctx.fillText("from", 690, 90);
    ctx.fillStyle = "#ce9178";
    ctx.fillText(' "three";', 730, 90);

    ctx.fillStyle = "#6a9955";
    ctx.fillText("// Initializing 3D Workstation", 575, 120);

    ctx.fillStyle = "#4fc1ff";
    ctx.fillText("const", 575, 150);
    ctx.fillStyle = "#9cdcfe";
    ctx.fillText(" setup = ", 620, 150);
    ctx.fillStyle = "#dcdcaa";
    ctx.fillText("initDeskScene", 695, 150);
    ctx.fillStyle = "#ffd700";
    ctx.fillText("()", 810, 150);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(" => {", 825, 150);

    ctx.fillStyle = "#9cdcfe";
    ctx.fillText("  const renderer = new THREE.WebGLRenderer();", 575, 180);
    ctx.fillText("  renderer.setClearColor(0x000000, 0);", 575, 210);
    ctx.fillText("  return { renderer };", 575, 240);
    ctx.fillStyle = "#ffd700";
    ctx.fillText("};", 575, 270);

    // Notify Three.js to re-upload texture
    screenTex.needsUpdate = true;
  };

  // 1. Table
  const tableGeo = new THREE.BoxGeometry(5.2, 0.15, 2.6);
  const tableMat = new THREE.MeshStandardMaterial({
    map: metalTex,
    roughness: 0.3,
    metalness: 0.7,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.y = deskCenterY;
  deskGroup.add(table);

  // 2. Curved Monitor Setup
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, deskCenterY + 0.07, -0.4);
  deskGroup.add(monitorGroup);

  const standGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.6, 16);
  const standMat = new THREE.MeshStandardMaterial({
    color: 0x222530,
    metalness: 0.8,
    roughness: 0.3,
  });
  const stand = new THREE.Mesh(standGeo, standMat);
  stand.position.y = 0.3;
  monitorGroup.add(stand);

  const baseGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.03, 32);
  const base = new THREE.Mesh(baseGeo, standMat);
  base.position.y = 0.01;
  monitorGroup.add(base);

  const screenFrameGeo = new THREE.BoxGeometry(3.2, 1.8, 0.08);
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x08090c,
    roughness: 0.6,
  });
  const screenFrame = new THREE.Mesh(screenFrameGeo, frameMat);
  screenFrame.position.y = 1.0;
  monitorGroup.add(screenFrame);

  // Curved Screen
  const screenGeo = new THREE.PlaneGeometry(3.1, 1.7);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.set(0, 1.0, 0.05);
  monitorGroup.add(screen);

  // 3. Realistic PC Case (Aorus Style)
  const pcGroup = new THREE.Group();
  pcGroup.position.set(2.0, deskCenterY + 0.07, -0.2);
  deskGroup.add(pcGroup);

  // Black Case Frame
  const caseFrameGeo = new THREE.BoxGeometry(0.8, 1.6, 1.5);
  const caseFrameMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.6,
  });
  const caseFrame = new THREE.Mesh(caseFrameGeo, caseFrameMat);
  caseFrame.position.y = 0.8;
  pcGroup.add(caseFrame);

  // Hollow out the front and side for glass (visually using a black box slightly smaller + glass planes)
  const innerBlackGeo = new THREE.BoxGeometry(0.78, 1.55, 1.48);
  const innerBlackMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const innerBlack = new THREE.Mesh(innerBlackGeo, innerBlackMat);
  innerBlack.position.y = 0.8;
  pcGroup.add(innerBlack);

  // Glass Side Panel
  const glassGeo = new THREE.PlaneGeometry(1.48, 1.55);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x020306,
    transparent: true,
    opacity: 0.2,
    metalness: 0.9,
    roughness: 0.05,
  });
  const glassPanel = new THREE.Mesh(glassGeo, glassMat);
  glassPanel.position.set(-0.401, 0.8, 0);
  glassPanel.rotation.y = -Math.PI / 2;
  pcGroup.add(glassPanel);

  // Front Glass Panel
  const frontGlassGeo = new THREE.PlaneGeometry(0.78, 1.55);
  const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
  frontGlass.position.set(0, 0.8, 0.751);
  pcGroup.add(frontGlass);

  // Motherboard & Components
  const moboGeo = new THREE.BoxGeometry(0.02, 1.2, 1.1);
  const moboMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const mobo = new THREE.Mesh(moboGeo, moboMat);
  mobo.position.set(0.35, 0.8, -0.1);
  pcGroup.add(mobo);

  // GPU (Aorus style)
  const gpuGeo = new THREE.BoxGeometry(0.3, 0.15, 1.0);
  const gpuMat = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.4,
  });
  const gpu = new THREE.Mesh(gpuGeo, gpuMat);
  gpu.position.set(0.1, 0.6, 0.1);
  pcGroup.add(gpu);

  // GPU Aorus glowing edge
  const gpuGlowGeo = new THREE.BoxGeometry(0.31, 0.02, 0.8);
  const gpuGlowMat = new THREE.MeshBasicMaterial({ color: 0xff8800 }); // Orange Aorus glow
  const gpuGlow = new THREE.Mesh(gpuGlowGeo, gpuGlowMat);
  gpuGlow.position.set(0.1, 0.6, 0.1);
  pcGroup.add(gpuGlow);

  // Aorus logo on front bottom
  const logoGeo = new THREE.PlaneGeometry(0.2, 0.2);
  const logoCanvas = document.createElement("canvas");
  logoCanvas.width = 128;
  logoCanvas.height = 128;
  const lctx = logoCanvas.getContext("2d");
  lctx.fillStyle = "#050505";
  lctx.fillRect(0, 0, 128, 128);
  lctx.fillStyle = "#00f0ff";
  lctx.font = "bold 30px sans-serif";
  lctx.fillText("APPLE", 15, 70);
  const logoTex = new THREE.CanvasTexture(logoCanvas);
  const logoMat = new THREE.MeshBasicMaterial({ map: logoTex });
  const logoMesh = new THREE.Mesh(logoGeo, logoMat);
  logoMesh.position.set(0, 0.2, 0.752);
  pcGroup.add(logoMesh);

  // RGB Fans (2 Front, 1 Back)
  const fanGroup1 = new THREE.Group();
  fanGroup1.position.set(0, 1.1, 0.7);
  const fanGroup2 = new THREE.Group();
  fanGroup2.position.set(0, 0.5, 0.7);
  const fanGroup3 = new THREE.Group();
  fanGroup3.position.set(0, 1.2, -0.7); // back fan
  pcGroup.add(fanGroup1);
  pcGroup.add(fanGroup2);
  pcGroup.add(fanGroup3);

  const fanGeo = new THREE.TorusGeometry(0.2, 0.03, 8, 32);
  const fanMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  const fanMatPurple = new THREE.MeshBasicMaterial({ color: 0xa855f7 });

  const r1 = new THREE.Mesh(fanGeo, fanMatCyan);
  fanGroup1.add(r1);
  const r2 = new THREE.Mesh(fanGeo, fanMatPurple);
  fanGroup2.add(r2);
  const r3 = new THREE.Mesh(fanGeo, fanMatCyan);
  fanGroup3.add(r3);

  const bladeGeo = new THREE.BoxGeometry(0.38, 0.04, 0.01);
  const bladeMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const blades1 = new THREE.Group();
  const blades2 = new THREE.Group();
  const blades3 = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const b1 = new THREE.Mesh(bladeGeo, bladeMat);
    b1.rotation.z = (Math.PI / 5) * i;
    blades1.add(b1);
    const b2 = new THREE.Mesh(bladeGeo, bladeMat);
    b2.rotation.z = (Math.PI / 5) * i;
    blades2.add(b2);
    const b3 = new THREE.Mesh(bladeGeo, bladeMat);
    b3.rotation.z = (Math.PI / 5) * i;
    blades3.add(b3);
  }
  fanGroup1.add(blades1);
  fanGroup2.add(blades2);
  fanGroup3.add(blades3);

  // 4. Keyboard
  // Rainbow gradient texture for keyboard underglow
  const kbCanvas = document.createElement("canvas");
  kbCanvas.width = 512;
  kbCanvas.height = 64;
  const kbCtx = kbCanvas.getContext("2d");
  const gradient = kbCtx.createLinearGradient(0, 0, 512, 0);
  gradient.addColorStop(0, "#ff0000");
  gradient.addColorStop(0.33, "#00ff00");
  gradient.addColorStop(0.66, "#0000ff");
  gradient.addColorStop(1, "#ff00ff");
  kbCtx.fillStyle = gradient;
  kbCtx.fillRect(0, 0, 512, 64);
  const kbTex = new THREE.CanvasTexture(kbCanvas);

  const kbGeo = new THREE.BoxGeometry(1.6, 0.05, 0.6);
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const keyboard = new THREE.Mesh(kbGeo, kbMat);
  keyboard.position.set(-0.3, deskCenterY + 0.1, 0.6);
  deskGroup.add(keyboard);

  const kbGlowGeo = new THREE.BoxGeometry(1.62, 0.02, 0.62);
  const kbGlowMat = new THREE.MeshBasicMaterial({ map: kbTex });
  const kbGlow = new THREE.Mesh(kbGlowGeo, kbGlowMat);
  kbGlow.position.set(-0.3, deskCenterY + 0.08, 0.6);
  deskGroup.add(kbGlow);

  // Keys
  const keysGroup = new THREE.Group();
  keysGroup.position.set(-1.05, deskCenterY + 0.13, 0.35);
  deskGroup.add(keysGroup);
  const keyGeo = new THREE.BoxGeometry(0.045, 0.04, 0.045);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x050505 });
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 28; col++) {
      if (row === 5 && col > 6 && col < 20) continue; // Spacebar gap
      const key = new THREE.Mesh(keyGeo, keyMat);
      key.position.set(col * 0.055, 0, row * 0.055);
      keysGroup.add(key);
    }
  }
  const spacebarGeo = new THREE.BoxGeometry(0.7, 0.04, 0.045);
  const spacebar = new THREE.Mesh(spacebarGeo, keyMat);
  spacebar.position.set(-0.34, deskCenterY + 0.13, 0.625);
  deskGroup.add(spacebar);

  // 5. Speakers
  const speakerGeo = new THREE.BoxGeometry(0.35, 0.7, 0.35);
  const speakerMat = new THREE.MeshStandardMaterial({ color: 0x080808 });
  const spkLeft = new THREE.Mesh(speakerGeo, speakerMat);
  spkLeft.position.set(-1.8, deskCenterY + 0.45, -0.1);
  deskGroup.add(spkLeft);
  const spkRight = new THREE.Mesh(speakerGeo, speakerMat);
  spkRight.position.set(1.4, deskCenterY + 0.45, -0.1);
  deskGroup.add(spkRight);

  const spkRingGeo = new THREE.TorusGeometry(0.08, 0.015, 16, 32);
  const rRingL1 = new THREE.Mesh(spkRingGeo, fanMatCyan);
  rRingL1.position.set(-1.8, deskCenterY + 0.6, 0.08);
  deskGroup.add(rRingL1);
  const rRingL2 = new THREE.Mesh(spkRingGeo, fanMatPurple);
  rRingL2.position.set(-1.8, deskCenterY + 0.3, 0.08);
  deskGroup.add(rRingL2);
  const rRingR1 = new THREE.Mesh(spkRingGeo, fanMatCyan);
  rRingR1.position.set(1.4, deskCenterY + 0.6, 0.08);
  deskGroup.add(rRingR1);
  const rRingR2 = new THREE.Mesh(spkRingGeo, fanMatPurple);
  rRingR2.position.set(1.4, deskCenterY + 0.3, 0.08);
  deskGroup.add(rRingR2);

  // 6. Mouse & Pad
  // Purple geometric mousepad
  const padCanvas = document.createElement("canvas");
  padCanvas.width = 512;
  padCanvas.height = 512;
  const pctx = padCanvas.getContext("2d");
  pctx.fillStyle = "#111";
  pctx.fillRect(0, 0, 512, 512);
  pctx.strokeStyle = "#a855f7";
  pctx.lineWidth = 4;
  for (let i = 0; i < 10; i++) {
    pctx.beginPath();
    pctx.moveTo(Math.random() * 512, Math.random() * 512);
    pctx.lineTo(Math.random() * 512, Math.random() * 512);
    pctx.lineTo(Math.random() * 512, Math.random() * 512);
    pctx.closePath();
    pctx.stroke();
  }
  const padTex = new THREE.CanvasTexture(padCanvas);

  const padGeo = new THREE.BoxGeometry(1.0, 0.01, 0.8);
  const padMat = new THREE.MeshBasicMaterial({ map: padTex });
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.set(0.9, deskCenterY + 0.08, 0.6);
  deskGroup.add(pad);

  // Realistic Red Mouse
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.9, deskCenterY + 0.08, 0.6);
  mouseGroup.rotation.y = -0.2;
  deskGroup.add(mouseGroup);

  const mouseBaseGeo = new THREE.BoxGeometry(0.16, 0.05, 0.26);
  const mouseBaseMat = new THREE.MeshStandardMaterial({
    color: 0xff003b,
    roughness: 0.3,
  });
  const mouseBase = new THREE.Mesh(mouseBaseGeo, mouseBaseMat);
  mouseGroup.add(mouseBase);

  const mouseTopGeo = new THREE.SphereGeometry(0.08, 16, 16);
  mouseTopGeo.scale(1.0, 0.6, 1.6);
  const mouseTop = new THREE.Mesh(mouseTopGeo, mouseBaseMat);
  mouseTop.position.set(0, 0.02, -0.02);
  mouseGroup.add(mouseTop);

  const wheelGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.03, 16);
  const wheelMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  const wheel = new THREE.Mesh(wheelGeo, wheelMat);
  wheel.position.set(0, 0.05, 0.06);
  wheel.rotation.z = Math.PI / 2;
  mouseGroup.add(wheel);

  // Studio Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));

  const frontLight = new THREE.DirectionalLight(0xffffff, 2.0);
  frontLight.position.set(-2, 4, 3);
  scene.add(frontLight);

  const pointLight = new THREE.PointLight(0xa855f7, 4, 12);
  pointLight.position.set(0, 1.2, 1.2);
  scene.add(pointLight);

  const cyanLight = new THREE.PointLight(0x00f0ff, 3, 8);
  cyanLight.position.set(1.5, 0.4, 0.2);
  scene.add(cyanLight);

  return {
    scene,
    camera,
    renderer,
    controls,
    deskGroup,
    blades1,
    blades2,
    pointLight,
  };
}

export function initAboutScene(container) {
  const scene = new THREE.Scene();
  const width = container.clientWidth || 500;
  const height = container.clientHeight || 500;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 0, 5.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const networkGroup = new THREE.Group();
  scene.add(networkGroup);

  // Globe (Wireframe Sphere)
  const globeGeo = new THREE.IcosahedronGeometry(1.5, 3);
  const globeMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
  });
  const globe = new THREE.Mesh(globeGeo, globeMat);
  networkGroup.add(globe);

  // Nodes (Data points) on the globe
  const nodeGeo = new THREE.SphereGeometry(0.04, 8, 8);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

  const nodes = [];
  const vertices = globeGeo.attributes.position;

  // Create nodes at random vertices
  for (let i = 0; i < 40; i++) {
    const idx = Math.floor(Math.random() * vertices.count);
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.set(
      vertices.getX(idx),
      vertices.getY(idx),
      vertices.getZ(idx),
    );
    // Push them slightly out
    node.position.multiplyScalar(1.02);
    networkGroup.add(node);
    nodes.push(node);
  }

  // Connecting lines
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.3,
  });

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = nodes[i].position.distanceTo(nodes[j].position);
      if (dist < 1.2) {
        const points = [nodes[i].position, nodes[j].position];
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeo, lineMat);
        networkGroup.add(line);
      }
    }
  }

  // Floating Particles
  const particlesGeo = new THREE.BufferGeometry();
  const particleCount = 200;
  const posArray = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 4;
  }
  particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.03,
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particlesGeo, particleMat);
  networkGroup.add(particles);

  return { scene, camera, renderer, networkGroup, particles };
}
