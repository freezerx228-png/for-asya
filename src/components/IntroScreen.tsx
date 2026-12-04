import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { CodeHeartSculptureCanvas } from './illustrations/CodeHeartSculptureCanvas';

interface IntroScreenProps {
  onOpenHeart: () => void;
}

const FLOATING_CODE_MOTES = [
  { text: 'const asya = "myUniverse";', top: '12%', left: '7%', delay: 0 },
  { text: 'love.infinite();', top: '20%', right: '7%', delay: 0.8 },
  { text: '{ ♥ }', bottom: '22%', left: '9%', delay: 1.4 },
  { text: '<heart open />', bottom: '16%', right: '8%', delay: 0.4 },
];

export const IntroScreen: React.FC<IntroScreenProps> = ({ onOpenHeart }) => {
  const pulseRingsRef = useRef<HTMLDivElement | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);

    if (pulseRingsRef.current) {
      const rings = pulseRingsRef.current.querySelectorAll('.opening-wave');
      gsap.fromTo(
        rings,
        { scale: 0.4, opacity: 0.9 },
        {
          scale: 3.4,
          opacity: 0,
          duration: 1.05,
          stagger: 0.16,
          ease: 'power2.out',
        }
      );
    }

    window.setTimeout(() => {
      onOpenHeart();
    }, 950);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: isOpening ? 0 : 1 }}
      transition={{ duration: isOpening ? 0.45 : 0.65, delay: isOpening ? 0.5 : 0 }}
      className="dark-matrix-grain relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-6 py-16 text-center text-[#FFF8F3]"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #240715 0%, #10030A 52%, #050104 100%)',
      }}
    >
      {/* Subtle nocturnal rose-gold ambient halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,75,118,0.45) 0%, rgba(232,197,138,0.14) 48%, rgba(5,1,4,0) 75%)',
        }}
      />

      {/* Delicate drifting code sparkles */}
      {FLOATING_CODE_MOTES.map((mote) => (
        <motion.span
          key={mote.text}
          aria-hidden="true"
          animate={{ y: [0, -10, 0], opacity: [0.35, 0.78, 0.35] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: mote.delay }}
          style={{
            top: mote.top,
            bottom: mote.bottom,
            left: mote.left,
            right: mote.right,
          }}
          className="font-mono-code pointer-events-none absolute hidden text-[11px] text-[#FFD6E0]/55 sm:block"
        >
          {mote.text}
        </motion.span>
      ))}

      {/* Concentric expanding glow waves on open */}
      <div
        ref={pulseRingsRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center"
      >
        <div className="opening-wave absolute h-40 w-40 rounded-full border-2 border-[#FF7AA2]/75 opacity-0" />
        <div className="opening-wave absolute h-40 w-40 rounded-full border-2 border-[#E8C58A]/75 opacity-0" />
        <div className="opening-wave absolute h-40 w-40 rounded-full bg-[#D94B76]/35 opacity-0 blur-md" />
      </div>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#FFD6E0]/25 bg-[#17050F]/85 px-4 py-1.5 shadow-[0_0_20px_rgba(217,75,118,0.2)] backdrop-blur-md"
        >
          <span className="font-mono-code text-[11px] text-[#FF7AA2]">{'<love>'}</span>
          <span className="text-xs font-semibold tracking-[0.16em] text-[#FFF8F3] uppercase">
            Для Аси
          </span>
          <span className="font-mono-code text-[11px] text-[#FF7AA2]">{'</love>'}</span>
        </motion.div>

        {/* 3D code-line living heart character */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="my-1"
        >
          <CodeHeartSculptureCanvas
            variant="intro"
            isOpening={isOpening}
            onInteract={handleOpen}
          />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.24 }}
          className="font-display mt-2 text-[2rem] leading-[1.18] font-semibold text-[#FFF8F3] sm:text-[2.5rem]"
          style={{ textShadow: '0 2px 24px rgba(255, 214, 224, 0.22)' }}
        >
          Я создал для тебя маленькую вселенную
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.32 }}
          className="font-mono-code mt-3 text-xs tracking-wide text-[#F3A9BB]/85"
        >
          {'// written in code & warmth'}
        </motion.p>

        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          className="mt-8 inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#FFD6E0]/40 px-8 py-4 text-[15px] font-semibold tracking-wide text-[#FFF8F3] shadow-[0_0_28px_rgba(217,75,118,0.42)] transition-shadow duration-300 disabled:cursor-default"
          style={{
            background: 'linear-gradient(135deg, #D94B76 0%, #6F183D 100%)',
          }}
        >
          <span>Открыть моё сердце</span>
          <span className="font-mono-code text-[#E8C58A]" aria-hidden="true">
            →
          </span>
        </motion.button>
      </div>
    </motion.section>
  );
};
