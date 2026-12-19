import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ABOUT_PILLARS, PROFILE } from '../../data/portfolio';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { SectionHeading } from '../motion/SectionHeading';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRingRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotionPreference();
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });
  const [direction, setDirection] = useState(1);

  const total = ABOUT_PILLARS.length;
  const activePillar = ABOUT_PILLARS[activeIndex];

  const goToChapter = (nextIndex: number) => {
    const normalized = ((nextIndex % total) + total) % total;
    setDirection(normalized >= activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !orbitRingRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(orbitRingRef.current, {
        rotate: 65,
        y: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({ rx: -ny * 4, ry: nx * 5 });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative scroll-mt-20 overflow-hidden border-t border-border bg-white py-20 sm:py-28 lg:py-32"
    >
      {/* Floating Architectural Accent Rings */}
      <div
        ref={orbitRingRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 h-80 w-80 rounded-full border border-orange-500/20"
      >
        <span className="absolute left-6 top-6 h-3 w-3 rounded-full bg-orange-500/70" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-28 h-52 w-52 rounded-full border border-dashed border-ink/10"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionHeading index="02" label="About Me" icon={Compass} />
          <span className="font-mono text-xs text-muted">
            Interactive Narrative · Click, swipe, or use arrows
          </span>
        </div>

        {/* Large Editorial Statement */}
        <motion.h2
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55 }}
          className="mt-6 max-w-4xl font-display text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-5xl"
        >
          Turning curiosity in{' '}
          <span className="font-serif italic font-normal text-orange-500">
            computer science
          </span>{' '}
          into software that listens, reasons, and scales cleanly.
        </motion.h2>

        {/* Asymmetrical Interactive Storytelling Layout */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left Chapter Rail */}
          <div
            role="tablist"
            aria-label="About chapters"
            className="space-y-3 lg:col-span-5"
          >
            {ABOUT_PILLARS.map((pillar, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  role="tab"
                  aria-selected={active}
                  aria-controls={`about-panel-${pillar.id}`}
                  type="button"
                  onClick={() => goToChapter(idx)}
                  className={`group flex w-full items-start gap-4 rounded-3xl border px-5 py-4 text-left transition sm:gap-5 sm:px-6 sm:py-5 ${
                    active
                      ? 'border-orange-500/40 bg-orange-50/70 shadow-sm'
                      : 'border-transparent bg-alabaster/45 hover:border-border hover:bg-alabaster'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-semibold tracking-widest ${
                      active ? 'text-orange-600' : 'text-muted'
                    }`}
                  >
                    {pillar.index}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-ink sm:text-lg">
                        {pillar.title}
                      </h3>
                      <ArrowUpRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          active
                            ? 'translate-x-0 text-orange-500'
                            : 'text-muted opacity-0 group-hover:opacity-100'
                        }`}
                      />
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-muted">{pillar.caption}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Dynamic Narrative Stage (clickable dots, prev/next buttons, swipe & keyboard) */}
          <div className="relative [perspective:1200px] lg:col-span-7">
            <div
              id={`about-panel-${activePillar.id}`}
              role="tabpanel"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onMouseMove={handleStageMove}
              onMouseLeave={() => setStageTilt({ rx: 0, ry: 0 })}
              style={{
                transform: reducedMotion
                  ? undefined
                  : `rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg)`,
              }}
              className="relative overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-canvas via-white to-orange-50/40 p-6 shadow-editorial transition-transform duration-300 ease-out focus-visible:outline-orange-500 sm:rounded-[2.25rem] sm:p-10 lg:p-12"
            >
              {/* Top Chapter Bar + Clickable Progress Dots */}
              <div className="mb-7 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-orange-600">
                    Chapter {activePillar.index}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    / {String(total).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex items-center gap-2" aria-label="Chapter indicator">
                  {ABOUT_PILLARS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToChapter(idx)}
                      aria-label={`Go to Chapter ${item.index}: ${item.title}`}
                      aria-current={idx === activeIndex ? 'step' : undefined}
                      className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? 'w-9 bg-orange-500 shadow-sm'
                          : 'w-2.5 bg-border hover:bg-orange-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activePillar.id}
                  initial={reducedMotion ? undefined : { opacity: 0, x: direction * 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, x: direction * -16 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                    {activePillar.title}
                  </h3>
                  <p className="mt-2 font-serif text-lg italic text-orange-600 sm:text-xl">
                    {activePillar.caption}
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-muted sm:mt-6 sm:text-base lg:text-lg">
                    {activePillar.body}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2 sm:mt-8 sm:gap-2.5">
                    {activePillar.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-white px-3.5 py-1.5 font-mono text-xs text-ink shadow-sm sm:px-4"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Explicit Chapter Stepper Controls (works seamlessly on mobile, tablet, laptop & desktop) */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 sm:mt-10 sm:pt-6">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous chapter"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-white px-4 font-mono text-xs font-medium text-ink transition hover:border-orange-500 hover:text-orange-600 active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next chapter"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 font-mono text-xs font-medium text-white transition hover:bg-orange-500 active:scale-95"
                  >
                    <span>Next Chapter</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="font-mono text-[11px] text-muted sm:text-right">
                  <span className="block sm:inline">Candidate: {PROFILE.name}</span>
                  <span className="hidden sm:mx-2 sm:inline">·</span>
                  <span className="block sm:inline">Open to Software &amp; AI Roles</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
