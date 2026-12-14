import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  Flame,
  Info,
  Move,
  Orbit,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  RotateCw,
  Zap,
} from 'lucide-react';
import { RobotModel } from './RobotModel';
import { SpacecraftModel } from './SpacecraftModel';
import {
  EarthBackdrop,
  QuantumCoreModel,
  SpaceDebrisField,
  SpaceStationModel,
} from './SpaceStationScene';
import {
  CinematicPostProcessing,
  StudioEnvironment,
} from './StudioEnvironment';
import { detectWebGLCapabilities } from './webglSupport';
import { ErrorBoundary } from '../ErrorBoundary';

export type ExplorerObjectId = 'robot' | 'spacecraft' | 'station' | 'core';
type AnglePreset = 'front' | 'top' | 'side' | 'closeup' | 'earthOrbit';

interface ObjectMetadata {
  id: ExplorerObjectId;
  name: string;
  code: string;
  summary: string;
  specs: string[];
}

const OBJECT_CATALOG: Record<ExplorerObjectId, ObjectMetadata> = {
  robot: {
    id: 'robot',
    name: 'RX-09 Humanoid AI Robot',
    code: 'UNIT // RX-09',
    summary:
      'Bipedal autonomous laboratory collaborator with 48 degrees of freedom, optical-tactile fingertips, and mouse-tracking stereo vision.',
    specs: ['Chassis: Titanium-Carbon Alloy', 'Actuators: 1 kHz Quasi-Direct Drive', 'Core: 2.4 kW Solid-State'],
  },
  spacecraft: {
    id: 'spacecraft',
    name: 'Valkyrie VII Orbital Interceptor',
    code: 'CRAFT // VK-07',
    summary:
      'Single-stage-to-orbit winged starship combining twin methalox booster nacelles with coherent plasma vectoring.',
    specs: ['Propulsion: Twin Methalox + Ion', 'Airframe: Carbon-Titanium Delta', 'Specific Impulse: 382 sec'],
  },
  station: {
    id: 'station',
    name: 'REXTECH Orbital Station Alpha',
    code: 'HABITAT // STA-01',
    summary:
      'Modular zero-gravity research station featuring a rotating centrifuge ring, tracking photovoltaic arrays, and deep-space relay dish.',
    specs: ['Orbit: 420 km LEO', 'Power: Dual-Axis Solar Wings', 'Crew Capacity: 24 Researchers'],
  },
  core: {
    id: 'core',
    name: 'Quantum Photonic Compute Core',
    code: 'CORE // QP-04',
    summary:
      'Multi-axis magnetic containment gimbal housing an optical Mach-Zehnder photonic inference matrix.',
    specs: ['Throughput: 1.6 TB/s Optical', 'Latency: 0.4 ns Switch', 'Thermal Draw: -65% vs Copper'],
  },
};

const ANGLE_PRESETS: Record<AnglePreset, [number, number, number]> = {
  front: [0, 1.8, 6.2],
  top: [0, 6.8, 0.8],
  side: [6.2, 1.8, 0],
  closeup: [1.6, 1.7, 3.1],
  earthOrbit: [-2.0, 3.2, -5.5],
};

const ANGLE_TARGETS: Record<AnglePreset, [number, number, number]> = {
  front: [0, 1.0, 0],
  top: [0, 1.0, 0],
  side: [0, 1.0, 0],
  closeup: [0, 1.0, 0],
  earthOrbit: [-14, -4, -28],
};

function ExplorerCameraRig({
  angle,
  controlsRef,
}: {
  angle: AnglePreset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const active = useRef(false);
  const lastAngle = useRef<AnglePreset>(angle);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const targetOrigin = useMemo(() => new THREE.Vector3(0, 1.0, 0), []);

  if (lastAngle.current !== angle) {
    lastAngle.current = angle;
    active.current = true;
  }

  useFrame((_, delta) => {
    const ctrl = controlsRef.current as unknown as {
      __rexHooked?: boolean;
      addEventListener?: (evt: string, fn: () => void) => void;
    } | null;

    if (ctrl && !ctrl.__rexHooked && ctrl.addEventListener) {
      ctrl.__rexHooked = true;
      ctrl.addEventListener('start', () => {
        active.current = false;
      });
    }

    if (!active.current) return;
    goal.set(...ANGLE_PRESETS[angle]);
    targetOrigin.set(...ANGLE_TARGETS[angle]);
    const alpha = 1 - Math.exp(-5 * Math.min(delta, 0.05));
    camera.position.lerp(goal, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetOrigin, alpha);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(goal) < 0.05) {
      active.current = false;
    }
  });

  return null;
}

