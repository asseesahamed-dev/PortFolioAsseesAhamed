import { motion } from 'framer-motion';
import { Cpu, ImagePlus, Layers, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { resolveAsset } from '../../data/assets';
import { PROFILE } from '../../data/portfolio';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';

interface FloatingPortrait3DProps {
  heroPointer?: { x: number; y: number };
  onPointerOffset?: (offset: { x: number; y: number }) => void;
}

const NAME_TOKENS = PROFILE.name.split(' ');

export function FloatingPortrait3D({
  heroPointer = { x: 0, y: 0 },
  onPointerOffset,
}: FloatingPortrait3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();

  const bundledPortrait = resolveAsset(PROFILE.portraitPath);
  const [localTilt, setLocalTilt] = useState<{ rx: number; ry: number; px: number; py: number } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const activePhotoSrc = previewUrl ?? (loadFailed ? undefined : bundledPortrait);
  const hasPhoto = Boolean(activePhotoSrc);
  const disable3D = reducedMotion || isMobile;

  // Combine direct card hover tilt with subtle global Hero mouse parallax
  const tilt = localTilt ?? {
    rx: -heroPointer.y * 5.5,
    ry: heroPointer.x * 6.5,
    px: 50 + heroPointer.x * 22,
    py: 50 + heroPointer.y * 22,
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disable3D || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    setLocalTilt({
      rx: -normY * 14,
      ry: normX * 16,
      px: (normX + 0.5) * 100,
      py: (normY + 0.5) * 100,
    });

    onPointerOffset?.({ x: normX * 2, y: normY * 2 });
  };

  const handleMouseLeave = () => {
    setLocalTilt(null);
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

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative z-10 mx-auto w-full max-w-[440px] pb-12 pt-2 [perspective:1200px]"
    >
      {/* 3D Animated Nameplate Centered Above Portrait */}
      <div
        className={`relative z-20 mb-6 text-center transition-transform ${
          localTilt ? 'duration-150' : 'duration-500'
        } ease-out`}
        style={
          disable3D
            ? undefined
            : {
                transform: `perspective(900px) rotateX(${tilt.rx * 0.7}deg) rotateY(${tilt.ry * 0.85}deg) translateZ(24px)`,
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

      {/* Ambient Depth Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 top-16 rounded-full bg-gradient-to-tr from-orange-500/22 via-orange-200/20 to-transparent blur-3xl"
      />

      {/* 3D Layered Portrait Stage */}
      <div
        className={`relative transition-transform ${
          localTilt ? 'duration-150' : 'duration-500'
        } ease-out ${disable3D ? '' : '[transform-style:preserve-3d]'}`}
        style={{
          transform: disable3D
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Precision Optical Orbit Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-5 hidden rounded-[2.75rem] border border-dashed border-ink/10 sm:block"
          style={disable3D ? undefined : { transform: 'translateZ(-20px)' }}
        />

        {/* Back Floating Architectural Frame */}
        <div
          aria-hidden="true"
          className="absolute -inset-3 rounded-[2.25rem] border border-orange-500/30 bg-gradient-to-br from-orange-500/12 via-white/45 to-transparent shadow-editorial"
          style={disable3D ? undefined : { transform: 'translateZ(-36px)' }}
        />

        {/* Subtle Offset Charcoal Accent Plane */}
        <div
          aria-hidden="true"
          className="absolute -bottom-4 -right-4 h-3/4 w-3/4 rounded-[2rem] bg-ink/90"
          style={disable3D ? undefined : { transform: 'translateZ(-56px)' }}
        />

        {/* Main Portrait Card */}
        <div
          className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-editorial"
          style={disable3D ? undefined : { transform: 'translateZ(0px)' }}
        >
          {hasPhoto ? (
            <img
              src={activePhotoSrc}
              alt={`${PROFILE.name} portrait`}
              onError={() => setLoadFailed(true)}
              className="h-full w-full object-cover object-top transition-transform duration-500"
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

          {/* Realistic Specular Rim Lighting Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-soft-light transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${tilt.px}% ${tilt.py}%, rgba(255,255,255,0.68), transparent 58%)`,
            }}
          />

          {/* Bottom Studio Caption (crisp dark glass pill clear of white collar & left badge) */}
          {hasPhoto && (
            <div className="pointer-events-none absolute bottom-4 right-4 rounded-2xl border border-white/10 bg-ink/90 px-4 py-2.5 text-right text-white shadow-editorial backdrop-blur-md">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-orange-300">
                B.E. CSE · Anna Univ.
              </p>
              <p className="font-display text-sm font-semibold leading-snug">
                CGPA 8.33 · 2023–2027
              </p>
            </div>
          )}
        </div>

        {/* Floating Depth Satellite 1 (Top Right — inset safely on tablet, offset on desktop) */}
        <div
          className={`glass-panel absolute right-2 top-16 hidden rounded-2xl px-3.5 py-2.5 shadow-editorial sm:flex sm:items-center sm:gap-2.5 lg:-right-6 ${
            disable3D ? '' : 'animate-float-3d'
          }`}
          style={disable3D ? undefined : { transform: 'translateZ(42px)' }}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Focus</p>
            <p className="font-display text-xs font-semibold text-ink">AI · Full-Stack</p>
          </div>
        </div>

        {/* Floating Depth Satellite 2 (Bottom Left) */}
        <div
          className="glass-panel absolute -bottom-6 left-5 hidden rounded-2xl px-3.5 py-2.5 shadow-editorial sm:flex sm:items-center sm:gap-2.5"
          style={disable3D ? undefined : { transform: 'translateZ(52px)' }}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-white">
            <Cpu className="h-4 w-4 text-orange-400" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Core Stack</p>
            <p className="font-display text-xs font-semibold text-ink">Java · Python · React</p>
          </div>
        </div>

        {/* Floating Depth Satellite 3 (Top Left Micro Badge) */}
        <div
          className="glass-panel absolute -top-3 left-5 hidden items-center gap-1.5 rounded-full px-3 py-1.5 shadow-sm md:flex"
          style={disable3D ? undefined : { transform: 'translateZ(30px)' }}
        >
          <Layers className="h-3.5 w-3.5 text-orange-500" />
          <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-ink">
            3D Depth Stage
          </span>
        </div>
      </div>
    </div>
  );
}
