import { Float, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

function InteractiveKnot({
  boosted,
  pointer,
  reducedMotion,
}: {
  boosted: boolean;
  pointer: { x: number; y: number };
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.35,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.25,
        0.06
      );
    }
    if (meshRef.current) {
      const speed = boosted ? 1.2 : 0.35;
      meshRef.current.rotation.y += delta * speed;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.35;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * (boosted ? 0.55 : 0.25);
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={reducedMotion ? 0 : 1.5} floatIntensity={0.45}>
        <mesh ref={meshRef}>
          <torusKnotGeometry args={[1.05, 0.28, 160, 28]} />
          <meshStandardMaterial
            color={boosted ? '#FF763C' : '#FF5A1F'}
            roughness={0.18}
            metalness={0.55}
          />
        </mesh>
        <mesh ref={ringRef}>
          <torusGeometry args={[1.85, 0.025, 16, 100]} />
          <meshStandardMaterial color="#FAF8F5" roughness={0.3} metalness={0.6} />
        </mesh>
      </Float>
      {!reducedMotion && (
        <Sparkles
          count={boosted ? 44 : 28}
          scale={[5, 4, 4]}
          size={boosted ? 2.6 : 2}
          speed={boosted ? 0.6 : 0.3}
          color="#FF763C"
        />
      )}
    </group>
  );
}

export function ContactSculptureScene() {
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const [boosted, setBoosted] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [contextLost, setContextLost] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  return (
    <div
      onClick={() => setBoosted((prev) => !prev)}
      onMouseMove={handleMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setBoosted((prev) => !prev);
        }
      }}
      aria-label="Interactive 3D sculpture. Activate to toggle rotation tempo."
      className="relative h-[300px] w-full cursor-pointer overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#191817] via-ink to-[#261610] sm:h-[360px]"
    >
      <div className="pointer-events-none absolute left-5 top-4 z-10 flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full bg-orange-500 ${boosted ? 'animate-ping' : ''}`}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">
          {boosted
            ? 'High-Energy Mode · Click to calm'
            : 'Interactive 3D Object · Click to energize'}
        </span>
      </div>

      {contextLost ? (
        <div className="flex h-full w-full items-center justify-center p-6 text-center font-mono text-xs text-white/60">
          Ready to collaborate — reach out via email, LinkedIn, or the form.
        </div>
      ) : (
        <CanvasErrorBoundary>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0, 0.2, 5.8], fov: 44 }}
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
              <directionalLight position={[4, 5, 4]} intensity={1.5} color="#FFF8F3" />
              <pointLight position={[-3, -2, 3]} intensity={1.2} color="#FF5A1F" />
              <InteractiveKnot
                boosted={boosted}
                pointer={pointer}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