export function UniverseExplorerCanvas() {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const isTouchMobile = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768),
    [],
  );
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const draggableGroupRef = useRef<THREE.Group>(null);

  const [selectedId, setSelectedId] = useState<ExplorerObjectId>('robot');
  const [anglePreset, setAnglePreset] = useState<AnglePreset>('front');
  const [isPaused, setIsPaused] = useState(false);
  const [dragMode, setDragMode] = useState(false);
  const [showInfo, setShowInfo] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  // Interactive model states
  const [robotActive, setRobotActive] = useState(true);
  const [isRotating, setIsRotating] = useState(true);
  const [engineOn, setEngineOn] = useState(true);
  const [launchCount, setLaunchCount] = useState(0);
  const [earthOrbitCount, setEarthOrbitCount] = useState(0);
  const [isEarthOrbiting, setIsEarthOrbiting] = useState(false);
  const [earthDestroyCount, setEarthDestroyCount] = useState(0);
  const [earthDestroyed, setEarthDestroyed] = useState(false);
  const [orbitStatus, setOrbitStatus] = useState<string>('');
  const [resetCount, setResetCount] = useState(0);

  const meta = OBJECT_CATALOG[selectedId];

  const handleReset = () => {
    setAnglePreset('front');
    setIsEarthOrbiting(false);
    setEarthDestroyed(false);
    setOrbitStatus('');
    setResetCount((c) => c + 1);
    if (draggableGroupRef.current) {
      draggableGroupRef.current.position.set(0, 0, 0);
    }
  };

  if (!caps.supported) {
    return (
      <div className="w-full h-[460px] sm:h-[540px] rounded-sm border border-outline-variant bg-surface-container flex flex-col items-center justify-center p-6 sm:p-8 text-center">
        <Cpu className="w-12 h-12 text-primary mb-4" />
        <h3 className="font-headline text-headline-md text-on-surface uppercase mb-2">
          WebGL Unavailable
        </h3>
        <p className="font-body text-body-sm text-on-surface-variant max-w-md">
          Your device disabled WebGL acceleration. Enable hardware acceleration to inspect the
          interactive 3D models.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-md md:gap-gutter-lg">
      {/* Object Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pb-1 sm:pb-0">
          {(Object.keys(OBJECT_CATALOG) as ExplorerObjectId[]).map((id) => {
            const active = selectedId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedId(id);
                  setDragMode(false);
                  if (draggableGroupRef.current) {
                    draggableGroupRef.current.position.set(0, 0, 0);
                  }
                }}
                className={`px-3.5 py-2 min-h-[40px] shrink-0 rounded-sm border font-label text-label-sm sm:text-label-md uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary'
                }`}
              >
                {OBJECT_CATALOG[id].name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowInfo((s) => !s)}
          className={`self-start sm:self-auto shrink-0 inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-sm border font-label text-label-sm uppercase tracking-wider cursor-pointer ${
            showInfo
              ? 'bg-primary-container border-primary text-primary'
              : 'bg-surface-container border-outline-variant text-on-surface-variant'
          }`}
        >
          <Info className="w-4 h-4" />
          <span>Model Information</span>
        </button>
      </div>

      {/* Main 3D Viewport */}
      <div className="relative w-full h-[460px] sm:h-[560px] md:h-[660px] rounded-sm border border-outline-variant bg-surface overflow-hidden">
        <ErrorBoundary>
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-surface text-primary font-label text-label-md uppercase px-4 text-center">
                Loading 3D Explorer Module...
              </div>
            }
          >
            <Canvas
              shadows={!caps.isSoftwareGl && !isTouchMobile}
              dpr={caps.isSoftwareGl ? 1 : isTouchMobile ? [1, 1.5] : [1, 2]}
              camera={{ position: [0, 1.8, 6.2], fov: isTouchMobile ? 52 : 45, near: 0.1, far: 160 }}
              gl={{ antialias: !caps.isSoftwareGl, powerPreference: 'high-performance' }}
            >
              <StudioEnvironment isSoftwareGl={caps.isSoftwareGl} />
              <Stars
                radius={65}
                depth={35}
                count={isTouchMobile ? 900 : 1800}
                factor={3.4}
                saturation={0.35}
                fade
              />
              <EarthBackdrop
                position={[-14, -4, -28]}
                radius={8}
                isPaused={isPaused}
                showOrbitRing={isEarthOrbiting}
                destroySequence={earthDestroyCount}
                resetTrigger={resetCount}
                onEarthDestroyed={() => {
                  setEarthDestroyed(true);
                  setOrbitStatus('Earth Shattered · Asteroid Field');
                }}
              />
              <SpaceDebrisField count={56} isPaused={isPaused} />

              <group ref={draggableGroupRef}>
                {selectedId === 'robot' && (
                  <RobotModel
                    position={[0, 0, 0]}
                    scale={1.08}
                    isActive={robotActive}
                    isRotating={isRotating}
                    isPaused={isPaused}
                  />
                )}
                {selectedId === 'spacecraft' && (
                  <SpacecraftModel
                    position={[0, 1.1, 0]}
                    scale={1.18}
                    engineOn={engineOn}
                    isRotating={isRotating}
                    launchSequence={launchCount}
                    earthOrbitSequence={earthOrbitCount}
                    earthWorldCenter={[-14, -4, -28]}
                    earthOrbitRadius={10.4}
                    resetTrigger={resetCount}
                    isPaused={isPaused}
                    onOrbitProgress={(round, total) =>
                      setOrbitStatus(`Earth Orbit: Round ${round} / ${total}`)
                    }
                    onOrbitComplete={() => {
                      setIsEarthOrbiting(false);
                      setOrbitStatus('');
                      setAnglePreset('front');
                    }}
                  />
                )}
                {selectedId === 'station' && (
                  <SpaceStationModel
                    position={[0, 1.1, 0]}
                    scale={1.05}
                    isPaused={isPaused}
                    isRotating={isRotating}
                  />
                )}
                {selectedId === 'core' && (
                  <group position={[0, 1.25, 0]}>
                    <QuantumCoreModel isPaused={isPaused} isRotating={isRotating} />
                  </group>
                )}
              </group>

              {dragMode && draggableGroupRef.current && (
                <TransformControls
                  object={draggableGroupRef.current}
                  mode="translate"
                  onMouseDown={() => {
                    if (controlsRef.current) controlsRef.current.enabled = false;
                  }}
                  onMouseUp={() => {
                    if (controlsRef.current) controlsRef.current.enabled = true;
                  }}
                />
              )}

              <OrbitControls
                ref={controlsRef}
                makeDefault
                enableDamping={!caps.isSoftwareGl}
                dampingFactor={0.05}
                minDistance={2.2}
                maxDistance={38}
                target={[0, 1.0, 0]}
                touches={{
                  ONE: THREE.TOUCH.ROTATE,
                  TWO: THREE.TOUCH.DOLLY_PAN,
                }}
              />
              <ExplorerCameraRig angle={anglePreset} controlsRef={controlsRef} />
              <CinematicPostProcessing isSoftwareGl={caps.isSoftwareGl} />
            </Canvas>
          </Suspense>
        </ErrorBoundary>

        {/* Top-Left Spec Overlay */}
        {showInfo && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:top-4 sm:left-4 max-w-sm bg-[#0B1425]/92 border border-outline rounded-sm p-3 sm:p-4 z-10">
            <span className="font-label text-label-sm text-primary uppercase block mb-1">
              {orbitStatus || meta.code}
            </span>
            <h3 className="font-headline text-body-lg sm:text-title-lg text-on-surface mb-1">{meta.name}</h3>
            <p className="font-body text-body-sm text-on-surface-variant mb-2.5 line-clamp-3 sm:line-clamp-none">
              {meta.summary}
            </p>
            <ul className="flex flex-col gap-1 border-t border-outline-variant pt-2">
              {meta.specs.map((spec) => (
                <li
                  key={spec}
                  className="font-label text-[11px] sm:text-label-sm text-on-surface-variant tabular-nums"
                >
                  • {spec}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Collapsible Bottom Explorer Dock */}
        <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 w-[min(900px,96%)] z-10 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setControlsCollapsed((prev) => !prev)}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-sm bg-[#0B1425]/95 border border-outline-variant text-on-surface-variant hover:text-primary font-label text-label-sm uppercase tracking-wider cursor-pointer"
          >
            {controlsCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Explorer Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!controlsCollapsed && (
            <div className="w-full bg-[#0B1425]/92 border border-outline rounded-sm p-2 sm:p-2.5 flex flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap items-center justify-start md:justify-center gap-2">
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className={`shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                  !isPaused
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline-variant text-on-surface'
                }`}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Play Animation' : 'Pause Animation'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsRotating((r) => !r)}
                className={`shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                  isRotating
                    ? 'bg-electric text-white border-electric'
                    : 'bg-surface border-outline-variant text-on-surface'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Auto Rotate</span>
              </button>

              <button
                type="button"
                onClick={() => setDragMode((d) => !d)}
                className={`shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                  dragMode
                    ? 'bg-primary-container text-primary border-primary'
                    : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>{dragMode ? 'Drag Active' : 'Drag Object'}</span>
              </button>

              {selectedId === 'robot' && (
                <button
                  type="button"
                  onClick={() => setRobotActive((a) => !a)}
                  className="shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border bg-surface border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase cursor-pointer"
                >
                  <span>{robotActive ? 'Stop Walk' : 'Walk Cycle'}</span>
                </button>
              )}

              {selectedId === 'spacecraft' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEarthOrbiting(false);
                      setOrbitStatus('');
                      setLaunchCount((c) => c + 1);
                    }}
                    className="shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border bg-secondary text-on-secondary border-secondary font-label text-label-sm uppercase cursor-pointer"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>Launch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEngineOn(true);
                      setIsRotating(false);
                      setIsEarthOrbiting(true);
                      setOrbitStatus('Earth Orbit: Round 1 / 10');
                      setAnglePreset('earthOrbit');
                      setEarthOrbitCount((c) => c + 1);
                    }}
                    className={`shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                      isEarthOrbiting
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-primary-container text-primary border-primary/60'
                    }`}
                  >
                    <Orbit className="w-3.5 h-3.5" />
                    <span>Orbit Earth 10x</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEngineOn((e) => !e)}
                    className="shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border bg-surface border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Engine {engineOn ? 'ON' : 'OFF'}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  if (earthDestroyed) {
                    setEarthDestroyed(false);
                    setOrbitStatus('');
                    setResetCount((c) => c + 1);
                    setAnglePreset('front');
                  } else {
                    setOrbitStatus('Superlaser Strike · Destroying Earth');
                    setAnglePreset('earthOrbit');
                    setEarthDestroyCount((c) => c + 1);
                  }
                }}
                className={`shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                  earthDestroyed
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-error/15 text-error border-error/60 hover:bg-error hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{earthDestroyed ? 'Restore Earth' : 'Destroy Earth'}</span>
              </button>

              <span className="hidden md:inline-block h-5 w-px bg-outline-variant mx-1" />

              {(['front', 'top', 'side', 'closeup'] as AnglePreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAnglePreset(preset)}
                  className={`shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                    anglePreset === preset
                      ? 'bg-primary-container border-primary text-primary'
                      : 'bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>{preset}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={handleReset}
                className="shrink-0 whitespace-nowrap min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-sm uppercase cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
