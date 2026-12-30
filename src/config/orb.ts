/** GLSL-шейдеры органического ASCII ORB (WebGL2). */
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
uniform int uPrevState;
uniform float uStateBlend;
uniform float uInput;
uniform float uOutput;
uniform sampler2D uGlyphs;
uniform float uCharCount;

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

vec2 rot2(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(p.x * c + p.y * s, -p.x * s + p.y * c);
}

struct OrbParams {
  float R;
  float speed;
  float swirl;
  float morphAmp;
  float morphShift;
  float blobExtra;
  float ringR;
  float ringW;
  float haloGain;
  float ringGain;
  float auraGain;
  float scan;
  float dash;
  float errorMix;
};

OrbParams orbParams(int st, float t, float inp, float outp) {
  OrbParams p;
  p.R = 0.84;
  p.speed = 1.0;
  p.swirl = 0.08 * sin(t * 0.5);
  p.morphAmp = 0.28;
  p.morphShift = 0.01;
  p.blobExtra = 0.0;
  p.ringR = 0.58;
  p.ringW = 0.082;
  p.haloGain = 1.0;
  p.ringGain = 1.0;
  p.auraGain = 1.0;
  p.scan = 0.0;
  p.dash = 0.0;
  p.errorMix = 0.0;
  if (st == 0) {
    p.R += 0.016 * sin(t * 0.9);
  } else if (st == 1) {
    p.R += 0.02 * sin(t * 2.0);
    p.speed = 1.55;
    p.swirl = 0.16 * sin(t * 1.15);
    p.morphAmp = 0.30;
    p.dash = 1.0;
  } else if (st == 2) {
    float pulse2 = 0.5 + 0.5 * sin(t * 2.4);
    float ringPulse = 0.5 + 0.5 * sin(t * 2.7);
    p.R += 0.028 * sin(t * 2.1) + 0.055 * inp;
    p.speed = 0.95 + 0.12 * inp;
    p.swirl = 0.07 * sin(t * 0.7);
    p.morphAmp += 0.10 * inp;
    p.morphShift = 0.02 * (0.5 + 0.4 * inp);
    p.blobExtra = 0.030 * inp * (0.55 + 0.45 * pulse2);
    p.ringR += 0.030 * inp * ringPulse;
    p.ringW += 0.022 * inp * ringPulse;
    p.haloGain = 0.82 + 0.60 * inp * (0.55 + 0.45 * pulse2);
    p.ringGain = 0.88 + 0.42 * inp * (0.55 + 0.45 * pulse2);
  } else if (st == 3) {
    p.R += 0.018 * sin(t * 2.2);
    p.speed = 1.3;
    p.swirl = 0.11 * sin(t * 0.95);
    p.morphAmp = 0.33;
    p.scan = 1.0;
  } else if (st == 4) {
    float ringPulse = 0.5 + 0.5 * sin(t * 2.7);
    p.R += 0.035 * sin(t * 3.0) + 0.075 * outp;
    p.speed = 0.95 + 0.16 * outp;
    p.swirl = 0.07 * sin(t * 0.8);
    p.morphAmp += 0.14 * outp;
    p.morphShift = 0.02 * (0.5 + 0.56 * outp);
    p.blobExtra = 0.045 * outp * (0.55 + 0.45 * ringPulse);
    p.ringR += 0.042 * outp * ringPulse;
    p.ringW += 0.032 * outp * ringPulse;
    p.haloGain = 0.84 + 0.68 * outp * (0.55 + 0.45 * ringPulse);
    p.ringGain = 0.88 + 0.50 * outp * (0.55 + 0.45 * ringPulse);
    p.auraGain = 0.85 + 0.5 * outp;
  } else if (st == 5) {
    p.R += 0.03 * (hash(vec2(floor(t * 12.0), 7.0)) - 0.5);
    p.speed = 1.55;
    p.swirl = 0.16 * sin(t * 1.15);
    p.errorMix = 1.0;
  }
  return p;
}

