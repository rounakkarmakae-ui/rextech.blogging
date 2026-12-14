export interface WebGLCapabilitiesInfo {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedCapabilities: WebGLCapabilitiesInfo | null = null;

export function detectWebGLCapabilities(): WebGLCapabilitiesInfo {
  if (cachedCapabilities) return cachedCapabilities;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedCapabilities = { supported: false, isSoftwareGl: true };
      return cachedCapabilities;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    cachedCapabilities = { supported: true, isSoftwareGl };
    return cachedCapabilities;
  } catch {
    cachedCapabilities = { supported: false, isSoftwareGl: true };
    return cachedCapabilities;
  }
}

export function createEarthCanvasTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  oceanGrad.addColorStop(0, '#091A38');
  oceanGrad.addColorStop(0.5, '#0A2C5E');
  oceanGrad.addColorStop(1, '#07152E');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stylized procedural continents & city-light grids
  ctx.fillStyle = '#12466E';
  const landmasses = [
    [180, 140, 140, 80],
    [260, 260, 95, 110],
    [480, 120, 190, 95],
    [520, 230, 120, 125],
    [760, 150, 150, 95],
    [810, 310, 85, 60],
  ];
  landmasses.forEach(([x, y, w, h]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
  });

  // Glowing orbital night-city clusters
  ctx.fillStyle = 'rgba(0, 229, 255, 0.55)';
  for (let i = 0; i < 160; i++) {
    const cx = (Math.sin(i * 78.233) * 0.5 + 0.5) * canvas.width;
    const cy = (Math.cos(i * 45.164) * 0.5 + 0.5) * canvas.height * 0.7 + 75;
    ctx.fillRect(cx, cy, 2, 2);
  }

  // Atmospheric cloud bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let i = 0; i < 24; i++) {
    const y = (i / 24) * canvas.height;
    const x = ((i * 197) % canvas.width) * 0.8;
    ctx.beginPath();
    ctx.ellipse(x, y, 130, 12, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}
