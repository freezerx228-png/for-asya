import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

interface SoundToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
}

/**
 * Sleek dark-glass mobile music control button (never autoplays).
 */
export const SoundToggle: React.FC<SoundToggleProps> = ({
  isPlaying,
  onToggle,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      whileTap={{ scale: 0.93 }}
      aria-label={isPlaying ? 'Выключить романтическую музыку' : 'Включить романтическую музыку'}
      className="fixed top-3 right-3 z-50 flex cursor-pointer items-center gap-1.5 rounded-full border border-[#FFD6E0]/25 bg-[#14040C]/85 px-3 py-1.5 text-[11px] font-medium text-[#FFF8F3] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-300 hover:border-[#FFD6E0]/45 sm:top-4 sm:right-4 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
    >
      {isPlaying ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-[#FF7AA2] sm:h-4 sm:w-4" />
          <span>Музыка вкл</span>
          <span className="flex items-end gap-[2px]" aria-hidden="true">
            <motion.span
              animate={{ height: ['4px', '11px', '5px'] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="w-[2px] rounded-full bg-[#FF7AA2]"
            />
            <motion.span
              animate={{ height: ['9px', '4px', '12px'] }}
              transition={{ duration: 0.75, repeat: Infinity }}
              className="w-[2px] rounded-full bg-[#E8C58A]"
            />
            <motion.span
              animate={{ height: ['5px', '10px', '4px'] }}
              transition={{ duration: 1.05, repeat: Infinity }}
              className="w-[2px] rounded-full bg-[#FF7AA2]"
            />
          </span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-[#F3A9BB]/80 sm:h-4 sm:w-4" />
          <span>Музыка</span>
        </>
      )}
    </motion.button>
  );
};
