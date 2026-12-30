import { useEffect, useRef, useState } from "react";
import { ORB_STATE_LABELS, type OrbState } from "./orb-states";

const STATE_ID: Record<OrbState, number> = {
  idle: 0,
  connecting: 1,
  listening: 2,
  thinking: 3,
  speaking: 4,
  error: 5,
};

const CHARS = " .:-=+*#%@";
const ATLAS_CELL = 64;

interface VolumeSource {
  current: number;
}

interface AsciiOrbProps {
  state: OrbState;
  inputVolumeRef?: VolumeSource;
  outputVolumeRef?: VolumeSource;
  className?: string;
  ariaLabel?: string;
}

function supportsWebGL2(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

function createGlyphAtlas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_CELL * CHARS.length;
  canvas.height = ATLAS_CELL;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font =
    '700 42px "Geist Mono Variable", "Geist Mono", "SF Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < CHARS.length; i += 1) {
    ctx.fillText(CHARS[i], i * ATLAS_CELL + ATLAS_CELL / 2, ATLAS_CELL / 2 + 3);
  }
  return canvas;
}

function parseCssColor(value: string, fallback: [number, number, number]): [number, number, number] {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    const normalized =
      hex.length === 3
        ? hex
            .split("")
            .map((part) => part + part)
            .join("")
        : hex.slice(0, 6);
    const parsed = Number.parseInt(normalized, 16);
    if (Number.isFinite(parsed)) {
      return [
        ((parsed >> 16) & 255) / 255,
        ((parsed >> 8) & 255) / 255,
        (parsed & 255) / 255,
      ];
    }
  }
  const match = trimmed.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (match) {
    return [
      Number(match[1]) / 255,
      Number(match[2]) / 255,
      Number(match[3]) / 255,
    ];
  }
  return fallback;
}

