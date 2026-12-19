import { Float, Html, Line } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SKILL_GROUPS } from '../../data/portfolio';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

const SHORT_ORBIT_LABELS: Record<string, string> = {
  programming: 'Programming',
  web: 'Web Dev',
  database: 'Database',
  'ai-ml': 'AI & ML',
  tools: 'Tools',
};

interface OrbitalSystemProps {
  activeGroupId: string;
  onSelectGroup: (id: string) => void;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
}

function OrbitalSystem({
  activeGroupId,
  onSelectGroup,
  reducedMotion,
  pointer,
}: OrbitalSystemProps) {
  const systemRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredId]);

  const nodes = useMemo(() => {
    const coords: [number, number, number][] = [
      [0, 1.4, -0.4],
      [1.88, 0.45, 0.25],
      [1.28, -1.12, 0.6],
      [-1.32, -1.02, 0.55],
      [-1.88, 0.55, -0.15],
    ];
    return SKILL_GROUPS.map((group, idx) => ({
      group,
      shortLabel: SHORT_ORBIT_LABELS[group.id] ?? group.label,
      position: coords[idx] ?? [0, 0, 0],
    }));
  }, []);

  // Adjacent constellation links for richer orbital topology
  const constellationPairs = useMemo(
    () =>
      nodes.map((node, idx) => [
        node.position,
        nodes[(idx + 1) % nodes.length].position,
      ]),
    [nodes]
  );

  const activeNode = nodes.find((n) => n.group.id === activeGroupId);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (systemRef.current) {
      const biasY = activeNode ? -activeNode.position[0] * 0.06 : 0;
      const biasX = activeNode ? activeNode.position[1] * 0.04 : 0;
      const targetY =
        Math.sin(state.clock.elapsedTime * 0.42) * 0.16 + pointer.x * 0.18 + biasY;
      const targetX =
        Math.cos(state.clock.elapsedTime * 0.34) * 0.06 - pointer.y * 0.12 + biasX;
      systemRef.current.rotation.y = THREE.MathUtils.lerp(
        systemRef.current.rotation.y,
        targetY,
        0.06
      );
      systemRef.current.rotation.x = THREE.MathUtils.lerp(
        systemRef.current.rotation.x,
        targetX,
        0.06
      );
    }
    if (coreRef.current) {
      coreRef.current.rotation.x += delta * 0.24;
      coreRef.current.rotation.y -= delta * 0.2;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.8) * 0.04;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={systemRef}>
      {/* Central Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#FF5A1F" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2.5, 0, 0]}>
        <torusGeometry args={[1.92, 0.014, 16, 120]} />
        <meshBasicMaterial color="#121212" transparent opacity={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 3.2, 0.4, 0]}>
        <torusGeometry args={[1.45, 0.01, 12, 96]} />
        <meshBasicMaterial color="#FF5A1F" transparent opacity={0.2} />
      </mesh>

      {/* Outer Constellation Mesh Lines */}
      {constellationPairs.map(([from, to], idx) => (
        <Line
          key={idx}
          points={[from, to]}
          color="#121212"
          transparent
          opacity={0.08}
          lineWidth={1}
        />
      ))}

      {nodes.map(({ group, shortLabel, position }) => {
        const isActive = group.id === activeGroupId;
        const isHovered = group.id === hoveredId;
        return (
          <group key={group.id}>
            <Line
              points={[[0, 0, 0], position]}
              color={isActive ? '#FF5A1F' : '#121212'}
              transparent
              opacity={isActive ? 0.65 : isHovered ? 0.35 : 0.14}
              lineWidth={isActive ? 2 : 1}
            />
            <Float
              speed={reducedMotion ? 0 : 1.3}
              floatIntensity={0.15}
              rotationIntensity={0.15}
            >
              <group position={position}>
                {isActive && (
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.42, 0.015, 12, 48]} />
                    <meshBasicMaterial color="#FF5A1F" transparent opacity={0.55} />
                  </mesh>
                )}
                <mesh
                  scale={isHovered && !isActive ? 1.18 : 1}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredId(group.id);
                  }}
                  onPointerOut={() => setHoveredId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectGroup(group.id);
                  }}
                >
                  <octahedronGeometry args={[isActive ? 0.31 : 0.22, 0]} />
                  <meshStandardMaterial
                    color={isActive || isHovered ? '#FF5A1F' : '#121212'}
                    emissive={isActive ? '#FF5A1F' : '#000000'}
                    emissiveIntensity={isActive ? 0.25 : 0}
                    roughness={0.22}
                    metalness={0.65}
                  />
                </mesh>
                <Html center position={[0, 0.48, 0]} zIndexRange={[10, 0]}>
                  <button
                    type="button"
                    onClick={() => onSelectGroup(group.id)}
                    onMouseEnter={() => setHoveredId(group.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={`whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-sm transition ${
                      isActive
                        ? 'scale-105 bg-[#FF5A1F] text-white'
                        : 'border border-[#E5E0D8] bg-white text-[#121212] hover:border-[#FF5A1F] hover:text-[#E0440C]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                </Html>
              </group>
            </Float>
          </group>
        );
      })}
    </group>
  );
}

interface TechnicalUniverseSceneProps {
  activeGroupId: string;
  onSelectGroup: (id: string) => void;
}

export function TechnicalUniverseScene({
  activeGroupId,
  onSelectGroup,
}: TechnicalUniverseSceneProps) {
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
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
      onMouseMove={handleMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative h-[340px] w-full overflow-hidden rounded-[2rem] border border-border bg-gradient-to-b from-white to-alabaster/60 shadow-editorial sm:h-[420px]"
    >
      <div className="pointer-events-none absolute left-5 top-4 z-10 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-orange-500" />
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          Interactive 3D Orbit · Click a node
        </span>
      </div>

      {contextLost ? (
        <div className="flex h-full w-full items-center justify-center p-6 text-center font-mono text-xs text-muted">
          Interactive 3D constellation paused. Use the tabs above to explore technologies.
        </div>
      ) : (
        <CanvasErrorBoundary>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.75]}
            camera={{ position: [0, 0.35, 6.2], fov: 44 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.95} />
              <directionalLight position={[4, 6, 4]} intensity={1.35} />
              <pointLight position={[-4, -2, 3]} intensity={0.9} color="#FF5A1F" />
              <OrbitalSystem
                activeGroupId={activeGroupId}
                onSelectGroup={onSelectGroup}
                reducedMotion={reducedMotion}
                pointer={pointer}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