OrbParams mixOrbParams(OrbParams a, OrbParams b, float w) {
  OrbParams r;
  r.R = mix(a.R, b.R, w);
  r.speed = mix(a.speed, b.speed, w);
  r.swirl = mix(a.swirl, b.swirl, w);
  r.morphAmp = mix(a.morphAmp, b.morphAmp, w);
  r.morphShift = mix(a.morphShift, b.morphShift, w);
  r.blobExtra = mix(a.blobExtra, b.blobExtra, w);
  r.ringR = mix(a.ringR, b.ringR, w);
  r.ringW = mix(a.ringW, b.ringW, w);
  r.haloGain = mix(a.haloGain, b.haloGain, w);
  r.ringGain = mix(a.ringGain, b.ringGain, w);
  r.auraGain = mix(a.auraGain, b.auraGain, w);
  r.scan = mix(a.scan, b.scan, w);
  r.dash = mix(a.dash, b.dash, w);
  r.errorMix = mix(a.errorMix, b.errorMix, w);
  return r;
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
  float stateBlend = smoothstep(0.0, 1.0, clamp(uStateBlend, 0.0, 1.0));
  OrbParams params = mixOrbParams(
    orbParams(uPrevState, t, uInput, uOutput),
    orbParams(uState, t, uInput, uOutput),
    stateBlend
  );

  float R = params.R;
  vec2 q = p / R;
  vec2 cq = q / 1.08;
  float speed = params.speed;

  float w1 = fbm(cq * 1.7 + vec2(t * 0.09 * speed, -t * 0.07 * speed));
  float w2 = fbm(cq * 1.7 + vec2(-t * 0.08 * speed, t * 0.10 * speed) + 7.3);
  vec2 sw = cq + params.morphAmp * vec2(w1 - 0.5, w2 - 0.5);
  sw += params.morphShift * vec2(sin(t * 0.8), cos(t * 0.65));
  sw = rot2(sw, params.swirl);
  float rw = length(sw);
  float aw = atan(sw.y, sw.x);

  float blobR = 0.93
    + (0.15 + 0.04 * uInput) * sin(aw * 5.0 + t * 0.32 * speed)
    + (0.09 + 0.03 * uOutput) * sin(aw * 3.0 - t * 0.24 * speed + 1.9)
    + 0.15 * (fbm(sw * 2.1 + vec2(t * 0.11 * speed, 0.0)) - 0.5)
    + params.blobExtra;
  float blobMask = 1.0 - smoothstep(blobR - 0.10, blobR + 0.04, rw);

  float ringR = params.ringR + 0.035 * sin(aw * 3.0 + t * 0.5 * speed) + 0.04 * (w1 - 0.5);
  float ringDist = abs(rw - ringR);
  float ring = 1.0 - smoothstep(0.016, params.ringW, ringDist);
  float ringHi = 0.55 + 0.45 * smoothstep(-0.25, 0.85, dot(normalize(sw + vec2(0.0001)), normalize(vec2(-0.35, 0.6))));

  float flowA = 0.5 + 0.5 * sin(rw * 26.0 - t * 2.6 * speed + aw * 4.0 + (w1 + w2) * 5.0);
  float flowB = 0.5 + 0.5 * sin(rw * 17.0 + t * 1.8 * speed - aw * 3.0 + w2 * 6.0);
  float flowC = 0.5 + 0.5 * sin(sw.x * 13.0 + sw.y * 10.0 - t * 1.4 * speed + (w1 - w2) * 7.0);
  float outerBand = pow(flowA, 1.35) * (0.55 + 0.45 * flowC);

  float insideMask = 1.0 - smoothstep(ringR + 0.015, ringR + 0.085, rw);
  float innerBase = 0.12 + 0.20 * flowB + 0.10 * flowC;
  float crescentR = ringR - 0.16;
  float crescent = (1.0 - smoothstep(0.018, 0.085, abs(rw - crescentR)))
    * smoothstep(0.2, 0.9, 0.5 + 0.5 * cos(aw - 4.2 + 0.25 * sin(t * 0.4)));

  float outerMask = smoothstep(ringR + 0.025, ringR + 0.10, rw) * blobMask;
  float fade = smoothstep(blobR, blobR - 0.22, rw);
  float halo = outerMask * (0.14 + 0.86 * outerBand) * mix(0.62, 1.0, fade);
  float echo = (1.0 - smoothstep(0.015, 0.09, abs(rw - (ringR + 0.14))))
    * 0.34 * (0.5 + 0.5 * sin(aw * 4.0 - t * 0.4 * speed));
  halo = max(halo, echo * blobMask);

  float auraMask = smoothstep(1.14, 0.82, rw) * (1.0 - blobMask);
  float aura = auraMask * 0.18 * pow(0.5 + 0.5 * sin(rw * 30.0 - t * 2.4 * speed + aw * 6.0 + w1 * 8.0), 2.0);

  halo *= params.haloGain;
  ring *= params.ringGain;
  aura *= params.auraGain;
  ring *= mix(1.0, 0.6 + 0.4 * step(0.0, sin(aw * 5.0 + t * 5.0)), params.dash);

  float b = max(max(insideMask * innerBase, halo), ring * ringHi);
  b = max(b, crescent * 0.72);
  b = max(b, aura);
  b *= mix(1.0, 0.72 + 0.28 * sin(rw * 34.0 - t * 8.0 + cq.y * 8.0), params.scan);

  vec3 violet = vec3(0.52, 0.20, 0.92);
  vec3 blue = vec3(0.12, 0.42, 1.0);
  vec3 ice = vec3(0.78, 0.96, 1.0);
  vec3 errorCol = vec3(1.0, 0.32, 0.43);
  vec3 cyanBase = mix(vec3(0.28, 0.72, 1.0), ice, 0.55);
  vec3 cyan = mix(cyanBase, errorCol, params.errorMix);
  float hue = 0.5 + 0.5 * sin(aw + rw * 3.2 + w1 * 4.0 - t * 0.22 * speed);
  vec3 flowCol = mix(violet, blue, hue);
  vec3 col = flowCol * (0.52 + 0.95 * b);
  col = mix(col, cyan * (0.88 + 0.45 * ringHi), clamp(ring * ringHi * 1.35, 0.0, 1.0));
  col = mix(col, cyan, clamp(crescent * 0.7, 0.0, 1.0));
  col = mix(col, errorCol, params.errorMix * 0.45);

  // Лёгкая пыль снаружи и глитч ошибки.
  float dustMask = smoothstep(R * 0.98, R * 1.10, r) * smoothstep(1.0, 0.78, r);
  float dust = dustMask * 0.15 * fbm(p * 6.0 + vec2(t * 0.08));
  b = max(b, dust);
  if (params.errorMix > 0.001) {
    float glitchRow = floor((p.y + 1.0) * 10.5);
    float glitch = step(0.84, hash(vec2(glitchRow, floor(t * 9.0))));
    b *= mix(1.0, mix(1.0, 0.22, glitch), params.errorMix);
  }
  b = clamp(b, 0.0, 1.0);

  if (b < 0.05) discard;

  float idx = floor(b * 9.0 + 0.5);
  float h = hash(cell * 0.73 + vec2(1.7, 4.1));
  if (b > 0.12 && h > 0.48) {
    if (b < 0.30) {
      idx = h > 0.88 ? 13.0 : (h > 0.78 ? 12.0 : 10.0);
    } else if (b < 0.48) {
      idx = h > 0.85 ? 20.0 : (h > 0.75 ? 14.0 : 11.0);
    } else if (b < 0.66) {
      idx = h > 0.85 ? 16.0 : (h > 0.75 ? 21.0 : 15.0);
    } else if (b < 0.84) {
      idx = h > 0.85 ? 18.0 : (h > 0.75 ? 17.0 : 16.0);
    } else {
      idx = h > 0.85 ? 19.0 : (h > 0.75 ? 22.0 : 18.0);
    }
  }
  vec2 glyphUv = vec2((idx + local.x) / uCharCount, local.y);
  float glyph = texture(uGlyphs, glyphUv).a;
  if (glyph < 0.04) discard;

  outColor = vec4(col, glyph);
}
`;
