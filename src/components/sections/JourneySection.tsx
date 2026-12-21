import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { JOURNEY_NODES } from '../../data/portfolio';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';
import { GatherText } from '../motion/GatherText';
import { SectionHeading } from '../motion/SectionHeading';
import {
  JourneyTraveler3D,
  type TravelerMotionState,
} from '../three/JourneyTraveler3D';

gsap.registerPlugin(ScrollTrigger);

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const travelerWrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const anchorsRef = useRef<number[]>([]);
  const lastProgressRef = useRef(0);
  const motionRef = useRef<TravelerMotionState>({
    hopU: 0,
    segIdx: 0,
    progress: 0,
    direction: 1,
    scrollDir: 1,
  });

  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const [activeMilestone, setActiveMilestone] = useState(0);

  useEffect(() => {
    const listEl = listRef.current;
    const sectionEl = sectionRef.current;
    const spineEl = spineRef.current;
    const travelerEl = travelerWrapRef.current;
    if (!listEl || !sectionEl || !spineEl) return;

    const count = JOURNEY_NODES.length;

    // Measure exact vertical centers of each milestone dot relative to listEl
    const measureAnchors = () => {
      const listRect = listEl.getBoundingClientRect();
      anchorsRef.current = nodeRefs.current.map((el, idx) => {
        if (!el) return (idx / Math.max(1, count - 1)) * Math.max(100, listEl.offsetHeight - 80);
        const r = el.getBoundingClientRect();
        return r.top - listRect.top + 48;
      });
    };

    const applyTravelerPosition = (rawProgress: number) => {
      const progress = Math.max(0, Math.min(1, rawProgress));
      const anchors = anchorsRef.current;
      const maxSeg = Math.max(1, count - 1);
      const scaled = progress * maxSeg;
      const segIdx = Math.min(maxSeg - 1, Math.floor(scaled));
      const hopU = progress >= 1 ? 1 : scaled - segIdx;

      const prevP = lastProgressRef.current;
      const scrollDir = progress >= prevP ? 1 : -1;
      lastProgressRef.current = progress;

      // Keep feet planted during anticipation [0..0.16] and landing [0.78..1.0],
      // traveling cleanly between milestone ledges only while airborne [0.16..0.78]
      const flightPhase =
        hopU <= 0.16 ? 0 : hopU >= 0.78 ? 1 : smoothstep((hopU - 0.16) / (0.78 - 0.16));

      const yStart = anchors[segIdx] ?? 48;
      const yEnd = anchors[segIdx + 1] ?? yStart;
      const currentY = yStart + (yEnd - yStart) * flightPhase;

      if (travelerEl) {
        travelerEl.style.transform = `translate3d(0, ${currentY}px, 0)`;
      }

      motionRef.current = {
        hopU: progress >= 1 ? 0 : hopU,
        segIdx,
        progress,
        direction: segIdx % 2 === 0 ? 1 : -1,
        scrollDir,
      };

      const nearest = Math.round(progress * maxSeg);
      setActiveMilestone((prev) => (prev === nearest ? prev : nearest));
    };

    measureAnchors();
    applyTravelerPosition(0);

    if (reducedMotion) return;

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureAnchors();
            applyTravelerPosition(lastProgressRef.current);
            ScrollTrigger.refresh();
          })
        : null;
    resizeObserver?.observe(listEl);

    const ctx = gsap.context(() => {
      // Animate orange vertical progress spine
      gsap.fromTo(
        spineEl,
        { scaleY: 0.08 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: listEl,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.25,
            onRefresh: () => {
              measureAnchors();
              applyTravelerPosition(lastProgressRef.current);
            },
            onUpdate: (self) => {
              applyTravelerPosition(self.progress);
            },
          },
        }
      );
    }, sectionEl);

    return () => {
      resizeObserver?.disconnect();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative scroll-mt-20 overflow-hidden border-t border-border bg-white py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <SectionHeading index="05" label="Education & Journey" icon={GraduationCap} />
            <GatherText
              as="h2"
              text="An academic & technical progression."
              accent="progression"
              className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            />
          </div>

          <GatherText
            as="p"
            text="Scroll down to follow the 3D traveler hopping milestone by milestone—and scroll back up to smoothly rewind each step."
            delay={0.12}
            className="max-w-md text-sm leading-relaxed text-muted"
          />
        </div>

        {/* Dedicated left lane keeps the 3D character clear of card text, dates & badges */}
        <div
          ref={listRef}
          className="journey-list relative mt-14 pl-20 sm:mt-16 sm:pl-28 lg:pl-32"
        >
          {/* Static Spine Track */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-[34px] top-6 w-[2px] bg-border sm:left-[48px] lg:left-[56px]"
          />
          {/* Animated Orange Progress Spine */}
          <div
            ref={spineRef}
            aria-hidden="true"
            className="absolute bottom-6 left-[34px] top-6 w-[2px] origin-top bg-gradient-to-b from-orange-500 via-orange-400 to-ink sm:left-[48px] lg:left-[56px]"
          />

          {/* Scroll-Synchronized 3D Male Traveler */}
          {!reducedMotion && (
            <div
              ref={travelerWrapRef}
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 z-20 will-change-transform ${
                isMobile
                  ? '-left-2 -mt-[78px] h-[94px] w-[82px]'
                  : 'left-0 -mt-[100px] h-[118px] w-[104px] lg:left-2'
              }`}
              style={{ transform: 'translate3d(0, 48px, 0)' }}
            >
              <JourneyTraveler3D motionRef={motionRef} />
            </div>
          )}

          <div className="space-y-10 sm:space-y-12">
            {JOURNEY_NODES.map((node, index) => {
              const isReached = index <= activeMilestone;
              return (
                <motion.div
                  key={node.id}
                  ref={(el) => {
                    nodeRefs.current[index] = el;
                  }}
                  initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.45, delay: index * 0.06 }}
                  className={`journey-node group relative grid grid-cols-1 gap-4 rounded-[2rem] border p-6 transition hover:-translate-y-1 hover:shadow-editorial sm:p-8 lg:grid-cols-12 lg:items-center ${
                    isReached
                      ? 'border-orange-500/40 bg-white shadow-sm'
                      : 'border-border bg-canvas/65 hover:border-orange-500/40 hover:bg-white'
                  }`}
                >
                  {/* Milestone Platform Ledge on the Spine */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[58px] top-11 flex h-3.5 w-7 items-center justify-center rounded-full border transition-all duration-300 sm:-left-[78px] sm:h-4 sm:w-8 lg:-left-[86px] ${
                      isReached
                        ? 'border-orange-500 bg-orange-50 shadow-ember'
                        : 'border-border bg-white'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                        isReached ? 'bg-orange-500' : 'bg-ink/25'
                      }`}
                    />
                  </span>

                  <div className="lg:col-span-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-orange-500/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-orange-600">
                        0{index + 1} · {node.type}
                      </span>
                      {node.highlight && (
                        <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium text-white">
                          {node.highlight}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-mono text-xs text-muted">{node.period}</p>
                    <p className="mt-1 font-mono text-xs text-muted">{node.location}</p>
                  </div>

                  <div className="lg:col-span-8">
                    <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                      {node.title}
                    </h3>
                    <p className="mt-1 font-serif text-lg italic text-orange-600">
                      {node.organization}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                      {node.summary}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
