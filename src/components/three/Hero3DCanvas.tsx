import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  Flame,
  Info,
  Orbit,
  Play,
  RotateCw,
  RotateCcw,
  Rocket,
  Square,
  Zap,
} from 'lucide-react';
import { RobotModel } from './RobotModel';
import { SpacecraftModel } from './SpacecraftModel';
import {
  EarthBackdrop,
  SpaceDebrisField,
  SpaceStationModel,
} from './SpaceStationScene';
import {
  CinematicPostProcessing,
  StudioEnvironment,
} from './StudioEnvironment';
import { getProceduralPBRMaps } from './pbrMaterials';
import { detectWebGLCapabilities } from './webglSupport';
import { ErrorBoundary } from '../ErrorBoundary';

type CameraPreset = 'overview' | 'robot' | 'spacecraft' | 'orbital' | 'earthOrbit';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  overview: { pos: [0, 2.3, 8.2], target: [0, 1.1, 0], label: 'Overview' },
  robot: { pos: [-2.1, 1.85, 4.4], target: [-2.1, 1.3, 0], label: 'Robot Focus' },
  spacecraft: { pos: [2.4, 2.1, 4.8], target: [2.1, 1.2, 0], label: 'Spacecraft Focus' },
  orbital: { pos: [0, 5.2, 9.8], target: [0, 0.9, -2], label: 'Orbital Angle' },
  earthOrbit: { pos: [-1.5, 4.2, -5.2], target: [-12, -2.5, -26], label: 'Earth Orbit' },
};

function CameraRig({
  preset,
  controlsRef,
}: {
  preset: CameraPreset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const prevPreset = useRef<CameraPreset>(preset);
  const goalPos = useMemo(() => new THREE.Vector3(), []);
  const goalTarget = useMemo(() => new THREE.Vector3(), []);

  if (prevPreset.current !== preset) {
    prevPreset.current = preset;
    isTransitioning.current = true;
  }

  useFrame((_, delta) => {
    const ctrl = controlsRef.current as unknown as {
      target: THREE.Vector3;
      update: () => void;
      __rexHooked?: boolean;
      addEventListener?: (evt: string, fn: () => void) => void;
    } | null;

    if (ctrl && !ctrl.__rexHooked && ctrl.addEventListener) {
      ctrl.__rexHooked = true;
      ctrl.addEventListener('start', () => {
        isTransitioning.current = false;
      });
    }

    if (!isTransitioning.current) return;
    const cfg = CAMERA_PRESETS[preset];
    goalPos.set(...cfg.pos);
    goalTarget.set(...cfg.target);

    const alpha = 1 - Math.exp(-4.5 * Math.min(delta, 0.05));
    camera.position.lerp(goalPos, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget, alpha);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(goalPos) < 0.04) {
      isTransitioning.current = false;
    }
  });

  return null;
}

