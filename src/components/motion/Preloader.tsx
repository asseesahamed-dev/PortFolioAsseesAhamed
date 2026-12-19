import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../../data/portfolio';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const reducedMotion = useReducedMotionPreference();
  const [progress, setProgress] = useState(reducedMotion ? 100 : 0);
  const [visible, setVisible] = useState(!reducedMotion);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (completedRef.current) return;

    if (reducedMotion) {
      completedRef.current = true;
      setVisible(false);
      onCompleteRef.current();
      return;
    }

    let current = 0;
    let hideTimer: number | undefined;
    const timer = window.setInterval(() => {
      current += Math.floor(Math.random() * 14) + 14;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        window.clearInterval(timer);
        hideTimer = window.setTimeout(() => {
          completedRef.current = true;
          setVisible(false);
          onCompleteRef.current();
        }, 260);
      } else {
        setProgress(current);
      }
    }, 48);

    return () => {
      window.clearInterval(timer);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink px-6 py-10 text-canvas sm:px-12"
          aria-label="Loading portfolio"
        >
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-canvas/60">
            <span>{PROFILE.name}</span>
            <span>Portfolio · 2026</span>
          </div>

          <div className="max-w-3xl">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-orange-400">
              Initializing 3D Experience
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              Engineering ideas into{' '}
              <span className="font-serif italic font-normal text-orange-400">
                intelligent
              </span>{' '}
              digital craft.
            </h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-canvas/50">
                Loading Interactive Canvas
              </span>
              <span className="font-display text-4xl font-bold tabular-nums text-orange-500 sm:text-6xl">
                {String(progress).padStart(2, '0')}%
              </span>
            </div>
            <div className="h-[2px] w-full overflow-hidden bg-white/15">
              <motion.div
                className="h-full bg-orange-500"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ ease: 'easeOut', duration: 0.12 }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
