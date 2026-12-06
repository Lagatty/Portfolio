import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const BACKGROUND_FBX_PATH = './Quest2_lowpoly.fbx';

const FALLBACK_PIXEL_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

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

function createProceduralFallbackGroup(): THREE.Group {
  const group = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.88,
    roughness: 0.24,
  });

  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.45,
    roughness: 0.58,
  });

  const cyanAccentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.3,
    roughness: 0.25,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
  });

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });

  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 0), slateMat);
  group.add(coreMesh);

  const cageMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.86, 1), wireMat);
  group.add(cageMesh);

  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.026, 16, 72),
    titaniumMat,
  );
  ringMesh.rotation.y = Math.PI * 0.35;
  ringMesh.rotation.x = Math.PI * 0.22;
  group.add(ringMesh);

  const innerRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.012, 12, 64),
    cyanAccentMat,
  );
  innerRingMesh.rotation.x = Math.PI * 0.5;
  group.add(innerRingMesh);

  return group;
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry?.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of materials) {
        if (!mat) continue;
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture) {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

function styleQuestFbxModel(model: THREE.Group): THREE.Group {
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x162033,
    metalness: 0.72,
    roughness: 0.32,
    envMapIntensity: 1.2,
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.5,
    roughness: 0.52,
    envMapIntensity: 1.0,
  });

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.3,
  });

  let meshIndex = 0;
  model.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;

    // Clean up auto-parsed materials/textures from external absolute paths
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

    child.material = meshIndex % 2 === 0 ? bodyMat : secondaryMat;
    meshIndex += 1;

    if (child.geometry) {
      const edgesGeo = new THREE.EdgesGeometry(child.geometry, 20);
      const edges = new THREE.LineSegments(edgesGeo, edgeLineMat);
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
  const normalizedScale = 2.9 / maxDim;

  model.position.sub(center);

  const wrapper = new THREE.Group();
  wrapper.add(model);
  wrapper.scale.setScalar(normalizedScale);
  return wrapper;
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
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.1, 6.2);

    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x090d16, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.9);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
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

    let activeModel: THREE.Object3D = createProceduralFallbackGroup();
    pivot.add(activeModel);

    let disposed = false;

    // Prevent 404 requests for external textures embedded as local Windows paths in the FBX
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

        const styledWrapper = styleQuestFbxModel(fbxGroup);
        pivot.remove(activeModel);
        disposeObject3D(activeModel);
        activeModel = styledWrapper;
        pivot.add(activeModel);

        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      },
      undefined,
      () => {
        // Keep procedural fallback active if FBX fails to load
      },
    );

    let targetRotY = -0.55;
    let targetRotX = 0.18;
    let targetPosY = pivot.position.y;

    const computeScrollTargets = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      targetRotY = -0.55 + progress * Math.PI * 2.4;
      targetRotX = 0.18 + Math.sin(progress * Math.PI * 1.5) * 0.38;
      const baseY = window.innerWidth >= 1024 ? 0.05 : -0.15;
      targetPosY = baseY + (0.5 - progress) * 0.45;
    };

    computeScrollTargets();

    const handleScroll = () => {
      computeScrollTargets();
    };

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      updatePivotPosition();
      computeScrollTargets();
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    if (prefersReducedMotion) {
      pivot.rotation.set(targetRotX, targetRotY, 0.06);
      renderer.render(scene, camera);
      return () => {
        disposed = true;
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
        disposeObject3D(pivot);
        envTexture.dispose();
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
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      idleTime += dt;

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
      envTexture.dispose();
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
      className="pointer-events-none fixed inset-0 z-0 opacity-50"
    />
  );
};
