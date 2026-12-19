import { motion } from 'framer-motion';
import { Cpu, ImagePlus, Layers, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { resolveAsset } from '../../data/assets';
import { PROFILE } from '../../data/portfolio';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';

interface FloatingPortrait3DProps {
  heroPointer?: { x: number; y: number };
  onPointerOffset?: (offset: { x: number; y: number }) => void;
}

const NAME_TOKENS = PROFILE.name.split(' ');

type PortraitMood = 'studio' | 'ember' | 'mono';

const MOOD_OPTIONS: { id: PortraitMood; label: string; dot: string }[] = [
  { id: 'studio', label: 'Studio', dot: 'bg-orange-500' },
  { id: 'ember', label: 'Ember', dot: 'bg-amber-500' },
  { id: 'mono', label: 'Mono', dot: 'bg-ink' },
];

export function FloatingPortrait3D({
  heroPointer = { x: 0, y: 0 },
  onPointerOffset,
}: FloatingPortrait3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const reducedMotion = useReducedMotionPreference();

  const bundledPortrait = resolveAsset(PROFILE.portraitPath);
  const [interactiveTilt, setInteractiveTilt] = useState<{
    rx: number;
    ry: number;
    px: number;
    py: number;
  } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [mood, setMood] = useState<PortraitMood>('studio');

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const activePhotoSrc = previewUrl ?? (loadFailed ? undefined : bundledPortrait);
  const hasPhoto = Boolean(activePhotoSrc);

  // Subtle global Hero mouse motion only kicks in when pointer is non-zero
  const hasHeroPointer = Math.abs(heroPointer.x) > 0.01 || Math.abs(heroPointer.y) > 0.01;
  const activeTilt =
    interactiveTilt ??
    (hasHeroPointer
      ? {
          rx: -heroPointer.y * 7.5,
          ry: heroPointer.x * 9.5,
          px: 50 + heroPointer.x * 26,
          py: 50 + heroPointer.y * 26,
        }
      : null);

  const updateTiltFromPoint = (clientX: number, clientY: number) => {
    if (reducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const normX = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5));
    const normY = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5));

    setInteractiveTilt({
      rx: -normY * 18,
      ry: normX * 20,
      px: (normX + 0.5) * 100,
      py: (normY + 0.5) * 100,
    });
    onPointerOffset?.({ x: normX * 2, y: normY * 2 });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    updateTiltFromPoint(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    updateTiltFromPoint(touch.clientX, touch.clientY);
  };

  const handleInteractionEnd = () => {
    setInteractiveTilt(null);
  };

  const handleStageTap = () => {
    if (reducedMotion) return;
    setPulseKey((k) => k + 1);
  };

  const handleLocalPreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
    setLoadFailed(false);
  };

  const sheenX = activeTilt?.px ?? 50;
  const sheenY = activeTilt?.py ?? 35;

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleInteractionEnd}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleInteractionEnd}
      onClick={handleStageTap}
      className="relative z-10 mx-auto w-full max-w-[360px] pb-12 pt-2 [perspective:1200px] touch-pan-y sm:max-w-[440px]"
    >
      {/* 3D Animated Nameplate Centered Above Portrait */}
      <div
        className={`relative z-20 mb-6 text-center transition-transform ${
          interactiveTilt ? 'duration-150' : 'duration-500'
        } ease-out`}
        style={
          reducedMotion || !activeTilt
            ? undefined
            : {
                transform: `perspective(900px) rotateX(${activeTilt.rx * 0.55}deg) rotateY(${activeTilt.ry * 0.65}deg) translateZ(26px)`,
              }
        }
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-orange-500/25 bg-white/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-orange-600 shadow-sm backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-500" />
          Software &amp; AI Developer
        </motion.div>

        <div className="relative flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 [perspective:900px]">
          {NAME_TOKENS.map((word, wIdx) => {
            const isMiddle = word === 'Ahamed';
            return (
              <span key={word} className="inline-flex overflow-hidden py-1">
                {word.split('').map((char, cIdx) => (
                  <motion.span
                    key={`${word}-${cIdx}`}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: 28, rotateX: -75, scale: 0.88 }
                    }
                    animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                    transition={{
                      duration: 0.62,
                      delay: 0.18 + wIdx * 0.16 + cIdx * 0.032,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={
                      reducedMotion
                        ? undefined
                        : {
                            y: -6,
                            scale: 1.12,
                            rotateY: 14,
                            color: '#FF5A1F',
                            transition: { duration: 0.18 },
                          }
                    }
                    className={`inline-block origin-bottom font-display text-3xl font-bold tracking-tight sm:text-4xl xl:text-[2.65rem] ${
                      isMiddle
                        ? 'animate-text-shimmer bg-gradient-to-r from-orange-600 via-orange-400 to-orange-600 bg-clip-text text-transparent'
                        : 'text-3d-extrude text-ink'
                    }`}
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            );
          })}
        </div>

        {/* Animated Kinetic Underline Beam */}
        <motion.div
          aria-hidden="true"
          initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-1 h-[3px] w-40 origin-center rounded-full bg-gradient-to-r from-transparent via-orange-500 to-transparent"
        />
      </div>

      {/* Breathing Warm Studio Aura Halo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-6 top-16 rounded-full blur-3xl transition-colors duration-500 ${
          mood === 'ember'
            ? 'bg-gradient-to-tr from-orange-600/40 via-amber-400/30 to-transparent'
            : mood === 'mono'
              ? 'bg-gradient-to-tr from-ink/20 via-stone-400/15 to-transparent'
              : 'bg-gradient-to-tr from-orange-500/28 via-orange-300/20 to-transparent'
        } ${reducedMotion ? '' : 'animate-halo-pulse'}`}
      />

      {/* Slowly Orbiting Background Architectural Ring */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-20 h-44 w-44 rounded-full border border-dashed border-orange-500/30 animate-orbit-slow sm:h-56 sm:w-56"
        >
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-orange-500 shadow-ember" />
        </div>
      )}

      {/* 3D Layered Portrait Stage (continuous ambient 3D motion when idle; live pointer/touch tilt on interact) */}
      <div
        className={`relative will-change-transform ${
          reducedMotion ? '' : '[transform-style:preserve-3d]'
        } ${!reducedMotion && !activeTilt ? 'animate-portrait-3d' : 'transition-transform duration-150 ease-out'}`}
        style={
          reducedMotion || !activeTilt
            ? undefined
            : {
                transform: `rotateX(${activeTilt.rx}deg) rotateY(${activeTilt.ry}deg) translateZ(8px)`,
              }
        }
      >
        {/* Outer Precision Optical Ring (drifting in background depth) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-3.5 rounded-[2.6rem] border border-dashed border-ink/15 sm:-inset-5 sm:rounded-[2.85rem] ${
            reducedMotion ? '' : 'animate-ring-drift'
          }`}
          style={reducedMotion ? undefined : { transform: 'translateZ(-22px)' }}
        />

        {/* Back Floating Architectural Orange Glass Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2.5 rounded-[2.25rem] border border-orange-500/35 bg-gradient-to-br from-orange-500/15 via-white/45 to-transparent shadow-editorial sm:-inset-3"
          style={reducedMotion ? undefined : { transform: 'translateZ(-38px)' }}
        />

        {/* Deep Offset Charcoal Monolith Plane */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3.5 -right-3.5 h-3/4 w-3/4 rounded-[2rem] bg-ink/90 sm:-bottom-4 sm:-right-4"
          style={reducedMotion ? undefined : { transform: 'translateZ(-58px)' }}
        />

        {/* Main Portrait Card */}
        <div
          className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-white/85 bg-white shadow-editorial"
          style={reducedMotion ? undefined : { transform: 'translateZ(0px)' }}
        >
          {hasPhoto ? (
            <img
              src={activePhotoSrc}
              alt={`${PROFILE.name} portrait`}
              onError={() => setLoadFailed(true)}
              className={`h-full w-full object-cover object-top transition-all duration-500 will-change-transform ${
                reducedMotion ? '' : 'animate-photo-breath'
              } ${mood === 'mono' ? 'grayscale contrast-105' : mood === 'ember' ? 'saturate-110 contrast-[1.03]' : ''}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-ink via-[#1C1B1A] to-[#2B1D17] p-7 pb-10 text-canvas">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-orange-300">
                  Portrait Slot Ready
                </span>
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-orange-500" />
              </div>

              <div className="my-auto text-center">
                <div className="relative mx-auto mb-5 flex h-28 w-28 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/10 font-display text-4xl font-bold tracking-tight text-orange-400 shadow-ember">
                  <span
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-full border border-dashed border-orange-400/25"
                  />
                  {PROFILE.initials}
                </div>
                <p className="font-display text-xl font-semibold text-white">{PROFILE.name}</p>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-white/65">
                  Place your real photograph at
                  <br />
                  <code className="text-orange-300">public/assets/profile-portrait.jpg</code>
                </p>
              </div>

              <div className="flex flex-col items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLocalPreview}
                  className="hidden"
                  aria-label="Preview your real portrait photo locally"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  data-cursor="Upload"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 font-display text-xs font-semibold text-white shadow-ember transition hover:bg-orange-600"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Preview Local Photo
                </button>
              </div>
            </div>
          )}

          {/* Cinematic Diagonal Glass Light Sweep (loops smoothly on mobile & desktop) */}
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent mix-blend-overlay animate-light-sweep"
            />
          )}

          {/* Subtle Optical Lens Viewfinder Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-orange-500/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-orange-500/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-orange-500/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-orange-500/70"
          />

          {/* Interactive Tap / Click Ripple Burst */}
          {pulseKey > 0 && !reducedMotion && (
            <motion.span
              key={pulseKey}
              aria-hidden="true"
              initial={{ opacity: 0.65, scale: 0.25 }}
              animate={{ opacity: 0, scale: 2.3 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-orange-500/80"
            />
          )}

          {/* Realistic Specular Rim Lighting Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-soft-light transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.72), transparent 58%)`,
            }}
          />

          {/* Bottom Studio Caption (crisp dark glass pill clear of white collar & left badge) */}
          {hasPhoto && (
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-2xl border border-white/10 bg-ink/90 px-3 py-2 text-right text-white shadow-editorial backdrop-blur-md sm:bottom-4 sm:right-4 sm:px-4 sm:py-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-orange-300 sm:text-[10px]">
                B.E. CSE · Anna Univ.
              </p>
              <p className="font-display text-xs font-semibold leading-snug sm:text-sm">
                CGPA 8.33 · 2023–2027
              </p>
            </div>
          )}
        </div>

        {/* Floating Depth Satellite 1 (Top Right — visible on mobile, tablet & desktop!) */}
        <div
          className={`glass-panel absolute right-1 top-10 flex items-center gap-2 rounded-2xl px-2.5 py-2 shadow-editorial sm:right-2 sm:top-16 sm:gap-2.5 sm:px-3.5 sm:py-2.5 lg:-right-6 ${
            reducedMotion ? '' : 'animate-sat-a'
          }`}
          style={reducedMotion ? undefined : { transform: 'translateZ(44px)' }}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-orange-500 text-white sm:h-8 sm:w-8">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-muted sm:text-[10px]">
              Focus
            </p>
            <p className="font-display text-[11px] font-semibold text-ink sm:text-xs">
              AI · Full-Stack
            </p>
          </div>
        </div>

        {/* Floating Depth Satellite 2 (Bottom Left — visible on mobile, tablet & desktop!) */}
        <div
          className={`glass-panel absolute -bottom-5 left-2 flex items-center gap-2 rounded-2xl px-2.5 py-2 shadow-editorial sm:-bottom-6 sm:left-5 sm:gap-2.5 sm:px-3.5 sm:py-2.5 ${
            reducedMotion ? '' : 'animate-sat-b'
          }`}
          style={reducedMotion ? undefined : { transform: 'translateZ(52px)' }}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-ink text-white sm:h-8 sm:w-8">
            <Cpu className="h-3.5 w-3.5 text-orange-400 sm:h-4 sm:w-4" />
          </span>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-muted sm:text-[10px]">
              Core Stack
            </p>
            <p className="font-display text-[11px] font-semibold text-ink sm:text-xs">
              Java · Python · React
            </p>
          </div>
        </div>

        {/* Floating Depth Satellite 3 (Top Left Micro Badge — visible on mobile & desktop!) */}
        <div
          className={`glass-panel absolute -top-3 left-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 shadow-sm sm:left-5 sm:px-3 sm:py-1.5 ${
            reducedMotion ? '' : 'animate-sat-c'
          }`}
          style={reducedMotion ? undefined : { transform: 'translateZ(34px)' }}
        >
          <Layers className="h-3 w-3 text-orange-500 sm:h-3.5 sm:w-3.5" />
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-ink sm:text-[10px]">
            3D Depth Stage
          </span>
        </div>
      </div>

      {/* Compact Mobile-Friendly Portrait Lighting Mode Switcher */}
      <div
        className="relative z-20 mt-9 flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          role="radiogroup"
          aria-label="Portrait lighting style"
          className="glass-panel inline-flex items-center gap-1 rounded-full p-1 shadow-sm"
        >
          {MOOD_OPTIONS.map((opt) => {
            const active = mood === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setMood(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider transition ${
                  active
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-muted hover:bg-black/5 hover:text-ink'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
