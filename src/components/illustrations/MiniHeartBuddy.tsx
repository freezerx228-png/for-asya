import React from 'react';
import { motion } from 'framer-motion';

export type MiniHeartMood = 'happy' | 'shy' | 'wink' | 'starry';

interface MiniHeartBuddyProps {
  mood?: MiniHeartMood;
  size?: number;
  className?: string;
  delay?: number;
}

const FACE_BY_MOOD: Record<MiniHeartMood, string> = {
  happy: '^‿^',
  wink: '•‿~',
  starry: '✦‿✦',
  shy: '⁄•ᴗ•⁄',
};

/**
 * Glowing monospace code-heart companion with curly-brace wings `{ ... }`
 * and expressive ASCII kaomoji face, designed for dark obsidian backgrounds.
 */
export const MiniHeartBuddy: React.FC<MiniHeartBuddyProps> = ({
  mood = 'happy',
  size = 58,
  className = '',
  delay = 0,
}) => {
  const scale = size / 68;

  return (
    <motion.div
      animate={{
        y: [0, -7, 0],
        rotate: [-2.5, 2.5, -2.5],
      }}
      transition={{
        duration: 3.6 + delay * 0.4,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
      }}
      className={`pointer-events-none select-none ${className}`}
    >
      <div
        className="font-mono-code relative flex flex-col items-center leading-[1.06] tracking-tighter"
        style={{
          textShadow:
            '0 0 8px rgba(255, 122, 162, 0.8), 0 0 18px rgba(217, 75, 118, 0.55)',
        }}
      >
        <span className="text-[10px] font-semibold text-[#FFD6E0]">
          {'  .##.  .##.'}
        </span>
        <span className="text-[10px] font-semibold text-[#FF9EBB]">
          {' .####..####.'}
        </span>
        <span className="text-[10px] font-bold text-[#FFF8F3]">
          <span className="text-[#E8C58A]">{'{ '}</span>
          <span className="text-[#FFD6E0]">{FACE_BY_MOOD[mood]}</span>
          <span className="text-[#E8C58A]">{' }'}</span>
        </span>
        <span className="text-[10px] font-semibold text-[#F3A9BB]">
          {'  *asya*love*'}
        </span>
        <span className="text-[10px] font-semibold text-[#D94B76]">
          {'   "###"###"'}
        </span>
        <span className="text-[10px] font-semibold text-[#9E2452]">
          {'     "###"'}
        </span>
        <span className="text-[10px] font-semibold text-[#E8C58A]">
          {'       ♥'}
        </span>
      </div>
    </motion.div>
  );
};