function readThemeColors(state: OrbState): {
  dim: [number, number, number];
  hot: [number, number, number];
} {
  if (typeof window === "undefined") {
    return { dim: [0.54, 0.58, 0.62], hot: [0.13, 0.83, 0.93] };
  }
  const styles = getComputedStyle(document.documentElement);
  const dim = parseCssColor(styles.getPropertyValue("--color-muted-foreground"), [
    0.54, 0.58, 0.62,
  ]);
  const hotVar = state === "error" ? "--color-destructive" : "--color-primary";
  const hot = parseCssColor(styles.getPropertyValue(hotVar), [0.13, 0.83, 0.93]);
  return { dim, hot };
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uDpr;
uniform float uCell;
uniform float uTime;
uniform int uState;
uniform float uInput;
uniform float uOutput;
uniform sampler2D uGlyphs;
uniform float uCharCount;
uniform vec3 uColorDim;
uniform vec3 uColorHot;

out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 css = gl_FragCoord.xy / uDpr;
  vec2 res = uResolution / uDpr;
  float minSide = min(res.x, res.y);
  vec2 cell = floor(css / uCell);
  vec2 local = fract(css / uCell);
  vec2 pixel = (cell + 0.5) * uCell;
  vec2 p = (pixel - 0.5 * res) / (0.5 * minSide);

  float t = uTime;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float swirl = fbm(p * 3.1 + vec2(cos(t * 0.27 + ang), sin(t * 0.27 + ang)) * 0.55 + vec2(-t * 0.19, t * 0.16));
  float warp = fbm(p * 2.2 + vec2(t * 0.12, -t * 0.1));

  float radius = 0.68;
  if (uState == 0) {
    radius += 0.018 * sin(t * 0.85);
  } else if (uState == 1) {
    radius = 0.46 + 0.12 * smoothstep(0.0, 1.0, 0.5 + 0.5 * sin(t * 2.4 + ang * 3.0));
  } else if (uState == 2) {
    radius += 0.022 * sin(t * 1.4) + 0.07 * uInput;
  } else if (uState == 3) {
    radius += 0.03 * sin(t * 3.0 + warp * 6.0);
  } else if (uState == 4) {
    radius += 0.045 * uOutput + 0.028 * sin(ang * 6.0 + t * 7.0) * (0.35 + uOutput);
  } else if (uState == 5) {
    radius += 0.035 * (hash(vec2(floor(t * 12.0), 7.0)) - 0.5);
  }
  radius += (warp - 0.5) * (uState == 3 ? 0.2 : 0.075);

  float d = r - radius;
  float inside = smoothstep(0.03, -0.03, d);
  float bands = 0.5 + 0.5 * sin(r * 21.0 - t * 3.0 + warp * 5.0 + ang * 2.0);
  float rim = smoothstep(0.13, 0.0, abs(d + 0.018));

  float nr = clamp(r / max(radius, 0.001), 0.0, 1.0);
  float nz = sqrt(max(0.0, 1.0 - nr * nr));
  vec3 normal = normalize(vec3((p / max(radius, 0.001)), nz));
  vec3 lightDir = normalize(vec3(-0.5, 0.65, 0.62));
  float lambert = max(0.0, dot(normal, lightDir));
  float shade = 0.16 + 0.9 * pow(lambert, 0.85);
  float textureField = 0.58 + 0.3 * swirl + 0.16 * bands;

  float b = 0.0;
  if (uState == 0) {
    b = inside * (shade * textureField + 0.08) + rim * 0.4;
  } else if (uState == 1) {
    float rings = smoothstep(0.5, 0.0, abs(fract(r * 3.2 - t * 0.8) - 0.5));
    b = inside * (shade * (0.32 + 0.42 * rings + 0.3 * swirl) + 0.06) + rim * 0.48;
  } else if (uState == 2) {
    b = inside * (shade * textureField * (0.82 + 0.35 * uInput) + 0.06) + rim * (0.5 + 0.75 * uInput);
    b += 0.22 * smoothstep(0.045, 0.0, abs(r - fract(t * 0.32) * 1.05)) * (0.25 + uInput);
  } else if (uState == 3) {
    float scan = 0.5 + 0.5 * sin(p.y * 32.0 - t * 8.5 + warp * 10.0);
    b = inside * (0.16 + shade * (0.2 + 0.42 * swirl + 0.36 * scan)) + rim * 0.5;
    b += 0.08 * fbm(p * 7.0 + vec2(t * 0.4, -t * 0.3)) * inside;
  } else if (uState == 4) {
    float wave = 0.5 + 0.5 * sin(r * 19.0 - t * 6.5 + ang * 3.0);
    b = inside * (shade * textureField * (0.86 + 0.32 * uOutput) + 0.06) + rim * (0.5 + 0.9 * uOutput);
    b += wave * 0.18 * inside;
  } else {
    float glitch = step(0.82, hash(vec2(cell.y, floor(t * 9.0))));
    b = inside * (shade * textureField + 0.08) + rim * 0.42;
    b *= mix(1.0, 0.25, glitch);
  }

  float orbitR = radius + 0.075;
  float orbit = smoothstep(0.022, 0.0, abs(r - orbitR));
  orbit *= step(0.34, fract(ang / 6.283185 * 42.0 + t * 0.18));
  b = max(b, orbit * (0.3 + 0.18 * uInput + 0.14 * uOutput));

  b += (hash(cell + floor(t * 18.0)) - 0.5) * 0.025;
  b = clamp(b, 0.0, 1.0);

  float dust = smoothstep(0.99, 0.64, r) * (1.0 - inside) * 0.19 * fbm(p * 6.0 + vec2(t * 0.08));
  b = max(b, dust);
  if (b < 0.05) discard;

  float idx = floor(b * (uCharCount - 1.0) + 0.5);
  vec2 glyphUv = vec2((idx + local.x) / uCharCount, local.y);
  float glyph = texture(uGlyphs, glyphUv).a;
  if (glyph < 0.04) discard;

  vec3 color = mix(uColorDim, uColorHot, clamp(b * 1.28, 0.0, 1.0));
  outColor = vec4(color, glyph);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("shader allocation failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? "unknown shader error";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

/** ASCII-орб на WebGL2: состояние и громкость управляют шейдером. */
export function AsciiOrb({
  state,
  inputVolumeRef,
  outputVolumeRef,
  className,
  ariaLabel,
}: AsciiOrbProps) {
  const [supported] = useState(supportsWebGL2);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const drawStaticRef = useRef<(() => void) | null>(null);
  const inputRef = useRef(inputVolumeRef);
  const outputRef = useRef(outputVolumeRef);

  useEffect(() => {
    stateRef.current = state;
    inputRef.current = inputVolumeRef;
    outputRef.current = outputVolumeRef;
    drawStaticRef.current?.();
  }, [state, inputVolumeRef, outputVolumeRef]);

  useEffect(() => {
    if (!supported || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    let program: WebGLProgram | null = null;
    let vertexShader: WebGLShader | null = null;
    let fragmentShader: WebGLShader | null = null;
    let buffer: WebGLBuffer | null = null;
    let glyphTexture: WebGLTexture | null = null;
    let frame = 0;
    let disposed = false;
    let lastFrame = performance.now();
    let smoothInput = 0;
    let smoothOutput = 0;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reduceMotionQuery.matches;
    let visible = true;
    let colors = readThemeColors(stateRef.current);

    try {
      vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      program = gl.createProgram();
      if (!program) throw new Error("program allocation failed");
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) ?? "program link failed");
      }
      gl.useProgram(program);

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const position = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      const atlas = createGlyphAtlas();
      glyphTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, glyphTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const uniforms = {
        resolution: gl.getUniformLocation(program, "uResolution"),
        dpr: gl.getUniformLocation(program, "uDpr"),
        cell: gl.getUniformLocation(program, "uCell"),
        time: gl.getUniformLocation(program, "uTime"),
        state: gl.getUniformLocation(program, "uState"),
        input: gl.getUniformLocation(program, "uInput"),
        output: gl.getUniformLocation(program, "uOutput"),
        glyphs: gl.getUniformLocation(program, "uGlyphs"),
        charCount: gl.getUniformLocation(program, "uCharCount"),
        colorDim: gl.getUniformLocation(program, "uColorDim"),
        colorHot: gl.getUniformLocation(program, "uColorHot"),
      };

      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      let cssWidth = 1;
      let cssHeight = 1;
      let dpr = 1;

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        cssWidth = Math.max(1, rect.width);
        cssHeight = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
        const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
          canvas.width = pixelWidth;
          canvas.height = pixelHeight;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
      };

      const draw = (time: number) => {
        if (disposed) return;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, glyphTexture);
        const cell = Math.max(9, Math.min(15, cssWidth / 21));
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.dpr, dpr);
        gl.uniform1f(uniforms.cell, cell);
        gl.uniform1f(uniforms.time, time);
        gl.uniform1i(uniforms.state, STATE_ID[stateRef.current]);
        gl.uniform1f(uniforms.input, smoothInput);
        gl.uniform1f(uniforms.output, smoothOutput);
        gl.uniform1i(uniforms.glyphs, 0);
        gl.uniform1f(uniforms.charCount, CHARS.length);
        gl.uniform3f(uniforms.colorDim, ...colors.dim);
        gl.uniform3f(uniforms.colorHot, ...colors.hot);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      let start = performance.now();
      const renderStatic = () => {
        resize();
        smoothInput = 0;
        smoothOutput = 0;
        draw(0.9);
      };
      drawStaticRef.current = () => {
        colors = readThemeColors(stateRef.current);
        if (reducedMotion) renderStatic();
      };

      const loop = (now: number) => {
        if (disposed) return;
        frame = requestAnimationFrame(loop);
        if (!visible || document.hidden) {
          lastFrame = now;
          return;
        }
        const delta = Math.min(0.05, (now - lastFrame) / 1000);
        lastFrame = now;
        const time = (now - start) / 1000;
        const targetInput = Math.min(1, Math.max(0, inputRef.current?.current ?? 0));
        const targetOutput = Math.min(1, Math.max(0, outputRef.current?.current ?? 0));
        smoothInput += (targetInput - smoothInput) * Math.min(1, delta * 10);
        smoothOutput += (targetOutput - smoothOutput) * Math.min(1, delta * 10);
        draw(time);
      };

      resize();
      const resizeObserver = new ResizeObserver(() => {
        resize();
        if (reducedMotion) renderStatic();
      });
      resizeObserver.observe(canvas);

      const intersectionObserver = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      });
      intersectionObserver.observe(canvas);

      const colorObserver = new MutationObserver(() => {
        colors = readThemeColors(stateRef.current);
        if (reducedMotion) renderStatic();
      });
      colorObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      const updateMotionPreference = () => {
        reducedMotion = reduceMotionQuery.matches;
        cancelAnimationFrame(frame);
        if (reducedMotion) {
          renderStatic();
        } else {
          start = performance.now();
          lastFrame = start;
          frame = requestAnimationFrame(loop);
        }
      };
      reduceMotionQuery.addEventListener("change", updateMotionPreference);

      if (reducedMotion) {
        renderStatic();
      } else {
        frame = requestAnimationFrame(loop);
      }

      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        colorObserver.disconnect();
        reduceMotionQuery.removeEventListener("change", updateMotionPreference);
        drawStaticRef.current = null;
        if (program) gl.deleteProgram(program);
        if (vertexShader) gl.deleteShader(vertexShader);
        if (fragmentShader) gl.deleteShader(fragmentShader);
        if (buffer) gl.deleteBuffer(buffer);
        if (glyphTexture) gl.deleteTexture(glyphTexture);
      };
    } catch (error) {
      console.error("AsciiOrb WebGL failed", error);
      return () => {
        disposed = true;
      };
    }
  }, [supported]);

  if (!supported) {
    return (
      <div
        role="img"
        aria-label={ariaLabel ?? `ASCII-орб: ${ORB_STATE_LABELS[state]}`}
        className={`flex items-center justify-center font-mono text-xs text-muted-foreground ${className ?? ""}`}
      >
        [ASCII ORB]
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel ?? `ASCII-орб: ${ORB_STATE_LABELS[state]}`}
      className={`block h-full w-full ${className ?? ""}`}
    />
  );
}
