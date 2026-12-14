import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createEarthCanvasTexture } from './webglSupport';

interface SpaceStationProps {
  position?: [number, number, number];
  scale?: number;
  isPaused?: boolean;
  isRotating?: boolean;
  onSelectPart?: (info: string) => void;
}

export function SpaceStationModel({
  position = [0, 0, 0],
  scale = 1,
  isPaused = false,
  isRotating = true,
  onSelectPart,
}: SpaceStationProps) {
  const rootRef = useRef<THREE.Group>(null);
  const centrifugeRef = useRef<THREE.Group>(null);
  const solarWingLeftRef = useRef<THREE.Group>(null);
  const solarWingRightRef = useRef<THREE.Group>(null);
  const radarDishRef = useRef<THREE.Group>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const materials = useMemo(() => {
    return {
      hullWhite: new THREE.MeshStandardMaterial({
        color: '#DCE6F5',
        metalness: 0.72,
        roughness: 0.28,
      }),
      trussDark: new THREE.MeshStandardMaterial({
        color: '#131F38',
        metalness: 0.85,
        roughness: 0.35,
      }),
      solarCell: new THREE.MeshPhysicalMaterial({
        color: '#0A2558',
        metalness: 0.9,
        roughness: 0.14,
        clearcoat: 0.9,
      }),
      cyanBeacon: new THREE.MeshStandardMaterial({
        color: '#00E5FF',
        emissive: '#00E5FF',
        emissiveIntensity: 2.2,
      }),
      orangeBeacon: new THREE.MeshStandardMaterial({
        color: '#FF6B35',
        emissive: '#FF6B35',
        emissiveIntensity: 2.0,
      }),
    };
  }, []);

  useFrame((state, delta) => {
    if (isPaused) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (rootRef.current && isRotating) {
      rootRef.current.rotation.y += dt * 0.14;
    }
    if (centrifugeRef.current) {
      centrifugeRef.current.rotation.z += dt * 0.48;
    }
    if (solarWingLeftRef.current && solarWingRightRef.current) {
      const tilt = Math.sin(t * 0.5) * 0.35;
      solarWingLeftRef.current.rotation.x = tilt;
      solarWingRightRef.current.rotation.x = -tilt;
    }
    if (radarDishRef.current) {
      radarDishRef.current.rotation.y += dt * 1.4;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.emissiveIntensity = 1.4 + Math.sin(t * 4) * 1.2;
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelectPart?.(
          'REX-Station Alpha — Rotating Centrifuge Habitat, Dual Solar Arrays & Orbital Relay',
        );
      }}
    >
      {/* Central Pressurized Spine */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={materials.hullWhite} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 4.6, 20]} />
      </mesh>

      {/* Command Dock Modules */}
      <mesh position={[0, 0.42, 0]} material={materials.trussDark} castShadow>
        <cylinderGeometry args={[0.35, 0.42, 0.9, 16]} />
      </mesh>
      <mesh position={[0, -0.42, 0]} material={materials.trussDark} castShadow>
        <cylinderGeometry args={[0.38, 0.32, 0.75, 16]} />
      </mesh>

      {/* Rotating Centrifuge Ring + Spokes */}
      <group ref={centrifugeRef}>
        <mesh material={materials.hullWhite} castShadow>
          <torusGeometry args={[1.55, 0.16, 16, 48]} />
        </mesh>
        <mesh material={materials.cyanBeacon}>
          <torusGeometry args={[1.55, 0.03, 8, 48]} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle) => (
          <mesh
            key={angle}
            rotation={[0, 0, angle]}
            material={materials.trussDark}
          >
            <cylinderGeometry args={[0.045, 0.045, 3.05, 10]} />
          </mesh>
        ))}
      </group>

      {/* Moving Solar Array Wings (Left & Right) */}
      <group ref={solarWingLeftRef} position={[-1.95, 0, 0]}>
        <mesh position={[0, 0, 1.35]} material={materials.solarCell} castShadow>
          <boxGeometry args={[0.9, 0.03, 2.3]} />
        </mesh>
        <mesh position={[0, 0, -1.35]} material={materials.solarCell} castShadow>
          <boxGeometry args={[0.9, 0.03, 2.3]} />
        </mesh>
        <mesh material={materials.trussDark}>
          <cylinderGeometry args={[0.04, 0.04, 5.1, 8]} />
        </mesh>
      </group>

      <group ref={solarWingRightRef} position={[1.95, 0, 0]}>
        <mesh position={[0, 0, 1.35]} material={materials.solarCell} castShadow>
          <boxGeometry args={[0.9, 0.03, 2.3]} />
        </mesh>
        <mesh position={[0, 0, -1.35]} material={materials.solarCell} castShadow>
          <boxGeometry args={[0.9, 0.03, 2.3]} />
        </mesh>
        <mesh material={materials.trussDark}>
          <cylinderGeometry args={[0.04, 0.04, 5.1, 8]} />
        </mesh>
      </group>

      {/* Communications Radar Dish */}
      <group ref={radarDishRef} position={[0, 1.05, 0]}>
        <mesh position={[0, 0.12, 0]} material={materials.hullWhite}>
          <coneGeometry args={[0.38, 0.25, 20, 1, true]} />
        </mesh>
        <mesh position={[0, 0.24, 0]} material={materials.cyanBeacon}>
          <sphereGeometry args={[0.055, 12, 12]} />
        </mesh>
      </group>

      {/* Animated Navigation Strobe Lights */}
      <mesh position={[-2.35, 0.18, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial
          ref={beaconMatRef}
          color="#00E5FF"
          emissive="#00E5FF"
          emissiveIntensity={2.0}
        />
      </mesh>
      <mesh position={[2.35, 0.18, 0]} material={materials.orangeBeacon}>
        <sphereGeometry args={[0.07, 12, 12]} />
      </mesh>
    </group>
  );
}

