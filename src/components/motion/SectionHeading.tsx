import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

interface SectionHeadingProps {
  index: string;
  label: string;
  icon: LucideIcon;
  dark?: boolean;
  className?: string;
}

/**
 * Prominent, scroll-animated section header with a bold numbered badge,
 * larger uppercase display title, and an animated orange accent rule.
 */
export function SectionHeading({
  index,
  label,
  icon: Icon,
  dark = false,
  className = '',
}: SectionHeadingProps) {
  const reducedMotion = useReducedMotionPreference();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex flex-wrap items-center gap-3.5 ${className}`}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 font-mono text-sm font-bold text-white shadow-ember sm:h-12 sm:w-12 sm:text-base">
        {index}
      </span>

      <div className="flex flex-col">
        <div className="inline-flex items-center gap-2">
          <Icon
            className={`h-5 w-5 sm:h-6 sm:w-6 ${dark ? 'text-orange-400' : 'text-orange-500'}`}
          />
          <span
            className={`font-display text-xl font-bold uppercase tracking-[0.14em] sm:text-2xl md:text-3xl ${
              dark ? 'text-white' : 'text-ink'
            }`}
          >
            {label}
          </span>
        </div>

        <motion.span
          aria-hidden="true"
          initial={reducedMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1.5 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-transparent"
        />
      </div>
    </motion.div>
  );
}
