import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { createBloomPass, lerpColor } from '../../utils/canvasBloom';

export type CodeFlowerSpecies =
  | 'sunflower'
  | 'spiderLily'
  | 'pinkLily'
  | 'crimsonRose'
  | 'moonLotus'
  | 'goldBlossom';

export interface CodeFlowerCanvasProps {
  species: CodeFlowerSpecies;
  codeSnippet: string;
  isBloomed: boolean;
  onBloom?: () => void;
  compact?: boolean;
  frameless?: boolean;
  swayDelay?: number;
}

interface FloatingGlyph {
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  color: string;
  life: number;
}

const SPECIES_LABELS: Record<CodeFlowerSpecies, string> = {
  sunflower: 'Солнечный код-цветок',
  spiderLily: 'Алая лилия из строк',
  pinkLily: 'Нежная лилия из кода',
  crimsonRose: 'Малиновая роза',
  moonLotus: 'Лунный лотос',
  goldBlossom: 'Золотой первоцвет',
};

const GLYPH_DENSITY = '@#$0*+=:.';
const TEXT_STREAM = 'asyaloveforever*+#:0$';

/**
 * Renders a flower literally built out of glowing code / ASCII characters on dark void.
 * Supports interactive bloom/furl physics and bursting glowing ASCII petals on tap.
 */
