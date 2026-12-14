import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

interface StudioEnvironmentProps {
  isSoftwareGl: boolean;
}

export function StudioEnvironment({ isSoftwareGl }: StudioEnvironmentProps) {
  const { gl, scene } = useThree();
  const softboxKeyRef = useRef<THREE.RectAreaLight>(null);
  const softboxRimRef = useRef<THREE.RectAreaLight>(null);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.12;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
    }

    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmremGenerator.fromScene(roomEnv, 0.035);
    scene.environment = renderTarget.texture;
    scene.environmentIntensity = 1.05;
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      renderTarget.dispose();
    };
  }, [gl, scene, isSoftwareGl]);

  useEffect(() => {
    if (softboxKeyRef.current) {
      softboxKeyRef.current.lookAt(0, 1.4, 0);
    }
    if (softboxRimRef.current) {
      softboxRimRef.current.lookAt(0, 1.4, 0);
    }
  }, [isSoftwareGl]);

  return (
    <>
      <color attach="background" args={['#050812']} />
      <fogExp2 attach="fog" args={['#050812', 0.026]} />

      {/* Warm/cool aerospace studio contrast */}
      <hemisphereLight args={['#8FD3FF', '#0A1022', 0.72]} />

      {/* Primary Solar / Hangar Key Light */}
      <directionalLight
        position={[7.5, 11, 6.5]}
        intensity={2.6}
        color="#FFF3DF"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={32}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Electric Cyan Edge Rim */}
      <directionalLight
        position={[-7.5, 4.5, -5.5]}
        intensity={1.95}
        color="#00E5FF"
      />

      {/* Warm Orange Under-Bounce (Deck & Atmospheric Reflection) */}
      <directionalLight
        position={[3, -3.5, 5]}
        intensity={0.55}
        color="#FF7D45"
      />

      <pointLight
        position={[0, 3.5, -6]}
        intensity={14}
        distance={26}
        color="#276BFF"
      />

      {/* Studio Area Softboxes for Elongated Specular Highlights on Titanium & Glass */}
      {!isSoftwareGl && (
        <>
          <rectAreaLight
            ref={softboxKeyRef}
            position={[4.5, 5.2, 4.2]}
            width={6}
            height={2.2}
            intensity={4.2}
            color="#E8F4FF"
          />
          <rectAreaLight
            ref={softboxRimRef}
            position={[-5.2, 3.8, -3.5]}
            width={5}
            height={1.8}
            intensity={4.8}
            color="#00E5FF"
          />
        </>
      )}
    </>
  );
}

export function CinematicPostProcessing({
  isSoftwareGl,
}: {
  isSoftwareGl: boolean;
}) {
  const { gl, scene, camera, size } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const bloomRef = useRef<UnrealBloomPass | null>(null);

  useEffect(() => {
    if (isSoftwareGl) return;

    const composer = new EffectComposer(gl);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.38, // restrained cinematic bloom strength
      0.42, // soft radius
      0.92, // high threshold so only hot emissives & plasma glow
    );
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    composerRef.current = composer;
    bloomRef.current = bloomPass;

    return () => {
      composer.dispose();
      composerRef.current = null;
      bloomRef.current = null;
    };
    // Only recreate composer if gl/scene/camera/software mode changes
  }, [gl, scene, camera, isSoftwareGl]);

  useEffect(() => {
    if (!composerRef.current || isSoftwareGl) return;
    composerRef.current.setSize(size.width, size.height);
    if (bloomRef.current) {
      bloomRef.current.resolution.set(size.width, size.height);
    }
  }, [size.width, size.height, isSoftwareGl]);

  useFrame(() => {
    if (composerRef.current && !isSoftwareGl) {
      composerRef.current.render();
    }
  }, 1);

  return null;
}