const CHUNK_COUNT = 56;
const _chunkDummy = new THREE.Object3D();
const _chunkColor = new THREE.Color();

export function EarthBackdrop({
  position = [-9, -3.5, -18],
  radius = 6.2,
  isPaused = false,
  showOrbitRing = false,
  destroySequence = 0,
  resetTrigger = 0,
  onEarthDestroyed,
}: {
  position?: [number, number, number];
  radius?: number;
  isPaused?: boolean;
  showOrbitRing?: boolean;
  destroySequence?: number;
  resetTrigger?: number;
  onEarthDestroyed?: () => void;
}) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  const earthMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const atmoRef = useRef<THREE.Mesh>(null);
  const laserRef = useRef<THREE.Mesh>(null);
  const coreFlashRef = useRef<THREE.Mesh>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const shockwaveMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const blastLightRef = useRef<THREE.PointLight>(null);
  const chunksRef = useRef<THREE.InstancedMesh>(null);

  const destroyPhaseRef = useRef<number>(-1); // -1 = intact
  const completionReportedRef = useRef<boolean>(false);
  const onDestroyedRef = useRef(onEarthDestroyed);
  onDestroyedRef.current = onEarthDestroyed;

  const chunkSeeds = useMemo(() => {
    return Array.from({ length: CHUNK_COUNT }, (_, i) => {
      // Fibonacci sphere distribution for uniform planetary shatter
      const y = 1 - (i / (CHUNK_COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = i * 2.39996323;
      const dirX = Math.cos(phi) * r;
      const dirZ = Math.sin(phi) * r;
      const speed = 3.2 + (i % 7) * 0.85;
      const chunkScale = radius * (0.08 + (i % 5) * 0.032);
      const isCoreFragment = i % 3 === 0;
      return {
        dirX,
        dirY: y,
        dirZ,
        speed,
        chunkScale,
        spinX: ((i % 5) - 2) * 1.4,
        spinY: ((i % 7) - 3) * 1.2,
        isCoreFragment,
      };
    });
  }, [radius]);

  const earthTexture = useMemo(() => {
    const canvas = createEarthCanvasTexture();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      earthTexture.dispose();
    };
  }, [earthTexture]);

  useEffect(() => {
    if (destroySequence > 0) {
      destroyPhaseRef.current = 0;
      completionReportedRef.current = false;
    }
  }, [destroySequence]);

  useEffect(() => {
    if (resetTrigger > 0) {
      destroyPhaseRef.current = -1;
      completionReportedRef.current = false;
      if (earthGroupRef.current) {
        earthGroupRef.current.visible = true;
        earthGroupRef.current.position.set(0, 0, 0);
        earthGroupRef.current.scale.setScalar(1);
      }
      if (earthMatRef.current) {
        earthMatRef.current.emissive.set('#000000');
        earthMatRef.current.emissiveIntensity = 0;
      }
      if (laserRef.current) laserRef.current.visible = false;
      if (coreFlashRef.current) coreFlashRef.current.visible = false;
      if (shockwaveRef.current) shockwaveRef.current.visible = false;
      if (chunksRef.current) chunksRef.current.visible = false;
      if (blastLightRef.current) blastLightRef.current.intensity = 0;
    }
  }, [resetTrigger]);

  useFrame((state, delta) => {
    if (isPaused) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (earthRef.current && destroyPhaseRef.current < 1.05) {
      earthRef.current.rotation.y += dt * 0.04;
    }

    const dp = destroyPhaseRef.current;
    if (dp < 0) return;

    destroyPhaseRef.current += dt;
    const elapsed = destroyPhaseRef.current;

    if (elapsed < 1.05) {
      // Stage 0: Orbital Superlaser strike & core magma superheating
      const charge = elapsed / 1.05;
      if (earthGroupRef.current) {
        earthGroupRef.current.visible = true;
        const shake = charge * 0.22;
        earthGroupRef.current.position.set(
          Math.sin(t * 70) * shake,
          Math.cos(t * 63) * shake,
          Math.sin(t * 51) * shake * 0.5,
        );
      }
      if (earthMatRef.current) {
        earthMatRef.current.emissive.set('#FF4500');
        earthMatRef.current.emissiveIntensity = charge * 2.8;
      }
      if (laserRef.current) {
        laserRef.current.visible = true;
        const pulse = 0.8 + Math.sin(t * 48) * 0.25;
        laserRef.current.scale.set(pulse, 1, pulse);
      }
      if (coreFlashRef.current) {
        coreFlashRef.current.visible = true;
        coreFlashRef.current.scale.setScalar(0.2 + charge * 0.55);
      }
      if (blastLightRef.current) {
        blastLightRef.current.intensity = charge * 35;
      }
      if (shockwaveRef.current) shockwaveRef.current.visible = false;
      if (chunksRef.current) chunksRef.current.visible = false;
    } else {
      // Stage 1+: Cataclysmic Planetary Shatter & Drifting Molten Debris
      const blastTime = elapsed - 1.05;
      if (earthGroupRef.current) {
        earthGroupRef.current.visible = false;
      }
      if (laserRef.current) {
        laserRef.current.visible = false;
      }

      if (!completionReportedRef.current && blastTime > 0.4) {
        completionReportedRef.current = true;
        onDestroyedRef.current?.();
      }

      // Expanding core flash fading over 1.8s
      if (coreFlashRef.current) {
        const flashVisible = blastTime < 1.8;
        coreFlashRef.current.visible = flashVisible;
        if (flashVisible) {
          const s = 1.0 + blastTime * 2.4;
          coreFlashRef.current.scale.setScalar(s);
          const mat = coreFlashRef.current.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0, 1 - blastTime / 1.8);
        }
      }

      // Expanding supersonic shockwave torus ring
      if (shockwaveRef.current && shockwaveMatRef.current) {
        const ringVisible = blastTime < 2.2;
        shockwaveRef.current.visible = ringVisible;
        if (ringVisible) {
          const ringScale = 0.6 + blastTime * 2.6;
          shockwaveRef.current.scale.setScalar(ringScale);
          shockwaveMatRef.current.opacity = Math.max(0, 0.9 - blastTime / 2.2);
        }
      }

      if (blastLightRef.current) {
        blastLightRef.current.intensity = Math.max(0, 65 * Math.exp(-blastTime * 1.8));
      }

      // Update 56 instanced planetary crust & magma chunks
      if (chunksRef.current) {
        chunksRef.current.visible = true;
        const coolFactor = Math.min(1, blastTime / 5.0);
        // Slow drag expansion so debris forms an orbital asteroid cloud
        const expansion = 1 - Math.exp(-blastTime * 0.9);
        for (let i = 0; i < CHUNK_COUNT; i++) {
          const c = chunkSeeds[i];
          const dist = radius * 0.72 + expansion * c.speed * 4.2;
          _chunkDummy.position.set(
            c.dirX * dist,
            c.dirY * dist,
            c.dirZ * dist,
          );
          _chunkDummy.rotation.set(
            blastTime * c.spinX + i,
            blastTime * c.spinY + i * 0.5,
            i * 0.7,
          );
          _chunkDummy.scale.set(
            c.chunkScale * 1.25,
            c.chunkScale * 0.75,
            c.chunkScale * 1.05,
          );
          _chunkDummy.updateMatrix();
          chunksRef.current.setMatrixAt(i, _chunkDummy.matrix);

          if (c.isCoreFragment) {
            _chunkColor
              .set('#FF6B35')
              .lerp(new THREE.Color('#47201A'), coolFactor * 0.7);
          } else {
            _chunkColor
              .set('#FF9A52')
              .lerp(new THREE.Color('#1B2F4D'), coolFactor * 0.9);
          }
          chunksRef.current.setColorAt(i, _chunkColor);
        }
        chunksRef.current.instanceMatrix.needsUpdate = true;
        if (chunksRef.current.instanceColor) {
          chunksRef.current.instanceColor.needsUpdate = true;
        }
      }
    }
  });

  return (
    <group position={position}>
      {/* Intact Earth + Atmosphere */}
      <group ref={earthGroupRef}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[radius, 48, 36]} />
          <meshStandardMaterial
            ref={earthMatRef}
            map={earthTexture}
            roughness={0.65}
            metalness={0.15}
          />
        </mesh>
        {/* Atmospheric Cyan Rim Glow */}
        <mesh ref={atmoRef} scale={1.045}>
          <sphereGeometry args={[radius, 40, 32]} />
          <meshBasicMaterial
            color="#00E5FF"
            transparent
            opacity={0.14}
            side={THREE.BackSide}
          />
        </mesh>
      </group>

      {/* Orbital Superlaser Strike Beam */}
      <mesh
        ref={laserRef}
        visible={false}
        position={[radius * 0.65, radius * 0.85, radius * 0.55]}
        rotation={[0.55, 0, -0.62]}
      >
        <cylinderGeometry args={[0.38, 0.65, radius * 4.2, 20]} />
        <meshBasicMaterial
          color="#FF6B35"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Incandescent Core Explosion Sphere */}
      <mesh ref={coreFlashRef} visible={false}>
        <sphereGeometry args={[radius * 0.95, 28, 24]} />
        <meshBasicMaterial
          color="#FFB36B"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Supersonic Planetary Shockwave Ring */}
      <mesh
        ref={shockwaveRef}
        visible={false}
        rotation={[Math.PI / 2 - 0.35, 0.2, 0]}
      >
        <torusGeometry args={[radius * 0.9, 0.24, 16, 72]} />
        <meshBasicMaterial
          ref={shockwaveMatRef}
          color="#00E5FF"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Dynamic Detonation Flash Light */}
      <pointLight
        ref={blastLightRef}
        position={[0, 0, 0]}
        color="#FF6B35"
        intensity={0}
        distance={60}
      />

      {/* Instanced Shattered Earth Crust & Magma Fragments */}
      <instancedMesh
        ref={chunksRef}
        visible={false}
        args={[undefined, undefined, CHUNK_COUNT]}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#FFFFFF"
          roughness={0.72}
          metalness={0.28}
        />
      </instancedMesh>

      {/* Active 10-Round Orbital Trajectory Ring */}
      {showOrbitRing && (
        <group rotation={[Math.PI / 2 - 0.27, 0, 0]}>
          <mesh>
            <torusGeometry args={[radius + 2.4, 0.045, 12, 96]} />
            <meshStandardMaterial
              color="#00E5FF"
              emissive="#00E5FF"
              emissiveIntensity={2.4}
              transparent
              opacity={0.78}
              toneMapped={false}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[radius + 2.4, 0.12, 8, 96]} />
            <meshBasicMaterial
              color="#276BFF"
              transparent
              opacity={0.22}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function SpaceDebrisField({
  count = 56,
  isPaused = false,
}: {
  count?: number;
  isPaused?: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const dist = 6.5 + (i % 7) * 1.45;
      return {
        x: Math.cos(angle) * dist + ((i % 3) - 1) * 1.2,
        y: ((i % 9) - 4) * 0.95,
        z: Math.sin(angle) * dist - 4,
        scale: 0.04 + (i % 5) * 0.025,
        speed: 0.12 + (i % 4) * 0.06,
      };
    });
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current || isPaused) return;
    const t = state.clock.getElapsedTime();
    particles.forEach((p, idx) => {
      dummy.position.set(
        p.x + Math.sin(t * p.speed + idx) * 0.35,
        p.y + Math.cos(t * p.speed + idx) * 0.25,
        p.z,
      );
      dummy.rotation.set(t * p.speed, t * p.speed * 0.7, idx);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#8DA2C4" metalness={0.8} roughness={0.32} />
    </instancedMesh>
  );
}

