import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SecretEntry } from './components/SecretEntry';
import { IntroScreen } from './components/IntroScreen';
import { HeroHeartSection } from './components/HeroHeartSection';
import { FlowerGardenSection } from './components/FlowerGardenSection';
import { LoveLetterSection } from './components/LoveLetterSection';
import { FinaleSection } from './components/FinaleSection';
import { SoundToggle } from './components/SoundToggle';
import { romanticMusicEngine } from './audio/romanticMusicEngine';

const SECRET_STORAGE_KEY = 'asya_secret_unlocked';

function getInitialUnlockState(): boolean {
  try {
    return sessionStorage.getItem(SECRET_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(getInitialUnlockState);
  const [stage, setStage] = useState<'intro' | 'universe'>('intro');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  useEffect(() => {
    return () => {
      romanticMusicEngine.stop();
    };
  }, []);

  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      romanticMusicEngine.stop();
      setIsMusicPlaying(false);
    } else {
      const started = romanticMusicEngine.start();
      if (started) setIsMusicPlaying(true);
    }
  };

  const handleSparkleSound = (pitchIndex = 0) => {
    if (isMusicPlaying) {
      romanticMusicEngine.playSparkleChime(pitchIndex);
    }
  };

  const handleOpenHeart = () => {
    handleSparkleSound(2);
    setStage('universe');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReplay = () => {
    handleSparkleSound(0);
    setStage('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Strict gatekeeping: do not mount or render ANY main site content until unlocked
  if (!isUnlocked) {
    return <SecretEntry onUnlock={() => setIsUnlocked(true)} />;
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#050104]">
      <SoundToggle isPlaying={isMusicPlaying} onToggle={handleToggleMusic} />

      <AnimatePresence mode="wait">
        {stage === 'intro' ? (
          <motion.div
            key="intro-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <IntroScreen onOpenHeart={handleOpenHeart} />
          </motion.div>
        ) : (
          <motion.main
            key="universe-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="w-full"
          >
            <HeroHeartSection onSparkle={() => handleSparkleSound(1)} />
            <FlowerGardenSection onFlowerBloom={(idx) => handleSparkleSound(idx)} />
            <LoveLetterSection onOpenLetter={() => handleSparkleSound(4)} />
            <FinaleSection
              onReplay={handleReplay}
              onSparkle={() => handleSparkleSound(5)}
            />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
