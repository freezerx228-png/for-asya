import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createBloomPass, lerpColor } from '../../utils/canvasBloom';
import { MiniHeartBuddy, type MiniHeartMood } from './MiniHeartBuddy';

export type HeartExpression = 'warm' | 'starry' | 'laugh' | 'shy' | 'kiss';

const EXPRESSIONS: HeroExpression[] = ['warm', 'starry', 'laugh', 'shy', 'kiss'];
type HeroExpression = HeartExpression;

const EXPRESSION_BADGES: Record<HeroExpression, string> = {
  warm: 'asya.glow()',
  starry: 'eyes.on(you)',
  laugh: 'joy.overflow()',
  shy: 'heartbeat++',
  kiss: 'sendLove("∞")',
};

const CODE_LINES = [
  'const myUniverse = "Asya"; love.infinite();',
  'if (person === "Asya") return pureHappiness;',
  'while (heart.beats) { cherish("Asya"); }',
  'export const warmth = stars.map(glowForYou);',
  'heart.pulse({ rhythm: "Asya", always: true });',
  'const poetry = code.filter(x => x.isLove);',
  'return { soul: "yours", forever: Infinity };',
  'const smile = await asya.laugh(); // magic',
  'bloom(garden, { for: "Asya", endless: true });',
  'let distance = 0; // only warmth remains',
  'try { measureLove(); } catch { return "∞"; }',
  'const favoritePartOfLife = "Asya"; // ♥',
];

const BURST_SNIPPETS = ['love++', '<Asya />', '∞', '{ ♥ }', 'forever()', 'warmth'];
const BURST_MOODS: MiniHeartMood[] = ['happy', 'wink', 'starry', 'shy'];

interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  kind: 'heart' | 'code';
  codeText: string;
  mood: MiniHeartMood;
}

interface CodeHeartSculptureCanvasProps {
  variant: 'intro' | 'hero';
  isOpening?: boolean;
  onInteract?: () => void;
}

/**
 * Volumetric 3D heart sculpture literally woven out of curved, glowing lines
 * of romantic code, with interactive blinking eyes, 5 expressions, 3D tilt,
 * dual-pass phosphor bloom, and waving code-character arms.
 */
