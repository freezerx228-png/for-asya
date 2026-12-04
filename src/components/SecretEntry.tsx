import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export interface SecretEntryProps {
  onUnlock: () => void;
}

/**
 * Editable secret entry gatekeeper.
 * Change ACCEPTED_ANSWER to adjust the passphrase (case-insensitive, trimmed).
 */
const ACCEPTED_ANSWER = 'паша';

const ROMANTIC_CODE_LINES = [
  'const myFavoritePerson = "Asya";',
  'love.infinite();',
  'if (person === "Asya") return happiness;',
  'const favoriteHuman = "Pasha";',
  'export const universe = createFor("Asya");',
  'while (together) { warmth += Infinity; }',
  'heart.beat({ rhythm: "Asya" });',
  'const smile = await asya.laugh();',
  '// written in love, compiled for two',
  'return { soul: "yours", forever: true };',
  'const tenderness = stars.map(glow);',
  'bloom(garden, { for: "Asya", always: true });',
  'let distance = 0; // when holding hands',
  'const dream = new FairyTale("Asya");',
  'memory.save({ moment: "every_second" });',
  'try { describeLove(); } catch { return "∞"; }',
];

interface HorizontalStream {
  x: number;
  y: number;
  speed: number;
  text: string;
  color: string;
  alpha: number;
  fontSize: number;
  glow: number;
}

interface VerticalStream {
  x: number;
  y: number;
  speed: number;
  chars: string[];
  color: string;
  alpha: number;
  fontSize: number;
  step: number;
}

const STREAM_COLORS = [
  'rgba(255, 214, 224, 1)', // Soft Pink #FFD6E0
  'rgba(243, 169, 187, 1)', // Dusty Rose #F3A9BB
  'rgba(255, 248, 243, 1)', // Warm Milk White #FFF8F3
  'rgba(181, 61, 106, 1)',  // Muted Berry
  'rgba(138, 36, 76, 1)',   // Muted Burgundy
];

