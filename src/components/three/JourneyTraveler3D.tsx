import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useIsMobileViewport } from '../../hooks/useReducedMotionPreference';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

export interface TravelerMotionState {
  /** Normalized progress within the current hop segment [0..1] */
  hopU: number;
  /** Current segment index (0 .. N-2) */
  segIdx: number;
  /** Normalized overall scroll progress [0..1] */
  progress: number;
  /** Alternating subtle jump direction (+1 / -1) for body yaw & arc */
  direction: number;
  /** Scroll sign: +1 scrolling down, -1 scrolling up */
  scrollDir: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Computes realistic pose angles (crouch -> gravity leap -> impact absorb -> settle)
 * deterministically from normalized hop progress `u` in [0, 1].
 * Reversing `u` (scrolling up) smoothly reverses every limb and particle.
 */
function computeJumpKinematics(u: number) {
  const anticipationEnd = 0.16;
  const flightEnd = 0.78;
  const absorbEnd = 0.92;

  let arcHeight = 0; // 0 = grounded, 1 = apex
  let kneeBend = 0; // radians, positive bends knees backward/down
  let hipFlex = 0; // radians, positive lifts thighs forward
  let torsoPitch = 0; // radians, positive leans forward
  let armSwing = 0; // radians, positive raises arms forward/up
  let elbowBend = 0.22; // natural slight elbow bend
  let crouchOffset = 0; // local Y dip when crouching / absorbing landing
  let lateralArc = 0; // subtle outward jump arc for visual depth
  let impact = 0; // [0..1] landing ripple/particle progress

  if (u > 0 && u < anticipationEnd) {
    const t = Math.sin((u / anticipationEnd) * Math.PI * 0.5);
    crouchOffset = -0.22 * t;
    kneeBend = 0.62 * t;
    hipFlex = 0.42 * t;
    torsoPitch = 0.28 * t;
    armSwing = -0.55 * t;
    elbowBend = 0.45 * t + 0.22;
  } else if (u >= anticipationEnd && u < flightEnd) {
    const f = (u - anticipationEnd) / (flightEnd - anticipationEnd);
    // Gravity parabola: 4*f*(1-f) peaks smoothly at 1.0 when f=0.5
    arcHeight = 4 * f * (1 - f);
    lateralArc = Math.sin(f * Math.PI) * 0.34;
    // Takeoff push -> mid-air tuck -> landing reach
    const tuck = Math.sin(f * Math.PI);
    hipFlex = 0.65 * tuck + (f > 0.7 ? 0.22 * (1 - (f - 0.7) / 0.3) : 0);
    kneeBend = 0.85 * tuck;
    torsoPitch = 0.22 - 0.18 * f;
    // Arms lift strongly on launch and sweep slightly out for mid-air balance
    armSwing = Math.sin(f * Math.PI * 0.92) * 1.15 - 0.18;
    elbowBend = 0.55 * tuck + 0.28;
    crouchOffset = 0;
  } else if (u >= flightEnd && u < absorbEnd) {
    const l = (u - flightEnd) / (absorbEnd - flightEnd);
    const wave = Math.sin(l * Math.PI);
    crouchOffset = -0.2 * wave;
    kneeBend = 0.58 * wave;
    hipFlex = 0.36 * wave;
    torsoPitch = 0.24 * wave;
    armSwing = 0.32 * wave - 0.08 * (1 - wave);
    elbowBend = 0.42 * wave + 0.24;
    impact = l;
  } else if (u >= absorbEnd && u < 1) {
    const s = smoothstep((u - absorbEnd) / (1 - absorbEnd));
    impact = 1 - s * 0.01;
    // Gentle settle into confident standing posture
    torsoPitch = 0.04 * (1 - s);
    elbowBend = 0.22;
  }

  return {
    arcHeight,
    kneeBend,
    hipFlex,
    torsoPitch,
    armSwing,
    elbowBend,
    crouchOffset,
    lateralArc,
    impact,
  };
}

function ArticulatedTravelerMesh({
  motionRef,
}: {
  motionRef: MutableRefObject<TravelerMotionState>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const particleRefs = useRef<(THREE.Mesh | null)[]>([]);

  const particleDirs = useMemo(() => {
    const count = 6;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + 0.3;
      return {
        x: Math.cos(angle),
        z: Math.sin(angle),
        yLift: 0.16 + (i % 2) * 0.09,
      };
    });
  }, []);