export const CodeHeartSculptureCanvas: React.FC<CodeHeartSculptureCanvasProps> = ({
  variant,
  isOpening = false,
  onInteract,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [expressionIndex, setExpressionIndex] = useState(0);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  const stateRef = useRef({
    expression: 'warm' as HeroExpression,
    isBlinking: false,
    pupilX: 0,
    pupilY: 0,
    tiltX: 0,
    tiltY: 0,
    waveStrength: 0,
    isOpening: false,
    visible: true,
  });

  const expression = EXPRESSIONS[expressionIndex];

  useEffect(() => {
    stateRef.current.expression = expression;
  }, [expression]);

  useEffect(() => {
    stateRef.current.isOpening = isOpening;
    if (isOpening) {
      stateRef.current.waveStrength = 1.4;
    }
  }, [isOpening]);

  // Natural blinking timer
  useEffect(() => {
    let timerId = 0;
    const schedule = () => {
      timerId = window.setTimeout(() => {
        stateRef.current.isBlinking = true;
        window.setTimeout(() => {
          stateRef.current.isBlinking = false;
          schedule();
        }, 150);
      }, 2400 + Math.random() * 2400);
    };
    schedule();
    return () => window.clearTimeout(timerId);
  }, []);

  // Pause animation when scrolled offscreen for smooth mobile performance
  useEffect(() => {
    const el = wrapperRef.current;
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

  // Main 3D Code-Line Heart Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bloom = createBloomPass(0.28);
    let animId = 0;
    let width = 0;
    let height = 0;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Subtle background code sparkles around the heart
    const motes = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radius: 0.78 + (i % 5) * 0.075,
      speed: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 4) * 0.04),
      char: ['{', '}', '∞', '*', ';', '♥', '<', '>'][i % 8],
      phase: i * 0.7,
    }));

    const render = (nowMs: number) => {
      animId = requestAnimationFrame(render);
      if (!stateRef.current.visible || width === 0 || height === 0) return;

      const t = nowMs * 0.001;
      const s = stateRef.current;
      s.waveStrength *= 0.94;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 + 4;
      const breathe = s.isOpening
        ? 1 + Math.sin(t * 14) * 0.08 + 0.08
        : 1 + Math.sin(t * 2.1) * 0.028;

      const scaleX = (width * 0.34) * breathe;
      const scaleY = (height * 0.34) * breathe;

      // Subtle 3D yaw + tilt from pointer
      const yaw = Math.sin(t * 1.1) * 0.14 + s.tiltX * 0.22;
      const cosYaw = Math.cos(yaw);

      // Character grid spacing tuned for crisp, legible code lines
      const colStep = variant === 'hero' ? (width < 320 ? 6.6 : 7.6) : 6.8;
      const rowStep = variant === 'hero' ? (width < 320 ? 11.2 : 12.6) : 11.2;
      const fontSize = variant === 'hero' ? (width < 320 ? 10 : 11.2) : 9.8;

      ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Orbiting code halo symbols around the heart
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const a = m.angle + t * m.speed;
        const mx = cx + Math.cos(a) * (width * 0.45 * m.radius);
        const my = cy + Math.sin(a) * (height * 0.42 * m.radius);
        const alpha = 0.28 + 0.36 * Math.sin(t * 2.2 + m.phase);
        ctx.fillStyle = i % 3 === 0 ? `rgba(232,197,138,${alpha})` : `rgba(255,214,224,${alpha})`;
        ctx.fillText(m.char, mx, my);
      }

      // Waving curly-brace code arms
      const leftArmSwing = Math.sin(t * 2.8) * 7;
      const rightArmSwing = Math.sin(t * 2.8 + 0.7) * 7;
      ctx.fillStyle = 'rgba(232, 197, 138, 0.88)';
      ctx.fillText('╭─{♥}', cx - scaleX * 1.16, cy - 4 + leftArmSwing);
      ctx.fillText('{♥}─╮', cx + scaleX * 1.16, cy - 4 + rightArmSwing);

      // Build 3D volumetric code-line heart via implicit heart equation:
      // (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
      const halfCols = Math.floor((scaleX * 1.38) / colStep);
      const halfRows = Math.floor((scaleY * 1.38) / rowStep);

      const cShadow: [number, number, number] = [111, 24, 61];     // #6F183D
      const cMid: [number, number, number] = [217, 75, 118];       // #D94B76
      const cPink: [number, number, number] = [255, 214, 224];     // #FFD6E0
      const cMilk: [number, number, number] = [255, 248, 243];     // #FFF8F3
      const cGold: [number, number, number] = [232, 197, 138];     // #E8C58A

      // Light direction (upper-left front + subtle pulse wave)
      const lx = -0.45;
      const ly = -0.55;
      const lz = 0.7;

      for (let r = -halfRows; r <= halfRows; r++) {
        const lineStr = CODE_LINES[((r + halfRows) * 3) % CODE_LINES.length];
        const scrollShift = Math.floor(t * 2.5 + r * 2);

        for (let c = -halfCols; c <= halfCols; c++) {
          // Heart coordinate space: y points up in math, down in canvas
          const nx = (c * colStep) / (scaleX * 0.94);
          const ny = -((r * rowStep) / (scaleY * 0.94)) + 0.08;

          // Implicit heart surface evaluation
          const nxScaled = nx / Math.max(0.75, cosYaw);
          const a = nxScaled * nxScaled + ny * ny - 1.0;
          const f = a * a * a - nxScaled * nxScaled * ny * ny * ny;

          if (f <= 0) {
            // Depth estimation inside implicit volume
            const depth = Math.sqrt(Math.max(0, Math.min(1, -f * 2.2)));
            // Approximate surface normal for 3D shading
            const gradX = nxScaled * 0.85;
            const gradY = -ny * 0.75;
            const normalZ = Math.max(0.15, depth);
            const len = Math.hypot(gradX, gradY, normalZ) || 1;
            const dot = Math.max(
              0,
              (gradX / len) * lx + (gradY / len) * ly + (normalZ / len) * lz
            );

            // Specular lobe highlight + interactive golden pulse wave
            const distFromCenter = Math.hypot(nxScaled, ny);
            const waveRing =
              s.waveStrength > 0.04
                ? Math.max(0, 1 - Math.abs(distFromCenter - (1.4 - s.waveStrength)) * 3.5) *
                  s.waveStrength
                : 0;

            const shimmer = 0.08 * Math.sin(t * 3.2 + c * 0.35 + r * 0.5);
            const lum = Math.min(1, Math.max(0.08, dot * 0.9 + depth * 0.32 + shimmer + waveRing * 0.5));

            // Carve out a soft dark cradle in the center for the expressive character face
            const faceDx = nx / 0.44;
            const faceDy = (ny - 0.08) / 0.32;
            const faceDist = faceDx * faceDx + faceDy * faceDy;
            if (faceDist < 0.88) {
              // Very dim background glyphs behind the eyes/mouth so face stays ultra readable
              ctx.globalAlpha = 0.16;
            } else {
              ctx.globalAlpha = 0.55 + lum * 0.45;
            }

            // Color gradient by 3D lighting + gold wave on tap
            let color: string;
            if (waveRing > 0.35) {
              color = lerpColor(cPink, cGold, Math.min(1, waveRing));
            } else if (lum > 0.82) {
              color = lerpColor(cPink, cMilk, (lum - 0.82) / 0.18);
            } else if (lum > 0.5) {
              color = lerpColor(cMid, cPink, (lum - 0.5) / 0.32);
            } else {
              color = lerpColor(cShadow, cMid, lum / 0.5);
            }

            // Slight 3D curvature warp on Y so code lines wrap around the heart's plump volume
            const px = cx + c * colStep;
            const py = cy + r * rowStep - depth * 6.5;

            const charIdx = Math.abs(c + halfCols + scrollShift) % lineStr.length;
            const ch = lineStr[charIdx] === ' ' ? '·' : lineStr[charIdx];

            ctx.fillStyle = color;
            ctx.fillText(ch, px, py);
          }
        }
      }

      ctx.globalAlpha = 1;

      // Expressive luminous 2D character face woven over the dark center cradle
      const faceY = cy - 4;
      const eyeSpread = variant === 'hero' ? width * 0.105 : width * 0.105;
      const leftEyeX = cx - eyeSpread;
      const rightEyeX = cx + eyeSpread;
      const eyeY = faceY - 8;

      // Soft dark halo behind eyes for razor-sharp contrast
      const faceGlow = ctx.createRadialGradient(cx, faceY, 4, cx, faceY, eyeSpread * 1.9);
      faceGlow.addColorStop(0, 'rgba(18, 4, 12, 0.72)');
      faceGlow.addColorStop(1, 'rgba(18, 4, 12, 0)');
      ctx.fillStyle = faceGlow;
      ctx.beginPath();
      ctx.arc(cx, faceY, eyeSpread * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Rosy glowing `///` cheeks
      ctx.font = `700 ${fontSize + 1}px "JetBrains Mono", monospace`;
      ctx.fillStyle =
        s.expression === 'shy' ? 'rgba(255, 118, 162, 0.95)' : 'rgba(255, 145, 178, 0.72)';
      ctx.fillText('///', leftEyeX - 18, eyeY + 17);
      ctx.fillText('///', rightEyeX + 18, eyeY + 17);

      // Eyes
      const drawGlowingEye = (ex: number, ey: number, isWink: boolean) => {
        if (s.isBlinking || s.expression === 'laugh' || isWink) {
          ctx.strokeStyle = '#FFF8F3';
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(ex, ey + 3, 8.5, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          return;
        }

        if (s.expression === 'starry') {
          ctx.font = `700 ${fontSize + 9}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#FFE8A3';
          ctx.fillText('✦', ex, ey);
          return;
        }

        // Luminous round cartoon eye with pupil tracking
        ctx.fillStyle = '#FFF8F3';
        ctx.beginPath();
        ctx.ellipse(ex, ey, 9.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#2B0616';
        ctx.beginPath();
        ctx.ellipse(ex + s.pupilX, ey + s.pupilY, 5.8, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFF8F3';
        ctx.beginPath();
        ctx.arc(ex + s.pupilX + 2.2, ey + s.pupilY - 2.6, 2.3, 0, Math.PI * 2);
        ctx.fill();
      };

      drawGlowingEye(leftEyeX, eyeY, false);
      drawGlowingEye(rightEyeX, eyeY, s.expression === 'kiss');

      // Mouth
      const mouthY = faceY + 14;
      ctx.strokeStyle = '#FFF8F3';
      ctx.fillStyle = '#FF7AA2';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      if (s.expression === 'laugh') {
        ctx.beginPath();
        ctx.arc(cx, mouthY - 2, 10, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (s.expression === 'kiss') {
        ctx.font = `700 ${fontSize + 4}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#FFD6E0';
        ctx.fillText('♥', cx + 16, mouthY - 2);
        ctx.beginPath();
        ctx.arc(cx, mouthY, 4.2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.expression === 'shy') {
        ctx.beginPath();
        ctx.moveTo(cx - 7, mouthY);
        ctx.quadraticCurveTo(cx - 3.5, mouthY + 4, cx, mouthY);
        ctx.quadraticCurveTo(cx + 3.5, mouthY + 4, cx + 7, mouthY);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, mouthY - 3, 9.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }

      // Apply velvety additive phosphor bloom!
      bloom.apply(ctx, canvas, width, height, s.isOpening ? 0.75 : 0.44);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [variant]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.5)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.5)));
    stateRef.current.pupilX = dx * 2.8;
    stateRef.current.pupilY = dy * 2.4;
    stateRef.current.tiltX = dx;
    stateRef.current.tiltY = dy;
  };

  const handleTap = () => {
    stateRef.current.waveStrength = 1.35;
    if (variant === 'hero') {
      setExpressionIndex((prev) => (prev + 1) % EXPRESSIONS.length);
    }
    onInteract?.();

    const now = Date.now();
    const nextParticles: BurstParticle[] = Array.from({ length: 6 }, (_, idx) => {
      const angle =
        -Math.PI * 0.85 + (idx / 5) * (Math.PI * 0.7) + (Math.random() - 0.5) * 0.25;
      const dist = 90 + Math.random() * 60;
      return {
        id: now + idx,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 26,
        rotate: (Math.random() - 0.5) * 26,
        kind: idx % 2 === 0 ? 'heart' : 'code',
        codeText: BURST_SNIPPETS[(now + idx) % BURST_SNIPPETS.length],
        mood: BURST_MOODS[(now + idx) % BURST_MOODS.length],
      };
    });

    setBursts((prev) => [...prev.slice(-12), ...nextParticles]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((p) => !nextParticles.some((n) => n.id === p.id)));
    }, 1200);
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        stateRef.current.pupilX = 0;
        stateRef.current.pupilY = 0;
        stateRef.current.tiltX = 0;
        stateRef.current.tiltY = 0;
      }}
      className="relative mx-auto flex flex-col items-center justify-center select-none"
    >
      {/* Floating glowing burst particles */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible">
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, scale: 0.4, x: 0, y: 0, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                scale: [0.5, 1.08, 0.9, 0.82],
                x: b.dx,
                y: b.dy,
                rotate: b.rotate,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute"
            >
              {b.kind === 'heart' ? (
                <MiniHeartBuddy mood={b.mood} size={42} />
              ) : (
                <span className="font-mono-code rounded-full border border-[#FFD6E0]/35 bg-[#1B0611]/90 px-2.5 py-1 text-[11px] font-medium text-[#FFD6E0] shadow-[0_0_14px_rgba(217,75,118,0.45)]">
                  {b.codeText}
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.button
        type="button"
        onClick={handleTap}
        whileTap={{ scale: 0.94 }}
        aria-label={
          variant === 'intro'
            ? 'Живое сердечко из строчек кода'
            : 'Коснуться главного сердечка из строчек кода'
        }
        className={`relative z-10 cursor-pointer border-0 bg-transparent p-0 focus:outline-none ${
          variant === 'hero'
            ? 'h-[295px] w-[310px] sm:h-[345px] sm:w-[360px]'
            : 'h-[235px] w-[255px] sm:h-[260px] sm:w-[280px]'
        }`}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
      </motion.button>

      {variant === 'hero' && (
        <motion.div
          key={expression}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#FFD6E0]/30 bg-[#17050F]/85 px-3.5 py-1.5 shadow-[0_0_18px_rgba(217,75,118,0.22)] backdrop-blur-md"
        >
          <span className="h-2 w-2 rounded-full bg-[#FF6E9C] shadow-[0_0_8px_#FF6E9C]" />
          <span className="font-mono-code text-[12px] font-medium text-[#FFD6E0]">
            {EXPRESSION_BADGES[expression]}
          </span>
          <span className="text-[11px] text-[#F3A9BB]/75">• коснись меня</span>
        </motion.div>
      )}
    </div>
  );
};
