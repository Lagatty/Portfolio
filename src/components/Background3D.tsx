import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

export const BACKGROUND_FBX_PATH = './Quest2_lowpoly.fbx';

// Tamaño de cada "píxel" en pantalla para el renderizado estilo Pixel Art
const PIXEL_SCALE = 4;
const PARTICLE_COUNT = 240;

const FALLBACK_PIXEL_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

// Paleta progresiva sincronizada con el fade inferior
const TONE_STOPS: { at: number; r: number; g: number; b: number }[] = [
  { at: 0.0, r: 0.22, g: 0.74, b: 0.97 },  // Cian celeste
  { at: 0.33, r: 0.23, g: 0.51, b: 0.96 }, // Azul cobalto
  { at: 0.68, r: 0.55, g: 0.36, b: 0.96 }, // Violeta / Índigo
  { at: 1.0, r: 0.08, g: 0.72, b: 0.65 },  // Verde azulado
];

// Reusable math helpers outside render loop (zero GC)
const _tempVec = new THREE.Vector3();

function sampleToneRGB(progress: number, out: { r: number; g: number; b: number }): void {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < TONE_STOPS.length - 1; i++) {
    const start = TONE_STOPS[i];
    const end = TONE_STOPS[i + 1];
    if (clamped >= start.at && clamped <= end.at) {
      const t = (clamped - start.at) / Math.max(0.0001, end.at - start.at);
      out.r = start.r + (end.r - start.r) * t;
      out.g = start.g + (end.g - start.g) * t;
      out.b = start.b + (end.b - start.b) * t;
      return;
    }
  }
  const last = TONE_STOPS[TONE_STOPS.length - 1];
  out.r = last.r;
  out.g = last.g;
  out.b = last.b;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createToonGradientTexture(): THREE.DataTexture {
  const steps = new Uint8Array([42, 110, 188, 255]);
  const gradientMap = new THREE.DataTexture(steps, 4, 1, THREE.RedFormat);
  gradientMap.minFilter = THREE.NearestFilter;
  gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.generateMipmaps = false;
  gradientMap.needsUpdate = true;
  return gradientMap;
}

function extractEdgeAnchors(root: THREE.Object3D, maxAnchors = 360): Float32Array {
  root.updateMatrixWorld(true);
  const collected: number[] = [];

  root.traverse((child) => {
    if (!(child instanceof THREE.LineSegments)) return;
    const posAttr = child.geometry?.getAttribute('position');
    if (!posAttr) return;

    const totalVerts = posAttr.count;
    const stride = Math.max(1, Math.floor(totalVerts / 120));
    for (let i = 0; i < totalVerts; i += stride) {
      _tempVec.fromBufferAttribute(posAttr, i);
      child.localToWorld(_tempVec);
      root.worldToLocal(_tempVec);
      collected.push(_tempVec.x, _tempVec.y, _tempVec.z);
    }
  });

  if (collected.length === 0) {
    // Fallback spherical shell anchors
    for (let i = 0; i < 64; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 64);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      collected.push(
        Math.sin(phi) * Math.cos(theta) * 1.1,
        Math.cos(phi) * 0.85,
        Math.sin(phi) * Math.sin(theta) * 1.1,
      );
    }
  }

  const totalFound = collected.length / 3;
  if (totalFound <= maxAnchors) {
    return new Float32Array(collected);
  }

  const sampled = new Float32Array(maxAnchors * 3);
  const step = totalFound / maxAnchors;
  for (let i = 0; i < maxAnchors; i++) {
    const idx = Math.floor(i * step) * 3;
    sampled[i * 3] = collected[idx];
    sampled[i * 3 + 1] = collected[idx + 1];
    sampled[i * 3 + 2] = collected[idx + 2];
  }
  return sampled;
}

