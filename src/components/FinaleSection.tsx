import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { createBloomPass } from '../utils/canvasBloom';
import { CodeFlowerCanvas } from './illustrations/CodeFlowerCanvas';
import { MiniHeartBuddy } from './illustrations/MiniHeartBuddy';

interface FinaleSectionProps {
  onReplay: () => void;
  onSparkle?: () => void;
}

interface HeartSymbolParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  color: string;
  size: number;
  phase: number;
  layer: number;
}

const CODE_GLYPHS = ['{', '}', '<', '>', '/', ';', '∞', '♥', 'A', 's', 'y', 'a', '*', '+'];
const PARTICLE_COLORS = ['#FFD6E0', '#F3A9BB', '#FFF8F3', '#E8C58A', '#FF7AA2'];

/**
 * Screen 5 — FINALE:
 * Grand interactive Canvas heart assembled from ~2,200 glowing code symbols
 * with offscreen additive phosphor bloom, flanked by literal ASCII/code flowers.
 */
export const FinaleSection: React.FC<FinaleSectionProps> = ({
  onReplay,
  onSparkle,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(true);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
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
    let particles: HeartSymbolParticle[] = [];

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width / 2;
      const cy = height / 2 - 6;
      const scale = Math.min(width, height) / 39;

      const total = width < 480 ? 1800 : 2350;
      const next: HeartSymbolParticle[] = [];

      for (let i = 0; i < total; i++) {
        const t = Math.random() * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );

        const radialBias =
          Math.random() < 0.56 ? 0.88 + Math.random() * 0.14 : Math.sqrt(Math.random()) * 0.92;
        const jitterX = (Math.random() - 0.5) * 2.1;
        const jitterY = (Math.random() - 0.5) * 2.1;

        const homeX = cx + (hx * radialBias + jitterX) * scale;
        const homeY = cy + (hy * radialBias + jitterY) * scale;

        const startAngle = Math.random() * Math.PI * 2;
        const startDist = 110 + Math.random() * Math.max(width, height) * 0.65;

        next.push({
          homeX,
          homeY,
          x: cx + Math.cos(startAngle) * startDist,
          y: cy + Math.sin(startAngle) * startDist,
          vx: 0,
          vy: 0,
          char: CODE_GLYPHS[i % CODE_GLYPHS.length],
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
          size: radialBias > 0.84 ? 10.5 + Math.random() * 3.5 : 8 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
          layer: radialBias,
        });
      }

      particles = next;
    };

    buildParticles();
    window.addEventListener('resize', buildParticles);

    const render = (timeMs: number) => {
      animId = requestAnimationFrame(render);
      if (!visibleRef.current || width === 0 || height === 0) return;

      const t = timeMs * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - 6;
      const breathe = 1 + Math.sin(t * 1.9) * 0.028;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const targetX = cx + (p.homeX - cx) * breathe + Math.sin(t * 1.6 + p.phase) * 1.6;
        const targetY = cy + (p.homeY - cy) * breathe + Math.cos(t * 1.4 + p.phase) * 1.6;

        p.vx += (targetX - p.x) * 0.065;
        p.vy += (targetY - p.y) * 0.065;

        if (pointerRef.current.active) {
          const dx = p.x - pointerRef.current.x;
          const dy = p.y - pointerRef.current.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 5600 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 75) * 4.5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 2.6 + p.phase);
        ctx.globalAlpha = Math.min(1, (0.48 + p.layer * 0.45) * twinkle);
        ctx.fillStyle = p.color;
        ctx.font = `500 ${p.size}px "JetBrains Mono", monospace`;
        ctx.fillText(p.char, p.x, p.y);
      }

      ctx.globalAlpha = 1;
      bloom.apply(ctx, canvas, width, height, 0.34);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', buildParticles);
    };
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      active: true,
    };
  };

  return (
    <section
      id="finale"
      ref={sectionRef}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 py-20 text-center text-[#FFF8F3]"
      style={{
        background:
          'linear-gradient(180deg, #070206 0%, #1A040F 48%, #050104 100%)',
      }}
    >
      {/* Ambient golden-rose starlight aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,75,118,0.6) 0%, rgba(232,197,138,0.2) 48%, rgba(5,1,4,0) 75%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center">
        {/* Grand interactive canvas heart made of thousands of glowing code glyphs */}
        <div className="relative flex h-[310px] w-full max-w-[390px] items-center justify-center sm:h-[370px] sm:max-w-[460px]">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              updatePointer(e.clientX, e.clientY);
              onSparkle?.();
            }}
            onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            className="h-full w-full touch-pan-y cursor-pointer"
          />

          <MiniHeartBuddy
            mood="starry"
            size={48}
            delay={0}
            className="absolute top-3 left-2 sm:left-4"
          />
          <MiniHeartBuddy
            mood="wink"
            size={46}
            delay={0.9}
            className="absolute top-6 right-2 sm:right-4"
          />
        </div>

        {/* Blooming literal code flowers framing the base of the finale */}
        <div className="pointer-events-auto -mt-2 mb-4 flex items-end justify-center gap-4 sm:gap-10">
          <CodeFlowerCanvas
            species="spiderLily"
            codeSnippet="always"
            isBloomed={true}
            compact={true}
            frameless={true}
            onBloom={() => onSparkle?.()}
            swayDelay={0.2}
          />
          <CodeFlowerCanvas
            species="sunflower"
            codeSnippet="∞"
            isBloomed={true}
            compact={true}
            frameless={true}
            onBloom={() => onSparkle?.()}
            swayDelay={0.7}
          />
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="font-display mt-2 text-[2.2rem] leading-[1.15] font-semibold text-[#FFF8F3] sm:text-[2.95rem]"
          style={{ textShadow: '0 4px 24px rgba(255, 214, 224, 0.25)' }}
        >
          Для моей любимой Аси
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="mt-3 max-w-md text-[15.5px] leading-relaxed text-[#FFD6E0] sm:text-[17px]"
        >
          ∞ — примерно столько раз я готов говорить тебе, что люблю тебя
        </motion.p>

        <motion.button
          type="button"
          onClick={onReplay}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="mt-8 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E8C58A]/70 bg-[#1B0611]/85 px-7 py-3.5 text-sm font-semibold tracking-wide text-[#FFF8F3] shadow-[0_0_24px_rgba(217,75,118,0.28)] backdrop-blur-md transition-colors hover:bg-[#2A0817]"
        >
          <span>Посмотреть ещё раз</span>
          <span className="font-mono-code text-[#E8C58A]" aria-hidden="true">
            ↺
          </span>
        </motion.button>
      </div>
    </section>
  );
};
