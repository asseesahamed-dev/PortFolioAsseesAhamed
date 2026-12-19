import { Float, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

interface ParallaxGroupProps {
  pointer: { x: number; y: number };
  reducedMotion: boolean;
}

function HeroSculptures({ pointer, reducedMotion }: ParallaxGroupProps) {
  const groupRef = useRef<THREE.Group>(null);
  const torusRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const icosaRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.28,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.18,
        0.05
      );
    }
    if (torusRef.current) {
      torusRef.current.rotation.z += delta * 0.18;
      torusRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.35;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= delta * 0.08;
    }
    if (icosaRef.current) {
      icosaRef.current.rotation.y -= delta * 0.24;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={0.4} floatIntensity={0.6}>
        <mesh ref={torusRef} position={[2.4, 0.9, -1.6]}>
          <torusGeometry args={[1.25, 0.045, 24, 96]} />
          <meshStandardMaterial color="#FF5A1F" roughness={0.22} metalness={0.55} />
        </mesh>
      </Float>

      <mesh ref={outerRingRef} position={[2.25, 0.6, -2.5]} rotation={[0.4, -0.3, 0]}>
        <torusGeometry args={[2.1, 0.015, 16, 120]} />
        <meshStandardMaterial color="#121212" transparent opacity={0.18} roughness={0.4} />
      </mesh>

      <Float speed={reducedMotion ? 0 : 1.8} rotationIntensity={0.6} floatIntensity={0.7}>
        <mesh ref={icosaRef} position={[-2.6, -1.0, -1.2]}>
          <icosahedronGeometry args={[0.58, 0]} />
          <meshStandardMaterial
            color="#121212"
            roughness={0.35}
            metalness={0.75}
            wireframe
          />
        </mesh>
      </Float>

      <Float speed={reducedMotion ? 0 : 1.2} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh position={[3.1, -1.4, -2.2]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#FF763C" roughness={0.2} metalness={0.35} />
        </mesh>
      </Float>

      <Float speed={reducedMotion ? 0 : 1.5} rotationIntensity={0.35} floatIntensity={0.45}>
        <mesh position={[-1.9, 1.55, -2.5]}>
          <torusKnotGeometry args={[0.35, 0.09, 80, 16]} />
          <meshStandardMaterial color="#E5E0D8" roughness={0.3} metalness={0.4} />
        </mesh>
      </Float>

      {!reducedMotion && (
        <Sparkles
          count={42}
          scale={[9.5, 5.5, 4]}
          size={2.2}
          speed={0.25}
          opacity={0.45}
          color="#FF5A1F"
        />
      )}
    </group>
  );
}

interface HeroBackdropSceneProps {
  pointer: { x: number; y: number };
}

export function HeroBackdropScene({ pointer }: HeroBackdropSceneProps) {
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const [contextLost, setContextLost] = useState(false);

  const fallback = (
    <div className="h-full w-full bg-gradient-to-br from-orange-50/45 via-transparent to-alabaster/60" />
  );

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {contextLost ? (
        fallback
      ) : (
        <CanvasErrorBoundary fallback={fallback}>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0, 0, 5.8], fov: 45 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.85} />
              <directionalLight position={[5, 6, 5]} intensity={1.3} color="#FFF8F3" />
              <pointLight position={[-4, -2, 3]} intensity={0.9} color="#FF5A1F" />
              <HeroSculptures pointer={pointer} reducedMotion={reducedMotion} />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
