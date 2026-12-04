import React, { useEffect, useRef } from 'react';
import { createBloomPass, lerpColor } from '../../utils/canvasBloom';

interface CodeBouquetCanvasProps {
  onInteract?: () => void;
}

interface BouquetFlowerSpec {
  cx: number;
  cy: number;
  radius: number;
  rot: number;
  tiltY: number;
  palette: 'crimson' | 'pink' | 'ivory' | 'gold' | 'burgundy';
  depth: number;
}

interface StarMote {
  x: number;
  y: number;
  char: string;
  phase: number;
}

interface TapSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  color: string;
  life: number;
}

const DENSITY_CHARS = '@#$0*+=:.';

const BOUQUET_FLOWERS: BouquetFlowerSpec[] = [
  // Back / crown layer
  { cx: 0.48, cy: 0.17, radius: 0.13, rot: 0.2, tiltY: 0.88, palette: 'ivory', depth: 0.1 },
  { cx: 0.62, cy: 0.22, radius: 0.13, rot: -0.3, tiltY: 0.85, palette: 'gold', depth: 0.15 },
  { cx: 0.34, cy: 0.34, radius: 0.135, rot: 0.4, tiltY: 0.86, palette: 'gold', depth: 0.25 },
  { cx: 0.66, cy: 0.38, radius: 0.14, rot: -0.45, tiltY: 0.88, palette: 'burgundy', depth: 0.3 },
  // Center hero crimson lily
  { cx: 0.49, cy: 0.30, radius: 0.165, rot: 0.1, tiltY: 0.92, palette: 'crimson', depth: 0.55 },
  // Front vibrant lilies
  { cx: 0.30, cy: 0.53, radius: 0.13, rot: 0.55, tiltY: 0.85, palette: 'gold', depth: 0.65 },
  { cx: 0.40, cy: 0.46, radius: 0.165, rot: -0.25, tiltY: 0.92, palette: 'pink', depth: 0.85 },
  { cx: 0.61, cy: 0.48, radius: 0.165, rot: 0.32, tiltY: 0.92, palette: 'ivory', depth: 0.9 },
  { cx: 0.52, cy: 0.59, radius: 0.16, rot: 0.05, tiltY: 0.9, palette: 'ivory', depth: 0.95 },
];

/**
 * High-DPI volumetric 3D ASCII/Code Lily Bouquet centerpiece on deep dark void
 * (inspired by user's Reference 3: multi-colored code lilies + green code stems + stardust).
 */
