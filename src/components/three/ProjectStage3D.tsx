import { Float } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Pause, Play } from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { resolveAsset } from '../../data/assets';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';
import type { ProjectItem } from '../../types/portfolio';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

function ProjectArtifactMesh({
  theme,
  hovered,
  reducedMotion,
}: {
  theme: ProjectItem['visualTheme'];
  hovered: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const speed = hovered ? 0.7 : 0.22;
    groupRef.current.rotation.y += delta * speed;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      hovered ? 0.25 : 0.08,
      0.08
    );
  });

  if (theme === 'ai-voice') {
    return (
      <group ref={groupRef}>
        <Float speed={reducedMotion ? 0 : 1.8} floatIntensity={0.4}>
          <mesh>
            <torusKnotGeometry args={[0.85, 0.22, 128, 24]} />
            <meshStandardMaterial color="#FF5A1F" roughness={0.22} metalness={0.45} />
          </mesh>
          <mesh>
            <torusGeometry args={[1.55, 0.025, 16, 100]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.3} metalness={0.6} />
          </mesh>
        </Float>
      </group>
    );
  }

  if (theme === 'waveform') {
    const bars = [-1.2, -0.75, -0.3, 0.15, 0.6, 1.05];
    const heights = [0.65, 1.25, 1.8, 1.35, 0.9, 0.55];
    return (
      <group ref={groupRef}>
        {bars.map((x, idx) => (
          <Float key={x} speed={reducedMotion ? 0 : 1.4 + idx * 0.2} floatIntensity={0.25}>
            <mesh position={[x, 0, 0]}>
              <boxGeometry args={[0.24, heights[idx], 0.24]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#FF5A1F' : '#FAF8F5'}
                roughness={0.28}
                metalness={0.35}
              />
            </mesh>
          </Float>
        ))}
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      <Float speed={reducedMotion ? 0 : 1.5} floatIntensity={0.28}>
        {/* Stacked relational query discs representing SQL schema & AST lint checks */}
        {[0.58, 0, -0.58].map((y, idx) => (
          <group key={y} position={[0, y, 0]}>
            <mesh>
              <cylinderGeometry args={[0.92, 0.92, 0.24, 48]} />
              <meshStandardMaterial
                color={idx === 1 ? '#FF5A1F' : '#FAF8F5'}
                roughness={0.24}
                metalness={0.45}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.13, 0]}>
              <torusGeometry args={[0.94, 0.02, 12, 64]} />
              <meshStandardMaterial
                color={idx === 1 ? '#FFFFFF' : '#FF5A1F'}
                roughness={0.25}
                metalness={0.6}
              />
            </mesh>
          </group>
        ))}
        {/* Precision vertical lint scan ring */}
        <mesh rotation={[0.35, 0.6, 0]}>
          <torusGeometry args={[1.38, 0.024, 16, 80]} />
          <meshStandardMaterial color="#FF763C" roughness={0.2} metalness={0.65} />
        </mesh>
      </Float>
    </group>
  );
}

function AmbientStageFallback({ project }: { project: ProjectItem }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-orange-500/35" />
        <span className="absolute inset-4 rounded-full border border-dashed border-white/25" />
        <span className="font-display text-3xl font-bold text-orange-400">{project.index}</span>
      </div>
    </div>
  );
}

interface ProjectStage3DProps {
  project: ProjectItem;
  hovered: boolean;
  forceMount?: boolean;
}