export const SecretEntry: React.FC<SecretEntryProps> = ({ onUnlock }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [answer, setAnswer] = useState('');
  const [hasError, setHasError] = useState(false);
  const [errorPulseKey, setErrorPulseKey] = useState(0);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const unlockingRef = useRef(false);

  useEffect(() => {
    unlockingRef.current = isUnlocking;
  }, [isUnlocking]);

  // Fullscreen animated romantic code canvas (horizontal & vertical streams)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const horizontalStreams: HorizontalStream[] = [];
    const verticalStreams: VerticalStream[] = [];

    const setupStreams = () => {
      horizontalStreams.length = 0;
      verticalStreams.length = 0;

      const rowCount = Math.max(12, Math.floor(height / 36));
      for (let i = 0; i < rowCount; i++) {
        const text =
          ROMANTIC_CODE_LINES[(i * 3 + Math.floor(Math.random() * 5)) % ROMANTIC_CODE_LINES.length];
        const fontSize = width < 640 ? 11 + (i % 3) * 1.5 : 13 + (i % 3) * 1.8;
        const dir = i % 2 === 0 ? 1 : -1;
        horizontalStreams.push({
          x: Math.random() * width,
          y: 22 + i * (height / rowCount),
          speed: dir * (0.28 + Math.random() * 0.42),
          text,
          color: STREAM_COLORS[i % STREAM_COLORS.length],
          alpha: 0.22 + Math.random() * 0.26,
          fontSize,
          glow: i % 4 === 0 ? 11 : 6,
        });
      }

      const colCount = Math.max(10, Math.floor(width / (width < 640 ? 44 : 62)));
      for (let c = 0; c < colCount; c++) {
        const line = ROMANTIC_CODE_LINES[(c * 5) % ROMANTIC_CODE_LINES.length];
        const chars = line.replace(/\s+/g, '').split('');
        const fontSize = width < 640 ? 11 : 12.5;
        verticalStreams.push({
          x: 16 + c * (width / colCount) + Math.random() * 14,
          y: Math.random() * height,
          speed: 0.35 + Math.random() * 0.55,
          chars,
          color: STREAM_COLORS[(c + 2) % STREAM_COLORS.length],
          alpha: 0.16 + Math.random() * 0.22,
          fontSize,
          step: fontSize * 1.45,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setupStreams();
    };

    resize();
    window.addEventListener('resize', resize);

    let lastTime = performance.now();
    const render = (now: number) => {
      const dt = Math.min(40, now - lastTime) / 16.67;
      lastTime = now;

      // Deep burgundy-obsidian canvas wash
      ctx.clearRect(0, 0, width, height);

      const speedBoost = unlockingRef.current ? 4.2 : 1;
      const alphaBoost = unlockingRef.current ? 1.7 : 1;

      ctx.textBaseline = 'middle';

      // Vertical code rain streams
      for (let i = 0; i < verticalStreams.length; i++) {
        const v = verticalStreams[i];
        v.y += v.speed * speedBoost * dt;
        const totalHeight = v.chars.length * v.step;
        if (v.y - totalHeight > height + 30) {
          v.y = -20;
        }

        ctx.font = `400 ${v.fontSize}px "JetBrains Mono", monospace`;
        ctx.shadowColor = 'rgba(255, 214, 224, 0.45)';
        ctx.shadowBlur = unlockingRef.current ? 14 : 6;

        for (let k = 0; k < v.chars.length; k++) {
          const cy = v.y - k * v.step;
          if (cy < -20 || cy > height + 20) continue;
          const fade = Math.max(0, 1 - k / v.chars.length);
          ctx.globalAlpha = Math.min(0.85, v.alpha * fade * alphaBoost);
          ctx.fillStyle = k === 0 ? '#FFF8F3' : v.color;
          ctx.fillText(v.chars[k], v.x, cy);
        }
      }

      // Horizontal drifting romantic code lines
      for (let i = 0; i < horizontalStreams.length; i++) {
        const h = horizontalStreams[i];
        h.x += h.speed * speedBoost * dt;
        ctx.font = `400 ${h.fontSize}px "JetBrains Mono", monospace`;
        const textWidth = ctx.measureText(h.text).width;

        if (h.speed > 0 && h.x > width + 40) {
          h.x = -textWidth - 40;
        } else if (h.speed < 0 && h.x < -textWidth - 40) {
          h.x = width + 40;
        }

        ctx.shadowColor = 'rgba(243, 169, 187, 0.55)';
        ctx.shadowBlur = unlockingRef.current ? 16 : h.glow;
        ctx.globalAlpha = Math.min(0.9, h.alpha * alphaBoost);
        ctx.fillStyle = h.color;
        ctx.fillText(h.text, h.x, h.y);
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isUnlocking) return;

    const normalized = answer.trim().toLowerCase();
    if (normalized === ACCEPTED_ANSWER) {
      setHasError(false);
      setIsUnlocking(true);
      try {
        sessionStorage.setItem('asya_secret_unlocked', 'true');
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
      window.setTimeout(() => {
        onUnlock();
      }, 1150);
    } else {
      setHasError(true);
      setErrorPulseKey((prev) => prev + 1);
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  return (
    <main
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-6 py-10"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #230613 0%, #12030B 52%, #050104 100%)',
      }}
    >
      {/* Animated romantic code canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      {/* Soft center vignette for crystal-clear readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(5, 1, 4, 0.72) 0%, rgba(12, 2, 7, 0.34) 48%, rgba(5, 1, 4, 0.58) 100%)',
        }}
      />

      {/* Dark luminous crimson-gold transition bloom on successful answer */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.65 }}
        animate={
          isUnlocking
            ? { opacity: [0, 0.92, 1], scale: [0.8, 1.35, 2.3] }
            : { opacity: 0, scale: 0.65 }
        }
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(217, 75, 118, 0.72) 0%, rgba(111, 24, 61, 0.88) 42%, #050104 82%)',
        }}
      />

      {/* Strictly minimal center prompt: Question + Input + Button */}
      <motion.section
        key={errorPulseKey}
        initial={{ opacity: 0, y: 10 }}
        animate={
          isUnlocking
            ? { opacity: 0, scale: 0.96, y: -12 }
            : hasError
            ? { opacity: 1, x: [0, -9, 9, -6, 6, -3, 3, 0], y: 0 }
            : { opacity: 1, scale: 1, x: 0, y: 0 }
        }
        transition={
          isUnlocking
            ? { duration: 0.45, ease: 'easeIn' }
            : hasError
            ? { duration: 0.42, ease: 'easeInOut' }
            : { duration: 0.6, ease: 'easeOut' }
        }
        className="relative z-10 w-full max-w-[380px] text-center"
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col items-center gap-6">
          <h1
            className="font-display text-[2rem] leading-[1.18] font-semibold tracking-wide text-[#FFF8F3] sm:text-[2.35rem]"
            style={{
              textShadow:
                '0 2px 24px rgba(255, 214, 224, 0.25), 0 1px 12px rgba(15, 2, 8, 0.85)',
            }}
          >
            Кто твой главный фанат?
          </h1>

          <div className="w-full">
            <input
              ref={inputRef}
              type="text"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                if (hasError) setHasError(false);
              }}
              aria-label="Ответ"
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="done"
              disabled={isUnlocking}
              className="w-full rounded-2xl border px-5 py-3.5 text-center text-[16px] font-medium text-[#FFF8F3] transition-all duration-300 outline-none backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(32, 8, 19, 0.72)',
                borderColor: hasError
                  ? 'rgba(217, 75, 118, 0.95)'
                  : 'rgba(255, 214, 224, 0.34)',
                boxShadow: hasError
                  ? '0 0 0 3px rgba(217, 75, 118, 0.26), 0 10px 30px rgba(0, 0, 0, 0.35)'
                  : '0 0 28px rgba(243, 169, 187, 0.12), 0 10px 30px rgba(0, 0, 0, 0.35)',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isUnlocking}
            className="w-full cursor-pointer rounded-2xl border border-[#FFD6E0]/35 px-6 py-3.5 text-[15px] font-semibold tracking-[0.06em] text-[#FFF8F3] transition-all duration-300 active:scale-[0.98] disabled:cursor-default sm:w-auto sm:min-w-[190px]"
            style={{
              background:
                'linear-gradient(135deg, rgba(217, 75, 118, 0.92) 0%, rgba(111, 24, 61, 0.96) 100%)',
              boxShadow:
                '0 10px 28px rgba(217, 75, 118, 0.28), inset 0 1px 0 rgba(255, 248, 243, 0.28)',
            }}
          >
            Ответить
          </button>
        </form>
      </motion.section>
    </main>
  );
};
