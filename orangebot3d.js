import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const BOT_EMOTES = ['happy', 'wave', 'love', 'excited', 'wink', 'cool', 'think', 'shocked', 'cry'];

export const EMOTE_LABELS = {
  happy: 'Happy',
  wave: 'Hello / Wave',
  love: 'Love / Smile',
  excited: 'Excited',
  wink: 'Wink',
  cool: 'Cool',
  think: 'Thinking',
  shocked: 'Shocked',
  cry: 'Puppy Eyes'
};

function drawFourPointStar(ctx, x, y, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeartShape(ctx, cx, cy, size) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.45);
  ctx.bezierCurveTo(
    cx - size * 1.15,
    cy - size * 0.15,
    cx - size * 0.65,
    cy - size * 0.95,
    cx,
    cy - size * 0.35
  );
  ctx.bezierCurveTo(
    cx + size * 0.65,
    cy - size * 0.95,
    cx + size * 1.15,
    cy - size * 0.15,
    cx,
    cy + size * 0.45
  );
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws crisp glowing OLED facial expressions aligned to OrangeBot's Blender FaceScreen UVs:
 * UV u in [0.776..0.976] -> canvas X [795..1000] (midpoint ~898)
 * UV v in [0.801..0.952] -> canvas Y [49..204] (midpoint ~126)
 */
