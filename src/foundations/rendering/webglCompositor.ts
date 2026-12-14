import {
  FLUID_GLASS_FRAGMENT_SHADER,
  FLUID_GLASS_VERTEX_SHADER,
} from './shaders';

export interface CompositorDrawParams {
  targetCanvas: HTMLCanvasElement;
  pxW: number;
  pxH: number;
  cssW: number;
  cssH: number;
  source: HTMLImageElement | HTMLCanvasElement;
  sourceVersion: number;
  sourceAnimated: boolean;
  frameTime?: number;
  backdropRect: [number, number, number, number];
  cornerRadius: number;
  pointerX: number;
  pointerY: number;
  pointerActive: number;
  press: number;
  blur: number;
  refraction: number;
  dispersion: number;
  specular: number;
  magnification: number;
  tintRgb: [number, number, number];
  tintAlpha: number;
}

type TextureKey = string | HTMLCanvasElement | HTMLImageElement;

interface TextureEntry {
  users: number;
  frameTime?: number;
  texture: WebGLTexture;
  version: number;
}

interface CompositorState {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  textures: Map<TextureKey, TextureEntry>;
  targets: WeakMap<HTMLCanvasElement, TextureKey>;
  uniforms: {
    texture: WebGLUniformLocation | null;
    resolution: WebGLUniformLocation | null;
    cssSize: WebGLUniformLocation | null;
    backdropRect: WebGLUniformLocation | null;
    cornerRadius: WebGLUniformLocation | null;
    pointer: WebGLUniformLocation | null;
    pointerActive: WebGLUniformLocation | null;
    press: WebGLUniformLocation | null;
    blur: WebGLUniformLocation | null;
    refraction: WebGLUniformLocation | null;
    dispersion: WebGLUniformLocation | null;
    specular: WebGLUniformLocation | null;
    magnification: WebGLUniformLocation | null;
    tint: WebGLUniformLocation | null;
  };
  lost: boolean;
}

let sharedCompositor: CompositorState | null = null;
let webglUnsupported = false;
const ctx2dCache = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('FluidGlass shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function getCompositor(): CompositorState | null {
  if (typeof document === 'undefined' || webglUnsupported) return null;
  if (sharedCompositor && !sharedCompositor.lost) return sharedCompositor;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;

  const ctxAttrs: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false, // The fragment shader smooths the outline inside the quad.
    depth: false,
    stencil: false,
  };

  const gl =
    canvas.getContext('webgl', ctxAttrs) ||
    (canvas.getContext('experimental-webgl', ctxAttrs) as WebGLRenderingContext | null);

  if (!gl) {
    webglUnsupported = true;
    return null;
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, FLUID_GLASS_VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FLUID_GLASS_FRAGMENT_SHADER);
  if (!vs || !fs) {
    webglUnsupported = true;
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    webglUnsupported = true;
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('FluidGlass link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    webglUnsupported = true;
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    webglUnsupported = true;
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const state: CompositorState = {
    canvas,
    gl,
    program,
    buffer,
    textures: new Map(),
    targets: new WeakMap(),
    uniforms: {
      texture: gl.getUniformLocation(program, 'u_texture'),
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      cssSize: gl.getUniformLocation(program, 'u_cssSize'),
      backdropRect: gl.getUniformLocation(program, 'u_backdropRect'),
      cornerRadius: gl.getUniformLocation(program, 'u_cornerRadius'),
      pointer: gl.getUniformLocation(program, 'u_pointer'),
      pointerActive: gl.getUniformLocation(program, 'u_pointerActive'),
      press: gl.getUniformLocation(program, 'u_press'),
      blur: gl.getUniformLocation(program, 'u_blur'),
      refraction: gl.getUniformLocation(program, 'u_refraction'),
      dispersion: gl.getUniformLocation(program, 'u_dispersion'),
      specular: gl.getUniformLocation(program, 'u_specular'),
      magnification: gl.getUniformLocation(program, 'u_magnification'),
      tint: gl.getUniformLocation(program, 'u_tint'),
    },
    lost: false,
  };

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    state.lost = true;
    sharedCompositor = null;
  });

  sharedCompositor = state;
  return state;
}

