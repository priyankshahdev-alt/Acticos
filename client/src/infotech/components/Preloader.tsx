import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import acticosLogo from '../assets/images/acticos-logo-light.png';

interface PreloaderProps {
  onComplete?: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const duration = 1350;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // Smooth easeOutCubic curve for natural 0 -> 100% progression
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-[#151818] flex flex-col items-center justify-center px-6 select-none"
          aria-label="Loading Acticos Infotech"
          role="status"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center w-full max-w-xs sm:max-w-sm"
          >
            <img
              src={acticosLogo}
              alt="Acticos Infotech LLP"
              className="w-52 sm:w-64 h-auto object-contain mb-8"
            />

            <div className="w-full space-y-2.5">
              <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#B9EF82] via-[#B9EF82] to-white"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase text-white/40">
                <span>Initializing</span>
                <span className="tabular-nums font-semibold text-white">
                  {progress}%
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