export function createVisorTexture(emote) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#050607';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let y = 44; y < 214; y += 4) {
      ctx.fillRect(784, y, 224, 1.5);
    }

    const cx = 898;
    const eyeY = 108;
    const mouthY = 148;

    const drawCheekBlush = (color = 'rgba(255, 118, 128, 0.38)') => {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx - 56, eyeY + 26, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 56, eyeY + 26, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 11;

    switch (emote) {
      case 'wave': {
        drawCheekBlush();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(cx - 34, eyeY + 8, 13, Math.PI * 1.12, Math.PI * 1.88, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 34, eyeY + 8, 13, Math.PI * 1.12, Math.PI * 1.88, false);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, mouthY - 6, 22, 0.08 * Math.PI, 0.92 * Math.PI, false);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FF7D85';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.ellipse(cx, mouthY + 9, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'love': {
        drawCheekBlush('rgba(255, 105, 140, 0.55)');
        ctx.fillStyle = '#FF758F';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FF758F';
        drawHeartShape(ctx, cx - 34, eyeY + 4, 19);
        drawHeartShape(ctx, cx + 34, eyeY + 4, 19);

        ctx.fillStyle = '#FFFFFF';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx - 40, eyeY - 3, 3.2, 0, Math.PI * 2);
        ctx.arc(cx + 28, eyeY - 3, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.arc(cx - 10, mouthY, 10, 0.1 * Math.PI, 0.95 * Math.PI, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 10, mouthY, 10, 0.05 * Math.PI, 0.9 * Math.PI, false);
        ctx.stroke();
        break;
      }

      case 'excited': {
        drawCheekBlush('rgba(255, 149, 0, 0.3)');
        ctx.fillStyle = '#FF9500';
        ctx.shadowColor = '#FF9500';
        drawFourPointStar(ctx, cx - 35, eyeY + 1, 20, 7.5);
        drawFourPointStar(ctx, cx + 35, eyeY + 1, 20, 7.5);

        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';
        drawFourPointStar(ctx, cx - 35, eyeY + 1, 10, 4);
        drawFourPointStar(ctx, cx + 35, eyeY + 1, 10, 4);

        ctx.beginPath();
        ctx.arc(cx, mouthY - 8, 25, 0.06 * Math.PI, 0.94 * Math.PI, false);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FF7286';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.ellipse(cx, mouthY + 9, 12, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'wink': {
        drawCheekBlush();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';

        ctx.beginPath();
        ctx.arc(cx - 34, eyeY, 13.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050607';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx - 31, eyeY + 2, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx - 37, eyeY - 4, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 10;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(cx + 46, eyeY - 10);
        ctx.lineTo(cx + 22, eyeY);
        ctx.lineTo(cx + 46, eyeY + 10);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, mouthY - 5, 20, 0.1 * Math.PI, 0.9 * Math.PI, false);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'cool': {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';

        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(cx - 49, eyeY - 5);
        ctx.lineTo(cx - 19, eyeY - 5);
        ctx.moveTo(cx + 19, eyeY - 5);
        ctx.lineTo(cx + 49, eyeY - 5);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx - 34, eyeY - 2, 12, 0, Math.PI, false);
        ctx.arc(cx + 34, eyeY - 2, 12, 0, Math.PI, false);
        ctx.fill();

        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(cx - 18, mouthY + 4);
        ctx.quadraticCurveTo(cx + 6, mouthY + 12, cx + 22, mouthY - 5);
        ctx.stroke();
        break;
      }

      case 'think': {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';

        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(cx - 48, eyeY - 10);
        ctx.lineTo(cx - 20, eyeY - 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx - 34, eyeY + 5, 11, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx + 34, eyeY - 4, 13, Math.PI * 1.1, Math.PI * 1.9, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 34, eyeY + 5, 11.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(cx - 12, mouthY + 4);
        ctx.quadraticCurveTo(cx + 4, mouthY - 2, cx + 16, mouthY + 3);
        ctx.stroke();
        break;
      }

      case 'shocked': {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';

        ctx.beginPath();
        ctx.arc(cx - 35, eyeY, 17, 0, Math.PI * 2);
        ctx.arc(cx + 35, eyeY, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#050607';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx - 35, eyeY, 6, 0, Math.PI * 2);
        ctx.arc(cx + 35, eyeY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(cx, mouthY + 4, 11, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'cry': {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';

        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(cx - 46, eyeY - 8);
        ctx.lineTo(cx - 22, eyeY - 15);
        ctx.moveTo(cx + 46, eyeY - 8);
        ctx.lineTo(cx + 22, eyeY - 15);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx - 34, eyeY + 3, 12, 0, Math.PI * 2);
        ctx.arc(cx + 34, eyeY + 3, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#7CE0FF';
        ctx.shadowColor = '#7CE0FF';
        ctx.beginPath();
        ctx.ellipse(cx - 46, eyeY + 18, 6, 9.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(cx + 46, eyeY + 18, 6, 9.5, 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(cx - 16, mouthY + 8);
        ctx.quadraticCurveTo(cx, mouthY - 5, cx + 16, mouthY + 8);
        ctx.stroke();
        break;
      }

      case 'happy':
      default: {
        drawCheekBlush();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowColor = '#FFFFFF';

        ctx.beginPath();
        ctx.arc(cx - 34, eyeY + 6, 14.5, Math.PI, Math.PI * 2, false);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx + 34, eyeY + 6, 14.5, Math.PI, Math.PI * 2, false);
        ctx.closePath();
        ctx.fill();

        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx - 22, mouthY - 4);
        ctx.lineTo(cx, mouthY + 13);
        ctx.lineTo(cx + 22, mouthY - 4);
        ctx.stroke();
        break;
      }
    }

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(8, 10, 14, 0.52)');
    grad.addColorStop(0.55, 'rgba(8, 10, 14, 0.2)');
    grad.addColorStop(1, 'rgba(8, 10, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Mounts interactive 3D OrangeBot viewer inside containerEl.
 * Returns controller API: { setEmote, getEmote, resetView, resize, destroy, isReady }.
 */
export function mountOrangeBotStage(containerEl, options = {}) {
  const noopApi = {
    setEmote() {},
    getEmote() { return 'wave'; },
    resetView() {},
    resize() {},
    destroy() {},
    isReady() { return false; }
  };

  if (!containerEl) return noopApi;

  try {
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl') && !probe.getContext('experimental-webgl')) {
      options.onError?.('WebGL unavailable in this browser context.');
      return noopApi;
    }
  } catch {
    options.onError?.('WebGL initialization failed.');
    return noopApi;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    options.onError?.('Could not initialize 3D WebGL renderer.');
    return noopApi;
  }

  const width = containerEl.clientWidth || 320;
  const height = containerEl.clientHeight || 380;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0.2, 0.2, 3.08);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.22;
  controls.maxPolarAngle = Math.PI * 0.65;
  controls.target.set(0, -0.14, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.18));

  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
  keyLight.position.set(2.4, 3.8, 3.4);
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight(0x00d1ff, 1.45);
  rimCyan.position.set(-2.8, 2.2, -1.6);
  scene.add(rimCyan);

  const amberFill = new THREE.PointLight(0xff9500, 1.25, 9);
  amberFill.position.set(1.6, -0.45, 2.1);
  scene.add(amberFill);

  // Sculpted Hover-Dock seat matched to DP OS Dark Titanium & Amber palette
  const dockGroup = new THREE.Group();
  dockGroup.position.set(0, 0, -0.02);
  dockGroup.scale.setScalar(1.03);

  const dockProfile = [
    new THREE.Vector2(0.001, -0.53),
    new THREE.Vector2(0.145, -0.53),
    new THREE.Vector2(0.215, -0.51),
    new THREE.Vector2(0.268, -0.475),
    new THREE.Vector2(0.282, -0.425),
    new THREE.Vector2(0.275, -0.388),
    new THREE.Vector2(0.245, -0.372),
    new THREE.Vector2(0.001, -0.372)
  ];
  const dockMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c24,
    metalness: 0.76,
    roughness: 0.24
  });
  dockGroup.add(new THREE.Mesh(new THREE.LatheGeometry(dockProfile, 64), dockMat));

  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xd0d4dc,
    metalness: 0.85,
    roughness: 0.18
  });
  const collarMesh = new THREE.Mesh(new THREE.TorusGeometry(0.258, 0.011, 14, 64), collarMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = -0.382;
  dockGroup.add(collarMesh);

  const cushionMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.228, 0.242, 0.024, 48),
    new THREE.MeshStandardMaterial({ color: 0x242730, metalness: 0.18, roughness: 0.65 })
  );
  cushionMesh.position.y = -0.365;
  dockGroup.add(cushionMesh);

  const ledRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.285, 0.006, 12, 72),
    new THREE.MeshBasicMaterial({ color: 0xff9500, transparent: true, opacity: 0.9 })
  );
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = -0.432;
  dockGroup.add(ledRing);

  const footMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.125, 0.016, 48), collarMat);
  footMesh.position.y = -0.538;
  dockGroup.add(footMesh);

  const shadowTex = createSoftShadowTexture();
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.74 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.62;
  dockGroup.add(shadowPlane);
  scene.add(dockGroup);

  const texLoader = new THREE.TextureLoader();
  const loadOrangeTex = (filename, srgb = true) => {
    const url = new URL(`./assets/models/orangebot/Textures/${filename}`, import.meta.url).href;
    const t = texLoader.load(url);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };

  // Procedural Gunmetal & Ceramic shaders for Black/White mesh groups avoid missing texture 404s
  const sharedBlackMat = new THREE.MeshStandardMaterial({
    color: 0x181b22,
    roughness: 0.38,
    metalness: 0.68
  });
  const sharedWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.28,
    metalness: 0.16
  });
  const sharedOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: loadOrangeTex('Orange_Base_Color.jpg', true),
    roughnessMap: loadOrangeTex('Orange_Roughness.jpg', false),
    metalnessMap: loadOrangeTex('Orange_Metallic.jpg', false),
    normalMap: loadOrangeTex('Orange_Normal_OpenGL.jpg', false),
    roughness: 0.32,
    metalness: 0.22
  });

  let currentEmote = BOT_EMOTES.includes(options.initialEmote) ? options.initialEmote : 'wave';
  let emoteStartSec = performance.now() / 1000;
  const visorCache = new Map();
  const initialVisor = createVisorTexture(currentEmote);
  visorCache.set(currentEmote, initialVisor);

  const sharedFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: initialVisor,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: initialVisor,
    emissiveIntensity: 1.75,
    roughness: 0.1,
    metalness: 0.08
  });

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(new URL('./assets/draco/', import.meta.url).href);
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  let disposed = false;
  let ready = false;
  let botRoot = null;
  let baseBotY = null;
  const botMeshes = [];
  let bonesMap = {};
  const pointerTarget = { x: 0, y: 0 };

  const trackedBoneNames = [
    'Pelvis', 'Torso', 'Head', 'Bag', 'L_Ear', 'R_Ear',
    'L_Thigh', 'L_Shin', 'R_Thigh', 'R_Shin',
    'L_Shoulder', 'L_Bicep', 'L_Forearm', 'L_Hand', 'L_Thumb_1', 'L_Index_1', 'L_Middle_1', 'L_Pinky_1',
    'R_Shoulder', 'R_Bicep', 'R_Forearm', 'R_Hand', 'R_Thumb_1', 'R_Index_1', 'R_Middle_1', 'R_Pinky_1'
  ];

  const glbUrl = new URL('./assets/models/orangebot/OrangeBot.draco.glb', import.meta.url).href;
  gltfLoader.load(
    glbUrl,
    (gltf) => {
      if (disposed) return;
      const model = gltf.scene;

      model.traverse((obj) => {
        if (obj.isMesh) {
          botMeshes.push(obj);
          const srcMats = Array.isArray(obj.material) ? obj.material : [obj.material];
          const upgraded = srcMats.map((m) => {
            const name = (m?.name || '').toLowerCase();
            if (name.includes('face')) return sharedFaceMat;
            if (name.includes('black')) return sharedBlackMat;
            if (name.includes('white')) return sharedWhiteMat;
            return sharedOrangeMat;
          });
          obj.material = Array.isArray(obj.material) ? upgraded : upgraded[0];
        }
      });

      const preBox = new THREE.Box3().setFromObject(model);
      const preSize = new THREE.Vector3();
      preBox.getSize(preSize);
      const maxDim = Math.max(preSize.x, preSize.y, preSize.z) || 1;
      model.scale.setScalar(1.72 / maxDim);
      model.rotation.y = 0.21;

      const rotWorldAxis = (bone, axis, angle) => {
        if (!bone || !bone.parent) return;
        const pwq = new THREE.Quaternion();
        bone.parent.getWorldQuaternion(pwq);
        const localAxis = axis.clone().applyQuaternion(pwq.invert()).normalize();
        const dq = new THREE.Quaternion().setFromAxisAngle(localAxis, angle);
        bone.quaternion.premultiply(dq);
        bone.updateMatrixWorld(true);
      };

      const getBone = (n) => model.getObjectByName(n);
      model.updateMatrixWorld(true);

      rotWorldAxis(getBone('R_Thigh'), new THREE.Vector3(1, 0, 0), -1.52);
      rotWorldAxis(getBone('R_Thigh'), new THREE.Vector3(0, 1, 0), -0.18);
      rotWorldAxis(getBone('R_Shin'), new THREE.Vector3(1, 0, 0), 1.48);

      rotWorldAxis(getBone('L_Thigh'), new THREE.Vector3(1, 0, 0), -1.56);
      rotWorldAxis(getBone('L_Thigh'), new THREE.Vector3(0, 1, 0), 0.22);
      rotWorldAxis(getBone('L_Shin'), new THREE.Vector3(1, 0, 0), 1.38);

      rotWorldAxis(getBone('L_Shoulder'), new THREE.Vector3(0, 0, 1), -0.45);
      rotWorldAxis(getBone('L_Bicep'), new THREE.Vector3(1, 0, 0), -0.25);

      rotWorldAxis(getBone('R_Shoulder'), new THREE.Vector3(0, 0, 1), 0.45);
      rotWorldAxis(getBone('R_Bicep'), new THREE.Vector3(1, 0, 0), -0.25);

      const map = {};
      for (const name of trackedBoneNames) {
        const b = getBone(name);
        if (b) map[name] = { bone: b, rest: b.quaternion.clone() };
      }
      bonesMap = map;

      model.updateMatrixWorld(true);
      const postBox = new THREE.Box3().setFromObject(model);
      const postCenter = new THREE.Vector3();
      postBox.getCenter(postCenter);
      const pelvis = getBone('Pelvis');
      const pelvisWorld = new THREE.Vector3();
      if (pelvis) {
        pelvis.getWorldPosition(pelvisWorld);
        model.position.set(-postCenter.x, -0.35 - pelvisWorld.y, -pelvisWorld.z + 0.088);
      } else {
        model.position.set(-postCenter.x, -0.35, 0.088);
      }

      botRoot = model;
      baseBotY = model.position.y;
      scene.add(model);
      ready = true;
      emoteStartSec = performance.now() / 1000;
      options.onProgress?.(100);
      options.onReady?.();
    },
    (evt) => {
      if (evt.total > 0) {
        options.onProgress?.(Math.min(96, Math.round((evt.loaded / evt.total) * 100)));
      }
    },
    (err) => {
      options.onError?.('3D OrangeBot could not load.');
      if (err) console.warn('OrangeBot GLB error:', err);
    }
  );

  // Raycaster tap-to-react
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  const handlePointerDown = (e) => {
    downX = e.clientX;
    downY = e.clientY;
  };

  const handlePointerUp = (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7 || botMeshes.length === 0) return;
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObjects(botMeshes, false).length > 0) {
      options.onTap?.();
    }
  };

  const handleCanvasMove = (e) => {
    if (botMeshes.length === 0) return;
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    renderer.domElement.style.cursor =
      raycaster.intersectObjects(botMeshes, false).length > 0 ? 'pointer' : 'grab';
  };

  const handleWindowMove = (e) => {
    const rect = containerEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerTarget.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    pointerTarget.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
  };

  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);
  renderer.domElement.addEventListener('pointermove', handleCanvasMove, { passive: true });
  window.addEventListener('pointermove', handleWindowMove, { passive: true });

  const resize = () => {
    if (disposed || !containerEl) return;
    const w = containerEl.clientWidth || 320;
    const h = containerEl.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(containerEl);

  const worldX = new THREE.Vector3(1, 0, 0);
  const worldY = new THREE.Vector3(0, 1, 0);
  const worldZ = new THREE.Vector3(0, 0, 1);

  const applyWorldOffsets = (entry, rx, ry, rz) => {
    if (!entry) return;
    const { bone, rest } = entry;
    const parent = bone.parent;
    if (!parent) return;
    bone.quaternion.copy(rest);
    if (Math.abs(rx) > 1e-4 || Math.abs(ry) > 1e-4 || Math.abs(rz) > 1e-4) {
      bone.updateMatrixWorld(true);
      const pwq = new THREE.Quaternion();
      parent.getWorldQuaternion(pwq);
      const invPwq = pwq.clone().invert();
      const combine = (axis, angle) => {
        if (Math.abs(angle) <= 1e-4) return;
        const localAxis = axis.clone().applyQuaternion(invPwq).normalize();
        bone.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(localAxis, angle));
      };
      combine(worldX, rx);
      combine(worldY, ry);
      combine(worldZ, rz);
    }
    bone.updateMatrixWorld(true);
  };

  const ch = {
    torsoX: 0, torsoY: 0, torsoZ: 0, headX: 0, headY: 0, headZ: 0,
    lEarZ: 0, rEarZ: 0, lEarX: 0, rEarX: 0,
    rShoulderZ: 0, rBicepX: 0, rBicepZ: 0, rForearmX: 0, rForearmZ: 0, rHandZ: 0,
    rIndexCurl: 0, rMidCurl: 0, rPinkyCurl: 0, rThumbSpread: 0,
    lShoulderZ: 0, lBicepX: 0, lBicepZ: 0, lForearmX: 0, lForearmZ: 0, lHandZ: 0,
    lIndexCurl: 0, lMidCurl: 0, lPinkyCurl: 0, lThumbSpread: 0,
    lThighX: 0, rThighX: 0, lShinX: 0, rShinX: 0, bagX: 0, hopY: 0
  };
  const tgt = { ...ch };
  const clock = new THREE.Clock();
  let rafId = 0;
  let lastClock = 0;

  const animate = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, t - lastClock));
    lastClock = t;
    const sinceEmote = Math.max(0, performance.now() / 1000 - emoteStartSec);

    for (const k of Object.keys(tgt)) tgt[k] = 0;

    const idleShin = Math.sin(t * 2.2) * 0.14 - 0.1;
    const idleShinOpp = Math.sin(t * 2.2 + Math.PI) * 0.14 - 0.1;
    tgt.torsoX = Math.sin(t * 1.9) * 0.025;
    tgt.bagX = Math.sin(t * 1.9 + 0.4) * 0.035;
    tgt.headY = pointerTarget.x * 0.24;
    tgt.headX = pointerTarget.y * 0.12;
    tgt.lEarZ = Math.sin(t * 2.4) * 0.04;
    tgt.rEarZ = -Math.sin(t * 2.4) * 0.04;
    tgt.lShinX = idleShin;
    tgt.rShinX = idleShinOpp;
    tgt.rShoulderZ = Math.sin(t * 1.8) * 0.03;
    tgt.lShoulderZ = -Math.sin(t * 1.8) * 0.03;

    if (currentEmote === 'wave') {
      const wSwing = Math.sin(t * 10.5) * 0.34;
      tgt.rShoulderZ = -0.78;
      tgt.rBicepZ = -1.02 + wSwing * 0.35;
      tgt.rForearmZ = -0.38 + wSwing;
      tgt.rForearmX = -0.25;
      tgt.rHandZ = wSwing * 0.25;
      tgt.rThumbSpread = -0.25;
      tgt.lBicepX = -0.15;
      tgt.lForearmX = -0.35;
      tgt.torsoZ = -0.05;
      tgt.headZ = -0.08 + Math.sin(t * 5.2) * 0.05;
      tgt.lEarZ = -0.14;
      tgt.rEarZ = 0.14;
      tgt.hopY = sinceEmote < 0.5 ? Math.sin((sinceEmote / 0.5) * Math.PI) * 0.03 : 0;
    } else if (currentEmote === 'love') {
      const pulse = Math.sin(t * 5.5) * 0.08;
      tgt.rBicepX = -1.15;
      tgt.rBicepZ = -0.22;
      tgt.rForearmX = -1.15;
      tgt.rShoulderZ = -0.12;
      tgt.lBicepX = -1.15;
      tgt.lBicepZ = 0.22;
      tgt.lForearmX = -1.15;
      tgt.lShoulderZ = 0.12;
      tgt.rIndexCurl = 0.45;
      tgt.rMidCurl = 0.45;
      tgt.rPinkyCurl = 0.45;
      tgt.lIndexCurl = 0.45;
      tgt.lMidCurl = 0.45;
      tgt.lPinkyCurl = 0.45;
      tgt.headZ = 0.12 + pulse;
      tgt.torsoX = -0.05;
      tgt.lEarZ = -0.18 + pulse;
      tgt.rEarZ = 0.18 - pulse;
      tgt.lShinX = -0.24 + Math.sin(t * 6.5) * 0.16;
      tgt.rShinX = -0.24 - Math.sin(t * 6.5) * 0.16;
      tgt.hopY = Math.abs(Math.sin(t * 3.5)) * 0.014;
    } else if (currentEmote === 'excited') {
      const pump = Math.sin(t * 11) * 0.25;
      tgt.rShoulderZ = -0.82;
      tgt.rBicepZ = -1.18 + pump;
      tgt.rForearmZ = -0.25;
      tgt.lShoulderZ = 0.82;
      tgt.lBicepZ = 1.18 - pump;
      tgt.lForearmZ = 0.25;
      tgt.rThumbSpread = -0.35;
      tgt.lThumbSpread = 0.35;
      tgt.torsoX = -0.08 + Math.sin(t * 11) * 0.06;
      tgt.headX -= 0.08 + Math.sin(t * 11) * 0.07;
      tgt.lEarZ = -0.24 - Math.abs(pump) * 0.5;
      tgt.rEarZ = 0.24 + Math.abs(pump) * 0.5;
      tgt.lShinX = -0.3 + Math.sin(t * 11) * 0.22;
      tgt.rShinX = -0.3 - Math.sin(t * 11) * 0.22;
      tgt.hopY = Math.abs(Math.sin(t * 5.5)) * 0.028;
    } else if (currentEmote === 'wink') {
      tgt.rShoulderZ = -0.45;
      tgt.rBicepX = -0.85;
      tgt.rBicepZ = -0.4;
      tgt.rForearmX = -0.75;
      tgt.rIndexCurl = -0.05;
      tgt.rMidCurl = 1.15;
      tgt.rPinkyCurl = 1.25;
      tgt.rThumbSpread = 0.2;
      tgt.lBicepX = -0.2;
      tgt.lForearmX = -0.3;
      tgt.headZ = -0.14;
      tgt.torsoZ = -0.06;
      tgt.rEarZ = 0.16;
      tgt.rShinX = -0.32 + Math.sin(t * 4) * 0.12;
    } else if (currentEmote === 'cool') {
      tgt.torsoX = 0.12;
      tgt.headX -= 0.06;
      tgt.headZ = 0.08;
      tgt.lBicepX = -0.9;
      tgt.lForearmX = -0.75;
      tgt.lIndexCurl = 1.25;
      tgt.lMidCurl = 1.25;
      tgt.lPinkyCurl = 1.25;
      tgt.lThumbSpread = 0.45;
      tgt.rShoulderZ = 0.12;
      tgt.rForearmX = -0.2;
      tgt.lEarX = 0.18;
      tgt.rEarX = 0.18;
      tgt.lShinX = -0.28 + Math.sin(t * 1.4) * 0.08;
      tgt.rShinX = -0.04;
    } else if (currentEmote === 'think') {
      tgt.rShoulderZ = -0.15;
      tgt.rBicepX = -1.05;
      tgt.rBicepZ = -0.18;
      tgt.rForearmX = -1.28;
      tgt.rIndexCurl = 0.15;
      tgt.rMidCurl = 0.95;
      tgt.rPinkyCurl = 1.05;
      tgt.lForearmX = -0.35;
      tgt.headZ = 0.16;
      tgt.headY += 0.12;
      tgt.torsoX = -0.06;
      tgt.rEarZ = 0.22;
      tgt.lEarZ = -0.05;
      tgt.lEarX = -0.15;
    } else if (currentEmote === 'shocked') {
      tgt.torsoX = 0.16;
      tgt.headX -= 0.14;
      tgt.rShoulderZ = -0.58;
      tgt.rBicepZ = -0.55;
      tgt.rBicepX = -0.35;
      tgt.rForearmX = -0.9;
      tgt.lShoulderZ = 0.58;
      tgt.lBicepZ = 0.55;
      tgt.lBicepX = -0.35;
      tgt.lForearmX = -0.9;
      tgt.lEarZ = 0.1;
      tgt.rEarZ = -0.1;
      tgt.lThighX = 0.14;
      tgt.rThighX = 0.14;
      tgt.lShinX = -0.25;
      tgt.rShinX = -0.25;
      tgt.hopY = sinceEmote < 0.35 ? Math.sin((sinceEmote / 0.35) * Math.PI) * 0.045 : 0;
    } else if (currentEmote === 'cry') {
      const sob = Math.sin(t * 7.5) * 0.03;
      tgt.torsoX = -0.16 + Math.abs(sob);
      tgt.headX = 0.24 + sob;
      tgt.headZ = 0.06;
      tgt.lEarZ = 0.38;
      tgt.rEarZ = -0.38;
      tgt.lEarX = 0.16;
      tgt.rEarX = 0.16;
      tgt.lBicepX = -0.75;
      tgt.lForearmX = -0.7;
      tgt.lBicepZ = 0.32;
      tgt.rBicepX = -0.75;
      tgt.rForearmX = -0.7;
      tgt.rBicepZ = -0.32;
      tgt.lShinX = 0.02;
      tgt.rShinX = 0.02;
    }

    const alpha = 1 - Math.exp(-8.5 * dt);
    for (const k of Object.keys(ch)) {
      ch[k] += (tgt[k] - ch[k]) * alpha;
    }

    const b = bonesMap;
    applyWorldOffsets(b.Torso, ch.torsoX, ch.torsoY, ch.torsoZ);
    applyWorldOffsets(b.Bag, ch.bagX, 0, 0);
    applyWorldOffsets(b.Head, ch.headX, ch.headY, ch.headZ);
    applyWorldOffsets(b.L_Ear, ch.lEarX, 0, ch.lEarZ);
    applyWorldOffsets(b.R_Ear, ch.rEarX, 0, ch.rEarZ);

    applyWorldOffsets(b.R_Shoulder, 0, 0, ch.rShoulderZ);
    applyWorldOffsets(b.R_Bicep, ch.rBicepX, 0, ch.rBicepZ);
    applyWorldOffsets(b.R_Forearm, ch.rForearmX, 0, ch.rForearmZ);
    applyWorldOffsets(b.R_Hand, 0, 0, ch.rHandZ);
    applyWorldOffsets(b.R_Index_1, 0, 0, -ch.rIndexCurl);
    applyWorldOffsets(b.R_Middle_1, 0, 0, -ch.rMidCurl);
    applyWorldOffsets(b.R_Pinky_1, 0, 0, -ch.rPinkyCurl);
    applyWorldOffsets(b.R_Thumb_1, 0, 0, ch.rThumbSpread);

    applyWorldOffsets(b.L_Shoulder, 0, 0, ch.lShoulderZ);
    applyWorldOffsets(b.L_Bicep, ch.lBicepX, 0, ch.lBicepZ);
    applyWorldOffsets(b.L_Forearm, ch.lForearmX, 0, ch.lForearmZ);
    applyWorldOffsets(b.L_Hand, 0, 0, ch.lHandZ);
    applyWorldOffsets(b.L_Index_1, 0, 0, ch.lIndexCurl);
    applyWorldOffsets(b.L_Middle_1, 0, 0, ch.lMidCurl);
    applyWorldOffsets(b.L_Pinky_1, 0, 0, ch.lPinkyCurl);
    applyWorldOffsets(b.L_Thumb_1, 0, 0, ch.lThumbSpread);

    applyWorldOffsets(b.L_Thigh, ch.lThighX, 0, 0);
    applyWorldOffsets(b.R_Thigh, ch.rThighX, 0, 0);
    applyWorldOffsets(b.L_Shin, ch.lShinX, 0, 0);
    applyWorldOffsets(b.R_Shin, ch.rShinX, 0, 0);

    if (botRoot && baseBotY !== null) {
      botRoot.position.y = baseBotY + Math.sin(t * 2.1) * 0.01 + ch.hopY;
    }

    ledRing.rotation.z = t * 0.48;
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  return {
    setEmote(emote) {
      const next = BOT_EMOTES.includes(emote) ? emote : 'happy';
      currentEmote = next;
      emoteStartSec = performance.now() / 1000;
      let tex = visorCache.get(next);
      if (!tex) {
        tex = createVisorTexture(next);
        visorCache.set(next, tex);
      }
      sharedFaceMat.map = tex;
      sharedFaceMat.emissiveMap = tex;
      sharedFaceMat.emissiveIntensity = next === 'excited' || next === 'love' ? 1.9 : 1.75;
      sharedFaceMat.needsUpdate = true;
    },
    getEmote() {
      return currentEmote;
    },
    resetView() {
      camera.position.set(0.2, 0.2, 3.08);
      controls.target.set(0, -0.14, 0);
      controls.update();
    },
    resize,
    isReady() {
      return ready;
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dracoLoader.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handleCanvasMove);
      window.removeEventListener('pointermove', handleWindowMove);
      controls.dispose();
      visorCache.forEach((tex) => tex.dispose());
      visorCache.clear();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === containerEl) {
        containerEl.removeChild(renderer.domElement);
      }
    }
  };
}