// Each output canvas owns one reference, even across repeated draws.
export function releaseGlassTexture(target: HTMLCanvasElement) {
  const comp = sharedCompositor;
  const key = comp?.targets.get(target);
  if (!comp || key === undefined) return;
  comp.targets.delete(target);
  const entry = comp.textures.get(key);
  if (entry && --entry.users === 0) {
    comp.gl.deleteTexture(entry.texture);
    comp.textures.delete(key);
  }
}

function getSourceTexture(
  comp: CompositorState,
  params: CompositorDrawParams
): WebGLTexture | null {
  const { gl, textures, targets } = comp;
  const { source, sourceVersion: version, sourceAnimated, frameTime, targetCanvas } = params;
  const key =
    source instanceof HTMLImageElement && (source.currentSrc || source.src)
      ? source.currentSrc || source.src
      : source;

  if (targets.get(targetCanvas) !== key) releaseGlassTexture(targetCanvas);
  let entry = textures.get(key);
  if (!entry) {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    entry = { texture: tex, version: -1, users: 0 };
    textures.set(key, entry);
  }

  if (!targets.has(targetCanvas)) {
    targets.set(targetCanvas, key);
    entry.users++;
  }

  // All requestAnimationFrame callbacks in a frame receive the same timestamp.
  const animatedFrame = sourceAnimated && (frameTime === undefined || entry.frameTime !== frameTime);
  const sourceVersion = source instanceof HTMLImageElement ? 1 : version;
  const needsUpload = entry.version !== sourceVersion || animatedFrame;

  if (needsUpload) {
    try {
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      entry.version = sourceVersion;
      entry.frameTime = frameTime;
    } catch {
      releaseGlassTexture(targetCanvas);
      return null;
    }
  }

  return entry.texture;
}

function getTarget2DContext(
  targetCanvas: HTMLCanvasElement
): CanvasRenderingContext2D | null {
  let ctx = ctx2dCache.get(targetCanvas);
  if (!ctx) {
    const created = targetCanvas.getContext('2d', { alpha: true });
    if (!created) return null;
    ctx2dCache.set(targetCanvas, created);
    ctx = created;
  }
  return ctx;
}

export function renderFluidGlassFrame(params: CompositorDrawParams): boolean {
  const comp = getCompositor();
  if (!comp) return false;

  const { gl, canvas, program, uniforms } = comp;
  const { pxW, pxH, targetCanvas } = params;

  if (canvas.width < pxW || canvas.height < pxH) {
    canvas.width = Math.max(canvas.width, pxW);
    canvas.height = Math.max(canvas.height, pxH);
  }

  const tex = getSourceTexture(comp, params);
  if (!tex) return false;

  if (targetCanvas.width !== pxW || targetCanvas.height !== pxH) {
    targetCanvas.width = pxW;
    targetCanvas.height = pxH;
  }

  const ctx2d = getTarget2DContext(targetCanvas);
  if (!ctx2d) return false;

  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, 0, pxW, pxH);
  gl.viewport(0, 0, pxW, pxH);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.uniform1i(uniforms.texture, 0);

  gl.uniform2f(uniforms.resolution, pxW, pxH);
  gl.uniform2f(uniforms.cssSize, params.cssW, params.cssH);
  gl.uniform4f(
    uniforms.backdropRect,
    params.backdropRect[0],
    params.backdropRect[1],
    params.backdropRect[2],
    params.backdropRect[3]
  );
  gl.uniform1f(uniforms.cornerRadius, params.cornerRadius);
  gl.uniform2f(uniforms.pointer, params.pointerX, params.pointerY);
  gl.uniform1f(uniforms.pointerActive, params.pointerActive);
  gl.uniform1f(uniforms.press, params.press);
  gl.uniform1f(uniforms.blur, params.blur);
  gl.uniform1f(uniforms.refraction, params.refraction);
  gl.uniform1f(uniforms.dispersion, params.dispersion);
  gl.uniform1f(uniforms.specular, params.specular);
  gl.uniform1f(uniforms.magnification, params.magnification);
  gl.uniform4f(
    uniforms.tint,
    params.tintRgb[0],
    params.tintRgb[1],
    params.tintRgb[2],
    params.tintAlpha
  );

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.disable(gl.SCISSOR_TEST);

  ctx2d.clearRect(0, 0, pxW, pxH);
  ctx2d.drawImage(
    canvas,
    0,
    canvas.height - pxH,
    pxW,
    pxH,
    0,
    0,
    pxW,
    pxH
  );

  return true;
}
