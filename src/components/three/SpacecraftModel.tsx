import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createPlasmaPlumeMaterial,
  getProceduralPBRMaps,
} from './pbrMaterials';
import { detectWebGLCapabilities } from './webglSupport';

export interface SpacecraftModelProps {
  position?: [number, number, number];
  scale?: number;
  engineOn: boolean;
  isRotating: boolean;
  launchSequence: number;
  earthOrbitSequence?: number;
  earthWorldCenter?: [number, number, number];
  earthOrbitRadius?: number;
  resetTrigger: number;
  isPaused?: boolean;
  onLaunchComplete?: () => void;
  onOrbitProgress?: (round: number, totalRounds: number) => void;
  onOrbitComplete?: () => void;
  onSelectPart?: (info: string) => void;
}

function createFuselageLathe(): THREE.LatheGeometry {
  // Profile along Y (rotated to Z): nose at +2.15, tail at -1.25
  const pts = [
    new THREE.Vector2(0.0, 2.15),
    new THREE.Vector2(0.055, 1.95),
    new THREE.Vector2(0.145, 1.55),
    new THREE.Vector2(0.24, 1.05),
    new THREE.Vector2(0.32, 0.45),
    new THREE.Vector2(0.36, -0.15),
    new THREE.Vector2(0.37, -0.78),
    new THREE.Vector2(0.31, -1.16),
    new THREE.Vector2(0.0, -1.18),
  ];
  const geom = new THREE.LatheGeometry(pts, 32);
  geom.rotateX(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

function createDeLavalNozzle(throatR: number, exitR: number, length: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(throatR * 1.1, length * 0.5),
    new THREE.Vector2(throatR * 0.86, length * 0.22),
    new THREE.Vector2(throatR * 1.15, 0),
    new THREE.Vector2(exitR * 0.88, -length * 0.28),
    new THREE.Vector2(exitR, -length * 0.5),
    new THREE.Vector2(exitR * 0.9, -length * 0.5),
    new THREE.Vector2(throatR * 0.72, length * 0.2),
  ];
  const geom = new THREE.LatheGeometry(pts, 28);
  geom.rotateX(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

function createSweptWingGeometry(
  span: number,
  rootChord: number,
  tipChord: number,
  sweep: number,
  thickness = 0.032,
  mirror = 1,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, rootChord * 0.45);
  shape.lineTo(mirror * span, rootChord * 0.45 - sweep);
  shape.lineTo(mirror * span, rootChord * 0.45 - sweep - tipChord);
  shape.lineTo(0, -rootChord * 0.55);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.016,
    bevelSegments: 3,
    steps: 1,
  });
  geom.rotateX(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

function createVerticalTailGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.85, 0);
  shape.lineTo(0.26, 0.62);
  shape.lineTo(-0.08, 0.58);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geom.rotateY(Math.PI / 2);
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

export function SpacecraftModel({
  position = [0, 0, 0],
  scale = 1,
  engineOn,
  isRotating,
  launchSequence,
  earthOrbitSequence = 0,
  earthWorldCenter = [-12, -2.5, -26],
  earthOrbitRadius = 9.4,
  resetTrigger,
  isPaused = false,
  onLaunchComplete,
  onOrbitProgress,
  onOrbitComplete,
  onSelectPart,
}: SpacecraftModelProps) {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const rootRef = useRef<THREE.Group>(null);
  const shipBodyRef = useRef<THREE.Group>(null);
  const leftElevonRef = useRef<THREE.Mesh>(null);
  const rightElevonRef = useRef<THREE.Mesh>(null);
  const leftFlameRef = useRef<THREE.Mesh>(null);
  const rightFlameRef = useRef<THREE.Mesh>(null);
  const centerFlameRef = useRef<THREE.Mesh>(null);
  const thrusterLightRef = useRef<THREE.PointLight>(null);

  const launchProgress = useRef<number>(-1);
  const orbitProgress = useRef<number>(-1);
  const lastReportedRound = useRef<number>(0);
  const throttleRef = useRef<number>(engineOn ? 1 : 0);

  const onOrbitProgressRef = useRef(onOrbitProgress);
  const onOrbitCompleteRef = useRef(onOrbitComplete);
  const onLaunchCompleteRef = useRef(onLaunchComplete);
  onOrbitProgressRef.current = onOrbitProgress;
  onOrbitCompleteRef.current = onOrbitComplete;
  onLaunchCompleteRef.current = onLaunchComplete;

  useEffect(() => {
    if (launchSequence > 0) {
      orbitProgress.current = -1;
      launchProgress.current = 0;
    }
  }, [launchSequence]);

  useEffect(() => {
    if (earthOrbitSequence > 0) {
      launchProgress.current = -1;
      orbitProgress.current = 0;
      lastReportedRound.current = 1;
      onOrbitProgressRef.current?.(1, 10);
    }
  }, [earthOrbitSequence]);

  useEffect(() => {
    if (resetTrigger > 0 && shipBodyRef.current && rootRef.current) {
      launchProgress.current = -1;
      orbitProgress.current = -1;
      lastReportedRound.current = 0;
      shipBodyRef.current.position.set(0, 0, 0);
      shipBodyRef.current.rotation.set(0, 0, 0);
      rootRef.current.rotation.set(0, 0, 0);
    }
  }, [resetTrigger]);

  const geometries = useMemo(() => {
    return {
      fuselage: createFuselageLathe(),
      sideNozzle: createDeLavalNozzle(0.11, 0.165, 0.44),
      mainNozzle: createDeLavalNozzle(0.16, 0.25, 0.56),
      wingLeft: createSweptWingGeometry(1.42, 1.38, 0.46, 0.88, 0.032, -1),
      wingRight: createSweptWingGeometry(1.42, 1.38, 0.46, 0.88, 0.032, 1),
      canardLeft: createSweptWingGeometry(0.42, 0.38, 0.16, 0.2, 0.018, -1),
      canardRight: createSweptWingGeometry(0.42, 0.38, 0.16, 0.2, 0.018, 1),
      tailFin: createVerticalTailGeometry(),
      plumeCone: new THREE.CylinderGeometry(0.095, 0.015, 0.92, 24, 12, true),
      mainPlumeCone: new THREE.CylinderGeometry(0.16, 0.02, 1.32, 28, 14, true),
    };
  }, []);

  const materials = useMemo(() => {
    const maps = getProceduralPBRMaps();
    return {
      hullWhite: new THREE.MeshPhysicalMaterial({
        color: '#DCE7F5',
        map: maps.titaniumMap,
        roughnessMap: maps.titaniumRoughness,
        bumpMap: maps.titaniumBump,
        bumpScale: 0.014,
        metalness: 0.88,
        roughness: 0.26,
        anisotropy: 0.78,
        clearcoat: 0.45,
        clearcoatRoughness: 0.16,
      }),
      hullNavy: new THREE.MeshPhysicalMaterial({
        color: '#111E35',
        map: maps.titaniumMap,
        bumpMap: maps.titaniumBump,
        bumpScale: 0.012,
        metalness: 0.86,
        roughness: 0.3,
        clearcoat: 0.35,
      }),
      carbonSpine: new THREE.MeshPhysicalMaterial({
        color: '#151E2E',
        map: maps.carbonMap,
        bumpMap: maps.carbonBump,
        bumpScale: 0.016,
        metalness: 0.3,
        roughness: 0.34,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
      }),
      heatShield: new THREE.MeshStandardMaterial({
        color: '#1B2230',
        map: maps.heatShieldMap,
        bumpMap: maps.heatShieldBump,
        bumpScale: 0.02,
        metalness: 0.18,
        roughness: 0.72,
      }),
      electricWing: new THREE.MeshPhysicalMaterial({
        color: '#2262F5',
        metalness: 0.82,
        roughness: 0.2,
        clearcoat: 0.85,
      }),
      kaptonGold: new THREE.MeshStandardMaterial({
        color: '#DCA235',
        bumpMap: maps.kaptonBump,
        bumpScale: 0.02,
        metalness: 0.95,
        roughness: 0.22,
      }),
      canopyGlass: new THREE.MeshPhysicalMaterial({
        color: '#0D2F4A',
        metalness: 0.04,
        roughness: 0.03,
        ior: 1.56,
        transmission: caps.isSoftwareGl ? 0 : 0.88,
        thickness: 0.45,
        attenuationColor: new THREE.Color('#00D8FF'),
        attenuationDistance: 1.4,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: caps.isSoftwareGl ? 0.52 : 1,
        depthWrite: false,
      }),
      engineMetal: new THREE.MeshPhysicalMaterial({
        color: '#343F56',
        metalness: 0.95,
        roughness: 0.22,
        anisotropy: 0.7,
        iridescence: 0.35,
        iridescenceIOR: 1.3,
      }),
      cyanGlow: new THREE.MeshStandardMaterial({
        color: '#00E5FF',
        emissive: '#00E5FF',
        emissiveIntensity: 3.0,
        toneMapped: false,
      }),
      orangeGlow: new THREE.MeshStandardMaterial({
        color: '#FF6B35',
        emissive: '#FF6B35',
        emissiveIntensity: 2.6,
        toneMapped: false,
      }),
      sidePlumeMat: createPlasmaPlumeMaterial('#FFFFFF', '#00E5FF', '#276BFF'),
      mainPlumeMat: createPlasmaPlumeMaterial('#FFF8EA', '#00E5FF', '#FF6B35'),
    };
  }, [caps.isSoftwareGl]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    if (!rootRef.current || !shipBodyRef.current || isPaused) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    let activeThruster = engineOn;
    let targetThrottle = engineOn ? 1.0 : 0.0;
    let elevonDeflectL = 0;
    let elevonDeflectR = 0;

    if (orbitProgress.current >= 0) {
      // 10-round orbital sequence (~11.5 seconds total)
      orbitProgress.current += dt * 0.086;
      const p = orbitProgress.current;
      activeThruster = true;
      targetThrottle = 1.9;

      // Ensure root turntable is zeroed so local space aligns with world Earth coordinates
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        0,
        8,
        dt,
      );

      const cx = (earthWorldCenter[0] - position[0]) / scale;
      const cy = (earthWorldCenter[1] - position[1]) / scale;
      const cz = (earthWorldCenter[2] - position[2]) / scale;
      const R = earthOrbitRadius / scale;

      const incSin = Math.sin(0.273);
      const incCos = Math.cos(0.273);
      const orbitCoords = (theta: number): [number, number, number] => [
        cx + Math.cos(theta) * R,
        cy + Math.sin(theta) * R * incSin,
        cz + Math.sin(theta) * R * incCos,
      ];

      shipBodyRef.current.rotation.order = 'YXZ';

      if (p < 0.12) {
        // Phase 1: Transit from hangar to Earth orbital insertion point
        const t1 = p / 0.12;
        const ease = t1 * t1 * (3 - 2 * t1);
        const [ox, oy, oz] = orbitCoords(0);
        shipBodyRef.current.position.set(ox * ease, oy * ease, oz * ease);
        const targetYaw = Math.atan2(ox, oz);
        shipBodyRef.current.rotation.y = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.y,
          targetYaw,
          6,
          dt,
        );
        shipBodyRef.current.rotation.x = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.x,
          -0.2,
          6,
          dt,
        );
        shipBodyRef.current.rotation.z = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.z,
          0.25,
          6,
          dt,
        );
      } else if (p < 0.88) {
        // Phase 2: 10 fast continuous orbits around Earth
        const lapFrac = (p - 0.12) / 0.76; // 0 -> 1
        const theta = lapFrac * Math.PI * 2 * 10; // 10 full rounds
        const currentRound = Math.min(10, Math.floor(lapFrac * 10) + 1);
        if (currentRound !== lastReportedRound.current) {
          lastReportedRound.current = currentRound;
          onOrbitProgressRef.current?.(currentRound, 10);
        }

        const [ox, oy, oz] = orbitCoords(theta);
        shipBodyRef.current.position.set(ox, oy, oz);

        // Velocity tangent alignment
        const vx = -Math.sin(theta) * R;
        const vy = Math.cos(theta) * R * incSin;
        const vz = Math.cos(theta) * R * incCos;
        const yaw = Math.atan2(vx, vz);
        const pitch = -Math.atan2(vy, Math.hypot(vx, vz));

        shipBodyRef.current.rotation.y = yaw;
        shipBodyRef.current.rotation.x = pitch;
        shipBodyRef.current.rotation.z = 0.48; // Bank inward toward Earth
        elevonDeflectL = -0.22;
        elevonDeflectR = 0.22;
      } else if (p < 1.0) {
        // Phase 3: Return glide from Earth orbit to hangar dock
        const t3 = (p - 0.88) / 0.12;
        const ease = 1 - t3 * t3 * (3 - 2 * t3);
        const [ox, oy, oz] = orbitCoords(0);
        shipBodyRef.current.position.set(ox * ease, oy * ease, oz * ease);
        shipBodyRef.current.rotation.y = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.y,
          0,
          7,
          dt,
        );
        shipBodyRef.current.rotation.x = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.x,
          0,
          7,
          dt,
        );
        shipBodyRef.current.rotation.z = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.z,
          0,
          7,
          dt,
        );
      } else {
        orbitProgress.current = -1;
        lastReportedRound.current = 0;
        shipBodyRef.current.position.set(0, 0, 0);
        shipBodyRef.current.rotation.set(0, 0, 0);
        onOrbitCompleteRef.current?.();
      }
    } else if (launchProgress.current >= 0) {
      launchProgress.current += dt * 0.27;
      const p = launchProgress.current;
      activeThruster = true;
      targetThrottle = p < 0.72 ? 1.85 : 1.1;

      if (p < 0.22) {
        // Ignition pre-burn rumble
        const rumble = Math.sin(t * 62) * 0.028;
        shipBodyRef.current.position.set(rumble, Math.abs(rumble) * 0.65, 0);
        shipBodyRef.current.rotation.x = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.x,
          -0.26,
          6,
          dt,
        );
        elevonDeflectL = -0.32;
        elevonDeflectR = -0.32;
      } else if (p < 0.7) {
        // Supersonic orbital climb + barrel roll
        const climb = (p - 0.22) / 0.48;
        const ease = 1 - Math.pow(1 - climb, 3);
        shipBodyRef.current.position.y = ease * 3.85;
        shipBodyRef.current.position.z = -ease * 2.7;
        shipBodyRef.current.rotation.x = -0.36 - climb * 0.22;
        shipBodyRef.current.rotation.z = Math.sin(climb * Math.PI * 2) * 0.48;
        elevonDeflectL = -0.25;
        elevonDeflectR = -0.25;
      } else if (p < 1.0) {
        // Controlled orbital reentry glide
        const ret = (p - 0.7) / 0.3;
        const inv = 1 - ret;
        shipBodyRef.current.position.y = THREE.MathUtils.damp(
          shipBodyRef.current.position.y,
          inv * 1.1,
          5,
          dt,
        );
        shipBodyRef.current.position.z = THREE.MathUtils.damp(
          shipBodyRef.current.position.z,
          0,
          5,
          dt,
        );
        shipBodyRef.current.rotation.x = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.x,
          0,
          5,
          dt,
        );
        shipBodyRef.current.rotation.z = THREE.MathUtils.damp(
          shipBodyRef.current.rotation.z,
          0,
          5,
          dt,
        );
      } else {
        launchProgress.current = -1;
        onLaunchCompleteRef.current?.();
      }
    } else {
      // Hover & interactive mouse-banking flight dynamics
      shipBodyRef.current.position.y = THREE.MathUtils.damp(
        shipBodyRef.current.position.y,
        Math.sin(t * 1.65) * 0.13,
        4,
        dt,
      );
      shipBodyRef.current.position.x = THREE.MathUtils.damp(
        shipBodyRef.current.position.x,
        0,
        4,
        dt,
      );
      shipBodyRef.current.position.z = THREE.MathUtils.damp(
        shipBodyRef.current.position.z,
        0,
        4,
        dt,
      );

      if (isRotating) {
        rootRef.current.rotation.y += dt * 1.05;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.damp(
          rootRef.current.rotation.y,
          -0.35 + state.pointer.x * 0.26,
          4,
          dt,
        );
      }

      shipBodyRef.current.rotation.z = THREE.MathUtils.damp(
        shipBodyRef.current.rotation.z,
        -state.pointer.x * 0.2,
        4,
        dt,
      );
      shipBodyRef.current.rotation.x = THREE.MathUtils.damp(
        shipBodyRef.current.rotation.x,
        state.pointer.y * 0.15,
        4,
        dt,
      );

      elevonDeflectL = state.pointer.x * 0.25 + state.pointer.y * 0.18;
      elevonDeflectR = -state.pointer.x * 0.25 + state.pointer.y * 0.18;
    }

    if (leftElevonRef.current) {
      leftElevonRef.current.rotation.x = THREE.MathUtils.damp(
        leftElevonRef.current.rotation.x,
        elevonDeflectL,
        8,
        dt,
      );
    }
    if (rightElevonRef.current) {
      rightElevonRef.current.rotation.x = THREE.MathUtils.damp(
        rightElevonRef.current.rotation.x,
        elevonDeflectR,
        8,
        dt,
      );
    }

    // Smooth engine throttle & GLSL Mach shock plume updates
    throttleRef.current = THREE.MathUtils.damp(
      throttleRef.current,
      targetThrottle,
      7,
      dt,
    );
    const th = throttleRef.current;

    materials.sidePlumeMat.uniforms.uTime.value = t;
    materials.sidePlumeMat.uniforms.uThrottle.value = th;
    materials.mainPlumeMat.uniforms.uTime.value = t;
    materials.mainPlumeMat.uniforms.uThrottle.value = th;

    const showFlames = th > 0.03;
    const plumeScaleY = Math.max(0.05, th * (0.92 + Math.sin(t * 40) * 0.08));

    [leftFlameRef.current, rightFlameRef.current, centerFlameRef.current].forEach(
      (flame) => {
        if (!flame) return;
        flame.visible = showFlames;
        flame.scale.set(
          Math.min(1.2, 0.85 + th * 0.2),
          plumeScaleY,
          Math.min(1.2, 0.85 + th * 0.2),
        );
      },
    );

    if (thrusterLightRef.current) {
      thrusterLightRef.current.intensity = activeThruster
        ? (launchProgress.current >= 0 ? 18 : 7.5) * th + Math.sin(t * 28) * 1.4
        : 0;
    }
  });

  const selectPart = (msg: string) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelectPart?.(msg);
  };

  return (
    <group
      ref={rootRef}
      position={position}
      scale={scale}
      onClick={selectPart(
        'Valkyrie VII Orbital Interceptor — Blended Titanium-Carbon Airframe, Ceramic Heat Shield & Tri-Nozzle Methalox-Ion Propulsion',
      )}
    >
      <group ref={shipBodyRef}>
        {/* Contoured Aerodynamic Lathe Fuselage */}
        <mesh
          geometry={geometries.fuselage}
          material={materials.hullWhite}
          castShadow
          receiveShadow
        />

        {/* Ceramic Thermal Heat-Shield Ventral Belly */}
        <mesh
          position={[0, -0.14, 0.05]}
          scale={[0.88, 0.45, 1.0]}
          geometry={geometries.fuselage}
          material={materials.heatShield}
          castShadow
        />

        {/* Nose Pitot Probe & Forward RCS Micro-Thruster Cluster */}
        <mesh
          position={[0, 0, 2.26]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.engineMetal}
        >
          <cylinderGeometry args={[0.008, 0.025, 0.34, 12]} />
        </mesh>
        {[-0.14, 0.14].map((rx, i) => (
          <mesh key={i} position={[rx, 0.04, 1.38]} material={materials.hullNavy}>
            <boxGeometry args={[0.06, 0.045, 0.14]} />
          </mesh>
        ))}

        {/* Carbon-Fiber Dorsal Spine & Intake Scoops */}
        <mesh position={[0, 0.34, -0.22]} material={materials.carbonSpine} castShadow>
          <boxGeometry args={[0.18, 0.18, 1.42]} />
        </mesh>
        {[-0.22, 0.22].map((ix, i) => (
          <group key={i} position={[ix, 0.18, 0.12]}>
            <mesh material={materials.hullNavy} castShadow>
              <boxGeometry args={[0.15, 0.16, 0.72]} />
            </mesh>
            <mesh position={[0, 0, 0.365]} material={materials.cyanGlow}>
              <boxGeometry args={[0.1, 0.09, 0.015]} />
            </mesh>
          </group>
        ))}

        {/* Cockpit Interior Console, Pilot Seat & Holographic HUD (Visible inside Sapphire Canopy) */}
        <group
          position={[0, 0.24, 0.54]}
          onClick={selectPart(
            'Pressurized Sapphire Canopy — Dual-Stick Flight Deck & Holographic Orbital Trajectory HUD',
          )}
        >
          {/* Interior Tub */}
          <mesh position={[0, -0.02, 0]} material={materials.carbonSpine}>
            <boxGeometry args={[0.3, 0.08, 0.72]} />
          </mesh>
          {/* Pilot Seat & Headrest */}
          <mesh position={[0, 0.08, -0.14]} rotation={[-0.25, 0, 0]} material={materials.hullNavy}>
            <boxGeometry args={[0.16, 0.22, 0.08]} />
          </mesh>
          {/* Glowing Holographic HUD Pane */}
          <mesh position={[0, 0.09, 0.24]} rotation={[-0.38, 0, 0]}>
            <planeGeometry args={[0.18, 0.1]} />
            <meshStandardMaterial
              color="#00E5FF"
              emissive="#00E5FF"
              emissiveIntensity={2.8}
              transparent
              opacity={0.75}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
          {/* Titanium Canopy Frame Arch */}
          <mesh position={[0, 0.12, -0.06]} material={materials.hullNavy}>
            <torusGeometry args={[0.18, 0.018, 10, 20, Math.PI]} />
          </mesh>
          {/* Outer Optical Sapphire Glass Canopy */}
          <mesh
            position={[0, 0.06, 0.02]}
            scale={[0.7, 0.56, 1.85]}
            material={materials.canopyGlass}
            renderOrder={3}
          >
            <sphereGeometry args={[0.28, 28, 22]} />
          </mesh>
        </group>

        {/* Dorsal Swept Vertical Stabilizer Fin + Telemetry Beacon */}
        <mesh
          position={[0, 0.62, -0.68]}
          geometry={geometries.tailFin}
          material={materials.electricWing}
          castShadow
        />
        <mesh position={[0, 0.92, -0.82]} material={materials.cyanGlow}>
          <sphereGeometry args={[0.032, 12, 12]} />
        </mesh>

        {/* Forward Swept Canard Control Fins */}
        <mesh
          position={[-0.24, 0.02, 1.08]}
          geometry={geometries.canardLeft}
          material={materials.hullNavy}
          castShadow
        />
        <mesh
          position={[0.24, 0.02, 1.08]}
          geometry={geometries.canardRight}
          material={materials.hullNavy}
          castShadow
        />

        {/* Swept Beveled Delta Wings + Winglets + Articulated Elevons */}
        <mesh
          position={[-0.32, -0.04, -0.22]}
          geometry={geometries.wingLeft}
          material={materials.hullWhite}
          castShadow
          receiveShadow
          onClick={selectPart(
            'Swept Carbon-Titanium Delta Airframe — Active Elevon Control Surfaces & Thermal Leading Edges',
          )}
        />
        <mesh
          position={[0.32, -0.04, -0.22]}
          geometry={geometries.wingRight}
          material={materials.hullWhite}
          castShadow
          receiveShadow
        />

        {/* Articulated Trailing-Edge Elevon Flaps */}
        <mesh
          ref={leftElevonRef}
          position={[-0.98, -0.03, -0.86]}
          material={materials.electricWing}
          castShadow
        >
          <boxGeometry args={[0.92, 0.025, 0.16]} />
        </mesh>
        <mesh
          ref={rightElevonRef}
          position={[0.98, -0.03, -0.86]}
          material={materials.electricWing}
          castShadow
        >
          <boxGeometry args={[0.92, 0.025, 0.16]} />
        </mesh>

        {/* Vertical Wingtip Winglets & Navigation Strobe Beacons */}
        <mesh
          position={[-1.72, 0.1, -0.88]}
          rotation={[0, 0, 0.28]}
          material={materials.hullNavy}
          castShadow
        >
          <boxGeometry args={[0.035, 0.34, 0.44]} />
        </mesh>
        <mesh
          position={[1.72, 0.1, -0.88]}
          rotation={[0, 0, -0.28]}
          material={materials.hullNavy}
          castShadow
        >
          <boxGeometry args={[0.035, 0.34, 0.44]} />
        </mesh>
        <mesh position={[-1.77, 0.25, -0.94]} material={materials.cyanGlow}>
          <sphereGeometry args={[0.042, 12, 12]} />
        </mesh>
        <mesh position={[1.77, 0.25, -0.94]} material={materials.orangeGlow}>
          <sphereGeometry args={[0.042, 12, 12]} />
        </mesh>

        {/* Aft Kapton Thermal Foil Shielding Ring */}
        <mesh
          position={[0, 0, -1.04]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.kaptonGold}
        >
          <cylinderGeometry args={[0.35, 0.33, 0.24, 24]} />
        </mesh>

        {/* Side Booster Nacelles + Lathe De Laval Rocket Nozzles */}
        {[-0.46, 0.46].map((nx, idx) => (
          <group
            key={idx}
            position={[nx, -0.03, -0.96]}
            onClick={selectPart(
              'Regeneratively Cooled De Laval Thrusters — Supersonic Mach-Shock Plasma Exhaust',
            )}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.carbonSpine} castShadow>
              <cylinderGeometry args={[0.145, 0.165, 0.56, 22]} />
            </mesh>
            <mesh
              position={[0, 0, -0.34]}
              geometry={geometries.sideNozzle}
              material={materials.engineMetal}
              castShadow
            />
            <mesh
              position={[0, 0, -0.44]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.cyanGlow}
            >
              <torusGeometry args={[0.11, 0.014, 10, 24]} />
            </mesh>
          </group>
        ))}

        {/* Central Main Orbital Thruster Bell */}
        <group position={[0, 0, -1.24]}>
          <mesh
            geometry={geometries.mainNozzle}
            material={materials.engineMetal}
            castShadow
          />
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.14]} material={materials.orangeGlow}>
            <torusGeometry args={[0.18, 0.018, 12, 28]} />
          </mesh>
        </group>

        {/* Volumetric Supersonic Mach-Shock Plasma Plumes */}
        <mesh
          ref={leftFlameRef}
          position={[-0.46, -0.03, -1.78]}
          rotation={[Math.PI / 2, 0, 0]}
          geometry={geometries.plumeCone}
          material={materials.sidePlumeMat}
          renderOrder={4}
        />
        <mesh
          ref={rightFlameRef}
          position={[0.46, -0.03, -1.78]}
          rotation={[Math.PI / 2, 0, 0]}
          geometry={geometries.plumeCone}
          material={materials.sidePlumeMat}
          renderOrder={4}
        />
        <mesh
          ref={centerFlameRef}
          position={[0, 0, -2.06]}
          rotation={[Math.PI / 2, 0, 0]}
          geometry={geometries.mainPlumeCone}
          material={materials.mainPlumeMat}
          renderOrder={4}
        />

        {/* Dynamic Thruster Illumination */}
        <pointLight
          ref={thrusterLightRef}
          position={[0, 0, -2.0]}
          color="#00E5FF"
          distance={10}
        />
      </group>
    </group>
  );
}
