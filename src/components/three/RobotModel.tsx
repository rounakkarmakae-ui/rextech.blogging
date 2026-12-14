import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getProceduralPBRMaps } from './pbrMaterials';
import { detectWebGLCapabilities } from './webglSupport';

export interface RobotModelProps {
  position?: [number, number, number];
  scale?: number;
  isActive: boolean;
  isRotating: boolean;
  isPaused?: boolean;
  onSelectPart?: (partInfo: string) => void;
}

function createBeveledPlate(
  width: number,
  height: number,
  depth: number,
  bevel = 0.025,
  taperTop = 1,
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const tw = hw * taperTop;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + bevel, -hh);
  shape.lineTo(hw - bevel, -hh);
  shape.lineTo(tw, hh - bevel);
  shape.lineTo(tw - bevel, hh);
  shape.lineTo(-tw + bevel, hh);
  shape.lineTo(-tw, hh - bevel);
  shape.lineTo(-hw, -hh + bevel);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    steps: 1,
  });
  geom.center();
  geom.computeVertexNormals();
  return geom;
}

function createConduitGeometry(points: [number, number, number][], radius = 0.018): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  );
  return new THREE.TubeGeometry(curve, 20, radius, 8, false);
}

export function RobotModel({
  position = [0, 0, 0],
  scale = 1,
  isActive,
  isRotating,
  isPaused = false,
  onSelectPart,
}: RobotModelProps) {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const rootRef = useRef<THREE.Group>(null);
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
  const reactorRingRef = useRef<THREE.Mesh>(null);
  const reactorInnerRef = useRef<THREE.Group>(null);
  const eyesMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const scanBeamRef = useRef<THREE.MeshStandardMaterial>(null);

  const walkPhase = useRef(0);

  const geometries = useMemo(() => {
    return {
      chestPlate: createBeveledPlate(0.76, 0.56, 0.36, 0.032, 1.12),
      sternumArmor: createBeveledPlate(0.56, 0.42, 0.07, 0.02, 0.92),
      pelvisArmor: createBeveledPlate(0.56, 0.22, 0.32, 0.024, 1.08),
      pauldronPlate: createBeveledPlate(0.28, 0.2, 0.28, 0.024, 0.78),
      thighArmor: createBeveledPlate(0.19, 0.42, 0.2, 0.022, 1.08),
      shinArmor: createBeveledPlate(0.16, 0.42, 0.19, 0.02, 1.12),
      forearmGauntlet: createBeveledPlate(0.15, 0.36, 0.16, 0.018, 1.1),
      helmetShell: createBeveledPlate(0.38, 0.36, 0.4, 0.032, 0.9),
      leftConduit: createConduitGeometry([
        [-0.16, 1.32, -0.14],
        [-0.26, 1.52, -0.24],
        [-0.19, 1.72, -0.26],
      ]),
      rightConduit: createConduitGeometry([
        [0.16, 1.32, -0.14],
        [0.26, 1.52, -0.24],
        [0.19, 1.72, -0.26],
      ]),
      neckCableL: createConduitGeometry(
        [
          [-0.08, 2.04, -0.08],
          [-0.12, 2.16, -0.11],
          [-0.08, 2.26, -0.06],
        ],
        0.013,
      ),
      neckCableR: createConduitGeometry(
        [
          [0.08, 2.04, -0.08],
          [0.12, 2.16, -0.11],
          [0.08, 2.26, -0.06],
        ],
        0.013,
      ),
    };
  }, []);

  const materials = useMemo(() => {
    const maps = getProceduralPBRMaps();
    return {
      titaniumLight: new THREE.MeshPhysicalMaterial({
        color: '#DCE6F4',
        map: maps.titaniumMap,
        roughnessMap: maps.titaniumRoughness,
        bumpMap: maps.titaniumBump,
        bumpScale: 0.012,
        metalness: 0.9,
        roughness: 0.28,
        anisotropy: 0.8,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2,
      }),
      titaniumDark: new THREE.MeshPhysicalMaterial({
        color: '#19263D',
        map: maps.titaniumMap,
        bumpMap: maps.titaniumBump,
        bumpScale: 0.014,
        metalness: 0.86,
        roughness: 0.34,
        clearcoat: 0.25,
        clearcoatRoughness: 0.25,
      }),
      carbonFiber: new THREE.MeshPhysicalMaterial({
        color: '#151E2E',
        map: maps.carbonMap,
        bumpMap: maps.carbonBump,
        bumpScale: 0.015,
        metalness: 0.28,
        roughness: 0.36,
        clearcoat: 0.88,
        clearcoatRoughness: 0.12,
      }),
      chromePiston: new THREE.MeshPhysicalMaterial({
        color: '#F2F6FC',
        metalness: 0.98,
        roughness: 0.08,
        anisotropy: 0.65,
      }),
      kaptonGold: new THREE.MeshStandardMaterial({
        color: '#D89E32',
        bumpMap: maps.kaptonBump,
        bumpScale: 0.02,
        metalness: 0.94,
        roughness: 0.24,
      }),
      electricBlueTrim: new THREE.MeshPhysicalMaterial({
        color: '#2262F5',
        metalness: 0.84,
        roughness: 0.2,
        clearcoat: 0.85,
        clearcoatRoughness: 0.1,
      }),
      visorGlass: new THREE.MeshPhysicalMaterial({
        color: '#09243D',
        metalness: 0.05,
        roughness: 0.04,
        ior: 1.58,
        transmission: caps.isSoftwareGl ? 0 : 0.82,
        thickness: 0.35,
        attenuationColor: new THREE.Color('#00D8FF'),
        attenuationDistance: 1.2,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: caps.isSoftwareGl ? 0.55 : 1,
        depthWrite: false,
      }),
      cyanGlow: new THREE.MeshStandardMaterial({
        color: '#00E5FF',
        emissive: '#00E5FF',
        emissiveIntensity: 2.8,
        roughness: 0.15,
        toneMapped: false,
      }),
      orangeAccent: new THREE.MeshStandardMaterial({
        color: '#FF6B35',
        emissive: '#FF6B35',
        emissiveIntensity: 2.1,
        roughness: 0.25,
        toneMapped: false,
      }),
    };
  }, [caps.isSoftwareGl]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    if (!rootRef.current || isPaused) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Turntable rotation or subtle interactive yaw
    if (isRotating) {
      rootRef.current.rotation.y += dt * 1.1;
    } else {
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        state.pointer.x * 0.24,
        4,
        dt,
      );
    }

    // Mouse-reactive head gaze tracking
    if (headRef.current) {
      const targetYaw = isActive
        ? Math.sin(t * 1.6) * 0.28 + state.pointer.x * 0.32
        : state.pointer.x * 0.48;
      const targetPitch = isActive
        ? Math.sin(t * 2.2) * 0.08 - state.pointer.y * 0.18
        : -state.pointer.y * 0.26;
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        targetYaw,
        6,
        dt,
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        targetPitch,
        6,
        dt,
      );
    }

    // Dual counter-rotating reactor rings
    if (reactorRingRef.current) {
      reactorRingRef.current.rotation.z += dt * (isActive ? 4.2 : 0.85);
    }
    if (reactorInnerRef.current) {
      reactorInnerRef.current.rotation.z -= dt * (isActive ? 6.0 : 1.25);
    }

    // Optical sensor glow pulse
    if (eyesMaterialRef.current) {
      const targetGlow = isActive ? 3.8 + Math.sin(t * 7) * 0.6 : 2.1;
      eyesMaterialRef.current.emissiveIntensity = THREE.MathUtils.damp(
        eyesMaterialRef.current.emissiveIntensity,
        targetGlow,
        6,
        dt,
      );
    }

    if (scanBeamRef.current) {
      scanBeamRef.current.opacity = THREE.MathUtils.damp(
        scanBeamRef.current.opacity,
        isActive ? 0.22 + Math.sin(t * 8) * 0.06 : 0.05,
        6,
        dt,
      );
    }

    // Natural bipedal gait & multi-joint elbow/knee articulation
    if (isActive) {
      walkPhase.current += dt * 4.4;
      const swing = Math.sin(walkPhase.current);
      const bob = Math.abs(Math.cos(walkPhase.current)) * 0.065;

      if (torsoRef.current) {
        torsoRef.current.position.y = THREE.MathUtils.damp(
          torsoRef.current.position.y,
          bob,
          8,
          dt,
        );
        torsoRef.current.rotation.z = Math.sin(walkPhase.current) * 0.045;
        torsoRef.current.rotation.y = Math.cos(walkPhase.current) * 0.05;
      }

      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = swing * 0.42;
        rightLegRef.current.rotation.x = -swing * 0.42;
      }
      if (leftShinRef.current && rightShinRef.current) {
        leftShinRef.current.rotation.x = Math.max(0, -swing) * 0.48;
        rightShinRef.current.rotation.x = Math.max(0, swing) * 0.48;
      }

      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = -swing * 0.48;
        leftArmRef.current.rotation.z = 0.16;
        rightArmRef.current.rotation.x = swing * 0.48 - 0.34;
        rightArmRef.current.rotation.z = -0.22 - Math.sin(t * 2.5) * 0.08;
      }
      if (leftForearmRef.current && rightForearmRef.current) {
        leftForearmRef.current.rotation.x = -0.35 - Math.max(0, swing) * 0.25;
        rightForearmRef.current.rotation.x = -0.55 - Math.max(0, -swing) * 0.25;
      }
    } else {
      // Smooth standby return
      if (torsoRef.current) {
        torsoRef.current.position.y = THREE.MathUtils.damp(
          torsoRef.current.position.y,
          Math.sin(t * 1.8) * 0.018,
          5,
          dt,
        );
        torsoRef.current.rotation.z = THREE.MathUtils.damp(
          torsoRef.current.rotation.z,
          0,
          5,
          dt,
        );
        torsoRef.current.rotation.y = THREE.MathUtils.damp(
          torsoRef.current.rotation.y,
          0,
          5,
          dt,
        );
      }
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.damp(
          leftLegRef.current.rotation.x,
          0,
          6,
          dt,
        );
        rightLegRef.current.rotation.x = THREE.MathUtils.damp(
          rightLegRef.current.rotation.x,
          0,
          6,
          dt,
        );
      }
      if (leftShinRef.current && rightShinRef.current) {
        leftShinRef.current.rotation.x = THREE.MathUtils.damp(
          leftShinRef.current.rotation.x,
          0,
          6,
          dt,
        );
        rightShinRef.current.rotation.x = THREE.MathUtils.damp(
          rightShinRef.current.rotation.x,
          0,
          6,
          dt,
        );
      }
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(
          leftArmRef.current.rotation.x,
          0.05,
          6,
          dt,
        );
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(
          leftArmRef.current.rotation.z,
          0.14,
          6,
          dt,
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(
          rightArmRef.current.rotation.x,
          0.05,
          6,
          dt,
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(
          rightArmRef.current.rotation.z,
          -0.14,
          6,
          dt,
        );
      }
      if (leftForearmRef.current && rightForearmRef.current) {
        leftForearmRef.current.rotation.x = THREE.MathUtils.damp(
          leftForearmRef.current.rotation.x,
          -0.18,
          6,
          dt,
        );
        rightForearmRef.current.rotation.x = THREE.MathUtils.damp(
          rightForearmRef.current.rotation.x,
          -0.18,
          6,
          dt,
        );
      }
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
        'RX-09 Humanoid AI Unit — 48-DOF Titanium-Carbon Chassis, Sapphire Optical Array & Dual-Turbine Solid-State Reactor',
      )}
    >
      {/* Grounded Aerospace Turntable Pedestal + Contact Shadow */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.45, 48]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.022, 0]} receiveShadow material={materials.titaniumDark}>
        <cylinderGeometry args={[1.12, 1.24, 0.044, 48]} />
      </mesh>
      <mesh position={[0, 0.045, 0]} receiveShadow material={materials.carbonFiber}>
        <cylinderGeometry args={[0.96, 1.02, 0.015, 48]} />
      </mesh>
      <mesh position={[0, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.98, 1.03, 64]} />
        <meshStandardMaterial
          color="#00E5FF"
          emissive="#00E5FF"
          emissiveIntensity={isActive ? 2.6 : 1.0}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang) => (
        <mesh
          key={ang}
          position={[Math.cos(ang) * 1.12, 0.036, Math.sin(ang) * 1.12]}
          rotation={[0, -ang, 0]}
          material={materials.chromePiston}
        >
          <boxGeometry args={[0.14, 0.03, 0.09]} />
        </mesh>
      ))}

      {/* Upper Body & Articulated Spine */}
      <group ref={torsoRef} position={[0, 0, 0]}>
        {/* Sculpted Pelvis & Hip Actuator Block */}
        <mesh
          position={[0, 1.13, 0]}
          geometry={geometries.pelvisArmor}
          material={materials.titaniumDark}
          castShadow
          receiveShadow
        />
        <mesh position={[0, 1.13, 0.19]} material={materials.electricBlueTrim} castShadow>
          <boxGeometry args={[0.16, 0.14, 0.05]} />
        </mesh>

        {/* Segmented Articulated Carbon Spine & Kapton Collar */}
        {[1.28, 1.35, 1.42].map((yPos, idx) => (
          <mesh key={idx} position={[0, yPos, 0]} material={materials.carbonFiber} castShadow>
            <cylinderGeometry args={[0.2 - idx * 0.01, 0.22 - idx * 0.01, 0.06, 20]} />
          </mesh>
        ))}
        <mesh position={[0, 1.35, 0]} material={materials.kaptonGold}>
          <cylinderGeometry args={[0.16, 0.16, 0.2, 16]} />
        </mesh>
        {/* Dual Chrome Abdominal Hydraulic Pistons */}
        <mesh position={[-0.17, 1.35, 0.11]} material={materials.chromePiston} castShadow>
          <cylinderGeometry args={[0.022, 0.028, 0.24, 12]} />
        </mesh>
        <mesh position={[0.17, 1.35, 0.11]} material={materials.chromePiston} castShadow>
          <cylinderGeometry args={[0.022, 0.028, 0.24, 12]} />
        </mesh>

        {/* Braided Hydraulic Power Conduits */}
        <mesh geometry={geometries.leftConduit} material={materials.carbonFiber} castShadow />
        <mesh geometry={geometries.rightConduit} material={materials.carbonFiber} castShadow />

        {/* Beveled Armored Chest Chassis */}
        <mesh
          position={[0, 1.74, 0]}
          geometry={geometries.chestPlate}
          material={materials.titaniumLight}
          castShadow
          receiveShadow
          onClick={selectPart(
            'RX-09 Monocoque Chassis — Anisotropic Brushed Titanium Armor over 2x2 Twill Carbon Frame',
          )}
        />
        {/* Layered Sternum Shield */}
        <mesh
          position={[0, 1.77, 0.19]}
          geometry={geometries.sternumArmor}
          material={materials.titaniumDark}
          castShadow
        />
        {/* Collarbone Actuator Bridge */}
        <mesh position={[0, 2.06, 0.02]} material={materials.electricBlueTrim} castShadow>
          <boxGeometry args={[0.9, 0.075, 0.36]} />
        </mesh>
        {/* Chest Side Intake Louvers */}
        {[-0.36, 0.36].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 1.66, 0.18]} material={materials.carbonFiber}>
            <boxGeometry args={[0.08, 0.22, 0.08]} />
          </mesh>
        ))}

        {/* Multi-Stage Arc Reactor Core */}
        <group
          position={[0, 1.78, 0.25]}
          onClick={selectPart(
            'Solid-State Micro-Fusion Reactor — 2.4 kW Continuous Output with Magnetic Turbine Stators',
          )}
        >
          <mesh material={materials.chromePiston} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.155, 0.165, 0.04, 32]} />
          </mesh>
          <mesh position={[0, 0, 0.015]} material={materials.cyanGlow} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.088, 0.088, 0.03, 28]} />
          </mesh>
          <mesh
            ref={reactorRingRef}
            position={[0, 0, 0.03]}
            material={materials.electricBlueTrim}
          >
            <torusGeometry args={[0.125, 0.016, 12, 32]} />
          </mesh>
          <group ref={reactorInnerRef} position={[0, 0, 0.032]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                rotation={[0, 0, (i * Math.PI) / 3]}
                position={[
                  Math.cos((i * Math.PI) / 3) * 0.095,
                  Math.sin((i * Math.PI) / 3) * 0.095,
                  0,
                ]}
                material={materials.titaniumLight}
              >
                <boxGeometry args={[0.04, 0.014, 0.018]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Dorsal Propulsion & Power Pack */}
        <group
          position={[0, 1.74, -0.27]}
          onClick={selectPart(
            'Dorsal Cryo-Cell Power Pack — Dual Cold-Gas Thrusters + Copper Radiator Fins',
          )}
        >
          <mesh material={materials.titaniumDark} castShadow>
            <boxGeometry args={[0.48, 0.48, 0.18]} />
          </mesh>
          <mesh position={[0, 0.04, -0.095]} material={materials.kaptonGold}>
            <boxGeometry args={[0.32, 0.24, 0.025]} />
          </mesh>
          {/* Radiator Cooling Fins */}
          {[-0.12, -0.04, 0.04, 0.12].map((xFin, i) => (
            <mesh key={i} position={[xFin, 0.04, -0.112]} material={materials.chromePiston}>
              <boxGeometry args={[0.015, 0.22, 0.02]} />
            </mesh>
          ))}
          {/* Micro RCS Nozzles */}
          {[-0.15, 0.15].map((xJet, i) => (
            <group key={i} position={[xJet, -0.16, -0.1]} rotation={[Math.PI / 2.2, 0, 0]}>
              <mesh material={materials.chromePiston}>
                <cylinderGeometry args={[0.035, 0.055, 0.08, 16]} />
              </mesh>
              <mesh position={[0, -0.042, 0]} material={materials.orangeAccent}>
                <cylinderGeometry args={[0.036, 0.036, 0.015, 16]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Articulated Neck Gimbal & Cables */}
        <mesh position={[0, 2.15, 0]} material={materials.carbonFiber} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.18, 20]} />
        </mesh>
        <mesh position={[0, 2.14, 0.04]} material={materials.chromePiston}>
          <cylinderGeometry args={[0.022, 0.022, 0.18, 10]} />
        </mesh>
        <mesh geometry={geometries.neckCableL} material={materials.carbonFiber} />
        <mesh geometry={geometries.neckCableR} material={materials.carbonFiber} />

        {/* Hyper-Detailed Sculpted Head & Optical Visor Array */}
        <group
          ref={headRef}
          position={[0, 2.41, 0]}
          onClick={selectPart(
            'Stereo Optical Visor Array — Sapphire Lens Dome, Twin LiDAR Irises & Dual Telemetry Antennae',
          )}
        >
          <mesh geometry={geometries.helmetShell} material={materials.titaniumLight} castShadow />
          {/* Brow Crest & Chin Guard */}
          <mesh position={[0, 0.16, 0.16]} material={materials.titaniumDark} castShadow>
            <boxGeometry args={[0.32, 0.06, 0.14]} />
          </mesh>
          <mesh position={[0, -0.14, 0.16]} material={materials.titaniumDark} castShadow>
            <boxGeometry args={[0.26, 0.08, 0.14]} />
          </mesh>

          {/* Comms Ear Pods */}
          {[-0.225, 0.225].map((xPod, i) => (
            <group key={i} position={[xPod, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={materials.electricBlueTrim} castShadow>
                <cylinderGeometry args={[0.085, 0.095, 0.055, 20]} />
              </mesh>
              <mesh position={[0, i === 0 ? 0.03 : -0.03, 0]} material={materials.chromePiston}>
                <cylinderGeometry args={[0.045, 0.045, 0.02, 16]} />
              </mesh>
            </group>
          ))}

          {/* Internal Stereo Sensor Bar (Visible through Optical Visor) */}
          <mesh position={[0, 0.02, 0.19]} material={materials.carbonFiber}>
            <boxGeometry args={[0.31, 0.12, 0.04]} />
          </mesh>
          {/* Twin Glowing Optical Iris Assemblies */}
          {[-0.088, 0.088].map((xEye, idx) => (
            <group key={idx} position={[xEye, 0.025, 0.215]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.chromePiston}>
                <cylinderGeometry args={[0.044, 0.044, 0.015, 20]} />
              </mesh>
              <mesh position={[0, 0, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.012, 20]} />
                <meshStandardMaterial
                  ref={idx === 0 ? eyesMaterialRef : undefined}
                  color="#00E5FF"
                  emissive="#00E5FF"
                  emissiveIntensity={2.6}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}

          {/* Outer Transmissive Sapphire Visor Shield */}
          <mesh
            position={[0, 0.02, 0.228]}
            material={materials.visorGlass}
            renderOrder={2}
          >
            <boxGeometry args={[0.35, 0.15, 0.045]} />
          </mesh>

          {/* Subtle Holographic Sensor Cone when Active */}
          <mesh position={[0, 0.02, 0.48]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.24, 0.45, 20, 1, true]} />
            <meshStandardMaterial
              ref={scanBeamRef}
              color="#00E5FF"
              emissive="#00E5FF"
              emissiveIntensity={1.5}
              transparent
              opacity={0.05}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Dual Telemetry Antennae */}
          <mesh position={[-0.17, 0.27, -0.06]} material={materials.chromePiston}>
            <cylinderGeometry args={[0.01, 0.016, 0.26, 10]} />
          </mesh>
          <mesh position={[-0.17, 0.41, -0.06]} material={materials.cyanGlow}>
            <sphereGeometry args={[0.022, 12, 12]} />
          </mesh>
          <mesh position={[0.17, 0.22, -0.06]} material={materials.chromePiston}>
            <cylinderGeometry args={[0.008, 0.014, 0.16, 10]} />
          </mesh>
        </group>

        {/* Left Articulated Arm + Pauldron + Hydraulic Forearm + Multi-Digit Hand */}
        <group
          ref={leftArmRef}
          position={[-0.54, 1.94, 0]}
          onClick={selectPart(
            'Quasi-Direct Drive Manipulator Arm — Harmonic Shoulder Joint, Hydraulic Damper & 5-Axis Hand',
          )}
        >
          {/* Shoulder Ball & Layered Pauldron */}
          <mesh material={materials.carbonFiber} castShadow>
            <sphereGeometry args={[0.125, 20, 20]} />
          </mesh>
          <mesh
            position={[-0.07, 0.06, 0]}
            rotation={[0, 0, 0.35]}
            geometry={geometries.pauldronPlate}
            material={materials.electricBlueTrim}
            castShadow
          />
          {/* Bicep Core + Chrome Hydraulic Piston */}
          <mesh position={[-0.04, -0.24, 0]} material={materials.titaniumLight} castShadow>
            <cylinderGeometry args={[0.088, 0.076, 0.38, 18]} />
          </mesh>
          <mesh position={[-0.11, -0.24, -0.02]} material={materials.chromePiston}>
            <cylinderGeometry args={[0.018, 0.022, 0.34, 10]} />
          </mesh>

          {/* Elbow & Forearm Group */}
          <group ref={leftForearmRef} position={[-0.04, -0.47, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.carbonFiber} castShadow>
              <cylinderGeometry args={[0.078, 0.078, 0.13, 18]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.kaptonGold}>
              <cylinderGeometry args={[0.082, 0.082, 0.04, 18]} />
            </mesh>
            <mesh
              position={[0, -0.22, 0.02]}
              geometry={geometries.forearmGauntlet}
              material={materials.titaniumDark}
              castShadow
            />
            <mesh position={[-0.08, -0.2, 0.03]} material={materials.cyanGlow}>
              <boxGeometry args={[0.012, 0.16, 0.03]} />
            </mesh>
            {/* Wrist & Articulated Hand */}
            <group position={[0, -0.44, 0.03]}>
              <mesh material={materials.chromePiston}>
                <cylinderGeometry args={[0.045, 0.045, 0.05, 14]} />
              </mesh>
              <mesh position={[0, -0.065, 0]} material={materials.titaniumLight} castShadow>
                <boxGeometry args={[0.11, 0.11, 0.07]} />
              </mesh>
              {/* Thumb + 4 Fingers */}
              <mesh position={[0.065, -0.08, 0.03]} rotation={[0, 0, -0.5]} material={materials.carbonFiber}>
                <boxGeometry args={[0.024, 0.075, 0.026]} />
              </mesh>
              {[-0.038, -0.013, 0.013, 0.038].map((fx, fi) => (
                <mesh
                  key={fi}
                  position={[fx, -0.145, 0.015]}
                  rotation={[0.25, 0, 0]}
                  material={materials.carbonFiber}
                >
                  <boxGeometry args={[0.02, 0.085, 0.024]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>

        {/* Right Articulated Arm */}
        <group
          ref={rightArmRef}
          position={[0.54, 1.94, 0]}
          onClick={selectPart(
            'Quasi-Direct Drive Manipulator Arm — Optical Tactile Fingertips & Carbon Structural Strut',
          )}
        >
          <mesh material={materials.carbonFiber} castShadow>
            <sphereGeometry args={[0.125, 20, 20]} />
          </mesh>
          <mesh
            position={[0.07, 0.06, 0]}
            rotation={[0, 0, -0.35]}
            geometry={geometries.pauldronPlate}
            material={materials.electricBlueTrim}
            castShadow
          />
          <mesh position={[0.04, -0.24, 0]} material={materials.titaniumLight} castShadow>
            <cylinderGeometry args={[0.088, 0.076, 0.38, 18]} />
          </mesh>
          <mesh position={[0.11, -0.24, -0.02]} material={materials.chromePiston}>
            <cylinderGeometry args={[0.018, 0.022, 0.34, 10]} />
          </mesh>

          <group ref={rightForearmRef} position={[0.04, -0.47, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.carbonFiber} castShadow>
              <cylinderGeometry args={[0.078, 0.078, 0.13, 18]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.kaptonGold}>
              <cylinderGeometry args={[0.082, 0.082, 0.04, 18]} />
            </mesh>
            <mesh
              position={[0, -0.22, 0.02]}
              geometry={geometries.forearmGauntlet}
              material={materials.titaniumDark}
              castShadow
            />
            <mesh position={[0.08, -0.2, 0.03]} material={materials.cyanGlow}>
              <boxGeometry args={[0.012, 0.16, 0.03]} />
            </mesh>
            <group position={[0, -0.44, 0.03]}>
              <mesh material={materials.chromePiston}>
                <cylinderGeometry args={[0.045, 0.045, 0.05, 14]} />
              </mesh>
              <mesh position={[0, -0.065, 0]} material={materials.titaniumLight} castShadow>
                <boxGeometry args={[0.11, 0.11, 0.07]} />
              </mesh>
              <mesh position={[-0.065, -0.08, 0.03]} rotation={[0, 0, 0.5]} material={materials.carbonFiber}>
                <boxGeometry args={[0.024, 0.075, 0.026]} />
              </mesh>
              {[-0.038, -0.013, 0.013, 0.038].map((fx, fi) => (
                <mesh
                  key={fi}
                  position={[fx, -0.145, 0.015]}
                  rotation={[0.25, 0, 0]}
                  material={materials.carbonFiber}
                >
                  <boxGeometry args={[0.02, 0.085, 0.024]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>

      {/* Left Articulated Leg + Knee Hydraulic + Grounded Boot */}
      <group
        ref={leftLegRef}
        position={[-0.2, 1.05, 0]}
        onClick={selectPart(
          'Bipedal Shock-Absorbing Leg — Dual Chrome Calf Dampers & Articulated Titanium Boot',
        )}
      >
        <mesh material={materials.carbonFiber} castShadow>
          <sphereGeometry args={[0.11, 18, 18]} />
        </mesh>
        <mesh
          position={[0, -0.25, 0]}
          geometry={geometries.thighArmor}
          material={materials.titaniumLight}
          castShadow
        />
        <mesh position={[-0.09, -0.25, 0]} material={materials.chromePiston}>
          <cylinderGeometry args={[0.018, 0.022, 0.36, 10]} />
        </mesh>

        {/* Knee & Shin */}
        <group ref={leftShinRef} position={[0, -0.5, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.electricBlueTrim} castShadow>
            <cylinderGeometry args={[0.088, 0.088, 0.15, 18]} />
          </mesh>
          <mesh position={[0, 0.02, 0.1]} material={materials.titaniumDark}>
            <boxGeometry args={[0.13, 0.12, 0.06]} />
          </mesh>
          <mesh
            position={[0, -0.25, 0]}
            geometry={geometries.shinArmor}
            material={materials.titaniumDark}
            castShadow
          />
          <mesh position={[0, -0.24, -0.12]} material={materials.chromePiston}>
            <cylinderGeometry args={[0.02, 0.024, 0.36, 12]} />
          </mesh>
          {/* Multi-Segment Grounded Foot */}
          <group position={[0, -0.49, 0]}>
            <mesh material={materials.kaptonGold}>
              <sphereGeometry args={[0.065, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.02, 0.02]} material={materials.titaniumLight} castShadow>
              <boxGeometry args={[0.18, 0.09, 0.24]} />
            </mesh>
            <mesh position={[0, -0.03, 0.16]} material={materials.carbonFiber} castShadow>
              <boxGeometry args={[0.16, 0.07, 0.12]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Right Articulated Leg */}
      <group
        ref={rightLegRef}
        position={[0.2, 1.05, 0]}
        onClick={selectPart(
          'Bipedal Shock-Absorbing Leg — Dual Chrome Calf Dampers & Articulated Titanium Boot',
        )}
      >
        <mesh material={materials.carbonFiber} castShadow>
          <sphereGeometry args={[0.11, 18, 18]} />
        </mesh>
        <mesh
          position={[0, -0.25, 0]}
          geometry={geometries.thighArmor}
          material={materials.titaniumLight}
          castShadow
        />
        <mesh position={[0.09, -0.25, 0]} material={materials.chromePiston}>
          <cylinderGeometry args={[0.018, 0.022, 0.36, 10]} />
        </mesh>

        <group ref={rightShinRef} position={[0, -0.5, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.electricBlueTrim} castShadow>
            <cylinderGeometry args={[0.088, 0.088, 0.15, 18]} />
          </mesh>
          <mesh position={[0, 0.02, 0.1]} material={materials.titaniumDark}>
            <boxGeometry args={[0.13, 0.12, 0.06]} />
          </mesh>
          <mesh
            position={[0, -0.25, 0]}
            geometry={geometries.shinArmor}
            material={materials.titaniumDark}
            castShadow
          />
          <mesh position={[0, -0.24, -0.12]} material={materials.chromePiston}>
            <cylinderGeometry args={[0.02, 0.024, 0.36, 12]} />
          </mesh>
          <group position={[0, -0.49, 0]}>
            <mesh material={materials.kaptonGold}>
              <sphereGeometry args={[0.065, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.02, 0.02]} material={materials.titaniumLight} castShadow>
              <boxGeometry args={[0.18, 0.09, 0.24]} />
            </mesh>
            <mesh position={[0, -0.03, 0.16]} material={materials.carbonFiber} castShadow>
              <boxGeometry args={[0.16, 0.07, 0.12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
