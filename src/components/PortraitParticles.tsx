import React, { useEffect, useRef } from 'react';

interface PortraitParticlesProps {
  imageSrc: string;
}

interface DarkSpot {
  x: number;
  y: number;
}

interface PixelMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  bright: boolean;
}

const GRID_SIZE = 64;
const MOTE_COUNT = 4;
const MIN_FACE_CLEARANCE = 0.35;

export const PortraitParticles: React.FC<PortraitParticlesProps> = ({ imageSrc }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = GRID_SIZE;
    canvas.height = GRID_SIZE;
    ctx.imageSmoothingEnabled = false;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cancelled = false;
    let darkSpots: DarkSpot[] = [];
    let darkMask: Uint8Array | null = null;

    // Respaldo geométrico en el borde exterior negro lejos del rostro
    const buildFallbackRingSpots = (): DarkSpot[] => {
      const spots: DarkSpot[] = [];
      for (let y = 2; y < GRID_SIZE - 2; y++) {
        for (let x = 2; x < GRID_SIZE - 2; x++) {
          const dx = x / GRID_SIZE - 0.5;
          const dy = y / GRID_SIZE - 0.5;
          const dist = Math.hypot(dx, dy);
          if (dist >= MIN_FACE_CLEARANCE && dist <= 0.48 && y < GRID_SIZE * 0.72) {
            spots.push({ x, y });
          }
        }
      }
      return spots;
    };

    darkSpots = buildFallbackRingSpots();

    // Analizar la foto real para detectar solo la zona negra exterior lejos del rostro
    const probeImg = new Image();
    probeImg.referrerPolicy = 'no-referrer';
    probeImg.onload = () => {
      if (cancelled) return;
      try {
        const offscreen = document.createElement('canvas');
        offscreen.width = GRID_SIZE;
        offscreen.height = GRID_SIZE;
        const offCtx = offscreen.getContext('2d');
        if (!offCtx) return;

        const iw = probeImg.naturalWidth || GRID_SIZE;
        const ih = probeImg.naturalHeight || GRID_SIZE;
        const scale = Math.max(GRID_SIZE / iw, GRID_SIZE / ih);
        const drawW = iw * scale;
        const drawH = ih * scale;
        const drawX = (GRID_SIZE - drawW) / 2;
        const drawY = 0;

        offCtx.drawImage(probeImg, drawX, drawY, drawW, drawH);
        const imgData = offCtx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;

        const rawDark = new Uint8Array(GRID_SIZE * GRID_SIZE);
        for (let y = 1; y < GRID_SIZE - 1; y++) {
          for (let x = 1; x < GRID_SIZE - 1; x++) {
            const dx = x / GRID_SIZE - 0.5;
            const dy = y / GRID_SIZE - 0.5;
            const dist = Math.hypot(dx, dy);
            if (dist < MIN_FACE_CLEARANCE || dist > 0.48) continue;

            const idx = (y * GRID_SIZE + x) * 4;
            const luma =
              0.299 * imgData[idx] +
              0.587 * imgData[idx + 1] +
              0.114 * imgData[idx + 2];

            if (luma < 20) {
              rawDark[y * GRID_SIZE + x] = 1;
            }
          }
        }

        // Erosión de margen (2 px) para alejar aún más las partículas del contorno del rostro/cabeza
        const detected: DarkSpot[] = [];
        const mask = new Uint8Array(GRID_SIZE * GRID_SIZE);
        const margin = 2;

        for (let y = margin; y < GRID_SIZE - margin; y++) {
          for (let x = margin; x < GRID_SIZE - margin; x++) {
            if (rawDark[y * GRID_SIZE + x] === 0) continue;

            let clear = true;
            for (let oy = -margin; oy <= margin && clear; oy++) {
              for (let ox = -margin; ox <= margin; ox++) {
                if (rawDark[(y + oy) * GRID_SIZE + (x + ox)] === 0) {
                  clear = false;
                  break;
                }
              }
            }

            if (clear) {
              detected.push({ x, y });
              mask[y * GRID_SIZE + x] = 1;
            }
          }
        }

        if (detected.length >= 10) {
          darkSpots = detected;
          darkMask = mask;
        }
      } catch {
        // Mantiene respaldo si el canvas no permite lectura de píxeles
      }
    };
    probeImg.src = imageSrc;

    const spawnMote = (): PixelMote => {
      const spot =
        darkSpots[Math.floor(Math.random() * darkSpots.length)] ?? {
          x: GRID_SIZE * 0.14,
          y: GRID_SIZE * 0.2,
        };

      const dx = spot.x - GRID_SIZE / 2;
      const dy = spot.y - GRID_SIZE / 2;
      const len = Math.hypot(dx, dy) || 1;

      return {
        x: spot.x,
        y: spot.y,
        vx: (dx / len) * (0.9 + Math.random() * 1.1),
        vy: (dy / len) * (0.8 + Math.random() * 1.0) - (0.3 + Math.random() * 0.6),
        life: 0,
        maxLife: 1.4 + Math.random() * 1.5,
        bright: Math.random() > 0.6,
      };
    };

    const motes: PixelMote[] = Array.from({ length: MOTE_COUNT }, () => {
      const m = spawnMote();
      m.life = Math.random() * m.maxLife;
      return m;
    });

    const renderMotes = (dt: number, staticOnly: boolean) => {
      ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!staticOnly) {
          m.life += dt;
          if (m.life >= m.maxLife) {
            motes[i] = spawnMote();
            continue;
          }
          m.x += m.vx * dt;
          m.y += m.vy * dt;
        }

        const px = Math.floor(m.x);
        const py = Math.floor(m.y);
        if (px < 0 || px >= GRID_SIZE || py < 0 || py >= GRID_SIZE) continue;

        const dist = Math.hypot(px / GRID_SIZE - 0.5, py / GRID_SIZE - 0.5);
        if (dist < MIN_FACE_CLEARANCE) continue;
        if (darkMask && darkMask[py * GRID_SIZE + px] === 0) continue;

        const lifeRatio = m.life / m.maxLife;
        const alpha =
          lifeRatio < 0.2
            ? (lifeRatio / 0.2) * 0.8
            : Math.max(0, (1 - (lifeRatio - 0.2) / 0.8) * 0.8);

        ctx.fillStyle = m.bright
          ? `rgba(125, 211, 252, ${alpha.toFixed(2)})`
          : `rgba(56, 189, 248, ${(alpha * 0.72).toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
      }
    };

    if (prefersReducedMotion) {
      renderMotes(0, true);
      return () => {
        cancelled = true;
      };
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      renderMotes(dt, false);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [imageSrc]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
