export interface SignalFieldConfig {
  density: number;
  noise: number;
  force: number;
  speed: number;
}

export const DEFAULT_SIGNAL_FIELD_CONFIG: SignalFieldConfig = {
  density: 16,
  noise: 0.42,
  force: 0.55,
  speed: 1.0,
};

export const SIGNAL_VERTEX_SHADER = `#version 300 es
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const SIGNAL_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform vec2 uResolution;
uniform float uPixelScale;
uniform float uScroll;
uniform float uDensity;
uniform float uNoise;
uniform float uForce;
uniform float uLostMode;

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / max(uResolution, vec2(1.0));
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  float spacing = max(10.0, uDensity) * uPixelScale;

  // Low-frequency organic drift
  vec2 noiseCoord = (frag / (spacing * 9.5)) + vec2(uTime * 0.07, -uTime * 0.05);
  float n1 = valueNoise(noiseCoord);
  float n2 = valueNoise(noiseCoord * 1.9 + vec2(4.2, -2.7));
  vec2 disp = (vec2(n1, n2) - 0.5) * spacing * 0.55 * uNoise;

  // Pointer soft ripple
  vec2 ptrPos = uPointer * uResolution;
  vec2 toPtr = frag - ptrPos;
  float ptrDist = length(toPtr) / max(uPixelScale, 0.5);
  float rippleRadius = 150.0;
  float ptrFalloff = exp(- (ptrDist * ptrDist) / (2.0 * rippleRadius * rippleRadius)) * uPointerStrength;
  float rippleWave = sin(ptrDist * 0.055 - uTime * 3.4) * 0.5 + 0.5;
  vec2 ptrDir = ptrDist > 0.001 ? normalize(toPtr) : vec2(0.0);
  disp += ptrDir * ptrFalloff * uForce * spacing * 0.65;

  // Nearest dot evaluation
  vec2 warped = frag - disp;
  vec2 cell = floor(warped / spacing);
  vec2 local = (fract(warped / spacing) - 0.5) * spacing;
  float distToDot = length(local);

  float dotRadius = 1.15 * uPixelScale;
  float aa = max(0.85, 0.9 * uPixelScale);
  float dotMask = 1.0 - smoothstep(dotRadius - aa * 0.5, dotRadius + aa * 0.5, distToDot);

  // Periodic diagonal signal pulse
  float diag = uv.x * 0.68 + (1.0 - uv.y) * 0.52;
  float phase = fract(uTime * 0.085);
  float pulsePos = mix(-0.25, 1.45, phase);
  float pulseBand = exp(-pow((diag - pulsePos) * 9.5, 2.0));

  // Optional 404 "lost" wandering beacon
  vec2 wanderUv = vec2(
    0.5 + 0.31 * sin(uTime * 0.58) * cos(uTime * 0.21),
    0.5 + 0.27 * cos(uTime * 0.43)
  );
  vec2 wanderDelta = (uv - wanderUv) * vec2(aspect, 1.0);
  float wanderGlow = uLostMode * exp(-dot(wanderDelta, wanderDelta) * 26.0);

  float rippleCrest = ptrFalloff * rippleWave * clamp(uForce, 0.0, 1.5);
  float accentMix = clamp(max(pulseBand * 0.92, max(rippleCrest * 0.85, wanderGlow)), 0.0, 1.0);

  vec3 bg = vec3(0.1059, 0.1176, 0.1216);
  vec3 baseText = vec3(0.9608, 0.9569, 0.9412);
  vec3 accent = vec3(0.7843, 1.0, 0.2902);

  float baseIntensity = mix(0.13, 0.24, n1 * uNoise + 0.25);
  float totalIntensity = mix(baseIntensity, 0.95, accentMix);
  float scrollDim = 1.0 - clamp(uScroll * 0.72, 0.0, 0.72);

  vec3 dotColor = mix(baseText, accent, accentMix);
  vec3 color = mix(bg, dotColor, dotMask * totalIntensity * scrollDim);

  // Subtle ambient halo around lost-mode beacon
  color += accent * wanderGlow * 0.09 * scrollDim;

  outColor = vec4(color, 1.0);
}
`;

export interface CompiledSignalPipeline {
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  uniforms: {
    uTime: WebGLUniformLocation | null;
    uPointer: WebGLUniformLocation | null;
    uPointerStrength: WebGLUniformLocation | null;
    uResolution: WebGLUniformLocation | null;
    uPixelScale: WebGLUniformLocation | null;
    uScroll: WebGLUniformLocation | null;
    uDensity: WebGLUniformLocation | null;
    uNoise: WebGLUniformLocation | null;
    uForce: WebGLUniformLocation | null;
    uLostMode: WebGLUniformLocation | null;
  };
  dispose: () => void;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Compiles the full-screen triangle WebGL2 shader program and empty VAO.
 * Returns null cleanly if compilation or linking fails.
 */
export function createSignalPipeline(gl: WebGL2RenderingContext): CompiledSignalPipeline | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, SIGNAL_VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, SIGNAL_FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  const vao = gl.createVertexArray();
  if (!program || !vao) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    if (vao) gl.deleteVertexArray(vao);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(program);
    gl.deleteVertexArray(vao);
    return null;
  }

  // Shaders can be detached & flagged for deletion once linked
  gl.detachShader(program, vs);
  gl.detachShader(program, fs);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  const uniforms = {
    uTime: gl.getUniformLocation(program, 'uTime'),
    uPointer: gl.getUniformLocation(program, 'uPointer'),
    uPointerStrength: gl.getUniformLocation(program, 'uPointerStrength'),
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uPixelScale: gl.getUniformLocation(program, 'uPixelScale'),
    uScroll: gl.getUniformLocation(program, 'uScroll'),
    uDensity: gl.getUniformLocation(program, 'uDensity'),
    uNoise: gl.getUniformLocation(program, 'uNoise'),
    uForce: gl.getUniformLocation(program, 'uForce'),
    uLostMode: gl.getUniformLocation(program, 'uLostMode'),
  };

  return {
    program,
    vao,
    uniforms,
    dispose: () => {
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
