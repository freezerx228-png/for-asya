import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MiniHeartBuddy } from './illustrations/MiniHeartBuddy';

gsap.registerPlugin(ScrollTrigger);

const LETTER_PARAGRAPHS = [
  'Ася,',
  'Я не знаю, как подобрать слова, которыми можно полностью описать то, что я чувствую к тебе.',
  'Но я знаю одно: я невероятно благодарен, что именно ты есть в моей жизни.',
  'Мне хочется дарить тебе улыбки, создавать с тобой воспоминания, проводить вместе время и делать всё возможное, чтобы ты чувствовала себя любимой.',
  'Поэтому я решил создать для тебя целый маленький мир.',
  'Он состоит из кода, цветов, сердечек и бесконечного количества любви.',
  'И каждая его деталь посвящена тебе.',
  'Я тебя очень люблю.',
];

interface LoveLetterSectionProps {
  onOpenLetter?: () => void;
}

export const LoveLetterSection: React.FC<LoveLetterSectionProps> = ({
  onOpenLetter,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [visibleParagraphs, setVisibleParagraphs] = useState(0);
  const [showAllInstantly, setShowAllInstantly] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.letter-entrance', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isEnvelopeOpen || showAllInstantly) return;
    if (visibleParagraphs >= LETTER_PARAGRAPHS.length) return;

    const delay = visibleParagraphs === 0 ? 450 : 1450;
    const timer = window.setTimeout(() => {
      setVisibleParagraphs((prev) => Math.min(LETTER_PARAGRAPHS.length, prev + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isEnvelopeOpen, visibleParagraphs, showAllInstantly]);

  const handleOpenEnvelope = () => {
    if (!isEnvelopeOpen) {
      setIsEnvelopeOpen(true);
      setVisibleParagraphs(1);
      setShowAllInstantly(false);
      onOpenLetter?.();
    }
  };

  const handleReadAllNow = () => {
    setShowAllInstantly(true);
    setVisibleParagraphs(LETTER_PARAGRAPHS.length);
  };

  const handleReplay = () => {
    setShowAllInstantly(false);
    setVisibleParagraphs(1);
  };

  const revealedCount = showAllInstantly ? LETTER_PARAGRAPHS.length : visibleParagraphs;

  return (
    <section
      id="letter"
      ref={sectionRef}
      className="dark-matrix-grain relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-20 text-[#FFF8F3] sm:px-6"
      style={{
        background:
          'linear-gradient(180deg, #050104 0%, #12040B 50%, #070206 100%)',
      }}
    >
      {/* Ambient rose-gold nocturnal glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,75,118,0.42) 0%, rgba(232,197,138,0.16) 45%, rgba(5,1,4,0) 75%)',
        }}
      />

      <div className="letter-entrance relative z-10 mx-auto w-full max-w-xl">
        <div className="mb-5 text-center">
          <span className="font-mono-code inline-block rounded-full border border-[#E8C58A]/35 bg-[#17050F]/85 px-3.5 py-1 text-[11px] font-medium text-[#FFD6E0]">
            {'letter.read({ pace: "yours" });'}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!isEnvelopeOpen ? (
            /* Interactive dark code-art envelope */
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -14 }}
              transition={{ duration: 0.45 }}
              onClick={handleOpenEnvelope}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleOpenEnvelope();
              }}
              aria-label="Открыть послание для Аси"
              className="group relative mx-auto flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[28px] border border-[#FFD6E0]/28 bg-gradient-to-br from-[#1B0611] via-[#12030B] to-[#260817] px-6 py-12 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-transform duration-300 active:scale-[0.98]"
            >
              {/* Glowing ASCII envelope flap pattern */}
              <div
                aria-hidden="true"
                className="font-mono-code pointer-events-none mb-5 flex flex-col items-center text-[10px] leading-[1.2] text-[#F3A9BB]/55 sm:text-[11px]"
              >
                <span>{'╔══════════════════════════════╗'}</span>
                <span>{'║\\   const letter = for("Asya"); /║'}</span>
                <span>{'║ \\    warmth * Infinity       / ║'}</span>
                <span>{'║  \\__________________________/  ║'}</span>
              </div>

              {/* Glowing ASCII wax seal badge */}
              <motion.div
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                className="font-mono-code relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#E8C58A]/80 bg-gradient-to-br from-[#D94B76] to-[#6F183D] shadow-[0_0_28px_rgba(217,75,118,0.65)]"
              >
                <span className="text-[11px] font-semibold text-[#FFE8A3]">
                  {'{ ♥ }'}
                </span>
                <span className="mt-0.5 text-[10px] tracking-widest text-[#FFF8F3]">
                  ASYA
                </span>
              </motion.div>

              <h2 className="font-display mt-6 text-[1.85rem] font-semibold text-[#FFF8F3] sm:text-[2.15rem]">
                Моё послание для тебя
              </h2>
              <p className="mt-2 text-sm font-medium text-[#FFD6E0]/85">
                Нажми на печать из кода, чтобы открыть письмо
              </p>

              <div
                aria-hidden="true"
                className="font-mono-code pointer-events-none mt-5 text-[10px] text-[#E8C58A]/50 sm:text-[11px]"
              >
                {'╚══════════════════════════════╝'}
              </div>
            </motion.div>
          ) : (
            /* Unfolded dark velvet-obsidian love letter card */
            <motion.article
              key="open-letter"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-[28px] border border-[#E8C58A]/35 bg-[#12040B]/92 px-6 py-10 shadow-[0_26px_70px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-10 sm:py-11"
            >
              {/* Subtle glowing gold inner frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#FFD6E0]/15"
              />

              {/* Code corner ornaments */}
              <span
                aria-hidden="true"
                className="font-mono-code pointer-events-none absolute top-4 left-5 text-[10px] text-[#E8C58A]/55"
              >
                {'/* ♥ */'}
              </span>

              {/* Tiny glowing ASCII heart sitting on the corner */}
              <div className="pointer-events-none absolute -top-7 right-4">
                <MiniHeartBuddy mood="shy" size={50} />
              </div>

              <div className="relative z-10 mt-2 space-y-4">
                {LETTER_PARAGRAPHS.map((paragraph, idx) => {
                  const isVisible = idx < revealedCount;
                  const isGreeting = idx === 0;
                  const isClosing = idx === LETTER_PARAGRAPHS.length - 1;

                  return (
                    <motion.p
                      key={paragraph}
                      initial={false}
                      animate={{
                        opacity: isVisible ? 1 : 0,
                        y: isVisible ? 0 : 12,
                      }}
                      transition={{ duration: 0.75, ease: 'easeOut' }}
                      className={`font-handwritten ${
                        isGreeting
                          ? 'text-[2.2rem] font-bold text-[#FF7AA2] sm:text-[2.55rem]'
                          : isClosing
                          ? 'pt-2 text-[2.05rem] font-bold text-[#FF7AA2] sm:text-[2.35rem]'
                          : 'text-[1.55rem] leading-[1.35] font-medium text-[#FFF8F3]/92 sm:text-[1.78rem]'
                      }`}
                    >
                      {paragraph}
                    </motion.p>
                  );
                })}
              </div>

              {/* Pace controls */}
              <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#FFD6E0]/18 pt-4">
                {revealedCount < LETTER_PARAGRAPHS.length ? (
                  <button
                    type="button"
                    onClick={handleReadAllNow}
                    className="cursor-pointer rounded-full border border-[#FF7AA2]/45 bg-[#2A0817]/90 px-4 py-1.5 text-xs font-semibold text-[#FFD6E0] transition-colors hover:bg-[#3B0C22]"
                  >
                    Показать письмо целиком
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="cursor-pointer rounded-full border border-[#E8C58A]/45 bg-[#1C0611] px-4 py-1.5 text-xs font-semibold text-[#E8C58A] transition-colors hover:bg-[#2A0919]"
                  >
                    Перечитать плавно
                  </button>
                )}

                <span className="font-mono-code text-[11px] text-[#F3A9BB]/60">
                  {'// forever yours'}
                </span>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
