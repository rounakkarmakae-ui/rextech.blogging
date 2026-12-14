import * as THREE from 'three';

export interface ProceduralPBRMaps {
  titaniumMap: THREE.CanvasTexture;
  titaniumRoughness: THREE.CanvasTexture;
  titaniumBump: THREE.CanvasTexture;
  carbonMap: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  heatShieldMap: THREE.CanvasTexture;
  heatShieldBump: THREE.CanvasTexture;
  kaptonBump: THREE.CanvasTexture;
  deckMap: THREE.CanvasTexture;
}

let cachedMaps: ProceduralPBRMaps | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function getProceduralPBRMaps(): ProceduralPBRMaps {
  if (cachedMaps) return cachedMaps;

  // 1. Brushed Aerospace Titanium (Color + Roughness + Panel Seam Bump)
  const [tiCanvas, tiCtx] = createCanvas(512, 512);
  const [tiRoughCanvas, tiRoughCtx] = createCanvas(512, 512);
  const [tiBumpCanvas, tiBumpCtx] = createCanvas(512, 512);

  tiCtx.fillStyle = '#CFD9E8';
  tiCtx.fillRect(0, 0, 512, 512);
  tiRoughCtx.fillStyle = '#525252';
  tiRoughCtx.fillRect(0, 0, 512, 512);
  tiBumpCtx.fillStyle = '#808080';
  tiBumpCtx.fillRect(0, 0, 512, 512);

  // Fine anisotropic horizontal brush streaks
  for (let i = 0; i < 1600; i++) {
    const y = (i * 19.37) % 512;
    const x = (i * 73.13) % 512;
    const len = 30 + (i % 90);
    const bright = (i % 2 === 0 ? 1 : -1) * (8 + (i % 14));
    const v = 205 + bright;
    tiCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 12}, 0.24)`;
    tiCtx.fillRect(x, y, len, 1);

    const rv = 70 + (i % 45);
    tiRoughCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.35)`;
    tiRoughCtx.fillRect(x, y, len, 1);
  }

  // Aerospace panel seams + corner rivets
  const grid = [0, 128, 256, 384];
  tiCtx.strokeStyle = 'rgba(22, 34, 56, 0.45)';
  tiCtx.lineWidth = 2;
  tiBumpCtx.strokeStyle = '#202020';
  tiBumpCtx.lineWidth = 2.5;
  tiRoughCtx.strokeStyle = '#B8B8B8';
  tiRoughCtx.lineWidth = 2;

  grid.forEach((p) => {
    tiCtx.strokeRect(p + 1, 1, 126, 254);
    tiCtx.strokeRect(p + 1, 257, 126, 254);
    tiBumpCtx.strokeRect(p + 1, 1, 126, 254);
    tiBumpCtx.strokeRect(p + 1, 257, 126, 254);
    tiRoughCtx.strokeRect(p + 1, 1, 126, 254);
    tiRoughCtx.strokeRect(p + 1, 257, 126, 254);
  });

  // Micro rivets along seams
  for (let gx = 0; gx < 512; gx += 128) {
    for (let gy = 0; gy < 512; gy += 256) {
      const pts = [
        [gx + 10, gy + 10],
        [gx + 118, gy + 10],
        [gx + 10, gy + 246],
        [gx + 118, gy + 246],
      ];
      pts.forEach(([rx, ry]) => {
        tiCtx.fillStyle = '#8EA0B8';
        tiCtx.beginPath();
        tiCtx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        tiCtx.fill();

        tiBumpCtx.fillStyle = '#D8D8D8';
        tiBumpCtx.beginPath();
        tiBumpCtx.arc(rx, ry, 2.4, 0, Math.PI * 2);
        tiBumpCtx.fill();
      });
    }
  }

  // 2. Carbon Fiber 2x2 Twill Weave (Color + Bump)
  const [cfCanvas, cfCtx] = createCanvas(256, 256);
  const [cfBumpCanvas, cfBumpCtx] = createCanvas(256, 256);
  cfCtx.fillStyle = '#0D121D';
  cfCtx.fillRect(0, 0, 256, 256);
  cfBumpCtx.fillStyle = '#404040';
  cfBumpCtx.fillRect(0, 0, 256, 256);

  const cell = 16;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const diag = ((x / cell + y / cell) % 2) === 0;
      const g = cfCtx.createLinearGradient(
        x,
        y,
        diag ? x + cell : x,
        diag ? y : y + cell,
      );
      g.addColorStop(0, '#182234');
      g.addColorStop(0.5, '#28364E');
      g.addColorStop(1, '#0E1421');
      cfCtx.fillStyle = g;
      cfCtx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);

      cfBumpCtx.fillStyle = diag ? '#CFCFCF' : '#7A7A7A';
      cfBumpCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  // 3. Ceramic Orbital Thermal Heat-Shield Tiles
  const [hsCanvas, hsCtx] = createCanvas(512, 512);
  const [hsBumpCanvas, hsBumpCtx] = createCanvas(512, 512);
  hsCtx.fillStyle = '#121824';
  hsCtx.fillRect(0, 0, 512, 512);
  hsBumpCtx.fillStyle = '#242424';
  hsBumpCtx.fillRect(0, 0, 512, 512);

  const tileW = 64;
  const tileH = 32;
  for (let row = 0; row < 512 / tileH; row++) {
    const offset = (row % 2) * (tileW / 2);
    for (let col = -1; col < 512 / tileW + 1; col++) {
      const x = col * tileW + offset;
      const y = row * tileH;
      const shade = 20 + ((row * 7 + col * 13) % 16);
      hsCtx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 13})`;
      hsCtx.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);
      hsBumpCtx.fillStyle = `rgb(${155 + (col % 3) * 18}, ${155 + (col % 3) * 18}, ${155 + (col % 3) * 18})`;
      hsBumpCtx.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);
    }
  }

  // 4. Wrinkled Gold Kapton Thermal Foil Bump
  const [kpCanvas, kpCtx] = createCanvas(256, 256);
  kpCtx.fillStyle = '#808080';
  kpCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 360; i++) {
    const x1 = (Math.sin(i * 12.989) * 0.5 + 0.5) * 256;
    const y1 = (Math.cos(i * 78.233) * 0.5 + 0.5) * 256;
    const x2 = x1 + Math.sin(i * 3.1) * 34;
    const y2 = y1 + Math.cos(i * 4.7) * 34;
    const shade = 70 + (i % 150);
    kpCtx.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, 0.55)`;
    kpCtx.lineWidth = 1.5;
    kpCtx.beginPath();
    kpCtx.moveTo(x1, y1);
    kpCtx.lineTo(x2, y2);
    kpCtx.stroke();
  }

  // 5. Orbital Hangar Deck Floor Texture
  const [dkCanvas, dkCtx] = createCanvas(512, 512);
  dkCtx.fillStyle = '#070D1B';
  dkCtx.fillRect(0, 0, 512, 512);
  dkCtx.strokeStyle = 'rgba(39, 107, 255, 0.16)';
  dkCtx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    dkCtx.beginPath();
    dkCtx.moveTo(i, 0);
    dkCtx.lineTo(i, 512);
    dkCtx.stroke();
    dkCtx.beginPath();
    dkCtx.moveTo(0, i);
    dkCtx.lineTo(512, i);
    dkCtx.stroke();
  }
  dkCtx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
  dkCtx.lineWidth = 2;
  dkCtx.strokeRect(4, 4, 504, 504);

  cachedMaps = {
    titaniumMap: finalizeTexture(tiCanvas, true, 2, 2),
    titaniumRoughness: finalizeTexture(tiRoughCanvas, false, 2, 2),
    titaniumBump: finalizeTexture(tiBumpCanvas, false, 2, 2),
    carbonMap: finalizeTexture(cfCanvas, true, 5, 5),
    carbonBump: finalizeTexture(cfBumpCanvas, false, 5, 5),
    heatShieldMap: finalizeTexture(hsCanvas, true, 3, 3),
    heatShieldBump: finalizeTexture(hsBumpCanvas, false, 3, 3),
    kaptonBump: finalizeTexture(kpCanvas, false, 2, 2),
    deckMap: finalizeTexture(dkCanvas, true, 6, 6),
  };

  return cachedMaps;
}

