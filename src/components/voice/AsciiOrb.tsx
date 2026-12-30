import { useEffect, useRef, useState } from "react";
import { ASCII_GLYPHS, ASCII_ORB_CONFIG } from "../../config/ascii";
import { ORB_FRAGMENT_SHADER, ORB_VERTEX_SHADER } from "../../config/orb";
import { ORB_STATE_ID, ORB_STATE_LABELS, type OrbState } from "../../config/voice";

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
  const { atlasCell, atlasFont, atlasBaselineOffset } = ASCII_ORB_CONFIG;
  const canvas = document.createElement("canvas");
  canvas.width = atlasCell * ASCII_GLYPHS.length;
  canvas.height = atlasCell;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = atlasFont;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < ASCII_GLYPHS.length; i += 1) {
    ctx.fillText(ASCII_GLYPHS[i], i * atlasCell + atlasCell / 2, atlasCell / 2 + atlasBaselineOffset);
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
    return [Number(match[1]) / 255, Number(match[2]) / 255, Number(match[3]) / 255];
  }
  return fallback;
}

function readThemeColors(state: OrbState): {
  dim: [number, number, number];
  hot: [number, number, number];
} {
  if (typeof window === "undefined") {
    return { dim: ASCII_ORB_CONFIG.fallbackDark, hot: ASCII_ORB_CONFIG.fallbackHot };
  }
  const styles = getComputedStyle(document.documentElement);
  const dim = parseCssColor(
    styles.getPropertyValue("--color-muted-foreground"),
    ASCII_ORB_CONFIG.fallbackDark,
  );
  const hotVar = state === "error" ? "--color-destructive" : "--color-primary";
  const fallbackHot =
    state === "error" ? ASCII_ORB_CONFIG.fallbackError : ASCII_ORB_CONFIG.fallbackHot;
  const hot = parseCssColor(styles.getPropertyValue(hotVar), fallbackHot);
  return { dim, hot };
}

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
    const gl = canvas.getContext("webgl2", { ...ASCII_ORB_CONFIG.glContext });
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
      vertexShader = compileShader(gl, gl.VERTEX_SHADER, ORB_VERTEX_SHADER);
      fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, ORB_FRAGMENT_SHADER);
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
        dpr = Math.min(window.devicePixelRatio || 1, ASCII_ORB_CONFIG.maxDpr);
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
        const cell = Math.max(
          ASCII_ORB_CONFIG.minCell,
          Math.min(ASCII_ORB_CONFIG.maxCell, cssWidth / ASCII_ORB_CONFIG.cellDivisor),
        );
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.dpr, dpr);
        gl.uniform1f(uniforms.cell, cell);
        gl.uniform1f(uniforms.time, time);
        gl.uniform1i(uniforms.state, ORB_STATE_ID[stateRef.current]);
        gl.uniform1f(uniforms.input, smoothInput);
        gl.uniform1f(uniforms.output, smoothOutput);
        gl.uniform1i(uniforms.glyphs, 0);
        gl.uniform1f(uniforms.charCount, ASCII_GLYPHS.length);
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
        aria-label={ariaLabel ?? `${ASCII_ORB_CONFIG.fallbackAriaPrefix}: ${ORB_STATE_LABELS[state]}`}
        className={`flex items-center justify-center font-mono text-xs text-muted-foreground ${className ?? ""}`}
      >
        {ASCII_ORB_CONFIG.fallbackLabel}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel ?? `${ASCII_ORB_CONFIG.fallbackAriaPrefix}: ${ORB_STATE_LABELS[state]}`}
      className={`block h-full w-full ${className ?? ""}`}
    />
  );
}