export function ProjectStage3D({
  project,
  hovered,
  forceMount = false,
}: ProjectStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const bundledVideo = resolveAsset(project.video);
  const bundledThumb = resolveAsset(project.thumbnail);
  const [loadFailed, setLoadFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [inView, setInView] = useState(forceMount);
  const [contextLost, setContextLost] = useState(false);

  const defaultRate = project.videoPlaybackRate ?? 1;
  const [speed, setSpeed] = useState(defaultRate);
  const [isPaused, setIsPaused] = useState(false);

  const showVideo = Boolean(bundledVideo) && !videoFailed;
  const showImage = !showVideo && Boolean(bundledThumb) && !loadFailed;
  const hasMedia = showVideo || showImage;

  // Enforce silent playback and active speed (defaults to 2.00x) reliably across browsers
  useEffect(() => {
    const video = videoRef.current;
    if (!showVideo || !video) return;

    const enforcePlayback = () => {
      video.defaultMuted = true;
      video.muted = true;
      video.volume = 0;
      if (video.playbackRate !== speed) {
        video.playbackRate = speed;
      }
    };

    enforcePlayback();
    video.addEventListener('loadedmetadata', enforcePlayback);
    video.addEventListener('canplay', enforcePlayback);
    video.addEventListener('play', enforcePlayback);
    video.addEventListener('ratechange', enforcePlayback);
    video.addEventListener('volumechange', enforcePlayback);

    if (isPaused) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore autoplay promise rejection if browser delays playback until interaction
        });
      }
    }

    return () => {
      video.removeEventListener('loadedmetadata', enforcePlayback);
      video.removeEventListener('canplay', enforcePlayback);
      video.removeEventListener('play', enforcePlayback);
      video.removeEventListener('ratechange', enforcePlayback);
      video.removeEventListener('volumechange', enforcePlayback);
    };
  }, [showVideo, bundledVideo, speed, isPaused]);

  // Mount WebGL canvas only when near the viewport to stay safely under browser WebGL context caps
  useEffect(() => {
    if (hasMedia || forceMount) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
        });
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMedia, forceMount]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-ink via-[#1C1917] to-[#2D1A12] ${
        hasMedia ? 'aspect-[16/9]' : 'h-64 sm:h-72'
      }`}
    >
      {/* Subtle radial stage glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/20 blur-3xl transition-opacity duration-500 ${
          hovered ? 'opacity-100' : 'opacity-60'
        }`}
      />

      {showVideo ? (
        <>
          <video
            ref={videoRef}
            src={bundledVideo}
            poster={bundledThumb}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={`${project.title} demo video`}
            onError={() => setVideoFailed(true)}
            className="h-full w-full cursor-pointer object-cover"
          />
          {/* Minimal Mobile-Friendly Playback Micro-Controls (always muted!) */}
          <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsPaused((p) => !p);
              }}
              aria-label={isPaused ? 'Play demo video' : 'Pause demo video'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition hover:border-orange-400 hover:bg-orange-500 active:scale-95"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSpeed((s) => (s === 2 ? 1 : 2));
              }}
              aria-label={`Toggle playback speed (currently ${speed}x)`}
              className="inline-flex h-8 items-center justify-center rounded-full border border-white/20 bg-black/60 px-2.5 font-mono text-[10px] font-semibold text-white backdrop-blur-md transition hover:border-orange-400 hover:bg-orange-500 active:scale-95"
            >
              {speed}.0x
            </button>
          </div>
        </>
      ) : showImage ? (
        <img
          src={bundledThumb}
          alt={project.title}
          onError={() => setLoadFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : inView && !contextLost ? (
        <CanvasErrorBoundary fallback={<AmbientStageFallback project={project} />}>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.5]}
            camera={{ position: [0, 0.15, 5.05], fov: 44 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.85} />
              <directionalLight position={[4, 5, 5]} intensity={1.4} color="#FFF8F3" />
              <pointLight
                position={[-3, -2, 3]}
                intensity={hovered ? 1.5 : 1.1}
                color="#FF5A1F"
              />
              <ProjectArtifactMesh
                theme={project.visualTheme}
                hovered={hovered}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        <AmbientStageFallback project={project} />
      )}

      {!hasMedia && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-orange-300 backdrop-blur-md">
            {project.index} · {project.category}
          </span>
        </div>
      )}
    </div>
  );
}
