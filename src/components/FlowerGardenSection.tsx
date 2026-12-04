import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CodeBouquetCanvas } from './illustrations/CodeBouquetCanvas';
import {
  CodeFlowerCanvas,
  type CodeFlowerSpecies,
} from './illustrations/CodeFlowerCanvas';

gsap.registerPlugin(ScrollTrigger);

interface FlowerItem {
  id: string;
  species: CodeFlowerSpecies;
  code: string;
  delay: number;
}

const GARDEN_FLOWERS: FlowerItem[] = [
  { id: 'sunflower', species: 'sunflower', code: 'bloom(#0$#+);', delay: 0 },
  { id: 'spider', species: 'spiderLily', code: 'asya.glow();', delay: 0.4 },
  { id: 'pink', species: 'pinkLily', code: 'light(asya);', delay: 0.8 },
  { id: 'rose', species: 'crimsonRose', code: 'love.always();', delay: 0.3 },
  { id: 'lotus', species: 'moonLotus', code: 'warmth(∞);', delay: 0.7 },
  { id: 'gold', species: 'goldBlossom', code: 'forever = true;', delay: 1.1 },
];

interface FlowerGardenSectionProps {
  onFlowerBloom?: (index: number) => void;
}

export const FlowerGardenSection: React.FC<FlowerGardenSectionProps> = ({
  onFlowerBloom,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [bloomedIds, setBloomedIds] = useState<Record<string, boolean>>({
    sunflower: true,
    spider: true,
    pink: true,
    rose: true,
    lotus: true,
    gold: true,
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.garden-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const bloomCount = Object.values(bloomedIds).filter(Boolean).length;

  const handleToggleFlower = (id: string, index: number) => {
    setBloomedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    onFlowerBloom?.(index);
  };

  const handleBloomAll = () => {
    const allBloomed = bloomCount === GARDEN_FLOWERS.length;
    const next: Record<string, boolean> = {};
    GARDEN_FLOWERS.forEach((f) => {
      next[f.id] = !allBloomed;
    });
    setBloomedIds(next);
    onFlowerBloom?.(3);
  };

  return (
    <section
      id="garden"
      ref={sectionRef}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-20 text-[#FFF8F3] sm:px-6"
      style={{
        background:
          'linear-gradient(180deg, #060105 0%, #0B0208 50%, #050104 100%)',
      }}
    >
      {/* Faint ambient code nebula behind the bouquet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-28 left-1/2 h-[380px] w-[380px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,75,118,0.4) 0%, rgba(232,197,138,0.16) 50%, rgba(5,1,4,0) 75%)',
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Hero 3D ASCII / Code Lily Bouquet (Reference 3 style) */}
        <div className="garden-reveal w-full">
          <CodeBouquetCanvas onInteract={() => onFlowerBloom?.(2)} />
        </div>

        {/* Centerpiece poetic inscription */}
        <div className="garden-reveal my-5 w-full max-w-xl rounded-[28px] border border-[#FFD6E0]/20 bg-[#12040C]/85 px-6 py-6 text-center shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-md sm:my-7 sm:px-9 sm:py-8">
          <span className="font-mono-code mb-2 inline-block rounded-full border border-[#FFD6E0]/25 bg-[#240715]/85 px-3 py-0.5 text-[11px] font-medium text-[#FFD6E0]">
            {'garden.bloom()'}
          </span>

          <h2 className="font-display text-[1.75rem] leading-[1.22] font-semibold text-[#FFF8F3] sm:text-[2.3rem]">
            Если бы моя любовь была садом, он никогда бы не переставал цвести.
          </h2>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs font-medium text-[#F3A9BB]/85">
              Расцвело: {bloomCount} из {GARDEN_FLOWERS.length} • нажимай на цветы
            </span>
            <button
              type="button"
              onClick={handleBloomAll}
              className="cursor-pointer rounded-full border border-[#FF7AA2]/45 bg-[#2A0817]/90 px-3.5 py-1 text-xs font-semibold text-[#FFD6E0] transition-colors hover:bg-[#3B0C22]"
            >
              {bloomCount === GARDEN_FLOWERS.length ? 'Собрать бутоны' : 'Раскрыть все'}
            </button>
          </div>
        </div>

        {/* Interactive 6-flower ASCII/Code Gallery */}
        <div className="garden-reveal mt-2 grid w-full grid-cols-2 place-items-center gap-4 md:grid-cols-3 md:gap-6">
          {GARDEN_FLOWERS.map((flower, idx) => (
            <CodeFlowerCanvas
              key={flower.id}
              species={flower.species}
              codeSnippet={flower.code}
              isBloomed={Boolean(bloomedIds[flower.id])}
              onBloom={() => handleToggleFlower(flower.id, idx)}
              swayDelay={flower.delay}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