  // Materials defined once for clean studio lighting & zero GC churn
  const materials = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({ color: '#DDA783', roughness: 0.56, metalness: 0.04 }),
      hair: new THREE.MeshStandardMaterial({ color: '#1F1B18', roughness: 0.72, metalness: 0.05 }),
      jacket: new THREE.MeshStandardMaterial({ color: '#17171A', roughness: 0.62, metalness: 0.12 }),
      shirt: new THREE.MeshStandardMaterial({ color: '#FAF8F5', roughness: 0.68, metalness: 0.02 }),
      orange: new THREE.MeshStandardMaterial({
        color: '#FF5A1F',
        roughness: 0.36,
        metalness: 0.25,
        emissive: '#FF5A1F',
        emissiveIntensity: 0.16,
      }),
      pants: new THREE.MeshStandardMaterial({ color: '#2E2F36', roughness: 0.7, metalness: 0.05 }),
      shoeWhite: new THREE.MeshStandardMaterial({ color: '#FAF8F5', roughness: 0.5, metalness: 0.06 }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame(() => {
    const { hopU, direction, progress } = motionRef.current;
    const k = computeJumpKinematics(hopU);

    if (rootRef.current) {
      // Base height puts sneakers cleanly onto the milestone ledge plane y = -1.08
      rootRef.current.position.y = -0.13 + k.crouchOffset + k.arcHeight * 0.52;
      rootRef.current.position.x = k.lateralArc * direction * 0.55;
      // Subtle dynamic turn toward direction of leap while staying readable to viewer
      const targetYaw = 0.28 * direction + Math.sin(hopU * Math.PI) * 0.32 * direction;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetYaw, 0.25);
    }

    if (bodyRef.current) {
      bodyRef.current.rotation.x = k.torsoPitch * 0.45;
      bodyRef.current.rotation.z = -direction * k.arcHeight * 0.08;
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.x = k.torsoPitch * 0.55;
      // Subtle spine twist during jump
      torsoRef.current.rotation.y = Math.sin(hopU * Math.PI) * 0.14 * direction;
    }

    if (headRef.current) {
      // Keep gaze gently level toward viewer/milestone ahead
      headRef.current.rotation.x = -k.torsoPitch * 0.45;
      headRef.current.rotation.y = Math.sin(progress * Math.PI * 2) * 0.08;
    }

    // Opposite natural arm counterbalance
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -k.armSwing * 0.92;
      rightArmRef.current.rotation.x = -k.armSwing * 1.05;
      leftArmRef.current.rotation.z = 0.12 + k.arcHeight * 0.24;
      rightArmRef.current.rotation.z = -(0.12 + k.arcHeight * 0.24);
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = -k.elbowBend;
      rightForearmRef.current.rotation.x = -k.elbowBend * 0.92;
    }

    // Legs & knees (subtle stagger mid-air for athletic realism)
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -k.hipFlex * 0.96 - k.arcHeight * 0.16;
      rightLegRef.current.rotation.x = -k.hipFlex * 0.8 + k.arcHeight * 0.18;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.x = k.kneeBend * 1.08;
      rightShinRef.current.rotation.x = k.kneeBend * 0.9;
    }

    // Grounded contact shadow shrinks cleanly with jump altitude
    if (shadowRef.current) {
      const s = 1 - k.arcHeight * 0.45;
      shadowRef.current.scale.set(s, s, 1);
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.28 * (1 - k.arcHeight * 0.65);
    }

