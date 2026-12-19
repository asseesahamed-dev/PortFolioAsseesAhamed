import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Download, Mail, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../../data/portfolio';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { MagneticButton } from '../motion/MagneticButton';
import { FloatingPortrait3D } from '../three/FloatingPortrait3D';
import { HeroBackdropScene } from '../three/HeroBackdropScene';

gsap.registerPlugin(ScrollTrigger);

const ROTATING_FOCUS = [
  'Software Engineering',
  'AI & Machine Learning',
  'Full-Stack Web Systems',
  'Creative 3D Interfaces',
];

const HEADLINE_WORDS = ['Building', 'Ideas', 'Into', 'Intelligent', 'Digital', 'Experiences.'];

interface HeroSectionProps {
  onNavigate: (id: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !portraitWrapRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(portraitWrapRef.current, {
        y: -44,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % ROTATING_FOCUS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative flex min-h-screen items-center overflow-hidden bg-architectural-grid pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      <HeroBackdropScene pointer={pointer} />

      {/* Soft Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 -z-10 h-96 w-96 rounded-full bg-orange-500/12 blur-3xl"
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Typography & CTAs */}
        <div className="order-2 lg:order-1 lg:col-span-7">
          {/* Dynamic Kinetic Role Pill */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-orange-500/25 bg-white/85 px-4 py-2 shadow-sm backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-orange-500" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
              {PROFILE.location}
            </span>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <div className="relative h-4 min-w-[175px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={ROTATING_FOCUS[focusIdx]}
                  initial={reducedMotion ? false : { opacity: 0, y: 12, rotateX: -45 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -12, rotateX: 45 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-600"
                >
                  {ROTATING_FOCUS[focusIdx]}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Staggered 3D Word-by-Word Animated Headline */}
          <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-ink [perspective:900px] sm:text-6xl xl:text-[4.45rem]">
            {HEADLINE_WORDS.map((word, idx) => {
              const isAccent = word === 'Intelligent';
              return (
                <span
                  key={word}
                  className="mr-[0.26em] inline-block overflow-hidden pb-1 align-bottom"
                >
                  <motion.span
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: '105%', rotateX: -58 }
                    }
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{
                      duration: 0.72,
                      delay: 0.08 + idx * 0.09,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={
                      reducedMotion
                        ? undefined
                        : { y: -4, color: '#FF5A1F', transition: { duration: 0.2 } }
                    }
                    className={`relative inline-block origin-bottom ${
                      isAccent
                        ? 'animate-text-shimmer bg-gradient-to-r from-orange-600 via-orange-400 to-orange-600 bg-clip-text font-serif font-normal italic text-transparent'
                        : ''
                    }`}
                  >
                    {word}
                    {isAccent && (
                      <motion.span
                        aria-hidden="true"
                        initial={reducedMotion ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: 0.8,
                          delay: 0.65,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute -bottom-0.5 left-0 h-[4px] w-full origin-left rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500/40"
                      />
                    )}
                  </motion.span>
                </span>
              );
            })}
          </h1>

          {/* Staggered Supporting Text Reveal */}
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            {PROFILE.heroSubheadline}
          </motion.p>

          {/* Interactive Action Row */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              onClick={() => onNavigate('projects')}
              cursorLabel="Work"
              className="inline-flex items-center gap-2.5 rounded-full bg-ink px-7 py-4 font-display text-sm font-semibold text-white shadow-editorial transition hover:bg-orange-500"
            >
              Explore My Work <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              onClick={() => onNavigate('contact')}
              cursorLabel="Say Hi"
              className="inline-flex items-center gap-2.5 rounded-full border border-ink/15 bg-white/85 px-7 py-4 font-display text-sm font-semibold text-ink backdrop-blur-md transition hover:border-orange-500 hover:text-orange-600"
            >
              <Mail className="h-4 w-4 text-orange-500" />
              Let&apos;s Connect
            </MagneticButton>

            <MagneticButton
              href={PROFILE.resumeUrl}
              download="Assees_Ahamed_A_Resume.pdf"
              cursorLabel="PDF"
              className="inline-flex items-center gap-2 rounded-full px-5 py-4 font-mono text-xs font-medium uppercase tracking-wider text-muted transition hover:text-orange-600"
            >
              <Download className="h-4 w-4" />
              Download Resume
            </MagneticButton>
          </motion.div>

          {/* Grounded Resume Facts Strip */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.82 }}
            className="mt-12 grid max-w-xl grid-cols-2 gap-6 border-t border-border pt-6 sm:grid-cols-3"
          >
            {[
              { label: 'Degree', value: 'B.E. CSE (2023–2027)' },
              { label: 'Academic CGPA', value: '8.33 · Anna Univ.' },
              { label: 'Focus Areas', value: 'AI/ML · Full-Stack' },
            ].map((item, idx) => (
              <motion.div
                key={item.label}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.85 + idx * 0.08 }}
                className={idx === 2 ? 'col-span-2 sm:col-span-1' : ''}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  {item.label}
                </p>
                <p className="mt-1 font-display text-sm font-semibold text-ink">{item.value}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Right 3D Floating Name + Portrait Attraction */}
        <motion.div
          ref={portraitWrapRef}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 lg:order-2 lg:col-span-5"
        >
          <FloatingPortrait3D heroPointer={pointer} onPointerOffset={setPointer} />
        </motion.div>
      </div>
    </section>
  );
}