export const CodeBouquetCanvas: React.FC<CodeBouquetCanvasProps> = ({
  onInteract,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({
    visible: true,
    rippleX: 0.5,
    rippleY: 0.45,
    rippleStrength: 0,
    sparks: [] as TapSpark[],
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bloom = createBloomPass(0.28);
    let animId = 0;
    let width = 0;
    let height = 0;

    // Static background stardust coordinates
    const stars: StarMote[] = Array.from({ length: 65 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 96) / 100,
      char: i % 3 === 0 ? '.' : i % 5 === 0 ? '*' : '·',
      phase: i * 0.45,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const palettes: Record<
      BouquetFlowerSpec['palette'],
      { hi: [number, number, number]; mid: [number, number, number]; lo: [number, number, number] }
    > = {
      crimson: { hi: [255, 224, 232], mid: [232, 48, 92], lo: [110, 14, 42] },
      pink: { hi: [255, 245, 248], mid: [248, 128, 178], lo: [152, 32, 86] },
      ivory: { hi: [255, 250, 245], mid: [236, 206, 178], lo: [148, 102, 74] },
      gold: { hi: [255, 248, 198], mid: [238, 188, 72], lo: [148, 86, 18] },
      burgundy: { hi: [248, 168, 198], mid: [168, 34, 86], lo: [78, 10, 36] },
    };

    const cLeafHi: [number, number, number] = [144, 248, 178];
    const cLeafLo: [number, number, number] = [28, 118, 62];

    const render = (nowMs: number) => {
      animId = requestAnimationFrame(render);
      const st = stateRef.current;
      if (!st.visible || width === 0 || height === 0) return;

      const t = nowMs * 0.001;
      st.rippleStrength *= 0.93;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle stardust field behind bouquet
      ctx.font = '500 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const tw = 0.2 + 0.35 * Math.sin(t * 2 + s.phase);
        ctx.fillStyle = `rgba(255, 214, 224, ${tw})`;
        ctx.fillText(s.char, s.x * width, s.y * height);
      }

      const colStep = width < 370 ? 5.2 : 6.0;
      const rowStep = width < 370 ? 7.0 : 8.0;
      const fontSize = width < 370 ? 7.1 : 8.2;
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

      // 1. Lush emerald green code stems & foliage fan at bottom
      const baseX = width * 0.5;
      const baseY = height * 0.92;
      const leafAngles = [-0.95, -0.68, -0.42, -0.18, 0.05, 0.25, 0.52, 0.78, 1.0];
      for (let li = 0; li < leafAngles.length; li++) {
        const ang = leafAngles[li];
        const len = height * (0.26 + (li % 3) * 0.045);
        const steps = Math.floor(len / rowStep);
        for (let s = 0; s <= steps; s++) {
          const u = s / Math.max(1, steps);
          const lx = baseX + Math.sin(ang) * u * len + Math.sin(t * 1.4 + li) * u * 2.5;
          const ly = baseY - Math.cos(ang * 0.85) * u * len;
          const halfW = Math.sin(u * Math.PI) * (li % 2 === 0 ? 12 : 7);
          const wCols = Math.max(0, Math.floor(halfW / colStep));
          for (let c = -wCols; c <= wCols; c++) {
            const ch = '$0ESS#/|'[Math.abs(s + c + li) % 8];
            const col = lerpColor(cLeafHi, cLeafLo, (1 - u) * 0.5 + (Math.abs(c) / Math.max(1, wCols)) * 0.5);
            ctx.globalAlpha = 0.78 + u * 0.2;
            ctx.fillStyle = col;
            ctx.fillText(ch, lx + c * colStep, ly);
          }
        }
      }

      // 2. Render each 3D ASCII lily in painter's order (back -> front)
      for (let fi = 0; fi < BOUQUET_FLOWERS.length; fi++) {
        const fl = BOUQUET_FLOWERS[fi];
        const sway = Math.sin(t * 1.3 + fi * 0.8) * 2.5;
        const fcx = fl.cx * width + sway;
        const fcy = fl.cy * height;
        const maxR = fl.radius * Math.min(width, height);
        const pal = palettes[fl.palette];

        const halfC = Math.ceil(maxR / colStep);
        const halfR = Math.ceil((maxR * fl.tiltY) / rowStep);

        for (let r = -halfR; r <= halfR; r++) {
          for (let c = -halfC; c <= halfC; c++) {
            const dx = c * colStep;
            const dy = (r * rowStep) / fl.tiltY;
            const dist = Math.hypot(dx, dy);
            if (dist > maxR) continue;

            const ang = Math.atan2(dy, dx) + fl.rot;
            // 6 sharply pointed lily petals (3 outer + 3 inner) with clear gaps
            const lobeA = Math.pow(Math.abs(Math.cos(3 * ang)), 1.65);
            const lobeB = Math.pow(Math.abs(Math.sin(3 * ang)), 1.65) * 0.88;
            const ridge = Math.max(lobeA, lobeB);
            const bound = maxR * (0.13 + 0.87 * ridge);

            if (dist <= bound) {
              const px = fcx + dx;
              const py = fcy + r * rowStep;

              // Touch ripple highlight
              const rDist = Math.hypot(px / width - st.rippleX, py / height - st.rippleY);
              const wave =
                st.rippleStrength > 0.04
                  ? Math.max(0, 1 - Math.abs(rDist - (0.5 - st.rippleStrength * 0.4)) * 5) *
                    st.rippleStrength
                  : 0;

              const radial = dist / Math.max(1, bound);
              const lum = Math.min(
                0.94,
                Math.max(0.06, ridge * 0.5 + (1 - radial) * 0.25 + fl.depth * 0.12 + wave * 0.4)
              );

              const glyphIdx = Math.min(
                DENSITY_CHARS.length - 1,
                Math.floor((1 - lum) * (DENSITY_CHARS.length - 1))
              );
              const ch = DENSITY_CHARS[glyphIdx];

              const col =
                lum > 0.72
                  ? lerpColor(pal.mid, pal.hi, (lum - 0.72) / 0.28)
                  : lerpColor(pal.lo, pal.mid, lum / 0.72);

              ctx.globalAlpha = 0.74 + lum * 0.22;
              ctx.fillStyle = col;
              ctx.fillText(ch, px, py);
            }
          }
        }

        // Golden glowing lily anthers at flower heart
        for (let a = 0; a < 5; a++) {
          const sa = (a / 5) * Math.PI * 2 + fl.rot;
          const sr = maxR * 0.16;
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = 'rgb(255, 234, 150)';
          ctx.fillText('*', fcx + Math.cos(sa) * sr, fcy + Math.sin(sa) * sr * fl.tiltY);
        }
      }

      // Tap sparks
      for (let i = st.sparks.length - 1; i >= 0; i--) {
        const sp = st.sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.04;
        sp.life -= 0.022;
        if (sp.life <= 0) {
          st.sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.fillText(sp.char, sp.x, sp.y);
      }

      ctx.globalAlpha = 1;
      bloom.apply(ctx, canvas, width, height, 0.32);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    stateRef.current.rippleX = x / rect.width;
    stateRef.current.rippleY = y / rect.height;
    stateRef.current.rippleStrength = 1.1;

    const chars = ['♥', '*', '$', '#', '+', '∞'];
    const colors = ['#FFD6E0', '#FFF8F3', '#E8C58A', '#FF7AA2'];
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.0 + Math.random() * 1.9;
      stateRef.current.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.7,
        char: chars[i % chars.length],
        color: colors[i % colors.length],
        life: 1,
      });
    }

    onInteract?.();
  };

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex h-[325px] w-full max-w-[360px] items-center justify-center sm:h-[420px] sm:max-w-[490px]"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleTap}
        aria-label="Букет цветов, написанный строчками кода"
        className="h-full w-full cursor-pointer"
      />
    </div>
  );
};
