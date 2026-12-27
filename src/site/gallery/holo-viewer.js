// ShikaUI 3D Holographic Card Studio — self-contained WebGL 2 renderer
// Real multi-layer parallax, 4-frequency enamel holographic foil, ray-slab 3D extrusion,
// smooth quintic flip, optical corner lens flares, background swatches & persistent Share.
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const FOCAL = 3100;
  const STUDIO_HEIGHT = 1350;
  const STORE_KEY = 'shika_holo_theme';

  const VS = `#version 300 es
precision highp float;
out vec2 vFrameUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vFrameUv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(2.0 * p - 1.0, 0.0, 1.0);
}`;

  const FS = `#version 300 es
precision highp float;
precision highp int;
in vec2 vFrameUv;
out vec4 outColor;

uniform sampler2D uArt;
uniform sampler2D uData;
uniform sampler2D uDistant;
uniform sampler2D uMiddle;

uniform vec2 uAngle;
uniform float uPhase;
uniform float uParallax;
uniform float uFoil;
uniform float uTheme;
uniform vec2 uStudioSize;
uniform mat3 uAxes;
uniform vec2 uAxis;
uniform float uPaperWidth;
uniform float uCardAspect;
uniform float uRise;
uniform vec2 uFlares;
uniform vec2 uCloseupAnchor;
uniform vec2 uGlintA;
uniform vec2 uGlintB;
uniform vec2 uGlintC;
uniform vec3 uSparkColor;

const float TAU = 6.283185307;
const float FOCAL = 3100.0;
const float DZ = 0.0052;

float gauss(float t) { return exp(-t * t); }
float spot(vec2 q) { return exp(-dot(q, q)); }
float glowSpot(vec2 v, float r) { return exp(-dot(v, v) / (r * r)); }

float noise2(vec2 p) {
  vec3 v = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
  v += dot(v, v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}

mat2 turn(float k) {
  float c = cos(k), s = sin(k);
  return mat2(c, s, -s, c);
}

float burst(vec2 v) {
  vec2 a = abs(v);
  return 0.85 * exp(-a.x * 1.25 - a.y * 17.0)
       + 0.67 * exp(-a.x * 18.0 - a.y * 0.88)
       + 0.32 * spot(v);
}

float cornerSparkle(vec2 v) {
  v = mat2(0.989, -0.147, 0.147, 0.989) * v;
  float ray = exp(-abs(v.x) * 0.055 - abs(v.y) * 0.8)
            + exp(-abs(v.y) * 0.040 - abs(v.x) * 1.14);
  return ray + glowSpot(v, 7.0) * 0.39 + glowSpot(v, 21.0) * 0.22;
}

vec2 cardDims() { return vec2(1.0, 1.0 / max(0.4, uCardAspect)); }

float sdCard(vec2 v, vec2 dims) {
  float r = 0.044;
  vec2 h = abs(v) - dims * 0.5 + r;
  return min(max(h.x, h.y), 0.0) + length(max(h, vec2(0.0))) - r;
}

vec2 clampUv(vec2 uv) { return clamp(uv, vec2(0.0015), vec2(0.9985)); }

vec3 revealed(sampler2D layer, vec2 uv) {
  uv = clampUv(uv);
  vec4 a = textureLod(layer, uv, 0.0);
  if (a.a > 0.994) return a.rgb / max(0.001, a.a);
  vec4 avg = textureLod(layer, uv, 8.5);
  for (int i = 7; i >= 1; --i) {
    vec4 zone = textureLod(layer, uv, float(i));
    avg = mix(avg, zone, smoothstep(0.014, 0.32, zone.a));
    if (zone.a < 0.003 && i < 4) break;
  }
  vec3 fill = avg.rgb / max(0.002, avg.a);
  return a.rgb + (1.0 - a.a) * fill;
}

vec3 enamel(vec3 ink, vec2 p, float weight, float tint) {
  if (weight <= 0.001) return ink;
  vec2 dims = cardDims();
  vec2 a = p * dims;
  float v = 0.79 * p.x + 0.52 * p.y - 0.695
          + 0.93 * uAngle.x - 0.42 * uAngle.y + 0.12 * sin(uPhase);

  vec3 opal = 0.54 + 0.46 * cos(vec3(0.0, 4.19, 2.09) + v * 9.7 + p.y * 2.3 + tint);
  float line = gauss(v * 4.1);
  float fine = gauss((v - 0.117) * 30.0);
  float light = 0.022 + 0.12 * line + 0.048 * fine;

  vec2 grid = turn(0.48) * a * 37.0;
  vec2 tile = floor(grid);
  float seed = noise2(tile);
  vec2 loc = fract(grid) - 0.16 - 0.68 * vec2(noise2(tile + 19.0), noise2(tile - 8.0));
  float fleck = (1.0 - smoothstep(0.025, 0.078, length(loc))) * step(0.50, seed);
  float shine = gauss((v + 0.44 * (seed - 0.5)) * 8.0);
  float glint = (seed > 0.85 ? burst(loc * 3.7) : 0.0) * shine;

  float prism = gauss(6.5 * (v + 0.54));
  float f = 0.145 * prism + light + 0.64 * fleck * (0.16 + shine) + glint * 0.82;
  return ink + weight * (0.10 + 0.90 * opal) * f * (1.0 - ink * 0.74) + 0.048 * weight * line;
}

vec3 floatingMotes(vec3 color, vec2 p, float scale, float seed, float intensity) {
  vec2 dims = cardDims();
  vec2 uv = p * dims - uAngle * 0.038 * scale;
  vec2 q = uv * 8.5 / scale;
  q.y -= (uPhase / TAU) * 6.0;
  q.x += 0.24 * sin(uPhase * 2.0 + uv.y * 4.5 + seed) + 0.14 * cos(uPhase * 3.0 + uv.x * 5.2);
  vec2 tile = floor(q);
  tile.y = mod(tile.y, 6.0);
  float id = noise2(tile + seed);
  vec2 v = fract(q) - 0.16 - 0.68 * vec2(noise2(tile - 31.0), noise2(tile + 64.7));
  float amp = (0.55 + 0.45 * cos(uPhase * 4.0 + id * 70.0)) * smoothstep(0.55, 0.90, id);
  vec2 s = turn(-0.32 + 1.11 * sin(id * 51.0 + uPhase * 2.0)) * v;
  float core = spot(s * vec2(44.0, 14.0));
  vec3 light = uSparkColor * (0.50 * spot(s * 7.5) + core) + vec3(1.0, 0.96, 0.86) * core * 0.88;
  return color + light * amp * intensity;
}

float pinGlint(vec2 uv, vec2 at, float pace) {
  vec2 dims = cardDims();
  vec2 delta = (uv - at) * dims * 60.0;
  return burst(delta) * pow(0.5 + 0.5 * cos(uPhase * pace + at.x * 19.0 + uAngle.x * 4.8), 6.0);
}

vec3 thinFoilLip(vec3 ink, vec2 p, vec2 dims) {
  float d = -sdCard((p - 0.5) * dims, dims) * 1200.0;
  float shine = 0.5 + 0.5 * cos(10.0 * p.x + 5.0 * p.y + uAngle.x * 5.0 + uAngle.y * 2.0);
  vec3 hue = 0.5 + 0.5 * cos(vec3(1.22, 3.98, 6.1) + p.x * 8.0 + p.y * 6.0 + uAngle.x * 3.5 + 0.5 * sin(uPhase));
  vec3 alloy = mix(vec3(0.54, 0.60, 0.72), vec3(0.98, 1.0, 1.0), 0.28 + 0.72 * shine);
  alloy += 0.26 * (hue - 0.4) + 0.16 * gauss((d - 4.0) * 0.72);
  alloy = mix(alloy, uSparkColor * 1.12, 0.28);
  vec3 navy = vec3(0.055, 0.058, 0.115);
  vec3 band = mix(navy, alloy, smoothstep(0.8, 2.2, d) - smoothstep(7.2, 8.8, d));
  band = mix(band, alloy, smoothstep(10.2, 11.4, d) - smoothstep(12.6, 13.8, d));
  return mix(band, ink, smoothstep(14.0, 15.2, d));
}

vec3 printScene(vec2 p, vec2 center, float span, float isCloseup) {
  vec2 base = center + (p - 0.5) * span;
  vec2 tilt = clamp(uAngle, vec2(-1.0), vec2(1.0)) * vec2(1.0, 0.76) * uParallax;
  vec2 drift = vec2(0.0024 * cos(2.0 * uPhase), 0.0017 * sin(3.0 * uPhase)) * min(1.0, uParallax);

  vec2 farUV = base + tilt * 0.025 + drift;
  vec2 nearProbe = clampUv(base - tilt * 0.017 - drift);
  vec3 relief = textureLod(uData, nearProbe, 0.0).rgb;
  vec2 midUV = base - tilt * (0.016 + (relief.b - 0.50) * 0.010) - drift;
  vec2 fgUV = base - tilt * 0.036 - drift * 1.4;

  vec3 mMid = textureLod(uData, clampUv(midUV), 0.0).rgb;
  vec3 mFg = textureLod(uData, clampUv(fgUV), 0.0).rgb;

  float heroAlpha = smoothstep(0.14, 0.84, mMid.r);
  float fgAlpha = smoothstep(0.14, 0.84, mFg.g);

  float bgWeight = (1.0 - heroAlpha) * (1.0 - fgAlpha);
  float midWeight = heroAlpha * (1.0 - fgAlpha);

  vec3 bgColor = vec3(0.0);
  if (bgWeight > 0.001) {
    bgColor = revealed(uDistant, farUV);
    bgColor = floatingMotes(bgColor, p, 0.92, 27.4, 0.48 * uFoil);
  }
  vec3 midColor = vec3(0.0);
  if (midWeight > 0.001) {
    midColor = revealed(uMiddle, midUV);
    float gA = pinGlint(midUV, uGlintA, 3.0);
    float gB = pinGlint(midUV, uGlintB, 4.0);
    float gC = pinGlint(midUV, uGlintC, 5.0);
    midColor += vec3(1.0, 0.96, 0.92) * (gA * 0.65 + gB * 0.56 + gC * 0.46) * uFoil;
  }
  vec3 fgColor = fgAlpha > 0.001 ? textureLod(uArt, clampUv(fgUV), 0.0).rgb : vec3(0.0);

  vec3 c = mix(bgColor, midColor, heroAlpha);
  c = mix(c, fgColor, fgAlpha);
  c = floatingMotes(c, p, 1.55, 74.1, 0.28 * uFoil);

  float depthTint = mix(mMid.b, mFg.b, fgAlpha);
  float enamelWeight = (0.90 + isCloseup * 0.16 + fgAlpha * 0.14) * uFoil;
  return enamel(c, p, enamelWeight, 0.42 + depthTint * 0.95);
}

vec3 studioBackdrop(vec2 pos, vec2 dims) {
  if (uTheme < 0.5) {
    vec2 screenUv = pos / uStudioSize;
    vec2 blurUv = clamp((screenUv - 0.5) * 0.86 + 0.5 + uAngle * 0.025, vec2(0.02), vec2(0.98));
    vec3 blurLo = textureLod(uArt, blurUv, 5.4).rgb;
    vec3 blurHi = textureLod(uArt, clamp(screenUv + vec2(0.015 * sin(uPhase), 0.01 * cos(uPhase)), vec2(0.02), vec2(0.98)), 7.2).rgb;
    vec3 ambient = mix(blurLo, blurHi, 0.52);
    float luma = dot(ambient, vec3(0.299, 0.587, 0.114));
    ambient = mix(vec3(luma), ambient, 1.28);
    ambient = ambient * 0.46 + uSparkColor * 0.075;
    vec2 dp = (screenUv - 0.5) * vec2(1.0, uStudioSize.y / uStudioSize.x);
    float r = length(dp);
    ambient *= mix(1.18, 0.66, smoothstep(0.15, 0.95, r));
    ambient += uSparkColor * 0.11 * exp(-r * r * 3.8);
    ambient += (noise2(pos * 0.75 + uPhase * 7.0) - 0.5) * 0.018;
    vec2 shadowOffset = vec2(-uAngle.x * 26.0, 28.0 - uAngle.y * 16.0);
    vec2 sp = (pos - (uAxis + shadowOffset)) / (uPaperWidth * 1.03);
    float dropShadow = smoothstep(0.14, -0.04, sdCard(sp, dims));
    ambient *= (1.0 - dropShadow * 0.54);
    return clamp(ambient, vec3(0.035), vec3(1.0));
  }
  vec3 base = vec3(0.988, 0.982, 0.968);
  vec3 foot = uAxes * vec3(0.0, dims.y * 0.495, 0.0) * uPaperWidth;
  vec3 along = uAxes[0] * uPaperWidth;
  float floorY = uAxis.y + uPaperWidth * dims.y * 0.565;
  float lift = max(0.0, (floorY - (uAxis.y + foot.y)) * 0.58) + 26.0 * uRise;
  float spread = 1.0 + lift * 0.0045;
  vec2 mid = vec2(uAxis.x + foot.x * 0.72, floorY + foot.z * 0.082);
  vec2 axisFloor = vec2(along.x * 0.92, along.z * 0.09);
  vec2 offset = pos - mid;
  float scaleW = uPaperWidth / 640.0;
  float ambient = 0.11 * exp(-dot(offset / vec2(290.0 * scaleW, 34.0 * scaleW * spread), offset / vec2(290.0 * scaleW, 34.0 * scaleW * spread)));
  float occlusion = 0.0;
  for (int i = 0; i < 14; i++) {
    float u = (float(i) + 0.5) / 14.0 - 0.5;
    float altitude = max(0.0, lift - 0.72 * along.y * u);
    float s = 1.0 + altitude / (145.0 * max(0.4, scaleW));
    vec2 d = (offset - u * axisFloor) / vec2(104.0 * scaleW * s, 14.0 * scaleW * s);
    occlusion += (1.0 - 2.65 * u * u) * exp(-dot(d, d)) / (s * s);
  }
  float dim = (ambient + occlusion * 0.062) * (1.0 - 0.34 * uRise);
  return base - dim * vec3(1.0, 0.976, 0.938);
}

vec2 cameraPoint(vec2 coord, vec2 dims) {
  vec3 v = uAxes * vec3((coord - 0.5) * dims, DZ) * uPaperWidth;
  return uAxis + v.xy * FOCAL / (FOCAL - v.z);
}

void main() {
  vec2 pos = vFrameUv * uStudioSize;
  vec2 dims = cardDims();
  mat3 inv = transpose(uAxes);
  vec3 origin = inv * vec3(0.0, 0.0, FOCAL) / uPaperWidth;
  vec3 ray = inv * vec3((pos - uAxis) / FOCAL, -1.0);
  float side = origin.z >= 0.0 ? 1.0 : -1.0;
  float denom = abs(ray.z) < 1e-4 ? (ray.z >= 0.0 ? 1e-4 : -1e-4) : ray.z;
  vec2 planar = origin.xy + ray.xy * (side * DZ - origin.z) / denom;
  float d = sdCard(planar, dims);
  float aa = max(fwidth(d), 0.0014);

  bool hitFace = abs(ray.z) > 1e-3 && d < aa && side * ray.z < 0.0;
  vec3 c;
  if (hitFace) {
    vec2 p = planar / dims + 0.5;
    vec3 faceColor;
    if (side > 0.0) {
      float span = mix(1.0, 0.935, clamp(uParallax * 0.72, 0.0, 1.0));
      faceColor = thinFoilLip(printScene(p, vec2(0.5, 0.5), span, 0.0), p, dims);
      float edge = 1.0 - smoothstep(0.0002, 0.0028, -d);
      float angleSpec = gauss(10.0 * (p.x + 0.62 * p.y + uAngle.x * 1.27 - 0.77));
      faceColor += vec3(0.90, 0.98, 1.0) * edge * (0.18 + 0.64 * angleSpec);
    } else {
      vec2 backP = vec2(1.0 - p.x, p.y);
      float sweep = 0.5 - 0.5 * cos(uPhase * 2.0);
      vec2 anchor = clamp(uCloseupAnchor + vec2(0.016 * sin(uPhase * 2.0), 0.014 * cos(uPhase * 2.0)), vec2(0.24), vec2(0.76));
      faceColor = thinFoilLip(printScene(backP, anchor, 0.48 - 0.055 * sweep, 1.0), backP, dims);
      float edge = 1.0 - smoothstep(0.0002, 0.0028, -d);
      faceColor += vec3(0.90, 0.97, 1.0) * edge * 0.25;
    }
    if (d <= -aa) {
      c = faceColor;
    } else {
      c = mix(studioBackdrop(pos, dims), faceColor, 1.0 - smoothstep(-aa, aa, d));
    }
  } else {
    c = studioBackdrop(pos, dims);
    vec3 halfBox = vec3(dims * 0.5, DZ);
    vec3 tA = (halfBox - origin) / ray;
    vec3 tB = (-halfBox - origin) / ray;
    vec3 mi = min(tA, tB), ma = max(tA, tB);
    float enter = max(mi.x, max(mi.y, mi.z));
    float leave = min(ma.x, min(ma.y, ma.z));
    vec3 at = origin + ray * enter;
    if (enter < leave && enter > 0.0 && sdCard(at.xy, dims) < 0.003) {
      float fiber = 0.45 + 0.55 * sin(at.z * 1880.0);
      c = mix(vec3(0.48, 0.58, 0.76), vec3(0.94, 0.86, 0.76), fiber) * (0.52 + 0.44 * cos(at.y * 6.0 + uPhase));
    }
  }
  if (side > 0.0) {
    float scale = 752.0 / max(220.0, uPaperWidth);
    if (uFlares.x > 0.002) c += vec3(0.84, 0.96, 1.0) * cornerSparkle((pos - cameraPoint(vec2(0.045, 0.036), dims)) * scale) * 1.18 * uFlares.x;
    if (uFlares.y > 0.002) c += vec3(1.0, 0.86, 0.56) * cornerSparkle((pos - cameraPoint(vec2(0.955, 0.964), dims)) * scale) * 1.18 * uFlares.y;
  }
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

  const PYR_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(2.0 * p - 1.0, 0.0, 1.0);
}`;

  const DILATE_H = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outMask;