    // Deterministic landing shockwave ring
    if (rippleRef.current) {
      const active = hopU >= 0.78 && hopU < 0.99;
      rippleRef.current.visible = active;
      if (active) {
        const t = (hopU - 0.78) / 0.21;
        const sc = 0.4 + t * 1.35;
        rippleRef.current.scale.set(sc, sc, 1);
        const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - t) * 0.65;
      }
    }

    // Deterministic micro landing particles (reverse cleanly on scroll up!)
    const showParticles = hopU >= 0.78 && hopU < 0.99;
    const pt = showParticles ? (hopU - 0.78) / 0.21 : 0;
    particleRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.visible = showParticles;
      if (showParticles) {
        const d = particleDirs[i];
        const radius = 0.14 + pt * 0.56;
        mesh.position.set(
          d.x * radius,
          -1.02 + Math.sin(pt * Math.PI) * d.yLift,
          d.z * radius
        );
        const sc = (1 - pt) * 0.95;
        mesh.scale.setScalar(Math.max(0.001, sc));
      }
    });
  });

  return (
    <group>
      {/* Subtle grounded platform shadow */}
      <mesh ref={shadowRef} position={[0, -1.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 32]} />
        <meshBasicMaterial color="#121212" transparent opacity={0.28} />
      </mesh>

      {/* Landing orange shockwave ring */}
      <mesh ref={rippleRef} visible={false} position={[0, -1.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.46, 36]} />
        <meshBasicMaterial color="#FF5A1F" transparent opacity={0.6} />
      </mesh>

      {/* Landing dust micro-particles */}
      {particleDirs.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            particleRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#FF5A1F' : '#FAF8F5'}
            roughness={0.35}
            emissive={i % 2 === 0 ? '#FF5A1F' : '#000000'}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}

      {/* Articulated 3D Male Figure (smart-casual dark blazer, white shirt, orange accent) */}
      <group ref={rootRef} scale={0.95}>
        <group ref={bodyRef}>
          {/* Pelvis / Belt */}
          <mesh position={[0, -0.02, 0]} material={materials.pants}>
            <boxGeometry args={[0.38, 0.16, 0.24]} />
          </mesh>
          <mesh position={[0, 0.06, 0]} material={materials.jacket}>
            <boxGeometry args={[0.4, 0.055, 0.255]} />
          </mesh>

          {/* Torso pivot */}
          <group ref={torsoRef} position={[0, 0.08, 0]}>
            {/* White crew/dress shirt inner front */}
            <mesh position={[0, 0.31, 0.015]} material={materials.shirt}>
              <boxGeometry args={[0.38, 0.56, 0.23]} />
            </mesh>
            {/* Tailored smart-casual jacket back & sides */}
            <mesh position={[-0.145, 0.3, -0.005]} material={materials.jacket}>
              <boxGeometry args={[0.17, 0.58, 0.255]} />
            </mesh>
            <mesh position={[0.145, 0.3, -0.005]} material={materials.jacket}>
              <boxGeometry args={[0.17, 0.58, 0.255]} />
            </mesh>
            <mesh position={[0, 0.3, -0.065]} material={materials.jacket}>
              <boxGeometry args={[0.44, 0.58, 0.14]} />
            </mesh>
            {/* Orange subtle chest pocket square / ID accent matching brand */}
            <mesh position={[0.135, 0.45, 0.128]} material={materials.orange}>
              <boxGeometry args={[0.075, 0.032, 0.012]} />
            </mesh>
            {/* Orange subtle tie/lanyard stripe */}
            <mesh position={[0, 0.38, 0.133]} material={materials.orange}>
              <boxGeometry args={[0.032, 0.24, 0.01]} />
            </mesh>

            {/* Shoulders bar (rotated horizontal along X axis) */}
            <mesh position={[0, 0.55, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.jacket}>
              <capsuleGeometry args={[0.115, 0.3, 8, 16]} />
            </mesh>

            {/* Neck & Head */}
            <group ref={headRef} position={[0, 0.63, 0]}>
              <mesh position={[0, 0.055, 0]} material={materials.skin}>
                <cylinderGeometry args={[0.068, 0.076, 0.13, 18]} />
              </mesh>
              {/* Sculpted proportional head */}
              <mesh position={[0, 0.245, 0.008]} scale={[0.92, 1.06, 0.98]} material={materials.skin}>
                <sphereGeometry args={[0.155, 24, 24]} />
              </mesh>
              {/* Minimalist nose contour for clear facing direction */}
              <mesh position={[0, 0.23, 0.155]} material={materials.skin}>
                <boxGeometry args={[0.032, 0.055, 0.03]} />
              </mesh>
              {/* Modern swept charcoal hair volume */}
              <mesh position={[0, 0.325, -0.015]} scale={[0.98, 0.72, 1.06]} material={materials.hair}>
                <sphereGeometry args={[0.152, 20, 16]} />
              </mesh>
              <mesh position={[0, 0.365, 0.055]} rotation={[0.25, 0, -0.1]} material={materials.hair}>
                <boxGeometry args={[0.22, 0.07, 0.15]} />
              </mesh>
              {/* Side hair contours */}
              <mesh position={[-0.125, 0.275, -0.025]} material={materials.hair}>
                <boxGeometry args={[0.045, 0.11, 0.14]} />
              </mesh>
              <mesh position={[0.125, 0.275, -0.025]} material={materials.hair}>
                <boxGeometry args={[0.045, 0.11, 0.14]} />
              </mesh>
            </group>

            {/* Left Arm */}
            <group ref={leftArmRef} position={[-0.275, 0.54, 0]}>
              <mesh position={[0, -0.17, 0]} material={materials.jacket}>
                <capsuleGeometry args={[0.068, 0.24, 6, 14]} />
              </mesh>
              <group ref={leftForearmRef} position={[0, -0.34, 0]}>
                <mesh position={[0, -0.145, 0]} material={materials.jacket}>
                  <capsuleGeometry args={[0.056, 0.2, 6, 12]} />
                </mesh>
                <mesh position={[0, -0.29, 0.01]} material={materials.skin}>
                  <sphereGeometry args={[0.055, 14, 14]} />
                </mesh>
              </group>
            </group>

            {/* Right Arm */}
            <group ref={rightArmRef} position={[0.275, 0.54, 0]}>
              <mesh position={[0, -0.17, 0]} material={materials.jacket}>
                <capsuleGeometry args={[0.068, 0.24, 6, 14]} />
              </mesh>
              <group ref={rightForearmRef} position={[0, -0.34, 0]}>
                <mesh position={[0, -0.145, 0]} material={materials.jacket}>
                  <capsuleGeometry args={[0.056, 0.2, 6, 12]} />
                </mesh>
                <mesh position={[0, -0.29, 0.01]} material={materials.skin}>
                  <sphereGeometry args={[0.055, 14, 14]} />
                </mesh>
              </group>
            </group>
          </group>

          {/* Left Leg */}
          <group ref={leftLegRef} position={[-0.105, -0.06, 0]}>
            <mesh position={[0, -0.22, 0]} material={materials.pants}>
              <capsuleGeometry args={[0.082, 0.3, 8, 14]} />
            </mesh>
            <group ref={leftShinRef} position={[0, -0.44, 0]}>
              <mesh position={[0, -0.22, 0]} material={materials.pants}>
                <capsuleGeometry args={[0.068, 0.3, 8, 14]} />
              </mesh>
              {/* Minimalist white/orange sneaker */}
              <mesh position={[0, -0.425, 0.055]} material={materials.shoeWhite}>
                <boxGeometry args={[0.125, 0.09, 0.24]} />
              </mesh>
              <mesh position={[0, -0.475, 0.055]} material={materials.orange}>
                <boxGeometry args={[0.13, 0.025, 0.248]} />
              </mesh>
            </group>
          </group>

          {/* Right Leg */}
          <group ref={rightLegRef} position={[0.105, -0.06, 0]}>
            <mesh position={[0, -0.22, 0]} material={materials.pants}>
              <capsuleGeometry args={[0.082, 0.3, 8, 14]} />
            </mesh>
            <group ref={rightShinRef} position={[0, -0.44, 0]}>
              <mesh position={[0, -0.22, 0]} material={materials.pants}>
                <capsuleGeometry args={[0.068, 0.3, 8, 14]} />
              </mesh>
              {/* Minimalist white/orange sneaker */}
              <mesh position={[0, -0.425, 0.055]} material={materials.shoeWhite}>
                <boxGeometry args={[0.125, 0.09, 0.24]} />
              </mesh>
              <mesh position={[0, -0.475, 0.055]} material={materials.orange}>
                <boxGeometry args={[0.13, 0.025, 0.248]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

interface JourneyTraveler3DProps {
  motionRef: MutableRefObject<TravelerMotionState>;
}

export function JourneyTraveler3D({ motionRef }: JourneyTraveler3DProps) {
  const isMobile = useIsMobileViewport();
  const [contextLost, setContextLost] = useState(false);

  const fallback = (
    <div className="flex h-full w-full items-center justify-center">
      <span className="h-5 w-5 rounded-full bg-orange-500 shadow-ember ring-4 ring-white" />
    </div>
  );

  return (
    <div className="pointer-events-none h-full w-full" aria-hidden="true">
      {contextLost ? (
        fallback
      ) : (
        <CanvasErrorBoundary fallback={fallback}>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0.3, 0.2, 3.85], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.9} />
              <directionalLight position={[3, 5, 4]} intensity={1.55} color="#FFF8F3" />
              <directionalLight position={[-3, 1, -2]} intensity={0.7} color="#FF763C" />
              <pointLight position={[0, -1, 2.5]} intensity={0.65} color="#FFFFFF" />
              <ArticulatedTravelerMesh motionRef={motionRef} />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
