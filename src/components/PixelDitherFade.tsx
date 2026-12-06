import React, { useEffect, useRef } from 'react';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  bright: boolean;
}

const PIXEL_SIZE = 4;

// Matriz Bayer 4x4 para tramado Pixel Art auténtico
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Paleta progresiva según el avance del scroll (0 -> 1)
const TONE_STOPS: { at: number; color: RGB }[] = [
  { at: 0.0, color: { r: 56, g: 189, b: 248 } },  // Cian celeste (Hero)
  { at: 0.33, color: { r: 59, g: 130, b: 246 } }, // Azul cobalto (Sobre mí / Habilidades)
  { at: 0.68, color: { r: 139, g: 92, b: 246 } }, // Violeta / Índigo (Proyectos)
  { at: 1.0, color: { r: 20, g: 184, b: 166 } },  // Verde azulado (Contacto / Footer)
];

function interpolateTone(progress: number): RGB {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < TONE_STOPS.length - 1; i++) {
    const start = TONE_STOPS[i];
    const end = TONE_STOPS[i + 1];
    if (clamped >= start.at && clamped <= end.at) {
      const t = (clamped - start.at) / Math.max(0.0001, end.at - start.at);
      return {
        r: Math.round(start.color.r + (end.color.r - start.color.r) * t),
        g: Math.round(start.color.g + (end.color.g - start.color.g) * t),
        b: Math.round(start.color.b + (end.color.b - start.color.b) * t),
      };
    }
  }
  return TONE_STOPS[TONE_STOPS.length - 1].color;
}

export const PixelDitherFade: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cols = 0;
    let rows = 0;
    let scrollProgress = 0;
    let smoothProgress = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let particles: PixelParticle[] = [];

    const spawnParticle = (boosted: boolean): PixelParticle => {
      return {
        x: Math.random() * cols,
        y: rows - 1 - Math.random() * (boosted ? 2.5 : 1.5),
        vx: (Math.random() - 0.5) * 3.5,
        vy: -(boosted ? 6 + Math.random() * 8 : 2.5 + Math.random() * 4.5),
        life: 0,
        maxLife: boosted ? 0.65 + Math.random() * 0.6 : 0.9 + Math.random() * 1.1,
        size: Math.random() > 0.82 ? 2 : 1,
        bright: Math.random() > 0.68,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cols = Math.max(40, Math.ceil(rect.width / PIXEL_SIZE));
      rows = Math.max(10, Math.ceil(rect.height / PIXEL_SIZE));
      canvas.width = cols;
      canvas.height = rows;
      ctx.imageSmoothingEnabled = false;

      if (particles.length === 0) {
        const initialCount = Math.min(64, Math.max(24, Math.floor(cols / 6)));
        particles = Array.from({ length: initialCount }, () => {
          const p = spawnParticle(false);
          p.life = Math.random() * p.maxLife;
          p.y = rows * (0.25 + Math.random() * 0.72);
          return p;
        });
      }
    };

    const updateScrollTarget = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      scrollProgress = Math.max(0, Math.min(1, currentY / maxScroll));

      if (delta > 0 && !prefersReducedMotion) {
        scrollVelocity = Math.min(1.6, scrollVelocity + delta * 0.012);
        const burstCount = Math.min(6, Math.max(1, Math.floor(delta / 18)));
        for (let i = 0; i < burstCount; i++) {
          if (particles.length < 110) {
            particles.push(spawnParticle(true));
          }
        }
      }
    };

    const drawFrame = (timeSec: number, dt: number) => {
      ctx.clearRect(0, 0, cols, rows);

      smoothProgress += (scrollProgress - smoothProgress) * Math.min(1, dt * 6);
      const tone = interpolateTone(smoothProgress);

      // 1. Base dithered pixel fade + color tone ramp
      for (let y = 0; y < rows; y++) {
        const ny = y / Math.max(1, rows - 1); // 0 arriba -> 1 abajo
        for (let x = 0; x < cols; x++) {
          const wave = Math.sin(x * 0.14 + timeSec * 1.1) * 0.055;
          const bayerThreshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;

          // Capa oscura de base (#06090F)
          const baseDensity = Math.pow(Math.max(0, ny + wave * 0.6), 1.45);
          if (baseDensity > bayerThreshold) {
            ctx.fillStyle = '#06090F';
            ctx.fillRect(x, y, 1, 1);
          }

          // Capa de matiz pixelado progresivo
          const tintDensity = Math.pow(Math.max(0, ny - 0.12 + wave), 1.35) * 0.72;
          if (tintDensity > bayerThreshold) {
            const alpha = ny > 0.75 ? 0.32 : 0.22;
            ctx.fillStyle = `rgba(${tone.r}, ${tone.g}, ${tone.b}, ${alpha})`;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }

      if (prefersReducedMotion) return;

      // 2. Partículas pixel-art ascendentes reactivas al scroll
      scrollVelocity *= Math.exp(-dt * 4.5);
      const targetAmbient = Math.min(68, Math.max(26, Math.floor(cols / 6)));

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y < -1) {
          if (particles.length <= targetAmbient) {
            particles[i] = spawnParticle(false);
          } else {
            particles.splice(i, 1);
          }
          continue;
        }

        const speedBoost = 1 + scrollVelocity * 1.9;
        p.x += (p.vx + Math.sin(timeSec * 2 + i) * 0.8) * dt;
        p.y += p.vy * speedBoost * dt;

        if (p.x < 0) p.x += cols;
        if (p.x >= cols) p.x -= cols;

        const lifeRatio = p.life / p.maxLife;
        const fadeStep =
          lifeRatio < 0.25 ? 0.85 : lifeRatio < 0.65 ? 0.6 : 0.3;

        const px = Math.floor(p.x);
        const py = Math.floor(p.y);

        if (p.bright) {
          const mixR = Math.min(255, tone.r + 75);
          const mixG = Math.min(255, tone.g + 75);
          const mixB = Math.min(255, tone.b + 75);
          ctx.fillStyle = `rgba(${mixR}, ${mixG}, ${mixB}, ${fadeStep})`;
        } else {
          ctx.fillStyle = `rgba(${tone.r}, ${tone.g}, ${tone.b}, ${fadeStep})`;
        }
        ctx.fillRect(px, py, p.size, p.size);
      }
    };

    resize();
    updateScrollTarget();
    smoothProgress = scrollProgress;

    if (prefersReducedMotion) {
      drawFrame(0, 0.016);
      const onResizeStatic = () => {
        resize();
        drawFrame(0, 0.016);
      };
      window.addEventListener('resize', onResizeStatic);
      return () => {
        window.removeEventListener('resize', onResizeStatic);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const loop = (now: number) => {
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame((now - startTime) / 1000, dt);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-11 overflow-hidden sm:h-20"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
};
