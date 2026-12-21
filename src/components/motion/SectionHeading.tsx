import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

interface SectionHeadingProps {
  index: string;
  label: string;
  icon: LucideIcon;
  dark?: boolean;
  className?: string;
}

/**
 * Prominent, scroll-animated section header whose letters gather inward from
 * wider spread positions into crisp alignment—and replay on tap/click on mobile or laptop.
 */
export function SectionHeading({
  index,
  label,
  icon: Icon,
  dark = false,
  className = '',
}: SectionHeadingProps) {
  const reducedMotion = useReducedMotionPreference();
  const [replayKey, setReplayKey] = useState(0);

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onClick={reducedMotion ? undefined : () => setReplayKey((k) => k + 1)}
      className={`group inline-flex flex-wrap items-center gap-3.5 ${
        reducedMotion ? '' : 'cursor-pointer select-none'
      } ${className}`}
    >
      <motion.span
        key={`badge-${replayKey}`}
        initial={reducedMotion ? false : { scale: 0.55, rotate: -22, opacity: 0 }}
        whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        whileTap={reducedMotion ? undefined : { scale: 0.9, rotate: 8 }}
        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 font-mono text-sm font-bold text-white shadow-ember sm:h-12 sm:w-12 sm:text-base"
      >
        {index}
      </motion.span>

      <div className="flex flex-col">
        <div
          aria-label={label}
          className="inline-flex flex-wrap items-center gap-2"
        >
          <Icon
            className={`h-5 w-5 transition-transform duration-300 group-hover:rotate-12 sm:h-6 sm:w-6 ${
              dark ? 'text-orange-400' : 'text-orange-500'
            }`}
          />
          <span
            key={`chars-${replayKey}`}
            aria-hidden="true"
            className={`inline-flex flex-wrap items-center gap-x-[0.38em] gap-y-0.5 font-display text-xl font-bold uppercase tracking-[0.14em] sm:text-2xl md:text-3xl ${
              dark ? 'text-white' : 'text-ink'
            }`}
          >
            {label.split(' ').map((word, wIdx) => (
              <span key={`${wIdx}-${word}`} className="inline-flex whitespace-nowrap">
                {word.split('').map((char, cIdx) => {
                  const globalIdx = wIdx * 6 + cIdx;
                  const offsetDir = globalIdx % 2 === 0 ? -1 : 1;
                  return (
                    <motion.span
                      key={`${wIdx}-${cIdx}-${char}`}
                      initial={
                        reducedMotion
                          ? false
                          : {
                              opacity: 0,
                              x: offsetDir * (12 + (globalIdx % 3) * 5),
                              y: offsetDir * -9,
                              scale: 0.85,
                            }
                      }
                      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        type: 'spring',
                        stiffness: 190,
                        damping: 20,
                        delay: Math.min(globalIdx * 0.02, 0.45),
                      }}
                      className="inline-block"
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </span>
            ))}
          </span>
        </div>

        <motion.span
          key={`line-${replayKey}`}
          aria-hidden="true"
          initial={reducedMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1.5 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-transparent"
        />
      </div>
    </motion.div>
  );
}
