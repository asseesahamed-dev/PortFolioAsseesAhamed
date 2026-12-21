import { motion } from 'framer-motion';
import { useState } from 'react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

interface GatherTextProps {
  text: string;
  as?: 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  /** Optional substring to render in orange italic serif accent */
  accent?: string;
  accentClassName?: string;
  /** Allow tapping/clicking on mobile or desktop to playfully re-gather words */
  interactive?: boolean;
  /** Slight extra delay in seconds */
  delay?: number;
}

/**
 * Computes deterministic scatter offsets per word index so text visibly
 * gathers inward from around its resting position on mobile and desktop.
 */
function getScatterOffset(index: number) {
  const dirX = index % 2 === 0 ? -1 : 1;
  const dirY = index % 3 === 0 ? -1 : 1;
  return {
    x: dirX * (10 + ((index * 7) % 14)), // +/-10..23px bounded for zero overflow
    y: dirY * (14 + ((index * 5) % 16)), // +/-14..29px
    rotate: dirX * (3 + (index % 5)), // subtle tilt before locking straight
    rotateX: dirY * 26,
  };
}

/**
 * Accessible, GPU-accelerated word-gather text animation.
 * Preserves full screen-reader text via `aria-label` while visually animating
 * individual words together on scroll entry (and optional tap/click re-gather).
 */
export function GatherText({
  text,
  as = 'p',
  className = '',
  accent,
  accentClassName = 'font-serif italic font-normal text-orange-500',
  interactive = true,
  delay = 0,
}: GatherTextProps) {
  const reducedMotion = useReducedMotionPreference();
  const [replayKey, setReplayKey] = useState(0);

  if (reducedMotion) {
    const Tag = as;
    if (accent && text.includes(accent)) {
      const [before, after] = text.split(accent);
      return (
        <Tag className={className}>
          {before}
          <span className={accentClassName}>{accent}</span>
          {after}
        </Tag>
      );
    }
    return <Tag className={className}>{text}</Tag>;
  }

  // Split text into typed segments so accent phrase keeps its exact serif italic styling
  const segments: { text: string; isAccent: boolean }[] = [];
  if (accent && text.includes(accent)) {
    const idx = text.indexOf(accent);
    if (idx > 0) segments.push({ text: text.slice(0, idx), isAccent: false });
    segments.push({ text: accent, isAccent: true });
    if (idx + accent.length < text.length) {
      segments.push({ text: text.slice(idx + accent.length), isAccent: false });
    }
  } else {
    segments.push({ text, isAccent: false });
  }

  // Flatten into word tokens keeping accent metadata
  const words: { word: string; isAccent: boolean }[] = [];
  for (const seg of segments) {
    const parts = seg.text.trim().split(/\s+/).filter(Boolean);
    for (const part of parts) {
      words.push({ word: part, isAccent: seg.isAccent });
    }
  }

  const Tag = as;

  return (
    <Tag
      aria-label={text}
      onClick={interactive ? () => setReplayKey((k) => k + 1) : undefined}
      title={interactive ? 'Tap to re-gather text' : undefined}
      className={`${interactive ? 'cursor-pointer select-none' : ''} [perspective:700px] ${className}`}
    >
      <span key={replayKey} aria-hidden="true" className="inline">
        {words.map((item, idx) => {
          const offset = getScatterOffset(idx);
          return (
            <motion.span
              key={`${idx}-${item.word}`}
              initial={{
                opacity: 0,
                x: offset.x,
                y: offset.y,
                rotate: offset.rotate,
                rotateX: offset.rotateX,
                scale: 0.9,
              }}
              whileInView={{
                opacity: 1,
                x: 0,
                y: 0,
                rotate: 0,
                rotateX: 0,
                scale: 1,
              }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                type: 'spring',
                stiffness: 155,
                damping: 19,
                mass: 0.85,
                delay: delay + Math.min(idx * 0.032, 0.52),
              }}
              whileHover={{
                y: -3,
                color: '#FF5A1F',
                transition: { duration: 0.16 },
              }}
              whileTap={{
                scale: 0.94,
                color: '#FF5A1F',
              }}
              className={`mr-[0.26em] inline-block origin-center will-change-transform ${
                item.isAccent ? accentClassName : ''
              }`}
            >
              {item.word}
            </motion.span>
          );
        })}
      </span>
    </Tag>
  );
}