export function createPlasmaPlumeMaterial(
  coreColorHex = '#FFFFFF',
  midColorHex = '#00E5FF',
  outerColorHex = '#276BFF',
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uThrottle: { value: 1.0 },
      uCoreColor: { value: new THREE.Color(coreColorHex) },
      uMidColor: { value: new THREE.Color(midColorHex) },
      uOuterColor: { value: new THREE.Color(outerColorHex) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      uniform float uTime;
      uniform float uThrottle;

      void main() {
        vUv = uv;
        vec3 pos = position;
        // High-frequency supersonic exhaust oscillation increasing downstream
        float distDown = clamp(1.0 - uv.y, 0.0, 1.0);
        float wave = sin(uv.y * 26.0 + uTime * 38.0) * 0.035 * distDown * uThrottle;
        float pinch = 1.0 + 0.16 * sin(uv.y * 20.0 - uTime * 28.0) * distDown;
        pos.x = pos.x * pinch + wave;
        pos.z = pos.z * pinch + cos(uv.y * 22.0 + uTime * 32.0) * 0.025 * distDown;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      uniform float uTime;
      uniform float uThrottle;
      uniform vec3 uCoreColor;
      uniform vec3 uMidColor;
      uniform vec3 uOuterColor;

      void main() {
        // vUv.y = 1 at nozzle exit, 0 at exhaust tail tip
        float axial = clamp(vUv.y, 0.0, 1.0);
        vec3 viewDir = normalize(vViewPos);
        float facing = abs(dot(normalize(vNormal), viewDir));

        // Standing supersonic Mach shock diamonds
        float shock = pow(max(0.0, sin(axial * 24.0 - uTime * 16.0)), 4.0) * axial;
        float flicker = 0.85 + 0.15 * sin(uTime * 45.0 + axial * 14.0);

        float coreMask = smoothstep(0.35, 0.95, facing) * pow(axial, 0.65);
        float outerFade = pow(facing, 1.4) * pow(axial, 1.15);

        vec3 col = mix(uOuterColor, uMidColor, smoothstep(0.15, 0.75, axial + shock * 0.35));
        col = mix(col, uCoreColor, clamp(coreMask + shock * 0.6, 0.0, 1.0));

        float alpha = clamp(outerFade * (0.68 + shock * 0.45) * flicker * uThrottle, 0.0, 1.0);
        gl_FragColor = vec4(col * (1.35 + shock * 1.1) * uThrottle, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}