function createProceduralFallbackGroup(gradientMap: THREE.DataTexture): {
  group: THREE.Group;
  anchors: Float32Array;
} {
  const group = new THREE.Group();

  const shellToonMat = new THREE.MeshToonMaterial({
    color: 0x475569,
    gradientMap,
  });

  const accentToonMat = new THREE.MeshToonMaterial({
    color: 0x0ea5e9,
    gradientMap,
  });

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
  });

  const coreGeo = new THREE.IcosahedronGeometry(0.74, 0);
  const coreMesh = new THREE.Mesh(coreGeo, shellToonMat);
  coreMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo, 15), edgeLineMat));
  group.add(coreMesh);

  const ringGeo = new THREE.TorusGeometry(1.38, 0.06, 8, 24);
  const ringMesh = new THREE.Mesh(ringGeo, accentToonMat);
  ringMesh.rotation.y = Math.PI * 0.35;
  ringMesh.rotation.x = Math.PI * 0.22;
  ringMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(ringGeo, 20), edgeLineMat));
  group.add(ringMesh);

  const anchors = extractEdgeAnchors(group);
  return { group, anchors };
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.LineSegments ||
      child instanceof THREE.Points
    ) {
      child.geometry?.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of materials) {
        if (!mat) continue;
        for (const [key, value] of Object.entries(mat)) {
          if (key !== 'gradientMap' && value instanceof THREE.Texture) {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

function styleQuestPixelToon(
  model: THREE.Group,
  gradientMap: THREE.DataTexture,
): { wrapper: THREE.Group; anchors: Float32Array } {
  const primaryShellMat = new THREE.MeshToonMaterial({
    color: 0x64748b,
    gradientMap,
  });

  const secondaryStrapMat = new THREE.MeshToonMaterial({
    color: 0x1e293b,
    gradientMap,
  });

  const cyanAccentMat = new THREE.MeshToonMaterial({
    color: 0x0ea5e9,
    gradientMap,
  });

  const outlineEdgeMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.52,
  });

  let meshIndex = 0;
  model.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;

    const oldMats = Array.isArray(child.material) ? child.material : [child.material];
    for (const mat of oldMats) {
      if (!mat) continue;
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture) {
          value.dispose();
        }
      }
      mat.dispose();
    }

    const name = child.name.toLowerCase();
    if (name.includes('lens') || name.includes('ring') || name.includes('button')) {
      child.material = cyanAccentMat;
    } else if (name.includes('strap') || name.includes('band') || meshIndex % 2 === 1) {
      child.material = secondaryStrapMat;
    } else {
      child.material = primaryShellMat;
    }
    meshIndex += 1;

    if (child.geometry) {
      const edgesGeo = new THREE.EdgesGeometry(child.geometry, 22);
      const edges = new THREE.LineSegments(edgesGeo, outlineEdgeMat);
      edges.renderOrder = 1;
      child.add(edges);
    }
  });

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const normalizedScale = 3.05 / maxDim;

  model.position.sub(center);

  const wrapper = new THREE.Group();
  wrapper.add(model);
  wrapper.scale.setScalar(normalizedScale);

  const anchors = extractEdgeAnchors(wrapper);
  return { wrapper, anchors };
}