export const CodeFlowerCanvas: React.FC<CodeFlowerCanvasProps> = ({
  species,
  codeSnippet,
  isBloomed,
  onBloom,
  compact = false,
  frameless = false,
  swayDelay = 0,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tapCount, setTapCount] = useState(0);

  const animStateRef = useRef({
    bloom: isBloomed ? 1 : 0.56,
    targetBloom: isBloomed ? 1 : 0.56,
    pulse: 0,
    visible: true,
    bursts: [] as FloatingGlyph[],
  });

  useEffect(() => {
    animStateRef.current.targetBloom = isBloomed ? 1 : 0.56;
  }, [isBloomed]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        animStateRef.current.visible = entry.isIntersecting;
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

    const bloomPass = createBloomPass(0.32);
    let animId = 0;
    let width = 0;
    let height = 0;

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

    const cGreenBright: [number, number, number] = [134, 247, 178];
    const cGreenDeep: [number, number, number] = [34, 128, 74];
    const cGoldBright: [number, number, number] = [255, 245, 178];
    const cGoldWarm: [number, number, number] = [255, 198, 54];
    const cAmberDeep: [number, number, number] = [196, 102, 16];
    const cMilk: [number, number, number] = [255, 248, 243];
    const cPink: [number, number, number] = [255, 214, 224];
    const cCrimson: [number, number, number] = [217, 75, 118];
    const cBurgundy: [number, number, number] = [111, 24, 61];
    const cRedFlame: [number, number, number] = [255, 58, 94];
    const cCoral: [number, number, number] = [255, 148, 86];

    const render = (nowMs: number) => {
      animId = requestAnimationFrame(render);
      const st = animStateRef.current;
      if (!st.visible || width === 0 || height === 0) return;

      const t = nowMs * 0.001 + swayDelay;
      st.bloom += (st.targetBloom - st.bloom) * 0.12;
      st.pulse *= 0.92;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const headY = height * 0.39;
      const swayX = Math.sin(t * 1.45) * 3.5;

      const colStep = compact ? 5.6 : 6.4;
      const rowStep = compact ? 7.6 : 8.6;
      const fontSize = compact ? 7.4 : 8.5;
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const drawChar = (x: number, y: number, ch: string, color: string, alpha = 1) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = color;
        ctx.fillText(ch, x, y);
      };

      const drawBotanicalStemAndLeaf = (stemTopY: number, leafSide: number, leafScale = 1) => {
        const stemBaseY = height * 0.93;
        const rows = Math.floor((stemBaseY - stemTopY) / rowStep);
        for (let i = 0; i <= rows; i++) {
          const frac = i / Math.max(1, rows);
          const sy = stemTopY + i * rowStep;
          const sx = cx + swayX * (1 - frac) + Math.sin(frac * 2.4) * 2.5;
          const leafChar = i % 2 === 0 ? '0' : '$';
          drawChar(sx - colStep * 0.45, sy, leafChar, lerpColor(cGreenBright, cGreenDeep, frac * 0.6), 0.9);
          drawChar(sx + colStep * 0.45, sy, i % 3 === 0 ? '#' : 'S', lerpColor(cGreenBright, cGreenDeep, frac * 0.7), 0.85);

          // Serrated ASCII leaf
          if (frac > 0.25 && frac < 0.82) {
            const lf = (frac - 0.25) / 0.57;
            const leafWidth = Math.sin(lf * Math.PI) * (compact ? 22 : 30) * leafScale;
            const cols = Math.floor(leafWidth / colStep);
            for (let k = 1; k <= cols; k++) {
              const lx = sx + leafSide * (k * colStep + 2);
              const ly = sy - k * 1.2;
              const tone = k / Math.max(1, cols);
              const ch = '$0ESS#0'[((i + k) % 7)];
              drawChar(lx, ly, ch, lerpColor(cGreenBright, cGreenDeep, tone * 0.8), 0.85 - tone * 0.2);
            }
          }
        }
      };

      // --- SPECIES RENDERERS ---
      if (species === 'spiderLily') {
        // Reference 2: Fiery red-amber Spider Lily with upward fountain filaments of text
        const stemTop = headY + height * 0.14;
        const stemBase = height * 0.93;
        const stemRows = Math.floor((stemBase - stemTop) / rowStep);
        for (let i = 0; i <= stemRows; i++) {
          const frac = i / Math.max(1, stemRows);
          const sy = stemTop + i * rowStep;
          const sx = cx + swayX * (1 - frac);
          const ch = TEXT_STREAM[i % TEXT_STREAM.length];
          drawChar(sx, sy, ch, lerpColor(cCoral, cBurgundy, frac * 0.7), 0.9);
        }

        // Upward-curving Lycoris stamen filaments sweeping out & up like fireworks
        const filamentCount = 17;
        const spread = 0.55 + st.bloom * 0.52;
        const baseY = headY + height * 0.14;
        for (let f = 0; f < filamentCount; f++) {
          const norm = (f / (filamentCount - 1)) * 2 - 1; // -1..1
          const steps = 15;
          const tipHeight = (0.31 + (1 - Math.abs(norm)) * 0.13) * height * (0.65 + st.bloom * 0.38);
          for (let s = 1; s <= steps; s++) {
            const u = s / steps;
            // S-curve: flares gently outward, then sweeps straight/upward at the tip
            const archX =
              cx +
              swayX +
              norm * (width * 0.39 * spread) * Math.sin(u * Math.PI * 0.55);
            const archY =
              baseY - (Math.pow(u, 1.35) * tipHeight);

            const ch = TEXT_STREAM[(f * 3 + s) % TEXT_STREAM.length];
            let col = lerpColor(cBurgundy, cRedFlame, Math.min(1, u * 1.15));
            if (u > 0.76) {
              col = lerpColor(cRedFlame, cGoldBright, (u - 0.76) / 0.24);
            }
            drawChar(archX, archY, ch, col, 0.78 + u * 0.22);
          }
        }

        // Compact crimson calyx base
        for (let r = -1; r <= 1; r++) {
          for (let c = -4; c <= 4; c++) {
            if ((c * c) / 17 + (r * r) / 2 <= 1) {
              drawChar(
                cx + swayX + c * colStep,
                baseY + r * rowStep * 0.8,
                r === 0 ? '#' : '*',
                lerpColor(cRedFlame, cCoral, 0.45),
                0.92
              );
            }
          }
        }
      } else if (species === 'sunflower') {
        // Reference 1: Golden ASCII flower (#0$#+) + green ASCII leaf ($0ESS#)
        drawBotanicalStemAndLeaf(headY + height * 0.18, -1, 1.05);

        const maxR = Math.min(width, height) * (0.31 + st.bloom * 0.12);
        const halfC = Math.ceil(maxR / colStep);
        const halfR = Math.ceil(maxR / rowStep);

        for (let r = -halfR; r <= halfR; r++) {
          for (let c = -halfC; c <= halfC; c++) {
            const dx = c * colStep;
            const dy = r * rowStep;
            const dist = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);

            // 8 lush layered petals
            const petalWave = Math.abs(Math.cos(4 * ang + 0.25));
            const outerBoundary = maxR * (0.56 + 0.44 * Math.pow(petalWave, 0.75));
            const coreR = maxR * 0.34;

            if (dist <= outerBoundary) {
              const px = cx + swayX + dx;
              const py = headY + dy;

              if (dist < coreR) {
                // Dark stamen center studded with bright '+' and '#' stars
                const isStar = (Math.abs(c + r) % 3 === 0) && (Math.abs(c - r) % 2 === 0);
                if (isStar) {
                  drawChar(px, py, (c + r) % 2 === 0 ? '+' : '#', 'rgb(255, 245, 165)', 0.98);
                } else if (dist > coreR * 0.55) {
                  drawChar(px, py, 'x', 'rgb(168, 92, 16)', 0.55);
                }
              } else {
                const radialFrac = (dist - coreR) / Math.max(1, outerBoundary - coreR);
                const glyph = '#0$#+*'[Math.abs(c * 3 + r * 5) % 6];
                const col =
                  radialFrac > 0.78
                    ? lerpColor(cGoldWarm, cAmberDeep, (radialFrac - 0.78) / 0.22)
                    : lerpColor(cGoldBright, cGoldWarm, radialFrac / 0.78);
                drawChar(px, py, glyph, col, 0.82 + (1 - radialFrac) * 0.18);
              }
            }
          }
        }
        // Subtle floating motes like Reference 1
        drawChar(cx - width * 0.38, headY + height * 0.24, '.#', 'rgb(255,235,140)', 0.55);
        drawChar(cx + width * 0.36, headY + height * 0.24, '...', 'rgb(255,235,140)', 0.5);
      } else {
        // Volumetric 6-petal / multi-layer code blossoms (pinkLily, crimsonRose, moonLotus, goldBlossom)
        drawBotanicalStemAndLeaf(headY + height * 0.14, species === 'crimsonRose' ? 1 : -1, 0.92);

        const maxR = Math.min(width, height) * (0.29 + st.bloom * 0.13);
        const halfC = Math.ceil(maxR / colStep);
        const halfR = Math.ceil(maxR / rowStep);

        const palette =
          species === 'pinkLily'
            ? { hi: cMilk, mid: cPink, lo: cCrimson }
            : species === 'crimsonRose'
            ? { hi: cPink, mid: cCrimson, lo: cBurgundy }
            : species === 'moonLotus'
            ? { hi: cMilk, mid: cPink, lo: cGoldWarm }
            : { hi: cMilk, mid: cGoldBright, lo: cCrimson };

        for (let r = -halfR; r <= halfR; r++) {
          for (let c = -halfC; c <= halfC; c++) {
            const dx = c * colStep;
            const dy = r * rowStep;
            const dist = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);

            let inside = false;
            let shade = 0.5;

            if (species === 'crimsonRose') {
              const spiral = Math.sin(5 * ang + dist * 0.14);
              const bound = maxR * (0.76 + 0.24 * Math.abs(Math.cos(2.5 * ang)));
              if (dist <= bound) {
                inside = true;
                shade = 0.35 + 0.45 * (spiral * 0.5 + 0.5) + (dist / maxR) * 0.22;
              }
            } else if (species === 'moonLotus') {
              // Upward cupping lotus petals
              const upAng = Math.atan2(dy + maxR * 0.18, dx);
              if (upAng <= 0.45 && upAng >= -Math.PI - 0.45) {
                const lobes = Math.pow(Math.abs(Math.cos(3.2 * (upAng + Math.PI / 2))), 0.65);
                const bound = maxR * (0.48 + 0.55 * lobes);
                if (dist <= bound) {
                  inside = true;
                  shade = 0.42 + 0.55 * (1 - dist / Math.max(1, bound)) + lobes * 0.18;
                }
              }
            } else {
              // Sharply pointed 6-petal star lily / 8-petal blossom with dark separation between petals
              const petals = species === 'goldBlossom' ? 4 : 3;
              const lobeA = Math.pow(Math.abs(Math.cos(petals * ang)), 1.65);
              const lobeB = Math.pow(Math.abs(Math.sin(petals * ang)), 1.65) * 0.88;
              const ridge = Math.max(lobeA, lobeB);
              const bound = maxR * (0.14 + 0.88 * ridge);
              if (dist <= bound) {
                inside = true;
                // Distinct central midrib highlight + rich dark edges
                const radial = dist / Math.max(1, bound);
                shade = 0.15 + ridge * 0.55 + (1 - radial) * 0.22;
              }
            }

            if (inside) {
              const lum = Math.min(0.95, Math.max(0.05, shade + st.pulse * 0.28));
              const glyphIdx = Math.min(
                GLYPH_DENSITY.length - 1,
                Math.floor((1 - lum) * (GLYPH_DENSITY.length - 1))
              );
              const ch =
                species === 'moonLotus' && (c + r) % 7 === 0
                  ? '∞'
                  : GLYPH_DENSITY[glyphIdx];

              const col =
                lum > 0.68
                  ? lerpColor(palette.mid, palette.hi, (lum - 0.68) / 0.32)
                  : lerpColor(palette.lo, palette.mid, lum / 0.68);

              drawChar(cx + swayX + dx, headY + dy, ch, col, 0.72 + lum * 0.25);
            }
          }
        }

        // Golden stamen center dots
        const stamenCount = 6;
        for (let s = 0; s < stamenCount; s++) {
          const sa = (s / stamenCount) * Math.PI * 2 + 0.3;
          const sr = maxR * (0.16 + st.bloom * 0.1);
          drawChar(
            cx + swayX + Math.cos(sa) * sr,
            headY + Math.sin(sa) * sr,
            '*',
            'rgb(255, 232, 145)',
            0.98
          );
        }
      }

      // Flying ASCII petal/heart bursts on tap
      for (let i = st.bursts.length - 1; i >= 0; i--) {
        const b = st.bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.06;
        b.life -= 0.025;
        if (b.life <= 0) {
          st.bursts.splice(i, 1);
          continue;
        }
        drawChar(b.x, b.y, b.char, b.color, b.life);
      }

      ctx.globalAlpha = 1;
      bloomPass.apply(ctx, canvas, width, height, isBloomed ? 0.34 : 0.22);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [species, compact, swayDelay, isBloomed]);

  const handleClick = () => {
    setTapCount((p) => p + 1);
    onBloom?.();

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width * 0.5;
      const cy = rect.height * 0.38;
      animStateRef.current.pulse = 1;
      const burstChars = ['#', '$', '*', '+', '♥', '{', '}'];
      const burstColors = ['#FFD6E0', '#FFF8F3', '#E8C58A', '#FF7AA2'];
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI + (i / 11) * Math.PI * 1.4 - 0.2 + (Math.random() - 0.5) * 0.3;
        const spd = 1.2 + Math.random() * 2.1;
        animStateRef.current.bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          char: burstChars[(tapCount + i) % burstChars.length],
          color: burstColors[i % burstColors.length],
          life: 1,
        });
      }
    }
  };

  return (
    <div ref={wrapperRef} className="relative flex flex-col items-center select-none">
      <motion.button
        type="button"
        onClick={handleClick}
        aria-label={`${SPECIES_LABELS[species]}: ${codeSnippet}`}
        whileTap={{ scale: 0.93 }}
        className={`group relative cursor-pointer rounded-2xl p-1 transition-all duration-300 focus:outline-none ${
          frameless
            ? 'border-0 bg-transparent'
            : 'border border-[#FFD6E0]/12 bg-[#0B0207]/65 hover:border-[#FFD6E0]/35'
        } ${
          compact
            ? 'h-[155px] w-[132px] sm:h-[180px] sm:w-[155px]'
            : 'h-[205px] w-[166px] sm:h-[240px] sm:w-[196px]'
        }`}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
      </motion.button>

      <div
        className={`font-mono-code mt-2 inline-flex max-w-full items-center justify-center rounded-full border px-2.5 py-0.5 text-[10px] whitespace-nowrap transition-all duration-300 sm:text-[11px] ${
          isBloomed
            ? 'border-[#FF7AA2]/55 bg-[#2A0817]/90 text-[#FFD6E0] shadow-[0_0_12px_rgba(217,75,118,0.3)]'
            : 'border-[#E8C58A]/30 bg-[#14040C]/85 text-[#F3A9BB]/80'
        }`}
      >
        <span>{codeSnippet}</span>
      </div>
    </div>
  );
};
