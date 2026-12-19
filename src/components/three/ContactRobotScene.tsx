import { Float, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { ArrowDown, Mail, RotateCcw } from 'lucide-react';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  useIsMobileViewport,
  useReducedMotionPreference,
} from '../../hooks/useReducedMotionPreference';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

export type RobotPhase =
  | 'sleeping'
  | 'waking'
  | 'standing'
  | 'waving'
  | 'reaching'
  | 'holding';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Right-handed coordinate convention (+Z toward viewer, +X right, +Y up):
 * - Head yaw:   rotation.y > 0 looks RIGHT (+X) -> matches ptr.x > 0
 * - Head pitch: rotation.x > 0 looks DOWN (-Y)  -> matches ptr.y > 0
 * - Left arm (at x = +0.45, viewer's right):  rotation.z > 0 lifts OUTWARD & UP visibly!
 * - Right arm (at x = -0.45, viewer's left):  rotation.z < 0 lifts OUTWARD & UP visibly!
 */
function CuteRobotRig({
  sequenceStarted,
  activeTimeRef,
  pointerRef,
  onPhaseChange,
  onRobotClick,
  onEnvelopeClick,
  wavePulseRef,
  reducedMotion,
}: {
  sequenceStarted: boolean;
  activeTimeRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onPhaseChange: (phase: RobotPhase) => void;
  onRobotClick: () => void;
  onEnvelopeClick: () => void;
  wavePulseRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const robotRootRef = useRef<THREE.Group>(null);
  const torsoGroupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesOpenRef = useRef<THREE.Group>(null);
  const eyesClosedRef = useRef<THREE.Group>(null);
  const smileRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null); // Viewer's RIGHT arm (waves clearly outward & forward!)
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null); // Viewer's LEFT arm (reaches & holds email!)
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const envelopeRef = useRef<THREE.Group>(null);
  const envelopeGlowRingRef = useRef<THREE.Mesh>(null);
  const energyRingRef = useRef<THREE.Mesh>(null);
  const burstRefs = useRef<(THREE.Mesh | null)[]>([]);
  const zzzRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastPhaseRef = useRef<RobotPhase>('sleeping');
  const [envHovered, setEnvHovered] = useState(false);
  const [robotHovered, setRobotHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = envHovered || robotHovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [envHovered, robotHovered]);

  const burstDirs = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => {
      const theta = (i / 22) * Math.PI * 2;
      const phi = (Math.sin(i * 2.17) * 0.45 + 0.4) * Math.PI * 0.55;
      return new THREE.Vector3(
        Math.cos(theta) * Math.cos(phi),
        Math.sin(phi) + 0.25,
        Math.sin(theta) * Math.cos(phi)
      ).normalize();
    });
  }, []);

  const mats = useMemo(() => {
    return {
      whiteBody: new THREE.MeshPhysicalMaterial({
        color: '#F8FAFF',
        roughness: 0.16,
        metalness: 0.06,
        clearcoat: 0.92,
        clearcoatRoughness: 0.12,
      }),
      jointMetal: new THREE.MeshStandardMaterial({
        color: '#9399B8',
        roughness: 0.26,
        metalness: 0.72,
      }),
      darkVisor: new THREE.MeshPhysicalMaterial({
        color: '#0B1120',
        roughness: 0.08,
        metalness: 0.35,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      }),
      cyanGlow: new THREE.MeshStandardMaterial({
        color: '#67E8F9',
        emissive: '#22D3EE',
        emissiveIntensity: 0.18,
        roughness: 0.12,
        metalness: 0.2,
      }),
      cyanSleep: new THREE.MeshStandardMaterial({
        color: '#64748B',
        emissive: '#38BDF8',
        emissiveIntensity: 0.22,
        roughness: 0.3,
      }),
      cyanSeam: new THREE.MeshStandardMaterial({
        color: '#38BDF8',
        emissive: '#22D3EE',
        emissiveIntensity: 0.08,
        roughness: 0.2,
      }),
      envelopeWhite: new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        roughness: 0.18,
        metalness: 0.04,
        clearcoat: 0.75,
        emissive: '#A855F7',
        emissiveIntensity: 0.08,
      }),
      envelopeTrim: new THREE.MeshStandardMaterial({
        color: '#A855F7',
        emissive: '#8B5CF6',
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.4,
      }),
      podiumTop: new THREE.MeshStandardMaterial({
        color: '#4B4F6B',
        roughness: 0.28,
        metalness: 0.65,
      }),
      podiumRim: new THREE.MeshStandardMaterial({
        color: '#6366F1',
        emissive: '#6366F1',
        emissiveIntensity: 0.28,
        roughness: 0.25,
        metalness: 0.5,
      }),
      glassOrb: new THREE.MeshPhysicalMaterial({
        color: '#B4A7F5',
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: 0.36,
        clearcoat: 1,
      }),
      energySpark: new THREE.MeshBasicMaterial({
        color: '#38BDF8',
        transparent: true,
        opacity: 0.92,
      }),
      zzzOrb: new THREE.MeshBasicMaterial({
        color: '#A78BFA',
        transparent: true,
        opacity: 0.6,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const worldHandPos = useMemo(() => new THREE.Vector3(), []);
  const envTargetPos = useMemo(() => new THREE.Vector3(), []);
  const envFloatPos = useMemo(() => new THREE.Vector3(-1.38, -0.44, 0.28), []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const clockT = state.clock.elapsedTime;
    const ptr = pointerRef.current;

    if (wavePulseRef.current > 0) {
      wavePulseRef.current = Math.max(0, wavePulseRef.current - delta * 0.72);
    }

    if (sequenceStarted) {
      activeTimeRef.current += delta;
    }
    const t = sequenceStarted ? activeTimeRef.current : 0;

    let phase: RobotPhase = 'sleeping';
    if (sequenceStarted) {
      if (t < 0.85) phase = 'waking';
      else if (t < 2.15) phase = 'standing';
      else if (t < 3.85) phase = 'waving';
      else if (t < 5.1) phase = 'reaching';
      else phase = 'holding';
    }

    if (phase !== lastPhaseRef.current) {
      lastPhaseRef.current = phase;
      onPhaseChange(phase);
    }

    // Activation & breathing curves
    const wakeMix = sequenceStarted ? easeOutCubic(t / 0.5) : 0;
    const breathSlow = reducedMotion ? 0 : Math.sin(clockT * 1.35);
    const breathActive = reducedMotion ? 0 : Math.sin(clockT * 2.3);

    // Subtle startle micro-jolt right on wake [0 .. 0.35]
    const startle = sequenceStarted && t < 0.35 ? Math.sin(t * 28) * (1 - t / 0.35) * 0.06 : 0;

    // Periodic cute realistic eye blink when awake (every ~3.8s for 0.14s)
    const blinkCycle = clockT % 3.8;
    const isBlinking = sequenceStarted && wakeMix > 0.85 && blinkCycle > 3.66;

    // Toggle closed sleep visor bars vs happy open glowing cyan arcs
    if (eyesOpenRef.current && eyesClosedRef.current) {
      const openScaleY = isBlinking ? 0.08 : Math.max(0.001, easeOutBack(wakeMix));
      eyesOpenRef.current.visible = wakeMix > 0.06;
      eyesOpenRef.current.scale.set(1, openScaleY, 1);

      eyesClosedRef.current.visible = wakeMix < 0.28;
      const sleepOpacity = (1 - wakeMix / 0.28) * (0.55 + breathSlow * 0.15);
      mats.cyanSleep.emissiveIntensity = Math.max(0.08, sleepOpacity * 0.65);
    }
    if (smileRef.current) {
      smileRef.current.visible = wakeMix > 0.15;
      smileRef.current.scale.setScalar(Math.max(0.01, easeOutCubic((wakeMix - 0.15) / 0.85)));
    }

    // Glowing cyan emissives
    const targetEyeGlow = sequenceStarted ? 2.35 * wakeMix + wavePulseRef.current * 0.9 : 0.12;
    mats.cyanGlow.emissiveIntensity = THREE.MathUtils.lerp(
      mats.cyanGlow.emissiveIntensity,
      targetEyeGlow,
      0.18
    );
    mats.cyanSeam.emissiveIntensity = THREE.MathUtils.lerp(
      mats.cyanSeam.emissiveIntensity,
      sequenceStarted ? 1.5 * wakeMix + wavePulseRef.current * 0.7 : 0.1 + (breathSlow + 1) * 0.05,
      0.15
    );

    // 2-beat realistic stand-up curve: first sits up [0.65..1.35], then pushes legs upright [1.15..2.15]
    const sitUpT = sequenceStarted ? easeInOutCubic((t - 0.65) / 0.7) : 0;
    const riseT = sequenceStarted ? easeOutBack((t - 1.2) / 0.9) : 0;
    const standBlend = clamp01(sequenceStarted ? easeInOutCubic((t - 0.65) / 1.4) : 0);

    // Waving window [2.05 .. 3.9] + extra wave on click
    const waveIn = sequenceStarted ? easeOutCubic((t - 2.05) / 0.42) : 0;
    const waveOut = sequenceStarted ? 1 - easeInOutCubic((t - 3.6) / 0.35) : 1;
    const waveAmt = Math.max(waveIn * waveOut, clamp01(wavePulseRef.current * 1.4));

    // Notice envelope -> reach -> pick up & present [3.8 .. 5.1]
    const glanceAmt = sequenceStarted
      ? easeOutCubic((t - 3.7) / 0.35) * (1 - easeInOutCubic((t - 4.7) / 0.45))
      : 0;
    const reachIn = sequenceStarted ? easeInOutCubic((t - 3.95) / 0.65) : 0;
    const liftIn = sequenceStarted ? easeInOutCubic((t - 4.4) / 0.68) : 0;

    // Robot Root: peacefully curled asleep seated on podium -> pushes up -> bouncy idle standing
    if (robotRootRef.current) {
      // Curled sleeping height sits firmly on podium top (y = -0.92 -> torso bottom rests flush)
      const sleepY = -0.34 + breathSlow * 0.018;
      const sitY = -0.22;
      const standY =
        0.0 +
        (sequenceStarted ? Math.abs(Math.sin(clockT * 2.1)) * 0.028 * standBlend : 0) +
        startle;

      const yPose =
        sitUpT < 1
          ? THREE.MathUtils.lerp(sleepY, sitY, sitUpT)
          : THREE.MathUtils.lerp(sitY, standY, clamp01(riseT));
      robotRootRef.current.position.y = yPose;

      // Subtle lateral shift during idle/holding
      const idleSwayX = sequenceStarted && liftIn > 0.3 ? Math.sin(clockT * 1.1) * 0.04 : 0;
      robotRootRef.current.position.x = THREE.MathUtils.lerp(0.18, 0.08, standBlend) + idleSwayX;
      robotRootRef.current.position.z = THREE.MathUtils.lerp(0.0, 0.05, standBlend);

      // Sleeping curl leans gently forward with zero weird side-floating tilt!
      robotRootRef.current.rotation.z = THREE.MathUtils.lerp(
        0.08,
        Math.sin(clockT * 1.1) * 0.025 * standBlend,
        standBlend
      );
      robotRootRef.current.rotation.x = THREE.MathUtils.lerp(
        0.34,
        0.0,
        standBlend
      );
      // Body gently faces cursor horizontally (right-hand rule: +ptr.x -> +rotY -> faces viewer's right!)
      robotRootRef.current.rotation.y = THREE.MathUtils.lerp(
        -0.22,
        ptr.x * 0.16,
        standBlend
      );
    }

    // Torso subtle breathing expansion & leaning forward during sleep/stand-up
    if (torsoGroupRef.current) {
      const bScale = 1 + (sequenceStarted ? breathActive * 0.012 : breathSlow * 0.028);
      torsoGroupRef.current.scale.set(bScale, 1 + (bScale - 1) * 0.7, bScale);
      const standPushLean = Math.sin(sitUpT * Math.PI) * 0.24 * (1 - clamp01(riseT));
      torsoGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        0.18 + breathSlow * 0.03,
        standPushLean + liftIn * 0.04,
        standBlend
      );
    }

    // HEAD: accurate X & Y cursor tracking!
    // ptr.x > 0 (right) => rotation.y > 0 (looks right)
    // ptr.y > 0 (down)  => rotation.x > 0 (looks down)  <-- FIXED INVERTED AXIS!
    if (headRef.current) {
      const sleepPitch = 0.42 + breathSlow * 0.05; // head bowed peacefully asleep
      const sleepYaw = -0.18;
      const sleepTilt = 0.18;

      const awakeYaw = ptr.x * 0.44 - glanceAmt * 0.48;
      const awakePitch = ptr.y * 0.28 + glanceAmt * 0.16;
      const awakeTilt =
        Math.sin(clockT * 1.9) * 0.035 +
        waveAmt * -0.12 - // playful tilt toward raised waving hand
        ptr.x * 0.08;

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        THREE.MathUtils.lerp(sleepYaw, awakeYaw, standBlend),
        0.12
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        THREE.MathUtils.lerp(sleepPitch, awakePitch, standBlend),
        0.12
      );
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        THREE.MathUtils.lerp(sleepTilt, awakeTilt, standBlend),
        0.12
      );
    }

    // LEFT ARM (viewer's RIGHT, x = +0.45):
    // FIXED: Positive rotation.z swings arm OUTWARD to +X (right) and UP in front of camera!
    if (leftArmRef.current && leftForearmRef.current) {
      const waveOsc = Math.sin(clockT * 8.5);
      const forearmLag = Math.sin(clockT * 8.5 - 0.65);

      const sleepZ = 0.12;
      const idleZ = 0.18 + breathActive * 0.04;
      const holdZ = 0.48 + Math.sin(clockT * 2.0) * 0.05;
      const waveZ = 2.08 + waveOsc * 0.28; // HIGH & VISIBLE outward wave!

      const baseZ = THREE.MathUtils.lerp(
        sleepZ,
        THREE.MathUtils.lerp(idleZ, holdZ, liftIn),
        standBlend
      );
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(baseZ, waveZ, waveAmt);
      // Angle slightly forward (-X) so the entire waving arm & hand stay 100% IN FRONT of torso!
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(-0.35, -0.18, standBlend) - waveAmt * 0.34;
      leftArmRef.current.rotation.y = waveAmt * 0.18;

      leftForearmRef.current.rotation.z = THREE.MathUtils.lerp(
        -0.12,
        0.34 + forearmLag * 0.38,
        waveAmt
      );
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(-0.45, -0.22, standBlend);
    }

    // RIGHT ARM (viewer's LEFT, x = -0.45):
    // FIXED: Negative rotation.z swings arm OUTWARD to -X (left) toward the floating envelope!
    if (rightArmRef.current && rightForearmRef.current) {
      const sleepZ = -0.14;
      const standZ = -0.18;
      const reachZ = -0.95; // clearly reaches LEFT toward envelope
      const holdZ = -0.58; // holds envelope proudly forward on viewer's left

      const targetZ =
        standBlend < 0.99
          ? THREE.MathUtils.lerp(sleepZ, standZ, standBlend)
          : THREE.MathUtils.lerp(standZ, THREE.MathUtils.lerp(reachZ, holdZ, liftIn), reachIn);

      const targetX = THREE.MathUtils.lerp(
        -0.38,
        -0.18 - reachIn * (1 - liftIn) * 0.36 - liftIn * 0.62,
        standBlend
      );

      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetZ, 0.13);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetX, 0.13);
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.x,
        -0.35 * (1 - standBlend) - 0.32 * reachIn - 0.42 * liftIn,
        0.13
      );
      rightForearmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.z,
        0.15 * (1 - standBlend) - 0.18 * liftIn,
        0.13
      );
    }

    // LEGS: curled seated forward when asleep -> plant upright smoothly with playful lift when holding
    if (leftLegRef.current && rightLegRef.current) {
      const sleepLegX = -1.18; // comfortably seated curled forward on podium
      const standLegX = 0;
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        sleepLegX,
        standLegX + 0.08 * liftIn * Math.sin(clockT * 2.0),
        standBlend
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        sleepLegX,
        standLegX - 0.06 * liftIn * Math.sin(clockT * 2.0),
        standBlend
      );
      leftLegRef.current.rotation.z = THREE.MathUtils.lerp(0.24, 0.04, standBlend);
      rightLegRef.current.rotation.z = THREE.MathUtils.lerp(-0.24, -0.04, standBlend);
    }

    // Floating tiny sleep bubbles ("Zzz" orbs) rising gently above head while sleeping
    const showSleepOrbs = !sequenceStarted;
    zzzRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.visible = showSleepOrbs;
      if (showSleepOrbs) {
        const cycle = (clockT * 0.42 + i * 0.33) % 1;
        mesh.position.set(
          0.55 + cycle * 0.42 + Math.sin(clockT * 2 + i) * 0.06,
          0.42 + cycle * 0.95,
          0.18
        );
        const sc = Math.sin(cycle * Math.PI) * (0.65 + i * 0.18);
        mesh.scale.setScalar(Math.max(0.01, sc));
      }
    });

    // Cyan electric wake-up shockwave ring & burst sparks
    const burstProgress =
      sequenceStarted && t < 1.15
        ? t / 1.15
        : wavePulseRef.current > 0.08
          ? 1 - wavePulseRef.current
          : -1;
    if (energyRingRef.current) {
      const showRing = burstProgress >= 0 && burstProgress < 1;
      energyRingRef.current.visible = showRing;
      if (showRing) {
        const sc = 0.55 + easeOutCubic(burstProgress) * 2.6;
        energyRingRef.current.scale.set(sc, sc, 1);
        const rMat = energyRingRef.current.material as THREE.MeshBasicMaterial;
        rMat.opacity = (1 - burstProgress) * 0.8;
      }
    }

    const showBurst = burstProgress >= 0 && burstProgress < 1;
    burstRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.visible = showBurst;
      if (showBurst) {
        const d = burstDirs[i];
        const dist = 0.35 + easeOutCubic(burstProgress) * 1.95;
        mesh.position.set(d.x * dist, -0.25 + d.y * dist * 0.85, d.z * dist);
        const sc = (1 - burstProgress) * 1.12;
        mesh.scale.setScalar(Math.max(0.01, sc));
      }
    });

    // Floating Email Envelope flight into viewer-left hand & glowing pulse
    if (envelopeRef.current && rightForearmRef.current) {
      rightForearmRef.current.getWorldPosition(worldHandPos);
      envTargetPos.set(worldHandPos.x - 0.12, worldHandPos.y + 0.02, worldHandPos.z + 0.42);

      const idleFloatY = envFloatPos.y + Math.sin(clockT * 2.1) * 0.1;
      const idleRotZ = Math.sin(clockT * 1.4) * 0.07;

      const grabMix = easeInOutCubic((t - 4.25) / 0.85);
      const presentedScale = THREE.MathUtils.lerp(0.84, envHovered ? 1.16 : 1.05, liftIn);

      if (sequenceStarted && grabMix > 0.001) {
        envelopeRef.current.position.x = THREE.MathUtils.lerp(envFloatPos.x, envTargetPos.x, grabMix);
        envelopeRef.current.position.y = THREE.MathUtils.lerp(idleFloatY, envTargetPos.y, grabMix);
        envelopeRef.current.position.z = THREE.MathUtils.lerp(envFloatPos.z, envTargetPos.z, grabMix);
        envelopeRef.current.rotation.y = THREE.MathUtils.lerp(0.28, 0.22 + ptr.x * 0.22, grabMix);
        envelopeRef.current.rotation.x = THREE.MathUtils.lerp(0.14, ptr.y * 0.14, grabMix);
        envelopeRef.current.rotation.z = THREE.MathUtils.lerp(idleRotZ, -0.1, grabMix);
      } else {
        envelopeRef.current.position.set(envFloatPos.x, idleFloatY, envFloatPos.z);
        envelopeRef.current.rotation.set(0.14, 0.28, idleRotZ);
      }
      envelopeRef.current.scale.setScalar(presentedScale);

      // Glowing beacon pulse once held
      const glowPulse = liftIn > 0.2 ? 0.5 + 0.5 * Math.sin(clockT * 5.2) : 0;
      mats.envelopeWhite.emissiveIntensity =
        liftIn > 0.2 ? (envHovered ? 0.65 : 0.2 + glowPulse * 0.26) * liftIn : 0.08;
      mats.envelopeTrim.emissiveIntensity =
        liftIn > 0.2 ? (envHovered ? 2.0 : 0.95 + glowPulse * 0.7) : 0.28;

      if (envelopeGlowRingRef.current) {
        envelopeGlowRingRef.current.visible = liftIn > 0.25;
        if (liftIn > 0.25) {
          const rs = 0.95 + glowPulse * 0.22;
          envelopeGlowRingRef.current.scale.set(rs, rs, 1);
          const rm = envelopeGlowRingRef.current.material as THREE.MeshBasicMaterial;
          rm.opacity = (0.55 - glowPulse * 0.3) * liftIn;
        }
      }
    }
  });

  return (
    <group>
      {/* Brushed Metallic Round Podium */}
      <group position={[0.05, -0.98, 0]}>
        <mesh material={mats.podiumTop}>
          <cylinderGeometry args={[1.15, 1.24, 0.12, 48]} />
        </mesh>
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.podiumRim}>
          <torusGeometry args={[1.2, 0.022, 16, 64]} />
        </mesh>
      </group>

      {/* Sleep Floating Orbs ("Zzz" vibe) */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`zzz-${i}`}
          ref={(el) => {
            zzzRefs.current[i] = el;
          }}
          material={mats.zzzOrb}
        >
          <sphereGeometry args={[0.065, 12, 12]} />
        </mesh>
      ))}

      {/* Electric Wake-Up Shockwave Ring */}
      <mesh
        ref={energyRingRef}
        visible={false}
        position={[0.05, -0.9, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.52, 0.65, 48]} />
        <meshBasicMaterial color="#38E8FF" transparent opacity={0.75} />
      </mesh>

      {/* Energy Burst Particles */}
      {burstDirs.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            burstRefs.current[i] = el;
          }}
          visible={false}
          material={mats.energySpark}
        >
          <octahedronGeometry args={[0.055, 0]} />
        </mesh>
      ))}

      {/* Subtle Floating Ambient Bubbles & Neon Ring */}
      <Float speed={reducedMotion ? 0 : 1.3} floatIntensity={0.28} rotationIntensity={0.15}>
        <mesh position={[1.95, 1.05, -1.2]} material={mats.glassOrb}>
          <sphereGeometry args={[0.28, 24, 24]} />
        </mesh>
        <mesh position={[-1.95, -0.78, -0.8]} material={mats.glassOrb}>
          <sphereGeometry args={[0.22, 24, 24]} />
        </mesh>
        <mesh position={[2.2, 1.28, -1.55]} rotation={[0.3, -0.2, 0]}>
          <torusGeometry args={[0.62, 0.018, 12, 48]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.55} />
        </mesh>
      </Float>

      {/* Cute Interactive White 3D Robot */}
      <group
        ref={robotRootRef}
        position={[0.18, -0.34, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setRobotHovered(true);
        }}
        onPointerOut={() => setRobotHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onRobotClick();
        }}
      >
        {/* Upper Torso + Head + Arms group (for natural breathing scale & push-up lean) */}
        <group ref={torsoGroupRef}>
          {/* Pear-Shaped Glossy White Torso */}
          <mesh position={[0, -0.18, 0]} scale={[1.05, 0.96, 0.92]} material={mats.whiteBody}>
            <sphereGeometry args={[0.42, 32, 28]} />
          </mesh>
          {/* Glowing Cyan Chest Seam Arc */}
          <mesh position={[0, -0.15, 0.34]} rotation={[0.2, 0, Math.PI]} material={mats.cyanSeam}>
            <torusGeometry args={[0.25, 0.018, 12, 32, Math.PI]} />
          </mesh>
          {/* Tiny Glowing Chest Indicator Dot */}
          <mesh position={[0.2, 0.02, 0.31]} material={mats.cyanGlow}>
            <sphereGeometry args={[0.032, 12, 12]} />
          </mesh>

          {/* Neck Collar */}
          <mesh position={[0, 0.22, 0]} material={mats.jointMetal}>
            <cylinderGeometry args={[0.17, 0.21, 0.12, 24]} />
          </mesh>

          {/* Oversized Cute Rounded Helmet Head */}
          <group ref={headRef} position={[0, 0.68, 0]}>
            <mesh scale={[1.22, 0.96, 0.98]} material={mats.whiteBody}>
              <sphereGeometry args={[0.5, 36, 32]} />
            </mesh>

            {/* Cyan Seam Stripes on Helmet Forehead */}
            <mesh
              position={[-0.22, 0.28, 0.38]}
              rotation={[0.3, -0.35, 0.15]}
              material={mats.cyanSeam}
            >
              <boxGeometry args={[0.026, 0.18, 0.02]} />
            </mesh>
            <mesh
              position={[0.22, 0.28, 0.38]}
              rotation={[0.3, 0.35, -0.15]}
              material={mats.cyanSeam}
            >
              <boxGeometry args={[0.026, 0.18, 0.02]} />
            </mesh>

            {/* Glossy Dark Curved Visor Screen */}
            <mesh position={[0, -0.01, 0.33]} scale={[1.08, 0.82, 0.56]} material={mats.darkVisor}>
              <sphereGeometry args={[0.42, 32, 28]} />
            </mesh>

            {/* Closed Sleeping Eyes (soft curved dim lines) */}
            <group ref={eyesClosedRef}>
              <mesh position={[-0.17, 0.01, 0.558]} rotation={[0, -0.15, 0]} material={mats.cyanSleep}>
                <boxGeometry args={[0.145, 0.026, 0.018]} />
              </mesh>
              <mesh position={[0.17, 0.01, 0.558]} rotation={[0, 0.15, 0]} material={mats.cyanSleep}>
                <boxGeometry args={[0.145, 0.026, 0.018]} />
              </mesh>
            </group>

            {/* Happy Open Glowing Curved Cyan Eyes */}
            <group ref={eyesOpenRef} visible={false}>
              <mesh
                position={[-0.17, 0.02, 0.555]}
                rotation={[0, -0.16, 0]}
                material={mats.cyanGlow}
              >
                <torusGeometry args={[0.09, 0.032, 12, 24, Math.PI]} />
              </mesh>
              <mesh
                position={[0.17, 0.02, 0.555]}
                rotation={[0, 0.16, 0]}
                material={mats.cyanGlow}
              >
                <torusGeometry args={[0.09, 0.032, 12, 24, Math.PI]} />
              </mesh>
            </group>

            {/* Happy Glowing Curved Smile */}
            <mesh
              ref={smileRef}
              visible={false}
              position={[0, -0.11, 0.56]}
              rotation={[0.08, 0, Math.PI]}
              material={mats.cyanGlow}
            >
              <torusGeometry args={[0.085, 0.02, 10, 20, Math.PI]} />
            </mesh>

            {/* Metallic Rounded Ear Cups */}
            <mesh position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.jointMetal}>
              <cylinderGeometry args={[0.17, 0.17, 0.09, 24]} />
            </mesh>
            <mesh position={[0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.jointMetal}>
              <cylinderGeometry args={[0.17, 0.17, 0.09, 24]} />
            </mesh>
            <mesh position={[-0.65, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.cyanSeam}>
              <torusGeometry args={[0.11, 0.015, 10, 24]} />
            </mesh>
            <mesh position={[0.65, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.cyanSeam}>
              <torusGeometry args={[0.11, 0.015, 10, 24]} />
            </mesh>

            {/* Top Antenna + Glowing Cyan Orb */}
            <mesh position={[0, 0.56, 0]} material={mats.jointMetal}>
              <cylinderGeometry args={[0.024, 0.03, 0.24, 12]} />
            </mesh>
            <mesh position={[0, 0.72, 0]} material={mats.cyanGlow}>
              <sphereGeometry args={[0.085, 20, 20]} />
            </mesh>
          </group>

          {/* LEFT ARM (viewer's RIGHT — Waves HIGH & CLEARLY VISIBLE OUTWARD!) */}
          <group ref={leftArmRef} position={[0.46, 0.02, 0.04]}>
            <mesh material={mats.jointMetal}>
              <sphereGeometry args={[0.11, 16, 16]} />
            </mesh>
            <mesh position={[0.04, -0.17, 0]} material={mats.whiteBody}>
              <capsuleGeometry args={[0.092, 0.18, 8, 16]} />
            </mesh>
            <group ref={leftForearmRef} position={[0.05, -0.34, 0]}>
              <mesh material={mats.jointMetal}>
                <sphereGeometry args={[0.085, 14, 14]} />
              </mesh>
              <mesh position={[0, -0.15, 0]} material={mats.whiteBody}>
                <capsuleGeometry args={[0.08, 0.14, 8, 16]} />
              </mesh>
              {/* Open Friendly Wave Hand */}
              <mesh position={[0, -0.29, 0]} material={mats.jointMetal}>
                <sphereGeometry args={[0.088, 14, 14]} />
              </mesh>
              <mesh position={[0.055, -0.37, 0]} rotation={[0, 0, 0.28]} material={mats.whiteBody}>
                <capsuleGeometry args={[0.025, 0.055, 6, 8]} />
              </mesh>
              <mesh position={[0, -0.39, 0]} material={mats.whiteBody}>
                <capsuleGeometry args={[0.025, 0.06, 6, 8]} />
              </mesh>
              <mesh position={[-0.055, -0.365, 0]} rotation={[0, 0, -0.3]} material={mats.whiteBody}>
                <capsuleGeometry args={[0.025, 0.05, 6, 8]} />
              </mesh>
            </group>
          </group>

          {/* RIGHT ARM (viewer's LEFT — Reaches LEFT to grab & hold email!) */}
          <group ref={rightArmRef} position={[-0.46, 0.02, 0.04]}>
            <mesh material={mats.jointMetal}>
              <sphereGeometry args={[0.11, 16, 16]} />
            </mesh>
            <mesh position={[-0.04, -0.17, 0]} material={mats.whiteBody}>
              <capsuleGeometry args={[0.092, 0.18, 8, 16]} />
            </mesh>
            <group ref={rightForearmRef} position={[-0.05, -0.34, 0]}>
              <mesh material={mats.jointMetal}>
                <sphereGeometry args={[0.085, 14, 14]} />
              </mesh>
              <mesh position={[0, -0.15, 0]} material={mats.whiteBody}>
                <capsuleGeometry args={[0.08, 0.14, 8, 16]} />
              </mesh>
              <mesh position={[0, -0.29, 0]} material={mats.jointMetal}>
                <sphereGeometry args={[0.088, 14, 14]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Left Leg (viewer's right) */}
        <group ref={leftLegRef} position={[0.2, -0.52, 0]}>
          <mesh position={[0, -0.12, 0]} material={mats.whiteBody}>
            <capsuleGeometry args={[0.11, 0.14, 8, 16]} />
          </mesh>
          <mesh position={[0, -0.18, 0.08]} material={mats.jointMetal}>
            <sphereGeometry args={[0.072, 12, 12]} />
          </mesh>
          <mesh position={[0, -0.3, 0.04]} scale={[1.05, 0.72, 1.35]} material={mats.whiteBody}>
            <sphereGeometry args={[0.145, 20, 16]} />
          </mesh>
          <mesh position={[0, -0.36, 0.04]} scale={[1.08, 0.28, 1.38]} material={mats.jointMetal}>
            <sphereGeometry args={[0.14, 16, 12]} />
          </mesh>
        </group>

        {/* Right Leg (viewer's left) */}
        <group ref={rightLegRef} position={[-0.2, -0.52, 0]}>
          <mesh position={[0, -0.12, 0]} material={mats.whiteBody}>
            <capsuleGeometry args={[0.11, 0.14, 8, 16]} />
          </mesh>
          <mesh position={[0, -0.18, 0.08]} material={mats.jointMetal}>
            <sphereGeometry args={[0.072, 12, 12]} />
          </mesh>
          <mesh position={[0, -0.3, 0.04]} scale={[1.05, 0.72, 1.35]} material={mats.whiteBody}>
            <sphereGeometry args={[0.145, 20, 16]} />
          </mesh>
          <mesh position={[0, -0.36, 0.04]} scale={[1.08, 0.28, 1.38]} material={mats.jointMetal}>
            <sphereGeometry args={[0.14, 16, 12]} />
          </mesh>
        </group>
      </group>

      {/* Floating Glowing Email Envelope (Clickable -> Scrolls to Send a Message Form!) */}
      <group
        ref={envelopeRef}
        position={[-1.38, -0.44, 0.28]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setEnvHovered(true);
        }}
        onPointerOut={() => setEnvHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onEnvelopeClick();
        }}
      >
        {/* Pulsing Beacon Ring around held envelope */}
        <mesh ref={envelopeGlowRingRef} visible={false} position={[0, 0, -0.04]}>
          <ringGeometry args={[0.52, 0.6, 36]} />
          <meshBasicMaterial color="#38E8FF" transparent opacity={0.45} />
        </mesh>

        {/* Envelope Body */}
        <mesh material={mats.envelopeWhite}>
          <boxGeometry args={[0.88, 0.58, 0.08]} />
        </mesh>
        <mesh position={[-0.22, 0.11, 0.046]} rotation={[0, 0, -0.56]} material={mats.envelopeTrim}>
          <boxGeometry args={[0.52, 0.032, 0.015]} />
        </mesh>
        <mesh position={[0.22, 0.11, 0.046]} rotation={[0, 0, 0.56]} material={mats.envelopeTrim}>
          <boxGeometry args={[0.52, 0.032, 0.015]} />
        </mesh>
        <mesh position={[0, -0.28, 0.042]} material={mats.envelopeTrim}>
          <boxGeometry args={[0.88, 0.025, 0.015]} />
        </mesh>
        <mesh position={[0, 0.28, 0.042]} material={mats.envelopeTrim}>
          <boxGeometry args={[0.88, 0.025, 0.015]} />
        </mesh>
        {/* Purple Star Wax Seal */}
        <mesh
          position={[0, -0.02, 0.055]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.envelopeTrim}
        >
          <cylinderGeometry args={[0.115, 0.125, 0.03, 18]} />
        </mesh>
        <mesh position={[0, -0.02, 0.072]} material={mats.cyanGlow}>
          <octahedronGeometry args={[0.058, 0]} />
        </mesh>
      </group>

      {/* Ambient Floating Particles */}
      {!reducedMotion && (
        <Sparkles
          count={sequenceStarted ? 48 : 26}
          scale={[5.6, 3.6, 3.2]}
          size={sequenceStarted ? 2.6 : 1.7}
          speed={sequenceStarted ? 0.45 : 0.18}
          color={sequenceStarted ? '#38E8FF' : '#A78BFA'}
          opacity={0.75}
        />
      )}
    </group>
  );
}

const PHASE_LABELS: Record<RobotPhase, string> = {
  sleeping: 'Sleeping · Click robot to wake',
  waking: 'Activating systems...',
  standing: 'Powering up & standing...',
  waving: 'Hello there! 👋',
  reaching: 'Picking up your email...',
  holding: 'Click the glowing email to send a message',
};

interface ContactRobotSceneProps {
  onFocusMessageForm: () => void;
}

export function ContactRobotScene({ onFocusMessageForm }: ContactRobotSceneProps) {
  const reducedMotion = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const [sequenceStarted, setSequenceStarted] = useState(false);
  const [phase, setPhase] = useState<RobotPhase>('sleeping');
  const [contextLost, setContextLost] = useState(false);

  const activeTimeRef = useRef(0);
  const wavePulseRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  const handleRobotClick = () => {
    if (!sequenceStarted) {
      activeTimeRef.current = 0;
      setSequenceStarted(true);
    } else if (phase === 'holding') {
      wavePulseRef.current = 1;
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    activeTimeRef.current = 0;
    wavePulseRef.current = 0;
    setSequenceStarted(false);
    setPhase('sleeping');
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative h-[340px] w-full overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#0D132B] via-[#171232] to-[#26123E] shadow-editorial sm:h-[400px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-0 h-60 w-60 rounded-full bg-purple-500/20 blur-3xl"
      />

      {/* Live Status Badge */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 backdrop-blur-md">
        <span
          className={`h-2 w-2 rounded-full transition-colors ${
            phase === 'sleeping'
              ? 'bg-slate-400'
              : phase === 'holding'
                ? 'animate-pulse bg-cyan-400'
                : 'animate-ping bg-cyan-400'
          }`}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/85">
          {PHASE_LABELS[phase]}
        </span>
      </div>

      {/* Replay / Reset button */}
      {sequenceStarted && (
        <button
          type="button"
          onClick={handleReset}
          aria-label="Replay sleeping robot animation"
          className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/80 backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-300"
        >
          <RotateCcw className="h-3 w-3" />
          Replay
        </button>
      )}

      {/* Accessible Action Button (mirrors 3D click -> scrolls directly to Send a Message form!) */}
      <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2.5 px-4">
        {!sequenceStarted ? (
          <button
            type="button"
            onClick={handleRobotClick}
            data-cursor="Wake"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/50 bg-cyan-500/15 px-5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-cyan-200 backdrop-blur-md transition hover:bg-cyan-400 hover:text-ink"
          >
            Wake Up Robot
          </button>
        ) : phase === 'holding' ? (
          <button
            type="button"
            onClick={onFocusMessageForm}
            data-cursor="Message"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 px-5 py-2 font-display text-xs font-semibold uppercase tracking-wider text-ink shadow-lg transition hover:scale-105"
          >
            <Mail className="h-3.5 w-3.5" />
            Send a Message
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {contextLost ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center font-mono text-xs text-white/75">
          <p>Interactive 3D robot paused on this device.</p>
          <button
            type="button"
            onClick={onFocusMessageForm}
            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2 font-display text-xs font-semibold text-ink"
          >
            <Mail className="h-3.5 w-3.5" />
            Send a Message
          </button>
        </div>
      ) : (
        <CanvasErrorBoundary>
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.5]}
            camera={{ position: [0, 0.28, 5.1], fov: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <Suspense fallback={null}>
              <ambientLight intensity={0.75} color="#C7D2FE" />
              <directionalLight position={[4, 6, 5]} intensity={1.7} color="#FFFFFF" />
              <pointLight position={[-3.5, 1.5, 3]} intensity={1.5} color="#38E8FF" />
              <pointLight position={[3.2, 2.2, -1]} intensity={1.6} color="#A855F7" />
              <CuteRobotRig
                sequenceStarted={sequenceStarted}
                activeTimeRef={activeTimeRef}
                pointerRef={pointerRef}
                onPhaseChange={setPhase}
                onRobotClick={handleRobotClick}
                onEnvelopeClick={onFocusMessageForm}
                wavePulseRef={wavePulseRef}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