export const Background3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const applyPixelatedSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const renderW = Math.max(160, Math.floor(w / PIXEL_SCALE));
      const renderH = Math.max(120, Math.floor(h / PIXEL_SCALE));
      renderer.setPixelRatio(1);
      renderer.setSize(renderW, renderH, false);
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    applyPixelatedSize();

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.imageRendering = 'pixelated';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const gradientMap = createToonGradientTexture();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.1, 6.2);

    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.3);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.25);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const pivot = new THREE.Group();
    const updatePivotPosition = () => {
      const isDesktop = window.innerWidth >= 1024;
      pivot.position.x = isDesktop ? 1.8 : 0;
      pivot.position.y = isDesktop ? 0.05 : -0.15;
    };
    updatePivotPosition();
    scene.add(pivot);

    const fallback = createProceduralFallbackGroup(gradientMap);
    let activeModel: THREE.Object3D = fallback.group;
    let edgeAnchors = fallback.anchors;
    pivot.add(activeModel);

    // Sistema de partículas emitidas desde los bordes de las gafas (con vórtice al rotar)
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
    const particleColors = new Float32Array(PARTICLE_COUNT * 3);
    const particleVel = new Float32Array(PARTICLE_COUNT * 3);
    const particleAge = new Float32Array(PARTICLE_COUNT);
    const particleMaxAge = new Float32Array(PARTICLE_COUNT);
    const particleBright = new Uint8Array(PARTICLE_COUNT);

    const respawnParticle = (index: number, vortexBoost: number, swirlDir: number) => {
      const anchorCount = Math.max(1, edgeAnchors.length / 3);
      const anchorIdx = Math.floor(Math.random() * anchorCount) * 3;
      const ax = edgeAnchors[anchorIdx];
      const ay = edgeAnchors[anchorIdx + 1];
      const az = edgeAnchors[anchorIdx + 2];

      particlePositions[index * 3] = ax;
      particlePositions[index * 3 + 1] = ay;
      particlePositions[index * 3 + 2] = az;

      // Dirección radial hacia afuera desde el centro del modelo
      const rLen = Math.hypot(ax, ay, az) || 1;
      const nx = ax / rLen;
      const ny = ay / rLen;
      const nz = az / rLen;

      // Vector tangencial para el efecto de vórtice alrededor del eje de rotación
      const tx = -nz * swirlDir;
      const tz = nx * swirlDir;

      const radialSpeed = 0.16 + Math.random() * 0.24 + vortexBoost * 0.45;
      const swirlSpeed = 0.18 + vortexBoost * 1.85;

      particleVel[index * 3] = nx * radialSpeed + tx * swirlSpeed + (Math.random() - 0.5) * 0.12;
      particleVel[index * 3 + 1] =
        ny * radialSpeed * 0.65 + 0.12 + vortexBoost * (0.25 + Math.random() * 0.35);
      particleVel[index * 3 + 2] = nz * radialSpeed + tz * swirlSpeed + (Math.random() - 0.5) * 0.12;

      particleAge[index] = 0;
      particleMaxAge[index] = 0.8 + Math.random() * 1.1;
      particleBright[index] = Math.random() > 0.65 ? 1 : 0;
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      respawnParticle(i, 0, 1);
      particleAge[i] = Math.random() * particleMaxAge[i];
    }

    const particlesGeometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(particlePositions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const colAttr = new THREE.BufferAttribute(particleColors, 3);
    colAttr.setUsage(THREE.DynamicDrawUsage);
    particlesGeometry.setAttribute('position', posAttr);
    particlesGeometry.setAttribute('color', colAttr);

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.085,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const edgeParticles = new THREE.Points(particlesGeometry, particlesMaterial);
    edgeParticles.frustumCulled = false;
    pivot.add(edgeParticles);

    let disposed = false;

    const loadingManager = new THREE.LoadingManager();
    loadingManager.setURLModifier((url) => {
      if (/\.(png|jpe?g|tga|bmp|webp)$/i.test(url)) {
        return FALLBACK_PIXEL_DATA_URL;
      }
      return url;
    });

    const fbxLoader = new FBXLoader(loadingManager);
    fbxLoader.load(
      BACKGROUND_FBX_PATH,
      (fbxGroup) => {
        if (disposed) {
          disposeObject3D(fbxGroup);
          return;
        }

        const styled = styleQuestPixelToon(fbxGroup, gradientMap);
        pivot.remove(activeModel);
        disposeObject3D(activeModel);
        activeModel = styled.wrapper;
        edgeAnchors = styled.anchors;
        pivot.add(activeModel);

        // Reubicar partículas a los bordes reales del modelo Quest 2
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          respawnParticle(i, 0, 1);
          particleAge[i] = Math.random() * particleMaxAge[i];
        }

        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      },
      undefined,
      () => {
        // Mantiene el fallback si no está disponible el FBX
      },
    );

    let targetRotY = -0.55;
    let targetRotX = 0.18;
    let targetPosY = pivot.position.y;
    let scrollProgress = 0;
    let smoothProgress = 0;
    let lastScrollY = window.scrollY;
    let vortexEnergy = 0;
    let swirlDirection = 1;
    const toneRGB = { r: 0.22, g: 0.74, b: 0.97 };

    const computeScrollTargets = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;

      scrollProgress = THREE.MathUtils.clamp(currentY / maxScroll, 0, 1);
      targetRotY = -0.55 + scrollProgress * Math.PI * 2.4;
      targetRotX = 0.18 + Math.sin(scrollProgress * Math.PI * 1.5) * 0.38;
      const baseY = window.innerWidth >= 1024 ? 0.05 : -0.15;
      targetPosY = baseY + (0.5 - scrollProgress) * 0.45;

      if (Math.abs(deltaY) > 0.5) {
        swirlDirection = deltaY >= 0 ? 1 : -1;
        vortexEnergy = Math.min(2.2, vortexEnergy + Math.abs(deltaY) * 0.015);
      }
    };

    computeScrollTargets();
    smoothProgress = scrollProgress;

    const handleScroll = () => {
      computeScrollTargets();
    };

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      applyPixelatedSize();
      updatePivotPosition();
      computeScrollTargets();
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    if (prefersReducedMotion) {
      sampleToneRGB(scrollProgress, toneRGB);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const visible = i < 65 ? 1 : 0;
        particleColors[i * 3] = toneRGB.r * visible * 0.65;
        particleColors[i * 3 + 1] = toneRGB.g * visible * 0.65;
        particleColors[i * 3 + 2] = toneRGB.b * visible * 0.65;
      }
      colAttr.needsUpdate = true;
      pivot.rotation.set(targetRotX, targetRotY, 0.06);
      renderer.render(scene, camera);
      return () => {
        disposed = true;
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        disposeObject3D(pivot);
        gradientMap.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    let frameId = 0;
    let idleTime = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      idleTime += dt;

      const prevRotY = pivot.rotation.y;
      const gentleDrift = idleTime * 0.12;
      pivot.rotation.y = THREE.MathUtils.damp(
        pivot.rotation.y,
        targetRotY + gentleDrift,
        4.5,
        dt,
      );
      pivot.rotation.x = THREE.MathUtils.damp(pivot.rotation.x, targetRotX, 4.5, dt);
      pivot.rotation.z = THREE.MathUtils.damp(
        pivot.rotation.z,
        Math.sin(idleTime * 0.4) * 0.07,
        3.5,
        dt,
      );
      pivot.position.y = THREE.MathUtils.damp(pivot.position.y, targetPosY, 4.5, dt);

      // Medimos también la rotación real del modelo para mantener el vórtice vivo mientras gira
      const angularSpeed = Math.abs(pivot.rotation.y - prevRotY) / Math.max(0.001, dt);
      vortexEnergy = Math.max(vortexEnergy * Math.exp(-dt * 2.8), Math.min(2.0, angularSpeed * 0.55));
      const vortexIntensity = THREE.MathUtils.clamp(vortexEnergy / 1.5, 0, 1);

      smoothProgress += (scrollProgress - smoothProgress) * Math.min(1, dt * 6);
      sampleToneRGB(smoothProgress, toneRGB);

      // En reposo solo ~32% de las partículas están activas; al rotar en scroll se activa el 100% en vórtice
      const activeLimit = Math.floor(
        PARTICLE_COUNT * (0.32 + vortexIntensity * 0.68),
      );
      const swirlAngular = (0.35 + vortexIntensity * 3.8) * swirlDirection;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        if (i >= activeLimit) {
          particleColors[i3] = 0;
          particleColors[i3 + 1] = 0;
          particleColors[i3 + 2] = 0;
          continue;
        }

        particleAge[i] += dt * (1 + vortexIntensity * 0.85);
        if (particleAge[i] >= particleMaxAge[i]) {
          respawnParticle(i, vortexIntensity, swirlDirection);
        }

        const lifeRatio = particleAge[i] / particleMaxAge[i];

        // Fuerza centrífuga + giro espiral (vórtice) alrededor del eje Y del modelo
        const px = particlePositions[i3];
        const py = particlePositions[i3 + 1];
        const pz = particlePositions[i3 + 2];

        const radialDist = Math.hypot(px, pz) || 0.001;
        const tangentX = -pz / radialDist;
        const tangentZ = px / radialDist;

        const vx = particleVel[i3] + tangentX * swirlAngular * dt * 1.4;
        const vy = particleVel[i3 + 1] + vortexIntensity * 0.25 * dt;
        const vz = particleVel[i3 + 2] + tangentZ * swirlAngular * dt * 1.4;

        particleVel[i3] = vx;
        particleVel[i3 + 1] = vy;
        particleVel[i3 + 2] = vz;

        particlePositions[i3] = px + vx * dt;
        particlePositions[i3 + 1] = py + vy * dt;
        particlePositions[i3 + 2] = pz + vz * dt;

        // Curva de brillo pixel-toon (sube rápido al nacer y se apaga gradualmente)
        const fade = lifeRatio < 0.15 ? lifeRatio / 0.15 : 1 - (lifeRatio - 0.15) / 0.85;
        const brightness = Math.max(0, fade) * (particleBright[i] ? 1.15 : 0.78);

        particleColors[i3] = Math.min(1, toneRGB.r * brightness);
        particleColors[i3 + 1] = Math.min(1, toneRGB.g * brightness);
        particleColors[i3 + 2] = Math.min(1, toneRGB.b * brightness);
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      disposeObject3D(pivot);
      gradientMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-60"
    />
  );
};