export function Hero3DCanvas() {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const isTouchMobile = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768),
    [],
  );
  const deckMap = useMemo(() => getProceduralPBRMaps().deckMap, []);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  // Robot state
  const [robotActive, setRobotActive] = useState(false);
  const [robotRotating, setRobotRotating] = useState(false);
  const [showRobotInfo, setShowRobotInfo] = useState(false);

  // Spacecraft & Earth state
  const [engineOn, setEngineOn] = useState(true);
  const [shipRotating, setShipRotating] = useState(false);
  const [launchCount, setLaunchCount] = useState(0);
  const [earthOrbitCount, setEarthOrbitCount] = useState(0);
  const [isEarthOrbiting, setIsEarthOrbiting] = useState(false);
  const [earthDestroyCount, setEarthDestroyCount] = useState(0);
  const [earthDestroyed, setEarthDestroyed] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const [launchStatus, setLaunchStatus] = useState<string>('Orbital Standby');

  // Camera & HUD dock state
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [selectedTelemetry, setSelectedTelemetry] = useState<string | null>(null);

  const cycleCameraView = () => {
    const order: CameraPreset[] = ['overview', 'robot', 'spacecraft', 'orbital'];
    const idx = order.indexOf(cameraPreset);
    setCameraPreset(order[(idx + 1) % order.length]);
  };

  const handleLaunch = () => {
    setEngineOn(true);
    setIsEarthOrbiting(false);
    setLaunchStatus('Launch Sequence Active');
    setLaunchCount((c) => c + 1);
  };

  const handleEarthOrbit10x = () => {
    setEngineOn(true);
    setShipRotating(false);
    setIsEarthOrbiting(true);
    setLaunchStatus('Earth Orbit · Round 1 / 10');
    setCameraPreset('earthOrbit');
    setEarthOrbitCount((c) => c + 1);
  };

  const handleDestroyOrRestoreEarth = () => {
    if (earthDestroyed) {
      setEarthDestroyed(false);
      setLaunchStatus('Earth Restored · Orbital Standby');
      setResetCount((c) => c + 1);
      setCameraPreset('overview');
    } else {
      setLaunchStatus('Superlaser Strike · Destroying Earth');
      setCameraPreset('earthOrbit');
      setEarthDestroyCount((c) => c + 1);
    }
  };

  const handleReset = () => {
    setLaunchStatus('Orbital Standby');
    setIsEarthOrbiting(false);
    setEarthDestroyed(false);
    setShipRotating(false);
    setRobotRotating(false);
    setCameraPreset('overview');
    setResetCount((c) => c + 1);
  };

  if (!caps.supported) {
    return (
      <div className="relative w-full h-[460px] sm:h-[540px] md:h-[620px] rounded-sm border border-outline-variant bg-gradient-to-br from-surface-container via-surface to-primary-container/30 flex flex-col items-center justify-center p-6 sm:p-8 text-center">
        <Cpu className="w-12 h-12 text-primary mb-4" />
        <h3 className="font-headline text-headline-md text-on-surface uppercase mb-2">
          WebGL 3D Viewport Standby
        </h3>
        <p className="font-body text-body-sm text-on-surface-variant max-w-md">
          Hardware-accelerated WebGL is unavailable in this browser context. All articles,
          creator tools, and platform features remain fully available below.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] md:h-[640px] rounded-sm border border-outline-variant bg-surface overflow-hidden">
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-surface text-primary font-label text-label-md uppercase tracking-wider px-4 text-center">
              Initializing Orbital 3D Hangar...
            </div>
          }
        >
          <Canvas
            shadows={!caps.isSoftwareGl && !isTouchMobile}
            dpr={caps.isSoftwareGl ? 1 : isTouchMobile ? [1, 1.5] : [1, 2]}
            camera={{ position: [0, 2.3, 8.2], fov: isTouchMobile ? 52 : 46, near: 0.1, far: 140 }}
            gl={{ antialias: !caps.isSoftwareGl, powerPreference: 'high-performance' }}
          >
            <StudioEnvironment isSoftwareGl={caps.isSoftwareGl} />
            <Stars
              radius={55}
              depth={35}
              count={isTouchMobile ? 800 : 1400}
              factor={3.2}
              saturation={0.3}
              fade
            />

            <EarthBackdrop
              position={[-12, -2.5, -26]}
              radius={7}
              showOrbitRing={isEarthOrbiting}
              destroySequence={earthDestroyCount}
              resetTrigger={resetCount}
              onEarthDestroyed={() => {
                setEarthDestroyed(true);
                setLaunchStatus('Earth Shattered · Asteroid Field');
              }}
            />
            <SpaceStationModel position={[0, 3.8, -12]} scale={0.95} />
            <SpaceDebrisField count={42} />

            {/* Orbital Deck Floor Ring */}
            <mesh position={[0, -0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[7.8, 64]} />
              <meshPhysicalMaterial
                color="#0A1326"
                map={deckMap}
                metalness={0.78}
                roughness={0.34}
                clearcoat={0.35}
                clearcoatRoughness={0.28}
              />
            </mesh>
            <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[4.8, 4.86, 64]} />
              <meshStandardMaterial
                color="#276BFF"
                emissive="#276BFF"
                emissiveIntensity={1.6}
                toneMapped={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[6.95, 7.0, 64]} />
              <meshStandardMaterial
                color="#00E5FF"
                emissive="#00E5FF"
                emissiveIntensity={1.1}
                toneMapped={false}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Left Hero: Interactive Humanoid AI Robot */}
            <RobotModel
              position={[-2.15, 0, 0.25]}
              scale={0.92}
              isActive={robotActive}
              isRotating={robotRotating}
              onSelectPart={(info) => setSelectedTelemetry(info)}
            />

            {/* Right Hero: Interactive Orbital Spacecraft */}
            <SpacecraftModel
              position={[2.1, 1.35, 0.1]}
              scale={0.95}
              engineOn={engineOn}
              isRotating={shipRotating}
              launchSequence={launchCount}
              earthOrbitSequence={earthOrbitCount}
              earthWorldCenter={[-12, -2.5, -26]}
              earthOrbitRadius={9.4}
              resetTrigger={resetCount}
              onLaunchComplete={() => setLaunchStatus('Orbital Standby')}
              onOrbitProgress={(round, total) =>
                setLaunchStatus(`Earth Orbit · Round ${round} / ${total}`)
              }
              onOrbitComplete={() => {
                setIsEarthOrbiting(false);
                setLaunchStatus('10-Orbit Earth Mission Complete');
                setCameraPreset('overview');
              }}
              onSelectPart={(info) => setSelectedTelemetry(info)}
            />

            <OrbitControls
              ref={controlsRef}
              enableDamping={!caps.isSoftwareGl}
              dampingFactor={0.05}
              minDistance={3.2}
              maxDistance={36}
              maxPolarAngle={Math.PI / 2 + 0.15}
              touches={{
                ONE: THREE.TOUCH.ROTATE,
                TWO: THREE.TOUCH.DOLLY_PAN,
              }}
            />
            <CameraRig preset={cameraPreset} controlsRef={controlsRef} />
            <CinematicPostProcessing isSoftwareGl={caps.isSoftwareGl} />
          </Canvas>
        </Suspense>
      </ErrorBoundary>

      {/* Top-Left Minimal Spec Strip (No center occlusion) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex flex-wrap items-start justify-between gap-2 sm:gap-3 z-10">
        <div className="bg-[#050812]/85 border border-outline-variant rounded-sm px-2.5 py-1.5 sm:px-3 sm:py-2 max-w-full">
          <span className="font-label text-[10px] sm:text-label-sm text-primary uppercase block">
            ORBITAL DECK // {launchStatus}
          </span>
          <span className="hidden sm:block font-body text-body-sm text-on-surface">
            RX-09 AI Robot &amp; Valkyrie VII Spacecraft
          </span>
        </div>

        {(showRobotInfo || selectedTelemetry) && (
          <div className="pointer-events-auto max-w-xs w-full sm:w-auto bg-[#0B1425]/94 border border-primary/50 rounded-sm p-3 text-left">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-label text-label-sm text-primary uppercase">
                UNIT TELEMETRY
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowRobotInfo(false);
                  setSelectedTelemetry(null);
                }}
                className="font-label text-label-sm text-on-surface-variant hover:text-on-surface cursor-pointer min-h-[32px] px-1"
              >
                CLOSE
              </button>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              {selectedTelemetry ||
                'RX-09 Humanoid AI Unit: 48-DOF titanium chassis, optical-tactile array, autonomous gait & gaze tracking.'}
            </p>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,96%)] z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsCollapsed((prev) => !prev)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-sm bg-[#0B1425]/95 border border-outline-variant text-on-surface-variant hover:text-primary font-label text-label-sm uppercase tracking-wider cursor-pointer"
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show 3D Controls</span>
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
            {/* Robot Controls */}
            <button
              type="button"
              onClick={() => setRobotActive(true)}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                robotActive
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Activate Robot</span>
            </button>
            <button
              type="button"
              onClick={() => setRobotActive(false)}
              className="shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border bg-surface border-outline-variant text-on-surface hover:border-secondary transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop Robot</span>
            </button>
            <button
              type="button"
              onClick={() => setRobotRotating((r) => !r)}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                robotRotating
                  ? 'bg-electric text-white border-electric'
                  : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate Robot</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRobotInfo((v) => !v);
                setSelectedTelemetry(null);
              }}
              className="shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border bg-surface border-outline-variant text-on-surface hover:border-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Robot Information</span>
            </button>

            <span className="hidden md:inline-block h-5 w-px bg-outline-variant mx-1" />

            {/* Spacecraft Controls */}
            <button
              type="button"
              onClick={handleLaunch}
              className="shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border bg-secondary text-on-secondary border-secondary hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Launch Simulation</span>
            </button>
            <button
              type="button"
              onClick={handleEarthOrbit10x}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                isEarthOrbiting
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-primary-container text-primary border-primary/60 hover:bg-primary hover:text-on-primary'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>Orbit Earth 10x</span>
            </button>
            <button
              type="button"
              onClick={() => setEngineOn((e) => !e)}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                engineOn
                  ? 'bg-primary-container text-primary border-primary/60'
                  : 'bg-surface border-outline-variant text-on-surface-variant'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Engine {engineOn ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShipRotating((r) => !r)}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                shipRotating
                  ? 'bg-electric text-white border-electric'
                  : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate 360°</span>
            </button>
            <button
              type="button"
              onClick={handleDestroyOrRestoreEarth}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                earthDestroyed
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-error/15 text-error border-error/60 hover:bg-error hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{earthDestroyed ? 'Restore Earth' : 'Destroy Earth'}</span>
            </button>
            <button
              type="button"
              onClick={cycleCameraView}
              className="shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border bg-surface border-outline-variant text-on-surface hover:border-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{CAMERA_PRESETS[cameraPreset].label}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="shrink-0 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm uppercase border bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