uniform sampler2D uData;
uniform vec2 uTexel;
uniform int uRHero;
uniform int uRFg;
void main() {
  int mx = max(uRHero, uRFg);
  float mh = 0.0, mf = 0.0;
  for (int k = -16; k <= 16; ++k) {
    if (k < -mx || k > mx) continue;
    vec2 rg = texture(uData, clamp(vUv + vec2(float(k) * uTexel.x, 0.0), 0.0, 1.0)).rg;
    if (abs(k) <= uRHero) mh = max(mh, max(rg.r, rg.g));
    if (abs(k) <= uRFg) mf = max(mf, rg.g);
  }
  outMask = vec4(mh, mf, 0.0, 1.0);
}`;

  const PUNCH_V = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
layout(location = 0) out vec4 outDistant;
layout(location = 1) out vec4 outMiddle;
uniform sampler2D uArt;
uniform sampler2D uDilatedH;
uniform vec2 uTexel;
uniform int uRHero;
uniform int uRFg;
void main() {
  int mx = max(uRHero, uRFg);
  float mh = 0.0, mf = 0.0;
  for (int k = -16; k <= 16; ++k) {
    if (k < -mx || k > mx) continue;
    vec2 rg = texture(uDilatedH, clamp(vUv + vec2(0.0, float(k) * uTexel.y), 0.0, 1.0)).rg;
    if (abs(k) <= uRHero) mh = max(mh, rg.r);
    if (abs(k) <= uRFg) mf = max(mf, rg.g);
  }
  vec3 art = texture(uArt, vUv).rgb;
  float ad = 1.0 - smoothstep(0.08, 0.42, mh);
  float am = 1.0 - smoothstep(0.08, 0.42, mf);
  outDistant = vec4(art * ad, ad);
  outMiddle = vec4(art * am, am);
}`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader error');
    return sh;
  }
  function link(gl, vsSrc, fsSrc) {
    const p = gl.createProgram();
    const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link error');
    return p;
  }
  function makeTex(gl, w, h, mips) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return t;
  }
  function buildAxes(pitchDeg, yawDeg, rollDeg) {
    const r = Math.PI / 180;
    const a = pitchDeg * r, b = yawDeg * r, c = rollDeg * r;
    const cx = Math.cos(a), sx = Math.sin(a), cy = Math.cos(b), sy = Math.sin(b), cz = Math.cos(c), sz = Math.sin(c);
    return new Float32Array([
      cz * cy, sz * cy, -sy,
      cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
      cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx,
    ]);
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  class HoloEngine {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
      if (!gl) throw new Error('WebGL 2 unavailable');
      this.gl = gl;
      this.prog = link(gl, VS, FS);
      this.pyrH = link(gl, PYR_VS, DILATE_H);
      this.pyrV = link(gl, PYR_VS, PUNCH_V);
      this.fbo = gl.createFramebuffer();
      this.vao = gl.createVertexArray();
      gl.useProgram(this.prog);
      const u = (k) => gl.getUniformLocation(this.prog, k);
      this.u = {
        art: u('uArt'), data: u('uData'), dist: u('uDistant'), mid: u('uMiddle'),
        angle: u('uAngle'), phase: u('uPhase'), parallax: u('uParallax'), foil: u('uFoil'),
        theme: u('uTheme'), studioSize: u('uStudioSize'), axes: u('uAxes'), axis: u('uAxis'),
        paperWidth: u('uPaperWidth'), cardAspect: u('uCardAspect'), rise: u('uRise'),
        flares: u('uFlares'), anchor: u('uCloseupAnchor'), gA: u('uGlintA'), gB: u('uGlintB'),
        gC: u('uGlintC'), spark: u('uSparkColor'),
      };
      gl.uniform1i(this.u.art, 0);
      gl.uniform1i(this.u.data, 1);
      gl.uniform1i(this.u.dist, 2);
      gl.uniform1i(this.u.mid, 3);
      this.textures = {};
      this.px = 0; this.py = 0; this.target = null;
      this.flipped = false; this.turnRaw = 0; this.age = 0;
      this.theme = 'art'; this.asset = null; this.aspect = 0.75;
      this.running = false; this.raf = 0; this.last = 0;
      this.cache = new Map();
    }
    buildPyramids(artTex, dataTex, w, h) {
      const gl = this.gl;
      const rh = Math.min(16, Math.max(2, Math.round(w / 260)));
      const rf = Math.min(16, Math.max(2, Math.round(w / 280)));
      const tmp = makeTex(gl, w, h, false);
      const distant = makeTex(gl, w, h, true);
      const middle = makeTex(gl, w, h, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
      gl.bindVertexArray(this.vao);
      gl.viewport(0, 0, w, h);

      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tmp, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      gl.useProgram(this.pyrH);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dataTex);
      gl.uniform1i(gl.getUniformLocation(this.pyrH, 'uData'), 0);
      gl.uniform2f(gl.getUniformLocation(this.pyrH, 'uTexel'), 1 / w, 1 / h);
      gl.uniform1i(gl.getUniformLocation(this.pyrH, 'uRHero'), rh);
      gl.uniform1i(gl.getUniformLocation(this.pyrH, 'uRFg'), rf);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, distant, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, middle, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.useProgram(this.pyrV);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, artTex);
      gl.uniform1i(gl.getUniformLocation(this.pyrV, 'uArt'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tmp);
      gl.uniform1i(gl.getUniformLocation(this.pyrV, 'uDilatedH'), 1);
      gl.uniform2f(gl.getUniformLocation(this.pyrV, 'uTexel'), 1 / w, 1 / h);
      gl.uniform1i(gl.getUniformLocation(this.pyrV, 'uRHero'), rh);
      gl.uniform1i(gl.getUniformLocation(this.pyrV, 'uRFg'), rf);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteTexture(tmp);
      gl.bindTexture(gl.TEXTURE_2D, distant); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindTexture(gl.TEXTURE_2D, middle); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindTexture(gl.TEXTURE_2D, null);
      return { distant, middle };
    }
    async loadCard(card) {
      const gl = this.gl;
      let loaded = this.cache.get(card.slug);
      if (!loaded) {
        const [img, surfBuf] = await Promise.all([
          new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = card.artUrl; }),
          fetch(card.surfaceUrl).then(async (r) => {
            if (!r.ok || !r.body) throw new Error('surface error');
            return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
          }),
        ]);
        const artTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, artTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

        const dataTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, dataTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, img.naturalWidth, img.naturalHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, surfBuf);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.bindTexture(gl.TEXTURE_2D, null);

        const { distant, middle } = this.buildPyramids(artTex, dataTex, img.naturalWidth, img.naturalHeight);
        loaded = { artTex, dataTex, distant, middle, aspect: img.naturalWidth / img.naturalHeight };
        this.cache.set(card.slug, loaded);
      }
      this.textures = loaded;
      this.asset = card;
      this.aspect = loaded.aspect;
      this.flipped = false;
      this.turnRaw = 0;
      this.resize();
      this.render(performance.now());
    }
    resize() {
      const gl = this.gl;
      const r = this.canvas.getBoundingClientRect();
      const cw = Math.max(1, r.width), ch = Math.max(1, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const s = Math.min(dpr, Math.sqrt(4_200_000 / (cw * ch)), 4096 / Math.max(cw, ch));
      const w = Math.max(1, Math.round(cw * s)), h = Math.max(1, Math.round(ch * s));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w; this.canvas.height = h;
      }
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    }
    start() {
      if (this.running) return;
      this.running = true;
      this.last = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        this.render(now);
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    render(now) {
      if (!this.asset || !this.textures.artTex) return;
      const dt = clamp((now - this.last) / 1000, 0.001, 0.06);
      this.last = now;
      this.age += this.target ? dt : dt * 0.72;
      const goal = this.target || [0.46 * Math.sin(0.77 * this.age + 0.33), 0.24 * Math.cos(0.91 * this.age - 0.33)];
      const follow = 1 - Math.exp(-dt * (this.target ? 14.0 : 6.7));
      this.px += follow * (goal[0] - this.px);
      this.py += follow * (goal[1] - this.py);

      const dir = this.flipped ? 1 : -1;
      this.turnRaw = clamp(this.turnRaw + (dir * dt) / 0.74, 0, 1);
      const turn = (this.turnRaw ** 3) * (10 + this.turnRaw * (-15 + 6 * this.turnRaw));
      const lift = Math.sin(Math.PI * turn);

      const fw = 1 - turn * 0.18;
      const x = this.px * fw, y = this.py * fw;
      const pitch = -15.0 * y, yaw = 23.0 * x - 180.0 * turn;
      const roll = 3.2 * x + 1.03 * Math.sin(this.age * 0.85 - 1.47);

      const gl = this.gl;
      const bw = Math.max(1, gl.drawingBufferWidth), bh = Math.max(1, gl.drawingBufferHeight);
      gl.viewport(0, 0, bw, bh);
      const studioW = STUDIO_HEIGHT * (bw / bh);
      const baseW = Math.min(studioW * 0.80, STUDIO_HEIGHT * 0.78 * this.aspect);
      const scaleR = baseW / 640;
      const w = baseW - 58 * scaleR * lift;
      const yr = (yaw * Math.PI) / 180, pr = (pitch * Math.PI) / 180;
      const co = Math.cos(yr), si = Math.sin(yr);
      const bob = 7.0 * scaleR * Math.sin(this.age * 1.4);
      const ax = studioW * 0.5 + ((w * w) / (4 * FOCAL)) * co * si;
      const ay = STUDIO_HEIGHT * 0.5 - 22 * scaleR * lift - bob - ((w * w) / (2 * FOCAL)) * Math.sin(pr) * co;

      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.textures.artTex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.textures.dataTex);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.textures.distant);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.textures.middle);

      gl.uniform2f(this.u.angle, x, y);
      gl.uniform1f(this.u.phase, (this.age * TAU) / 15);
      gl.uniform1f(this.u.parallax, 1.15);
      gl.uniform1f(this.u.foil, 1.08);
      gl.uniform1f(this.u.theme, this.theme === 'white' ? 1 : 0);
      gl.uniform2f(this.u.studioSize, studioW, STUDIO_HEIGHT);
      gl.uniformMatrix3fv(this.u.axes, false, buildAxes(pitch, yaw, roll));
      gl.uniform2f(this.u.axis, ax, ay);
      gl.uniform1f(this.u.paperWidth, w);
      gl.uniform1f(this.u.cardAspect, this.aspect);
      gl.uniform1f(this.u.rise, lift);
      gl.uniform2f(this.u.flares, 0.90 * Math.exp(-(((x - 0.37) / 0.075) ** 2)), 0.84 * Math.exp(-(((x + 0.48) / 0.072) ** 2)));
      gl.uniform2f(this.u.anchor, this.asset.closeupAnchor[0], this.asset.closeupAnchor[1]);
      gl.uniform2f(this.u.gA, this.asset.glintPoints[0][0], this.asset.glintPoints[0][1]);
      gl.uniform2f(this.u.gB, this.asset.glintPoints[1][0], this.asset.glintPoints[1][1]);
      gl.uniform2f(this.u.gC, this.asset.glintPoints[2][0], this.asset.glintPoints[2][1]);
      gl.uniform3f(this.u.spark, this.asset.sparkColor[0], this.asset.sparkColor[1], this.asset.sparkColor[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  let modal = null, engine = null, cards = [], idx = 0, downPos = null, activeCardEl = null;

  function buildModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'hc-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '3D Holographic Card Viewer');
    modal.hidden = true;
    modal.innerHTML = `
      <canvas class="hc-canvas"></canvas>
      <div class="hc-bar">
        <div class="hc-swatches" role="group" aria-label="Background">
          <button type="button" class="hc-swatch" data-hc-theme="art" aria-label="Artwork background" title="Artwork background"></button>
          <button type="button" class="hc-swatch is-white" data-hc-theme="white" aria-label="White background" title="White background"></button>
        </div>
        <button type="button" class="hc-share" data-hc-share aria-label="Share card">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
          <span>Share</span>
        </button>
      </div>
      <button type="button" class="hc-close" data-hc-close aria-label="Close viewer">×</button>
      <button type="button" class="hc-nav hc-prev" data-hc-nav="-1" aria-label="Previous card">‹</button>
      <button type="button" class="hc-nav hc-next" data-hc-nav="1" aria-label="Next card">›</button>
    `;
    document.body.appendChild(modal);
    const canvas = modal.querySelector('.hc-canvas');
    engine = new HoloEngine(canvas);
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved === 'white' || saved === 'art') engine.theme = saved;
    } catch {}
    syncSwatches();

    modal.querySelector('[data-hc-close]').addEventListener('click', closeViewer);
    modal.querySelectorAll('[data-hc-theme]').forEach((b) => {
      b.addEventListener('click', () => {
        engine.theme = b.dataset.hcTheme;
        try { localStorage.setItem(STORE_KEY, engine.theme); } catch {}
        syncSwatches();
      });
    });
    modal.querySelectorAll('[data-hc-nav]').forEach((b) => {
      b.addEventListener('click', () => stepCard(Number(b.dataset.hcNav)));
    });
    modal.querySelector('[data-hc-share]').addEventListener('click', shareCurrent);

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2.2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2.2;
      engine.target = [clamp(nx, -0.96, 0.96), clamp(ny, -0.92, 0.92)];
    });
    canvas.addEventListener('pointerleave', () => { engine.target = null; });
    canvas.addEventListener('pointerdown', (e) => { downPos = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', (e) => {
      if (!downPos) return;
      if (Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) < 8) {
        engine.flipped = !engine.flipped;
      }
      downPos = null;
    });

    window.addEventListener('resize', () => { if (modal && !modal.hidden) engine.resize(); });
    window.addEventListener('keydown', (e) => {
      if (!modal || modal.hidden) return;
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'f' || e.key === 'F') engine.flipped = !engine.flipped;
      else if (e.key === 'ArrowRight') stepCard(1);
      else if (e.key === 'ArrowLeft') stepCard(-1);
    });
    return modal;
  }

  function syncSwatches() {
    if (!modal || !engine) return;
    modal.classList.toggle('is-white', engine.theme === 'white');
    modal.querySelectorAll('[data-hc-theme]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.hcTheme === engine.theme));
    });
  }

  async function shareCurrent() {
    if (!engine || !engine.asset) return;
    const btn = modal.querySelector('[data-hc-share] span');
    const prev = btn.textContent;
    btn.textContent = 'Saving...';
    try {
      const blob = await new Promise((res) => engine.canvas.toBlob(res, 'image/png'));
      const fname = `shikaui-${engine.asset.slug}-holo.png`;
      const file = new File([blob], fname, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `ShikaUI · ${engine.asset.title}` });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }
      btn.textContent = 'Saved';
    } catch {
      btn.textContent = 'Share';
    }
    setTimeout(() => { btn.textContent = prev; }, 1400);
  }

  async function ensureCards() {
    if (cards.length) return cards;
    const res = await fetch('gallery/holo/cards.json');
    const data = await res.json();
    cards = data.cards || [];
    return cards;
  }

  async function stepCard(delta) {
    if (!cards.length) return;
    idx = (idx + delta + cards.length) % cards.length;
    await engine.loadCard(cards[idx]);
  }

  async function openHoloViewer(slug, triggerEl) {
    activeCardEl = triggerEl || null;
    try {
      const list = await ensureCards();
      const found = list.findIndex((c) => c.slug === String(slug).toLowerCase());
      idx = found >= 0 ? found : 0;
      buildModal();
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      engine.resize();
      await engine.loadCard(list[idx]);
      engine.start();
    } catch (err) {
      console.error('Holo viewer failed:', err);
    }
  }

  function closeViewer() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    engine.stop();
    document.body.style.overflow = '';
    if (activeCardEl) activeCardEl.focus?.();
  }

  window.openHoloViewer = openHoloViewer;
})();
