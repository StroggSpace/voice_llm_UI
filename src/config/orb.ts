/** GLSL-шейдеры ASCII ORB (WebGL2). */
export const ORB_VERTEX_SHADER = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const ORB_FRAGMENT_SHADER = `#version 300 es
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
