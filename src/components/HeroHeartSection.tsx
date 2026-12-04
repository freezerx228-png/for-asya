import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CodeHeartSculptureCanvas } from './illustrations/CodeHeartSculptureCanvas';
import { MiniHeartBuddy } from './illustrations/MiniHeartBuddy';

gsap.registerPlugin(ScrollTrigger);

interface HeroHeartSectionProps {
  onSparkle?: () => void;
}

const AMBIENT_CODE = [
  { text: 'asya.isMyWorld = true;', top: '11%', left: '6%' },
  { text: 'const tenderness = Infinity;', top: '16%', right: '6%' },
  { text: 'heart.sync(asya);', bottom: '18%', left: '5%' },
  { text: 'return onlyYou;', bottom: '14%', right: '7%' },
];

export const HeroHeartSection: React.FC<HeroHeartSectionProps> = ({ onSparkle }) => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'all',
      });

      gsap.to('.hero-parallax-slow', {
        y: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="dark-matrix-grain relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 pt-20 pb-16 text-[#FFF8F3]"
      style={{
        background:
          'linear-gradient(180deg, #070206 0%, #15040E 50%, #060105 100%)',
      }}
    >
      {/* Nocturnal glowing rose aura behind centerpiece */}
      <div
        aria-hidden="true"
        className="hero-parallax-slow pointer-events-none absolute top-1/3 left-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,75,118,0.48) 0%, rgba(232,197,138,0.16) 46%, rgba(5,1,4,0) 75%)',
        }}
      />

      {/* Ambient code wisps */}
      {AMBIENT_CODE.map((item) => (
        <span
          key={item.text}
          aria-hidden="true"
          style={{
            top: item.top,
            bottom: item.bottom,
            left: item.left,
            right: item.right,
          }}
          className="hero-parallax-slow font-mono-code pointer-events-none absolute hidden text-[11px] text-[#FFD6E0]/35 sm:block"
        >
          {item.text}
        </span>
      ))}

      {/* Companion glowing ASCII mini-hearts */}
      <div className="hero-parallax-slow pointer-events-none absolute inset-x-0 top-24 mx-auto max-w-2xl">
        <MiniHeartBuddy
          mood="wink"
          size={50}
          delay={0.2}
          className="absolute top-6 left-4 opacity-90 sm:left-8"
        />
        <MiniHeartBuddy
          mood="starry"
          size={52}
          delay={1.1}
          className="absolute top-12 right-4 opacity-90 sm:right-8"
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <div className="hero-reveal mb-2">
          <CodeHeartSculptureCanvas variant="hero" onInteract={onSparkle} />
        </div>

        <h1
          className="hero-reveal font-display mt-5 max-w-xl text-[2rem] leading-[1.15] font-semibold text-[#FFF8F3] sm:text-[2.75rem]"
          style={{ textShadow: '0 2px 24px rgba(255, 214, 224, 0.2)' }}
        >
          Ася, сейчас ты — моя любимая часть в этой жизни
        </h1>

        <p className="hero-reveal mt-4 max-w-lg text-[15.5px] leading-relaxed font-medium text-[#FFD6E0]/82 sm:text-[17px]">
          И ни одна строчка кода не сможет описать, насколько сильно я тебя люблю.
        </p>

        {/* Scroll invitation cue */}
        <a
          href="#garden"
          aria-label="Листать к цветочному саду"
          className="hero-reveal mt-9 inline-flex flex-col items-center gap-1.5 text-xs font-medium tracking-wider text-[#F3A9BB]/90 uppercase no-underline transition-opacity hover:opacity-100"
        >
          <span>Дальше — сад из кода</span>
          <span className="animate-bounce text-base text-[#E8C58A]" aria-hidden="true">
            ↓
          </span>
        </a>
      </div>
    </section>
  );
};
