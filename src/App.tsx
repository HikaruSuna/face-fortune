import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import CameraView from './components/CameraView';
import LoadingView from './components/LoadingView';
import ResultView from './components/ResultView';
import type { FacePart } from './utils/faceImageUtils';
import { type MorphTheme, MORPH_THEMES } from './utils/morphConfig';

type AppView = 'camera' | 'loading' | 'result';

function App() {
  const [view, setView] = useState<AppView>('camera');
  const [faceParts, setFaceParts] = useState<FacePart[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<MorphTheme>('FUTURE_5_YEARS');

  const handleCapture = (parts: FacePart[]) => {
    setFaceParts(parts);
    // Randomly select a theme
    const themes = Object.keys(MORPH_THEMES) as MorphTheme[];
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];
    setSelectedTheme(randomTheme);

    setView('loading');

    // Simulate processing/floating time
    setTimeout(() => {
      setView('result');
    }, 4000);
  };

  const handleRetry = () => {
    setFaceParts([]);
    setView('camera');
  };

  return (
    <div className="w-full h-full relative bg-black text-white overflow-hidden">
      <AnimatePresence mode="wait">
        {view === 'camera' && (
          <motion.div
            key="camera"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            <CameraView onCapture={handleCapture} />
          </motion.div>
        )}

        {view === 'loading' && (
          <motion.div
            key="loading"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <LoadingView faceParts={faceParts} />
          </motion.div>
        )}

        {view === 'result' && (
          <motion.div
            key="result"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ResultView
              faceParts={faceParts}
              theme={selectedTheme}
              onRetry={handleRetry}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global overlay elements */}
      <div className="absolute top-0 left-0 p-4 z-50 pointer-events-none">
        <h1 className="text-white/30 font-bold tracking-widest text-sm">ANTI-GRAVITY FORTUNE</h1>
      </div>
    </div>
  );
}

export default App;