export function QuantumCoreModel({
  isPaused = false,
  isRotating = true,
  onSelectPart,
}: {
  isPaused?: boolean;
  isRotating?: boolean;
  onSelectPart?: (info: string) => void;
}) {
  const outerRef = useRef<THREE.Mesh>(null);
  const middleRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (isPaused) return;
    const dt = Math.min(delta, 0.05);
    const speed = isRotating ? 1 : 0.25;
    if (outerRef.current) {
      outerRef.current.rotation.x += dt * 0.6 * speed;
      outerRef.current.rotation.y += dt * 0.9 * speed;
    }
    if (middleRef.current) {
      middleRef.current.rotation.y -= dt * 1.1 * speed;
      middleRef.current.rotation.z += dt * 0.7 * speed;
    }
    if (innerRef.current) {
      const pulse = 1 + Math.sin(state.clock.getElapsedTime() * 3.5) * 0.06;
      innerRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelectPart?.(
          'Q-Photonics Core Mk.IV — Magnetic Containment Gimbal & Coherent Laser Node',
        );
      }}
    >
      <mesh ref={outerRef}>
        <torusGeometry args={[1.45, 0.06, 16, 48]} />
        <meshStandardMaterial color="#276BFF" metalness={0.9} roughness={0.18} />
      </mesh>
      <mesh ref={middleRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.05, 0.055, 16, 48]} />
        <meshStandardMaterial color="#D8E3F2" metalness={0.92} roughness={0.15} />
      </mesh>
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[0.56, 1]} />
        <meshStandardMaterial
          color="#00E5FF"
          emissive="#00E5FF"
          emissiveIntensity={2.0}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>
    </group>
  );
}
